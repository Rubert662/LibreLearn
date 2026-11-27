import React, { useMemo, useState } from 'react';
import { OpenLearnCourse, unwrapAndAuditCourse } from '@openlearn/schema';
import { LoadedCourse } from '../lib/courses';
import { playTone } from '../lib/sound';
import { Mascot } from './Mascot';

interface InspectorViewProps {
  courses: LoadedCourse[];
  initialCourse?: LoadedCourse | null;
  onInstallCourse: (course: OpenLearnCourse) => void;
  onExportCourse: (course: OpenLearnCourse) => void;
}

export const InspectorView: React.FC<InspectorViewProps> = ({
  courses,
  initialCourse,
  onInstallCourse,
  onExportCourse,
}) => {
  const [selectedId, setSelectedId] = useState<string>(initialCourse?.id || courses[0]?.id || '');
  const [customRaw, setCustomRaw] = useState<string>('');
  const [mode, setMode] = useState<'loaded' | 'custom'>('loaded');
  const [expandedUnitId, setExpandedUnitId] = useState<string | null>(null);

  const activeJsonObject = useMemo(() => {
    if (mode === 'custom') {
      if (!customRaw.trim()) return null;
      try {
        return JSON.parse(customRaw);
      } catch {
        return { __parseError: true };
      }
    }
    return courses.find((c) => c.id === selectedId) || courses[0] || null;
  }, [mode, customRaw, courses, selectedId]);

  const audit = useMemo(() => {
    if (!activeJsonObject) return null;
    if ((activeJsonObject as { __parseError?: boolean }).__parseError) {
      return { ok: false, error: 'Syntax error: invalid JSON.' };
    }
    return unwrapAndAuditCourse(activeJsonObject);
  }, [activeJsonObject]);

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomRaw(reader.result);
        setMode('custom');
        playTone('pop');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Mascot id="byte" mood={audit?.ok ? 'happy' : 'warn'} theme="navy" size={56} />
          <div>
            <h1 style={{ margin: 0, fontSize: 23, fontWeight: 900 }}>JSON Quality Checker &amp; Viewer</h1>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--ink-muted)' }}>
              Anti-slop auditor &amp; interactive curriculum inspector
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className={`mini-pill ${mode === 'loaded' ? 'active' : ''}`}
            onClick={() => setMode('loaded')}
          >
            📚 Inspect Loaded Course
          </button>
          <button
            type="button"
            className={`mini-pill ${mode === 'custom' ? 'active' : ''}`}
            onClick={() => setMode('custom')}
          >
            📄 Check External JSON
          </button>
        </div>
      </div>

      {mode === 'loaded' ? (
        <div className="card" style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {courses.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`mini-pill ${selectedId === c.id ? 'active' : ''}`}
                onClick={() => {
                  playTone('tap');
                  setSelectedId(c.id);
                }}
              >
                {c.icon} {c.shortTitle}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="card" style={{ marginBottom: 16 }}>
          <label
            style={{
              display: 'block',
              border: '2px dashed var(--border-strong)',
              borderRadius: 14,
              padding: '14px',
              textAlign: 'center',
              background: 'var(--surface)',
              cursor: 'pointer',
              marginBottom: 12,
              fontWeight: 800,
            }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const f = e.dataTransfer.files[0];
              if (f) handleFile(f);
            }}
          >
            <input
              type="file"
              accept=".json,.librelearn.json,.openlearn.json"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
              }}
            />
            📦 Drop any <code>.librelearn.json</code> file here or click to browse
          </label>
          <textarea
            rows={5}
            style={{
              width: '100%',
              borderRadius: 12,
              border: '2px solid var(--border)',
              padding: 10,
              fontSize: 12,
              fontFamily: 'monospace',
              background: 'var(--bg)',
              color: 'var(--ink)',
            }}
            placeholder="Or paste raw course JSON here to audit..."
            value={customRaw}
            onChange={(e) => setCustomRaw(e.target.value)}
          />
        </div>
      )}

      {audit && !audit.ok && (
        <div className="card" style={{ background: 'var(--red-light)', borderColor: 'var(--red)', marginBottom: 16 }}>
          <h3 style={{ margin: '0 0 6px', color: 'var(--red-dark)' }}>❌ Validation Failed</h3>
          <div style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--red-dark)' }}>{audit.error}</div>
        </div>
      )}

      {audit?.ok && audit.validation && audit.course && (
        <>
          <div className="card" style={{ marginBottom: 16 }}>
            <div className="card-header">
              <div>
                <h2 className="card-title" style={{ fontSize: 19 }}>
                  {audit.course.icon} {audit.course.title}
                </h2>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-muted)' }}>
                  {audit.validation.stats.units} units • {audit.validation.stats.nodes} nodes •{' '}
                  {audit.validation.stats.steps} steps • Step UIs: {audit.validation.stats.stepTypesUsed.join(', ')}
                </div>
              </div>
              <span
                className={`badge ${
                  audit.validation.score >= 90
                    ? 'badge-green'
                    : audit.validation.score >= 70
                      ? 'badge-orange'
                      : 'badge-red'
                }`}
                style={{ fontSize: 14, padding: '6px 14px' }}
              >
                Score: {audit.validation.score}/100
              </span>
            </div>

            <div className="quality-bars">
              {(
                [
                  ['Schema', audit.validation.breakdown.schema],
                  ['Pacing', audit.validation.breakdown.pacing],
                  ['Variety', audit.validation.breakdown.variety],
                  ['Clarity', audit.validation.breakdown.clarity],
                ] as const
              ).map(([label, val]) => (
                <div key={label} className="quality-bar-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 900, marginBottom: 6 }}>
                    <span>{label}</span>
                    <span>{val}%</span>
                  </div>
                  <div className="progress-bar-track">
                    <div
                      className="progress-bar-fill"
                      style={{
                        width: `${val}%`,
                        background: val >= 90 ? 'var(--green)' : val >= 70 ? 'var(--orange)' : 'var(--red)',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {mode === 'custom' && (
                <button
                  type="button"
                  className="btn btn-green btn-sm"
                  onClick={() => onInstallCourse(audit.course!)}
                >
                  + Install Into My App
                </button>
              )}
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => onExportCourse(audit.course!)}
              >
                📦 Export Validated Pack
              </button>
            </div>
          </div>

          {audit.validation.warnings.length > 0 && (
            <div className="card" style={{ marginBottom: 16, background: 'var(--orange-light)', borderColor: 'var(--orange)' }}>
              <h3 className="card-title" style={{ marginBottom: 8 }}>
                ⚠️ Anti-Slop Warnings ({audit.validation.warnings.length})
              </h3>
              {audit.validation.warnings.map((w, i) => (
                <div key={i} style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>
                  <code>{w.path}</code>: {w.message}
                </div>
              ))}
            </div>
          )}

          <div className="card">
            <h3 className="card-title" style={{ marginBottom: 12 }}>Curriculum Viewer</h3>
            {audit.course.units.map((u, uIdx) => {
              const open = expandedUnitId === u.id || uIdx === 0;
              return (
                <div key={u.id} style={{ border: '2px solid var(--border)', borderRadius: 14, marginBottom: 10, overflow: 'hidden' }}>
                  <button
                    type="button"
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      background: 'var(--surface)',
                      border: 'none',
                      textAlign: 'left',
                      fontWeight: 900,
                      fontSize: 14.5,
                      color: 'var(--ink)',
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                    onClick={() => setExpandedUnitId(open ? '__none' : u.id)}
                  >
                    <span>Unit {uIdx + 1}: {u.title} ({u.nodes.length} nodes)</span>
                    <span>{open ? '▲' : '▼'}</span>
                  </button>
                  {open && (
                    <div style={{ padding: '10px 14px' }}>
                      {u.nodes.map((n) => (
                        <div key={n.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                          <div style={{ fontWeight: 900, fontSize: 14 }}>
                            {n.icon} {n.title} <span className="badge badge-gray">{n.type}</span>
                          </div>
                          <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink-muted)', marginTop: 3 }}>
                            Steps: {n.steps.map((s) => s.type).join(' → ')}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
