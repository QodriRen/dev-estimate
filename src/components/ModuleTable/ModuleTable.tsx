import { useState } from "react";
import { Plus, Trash2, GripVertical, Sparkles, Eye, EyeOff } from "lucide-react";
import { useStore, calcSummary } from "../../store/useStore";
import { ModuleItem, COMPLEXITY_LABELS, Complexity, CURRENCY_SYMBOLS } from "../../types";
import { formatCurrency, formatHours } from "../../lib/aiService";

export default function ModuleTable() {
  const {
    activeProject,
    addModule,
    updateModule,
    deleteModule,
    toggleModule,
    reorderModules,
    summary,
  } = useStore();

  const project = activeProject();
  const [dragging, setDragging] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);

  if (!project) return null;

  const modules = project.modules;
  const sum = summary();
  const sym = CURRENCY_SYMBOLS[project.meta.currency];

  function handleDrop(toIdx: number) {
    if (dragging === null || dragging === toIdx) return;
    reorderModules(dragging, toIdx);
    setDragging(null);
    setDragOver(null);
  }

  function EditableCell({
    value,
    onChange,
    type = "text",
    className = "",
    min,
    step,
  }: {
    value: string | number;
    onChange: (v: string) => void;
    type?: string;
    className?: string;
    min?: number;
    step?: number;
  }) {
    return (
      <input
        className={`cell-input ${className}`}
        type={type}
        value={value}
        min={min}
        step={step}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  }

  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Modul & Estimasi</h2>
          <p className="panel-desc">
            Tambah, edit, dan urutkan modul pekerjaan. Klik sel untuk mengedit langsung.
          </p>
        </div>
        <button
          className="btn-primary"
          onClick={() =>
            addModule({
              hourlyRate: useStore.getState().settings.profile.defaultHourlyRate || 150000,
            })
          }
        >
          <Plus size={15} />
          Tambah Modul
        </button>
      </div>

      {/* Summary Bar */}
      {sum && (
        <div className="summary-bar">
          <div className="summary-stat">
            <span className="summary-label">Total Jam</span>
            <span className="summary-value">{formatHours(sum.subtotalHours)}</span>
          </div>
          <div className="summary-stat">
            <span className="summary-label">Subtotal</span>
            <span className="summary-value">{formatCurrency(sum.subtotalAmount, project.meta.currency)}</span>
          </div>
          {sum.discountAmount > 0 && (
            <div className="summary-stat">
              <span className="summary-label">Diskon {project.meta.discountPercent}%</span>
              <span className="summary-value text-red">
                -{formatCurrency(sum.discountAmount, project.meta.currency)}
              </span>
            </div>
          )}
          <div className="summary-stat">
            <span className="summary-label">PPN {project.meta.taxPercent}%</span>
            <span className="summary-value">{formatCurrency(sum.taxAmount, project.meta.currency)}</span>
          </div>
          <div className="summary-stat highlight">
            <span className="summary-label">TOTAL</span>
            <span className="summary-value total">{formatCurrency(sum.totalAmount, project.meta.currency)}</span>
          </div>
        </div>
      )}

      {/* Table */}
      {modules.length === 0 ? (
        <div className="empty-state">
          <Sparkles size={40} className="empty-icon" />
          <p>Belum ada modul.</p>
          <p className="empty-sub">
            Klik <strong>Tambah Modul</strong> untuk input manual,
            atau gunakan <strong>AI Assistant</strong> untuk generate otomatis dari deskripsi project.
          </p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="module-table">
            <thead>
              <tr>
                <th className="th-drag" />
                <th>Nama Modul</th>
                <th>Deskripsi</th>
                <th>Kompleksitas</th>
                <th className="th-num">Jam</th>
                <th className="th-num">Rate/Jam ({sym})</th>
                <th className="th-num">Subtotal</th>
                <th className="th-center">Termasuk</th>
                <th className="th-center">Hapus</th>
              </tr>
            </thead>
            <tbody>
              {modules.map((m, idx) => (
                <tr
                  key={m.id}
                  className={`module-row ${!m.includeInTotal ? "row-excluded" : ""} ${m.aiGenerated ? "row-ai" : ""} ${dragOver === idx ? "row-dragover" : ""}`}
                  draggable
                  onDragStart={() => setDragging(idx)}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(idx); }}
                  onDrop={() => handleDrop(idx)}
                  onDragEnd={() => { setDragging(null); setDragOver(null); }}
                >
                  <td className="td-drag">
                    <GripVertical size={14} className="drag-handle" />
                    {m.aiGenerated && <Sparkles size={10} className="ai-badge" />}
                  </td>
                  <td>
                    <EditableCell
                      value={m.name}
                      onChange={(v) => updateModule(m.id, { name: v })}
                    />
                  </td>
                  <td>
                    <EditableCell
                      value={m.description}
                      onChange={(v) => updateModule(m.id, { description: v })}
                      className="cell-desc"
                    />
                  </td>
                  <td>
                    <select
                      className="cell-input cell-select"
                      value={m.complexity}
                      onChange={(e) =>
                        updateModule(m.id, { complexity: e.target.value as Complexity })
                      }
                    >
                      {(Object.keys(COMPLEXITY_LABELS) as Complexity[]).map((c) => (
                        <option key={c} value={c}>
                          {COMPLEXITY_LABELS[c]}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <EditableCell
                      value={m.estimatedHours}
                      type="number"
                      min={0.5}
                      step={0.5}
                      onChange={(v) =>
                        updateModule(m.id, { estimatedHours: Math.max(0.5, Number(v)) })
                      }
                      className="cell-num"
                    />
                  </td>
                  <td>
                    <EditableCell
                      value={m.hourlyRate}
                      type="number"
                      min={0}
                      step={5000}
                      onChange={(v) =>
                        updateModule(m.id, { hourlyRate: Math.max(0, Number(v)) })
                      }
                      className="cell-num"
                    />
                  </td>
                  <td className="td-subtotal">
                    {formatCurrency(m.estimatedHours * m.hourlyRate, project.meta.currency)}
                  </td>
                  <td className="td-center">
                    <button
                      className={`toggle-btn ${m.includeInTotal ? "active" : ""}`}
                      onClick={() => toggleModule(m.id)}
                      title={m.includeInTotal ? "Klik untuk exclude" : "Klik untuk include"}
                    >
                      {m.includeInTotal ? <Eye size={14} /> : <EyeOff size={14} />}
                    </button>
                  </td>
                  <td className="td-center">
                    <button
                      className="icon-btn danger"
                      onClick={() => {
                        if (confirm(`Hapus modul "${m.name}"?`)) deleteModule(m.id);
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="table-footer">
        <span>{modules.filter(m => m.includeInTotal).length}/{modules.length} modul termasuk dalam total</span>
        <span className="table-footer-hint">Drag baris untuk mengurutkan · Klik sel untuk edit</span>
      </div>
    </div>
  );
}
