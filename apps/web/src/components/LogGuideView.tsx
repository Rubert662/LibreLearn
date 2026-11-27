import React from 'react';
import { OpenLearnCourse } from '@openlearn/schema';
import { UserState } from '../lib/storage';
import { getTheme } from '../lib/themes';

export const LogGuideView: React.FC<{ course: OpenLearnCourse; state: UserState }> = ({
  course,
  state,
}) => {
  const theme = getTheme(course.theme);
  const badgeMap = {
    easy: { cls: 'badge-blue', lbl: '😎 Too Easy' },
    right: { cls: 'badge-green', lbl: '🎯 Just Right' },
    hard: { cls: 'badge-orange', lbl: '🔥 Brutal' },
    failed: { cls: 'badge-red', lbl: '🛑 Failed' },
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
        <div className="course-badge-icon" style={{ background: theme.main }}>{course.icon}</div>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 900 }}>{course.title} Guide</h1>
          <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--ink-muted)' }}>
            Core tips &amp; your recent adaptive check-ins
          </div>
        </div>
      </div>

      <div className="guide-grid">
        {course.guide.map((g, idx) => (
          <div key={idx} className="guide-box">
            <h4>{g.title}</h4>
            <p>{g.body}</p>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Recent Adaptive Check-Ins</h3>
          <span className="badge badge-gray">{state.feedbackLog.length} logged</span>
        </div>
        {state.feedbackLog.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '24px 10px', color: 'var(--ink-muted)', fontWeight: 700 }}>
            No adaptive check-ins logged yet! Complete a fitness check-in node to see coaching history here.
          </div>
        ) : (
          state.feedbackLog.slice(0, 18).map((entry, idx) => {
            const b = badgeMap[entry.rating];
            return (
              <div key={idx} className="history-item">
                <div>
                  <div style={{ fontWeight: 900, fontSize: 14.5 }}>{entry.title}</div>
                  <div style={{ fontWeight: 700, fontSize: 12.5, color: 'var(--ink-muted)' }}>
                    {entry.detail} • {entry.date}
                  </div>
                </div>
                <span className={`badge ${b.cls}`}>{b.lbl}</span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
