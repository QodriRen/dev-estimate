import {
  AIEstimateRequest,
  AIEstimateResponse,
  Complexity,
} from "../types";

// ─── Prompt ───────────────────────────────────────────────────────────────────

function buildPrompt(req: AIEstimateRequest): string {
  const rateFormatted =
    req.currency === "IDR"
      ? `Rp ${req.hourlyRate.toLocaleString("id-ID")}/jam`
      : `$${req.hourlyRate}/hour`;

  return `Kamu adalah seorang senior software engineer dan project manager berpengalaman di Indonesia.
Seorang freelancer developer membutuhkan estimasi waktu pengerjaan untuk project berikut:

PROJECT DESCRIPTION:
${req.projectDescription}

${req.techStack ? `TECH STACK: ${req.techStack}` : ""}

RATE: ${rateFormatted}
CURRENCY: ${req.currency}

Tugasmu: breakdown project ini menjadi modul-modul kerja yang konkret dan realistis.

ATURAN PENTING:
- Estimasi jam harus REALISTIS untuk 1 developer bekerja sendirian
- Selalu tambahkan buffer 20-30% untuk testing, bug fixing, dan komunikasi klien
- Breakdown hingga modul yang granular (bukan cuma "Frontend" tapi "Halaman Login", "Dashboard", dll)
- Kompleksitas: low = 1-8 jam, medium = 8-24 jam, high = 24-60 jam, very_high = 60+ jam
- Jangan lupa modul seperti: Setup & konfigurasi, Deployment, Testing, Dokumentasi

Balas HANYA dengan JSON valid berikut (tanpa markdown, tanpa penjelasan di luar JSON):
{
  "modules": [
    {
      "name": "Nama modul singkat",
      "description": "Penjelasan detail apa yang dikerjakan di modul ini",
      "complexity": "low|medium|high|very_high",
      "estimatedHours": <angka>,
      "includeInTotal": true,
      "notes": "Catatan risiko atau asumsi (opsional)"
    }
  ],
  "reasoning": "Penjelasan singkat pendekatan estimasi kamu dalam 2-3 kalimat",
  "totalHours": <total jam>,
  "riskNotes": "Risiko utama project ini dan apa yang bisa bikin mundur deadline"
}`;
}

// ─── Ollama API ───────────────────────────────────────────────────────────────

export interface OllamaConfig {
  model: string;
  baseUrl: string;
}

export async function checkOllamaConnection(baseUrl: string): Promise<string[]> {
  const res = await fetch(`${baseUrl}/api/tags`);
  if (!res.ok) throw new Error("Ollama tidak merespons");
  const data = await res.json();
  return (data.models ?? []).map((m: any) => m.name as string);
}

export async function generateEstimate(
  req: AIEstimateRequest,
  config: OllamaConfig,
  onChunk?: (chars: number) => void
): Promise<AIEstimateResponse> {
  const { model, baseUrl } = config;

  if (!model.trim()) {
    throw new Error("Nama model Ollama belum diset. Buka Settings → AI Config.");
  }

  let response: Response;
  try {
    response = await fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        stream: true,
        messages: [{ role: "user", content: buildPrompt(req) }],
      }),
    });
  } catch {
    throw new Error(
      `Tidak bisa terhubung ke Ollama di ${baseUrl}. Pastikan Ollama sudah berjalan.`
    );
  }

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    const msg = (err as any)?.error ?? response.statusText;
    throw new Error(`Ollama error: ${msg}`);
  }

  // Accumulate streaming response
  const reader = response.body?.getReader();
  if (!reader) throw new Error("Stream tidak tersedia.");

  const decoder = new TextDecoder();
  let rawText = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = decoder.decode(value, { stream: true });
    for (const line of chunk.split("\n")) {
      if (!line.trim()) continue;
      try {
        const obj = JSON.parse(line);
        const token: string = obj.message?.content ?? "";
        if (token) {
          rawText += token;
          onChunk?.(rawText.length);
        }
      } catch {}
    }
  }

  if (!rawText) {
    throw new Error("AI tidak menghasilkan respons. Coba lagi.");
  }

  const cleaned = rawText
    .replace(/^```(?:json)?\s*/m, "")
    .replace(/\s*```\s*$/m, "")
    .trim();

  let parsed: AIEstimateResponse;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error(
      "Format respons AI tidak valid. Coba model lain atau describe projectnya lebih detail."
    );
  }

  if (!Array.isArray(parsed.modules)) {
    throw new Error("Struktur respons AI tidak sesuai. Coba ulangi.");
  }

  parsed.modules = parsed.modules.map((m) => ({
    name: String(m.name || "Unnamed Module"),
    description: String(m.description || ""),
    complexity: (["low", "medium", "high", "very_high"].includes(m.complexity)
      ? m.complexity
      : "medium") as Complexity,
    estimatedHours: Math.max(1, Number(m.estimatedHours) || 8),
    includeInTotal: m.includeInTotal !== false,
    notes: m.notes ? String(m.notes) : undefined,
    hourlyRate: 0,
  }));

  parsed.totalHours = parsed.modules.reduce((s, m) => s + m.estimatedHours, 0);

  return parsed;
}

// ─── Format helpers ───────────────────────────────────────────────────────────

export function formatCurrency(amount: number, currency: "IDR" | "USD"): string {
  if (currency === "IDR") return `Rp ${amount.toLocaleString("id-ID")}`;
  return `$${amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}`;
}

export function formatHours(hours: number): string {
  if (hours < 8) return `${hours} jam`;
  const days = Math.floor(hours / 8);
  const rem = hours % 8;
  if (rem === 0) return `${days} hari kerja`;
  return `${days}h ${rem}j`;
}
