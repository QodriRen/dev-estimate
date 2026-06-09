import { useStore } from "../../store/useStore";
import toast from "react-hot-toast";

export default function ProjectForm() {
  const { activeProject, updateMeta } = useStore();
  const project = activeProject();
  if (!project) return null;
  const meta = project.meta;

  function field(
    label: string,
    key: keyof typeof meta,
    type = "text",
    placeholder = ""
  ) {
    return (
      <div className="form-field">
        <label className="form-label">{label}</label>
        <input
          className="form-input"
          type={type}
          value={(meta[key] as string) ?? ""}
          placeholder={placeholder}
          onChange={(e) => updateMeta({ [key]: e.target.value })}
        />
      </div>
    );
  }

  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Detail Project</h2>
          <p className="panel-desc">Informasi ini akan tampil di proposal PDF/Excel yang dikirim ke klien.</p>
        </div>
        <button
          className="btn-primary"
          onClick={() => toast.success("Tersimpan otomatis!")}
        >
          ✓ Auto-saved
        </button>
      </div>

      <div className="form-grid">
        {/* ── Project Info ── */}
        <div className="form-section">
          <div className="form-section-title">📋 Informasi Project</div>
          {field("Nama Project *", "projectName", "text", "Contoh: Website E-commerce Toko Baju")}
          <div className="form-field">
            <label className="form-label">Deskripsi Project *</label>
            <textarea
              className="form-input form-textarea"
              value={meta.projectDescription}
              placeholder="Jelaskan scope project secara detail. AI akan pakai ini untuk generate estimasi otomatis."
              rows={4}
              onChange={(e) => updateMeta({ projectDescription: e.target.value })}
            />
          </div>
        </div>

        {/* ── Client Info ── */}
        <div className="form-section">
          <div className="form-section-title">👤 Informasi Klien</div>
          {field("Nama Klien *", "clientName", "text", "Budi Santoso")}
          {field("Email Klien", "clientEmail", "email", "budi@company.com")}
          {field("Perusahaan / Brand", "clientCompany", "text", "PT Maju Mundur")}
        </div>

        {/* ── Timeline ── */}
        <div className="form-section">
          <div className="form-section-title">📅 Timeline</div>
          <div className="form-row">
            {field("Tanggal Mulai", "startDate", "date")}
            {field("Estimasi Selesai", "endDate", "date")}
          </div>
        </div>

        {/* ── Financial ── */}
        <div className="form-section">
          <div className="form-section-title">💰 Keuangan</div>
          <div className="form-row">
            <div className="form-field">
              <label className="form-label">Mata Uang</label>
              <select
                className="form-input form-select"
                value={meta.currency}
                onChange={(e) => updateMeta({ currency: e.target.value as "IDR" | "USD" })}
              >
                <option value="IDR">IDR (Rupiah)</option>
                <option value="USD">USD (Dollar)</option>
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">PPN (%)</label>
              <input
                className="form-input"
                type="number"
                min={0}
                max={100}
                value={meta.taxPercent}
                onChange={(e) => updateMeta({ taxPercent: Number(e.target.value) })}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Diskon (%)</label>
              <input
                className="form-input"
                type="number"
                min={0}
                max={100}
                value={meta.discountPercent}
                onChange={(e) =>
                  updateMeta({ discountPercent: Number(e.target.value) })
                }
              />
            </div>
          </div>
        </div>

        {/* ── Terms ── */}
        <div className="form-section">
          <div className="form-section-title">📝 Syarat & Ketentuan</div>
          <div className="form-row">
            <div className="form-field">
              <label className="form-label">Syarat Pembayaran</label>
              <select
                className="form-input form-select"
                value={meta.paymentTerms}
                onChange={(e) => updateMeta({ paymentTerms: e.target.value })}
              >
                <option value="50% di awal, 50% setelah selesai">50% di awal, 50% setelah selesai</option>
                <option value="30% DP, 40% proses, 30% selesai">30% DP, 40% proses, 30% selesai</option>
                <option value="Lunas di awal">Lunas di awal</option>
                <option value="Lunas setelah selesai">Lunas setelah selesai</option>
                <option value="Net 30 hari">Net 30 hari</option>
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Jumlah Revisi</label>
              <input
                className="form-input"
                type="number"
                min={0}
                max={10}
                value={meta.revisionRounds}
                onChange={(e) =>
                  updateMeta({ revisionRounds: Number(e.target.value) })
                }
              />
            </div>
          </div>
          <div className="form-field">
            <label className="form-label">Catatan Tambahan (opsional)</label>
            <textarea
              className="form-input form-textarea"
              value={meta.notes ?? ""}
              placeholder="Catatan khusus untuk klien, asumsi project, dll."
              rows={3}
              onChange={(e) => updateMeta({ notes: e.target.value })}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
