import { useState } from "react";
import { FileText, FileSpreadsheet, Download, AlertCircle, CheckCircle2 } from "lucide-react";
import { useStore } from "../../store/useStore";
import { exportToPDF } from "../../lib/pdfExport";
import { exportToExcel } from "../../lib/excelExport";
import { downloadBlob, slugify } from "../../lib/utils";
import { formatCurrency, formatHours } from "../../lib/aiService";
import toast from "react-hot-toast";

export default function ExportPanel() {
  const { activeProject, summary, settings } = useStore();
  const project = activeProject();
  const sum = summary();

  const [exporting, setExporting] = useState<"pdf" | "excel" | null>(null);

  if (!project) return null;

  const hasModules = project.modules.filter((m) => m.includeInTotal).length > 0;
  const hasClientName = Boolean(project.meta.clientName);
  const hasProjectName = Boolean(project.meta.projectName);
  const hasFreelancerName = Boolean(settings.profile.name);

  const checks = [
    { label: "Nama project diisi", ok: hasProjectName },
    { label: "Nama klien diisi", ok: hasClientName },
    { label: "Nama freelancer diisi (Settings)", ok: hasFreelancerName },
    { label: "Ada minimal 1 modul", ok: hasModules },
  ];
  const readyToExport = checks.every((c) => c.ok);

  async function handleExportPDF() {
    if (!project || !sum) return;
    setExporting("pdf");
    try {
      const blob = await exportToPDF(project, sum, settings.profile);
      const filename = `Proposal_${slugify(project.meta.projectName || "project")}_${new Date().toISOString().slice(0, 10)}.pdf`;
      downloadBlob(blob, filename);
      toast.success("PDF berhasil didownload!");
    } catch (e: any) {
      toast.error(`Gagal export PDF: ${e.message}`);
    } finally {
      setExporting(null);
    }
  }

  function handleExportExcel() {
    if (!project || !sum) return;
    setExporting("excel");
    try {
      const blob = exportToExcel(project, sum, settings.profile);
      const filename = `Estimasi_${slugify(project.meta.projectName || "project")}_${new Date().toISOString().slice(0, 10)}.xlsx`;
      downloadBlob(blob, filename);
      toast.success("Excel berhasil didownload!");
    } catch (e: any) {
      toast.error(`Gagal export Excel: ${e.message}`);
    } finally {
      setExporting(null);
    }
  }

  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Export Proposal</h2>
          <p className="panel-desc">
            Download proposal siap kirim ke klien dalam format PDF atau Excel.
          </p>
        </div>
      </div>

      {/* Checklist */}
      <div className="export-checklist">
        <div className="export-checklist-title">Checklist sebelum export:</div>
        {checks.map((c) => (
          <div key={c.label} className={`check-item ${c.ok ? "ok" : "nok"}`}>
            {c.ok ? (
              <CheckCircle2 size={15} className="check-icon ok" />
            ) : (
              <AlertCircle size={15} className="check-icon nok" />
            )}
            <span>{c.label}</span>
          </div>
        ))}
      </div>

      {/* Summary Preview */}
      {sum && (
        <div className="export-preview">
          <div className="export-preview-title">Preview Ringkasan</div>
          <div className="preview-grid">
            <div className="preview-item">
              <span className="preview-label">Project</span>
              <span className="preview-val">{project.meta.projectName || "—"}</span>
            </div>
            <div className="preview-item">
              <span className="preview-label">Klien</span>
              <span className="preview-val">{project.meta.clientName || "—"}</span>
            </div>
            <div className="preview-item">
              <span className="preview-label">Total Jam</span>
              <span className="preview-val">{formatHours(sum.subtotalHours)}</span>
            </div>
            <div className="preview-item">
              <span className="preview-label">Modul</span>
              <span className="preview-val">{project.modules.filter(m => m.includeInTotal).length} modul</span>
            </div>
            <div className="preview-item">
              <span className="preview-label">Subtotal</span>
              <span className="preview-val">{formatCurrency(sum.subtotalAmount, project.meta.currency)}</span>
            </div>
            {sum.discountAmount > 0 && (
              <div className="preview-item">
                <span className="preview-label">Diskon {project.meta.discountPercent}%</span>
                <span className="preview-val text-red">-{formatCurrency(sum.discountAmount, project.meta.currency)}</span>
              </div>
            )}
            <div className="preview-item">
              <span className="preview-label">PPN {project.meta.taxPercent}%</span>
              <span className="preview-val">{formatCurrency(sum.taxAmount, project.meta.currency)}</span>
            </div>
            <div className="preview-item highlight">
              <span className="preview-label">TOTAL</span>
              <span className="preview-val total">{formatCurrency(sum.totalAmount, project.meta.currency)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Export Buttons */}
      <div className="export-buttons">
        <button
          className="export-btn pdf"
          onClick={handleExportPDF}
          disabled={!readyToExport || exporting !== null}
        >
          <FileText size={24} />
          <div>
            <div className="export-btn-title">Export PDF</div>
            <div className="export-btn-sub">Proposal profesional siap kirim ke klien</div>
          </div>
          {exporting === "pdf" ? (
            <div className="export-spinner" />
          ) : (
            <Download size={18} className="export-arrow" />
          )}
        </button>

        <button
          className="export-btn excel"
          onClick={handleExportExcel}
          disabled={!readyToExport || exporting !== null}
        >
          <FileSpreadsheet size={24} />
          <div>
            <div className="export-btn-title">Export Excel</div>
            <div className="export-btn-sub">Breakdown detail + semua modul dalam spreadsheet</div>
          </div>
          {exporting === "excel" ? (
            <div className="export-spinner" />
          ) : (
            <Download size={18} className="export-arrow" />
          )}
        </button>
      </div>

      {!readyToExport && (
        <p className="export-warn">
          Lengkapi checklist di atas untuk mengaktifkan tombol export.
        </p>
      )}
    </div>
  );
}
