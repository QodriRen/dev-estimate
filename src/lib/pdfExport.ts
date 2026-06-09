import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Project, ProjectSummary, FreelancerProfile } from "../types";
import { formatCurrency, formatHours } from "./aiService";

// ─── Color Palette ────────────────────────────────────────────────────────────
const C = {
  primary: [15, 52, 96] as [number, number, number],     // deep blue
  accent: [233, 69, 96] as [number, number, number],      // coral red
  dark: [26, 26, 46] as [number, number, number],
  muted: [100, 100, 140] as [number, number, number],
  light: [245, 247, 252] as [number, number, number],
  white: [255, 255, 255] as [number, number, number],
  green: [16, 185, 129] as [number, number, number],
};

function rgb(c: [number, number, number]) {
  return { r: c[0], g: c[1], b: c[2] };
}

// ─── PDF Generator ────────────────────────────────────────────────────────────

export async function exportToPDF(
  project: Project,
  summary: ProjectSummary,
  profile: FreelancerProfile
): Promise<Blob> {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pw = doc.internal.pageSize.getWidth();
  const ph = doc.internal.pageSize.getHeight();
  const margin = 20;

  // ── Header bar ──
  doc.setFillColor(...C.primary);
  doc.rect(0, 0, pw, 42, "F");

  // Title
  doc.setTextColor(...C.white);
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text("PROJECT PROPOSAL", margin, 18);

  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text(project.meta.projectName || "Untitled Project", margin, 28);

  // Proposal date top right
  doc.setFontSize(9);
  doc.text(
    `Tanggal: ${new Date().toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })}`,
    pw - margin,
    18,
    { align: "right" }
  );

  // ── Freelancer & Client info ──
  let y = 52;

  // Two-column info block
  // Left: Freelancer
  doc.setFillColor(...C.light);
  doc.rect(margin, y, (pw - margin * 2) / 2 - 4, 36, "F");
  doc.setTextColor(...C.muted);
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.text("DARI", margin + 4, y + 6);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...C.dark);
  doc.setFontSize(10);
  doc.text(profile.name || "Nama Freelancer", margin + 4, y + 13);
  doc.setFontSize(8);
  doc.setTextColor(...C.muted);
  if (profile.email) doc.text(profile.email, margin + 4, y + 20);
  if (profile.phone) doc.text(profile.phone, margin + 4, y + 26);
  if (profile.website) doc.text(profile.website, margin + 4, y + 32);

  // Right: Client
  const cx = pw / 2 + 4;
  doc.setFillColor(...C.light);
  doc.rect(cx, y, (pw - margin * 2) / 2 - 4, 36, "F");
  doc.setTextColor(...C.muted);
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.text("UNTUK", cx + 4, y + 6);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...C.dark);
  doc.setFontSize(10);
  doc.text(project.meta.clientName || "Nama Klien", cx + 4, y + 13);
  doc.setFontSize(8);
  doc.setTextColor(...C.muted);
  if (project.meta.clientCompany)
    doc.text(project.meta.clientCompany, cx + 4, y + 20);
  if (project.meta.clientEmail)
    doc.text(project.meta.clientEmail, cx + 4, y + 26);

  y += 44;

  // ── Project Description ──
  if (project.meta.projectDescription) {
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...C.primary);
    doc.text("DESKRIPSI PROJECT", margin, y);
    y += 5;
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...C.dark);
    const lines = doc.splitTextToSize(
      project.meta.projectDescription,
      pw - margin * 2
    );
    doc.text(lines, margin, y);
    y += lines.length * 4.5 + 6;
  }

  // ── Modules Table ──
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...C.primary);
  doc.text("RINCIAN PEKERJAAN", margin, y);
  y += 3;

  const included = project.modules.filter((m) => m.includeInTotal);

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    head: [["No", "Modul / Pekerjaan", "Kompleksitas", "Estimasi Jam", "Harga"]],
    body: included.map((m, i) => [
      i + 1,
      [m.name, m.description ? `\n${m.description}` : ""].join(""),
      {
        low: "Mudah",
        medium: "Sedang",
        high: "Kompleks",
        very_high: "Sangat Kompleks",
      }[m.complexity] ?? m.complexity,
      formatHours(m.estimatedHours),
      formatCurrency(m.estimatedHours * m.hourlyRate, project.meta.currency),
    ]),
    headStyles: {
      fillColor: C.primary,
      textColor: C.white,
      fontSize: 8,
      fontStyle: "bold",
    },
    bodyStyles: { fontSize: 8, textColor: C.dark },
    alternateRowStyles: { fillColor: C.light },
    columnStyles: {
      0: { cellWidth: 8, halign: "center" },
      2: { cellWidth: 28, halign: "center" },
      3: { cellWidth: 26, halign: "center" },
      4: { cellWidth: 34, halign: "right" },
    },
  });

  y = (doc as any).lastAutoTable.finalY + 6;

  // ── Summary Box ──
  const boxW = 90;
  const boxX = pw - margin - boxW;

  doc.setFillColor(...C.light);
  doc.rect(boxX, y, boxW, 42, "F");

  const rows = [
    ["Subtotal", formatCurrency(summary.subtotalAmount, project.meta.currency)],
    [
      `Diskon (${project.meta.discountPercent}%)`,
      `- ${formatCurrency(summary.discountAmount, project.meta.currency)}`,
    ],
    [
      `PPN (${project.meta.taxPercent}%)`,
      formatCurrency(summary.taxAmount, project.meta.currency),
    ],
  ];

  let ry = y + 7;
  doc.setFontSize(8);
  for (const [label, val] of rows) {
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...C.muted);
    doc.text(label, boxX + 4, ry);
    doc.setTextColor(...C.dark);
    doc.text(val, boxX + boxW - 4, ry, { align: "right" });
    ry += 7;
  }

  // Divider
  doc.setDrawColor(...C.accent);
  doc.setLineWidth(0.5);
  doc.line(boxX + 4, ry, boxX + boxW - 4, ry);
  ry += 6;

  // Total
  doc.setFillColor(...C.accent);
  doc.rect(boxX, ry - 4, boxW, 12, "F");
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...C.white);
  doc.setFontSize(9);
  doc.text("TOTAL", boxX + 4, ry + 4);
  doc.setFontSize(11);
  doc.text(
    formatCurrency(summary.totalAmount, project.meta.currency),
    boxX + boxW - 4,
    ry + 4,
    { align: "right" }
  );

  y = ry + 18;

  // ── Timeline & Terms ──
  if (project.meta.startDate || project.meta.endDate) {
    doc.setFontSize(8);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...C.primary);
    doc.text("TIMELINE", margin, y);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...C.dark);
    if (project.meta.startDate)
      doc.text(
        `Mulai: ${new Date(project.meta.startDate).toLocaleDateString("id-ID")}`,
        margin,
        y + 5
      );
    if (project.meta.endDate)
      doc.text(
        `Selesai: ${new Date(project.meta.endDate).toLocaleDateString("id-ID")}`,
        margin + 50,
        y + 5
      );
    y += 12;
  }

  // Payment terms
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...C.primary);
  doc.text("SYARAT PEMBAYARAN", margin, y);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...C.dark);
  doc.text(
    `${project.meta.paymentTerms} | Revisi: ${project.meta.revisionRounds}x termasuk`,
    margin,
    y + 5
  );

  y += 14;

  // Notes
  if (project.meta.notes) {
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...C.primary);
    doc.text("CATATAN", margin, y);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...C.muted);
    const noteLines = doc.splitTextToSize(project.meta.notes, pw - margin * 2);
    doc.text(noteLines, margin, y + 5);
    y += noteLines.length * 4 + 10;
  }

  // ── Footer ──
  doc.setFillColor(...C.primary);
  doc.rect(0, ph - 14, pw, 14, "F");
  doc.setTextColor(...C.white);
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.text(
    `Dibuat dengan DevEstimate · ${new Date().getFullYear()}`,
    pw / 2,
    ph - 6,
    { align: "center" }
  );
  if (profile.email) {
    doc.text(profile.email, pw - margin, ph - 6, { align: "right" });
  }

  return doc.output("blob");
}
