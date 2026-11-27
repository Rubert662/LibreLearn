import React, { useEffect, useMemo, useState } from 'react';
import { CourseNode, OpenLearnCourse } from '@openlearn/schema';
import { exportCourseAsDownload, fetchBuiltInCourses, LoadedCourse } from './lib/courses';
import { configureSound, playTone } from './lib/sound';
import { configureTts } from './lib/speech';
import {
  createDefaultState,
  getCourseProgress,
  getTodayKey,
  getYesterdayKey,
  loadUserState,
  saveUserState,
  UiSettings,
  UserState,
} from './lib/storage';
import { Mascot } from './components/Mascot';
import { ExploreView } from './components/ExploreView';
import { PathView } from './components/PathView';
import { RightRail } from './components/RightRail';
import { LogGuideView } from './components/LogGuideView';
import { ProfileView } from './components/ProfileView';
import { InspectorView } from './components/InspectorView';
import { ImportModal } from './components/ImportModal';
import { CourseSwitcherDropdown } from './components/CourseSwitcherDropdown';
import { LessonPlayer } from './components/lesson/LessonPlayer';

type Tab = 'path' | 'explore' | 'inspector' | 'log' | 'profile';

export const App: React.FC = () => {
  const [state, setState] = useState<UserState>(() => {
    const s = loadUserState();
    configureSound(s.soundEnabled, s.uiSettings.sfxVolume);
    configureTts({
      enabled: s.uiSettings.ttsEnabled,
      rate: s.uiSettings.ttsRate,
      voicesByLang: s.uiSettings.ttsVoicesByLang,
    });
    return s;
  });
  const [builtInCourses, setBuiltInCourses] = useState<LoadedCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('path');
  const [activeLessonNode, setActiveLessonNode] = useState<CourseNode | null>(null);
  const [inspectTarget, setInspectTarget] = useState<LoadedCourse | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((cur) => (cur === msg ? null : cur));
    }, 2800);
  };

  useEffect(() => {
    fetchBuiltInCourses()
      .then((list) => {
        setBuiltInCourses(list);
        setLoading(false);
      })
      .catch((err) => {
        setLoadError(err instanceof Error ? err.message : 'Failed to load courses');
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    saveUserState(state);
    configureSound(state.soundEnabled, state.uiSettings.sfxVolume);
    configureTts({
      enabled: state.uiSettings.ttsEnabled,
      rate: state.uiSettings.ttsRate,
      voicesByLang: state.uiSettings.ttsVoicesByLang,
    });
    document.documentElement.dataset.uiTheme = state.uiSettings.theme;
    document.documentElement.dataset.density = state.uiSettings.density;
    document.documentElement.dataset.reducedMotion = String(state.uiSettings.reducedMotion);
  }, [state]);

  const allCourses: LoadedCourse[] = useMemo(() => {
    const map = new Map<string, LoadedCourse>();
    for (const c of builtInCourses) map.set(c.id, c);
    for (const cc of state.communityCourses) map.set(cc.id, { ...cc, isCommunity: true });
    return Array.from(map.values());
  }, [builtInCourses, state.communityCourses]);

  const activeCourse: LoadedCourse | undefined = useMemo(
    () => allCourses.find((c) => c.id === state.activeCourseId) || allCourses[0],
    [allCourses, state.activeCourseId]
  );

  const handleSelectCourse = (courseId: string) => {
    setState((prev) => ({
      ...prev,
      activeCourseId: courseId,
      enrolledCourseIds: prev.enrolledCourseIds.includes(courseId)
        ? prev.enrolledCourseIds
        : [courseId, ...prev.enrolledCourseIds],
    }));
    setTab('path');
  };

  const handleToggleEnroll = (courseId: string) => {
    setState((prev) => {
      const exists = prev.enrolledCourseIds.includes(courseId);
      const nextEnrolled = exists
        ? prev.enrolledCourseIds.filter((id) => id !== courseId)
        : [courseId, ...prev.enrolledCourseIds];
      return { ...prev, enrolledCourseIds: nextEnrolled };
    });
  };

  const handleSelectVariant = (courseId: string, variantId: string) => {
    if (!activeCourse) return;
    setState((prev) => {
      const curProg = getCourseProgress(prev, activeCourse);
      return {
        ...prev,
        courseProgress: {
          ...prev.courseProgress,
          [courseId]: { ...curProg, selectedVariant: variantId },
        },
      };
    });
  };

  const handleUpdateSettings = (patch: Partial<UiSettings>) => {
    setState((prev) => ({
      ...prev,
      uiSettings: { ...prev.uiSettings, ...patch },
    }));
  };

  const handleNudgeDifficulty = (courseId: string, delta: number) => {
    const targetCourse = allCourses.find((c) => c.id === courseId);
    if (!targetCourse) return;
    playTone('tap');
    setState((prev) => {
      const curProg = getCourseProgress(prev, targetCourse);
      const minD = targetCourse.mechanics.adaptiveDifficulty?.min ?? 0.6;
      const maxD = targetCourse.mechanics.adaptiveDifficulty?.max ?? 1.8;
      const nextD = Math.max(minD, Math.min(maxD, +(curProg.difficulty + delta).toFixed(2)));
      return {
        ...prev,
        courseProgress: {
          ...prev.courseProgress,
          [courseId]: { ...curProg, difficulty: nextD },
        },
      };
    });
  };

  const handleInstallCommunityCourse = (course: OpenLearnCourse) => {
    setState((prev) => {
      const filtered = prev.communityCourses.filter((c) => c.id !== course.id);
      return {
        ...prev,
        communityCourses: [course, ...filtered],
        activeCourseId: course.id,
        enrolledCourseIds: prev.enrolledCourseIds.includes(course.id)
          ? prev.enrolledCourseIds
          : [course.id, ...prev.enrolledCourseIds],
      };
    });
    setTab('path');
    showToast(`Installed "${course.title}"!`);
  };

  const handleRemoveCommunityCourse = (courseId: string) => {
    setState((prev) => ({
      ...prev,
      communityCourses: prev.communityCourses.filter((c) => c.id !== courseId),
      enrolledCourseIds: prev.enrolledCourseIds.filter((id) => id !== courseId),
      activeCourseId: prev.activeCourseId === courseId ? 'spanish-basics' : prev.activeCourseId,
    }));
    showToast('Removed community pack');
  };

  const handleFinishNode = (result: {
    xpEarned: number;
    difficultyDelta: number;
    feedbackItems: Array<{ title: string; detail: string; rating: 'easy' | 'right' | 'hard' | 'failed' }>;
  }) => {
    if (!activeCourse || !activeLessonNode) return;
    const today = getTodayKey();
    const yesterday = getYesterdayKey();

    setState((prev) => {
      const curProg = getCourseProgress(prev, activeCourse);
      const minD = activeCourse.mechanics.adaptiveDifficulty?.min ?? 0.6;
      const maxD = activeCourse.mechanics.adaptiveDifficulty?.max ?? 1.8;
      const nextDiff = Math.max(
        minD,
        Math.min(maxD, +(curProg.difficulty + result.difficultyDelta).toFixed(2))
      );
      const completed = curProg.completed.includes(activeLessonNode.id)
        ? curProg.completed
        : [...curProg.completed, activeLessonNode.id];

      let nextStreak = prev.streak;
      if (prev.lastActiveDate !== today) {
        nextStreak = prev.lastActiveDate === yesterday ? prev.streak + 1 : 1;
      }

      const newFeedback = result.feedbackItems.map((fi) => ({
        courseId: activeCourse.id,
        title: fi.title,
        detail: fi.detail,
        rating: fi.rating,
        date: today,
      }));

      return {
        ...prev,
        xp: prev.xp + result.xpEarned,
        streak: nextStreak,
        lastActiveDate: today,
        dailyNodes: {
          ...prev.dailyNodes,
          [today]: (prev.dailyNodes[today] || 0) + 1,
        },
        courseProgress: {
          ...prev.courseProgress,
          [activeCourse.id]: {
            ...curProg,
            completed,
            difficulty: nextDiff,
          },
        },
        feedbackLog: [...newFeedback.reverse(), ...prev.feedbackLog].slice(0, 40),
        totalCheckins: prev.totalCheckins + result.feedbackItems.length,
      };
    });
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', textAlign: 'center', padding: 24 }}>
        <div>
          <Mascot id="pip" mood="happy" theme="navy" size={96} />
          <h2 style={{ fontWeight: 900 }}>Loading LibreLearn...</h2>
        </div>
      </div>
    );
  }

  if (loadError || !activeCourse) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', textAlign: 'center', padding: 24 }}>
        <div className="card" style={{ maxWidth: 460 }}>
          <Mascot id="pip" mood="warn" theme="rose" size={86} />
          <h2>Could not load courses</h2>
          <p className="modal-text">{loadError || 'No courses found in courses/index.json'}</p>
        </div>
      </div>
    );
  }

  const activeProg = getCourseProgress(state, activeCourse);
  const todayCount = state.dailyNodes[getTodayKey()] || 0;
  const wideMode = tab === 'explore' || tab === 'inspector';

  return (
    <>
      {toastMsg && <div className="toast">{toastMsg}</div>}

      <header className="mobile-topbar">
        <CourseSwitcherDropdown
          courses={allCourses}
          enrolledIds={state.enrolledCourseIds}
          activeCourse={activeCourse}
          onSelectCourse={handleSelectCourse}
          onAddCourse={() => setTab('explore')}
        />
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span className="stat-pill streak">🔥 {state.streak}</span>
          <span className="stat-pill xp">⚡ {state.xp}</span>
        </div>
      </header>

      <div className={`app-shell ${wideMode ? 'wide-mode' : ''}`}>
        <aside className="left-nav">
          <div className="brand" onClick={() => setTab('path')}>
            <Mascot id="pip" mood="happy" theme="navy" size={40} />
            <span className="brand-title">LibreLearn</span>
          </div>

          <nav className="nav-list">
            {[
              { id: 'path' as const, ico: '🗺️', lbl: 'Learn' },
              { id: 'explore' as const, ico: '🧭', lbl: 'Courses' },
              { id: 'inspector' as const, ico: '🔍', lbl: 'Inspector' },
              { id: 'log' as const, ico: '📘', lbl: 'Guide & Log' },
              { id: 'profile' as const, ico: '⚙️', lbl: 'Settings' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${tab === item.id ? 'active' : ''}`}
                onClick={() => {
                  playTone('tap');
                  setTab(item.id);
                }}
              >
                <span className="nav-icon">{item.ico}</span>
                <span className="nav-label">{item.lbl}</span>
              </button>
            ))}
          </nav>

          <div className="nav-footer">
            <div className="nav-footer-row">
              <span className="nav-footer-text">Sound FX</span>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() =>
                  setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
                }
              >
                {state.soundEnabled ? '🔊' : '🔇'}
              </button>
            </div>
          </div>
        </aside>

        <main className="main-col">
          {tab === 'path' && (
            <PathView
              course={activeCourse}
              state={state}
              onSelectVariant={handleSelectVariant}
              onStartNode={(node) => setActiveLessonNode(node)}
            />
          )}

          {tab === 'explore' && (
            <ExploreView
              courses={allCourses}
              state={state}
              onSelectCourse={handleSelectCourse}
              onToggleEnroll={handleToggleEnroll}
              onExportCourse={(c) => {
                exportCourseAsDownload(c);
                showToast(`Exported ${c.id}.librelearn.json`);
              }}
              onInspectCourse={(c) => {
                setInspectTarget(c);
                setTab('inspector');
              }}
              onInstallCommunityCourse={handleInstallCommunityCourse}
              onOpenImport={() => setImportOpen(true)}
            />
          )}

          {tab === 'inspector' && (
            <InspectorView
              courses={allCourses}
              initialCourse={inspectTarget}
              onInstallCourse={handleInstallCommunityCourse}
              onExportCourse={(c) => {
                exportCourseAsDownload(c);
                showToast(`Exported ${c.id}.librelearn.json`);
              }}
            />
          )}

          {tab === 'log' && <LogGuideView course={activeCourse} state={state} />}

          {tab === 'profile' && (
            <ProfileView
              courses={allCourses}
              activeCourse={activeCourse}
              state={state}
              onUpdateSettings={handleUpdateSettings}
              onToggleSound={() =>
                setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
              }
              onNudgeDifficulty={handleNudgeDifficulty}
              onRemoveCommunityCourse={handleRemoveCommunityCourse}
              onExportCourse={(c) => {
                exportCourseAsDownload(c);
                showToast(`Exported ${c.id}.librelearn.json`);
              }}
              onResetProgress={() => {
                const fresh = createDefaultState();
                setState((prev) => ({
                  ...fresh,
                  communityCourses: prev.communityCourses,
                  uiSettings: prev.uiSettings,
                }));
                showToast('Progress reset');
              }}
            />
          )}
        </main>

        {!wideMode && (
          <RightRail
            courses={allCourses}
            course={activeCourse}
            state={state}
            onSelectCourse={handleSelectCourse}
            onOpenImport={() => setImportOpen(true)}
            onOpenExplore={() => setTab('explore')}
          />
        )}
      </div>

      <nav className="mobile-bottom-nav">
        {[
          { id: 'path' as const, ico: '🗺️', lbl: 'Learn' },
          { id: 'explore' as const, ico: '🧭', lbl: 'Courses' },
          { id: 'inspector' as const, ico: '🔍', lbl: 'Check' },
          { id: 'log' as const, ico: '📘', lbl: 'Guide' },
          { id: 'profile' as const, ico: '⚙️', lbl: 'Settings' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            className={`mobile-nav-btn ${tab === item.id ? 'active' : ''}`}
            onClick={() => setTab(item.id)}
          >
            <span className="ico">{item.ico}</span>
            <span>{item.lbl}</span>
          </button>
        ))}
      </nav>

      {activeLessonNode && (
        <LessonPlayer
          course={activeCourse}
          node={activeLessonNode}
          selectedVariant={activeProg.selectedVariant}
          difficulty={activeProg.difficulty}
          todayNodesCount={todayCount}
          streak={state.streak}
          onFinishNode={handleFinishNode}
          onClose={() => setActiveLessonNode(null)}
        />
      )}

      {importOpen && (
        <ImportModal
          onClose={() => setImportOpen(false)}
          onInstallCourse={handleInstallCommunityCourse}
        />
      )}
    </>
  );
};
