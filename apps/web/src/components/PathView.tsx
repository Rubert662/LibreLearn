import React, { useState } from 'react';
import { CourseNode, CourseUnit, OpenLearnCourse } from '@openlearn/schema';
import { getAllNodes } from '../lib/courses';
import { getCourseProgress, getTodayKey, UserState } from '../lib/storage';
import { getTheme } from '../lib/themes';
import { playTone } from '../lib/sound';
import { Mascot } from './Mascot';

interface PathViewProps {
  course: OpenLearnCourse;
  state: UserState;
  onSelectVariant: (courseId: string, variantId: string) => void;
  onStartNode: (node: CourseNode) => void;
}

export const PathView: React.FC<PathViewProps> = ({
  course,
  state,
  onSelectVariant,
  onStartNode,
}) => {
  const theme = getTheme(course.theme);
  const prog = getCourseProgress(state, course);
  const allNodes = getAllNodes(course);
  const completedSet = new Set(prog.completed);
  const firstIncomplete = allNodes.find((n) => !completedSet.has(n.id));
  const currentId = firstIncomplete?.id ?? allNodes[allNodes.length - 1]?.id;

  const todayCount = state.dailyNodes[getTodayKey()] || 0;
  const guardrail = course.mechanics.dailyGuardrail;

  const [guideUnit, setGuideUnit] = useState<CourseUnit | null>(null);
  const [lockedModalNode, setLockedModalNode] = useState<CourseNode | null>(null);
  const [guardrailNode, setGuardrailNode] = useState<CourseNode | null>(null);
  const [previewNode, setPreviewNode] = useState<(CourseNode & { unitTitle: string }) | null>(null);

  const offsets = [0, -48, -74, -48, 0, 48, 74, 48];
  let globalIdx = 0;

  const handleNodeClick = (node: CourseNode & { unitTitle: string }, isLocked: boolean) => {
    playTone('tap');
    if (isLocked) {
      setLockedModalNode(node);
      return;
    }
    if (guardrail?.enabled && todayCount >= guardrail.warnAt) {
      playTone('warn');
      setGuardrailNode(node);
      return;
    }
    setPreviewNode(node);
  };

  return (
    <div
      style={
        {
          '--course-main': theme.main,
          '--course-dark': theme.dark,
          '--course-light': theme.light,
        } as React.CSSProperties
      }
    >
      {/* Slim Top Header: Just Course Name + compact variant toggles if applicable */}
      <div className="course-header-slim">
        <div className="course-header-name">
          <div className="course-badge-icon" style={{ background: theme.main }}>
            {course.icon}
          </div>
          <h1 className="course-title-h1">{course.title}</h1>
        </div>

        {course.mechanics.variants && course.mechanics.variants.length > 0 && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {course.mechanics.variants.map((v) => (
              <button
                key={v.id}
                type="button"
                className={`mini-pill ${prog.selectedVariant === v.id ? 'active' : ''}`}
                onClick={() => {
                  playTone('tap');
                  onSelectVariant(course.id, v.id);
                }}
              >
                {v.icon} {v.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {course.units.map((unit, uIdx) => (
        <section key={unit.id} className="unit-section">
          <div className="unit-banner">
            <div>
              <div className="unit-banner-kicker">Unit {uIdx + 1}</div>
              <h3 className="unit-banner-title">{unit.title}</h3>
              <p className="unit-banner-desc">{unit.desc}</p>
            </div>
            <button
              type="button"
              className="guide-btn"
              onClick={() => {
                playTone('tap');
                setGuideUnit(unit);
              }}
            >
              <span>📘</span>
              <span>Guidebook</span>
            </button>
          </div>

          <div className="path-wrap">
            <div className={`path-mascot-side ${uIdx % 2 === 1 ? 'left' : ''}`}>
              <div className="mascot-bubble-mini">
                {uIdx === 0 ? 'One node a day builds mastery!' : 'Consistency beats cramming!'}
              </div>
              <Mascot
                id={course.mascot}
                mood={uIdx % 2 === 0 ? 'happy' : 'coach'}
                theme={course.theme}
                size={94}
              />
            </div>

            {unit.nodes.map((node) => {
              const idx = globalIdx++;
              const offset = offsets[idx % offsets.length];
              const isDone = completedSet.has(node.id);
              const isCurrent = node.id === currentId && !isDone;
              const isLocked = !isDone && node.id !== currentId;
              const isBoss = node.type === 'boss';

              return (
                <div
                  key={node.id}
                  className="node-row"
                  style={{ transform: `translateX(${offset}px)` }}
                >
                  {isCurrent && <div className="node-start-pill">START</div>}
                  <div className={`node-ring ${isCurrent ? 'current' : ''}`}>
                    <button
                      type="button"
                      className={`node-btn ${isBoss ? 'boss' : ''} ${
                        isDone ? 'state-done' : isCurrent ? 'state-current' : 'state-locked'
                      }`}
                      onClick={() => handleNodeClick({ ...node, unitTitle: unit.title }, isLocked)}
                    >
                      <span className="node-shine" />
                      <span>{isDone ? '✓' : node.icon}</span>
                    </button>
                  </div>
                  <div className={`node-label ${isLocked ? 'muted' : ''}`}>{node.title}</div>
                  <div className="node-meta-tag">
                    {node.steps.length} steps • +{node.xp} XP
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}

      {guideUnit && (
        <div className="modal-backdrop" onClick={() => setGuideUnit(null)}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <div className="course-badge-icon" style={{ background: theme.main }}>{course.icon}</div>
              <div>
                <h2 className="modal-title" style={{ margin: 0 }}>{guideUnit.title}</h2>
                <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--ink-muted)' }}>
                  Guidebook &amp; Key Tips
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
              {(guideUnit.guidebook && guideUnit.guidebook.length > 0 ? guideUnit.guidebook : course.guide).map((g, i) => (
                <div key={i} className="guide-box" style={{ padding: '12px 14px' }}>
                  <h4 style={{ marginBottom: 4 }}>{g.title}</h4>
                  <p>{g.body}</p>
                </div>
              ))}
            </div>
            <button type="button" className="btn btn-primary btn-block" onClick={() => setGuideUnit(null)}>
              Got It!
            </button>
          </div>
        </div>
      )}

      {lockedModalNode && (
        <div className="modal-backdrop" onClick={() => setLockedModalNode(null)}>
          <div className="modal-dialog" style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
            <Mascot id={course.mascot} mood="coach" theme={course.theme} size={78} />
            <h2 className="modal-title" style={{ marginTop: 10 }}>Node Locked 🔒</h2>
            <p className="modal-text">
              Complete your current glowing node first to unlock <strong>{lockedModalNode.title}</strong>!
            </p>
            <button type="button" className="btn btn-primary btn-block" onClick={() => setLockedModalNode(null)}>
              Got It
            </button>
          </div>
        </div>
      )}

      {guardrailNode && guardrail && (
        <div className="modal-backdrop" onClick={() => setGuardrailNode(null)}>
          <div className="modal-dialog" style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
            <Mascot id={course.mascot} mood="warn" theme="rose" size={86} />
            <h2 className="modal-title" style={{ marginTop: 10, color: 'var(--red-dark)' }}>
              Hold up! Ready for Node #{todayCount + 1} today?
            </h2>
            <p className="modal-text">
              You&apos;ve already completed <strong>{todayCount} nodes today</strong>.
              <br />
              <br />
              <strong>Coach Advice:</strong> {guardrail.reason}
            </p>
            <div className="modal-actions">
              <button type="button" className="btn btn-green btn-block" onClick={() => setGuardrailNode(null)}>
                Rest &amp; Come Back Tomorrow (Recommended)
              </button>
              <button
                type="button"
                className="btn btn-outline btn-block"
                onClick={() => {
                  const target = guardrailNode;
                  setGuardrailNode(null);
                  onStartNode(target);
                }}
              >
                I Understand — Start Node #{todayCount + 1} Anyway
              </button>
            </div>
          </div>
        </div>
      )}

      {previewNode && (
        <div className="modal-backdrop" onClick={() => setPreviewNode(null)}>
          <div className="modal-dialog" style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
            <div
              className="course-badge-icon"
              style={{ background: theme.main, width: 58, height: 58, fontSize: 28, margin: '0 auto 12px' }}
            >
              {previewNode.icon}
            </div>
            <span className="badge" style={{ background: theme.light, color: theme.dark, marginBottom: 8 }}>
              {previewNode.unitTitle}
            </span>
            <h2 className="modal-title">{previewNode.title}</h2>
            <p className="modal-text">
              {previewNode.steps.length} interactive steps • ~{previewNode.estMin} mins • +{previewNode.xp} XP
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-primary btn-block"
                onClick={() => {
                  const target = previewNode;
                  setPreviewNode(null);
                  onStartNode(target);
                }}
              >
                {completedSet.has(previewNode.id) ? 'Replay Node' : 'Start Lesson →'}
              </button>
              <button type="button" className="btn btn-ghost btn-block" onClick={() => setPreviewNode(null)}>
                Not Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
