import React, { useEffect, useState } from 'react';
import { Step } from '@openlearn/schema';
import { Mascot } from '../Mascot';
import { playTone } from '../../lib/sound';
import { getTheme } from '../../lib/themes';
import { normalizeAnswer, StepComponentProps } from './types';
import { AudioControls, CheckBannerFooter } from './StepSharedUI';
import { HoverGlossaryText } from './HoverGlossaryText';

type FlashcardStep = Extract<Step, { type: 'flashcard_concept' }>;
type MultipleChoiceStep = Extract<Step, { type: 'multiple_choice' }>;
type CodePredictStep = Extract<Step, { type: 'code_predict' }>;
type TypeAnswerStep = Extract<Step, { type: 'type_answer' }>;
type FillBlankStep = Extract<Step, { type: 'fill_blank' }>;

export const FlashcardConceptStep: React.FC<StepComponentProps<FlashcardStep>> = ({
  step,
  course,
  onComplete,
}) => {
  const theme = getTheme(course.theme);
  return (
    <>
      <div className="lesson-body">
        <div className="coach-row">
          <div style={{ flexShrink: 0 }}>
            <Mascot id={course.mascot} mood="happy" theme={course.theme} size={64} />
          </div>
          <div className="speech-bubble">
            {step.mascotSpeech || 'Learn the core pattern first — then practice!'}
          </div>
        </div>

        <div className="exercise-stage">
          {step.badge && (
            <span className="badge" style={{ background: theme.light, color: theme.dark, marginBottom: 10 }}>
              {step.badge}
            </span>
          )}
          <h2 className="step-heading">
            <HoverGlossaryText text={step.title} glossary={step.glossary} />
          </h2>
          <p style={{ fontSize: 15.5, fontWeight: 700, color: 'var(--ink-muted)', lineHeight: 1.5, margin: '0 0 14px' }}>
            <HoverGlossaryText text={step.body} glossary={step.glossary} />
          </p>

          <AudioControls audio={step.audio} />

          {step.highlight && (
            <div
              style={{
                background: theme.light,
                border: `2px solid ${theme.main}`,
                borderRadius: 15,
                padding: '13px 15px',
                fontSize: 17,
                fontWeight: 900,
                color: theme.dark,
                marginBottom: 14,
              }}
            >
              <HoverGlossaryText text={step.highlight} glossary={step.glossary} />
            </div>
          )}

          {step.bullets && step.bullets.length > 0 && (
            <ul className="cues-list" style={{ marginBottom: step.tip ? 14 : 0 }}>
              {step.bullets.map((b, i) => (
                <li key={i}>
                  <span className="cue-num" style={{ background: theme.light, color: theme.dark }}>
                    {i + 1}
                  </span>
                  <span>
                    <HoverGlossaryText text={b} glossary={step.glossary} />
                  </span>
                </li>
              ))}
            </ul>
          )}

          {step.tip && (
            <div style={{ background: 'var(--surface)', borderRadius: 12, padding: '10px 14px', fontSize: 13.5, fontWeight: 800, color: 'var(--ink-muted)' }}>
              💡 Tip: {step.tip}
            </div>
          )}
        </div>
      </div>

      <div className="lesson-footer">
        <div className="lesson-footer-inner" style={{ justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="btn btn-primary"
            style={{ minWidth: 200 }}
            onClick={() => {
              playTone('good');
              onComplete({ correct: true });
            }}
          >
            Got It! Continue →
          </button>
        </div>
      </div>
    </>
  );
};

export const MultipleChoiceStep: React.FC<StepComponentProps<MultipleChoiceStep>> = ({
  step,
  course,
  onComplete,
}) => {
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    setSelected(null);
    setChecked(false);
  }, [step.id]);

  const isCorrect = selected === step.correctOptionId;

  return (
    <>
      <div className="lesson-body">
        <div className="coach-row">
          <div style={{ flexShrink: 0 }}>
            <Mascot
              id={course.mascot}
              mood={checked ? (isCorrect ? 'celebrate' : 'warn') : step.mascotMood || 'coach'}
              theme={course.theme}
              size={64}
            />
          </div>
          <div className="speech-bubble">
            <HoverGlossaryText text={step.prompt} glossary={step.glossary} />
          </div>
        </div>

        <AudioControls audio={step.audio} />
        {step.subprompt && (
          <p style={{ margin: '0 0 12px', fontWeight: 700, color: 'var(--ink-muted)' }}>{step.subprompt}</p>
        )}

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
                  <div>
                    <div>
                      {opt.icon ? `${opt.icon} ` : ''}
                      <HoverGlossaryText text={opt.label} glossary={step.glossary} />
                    </div>
                    {opt.sublabel && (
                      <div style={{ fontSize: 12.5, fontWeight: 700, opacity: 0.78 }}>{opt.sublabel}</div>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <CheckBannerFooter
        checked={checked}
        isCorrect={isCorrect}
        canSubmit={Boolean(selected)}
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

export const CodePredictStep: React.FC<StepComponentProps<CodePredictStep>> = ({
  step,
  course,
  onComplete,
}) => {
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    setSelected(null);
    setChecked(false);
  }, [step.id]);

  const isCorrect = selected === step.correctOptionId;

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

        <pre className="code-box">
          <code>{step.code}</code>
        </pre>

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
                  <code style={{ fontSize: 15 }}>{opt.label}</code>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <CheckBannerFooter
        checked={checked}
        isCorrect={isCorrect}
        canSubmit={Boolean(selected)}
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

export const TypeAnswerStep: React.FC<StepComponentProps<TypeAnswerStep>> = ({
  step,
  course,
  onComplete,
}) => {
  const [value, setValue] = useState('');
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    setValue('');
    setChecked(false);
  }, [step.id]);

  const normUser = normalizeAnswer(value, {
    caseSensitive: step.caseSensitive,
    ignoreAccents: step.ignoreAccents ?? true,
  });
  const isCorrect = step.acceptedAnswers.some(
    (ans) =>
      normalizeAnswer(ans, {
        caseSensitive: step.caseSensitive,
        ignoreAccents: step.ignoreAccents ?? true,
      }) === normUser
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
          <div className="speech-bubble">
            <HoverGlossaryText text={step.prompt} glossary={step.glossary} />
          </div>
        </div>

        <AudioControls audio={step.audio} />

        {step.sourceText && (
          <div className="card" style={{ background: 'var(--surface)', fontSize: 20, fontWeight: 900, marginBottom: 14 }}>
            <HoverGlossaryText text={step.sourceText} glossary={step.glossary} />
          </div>
        )}

        <input
          type="text"
          className="search-input"
          style={{ paddingLeft: 18, paddingRight: 18 }}
          placeholder={step.placeholder || 'Type your answer...'}
          value={value}
          disabled={checked}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && value.trim() && !checked) {
              setChecked(true);
              playTone(isCorrect ? 'good' : 'wrong');
            }
          }}
        />

        {step.hint && !checked && (
          <div style={{ marginTop: 10, fontSize: 13.5, fontWeight: 800, color: 'var(--ink-muted)' }}>
            💡 Hint: {step.hint}
          </div>
        )}
      </div>

      <CheckBannerFooter
        checked={checked}
        isCorrect={isCorrect}
        canSubmit={value.trim().length > 0}
        explanation={
          isCorrect
            ? step.explanation
            : `Accepted: "${step.acceptedAnswers[0]}". ${step.explanation}`
        }
        onCheck={() => {
          setChecked(true);
          playTone(isCorrect ? 'good' : 'wrong');
        }}
        onContinue={() => onComplete({ correct: isCorrect })}
      />
    </>
  );
};

export const FillBlankStep: React.FC<StepComponentProps<FillBlankStep>> = ({
  step,
  course,
  onComplete,
}) => {
  const [answer, setAnswer] = useState('');
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    setAnswer('');
    setChecked(false);
  }, [step.id]);

  const parts = step.template.split('___');
  const normUser = normalizeAnswer(answer, { ignoreAccents: true });
  const isCorrect = step.acceptedAnswers.some(
    (a) => normalizeAnswer(a, { ignoreAccents: true }) === normUser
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
          <div className="speech-bubble">
            <HoverGlossaryText text={step.prompt} glossary={step.glossary} />
          </div>
        </div>

        <div className={`blank-template ${step.codeStyle ? 'code-font' : ''}`}>
          {parts.map((part, i) => (
            <React.Fragment key={i}>
              <span>
                {step.codeStyle ? part : <HoverGlossaryText text={part} glossary={step.glossary} />}
              </span>
              {i < parts.length - 1 && <span className="blank-slot">{answer || '___'}</span>}
            </React.Fragment>
          ))}
        </div>

        {step.choices && step.choices.length > 0 ? (
          <div className="word-bank-pool">
            {step.choices.map((ch) => (
              <button
                key={ch}
                type="button"
                className="word-tile"
                style={
                  answer === ch
                    ? { background: 'var(--navy-light)', borderColor: 'var(--navy)', color: 'var(--navy)' }
                    : undefined
                }
                disabled={checked}
                onClick={() => {
                  playTone('pop');
                  setAnswer(ch);
                }}
              >
                {ch}
              </button>
            ))}
          </div>
        ) : (
          <input
            type="text"
            className="search-input"
            style={{ paddingLeft: 18, paddingRight: 18 }}
            placeholder="Fill in the blank..."
            value={answer}
            disabled={checked}
            onChange={(e) => setAnswer(e.target.value)}
          />
        )}
      </div>

      <CheckBannerFooter
        checked={checked}
        isCorrect={isCorrect}
        canSubmit={answer.trim().length > 0}
        explanation={
          isCorrect
            ? step.explanation
            : `Expected: "${step.acceptedAnswers[0]}". ${step.explanation}`
        }
        onCheck={() => {
          setChecked(true);
          playTone(isCorrect ? 'good' : 'wrong');
        }}
        onContinue={() => onComplete({ correct: isCorrect })}
      />
    </>
  );
};
