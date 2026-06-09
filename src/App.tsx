import { useState } from "react";
import { Toaster } from "react-hot-toast";
import Sidebar from "./components/Sidebar";
import ProjectForm from "./components/ProjectForm/ProjectForm";
import ModuleTable from "./components/ModuleTable/ModuleTable";
import AIAssistant from "./components/AIAssistant/AIAssistant";
import ExportPanel from "./components/ExportPanel/ExportPanel";
import SettingsPanel from "./components/Settings/SettingsPanel";
import WelcomeScreen from "./components/WelcomeScreen";
import { useStore } from "./store/useStore";
import "./index.css";

export type Tab = "project" | "modules" | "ai" | "export" | "settings";

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("project");
  const activeProject = useStore((s) => s.activeProject());

  return (
    <div className="app-shell">
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#16213e",
            color: "#eaeaea",
            border: "1px solid #0f3460",
            fontSize: "13px",
          },
          success: { iconTheme: { primary: "#10b981", secondary: "#fff" } },
          error: { iconTheme: { primary: "#e94560", secondary: "#fff" } },
        }}
      />
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="main-content">
        {!activeProject && activeTab !== "settings" ? (
          <WelcomeScreen />
        ) : (
          <>
            {activeTab === "project" && <ProjectForm />}
            {activeTab === "modules" && <ModuleTable />}
            {activeTab === "ai" && <AIAssistant />}
            {activeTab === "export" && <ExportPanel />}
            {activeTab === "settings" && <SettingsPanel />}
          </>
        )}
      </main>
    </div>
  );
}
