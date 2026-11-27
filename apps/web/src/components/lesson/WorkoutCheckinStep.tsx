import React, { useEffect, useState } from 'react';
import { Step } from '@openlearn/schema';
import { Mascot, MascotMood } from '../Mascot';
import { playTone } from '../../lib/sound';
import { getTheme } from '../../lib/themes';
import { formatSec, StepComponentProps } from './types';

type WorkoutStep = Extract<Step, { type: 'workout_checkin' }>;

export const WorkoutCheckinStep: React.FC<StepComponentProps<WorkoutStep>> = ({
  step,
  course,
  selectedVariant,
  difficulty,
  sessionMultiplierOffset,
  onComplete,
}) => {
  const theme = getTheme(course.theme);
  const variant = (selectedVariant && step.variants?.[selectedVariant]) || step.defaultVariant;
  const variantMeta = course.mechanics.variants?.find((v) => v.id === selectedVariant);

  const effectiveMult = Math.max(0.6, Math.min(1.8, difficulty + sessionMultiplierOffset));
  const scaledVal =
    step.mode === 'time'
      ? Math.max(15, Math.round((step.baseVal * effectiveMult) / 5) * 5)
      : Math.max(6, Math.round(step.baseVal * effectiveMult));
  const targetLabel = step.mode === 'time' ? `${scaledVal} sec` : `${scaledVal} reps`;

  const [phase, setPhase] = useState<'do' | 'rate' | 'feedback'>('do');
  const [selectedRating, setSelectedRating] = useState<'easy' | 'right' | 'hard' | 'failed' | null>(null);
  const [exRemaining, setExRemaining] = useState(step.mode === 'time' ? scaledVal : 0);
  const [exRunning, setExRunning] = useState(false);
  const [restRemaining, setRestRemaining] = useState(30);

  useEffect(() => {
    setPhase('do');
    setSelectedRating(null);
    setExRemaining(step.mode === 'time' ? scaledVal : 0);
    setExRunning(false);
  }, [step.id, scaledVal, step.mode]);

  useEffect(() => {
    if (!exRunning || phase !== 'do') return;
    const id = window.setInterval(() => {
      setExRemaining((prev) => {
        if (prev <= 1) {
          setExRunning(false);
          playTone('good');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [exRunning, phase]);

  useEffect(() => {
    if (phase !== 'feedback') return;
    const id = window.setInterval(() => {
      setRestRemaining((prev) => {
        if (prev <= 1) {
          playTone('tap');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  const feedbackMap: Record<
    'easy' | 'right' | 'hard' | 'failed',
    {
      mood: MascotMood;
      tone: string;
      btnClass: string;
      headline: string;
      coaching: string;
      bannerTitle: string;
      bannerSub: string;
      rest: number;
      delta: number;
      showRegression: boolean;
    }
  > = {
    easy: {
      mood: 'celebrate',
      tone: 'blue',
      btnClass: 'btn-blue',
      headline: 'Too Smooth! Leveling You Up',
      coaching: `You're stronger than this baseline. Intensity nudged up (+0.06x) for crisp progressive overload.`,
      bannerTitle: 'Intensity +0.06x 📈',
      bannerSub: 'Pro tip: Pause 2 seconds at peak squeeze to make bodyweight feel 2x heavier.',
      rest: 20,
      delta: 0.06,
      showRegression: false,
    },
    right: {
      mood: 'happy',
      tone: 'green',
      btnClass: 'btn-green',
      headline: 'Right in the Growth Zone!',
      coaching: 'Challenging reps with clean form is the exact trigger for muscle hypertrophy. Textbook work!',
      bannerTitle: 'Sweet Spot Hit 🎯',
      bannerSub: 'Steady micro-progression locked in for next session.',
      rest: 30,
      delta: 0.02,
      showRegression: false,
    },
    hard: {
      mood: 'chill',
      tone: 'orange',
      btnClass: 'btn-orange',
      headline: 'Brutal Effort — Huge Respect!',
      coaching: 'Pushing close to your limit builds real strength. Extra 45s recovery added before the next move.',
      bannerTitle: 'Extra Recovery Added ⏱️',
      bannerSub: 'Catch your breath — quality reps beat rushing.',
      rest: 45,
      delta: 0,
      showRegression: false,
    },
    failed: {
      mood: 'coach',
      tone: 'red',
      btnClass: 'btn-red',
      headline: 'Zero Shame — You Found Your Edge!',
      coaching: 'Hitting failure gives us valuable data. Intensity trimmed (-0.10x) so you win with crisp form.',
      bannerTitle: 'Smart Auto-Adjust Active 🛠️',
      bannerSub: 'Take a 50s breather and reset your form.',
      rest: 50,
      delta: -0.1,
      showRegression: true,
    },
  };

  if (phase === 'do') {
    return (
      <>
        <div className="lesson-body">
          <div className="coach-row">
            <div style={{ flexShrink: 0 }}>
              <Mascot id={course.mascot} mood="coach" theme={course.theme} size={66} />
            </div>
            <div className="speech-bubble">
              {step.coachPrompt || 'Focus on smooth, controlled form — not rushing reps!'}
            </div>
          </div>

          <div className="exercise-stage">
            <div className="ex-top-meta">
              <span className="badge" style={{ background: theme.light, color: theme.dark }}>
                {step.muscle}
              </span>
              <span className="badge badge-gray">
                {variantMeta ? `${variantMeta.icon} ${variantMeta.label}` : '🏠 Standard'}
              </span>
            </div>

            <h2 className="ex-name">{variant.name}</h2>

            <div className="ex-prescription">
              <div>
                <div className="ex-big-target" style={{ color: theme.main }}>
                  {step.sets} × {targetLabel}
                </div>
                <div className="ex-sub-target">
                  Tempo: {step.tempo} • Brief 20s breather between sets
                </div>
              </div>
            </div>

            <ul className="cues-list">
              {variant.cues.map((cue, idx) => (
                <li key={idx}>
                  <span className="cue-num" style={{ background: theme.light, color: theme.dark }}>
                    {idx + 1}
                  </span>
                  <span>{cue}</span>
                </li>
              ))}
            </ul>

            {step.mode === 'time' && (
              <div className="timer-box">
                <div>
                  <div style={{ fontSize: 12, fontWeight: 900, color: 'var(--blue-dark)', textTransform: 'uppercase' }}>
                    Hold Timer
                  </div>
                  <div className="timer-digits">{formatSec(exRemaining)}</div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-blue btn-sm"
                    onClick={() => {
                      playTone('tap');
                      setExRunning((r) => !r);
                    }}
                  >
                    {exRunning ? 'Pause' : exRemaining === 0 ? 'Done!' : 'Start'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      setExRunning(false);
                      setExRemaining(scaledVal);
                    }}
                  >
                    Reset
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="lesson-footer">
          <div className="lesson-footer-inner">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                playTone('tap');
                setExRunning(false);
                setSelectedRating('failed');
                setPhase('rate');
              }}
            >
              Couldn&apos;t Finish
            </button>
            <button
              type="button"
              className="btn btn-primary"
              style={{ flex: 1, maxWidth: 340 }}
              onClick={() => {
                playTone('tap');
                setExRunning(false);
                setPhase('rate');
              }}
            >
              Finished Exercise → Report Effort
            </button>
          </div>
        </div>
      </>
    );
  }

  if (phase === 'rate') {
    return (
      <>
        <div className="lesson-body">
          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            <Mascot id={course.mascot} mood="coach" theme={course.theme} size={78} />
            <h2 className="step-heading" style={{ marginTop: 8, marginBottom: 4 }}>
              How did &ldquo;{variant.name}&rdquo; feel?
            </h2>
            <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: 'var(--ink-muted)' }}>
              Be 100% honest — OpenLearn adjusts your coaching & future reps right now.
            </p>
          </div>

          <div className="rating-grid">
            {[
              { id: 'easy' as const, ico: '😎', lbl: 'Too Easy', desc: "Could've done 5+ more reps easily" },
              { id: 'right' as const, ico: '🎯', lbl: 'Just Right', desc: 'Challenging & kept crisp form' },
              { id: 'hard' as const, ico: '🔥', lbl: 'Brutal', desc: 'Fought hard for the final reps' },
              { id: 'failed' as const, ico: '🛑', lbl: 'Failed / Stopped', desc: "Form broke or couldn't finish" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                className={`rate-card ${selectedRating === item.id ? `selected-${item.id === 'failed' ? 'fail' : item.id}` : ''}`}
                onClick={() => {
                  playTone('tap');
                  setSelectedRating(item.id);
                }}
              >
                <span style={{ fontSize: 26 }}>{item.ico}</span>
                <span>
                  <span style={{ fontSize: 15, fontWeight: 900, display: 'block' }}>{item.lbl}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-muted)', display: 'block' }}>
                    {item.desc}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="lesson-footer">
          <div className="lesson-footer-inner">
            <button type="button" className="btn btn-ghost" onClick={() => setPhase('do')}>
              ← Back to Move
            </button>
            <button
              type="button"
              className="btn btn-green"
              style={{ flex: 1, maxWidth: 300 }}
              disabled={!selectedRating}
              onClick={() => {
                if (!selectedRating) return;
                const info = feedbackMap[selectedRating];
                playTone(selectedRating === 'failed' ? 'warn' : 'good');
                setRestRemaining(info.rest);
                setPhase('feedback');
              }}
            >
              Log Report & Guide Me
            </button>
          </div>
        </div>
      </>
    );
  }

  const fb = feedbackMap[selectedRating || 'right'];
  return (
    <>
      <div className="lesson-body">
        <div style={{ textAlign: 'center', padding: '8px 0' }}>
          <Mascot id={course.mascot} mood={fb.mood} theme={course.theme} size={96} />
          <h2 style={{ fontSize: 25, fontWeight: 900, margin: '12px 0 8px' }}>{fb.headline}</h2>
          <p style={{ fontSize: 15.5, fontWeight: 700, color: 'var(--ink-muted)', maxWidth: 500, margin: '0 auto 18px', lineHeight: 1.5 }}>
            {fb.coaching}
          </p>

          {fb.showRegression && (
            <div className="card" style={{ textAlign: 'left', background: 'var(--orange-light)', borderColor: '#ffd37a', marginBottom: 16 }}>
              <div style={{ fontWeight: 900, fontSize: 13.5, color: 'var(--orange-dark)', textTransform: 'uppercase', marginBottom: 3 }}>
                🛠️ Smart Form Fix for Next Time
              </div>
              <div style={{ fontWeight: 800, fontSize: 14.5 }}>{step.regression}</div>
            </div>
          )}

          <div className="card" style={{ background: 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: 12, fontWeight: 900, color: 'var(--ink-muted)', textTransform: 'uppercase' }}>
                Recommended Rest
              </div>
              <div style={{ fontSize: 28, fontWeight: 900, fontVariantNumeric: 'tabular-nums' }}>
                {restRemaining === 0 ? 'Ready!' : formatSec(restRemaining)}
              </div>
            </div>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                playTone('tap');
                setRestRemaining((r) => r + 15);
              }}
            >
              +15s Rest
            </button>
          </div>
        </div>
      </div>

      <div className={`lesson-footer tone-${fb.tone}`}>
        <div className="lesson-footer-inner">
          <div style={{ flex: 1, minWidth: 220 }}>
            <div className="feedback-msg-title">{fb.bannerTitle}</div>
            <div className="feedback-msg-text">{fb.bannerSub}</div>
          </div>
          <button
            type="button"
            className={`btn ${fb.btnClass}`}
            onClick={() =>
              onComplete({
                correct: selectedRating !== 'failed',
                rating: selectedRating || 'right',
                detail: `${variant.name} (${step.sets} × ${targetLabel})`,
                difficultyDelta: fb.delta,
              })
            }
          >
            Continue →
          </button>
        </div>
      </div>
    </>
  );
};
