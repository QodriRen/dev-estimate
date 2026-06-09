import { useState } from "react";
import { Save, Wifi, WifiOff, Loader2 } from "lucide-react";
import { useStore } from "../../store/useStore";
import { checkOllamaConnection } from "../../lib/aiService";
import toast from "react-hot-toast";

export default function SettingsPanel() {
  const { settings, updateProfile, updateSettings } = useStore();
  const [ollamaModel, setOllamaModel] = useState(settings.ollamaModel);
  const [ollamaBaseUrl, setOllamaBaseUrl] = useState(settings.ollamaBaseUrl);
  const [availableModels, setAvailableModels] = useState<string[]>([]);
  const [testingConn, setTestingConn] = useState(false);
  const [connOk, setConnOk] = useState<boolean | null>(null);
  const profile = settings.profile;

  function saveProfile() {
    updateSettings({ ollamaModel, ollamaBaseUrl });
    toast.success("Settings tersimpan!");
  }

  async function testConnection() {
    setTestingConn(true);
    setConnOk(null);
    try {
      const models = await checkOllamaConnection(ollamaBaseUrl);
      setAvailableModels(models);
      setConnOk(true);
      toast.success(`Terhubung ke Ollama! ${models.length} model tersedia.`);
    } catch {
      setConnOk(false);
      toast.error("Tidak bisa terhubung ke Ollama. Pastikan Ollama sudah berjalan.");
    } finally {
      setTestingConn(false);
    }
  }

  function profileField(
    label: string,
    key: keyof typeof profile,
    type = "text",
    placeholder = ""
  ) {
    const val = profile[key];
    return (
      <div className="form-field">
        <label className="form-label">{label}</label>
        <input
          className="form-input"
          type={type}
          value={typeof val === "string" || typeof val === "number" ? String(val) : ""}
          placeholder={placeholder}
          onChange={(e) =>
            updateProfile({
              [key]: type === "number" ? Number(e.target.value) : e.target.value,
            })
          }
        />
      </div>
    );
  }

  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Settings</h2>
          <p className="panel-desc">
            Konfigurasi profil freelancer dan API key untuk fitur AI.
          </p>
        </div>
        <button className="btn-primary" onClick={saveProfile}>
          <Save size={15} />
          Simpan Settings
        </button>
      </div>

      <div className="form-grid">
        {/* ── Ollama Config ── */}
        <div className="form-section">
          <div className="form-section-title">🤖 AI Config (Ollama Local)</div>
          <p className="settings-desc">
            Digunakan untuk fitur AI Assistant. Pastikan{" "}
            <strong>Ollama</strong> sudah berjalan di komputer kamu.
            Install di{" "}
            <a
              href="https://ollama.com"
              target="_blank"
              rel="noopener noreferrer"
              className="link"
            >
              ollama.com
            </a>
            .
          </p>
          <div className="form-row">
            <div className="form-field">
              <label className="form-label">Base URL</label>
              <input
                className="form-input"
                type="text"
                value={ollamaBaseUrl}
                placeholder="http://localhost:11434"
                onChange={(e) => { setOllamaBaseUrl(e.target.value); setConnOk(null); }}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Nama Model</label>
              {availableModels.length > 0 ? (
                <select
                  className="form-input form-select"
                  value={ollamaModel}
                  onChange={(e) => setOllamaModel(e.target.value)}
                >
                  {availableModels.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              ) : (
                <input
                  className="form-input"
                  type="text"
                  value={ollamaModel}
                  placeholder="qwen2.5:14b, llama3, mistral, ..."
                  onChange={(e) => setOllamaModel(e.target.value)}
                />
              )}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "8px" }}>
            <button
              className="btn-ghost"
              onClick={testConnection}
              disabled={testingConn}
            >
              {testingConn ? (
                <><Loader2 size={14} className="spin" /> Mengecek...</>
              ) : (
                <><Wifi size={14} /> Test Koneksi</>
              )}
            </button>
            {connOk === true && (
              <span style={{ color: "#10b981", fontSize: "13px", display: "flex", alignItems: "center", gap: "4px" }}>
                <Wifi size={13} /> Terhubung · {availableModels.length} model
              </span>
            )}
            {connOk === false && (
              <span style={{ color: "#ef4444", fontSize: "13px", display: "flex", alignItems: "center", gap: "4px" }}>
                <WifiOff size={13} /> Tidak terhubung
              </span>
            )}
          </div>
        </div>

        {/* ── Freelancer Profile ── */}
        <div className="form-section">
          <div className="form-section-title">👤 Profil Freelancer</div>
          <p className="settings-desc">
            Informasi ini akan tampil di setiap proposal yang kamu export.
          </p>
          <div className="form-row">
            {profileField("Nama Lengkap *", "name", "text", "Rizky Firmansyah")}
            {profileField("Email *", "email", "email", "rizky@dev.id")}
          </div>
          <div className="form-row">
            {profileField("No. Telepon / WhatsApp", "phone", "text", "+62 812 3456 7890")}
            {profileField("Website / Portfolio", "website", "url", "https://rizky.dev")}
          </div>
          {profileField("Rekening Bank / QRIS Info", "bankAccount", "text", "BCA 1234567890 a/n Rizky Firmansyah")}
        </div>

        {/* ── Rate Default ── */}
        <div className="form-section">
          <div className="form-section-title">💰 Rate Default</div>
          <p className="settings-desc">
            Rate ini dipakai sebagai default saat menambah modul baru atau generate dengan AI.
            Bisa diubah per modul di tabel estimasi.
          </p>
          <div className="form-row">
            <div className="form-field">
              <label className="form-label">Rate per Jam (IDR)</label>
              <input
                className="form-input"
                type="number"
                min={0}
                step={10000}
                value={profile.defaultHourlyRate}
                onChange={(e) =>
                  updateProfile({ defaultHourlyRate: Number(e.target.value) })
                }
              />
              <span className="field-hint">
                Rp {profile.defaultHourlyRate.toLocaleString("id-ID")}/jam ·{" "}
                ~Rp {(profile.defaultHourlyRate * 8).toLocaleString("id-ID")}/hari
              </span>
            </div>
            <div className="form-field">
              <label className="form-label">Mata Uang Default</label>
              <select
                className="form-input form-select"
                value={profile.defaultCurrency}
                onChange={(e) =>
                  updateProfile({ defaultCurrency: e.target.value as "IDR" | "USD" })
                }
              >
                <option value="IDR">IDR (Rupiah)</option>
                <option value="USD">USD (Dollar)</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-field">
              <label className="form-label">PPN Default (%)</label>
              <input
                className="form-input"
                type="number"
                min={0}
                max={100}
                value={profile.defaultTaxPercent}
                onChange={(e) =>
                  updateProfile({ defaultTaxPercent: Number(e.target.value) })
                }
              />
            </div>
            <div className="form-field">
              <label className="form-label">Diskon Default (%)</label>
              <input
                className="form-input"
                type="number"
                min={0}
                max={100}
                value={profile.defaultDiscountPercent}
                onChange={(e) =>
                  updateProfile({ defaultDiscountPercent: Number(e.target.value) })
                }
              />
            </div>
          </div>
        </div>

        {/* ── Notes default ── */}
        <div className="form-section">
          <div className="form-section-title">📝 Catatan Default Proposal</div>
          <div className="form-field">
            <label className="form-label">Catatan (tampil di semua proposal)</label>
            <textarea
              className="form-input form-textarea"
              rows={3}
              value={profile.notes ?? ""}
              placeholder="Contoh: Harga belum termasuk domain & hosting. Revisi di luar scope akan dikenakan biaya tambahan."
              onChange={(e) => updateProfile({ notes: e.target.value })}
            />
          </div>
        </div>
      </div>

      <div className="settings-footer">
        <button className="btn-primary" onClick={saveProfile}>
          <Save size={15} />
          Simpan Semua Settings
        </button>
      </div>
    </div>
  );
}
