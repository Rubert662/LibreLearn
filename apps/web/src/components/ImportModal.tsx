import React, { useState } from 'react';
import { OpenLearnCourse, unwrapAndAuditCourse, UnwrapResult } from '@openlearn/schema';
import { Mascot } from './Mascot';
import { playTone } from '../lib/sound';

interface ImportModalProps {
  onClose: () => void;
  onInstallCourse: (course: OpenLearnCourse) => void;
}

export const ImportModal: React.FC<ImportModalProps> = ({ onClose, onInstallCourse }) => {
  const [tab, setTab] = useState<'file' | 'url' | 'paste'>('file');
  const [urlInput, setUrlInput] = useState('');
  const [pasteInput, setPasteInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [audit, setAudit] = useState<UnwrapResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const inspectRawText = (text: string) => {
    setErrorMsg(null);
    try {
      const parsed = JSON.parse(text);
      const res = unwrapAndAuditCourse(parsed);
      setAudit(res);
      if (!res.ok) {
        setErrorMsg(res.error || 'Course failed schema validation.');
        playTone('warn');
      } else {
        playTone('good');
      }
    } catch (e) {
      setAudit(null);
      setErrorMsg(e instanceof Error ? e.message : 'Invalid JSON file.');
      playTone('wrong');
    }
  };

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') inspectRawText(reader.result);
    };
    reader.readAsText(file);
  };

  const handleFetchUrl = async () => {
    if (!urlInput.trim()) return;
    setLoading(true);
    setErrorMsg(null);
    setAudit(null);
    try {
      const res = await fetch(urlInput.trim());
      if (!res.ok) throw new Error(`HTTP ${res.status} fetching course URL`);
      const text = await res.text();
      inspectRawText(text);
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Could not fetch URL (check CORS or link).');
      playTone('wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-dialog" style={{ maxWidth: 560 }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Mascot id="pip" mood={audit?.ok ? 'celebrate' : 'happy'} theme="navy" size={54} />
            <div>
              <h2 className="modal-title" style={{ margin: 0 }}>Import Community Course</h2>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-muted)' }}>
                100% safe pure JSON data — zero executable scripts
              </div>
            </div>
          </div>
          <button type="button" className="close-x" onClick={onClose}>✕</button>
        </div>

        <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
          <button type="button" className={`mini-pill ${tab === 'file' ? 'active' : ''}`} onClick={() => setTab('file')}>
            📁 Drop / Pick File
          </button>
          <button type="button" className={`mini-pill ${tab === 'url' ? 'active' : ''}`} onClick={() => setTab('url')}>
            🔗 From URL
          </button>
          <button type="button" className={`mini-pill ${tab === 'paste' ? 'active' : ''}`} onClick={() => setTab('paste')}>
            📋 Paste JSON
          </button>
        </div>

        {tab === 'file' && (
          <label
            style={{
              display: 'block',
              border: '2px dashed var(--border-strong)',
              borderRadius: 18,
              padding: '26px 18px',
              textAlign: 'center',
              background: 'var(--surface)',
              cursor: 'pointer',
              marginBottom: 14,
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
            <div style={{ fontSize: 32, marginBottom: 6 }}>📦</div>
            <div style={{ fontWeight: 900, fontSize: 15.5 }}>Drop a <code>.librelearn.json</code> pack here</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-muted)', marginTop: 4 }}>
              Also accepts legacy <code>.openlearn.json</code> files
            </div>
          </label>
        )}

        {tab === 'url' && (
          <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
            <input
              type="url"
              className="search-input"
              style={{ paddingLeft: 14, paddingRight: 14, fontSize: 14 }}
              placeholder="https://rubert662.github.io/LibreLearn-Courses/courses/..."
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
            />
            <button type="button" className="btn btn-navy btn-sm" disabled={loading} onClick={handleFetchUrl}>
              {loading ? 'Loading...' : 'Inspect'}
            </button>
          </div>
        )}

        {tab === 'paste' && (
          <div style={{ marginBottom: 14 }}>
            <textarea
              rows={5}
              style={{
                width: '100%',
                borderRadius: 14,
                border: '2px solid var(--border)',
                padding: 12,
                fontSize: 12.5,
                fontFamily: 'monospace',
                background: 'var(--bg)',
                color: 'var(--ink)',
              }}
              placeholder="Paste LibreLearn course JSON or pack..."
              value={pasteInput}
              onChange={(e) => setPasteInput(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ marginTop: 8 }}
              onClick={() => inspectRawText(pasteInput)}
            >
              Validate JSON
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="card" style={{ background: 'var(--red-light)', borderColor: 'var(--red)', color: 'var(--red-dark)', fontWeight: 800, fontSize: 13.5, marginBottom: 14 }}>
            ❌ {errorMsg}
          </div>
        )}

        {audit?.ok && audit.course && audit.validation && (
          <div className="card" style={{ background: 'var(--green-light)', borderColor: 'var(--green)', marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <span className="badge badge-green">🛡️ Safe Pure-Data Course</span>
              <span className="badge badge-navy">Quality: {audit.validation.score}/100</span>
            </div>
            <div style={{ fontSize: 18, fontWeight: 900 }}>
              {audit.course.icon} {audit.course.title}
            </div>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--ink-muted)', marginTop: 4 }}>
              By {audit.course.author} • {audit.validation.stats.units} units • {audit.validation.stats.nodes} nodes • {audit.validation.stats.steps} steps
            </div>
            <div style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--green-dark)', marginTop: 6 }}>
              ✓ Schema {audit.validation.breakdown.schema}% • Pacing {audit.validation.breakdown.pacing}% • Variety {audit.validation.breakdown.variety}% • Clarity {audit.validation.breakdown.clarity}%
            </div>
          </div>
        )}

        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-green btn-block"
            disabled={!audit?.ok || !audit.course}
            onClick={() => {
              if (!audit?.course) return;
              onInstallCourse(audit.course);
              onClose();
            }}
          >
            Install Course &amp; Start Learning →
          </button>
        </div>
      </div>
    </div>
  );
};
