import React from 'react';
import { LoadedCourse } from '../lib/courses';
import { getTodayKey, UserState } from '../lib/storage';
import { getTheme } from '../lib/themes';
import { CourseSwitcherDropdown } from './CourseSwitcherDropdown';

interface RightRailProps {
  courses: LoadedCourse[];
  course: LoadedCourse;
  state: UserState;
  onSelectCourse: (courseId: string) => void;
  onOpenImport: () => void;
  onOpenExplore: () => void;
}

export const RightRail: React.FC<RightRailProps> = ({
  courses,
  course,
  state,
  onSelectCourse,
  onOpenImport,
  onOpenExplore,
}) => {
  const theme = getTheme(course.theme);
  const todayCount = state.dailyNodes[getTodayKey()] || 0;
  const guardrail = course.mechanics.dailyGuardrail;
  const idealMax = guardrail?.idealMax ?? 2;

  return (
    <aside className="right-rail">
      <div className="stats-strip">
        <CourseSwitcherDropdown
          courses={courses}
          enrolledIds={state.enrolledCourseIds}
          activeCourse={course}
          onSelectCourse={onSelectCourse}
          onAddCourse={onOpenExplore}
        />
        <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <div className="stat-pill streak" title="Daily Streak">
            <span>🔥</span>
            <span>{state.streak}</span>
          </div>
          <div className="stat-pill xp" title="Total XP">
            <span>⚡</span>
            <span>{state.xp}</span>
          </div>
          {guardrail?.enabled && (
            <div
              className={`stat-pill ${
                todayCount >= guardrail.warnAt + 1
                  ? 'recovery-hot'
                  : todayCount >= idealMax
                    ? 'recovery-warn'
                    : 'recovery-ok'
              }`}
              title="Daily Recovery Pace"
            >
              <span>🛡️</span>
              <span>{todayCount}/{idealMax}</span>
            </div>
          )}
        </div>
      </div>

      {guardrail?.enabled ? (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">{guardrail.label}</h3>
            <span className={`badge ${todayCount > idealMax ? 'badge-red' : todayCount === idealMax ? 'badge-blue' : 'badge-green'}`}>
              {todayCount}/{idealMax} Ideal
            </span>
          </div>
          <div className="recovery-slots">
            <div className={`rec-slot ${todayCount >= 1 ? 'filled-ideal' : ''}`}>1: Optimal</div>
            <div className={`rec-slot ${todayCount >= 2 ? 'filled-solid' : ''}`}>2: Max Ideal</div>
            <div className={`rec-slot ${todayCount >= 3 ? 'filled-warn' : ''}`}>3+: Rest!</div>
          </div>
          <p className="rec-note">{guardrail.reason}</p>
        </div>
      ) : (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Daily Habit Goal</h3>
            <span className="badge badge-navy">{todayCount} today</span>
          </div>
          <p className="rec-note">
            Just <strong>1 node a day</strong> keeps your {course.shortTitle} streak alive — zero hearts, zero stress.
          </p>
          <div style={{ marginTop: 12 }}>
            <div className="progress-bar-track">
              <div
                className="progress-bar-fill"
                style={{
                  width: `${Math.min(100, todayCount * 50)}%`,
                  background: theme.main,
                }}
              />
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Daily Quests</h3>
          <span className="badge badge-orange">Today</span>
        </div>
        <div className="quest-row">
          <span className="quest-ico">🎯</span>
          <div className="quest-info">
            <div className="quest-name">
              <span>Finish 1 Node</span>
              <span>{Math.min(1, todayCount)}/1</span>
            </div>
            <div className="progress-bar-track">
              <div
                className="progress-bar-fill"
                style={{ width: `${Math.min(100, todayCount * 100)}%`, background: 'var(--green)' }}
              />
            </div>
          </div>
        </div>
        <div className="quest-row">
          <span className="quest-ico">⚡</span>
          <div className="quest-info">
            <div className="quest-name">
              <span>Earn 50+ XP</span>
              <span>{Math.min(50, state.xp)}/50</span>
            </div>
            <div className="progress-bar-track">
              <div
                className="progress-bar-fill"
                style={{ width: `${Math.min(100, Math.round((state.xp / 50) * 100))}%`, background: 'var(--blue)' }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="card" style={{ background: 'var(--surface)' }}>
        <div className="card-header">
          <h3 className="card-title">Community Packs</h3>
          <span className="badge badge-navy">Zero Server</span>
        </div>
        <p className="rec-note" style={{ marginBottom: 12 }}>
          Load any shared <code>.librelearn.json</code> course file or URL safely in 1 click.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button type="button" className="btn btn-navy btn-sm btn-block" onClick={onOpenImport}>
            + Import Course Pack
          </button>
          <button type="button" className="btn btn-outline btn-sm btn-block" onClick={onOpenExplore}>
            Browse Courses
          </button>
        </div>
      </div>
    </aside>
  );
};
