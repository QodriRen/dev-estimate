import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { sqliteStorage } from "../lib/sqliteStorage";
import { v4 as uuid } from "uuid";
import {
  Project,
  ProjectMeta,
  ModuleItem,
  AppSettings,
  FreelancerProfile,
  DEFAULT_PROFILE,
  DEFAULT_PROJECT_META,
  ProjectSummary,
  Currency,
} from "../types";

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function calcSummary(
  modules: ModuleItem[],
  taxPercent: number,
  discountPercent: number,
  currency: Currency
): ProjectSummary {
  const included = modules.filter((m) => m.includeInTotal);
  const subtotalHours = included.reduce((s, m) => s + m.estimatedHours, 0);
  const subtotalAmount = included.reduce(
    (s, m) => s + m.estimatedHours * m.hourlyRate,
    0
  );
  const discountAmount = (subtotalAmount * discountPercent) / 100;
  const afterDiscount = subtotalAmount - discountAmount;
  const taxAmount = (afterDiscount * taxPercent) / 100;
  const totalAmount = afterDiscount + taxAmount;
  return { subtotalHours, subtotalAmount, discountAmount, taxAmount, totalAmount, currency };
}

function newProject(): Project {
  return {
    id: uuid(),
    meta: { ...DEFAULT_PROJECT_META },
    modules: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    version: 1,
  };
}

// ─── Store Types ──────────────────────────────────────────────────────────────

interface ProjectStore {
  projects: Record<string, Project>;
  activeProjectId: string | null;
  settings: AppSettings;
  isAILoading: boolean;
  aiError: string | null;

  createProject: () => string;
  openProject: (id: string) => void;
  deleteProject: (id: string) => void;
  duplicateProject: (id: string) => string;
  saveProject: (project: Project) => void;
  updateMeta: (meta: Partial<ProjectMeta>) => void;

  addModule: (module?: Partial<ModuleItem>) => void;
  updateModule: (id: string, changes: Partial<ModuleItem>) => void;
  deleteModule: (id: string) => void;
  reorderModules: (from: number, to: number) => void;
  toggleModule: (id: string) => void;

  setAILoading: (v: boolean) => void;
  setAIError: (e: string | null) => void;
  applyAIModules: (modules: Omit<ModuleItem, "id" | "aiGenerated">[]) => void;

  updateProfile: (profile: Partial<FreelancerProfile>) => void;
  updateSettings: (s: Partial<AppSettings>) => void;

  activeProject: () => Project | null;
  summary: () => ProjectSummary | null;
  projectList: () => Project[];
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useStore = create<ProjectStore>()(
  persist(
    (set, get) => ({
      projects: {},
      activeProjectId: null,
      isAILoading: false,
      aiError: null,

      settings: {
        profile: { ...DEFAULT_PROFILE },
        ollamaModel: "qwen2.5:14b",
        ollamaBaseUrl: "http://localhost:11434",
        theme: "dark" as const,
        language: "id" as const,
        autoSave: true,
        recentProjectIds: [],
      },

      createProject() {
        const p = newProject();
        set((s) => ({
          projects: { ...s.projects, [p.id]: p },
          activeProjectId: p.id,
          settings: {
            ...s.settings,
            recentProjectIds: [p.id, ...s.settings.recentProjectIds.filter((id) => id !== p.id)].slice(0, 10),
          },
        }));
        return p.id;
      },

      openProject(id) {
        set((s) => ({
          activeProjectId: id,
          settings: {
            ...s.settings,
            recentProjectIds: [id, ...s.settings.recentProjectIds.filter((x) => x !== id)].slice(0, 10),
          },
        }));
      },

      deleteProject(id) {
        set((s) => {
          const projects = { ...s.projects };
          delete projects[id];
          const remaining = Object.keys(projects);
          return {
            projects,
            activeProjectId: s.activeProjectId === id ? (remaining[0] ?? null) : s.activeProjectId,
            settings: {
              ...s.settings,
              recentProjectIds: s.settings.recentProjectIds.filter((x) => x !== id),
            },
          };
        });
      },

      duplicateProject(id) {
        const original = get().projects[id];
        if (!original) return id;
        const copy: Project = {
          ...JSON.parse(JSON.stringify(original)),
          id: uuid(),
          meta: { ...original.meta, projectName: `${original.meta.projectName} (Salinan)` },
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        set((s) => ({ projects: { ...s.projects, [copy.id]: copy }, activeProjectId: copy.id }));
        return copy.id;
      },

      saveProject(project) {
        set((s) => ({
          projects: { ...s.projects, [project.id]: { ...project, updatedAt: new Date().toISOString() } },
        }));
      },

      updateMeta(meta) {
        const id = get().activeProjectId;
        if (!id) return;
        set((s) => {
          const p = s.projects[id];
          if (!p) return s;
          return {
            projects: {
              ...s.projects,
              [id]: { ...p, meta: { ...p.meta, ...meta }, updatedAt: new Date().toISOString() },
            },
          };
        });
      },

      addModule(partial = {}) {
        const id = get().activeProjectId;
        if (!id) return;
        const module: ModuleItem = {
          id: uuid(),
          name: "Modul Baru",
          description: "",
          complexity: "medium",
          estimatedHours: 8,
          hourlyRate: get().settings.profile.defaultHourlyRate || 150000,
          includeInTotal: true,
          aiGenerated: false,
          ...partial,
        };
        set((s) => {
          const p = s.projects[id];
          if (!p) return s;
          return {
            projects: {
              ...s.projects,
              [id]: { ...p, modules: [...p.modules, module], updatedAt: new Date().toISOString() },
            },
          };
        });
      },

      updateModule(moduleId, changes) {
        const id = get().activeProjectId;
        if (!id) return;
        set((s) => {
          const p = s.projects[id];
          if (!p) return s;
          return {
            projects: {
              ...s.projects,
              [id]: {
                ...p,
                modules: p.modules.map((m) => m.id === moduleId ? { ...m, ...changes } : m),
                updatedAt: new Date().toISOString(),
              },
            },
          };
        });
      },

      deleteModule(moduleId) {
        const id = get().activeProjectId;
        if (!id) return;
        set((s) => {
          const p = s.projects[id];
          if (!p) return s;
          return {
            projects: {
              ...s.projects,
              [id]: { ...p, modules: p.modules.filter((m) => m.id !== moduleId), updatedAt: new Date().toISOString() },
            },
          };
        });
      },

      reorderModules(from, to) {
        const id = get().activeProjectId;
        if (!id) return;
        set((s) => {
          const p = s.projects[id];
          if (!p) return s;
          const modules = [...p.modules];
          const [moved] = modules.splice(from, 1);
          modules.splice(to, 0, moved);
          return {
            projects: {
              ...s.projects,
              [id]: { ...p, modules, updatedAt: new Date().toISOString() },
            },
          };
        });
      },

      toggleModule(moduleId) {
        const id = get().activeProjectId;
        if (!id) return;
        set((s) => {
          const p = s.projects[id];
          if (!p) return s;
          return {
            projects: {
              ...s.projects,
              [id]: {
                ...p,
                modules: p.modules.map((m) => m.id === moduleId ? { ...m, includeInTotal: !m.includeInTotal } : m),
              },
            },
          };
        });
      },

      setAILoading(v) { set({ isAILoading: v }); },
      setAIError(e) { set({ aiError: e }); },

      applyAIModules(modules) {
        const id = get().activeProjectId;
        if (!id) return;
        const rate = get().settings.profile.defaultHourlyRate || 150000;
        const newModules: ModuleItem[] = modules.map((m) => ({
          ...m,
          id: uuid(),
          aiGenerated: true,
          hourlyRate: rate,
        }));
        set((s) => {
          const p = s.projects[id];
          if (!p) return s;
          return {
            projects: {
              ...s.projects,
              [id]: { ...p, modules: [...p.modules, ...newModules], updatedAt: new Date().toISOString() },
            },
          };
        });
      },

      updateProfile(profile) {
        set((s) => ({ settings: { ...s.settings, profile: { ...s.settings.profile, ...profile } } }));
      },

      updateSettings(changes) {
        set((s) => ({ settings: { ...s.settings, ...changes } }));
      },

      activeProject() {
        const id = get().activeProjectId;
        return id ? get().projects[id] ?? null : null;
      },

      summary() {
        const p = get().activeProject();
        if (!p) return null;
        return calcSummary(p.modules, p.meta.taxPercent, p.meta.discountPercent, p.meta.currency);
      },

      projectList() {
        return Object.values(get().projects).sort(
          (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
      },
    }),
    {
      name: "devestimate-storage",
      storage: createJSONStorage(() => sqliteStorage),
    }
  )
);
