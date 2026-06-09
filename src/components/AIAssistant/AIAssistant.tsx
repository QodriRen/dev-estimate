import { useState } from "react";
import { Sparkles, AlertCircle, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import { useStore } from "../../store/useStore";
import { generateEstimate, formatHours } from "../../lib/aiService";
import { AIEstimateResponse } from "../../types";
import toast from "react-hot-toast";

export default function AIAssistant() {
  const {
    activeProject,
    settings,
    applyAIModules,
    isAILoading,
    setAILoading,
    setAIError,
    aiError,
  } = useStore();

  const project = activeProject();
  if (!project) return null;

  const [description, setDescription] = useState(
    project?.meta.projectDescription ?? ""
  );
  const [techStack, setTechStack] = useState("");
  const [result, setResult] = useState<AIEstimateResponse | null>(null);
  const [showReasoning, setShowReasoning] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [streamChars, setStreamChars] = useState(0);

  if (!project) return null;

  const hasModel = Boolean(settings.ollamaModel.trim());

  async function handleGenerate() {
    if (!description.trim()) {
      toast.error("Isi deskripsi project dulu.");
      return;
    }
    if (!hasModel) {
      toast.error("Nama model Ollama belum diset di Settings.");
      return;
    }

    setAILoading(true);
    setAIError(null);
    setResult(null);
    setSelectedIds(new Set());
    setStreamChars(0);

    try {
      const currency = project?.meta.currency ?? "IDR";
      const res = await generateEstimate(
        {
          projectDescription: description,
          techStack: techStack || undefined,
          currency,
          hourlyRate: settings.profile.defaultHourlyRate || 150000,
        },
        { model: settings.ollamaModel, baseUrl: settings.ollamaBaseUrl },
        (chars) => setStreamChars(chars)
      );
      setResult(res);
      // Auto-select all
      setSelectedIds(new Set(res.modules.map((_, i) => i)));
      toast.success(`AI menemukan ${res.modules.length} modul! Review dulu sebelum apply.`);
    } catch (e: any) {
      const msg = e.message ?? "Terjadi error.";
      setAIError(msg);
      toast.error(msg);
    } finally {
      setAILoading(false);
    }
  }

  function handleApply() {
    if (!result) return;
    const toApply = result.modules.filter((_, i) => selectedIds.has(i));
    if (toApply.length === 0) {
      toast.error("Pilih minimal 1 modul untuk di-apply.");
      return;
    }
    applyAIModules(toApply);
    toast.success(`${toApply.length} modul ditambahkan ke estimasi!`);
    setResult(null);
  }

  function toggleSelect(i: number) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  }

  const COMPLEXITY_COLOR: Record<string, string> = {
    low: "#10b981",
    medium: "#f59e0b",
    high: "#ef4444",
    very_high: "#a855f7",
  };
  const COMPLEXITY_ID: Record<string, string> = {
    low: "Mudah",
    medium: "Sedang",
    high: "Kompleks",
    very_high: "Sangat Kompleks",
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">
            <Sparkles size={20} style={{ display: "inline", marginRight: 8, color: "#e94560" }} />
            AI Assistant
          </h2>
          <p className="panel-desc">
            Describe project-mu, AI akan generate breakdown modul + estimasi jam secara otomatis.
          </p>
        </div>
      </div>

      {!hasModel && (
        <div className="alert alert-warning">
          <AlertCircle size={16} />
          <span>
            Model Ollama belum diset.{" "}
            <strong>Buka Settings → AI Config</strong> dan pastikan Ollama sudah berjalan.
          </span>
        </div>
      )}

      {/* Input Section */}
      <div className="ai-input-section">
        <div className="form-field">
          <label className="form-label">Deskripsi Project *</label>
          <textarea
            className="form-input form-textarea"
            rows={5}
            value={description}
            placeholder="Contoh: Buatkan aplikasi web e-commerce untuk toko fashion dengan fitur: halaman produk, keranjang belanja, checkout dengan midtrans, dashboard admin untuk kelola produk dan order, laporan penjualan."
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="form-field">
          <label className="form-label">Tech Stack (opsional)</label>
          <input
            className="form-input"
            type="text"
            value={techStack}
            placeholder="Contoh: Next.js, Prisma, PostgreSQL, Tailwind, Vercel"
            onChange={(e) => setTechStack(e.target.value)}
          />
        </div>

        <div className="ai-action-row">
          <div className="ai-meta">
            <span>Rate: <strong>Rp {(settings.profile.defaultHourlyRate || 150000).toLocaleString("id-ID")}/jam</strong></span>
            <span>· Ubah di Settings</span>
          </div>
          <button
            className="btn-ai"
            onClick={handleGenerate}
            disabled={isAILoading || !hasModel}
          >
            {isAILoading ? (
              <>
                <Loader2 size={16} className="spin" />
                {streamChars > 0 ? `Menerima... ${streamChars} karakter` : "Menghubungi AI..."}
              </>
            ) : (
              <>
                <Sparkles size={16} />
                Generate Estimasi dengan AI
              </>
            )}
          </button>
        </div>

        {aiError && (
          <div className="alert alert-error">
            <AlertCircle size={16} />
            <span>{aiError}</span>
          </div>
        )}
      </div>

      {/* Results */}
      {result && (
        <div className="ai-results">
          <div className="ai-results-header">
            <div>
              <h3 className="ai-results-title">
                ✨ AI menemukan {result.modules.length} modul · Total ~{formatHours(result.totalHours)}
              </h3>
              <button
                className="ai-toggle-reasoning"
                onClick={() => setShowReasoning((v) => !v)}
              >
                {showReasoning ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                {showReasoning ? "Sembunyikan" : "Lihat"} analisa AI
              </button>
            </div>
            <div className="ai-select-actions">
              <button className="btn-ghost" onClick={() => setSelectedIds(new Set(result.modules.map((_, i) => i)))}>
                Pilih Semua
              </button>
              <button className="btn-ghost" onClick={() => setSelectedIds(new Set())}>
                Hapus Pilihan
              </button>
            </div>
          </div>

          {showReasoning && (
            <div className="ai-reasoning">
              <p><strong>Analisa:</strong> {result.reasoning}</p>
              {result.riskNotes && (
                <p className="ai-risk">
                  <AlertCircle size={14} /> <strong>Risiko:</strong> {result.riskNotes}
                </p>
              )}
            </div>
          )}

          <div className="ai-module-list">
            {result.modules.map((m, i) => (
              <div
                key={i}
                className={`ai-module-card ${selectedIds.has(i) ? "selected" : ""}`}
                onClick={() => toggleSelect(i)}
              >
                <div className="ai-module-check">
                  <input
                    type="checkbox"
                    checked={selectedIds.has(i)}
                    onChange={() => toggleSelect(i)}
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>
                <div className="ai-module-body">
                  <div className="ai-module-top">
                    <span className="ai-module-name">{m.name}</span>
                    <span
                      className="ai-complexity-badge"
                      style={{ color: COMPLEXITY_COLOR[m.complexity] }}
                    >
                      {COMPLEXITY_ID[m.complexity]}
                    </span>
                    <span className="ai-module-hours">{formatHours(m.estimatedHours)}</span>
                  </div>
                  {m.description && (
                    <p className="ai-module-desc">{m.description}</p>
                  )}
                  {m.notes && (
                    <p className="ai-module-note">⚠️ {m.notes}</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="ai-apply-row">
            <span className="ai-apply-meta">
              {selectedIds.size} dari {result.modules.length} modul dipilih
            </span>
            <div style={{ display: "flex", gap: "8px" }}>
              <button className="btn-ghost" onClick={() => setResult(null)}>
                Buang Hasil
              </button>
              <button className="btn-primary" onClick={handleApply} disabled={selectedIds.size === 0}>
                <Sparkles size={15} />
                Apply {selectedIds.size} Modul ke Estimasi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
