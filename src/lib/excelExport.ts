import * as XLSX from "xlsx";
import { Project, ProjectSummary, FreelancerProfile } from "../types";
import { formatCurrency, formatHours } from "./aiService";

export function exportToExcel(
  project: Project,
  summary: ProjectSummary,
  profile: FreelancerProfile
): Blob {
  const wb = XLSX.utils.book_new();

  // ── Sheet 1: Estimasi ──────────────────────────────────────────────────────
  const included = project.modules.filter((m) => m.includeInTotal);

  const rows: any[][] = [
    // Header info
    ["PROJECT PROPOSAL - ESTIMASI BIAYA"],
    [],
    ["Project", project.meta.projectName],
    ["Klien", project.meta.clientName],
    ["Perusahaan", project.meta.clientCompany ?? ""],
    ["Freelancer", profile.name],
    ["Tanggal Proposal", new Date().toLocaleDateString("id-ID")],
    ["Timeline", `${project.meta.startDate} s/d ${project.meta.endDate}`],
    [],
    // Table header
    ["No", "Modul / Pekerjaan", "Deskripsi", "Kompleksitas", "Jam", "Rate/Jam", "Subtotal"],
  ];

  const COMPLEXITY_ID: Record<string, string> = {
    low: "Mudah",
    medium: "Sedang",
    high: "Kompleks",
    very_high: "Sangat Kompleks",
  };

  included.forEach((m, i) => {
    rows.push([
      i + 1,
      m.name,
      m.description,
      COMPLEXITY_ID[m.complexity] ?? m.complexity,
      m.estimatedHours,
      m.hourlyRate,
      m.estimatedHours * m.hourlyRate,
    ]);
  });

  // Summary
  rows.push(
    [],
    ["", "", "", "", "", "Subtotal", summary.subtotalAmount],
    [
      "",
      "",
      "",
      "",
      "",
      `Diskon (${project.meta.discountPercent}%)`,
      -summary.discountAmount,
    ],
    [
      "",
      "",
      "",
      "",
      "",
      `PPN (${project.meta.taxPercent}%)`,
      summary.taxAmount,
    ],
    ["", "", "", "", "", "TOTAL", summary.totalAmount],
    [],
    ["Total Jam", summary.subtotalHours],
    ["Syarat Pembayaran", project.meta.paymentTerms],
    ["Revisi Termasuk", `${project.meta.revisionRounds}x`],
    [],
    ["Catatan", project.meta.notes ?? ""]
  );

  const ws = XLSX.utils.aoa_to_sheet(rows);

  // Column widths
  ws["!cols"] = [
    { wch: 4 },
    { wch: 28 },
    { wch: 42 },
    { wch: 16 },
    { wch: 8 },
    { wch: 16 },
    { wch: 20 },
  ];

  XLSX.utils.book_append_sheet(wb, ws, "Estimasi");

  // ── Sheet 2: Semua Modul (termasuk yg diexclude) ─────────────────────────
  const allRows: any[][] = [
    ["No", "Modul", "Deskripsi", "Kompleksitas", "Jam", "Rate/Jam", "Total", "Termasuk?", "AI?"],
  ];
  project.modules.forEach((m, i) => {
    allRows.push([
      i + 1,
      m.name,
      m.description,
      COMPLEXITY_ID[m.complexity] ?? m.complexity,
      m.estimatedHours,
      m.hourlyRate,
      m.estimatedHours * m.hourlyRate,
      m.includeInTotal ? "Ya" : "Tidak",
      m.aiGenerated ? "Ya" : "Tidak",
    ]);
  });

  const ws2 = XLSX.utils.aoa_to_sheet(allRows);
  ws2["!cols"] = [
    { wch: 4 }, { wch: 28 }, { wch: 42 }, { wch: 16 },
    { wch: 8 }, { wch: 16 }, { wch: 20 }, { wch: 10 }, { wch: 8 },
  ];
  XLSX.utils.book_append_sheet(wb, ws2, "Semua Modul");

  // Output blob
  const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  return new Blob([wbout], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}
