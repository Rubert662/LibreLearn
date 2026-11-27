import React, { useEffect, useRef, useState } from 'react';
import { LoadedCourse } from '../lib/courses';
import { playTone } from '../lib/sound';

interface CourseSwitcherDropdownProps {
  courses: LoadedCourse[];
  enrolledIds: string[];
  activeCourse: LoadedCourse;
  onSelectCourse: (courseId: string) => void;
  onAddCourse: () => void;
}

export const CourseSwitcherDropdown: React.FC<CourseSwitcherDropdownProps> = ({
  courses,
  enrolledIds,
  activeCourse,
  onSelectCourse,
  onAddCourse,
}) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [open]);

  const enrolled = enrolledIds
    .map((id) => courses.find((c) => c.id === id))
    .filter((c): c is LoadedCourse => Boolean(c));
  const list = enrolled.length > 0 ? enrolled : [activeCourse];

  return (
    <div className="course-dropdown-wrap" ref={wrapRef}>
      <button
        type="button"
        className="course-dropdown-trigger"
        onClick={() => {
          playTone('tap');
          setOpen((v) => !v);
        }}
        title="Switch active course"
      >
        <span>{activeCourse.icon}</span>
        <span className="label">{activeCourse.shortTitle}</span>
        <span style={{ fontSize: 10, opacity: 0.7 }}>{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="course-dropdown-menu">
          <div style={{ fontSize: 11, fontWeight: 900, textTransform: 'uppercase', color: 'var(--ink-muted)', padding: '4px 8px' }}>
            My Courses
          </div>
          {list.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`course-dropdown-item ${c.id === activeCourse.id ? 'active' : ''}`}
              onClick={() => {
                playTone('pop');
                onSelectCourse(c.id);
                setOpen(false);
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>{c.icon}</span>
                <span>{c.shortTitle}</span>
              </span>
              {c.id === activeCourse.id && <span>✓</span>}
            </button>
          ))}
          <button
            type="button"
            className="course-dropdown-add"
            onClick={() => {
              playTone('tap');
              setOpen(false);
              onAddCourse();
            }}
          >
            <span>＋</span>
            <span>Add Course</span>
          </button>
        </div>
      )}
    </div>
  );
};
