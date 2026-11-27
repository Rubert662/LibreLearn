import { OpenLearnCourse } from '@openlearn/schema';

export interface CourseProgressState {
  completed: string[];
  difficulty: number;
  selectedVariant?: string;
}

export interface FeedbackEntry {
  courseId: string;
  title: string;
  detail: string;
  rating: 'easy' | 'right' | 'hard' | 'failed';
  date: string;
}

export interface UiSettings {
  theme: 'light' | 'slate' | 'navy-dark';
  density: 'comfortable' | 'compact';
  reducedMotion: boolean;
  sfxVolume: number;
  ttsEnabled: boolean;
  ttsAutoPlay: boolean;
  ttsRate: number;
  ttsVoicesByLang: Record<string, string>;
}

export interface UserState {
  userName: string;
  soundEnabled: boolean;
  xp: number;
  streak: number;
  lastActiveDate: string | null;
  dailyNodes: Record<string, number>;
  activeCourseId: string;
  enrolledCourseIds: string[];
  courseProgress: Record<string, CourseProgressState>;
  feedbackLog: FeedbackEntry[];
  totalCheckins: number;
  communityCourses: OpenLearnCourse[];
  uiSettings: UiSettings;
}

const STORAGE_KEY = 'librelearn_state_v1';
const LEGACY_STORAGE_KEY = 'openlearn_state_v1';

export const DEFAULT_UI_SETTINGS: UiSettings = {
  theme: 'light',
  density: 'comfortable',
  reducedMotion: false,
  sfxVolume: 0.85,
  ttsEnabled: true,
  ttsAutoPlay: false,
  ttsRate: 0.95,
  ttsVoicesByLang: {},
};

export function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function createDefaultState(): UserState {
  return {
    userName: 'Learner',
    soundEnabled: true,
    xp: 0,
    streak: 0,
    lastActiveDate: null,
    dailyNodes: {},
    activeCourseId: 'spanish-basics',
    enrolledCourseIds: ['spanish-basics', 'vtaper'],
    courseProgress: {},
    feedbackLog: [],
    totalCheckins: 0,
    communityCourses: [],
    uiSettings: { ...DEFAULT_UI_SETTINGS },
  };
}

export function loadUserState(): UserState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<UserState>;
    const def = createDefaultState();
    return {
      ...def,
      ...parsed,
      dailyNodes: parsed.dailyNodes || {},
      enrolledCourseIds: Array.isArray(parsed.enrolledCourseIds) ? parsed.enrolledCourseIds : def.enrolledCourseIds,
      courseProgress: parsed.courseProgress || {},
      feedbackLog: Array.isArray(parsed.feedbackLog) ? parsed.feedbackLog : [],
      communityCourses: Array.isArray(parsed.communityCourses) ? parsed.communityCourses : [],
      uiSettings: { ...DEFAULT_UI_SETTINGS, ...(parsed.uiSettings || {}) },
    };
  } catch {
    return createDefaultState();
  }
}

export function saveUserState(state: UserState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues
  }
}

export function getCourseProgress(state: UserState, course: OpenLearnCourse): CourseProgressState {
  const existing = state.courseProgress[course.id];
  const defaultVariant = course.mechanics.variants?.[0]?.id;
  const defaultDiff = course.mechanics.adaptiveDifficulty?.default ?? 1.0;
  return {
    completed: existing?.completed ?? [],
    difficulty: existing?.difficulty ?? defaultDiff,
    selectedVariant: existing?.selectedVariant ?? defaultVariant,
  };
}
