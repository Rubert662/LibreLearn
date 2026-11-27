import React, { useEffect, useMemo, useState } from 'react';
import { Step } from '@openlearn/schema';
import { Mascot } from '../Mascot';
import { playTone } from '../../lib/sound';
import { speakText } from '../../lib/speech';
import { formatSec, normalizeAnswer, StepComponentProps } from './types';
import { AudioControls, CheckBannerFooter } from './StepSharedUI';
import { HoverGlossaryText } from './HoverGlossaryText';

type WordBankStep = Extract<Step, { type: 'word_bank' }>;
type MatchPairsStep = Extract<Step, { type: 'match_pairs' }>;
type ReorderStep = Extract<Step, { type: 'reorder' }>;
type ListeningStep = Extract<Step, { type: 'listening' }>;
type DialogueStep = Extract<Step, { type: 'dialogue' }>;
type ChecklistLabStep = Extract<Step, { type: 'checklist_lab' }>;

function deterministicShuffle<T>(arr: T[], seedStr: string): T[] {
  const copy = [...arr];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) seed = (seed * 31 + seedStr.charCodeAt(i)) | 0;
  for (let i = copy.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) | 0;
    const j = Math.abs(seed) % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const WordBankStepView: React.FC<StepComponentProps<WordBankStep>> = ({
  step,
  course,
  onComplete,
}) => {
  const pool = useMemo(() => {
    const all = [...step.correctTokens, ...step.distractors].map((text, idx) => ({
      uid: `${idx}-${text}`,
      text,
    }));
    return deterministicShuffle(all, step.id);
  }, [step.id, step.correctTokens, step.distractors]);

  const [pickedUids, setPickedUids] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    setPickedUids([]);
    setChecked(false);
  }, [step.id]);

  const pickedTokens = pickedUids.map((uid) => pool.find((p) => p.uid === uid)?.text || '');
  const assembled = pickedTokens.join(' ');
  const target = step.correctTokens.join(' ');
  const isCorrect =
    normalizeAnswer(assembled, { ignoreAccents: true }) ===
      normalizeAnswer(target, { ignoreAccents: true }) ||
    (step.acceptedAnswers || []).some(
      (a) =>
        normalizeAnswer(a, { ignoreAccents: true }) ===
        normalizeAnswer(assembled, { ignoreAccents: true })
    );

  return (
    <>
      <div className="lesson-body">
        <div className="coach-row">
          <div style={{ flexShrink: 0 }}>
            <Mascot
              id={course.mascot}
              mood={checked ? (isCorrect ? 'celebrate' : 'warn') : 'coach'}
              theme={course.theme}
              size={64}
            />
          </div>
          <div className="speech-bubble">{step.prompt}</div>
        </div>

        <AudioControls audio={step.audio} />

        <div style={{ fontSize: 20, fontWeight: 900, marginBottom: 14 }}>
          <HoverGlossaryText text={step.sourceText} glossary={step.glossary} />
        </div>

        <div className="word-answer-tray">
          {pickedUids.length === 0 ? (
            <span style={{ color: 'var(--ink-light)', fontWeight: 800, fontSize: 14 }}>
              Tap word tiles below to build your answer...
            </span>
          ) : (
            pickedUids.map((uid) => {
              const item = pool.find((p) => p.uid === uid);
              if (!item) return null;
              return (
                <button
                  key={uid}
                  type="button"
                  className="word-tile"
                  disabled={checked}
                  onClick={() => {
                    playTone('tap');
                    setPickedUids((prev) => prev.filter((id) => id !== uid));
                  }}
                >
                  {item.text}
                </button>
              );
            })
          )}
        </div>

        <div className="word-bank-pool">
          {pool.map((item) => {
            const used = pickedUids.includes(item.uid);
            return (
              <button
                key={item.uid}
                type="button"
                className={`word-tile ${used ? 'used' : ''}`}
                disabled={checked || used}
                onClick={() => {
                  playTone('pop');
                  setPickedUids((prev) => [...prev, item.uid]);
                }}
              >
                {item.text}
              </button>
            );
          })}
        </div>
      </div>

      <CheckBannerFooter
        checked={checked}
        isCorrect={isCorrect}
        canSubmit={pickedUids.length > 0}
        explanation={isCorrect ? step.explanation : `Answer: "${target}". ${step.explanation}`}
        onCheck={() => {
          setChecked(true);
          playTone(isCorrect ? 'good' : 'wrong');
        }}
        onContinue={() => onComplete({ correct: isCorrect })}
      />
    </>
  );
};

export const MatchPairsStepView: React.FC<StepComponentProps<MatchPairsStep>> = ({
  step,
  course,
  onComplete,
}) => {
  const leftItems = useMemo(
    () => deterministicShuffle(step.pairs.map((p) => ({ id: p.id, label: p.left })), `${step.id}-L`),
    [step.id, step.pairs]
  );
  const rightItems = useMemo(
    () => deterministicShuffle(step.pairs.map((p) => ({ id: p.id, label: p.right })), `${step.id}-R`),
    [step.id, step.pairs]
  );

  const [selLeft, setSelLeft] = useState<string | null>(null);
  const [selRight, setSelRight] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [errorPair, setErrorPair] = useState<{ l: string; r: string } | null>(null);
  const [mistakes, setMistakes] = useState(0);

  useEffect(() => {
    setSelLeft(null);
    setSelRight(null);
    setMatchedIds([]);
    setErrorPair(null);
    setMistakes(0);
  }, [step.id]);

  const tryMatch = (l: string | null, r: string | null) => {
    if (!l || !r) return;
    if (l === r) {
      playTone('good');
      setMatchedIds((prev) => [...prev, l]);
      setSelLeft(null);
      setSelRight(null);
    } else {
      playTone('wrong');
      setMistakes((m) => m + 1);
      setErrorPair({ l, r });
      setTimeout(() => {
        setErrorPair(null);
        setSelLeft(null);
        setSelRight(null);
      }, 450);
    }
  };

  const allDone = matchedIds.length === step.pairs.length;

  return (
    <>
      <div className="lesson-body">
        <div className="coach-row">
          <div style={{ flexShrink: 0 }}>
            <Mascot id={course.mascot} mood={allDone ? 'celebrate' : 'happy'} theme={course.theme} size={64} />
          </div>
          <div className="speech-bubble">{step.prompt}</div>
        </div>

        <div className="match-grid">
          <div className="match-col">
            {leftItems.map((item) => {
              const isMatched = matchedIds.includes(item.id);
              const isSel = selLeft === item.id;
              const isErr = errorPair?.l === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`match-tile ${isMatched ? 'matched' : isErr ? 'shake' : isSel ? 'selected' : ''}`}
                  disabled={isMatched}
                  onClick={() => {
                    playTone('tap');
                    setSelLeft(item.id);
                    tryMatch(item.id, selRight);
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
          <div className="match-col">
            {rightItems.map((item) => {
              const isMatched = matchedIds.includes(item.id);
              const isSel = selRight === item.id;
              const isErr = errorPair?.r === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`match-tile ${isMatched ? 'matched' : isErr ? 'shake' : isSel ? 'selected' : ''}`}
                  disabled={isMatched}
                  onClick={() => {
                    playTone('tap');
                    setSelRight(item.id);
                    tryMatch(selLeft, item.id);
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className={`lesson-footer ${allDone ? 'tone-green' : ''}`}>
        <div className="lesson-footer-inner">
          <div style={{ flex: 1 }}>
            {allDone ? (
              <>
                <div className="feedback-msg-title">All pairs matched!</div>
                <div className="feedback-msg-text">{step.explanation || `Clean matching (${mistakes} miss${mistakes === 1 ? '' : 'es'}).`}</div>
              </>
            ) : (
              <div style={{ fontWeight: 800, color: 'var(--ink-muted)' }}>
                {matchedIds.length} / {step.pairs.length} pairs matched
              </div>
            )}
          </div>
          <button
            type="button"
            className="btn btn-green"
            disabled={!allDone}
            onClick={() => onComplete({ correct: mistakes < 3 })}
          >
            Continue →
          </button>
        </div>
      </div>
    </>
  );
};

export const ReorderStepView: React.FC<StepComponentProps<ReorderStep>> = ({
  step,
  course,
  onComplete,
}) => {
  const [order, setOrder] = useState(() => step.items.map((i) => i.id));
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    setOrder(step.items.map((i) => i.id));
    setChecked(false);
  }, [step.id, step.items]);

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= order.length) return;
    playTone('tap');
    const next = [...order];
    [next[idx], next[target]] = [next[target], next[idx]];
    setOrder(next);
  };

  const isCorrect = order.every((id, idx) => id === step.correctOrder[idx]);

  return (
    <>
      <div className="lesson-body">
        <div className="coach-row">
          <div style={{ flexShrink: 0 }}>
            <Mascot id={course.mascot} mood={checked ? (isCorrect ? 'celebrate' : 'warn') : 'coach'} theme={course.theme} size={64} />
          </div>
          <div className="speech-bubble">{step.prompt}</div>
        </div>

        <div className="choice-list">
          {order.map((id, idx) => {
            const item = step.items.find((x) => x.id === id);
            if (!item) return null;
            const slotMatch = checked && step.correctOrder[idx] === id;
            return (
              <div
                key={id}
                className={`choice-card ${checked ? (slotMatch ? 'correct' : 'wrong') : ''}`}
                style={{ cursor: 'default' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span className="choice-key">{idx + 1}</span>
                  <div>
                    <div>{item.label}</div>
                    {item.detail && (
                      <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink-muted)' }}>{item.detail}</div>
                    )}
                  </div>
                </div>
                {!checked && (
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      disabled={idx === 0}
                      onClick={() => move(idx, -1)}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      disabled={idx === order.length - 1}
                      onClick={() => move(idx, 1)}
                    >
                      ↓
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <CheckBannerFooter
        checked={checked}
        isCorrect={isCorrect}
        canSubmit={true}
        explanation={step.explanation}
        onCheck={() => {
          setChecked(true);
          playTone(isCorrect ? 'good' : 'wrong');
        }}
        onContinue={() => onComplete({ correct: isCorrect })}
      />
    </>
  );
};

export const ListeningStepView: React.FC<StepComponentProps<ListeningStep>> = ({
  step,
  course,
  onComplete,
}) => {
  const [selected, setSelected] = useState<string | null>(null);
  const [typed, setTyped] = useState('');
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    setSelected(null);
    setTyped('');
    setChecked(false);
  }, [step.id]);

  const isCorrect =
    step.mode === 'choice'
      ? selected === step.correctOptionId
      : (step.acceptedAnswers || []).some(
          (a) => normalizeAnswer(a, { ignoreAccents: true }) === normalizeAnswer(typed, { ignoreAccents: true })
        );

  return (
    <>
      <div className="lesson-body">
        <div className="coach-row">
          <div style={{ flexShrink: 0 }}>
            <Mascot id={course.mascot} mood={checked ? (isCorrect ? 'celebrate' : 'warn') : 'coach'} theme={course.theme} size={64} />
          </div>
          <div className="speech-bubble">{step.prompt}</div>
        </div>

        <div className="card" style={{ background: 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 18, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 900, textTransform: 'uppercase', color: 'var(--ink-muted)' }}>
              Audio Challenge
            </div>
            <div style={{ fontSize: 14.5, fontWeight: 800, color: 'var(--ink)' }}>
              {checked ? `Transcript: "${step.transcript}"` : 'Tap Listen to hear the spoken phrase'}
            </div>
          </div>
          <AudioControls audio={step.audio} />
        </div>

        {step.mode === 'choice' && step.options ? (
          <div className="choice-list">
            {step.options.map((opt, idx) => {
              let cls = 'choice-card';
              if (checked) {
                if (opt.id === step.correctOptionId) cls += ' correct';
                else if (opt.id === selected) cls += ' wrong';
              } else if (opt.id === selected) {
                cls += ' selected';
              }
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={cls}
                  disabled={checked}
                  onClick={() => {
                    playTone('tap');
                    setSelected(opt.id);
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span className="choice-key">{idx + 1}</span>
                    <span>{opt.label}</span>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <input
            type="text"
            className="search-input"
            style={{ paddingLeft: 18, paddingRight: 18 }}
            placeholder="Type what you heard..."
            value={typed}
            disabled={checked}
            onChange={(e) => setTyped(e.target.value)}
          />
        )}
      </div>

      <CheckBannerFooter
        checked={checked}
        isCorrect={isCorrect}
        canSubmit={step.mode === 'choice' ? Boolean(selected) : typed.trim().length > 0}
        explanation={step.explanation}
        onCheck={() => {
          setChecked(true);
          playTone(isCorrect ? 'good' : 'wrong');
        }}
        onContinue={() => onComplete({ correct: isCorrect })}
      />
    </>
  );
};

export const DialogueStepView: React.FC<StepComponentProps<DialogueStep>> = ({
  step,
  course,
  onComplete,
}) => {
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [showTranslations, setShowTranslations] = useState(false);

  useEffect(() => {
    setSelected(null);
    setChecked(false);
    setShowTranslations(false);
  }, [step.id]);

  const isCorrect = selected === step.question.correctOptionId;

  return (
    <>
      <div className="lesson-body">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 12 }}>
          <div>
            <span className="badge badge-navy">📖 Mini-Story</span>
            <h2 style={{ margin: '4px 0 0', fontSize: 22, fontWeight: 900 }}>{step.title}</h2>
            {step.setting && (
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-muted)' }}>{step.setting}</div>
            )}
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setShowTranslations((s) => !s)}
          >
            {showTranslations ? 'Hide English' : 'Show English'}
          </button>
        </div>

        <div className="dialogue-stream">
          {step.messages.map((m, idx) => (
            <div key={idx} className={`chat-row ${m.side}`}>
              <div className="chat-speaker">{m.speaker}</div>
              <div
                className="chat-bubble"
                onClick={() => {
                  if (m.audio) speakText(m.audio.text, m.audio.lang);
                }}
                title={m.audio ? 'Click to hear line' : undefined}
              >
                <div style={{ fontWeight: 900, fontSize: 15.5 }}>
                  {m.audio ? '🔊 ' : ''}
                  <HoverGlossaryText text={m.text} glossary={step.glossary} />
                </div>
                {showTranslations && m.translation && (
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-muted)', marginTop: 4 }}>
                    {m.translation}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="card" style={{ background: 'var(--surface)' }}>
          <div style={{ fontWeight: 900, fontSize: 16, marginBottom: 10 }}>{step.question.prompt}</div>
          <div className="choice-list">
            {step.question.options.map((opt, idx) => {
              let cls = 'choice-card';
              if (checked) {
                if (opt.id === step.question.correctOptionId) cls += ' correct';
                else if (opt.id === selected) cls += ' wrong';
              } else if (opt.id === selected) {
                cls += ' selected';
              }
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={cls}
                  disabled={checked}
                  onClick={() => {
                    playTone('tap');
                    setSelected(opt.id);
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="choice-key">{idx + 1}</span>
                    <span>{opt.label}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <CheckBannerFooter
        checked={checked}
        isCorrect={isCorrect}
        canSubmit={Boolean(selected)}
        explanation={step.question.explanation}
        onCheck={() => {
          setChecked(true);
          playTone(isCorrect ? 'good' : 'wrong');
        }}
        onContinue={() => onComplete({ correct: isCorrect })}
      />
    </>
  );
};

export const ChecklistLabStepView: React.FC<StepComponentProps<ChecklistLabStep>> = ({
  step,
  course,
  onComplete,
}) => {
  const [doneIds, setDoneIds] = useState<string[]>([]);
  const [remaining, setRemaining] = useState(step.durationSec || 0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    setDoneIds([]);
    setRemaining(step.durationSec || 0);
    setRunning(false);
  }, [step.id, step.durationSec]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          playTone('good');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const toggle = (id: string) => {
    playTone('pop');
    setDoneIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const allChecked = doneIds.length === step.items.length;

  return (
    <>
      <div className="lesson-body">
        <div className="coach-row">
          <div style={{ flexShrink: 0 }}>
            <Mascot id={course.mascot} mood={allChecked ? 'celebrate' : 'happy'} theme={course.theme} size={64} />
          </div>
          <div className="speech-bubble">{step.intro}</div>
        </div>

        <div className="exercise-stage">
          <div className="ex-top-meta">
            <span className="badge badge-orange">🧪 Hands-On Lab</span>
            <span className="badge badge-gray">
              {doneIds.length} / {step.items.length} done
            </span>
          </div>
          <h2 className="ex-name" style={{ marginBottom: 14 }}>{step.title}</h2>

          <div className="choice-list">
            {step.items.map((item) => {
              const checked = doneIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`choice-card ${checked ? 'correct' : ''}`}
                  onClick={() => toggle(item.id)}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                    <span className="choice-key">{checked ? '✓' : ' '}</span>
                    <div>
                      <div style={{ textDecoration: checked ? 'line-through' : 'none' }}>{item.text}</div>
                      {item.detail && (
                        <div style={{ fontSize: 12.5, fontWeight: 700, opacity: 0.78 }}>{item.detail}</div>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {step.durationSec && (
            <div className="timer-box">
              <div>
                <div style={{ fontSize: 12, fontWeight: 900, color: 'var(--navy)', textTransform: 'uppercase' }}>
                  Lab Timer
                </div>
                <div className="timer-digits">{formatSec(remaining)}</div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-navy btn-sm"
                  onClick={() => {
                    playTone('tap');
                    setRunning((r) => !r);
                  }}
                >
                  {running ? 'Pause' : remaining === 0 ? 'Done!' : 'Start'}
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setRunning(false);
                    setRemaining(step.durationSec || 0);
                  }}
                >
                  Reset
                </button>
              </div>
            </div>
          )}

          {step.tip && (
            <div style={{ marginTop: 14, background: 'var(--surface)', borderRadius: 12, padding: '10px 14px', fontSize: 13.5, fontWeight: 800, color: 'var(--ink-muted)' }}>
              💡 Tip: {step.tip}
            </div>
          )}
        </div>
      </div>

      <div className="lesson-footer">
        <div className="lesson-footer-inner" style={{ justifyContent: 'space-between' }}>
          <span style={{ fontWeight: 800, color: 'var(--ink-muted)', fontSize: 14 }}>
            Check off steps as you complete them
          </span>
          <button
            type="button"
            className="btn btn-green"
            disabled={!allChecked}
            onClick={() => {
              playTone('good');
              onComplete({ correct: true });
            }}
          >
            Lab Complete →
          </button>
        </div>
      </div>
    </>
  );
};
