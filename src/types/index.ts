// ─── Core Domain Types ────────────────────────────────────────────────────────

export type Currency = "IDR" | "USD";
export type Complexity = "low" | "medium" | "high" | "very_high";
export type ExportFormat = "pdf" | "excel";

export interface FreelancerProfile {
  name: string;
  email: string;
  phone: string;
  website: string;
  logoBase64?: string;
  defaultHourlyRate: number;
  defaultCurrency: Currency;
  defaultTaxPercent: number;
  defaultDiscountPercent: number;
  bankAccount?: string;
  notes?: string;
}

export interface ModuleItem {
  id: string;
  name: string;
  description: string;
  complexity: Complexity;
  estimatedHours: number;
  hourlyRate: number;
  includeInTotal: boolean;
  aiGenerated: boolean;
  notes?: string;
}

export interface ProjectMeta {
  clientName: string;
  clientEmail: string;
  clientCompany?: string;
  projectName: string;
  projectDescription: string;
  startDate: string;       // ISO string
  endDate: string;
  currency: Currency;
  taxPercent: number;
  discountPercent: number;
  paymentTerms: string;
  revisionRounds: number;
  notes?: string;
}

export interface Project {
  id: string;
  meta: ProjectMeta;
  modules: ModuleItem[];
  createdAt: string;
  updatedAt: string;
  version: number;
}

export interface ProjectSummary {
  subtotalHours: number;
  subtotalAmount: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  currency: Currency;
}

// ─── AI Types ─────────────────────────────────────────────────────────────────

export interface AIEstimateRequest {
  projectDescription: string;
  techStack?: string;
  currency: Currency;
  hourlyRate: number;
}

export interface AIEstimateResponse {
  modules: Omit<ModuleItem, "id" | "aiGenerated">[];
  reasoning: string;
  totalHours: number;
  riskNotes: string;
}

// ─── UI State ─────────────────────────────────────────────────────────────────

export interface Toast {
  id: string;
  type: "success" | "error" | "info" | "loading";
  message: string;
}

export interface AppSettings {
  profile: FreelancerProfile;
  ollamaModel: string;
  ollamaBaseUrl: string;
  theme: "dark" | "light";
  language: "id" | "en";
  autoSave: boolean;
  recentProjectIds: string[];
}

// ─── Constants ────────────────────────────────────────────────────────────────

export const COMPLEXITY_LABELS: Record<Complexity, string> = {
  low: "Mudah",
  medium: "Sedang",
  high: "Kompleks",
  very_high: "Sangat Kompleks",
};

export const COMPLEXITY_MULTIPLIERS: Record<Complexity, number> = {
  low: 1,
  medium: 1.5,
  high: 2.2,
  very_high: 3.5,
};

export const DEFAULT_PROFILE: FreelancerProfile = {
  name: "",
  email: "",
  phone: "",
  website: "",
  defaultHourlyRate: 150000,
  defaultCurrency: "IDR",
  defaultTaxPercent: 11,
  defaultDiscountPercent: 0,
};

export const DEFAULT_PROJECT_META: ProjectMeta = {
  clientName: "",
  clientEmail: "",
  clientCompany: "",
  projectName: "",
  projectDescription: "",
  startDate: new Date().toISOString().split("T")[0],
  endDate: "",
  currency: "IDR",
  taxPercent: 11,
  discountPercent: 0,
  paymentTerms: "50% di awal, 50% setelah selesai",
  revisionRounds: 2,
  notes: "",
};

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  IDR: "Rp",
  USD: "$",
};
