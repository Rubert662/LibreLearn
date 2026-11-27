import { OpenLearnCourse } from '@openlearn/schema';
import { MascotMood } from '../Mascot';

export interface StepOutcome {
  correct: boolean;
  rating?: 'easy' | 'right' | 'hard' | 'failed';
  detail?: string;
  difficultyDelta?: number;
}

export interface StepComponentProps<T> {
  step: T;
  course: OpenLearnCourse;
  selectedVariant?: string;
  difficulty: number;
  sessionMultiplierOffset: number;
  onComplete: (outcome: StepOutcome) => void;
  onUpdateCoach?: (msg: string, mood: MascotMood) => void;
}

export function normalizeAnswer(val: string, opts?: { caseSensitive?: boolean; ignoreAccents?: boolean }): string {
  let out = val.trim().replace(/\s+/g, ' ');
  if (!opts?.caseSensitive) out = out.toLowerCase();
  if (opts?.ignoreAccents) {
    out = out.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  return out;
}

export function formatSec(s: number): string {
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}
