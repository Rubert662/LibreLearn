import React, { useEffect, useState } from 'react';
import { LoadedCourse, getAllNodes } from '../lib/courses';
import { getAvailableVoices, getVoicesForPrefix, isSpeechSupported, speakText } from '../lib/speech';
import { getCourseProgress, getTodayKey, UiSettings, UserState } from '../lib/storage';
import { playTone } from '../lib/sound';
import { Mascot } from './Mascot';

interface ProfileViewProps {
  courses: LoadedCourse[];
  activeCourse: LoadedCourse;
  state: UserState;
  onUpdateSettings: (patch: Partial<UiSettings>) => void;
  onToggleSound: () => void;
  onNudgeDifficulty: (courseId: string, delta: number) => void;
  onRemoveCommunityCourse: (courseId: string) => void;
  onExportCourse: (course: LoadedCourse) => void;
  onResetProgress: () => void;
}

const LANG_SLOTS = [
  { prefix: 'es', label: 'Spanish (es)', sample: '¡Hola! Quiero un café con leche, por favor.' },
  { prefix: 'ja', label: 'Japanese (ja)', sample: 'こんにちは。コーヒーをお願いします。' },
  { prefix: 'fr', label: 'French (fr)', sample: 'Bonjour ! Un croissant, s’il vous plaît.' },
  { prefix: 'en', label: 'English (en)', sample: 'Welcome to LibreLearn! Keep up the streak.' },
];

export const ProfileView: React.FC<ProfileViewProps> = ({
  courses,
  activeCourse,
  state,
  onUpdateSettings,
  onToggleSound,
  onNudgeDifficulty,
  onRemoveCommunityCourse,
  onExportCourse,
  onResetProgress,
}) => {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() => getAvailableVoices());

  useEffect(() => {
    if (!isSpeechSupported()) return;
    const refresh = () => setVoices(getAvailableVoices());
    refresh();
    window.speechSynthesis.addEventListener?.('voiceschanged', refresh);
    return () => window.speechSynthesis.removeEventListener?.('voiceschanged', refresh);
  }, []);

  const totalCompleted = Object.values(state.courseProgress).reduce(
    (sum, p) => sum + p.completed.length,
    0
  );
  const todayCount = state.dailyNodes[getTodayKey()] || 0;
  const communityCourses = courses.filter((c) => c.isCommunity);
  const ui = state.uiSettings;

  return (
    <div>
      <div className="card" style={{ marginBottom: 18, display: 'flex', alignItems: 'center', gap: 16 }}>
        <Mascot id={activeCourse.mascot} mood="celebrate" theme={activeCourse.theme} size={74} />
        <div>
          <h1 style={{ margin: 0, fontSize: 23, fontWeight: 900 }}>{state.userName}</h1>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink-muted)', marginTop: 2 }}>
            Active Path: <strong>{activeCourse.title}</strong> • {todayCount} node(s) done today
          </div>
        </div>
      </div>

      <div className="profile-stats-grid">
        <div className="big-stat-box">
          <span style={{ fontSize: 26 }}>🔥</span>
          <div>
            <div className="big-stat-val">{state.streak}</div>
            <div className="big-stat-lbl">Day Streak</div>
          </div>
        </div>
        <div className="big-stat-box">
          <span style={{ fontSize: 26 }}>⚡</span>
          <div>
            <div className="big-stat-val">{state.xp}</div>
            <div className="big-stat-lbl">Total XP</div>
          </div>
        </div>
        <div className="big-stat-box">
          <span style={{ fontSize: 26 }}>✅</span>
          <div>
            <div className="big-stat-val">{totalCompleted}</div>
            <div className="big-stat-lbl">Nodes Crushed</div>
          </div>
        </div>
        <div className="big-stat-box">
          <span style={{ fontSize: 26 }}>📚</span>
          <div>
            <div className="big-stat-val">{courses.length}</div>
            <div className="big-stat-lbl">Available Courses</div>
          </div>
        </div>
      </div>

      {/* Appearance & UI Settings */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header">
          <h3 className="card-title">🎨 Appearance, Theme &amp; Sound</h3>
          <span className="badge badge-navy">Friendly Settings</span>
        </div>

        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 13, fontWeight: 900, color: 'var(--ink-muted)', marginBottom: 8 }}>
            Surface Theme
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {[
              { id: 'light' as const, label: '☀️ Crisp Light' },
              { id: 'slate' as const, label: '🌫️ Soft Slate' },
              { id: 'navy-dark' as const, label: '🌙 Dark Navy' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                className={`mini-pill ${ui.theme === t.id ? 'active' : ''}`}
                onClick={() => {
                  playTone('tap');
                  onUpdateSettings({ theme: t.id });
                }}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
          <button
            type="button"
            className={`mini-pill ${ui.density === 'compact' ? 'active' : ''}`}
            onClick={() => onUpdateSettings({ density: ui.density === 'compact' ? 'comfortable' : 'compact' })}
          >
            {ui.density === 'compact' ? '✓ Compact Layout' : 'Comfortable Layout'}
          </button>
          <button
            type="button"
            className={`mini-pill ${ui.reducedMotion ? 'active' : ''}`}
            onClick={() => onUpdateSettings({ reducedMotion: !ui.reducedMotion })}
          >
            {ui.reducedMotion ? '✓ Reduced Motion On' : 'Animations On'}
          </button>
          <button
            type="button"
            className={`mini-pill ${state.soundEnabled ? 'active' : ''}`}
            onClick={onToggleSound}
          >
            {state.soundEnabled ? '🔊 Sound FX On' : '🔇 Sound FX Off'}
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--ink-muted)' }}>SFX Volume</span>
          <input
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={ui.sfxVolume}
            onChange={(e) => onUpdateSettings({ sfxVolume: parseFloat(e.target.value) })}
          />
          <button type="button" className="btn btn-outline btn-sm" onClick={() => playTone('good')}>
            Test Chime
          </button>
        </div>
      </div>

      {/* Optional TTS & Accent Voice Picker */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header">
          <h3 className="card-title">🗣️ Voice, Accents &amp; TTS</h3>
          <span className="badge badge-blue">Optional Audio</span>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
          <button
            type="button"
            className={`mini-pill ${ui.ttsEnabled ? 'active' : ''}`}
            onClick={() => onUpdateSettings({ ttsEnabled: !ui.ttsEnabled })}
          >
            {ui.ttsEnabled ? '✓ Spoken Audio Enabled' : 'Spoken Audio Muted'}
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto' }}>
            <span style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--ink-muted)' }}>
              Speed {ui.ttsRate.toFixed(2)}x
            </span>
            <input
              type="range"
              min={0.65}
              max={1.3}
              step={0.05}
              value={ui.ttsRate}
              onChange={(e) => onUpdateSettings({ ttsRate: parseFloat(e.target.value) })}
            />
          </div>
        </div>

        {!isSpeechSupported() ? (
          <p className="rec-note">Browser Speech Synthesis is unavailable in this environment.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {LANG_SLOTS.map((slot) => {
              const langVoices = getVoicesForPrefix(slot.prefix);
              const list = langVoices.length > 0 ? langVoices : voices;
              return (
                <div
                  key={slot.prefix}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    flexWrap: 'wrap',
                    paddingBottom: 8,
                    borderBottom: '1px solid var(--border)',
                  }}
                >
                  <span style={{ fontWeight: 800, fontSize: 13.5, minWidth: 110 }}>{slot.label}</span>
                  <select
                    style={{
                      flex: 1,
                      minWidth: 180,
                      padding: '7px 10px',
                      borderRadius: 10,
                      border: '2px solid var(--border)',
                      background: 'var(--card-bg)',
                      color: 'var(--ink)',
                      fontWeight: 700,
                      fontSize: 13,
                    }}
                    value={ui.ttsVoicesByLang[slot.prefix] || ''}
                    onChange={(e) =>
                      onUpdateSettings({
                        ttsVoicesByLang: { ...ui.ttsVoicesByLang, [slot.prefix]: e.target.value },
                      })
                    }
                  >
                    <option value="">System Default ({langVoices.length} local voices)</option>
                    {list.map((v) => (
                      <option key={v.voiceURI} value={v.voiceURI}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    disabled={!ui.ttsEnabled}
                    onClick={() => speakText(slot.sample, `${slot.prefix}-${slot.prefix.toUpperCase()}`)}
                  >
                    🔊 Test
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Adaptive Workout Intensity */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header">
          <h3 className="card-title">Adaptive Intensity (Workout Courses)</h3>
          <span className="badge badge-blue">Auto-Tuned</span>
        </div>
        {courses
          .filter((c) => c.mechanics.adaptiveDifficulty?.enabled)
          .map((c) => {
            const p = getCourseProgress(state, c);
            return (
              <div
                key={c.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 0',
                  borderBottom: '2px solid var(--surface)',
                }}
              >
                <span style={{ fontWeight: 800, fontSize: 14.5 }}>
                  {c.icon} {c.title}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => onNudgeDifficulty(c.id, -0.1)}
                  >
                    −
                  </button>
                  <span style={{ fontWeight: 900, minWidth: 48, textAlign: 'center' }}>
                    {p.difficulty.toFixed(2)}x
                  </span>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => onNudgeDifficulty(c.id, 0.1)}
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })}
      </div>

      {/* Imported Community Packs */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header">
          <h3 className="card-title">Imported Community Packs</h3>
          <span className="badge badge-purple">{communityCourses.length} installed</span>
        </div>
        {communityCourses.length === 0 ? (
          <p className="rec-note">
            No community packs installed yet. Load from Community Hub or drop any{' '}
            <code>.librelearn.json</code> file in Explore!
          </p>
        ) : (
          communityCourses.map((c) => (
            <div key={c.id} className="history-item">
              <div>
                <div style={{ fontWeight: 900 }}>{c.icon} {c.title}</div>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink-muted)' }}>
                  {getAllNodes(c).length} nodes • By {c.author}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => onExportCourse(c)}>
                  Export
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  style={{ color: 'var(--red)' }}
                  onClick={() => onRemoveCommunityCourse(c.id)}
                >
                  Remove
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontWeight: 800, color: 'var(--ink-muted)', fontSize: 13.5 }}>
          All learning progress stays locally on your device.
        </span>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          style={{ color: 'var(--red)' }}
          onClick={onResetProgress}
        >
          Reset Progress
        </button>
      </div>
    </div>
  );
};
