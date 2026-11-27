import React, { useMemo, useState } from 'react';
import { CourseManifestItem, OpenLearnCourse } from '@openlearn/schema';
import { fetchCommunityHubCourse, fetchCommunityHubManifest, getAllNodes, LoadedCourse } from '../lib/courses';
import { UserState } from '../lib/storage';
import { getTheme, TOPICS } from '../lib/themes';
import { playTone } from '../lib/sound';
import { Mascot } from './Mascot';

interface ExploreViewProps {
  courses: LoadedCourse[];
  state: UserState;
  onSelectCourse: (courseId: string) => void;
  onToggleEnroll: (courseId: string) => void;
  onExportCourse: (course: LoadedCourse) => void;
  onInspectCourse: (course: LoadedCourse) => void;
  onInstallCommunityCourse: (course: OpenLearnCourse) => void;
  onOpenImport: () => void;
}

export const ExploreView: React.FC<ExploreViewProps> = ({
  courses,
  state,
  onSelectCourse,
  onToggleEnroll,
  onExportCourse,
  onInspectCourse,
  onInstallCommunityCourse,
  onOpenImport,
}) => {
  const [topic, setTopic] = useState('all');
  const [search, setSearch] = useState('');
  const [level, setLevel] = useState<'all' | 'Beginner' | 'Intermediate' | 'Deep Dive'>('all');
  const [enrolledOnly, setEnrolledOnly] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [hubItems, setHubItems] = useState<CourseManifestItem[] | null>(null);
  const [hubLoading, setHubLoading] = useState(false);
  const [hubError, setHubError] = useState<string | null>(null);
  const [installingFile, setInstallingFile] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let list = [...courses];
    if (enrolledOnly) list = list.filter((c) => state.enrolledCourseIds.includes(c.id));
    if (topic !== 'all') list = list.filter((c) => c.topic === topic);
    if (level !== 'all') list = list.filter((c) => c.level === level);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          c.tags.some((t) => t.toLowerCase().includes(q)) ||
          c.topic.toLowerCase().includes(q)
      );
    }
    return list;
  }, [courses, enrolledOnly, topic, level, search, state.enrolledCourseIds]);

  const loadHub = async () => {
    setHubLoading(true);
    setHubError(null);
    try {
      const list = await fetchCommunityHubManifest();
      setHubItems(list);
      playTone('good');
    } catch (e) {
      setHubError(e instanceof Error ? e.message : 'Community hub unavailable yet.');
      playTone('warn');
    } finally {
      setHubLoading(false);
    }
  };

  return (
    <div>
      <section className="explore-hero">
        <div style={{ flex: 1 }}>
          <h1 className="hero-title">What do you want to master next?</h1>
          <p className="hero-sub">
            Click any course row below to expand its units, or load verified community courses directly from{' '}
            <strong>LibreLearn-Courses</strong>.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <div className="search-bar-wrap" style={{ flex: 1, minWidth: 220 }}>
              <span className="search-icon">🔍</span>
              <input
                type="text"
                className="search-input"
                placeholder="Search spanish, v-taper, python, sourdough..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                >
                  ✕
                </button>
              )}
            </div>
            <button type="button" className="btn btn-outline btn-sm" onClick={onOpenImport}>
              📁 Import JSON
            </button>
            <button type="button" className="btn btn-blue btn-sm" onClick={loadHub} disabled={hubLoading}>
              {hubLoading ? 'Loading...' : '🌐 Community Hub'}
            </button>
          </div>
        </div>
        <div className="hero-mascots">
          <div style={{ transform: 'translateX(12px) rotate(-6deg)' }}>
            <Mascot id="sprout" mood="happy" theme="orange" size={70} />
          </div>
          <div style={{ zIndex: 2, transform: 'translateY(-4px)' }}>
            <Mascot id="pip" mood="celebrate" theme="navy" size={88} />
          </div>
          <div style={{ transform: 'translateX(-12px) rotate(6deg)' }}>
            <Mascot id="reppy" mood="happy" theme="blue" size={70} />
          </div>
        </div>
      </section>

      {hubError && (
        <div className="card" style={{ background: 'var(--orange-light)', borderColor: 'var(--orange)', marginBottom: 16 }}>
          <strong>Community Hub:</strong> {hubError}
        </div>
      )}

      {hubItems && (
        <div className="card" style={{ marginBottom: 18, background: 'var(--surface)' }}>
          <div className="card-header">
            <h3 className="card-title">🌐 LibreLearn-Courses Community Hub</h3>
            <button type="button" className="mini-pill" onClick={() => setHubItems(null)}>Hide ✕</button>
          </div>
          <div className="explore-compact-list" style={{ marginBottom: 0 }}>
            {hubItems.map((item) => {
              const installed = courses.some((c) => c.id === item.id);
              return (
                <div key={item.id} className="explore-compact-card">
                  <div className="explore-compact-head" style={{ cursor: 'default' }}>
                    <div className="explore-compact-left">
                      <span style={{ fontSize: 22 }}>{item.icon}</span>
                      <div>
                        <div style={{ fontWeight: 900, fontSize: 15 }}>{item.title}</div>
                        <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink-muted)' }}>
                          {item.nodeCount} nodes • {item.level} • By {item.author}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className={`btn btn-sm ${installed ? 'btn-outline' : 'btn-green'}`}
                      disabled={installingFile === item.file}
                      onClick={async () => {
                        setInstallingFile(item.file);
                        try {
                          const c = await fetchCommunityHubCourse(item.file);
                          onInstallCommunityCourse(c);
                        } catch (e) {
                          setHubError(e instanceof Error ? e.message : 'Download failed');
                        } finally {
                          setInstallingFile(null);
                        }
                      }}
                    >
                      {installingFile === item.file ? 'Installing...' : installed ? 'Update / Reinstall' : '+ Install'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="topic-rail">
        {TOPICS.map((tp) => {
          const count = tp.id === 'all' ? courses.length : courses.filter((c) => c.topic === tp.id).length;
          if (tp.id !== 'all' && count === 0) return null;
          return (
            <button
              key={tp.id}
              type="button"
              className={`topic-chip ${topic === tp.id ? 'active' : ''}`}
              onClick={() => {
                playTone('tap');
                setTopic(tp.id);
                setEnrolledOnly(false);
              }}
            >
              <span>{tp.ico}</span>
              <span>{tp.label}</span>
              <span className="chip-count">{count}</span>
            </button>
          );
        })}
      </div>

      <section className="subfilter-bar">
        <div className="filter-pills">
          {(['Beginner', 'Intermediate', 'Deep Dive'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              className={`mini-pill ${level === lvl ? 'active' : ''}`}
              onClick={() => {
                playTone('tap');
                setLevel((cur) => (cur === lvl ? 'all' : lvl));
              }}
            >
              {lvl}
            </button>
          ))}
          <button
            type="button"
            className={`mini-pill ${enrolledOnly ? 'active' : ''}`}
            onClick={() => {
              playTone('tap');
              setEnrolledOnly((v) => !v);
            }}
          >
            ✅ Enrolled Only
          </button>
        </div>
        <span style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--ink-muted)' }}>
          {filtered.length} course{filtered.length === 1 ? '' : 's'} • Click any row to expand
        </span>
      </section>

      {/* Compact Expandable Course List */}
      <section className="explore-compact-list">
        {filtered.map((c) => {
          const t = getTheme(c.theme);
          const isEnrolled = state.enrolledCourseIds.includes(c.id);
          const isExpanded = expandedId === c.id;
          const totalNodes = getAllNodes(c).length;
          const doneNodes = state.courseProgress[c.id]?.completed.length || 0;

          return (
            <article
              key={c.id}
              className={`explore-compact-card ${isExpanded ? 'expanded' : ''} ${isEnrolled ? 'enrolled' : ''}`}
            >
              <button
                type="button"
                className="explore-compact-head"
                onClick={() => {
                  playTone('tap');
                  setExpandedId((cur) => (cur === c.id ? null : c.id));
                }}
              >
                <div className="explore-compact-left">
                  <div className="course-icon-box-sm" style={{ background: t.light }}>
                    {c.icon}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 900, fontSize: 16 }}>{c.title}</span>
                      {isEnrolled && <span className="badge badge-green">✓ Enrolled</span>}
                      {c.isCommunity && <span className="badge badge-purple">Community</span>}
                      {c.mechanics.dailyGuardrail?.enabled && (
                        <span className="badge badge-blue">🛡️ Smart Pace</span>
                      )}
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-muted)', marginTop: 2 }}>
                      {c.tagline}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
                  <div style={{ textAlign: 'right', fontSize: 12.5, fontWeight: 800, color: 'var(--ink-muted)' }}>
                    <div>{doneNodes}/{totalNodes} nodes</div>
                    <div>{c.level} • ~{c.estMinPerNode}m</div>
                  </div>
                  <span style={{ fontSize: 14, fontWeight: 900, color: 'var(--ink-muted)' }}>
                    {isExpanded ? '▲' : '▼'}
                  </span>
                </div>
              </button>

              {isExpanded && (
                <div className="explore-compact-body">
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, flexWrap: 'wrap' }}>
                    <Mascot id={c.mascot} mood="happy" theme={c.theme} size={64} />
                    <div style={{ flex: 1, minWidth: 220 }}>
                      <p style={{ margin: '0 0 8px', fontSize: 14, fontWeight: 700, color: 'var(--ink)', lineHeight: 1.45 }}>
                        {c.description}
                      </p>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <span className="badge badge-gray">✍️ {c.author}</span>
                        {c.tags.map((tg) => (
                          <span key={tg} className="badge badge-navy">{tg}</span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Current Unit Cards inside expanded panel */}
                  <div className="unit-preview-grid">
                    {c.units.map((u, uIdx) => (
                      <div key={u.id} className="unit-preview-box">
                        <div style={{ fontSize: 11, fontWeight: 900, textTransform: 'uppercase', color: t.dark }}>
                          Unit {uIdx + 1} • {u.nodes.length} nodes
                        </div>
                        <div style={{ fontWeight: 900, fontSize: 14, margin: '2px 0 4px' }}>{u.title}</div>
                        <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink-muted)' }}>{u.desc}</div>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                    <button
                      type="button"
                      className="btn btn-navy"
                      onClick={() => {
                        if (!isEnrolled) onToggleEnroll(c.id);
                        onSelectCourse(c.id);
                      }}
                    >
                      {isEnrolled ? 'Continue Course →' : '+ Start Course →'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => onInspectCourse(c)}
                    >
                      🔍 Quality Audit
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => onExportCourse(c)}
                    >
                      📦 Export .librelearn.json
                    </button>
                    {isEnrolled && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ color: 'var(--rose)' }}
                        onClick={() => onToggleEnroll(c.id)}
                      >
                        Unenroll
                      </button>
                    )}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </section>
    </div>
  );
};
