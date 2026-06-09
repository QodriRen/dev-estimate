import { Plus, Sparkles, FileText, Download } from "lucide-react";
import { useStore } from "../store/useStore";

export default function WelcomeScreen() {
  const { createProject, projectList } = useStore();
  const projects = projectList();

  return (
    <div className="welcome">
      <div className="welcome-hero">
        <div className="welcome-logo">⚡</div>
        <h1 className="welcome-title">DevEstimate</h1>
        <p className="welcome-sub">
          Buat estimasi project yang profesional dalam hitungan menit.<br />
          Dengan bantuan AI atau manual — hasilnya proposal siap kirim ke klien.
        </p>
        <button
          className="btn-primary btn-lg"
          onClick={() => createProject()}
        >
          <Plus size={18} />
          Buat Project Baru
        </button>
      </div>

      <div className="welcome-features">
        <div className="feature-card">
          <Sparkles size={28} className="feature-icon ai" />
          <h3>AI Generate Estimasi</h3>
          <p>Tulis deskripsi project, AI breakdown jadi modul-modul detail dengan estimasi jam yang realistis.</p>
        </div>
        <div className="feature-card">
          <FileText size={28} className="feature-icon pdf" />
          <h3>Edit Manual & Presisi</h3>
          <p>Tambah modul, edit jam & rate per modul, drag-drop untuk urutan, toggle include/exclude.</p>
        </div>
        <div className="feature-card">
          <Download size={28} className="feature-icon export" />
          <h3>Export PDF & Excel</h3>
          <p>Proposal PDF profesional atau spreadsheet Excel detail — siap dikirim ke klien kapan saja.</p>
        </div>
      </div>

      {projects.length > 0 && (
        <div className="welcome-recent">
          <p className="welcome-recent-title">Atau buka project yang tersimpan dari sidebar kiri.</p>
        </div>
      )}
    </div>
  );
}
