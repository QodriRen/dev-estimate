import {
  FileText,
  Table2,
  Sparkles,
  Download,
  Settings,
  Plus,
  FolderOpen,
  Trash2,
  Copy,
} from "lucide-react";
import { Tab } from "../App";
import { useStore } from "../store/useStore";
import toast from "react-hot-toast";

interface Props {
  activeTab: Tab;
  setActiveTab: (t: Tab) => void;
}

const NAV_ITEMS: { id: Tab; label: string; icon: React.ElementType; requiresProject: boolean }[] = [
  { id: "project",  label: "Detail Project", icon: FileText,  requiresProject: true  },
  { id: "modules",  label: "Modul & Estimasi", icon: Table2, requiresProject: true  },
  { id: "ai",       label: "AI Assistant",   icon: Sparkles,  requiresProject: true  },
  { id: "export",   label: "Export",          icon: Download,  requiresProject: true  },
  { id: "settings", label: "Settings",        icon: Settings,  requiresProject: false },
];

export default function Sidebar({ activeTab, setActiveTab }: Props) {
  const {
    createProject,
    deleteProject,
    duplicateProject,
    openProject,
    activeProject,
    projectList,
    activeProjectId,
  } = useStore();

  const projects = projectList();
  const current = activeProject();

  function handleNew() {
    createProject();
    setActiveTab("project");
    toast.success("Project baru dibuat!");
  }

  function handleDelete(id: string, name: string) {
    if (!confirm(`Hapus project "${name}"? Tindakan ini tidak bisa dibatalkan.`)) return;
    deleteProject(id);
    toast.success("Project dihapus.");
  }

  function handleDuplicate(id: string) {
    duplicateProject(id);
    setActiveTab("project");
    toast.success("Project berhasil diduplikasi!");
  }

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <span className="logo-icon">⚡</span>
        <div>
          <div className="logo-title">DevEstimate</div>
          <div className="logo-sub">Project Estimator</div>
        </div>
      </div>

      {/* New Project */}
      <button className="btn-new-project" onClick={handleNew}>
        <Plus size={16} />
        Project Baru
      </button>

      {/* Project List */}
      <div className="sidebar-section-label">PROJECT TERSIMPAN</div>
      <div className="project-list">
        {projects.length === 0 && (
          <div className="project-list-empty">Belum ada project.<br />Klik "Project Baru" untuk mulai.</div>
        )}
        {projects.map((p) => (
          <div
            key={p.id}
            className={`project-item ${p.id === activeProjectId ? "active" : ""}`}
            onClick={() => { openProject(p.id); setActiveTab("project"); }}
          >
            <div className="project-item-name">
              {p.meta.projectName || "Unnamed Project"}
            </div>
            <div className="project-item-meta">
              {p.meta.clientName || "—"} · {p.modules.length} modul
            </div>
            <div className="project-item-actions" onClick={(e) => e.stopPropagation()}>
              <button
                title="Duplikasi"
                onClick={() => handleDuplicate(p.id)}
                className="icon-btn"
              >
                <Copy size={12} />
              </button>
              <button
                title="Hapus"
                onClick={() => handleDelete(p.id, p.meta.projectName || "Unnamed")}
                className="icon-btn danger"
              >
                <Trash2 size={12} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Nav */}
      <div className="sidebar-section-label" style={{ marginTop: "auto" }}>NAVIGASI</div>
      <nav className="sidebar-nav">
        {NAV_ITEMS.map(({ id, label, icon: Icon, requiresProject }) => (
          <button
            key={id}
            className={`nav-item ${activeTab === id ? "active" : ""} ${requiresProject && !current ? "disabled" : ""}`}
            onClick={() => {
              if (requiresProject && !current) {
                toast("Buat atau pilih project dulu.", { icon: "💡" });
                return;
              }
              setActiveTab(id);
            }}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </nav>
    </aside>
  );
}
