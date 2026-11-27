import React, { useState } from 'react';
import { CourseNode, OpenLearnCourse, Step } from '@openlearn/schema';
import { Mascot } from '../Mascot';
import { playTone } from '../../lib/sound';
import { getTheme } from '../../lib/themes';
import { StepOutcome } from './types';
import { WorkoutCheckinStep } from './WorkoutCheckinStep';
import {
  CodePredictStep,
  FillBlankStep,
  FlashcardConceptStep,
  MultipleChoiceStep,
  TypeAnswerStep,
} from './KnowledgeSteps';
import {
  ChecklistLabStepView,
  DialogueStepView,
  ListeningStepView,
  MatchPairsStepView,
  ReorderStepView,
  WordBankStepView,
} from './InteractiveSteps';

interface LessonPlayerProps {
  course: OpenLearnCourse;
  node: CourseNode;
  selectedVariant?: string;
  difficulty: number;
  todayNodesCount: number;
  streak: number;
  onFinishNode: (result: {
    xpEarned: number;
    difficultyDelta: number;
    feedbackItems: Array<{ title: string; detail: string; rating: 'easy' | 'right' | 'hard' | 'failed' }>;
  }) => void;
  onClose: () => void;
}

export const LessonPlayer: React.FC<LessonPlayerProps> = ({
  course,
  node,
  selectedVariant,
  difficulty,
  todayNodesCount,
  streak,
  onFinishNode,
  onClose,
}) => {
  const theme = getTheme(course.theme);
  const steps = node.steps;

  const [stepIdx, setStepIdx] = useState(0);
  const [sessionDiffDelta, setSessionDiffDelta] = useState(0);
  const [feedbackItems, setFeedbackItems] = useState<
    Array<{ title: string; detail: string; rating: 'easy' | 'right' | 'hard' | 'failed' }>
  >([]);
  const [correctCount, setCorrectCount] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);

  const currentStep: Step | undefined = steps[stepIdx];
  const progressPct = completed
    ? 100
    : steps.length === 0
      ? 100
      : Math.round(((stepIdx + 0.2) / steps.length) * 100);

  const handleStepComplete = (outcome: StepOutcome) => {
    const nextCorrect = outcome.correct ? correctCount + 1 : correctCount;
    setCorrectCount(nextCorrect);

    const nextDelta = sessionDiffDelta + (outcome.difficultyDelta ?? 0);
    setSessionDiffDelta(nextDelta);

    const nextFeedback = outcome.rating
      ? [
          ...feedbackItems,
          {
            title: outcome.detail || node.title,
            detail: node.title,
            rating: outcome.rating,
          },
        ]
      : feedbackItems;
    setFeedbackItems(nextFeedback);

    if (stepIdx + 1 >= steps.length) {
      playTone('complete');
      setCompleted(true);
      onFinishNode({
        xpEarned: node.xp,
        difficultyDelta: nextDelta,
        feedbackItems: nextFeedback,
      });
    } else {
      setStepIdx((i) => i + 1);
    }
  };

  const renderStep = (step: Step) => {
    const common = {
      course,
      selectedVariant,
      difficulty,
      sessionMultiplierOffset: sessionDiffDelta,
      onComplete: handleStepComplete,
    };

    switch (step.type) {
      case 'workout_checkin':
        return <WorkoutCheckinStep step={step} {...common} />;
      case 'flashcard_concept':
        return <FlashcardConceptStep step={step} {...common} />;
      case 'multiple_choice':
        return <MultipleChoiceStep step={step} {...common} />;
      case 'code_predict':
        return <CodePredictStep step={step} {...common} />;
      case 'type_answer':
        return <TypeAnswerStep step={step} {...common} />;
      case 'fill_blank':
        return <FillBlankStep step={step} {...common} />;
      case 'word_bank':
        return <WordBankStepView step={step} {...common} />;
      case 'match_pairs':
        return <MatchPairsStepView step={step} {...common} />;
      case 'reorder':
        return <ReorderStepView step={step} {...common} />;
      case 'listening':
        return <ListeningStepView step={step} {...common} />;
      case 'dialogue':
        return <DialogueStepView step={step} {...common} />;
      case 'checklist_lab':
        return <ChecklistLabStepView step={step} {...common} />;
    }
  };

  const newTodayCount = todayNodesCount + (completed ? 1 : 0);
  const accuracy = steps.length > 0 ? Math.round((correctCount / steps.length) * 100) : 100;

  return (
    <div
      className="overlay-full"
      style={
        {
          '--course-main': theme.main,
          '--course-dark': theme.dark,
          '--course-light': theme.light,
        } as React.CSSProperties
      }
    >
      <div className="lesson-header">
        <button
          type="button"
          className="close-x"
          onClick={() => {
            if (completed) onClose();
            else setConfirmExit(true);
          }}
          title="Exit Node"
        >
          ✕
        </button>

        <div className="lesson-progress-wrap">
          <div className="lesson-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>

        <div className="lesson-step-count">
          {completed ? 'DONE!' : `${stepIdx + 1} / ${steps.length}`}
        </div>
      </div>

      {completed ? (
        <>
          <div className="lesson-body" style={{ textAlign: 'center' }}>
            <Mascot id={course.mascot} mood="celebrate" theme={course.theme} size={116} />
            <h1 style={{ fontSize: 30, fontWeight: 900, margin: '12px 0 6px', color: 'var(--gold-dark)' }}>
              Node Complete!
            </h1>
            <p style={{ fontSize: 15.5, fontWeight: 800, color: 'var(--ink-muted)', margin: '0 auto', maxWidth: 460 }}>
              {node.title} • You completed {steps.length} interactive steps!
            </p>

            <div className="celebration-stats">
              <div className="cel-stat" style={{ borderColor: 'var(--gold)' }}>
                <div className="cel-stat-lbl">XP Earned</div>
                <div className="cel-stat-val" style={{ color: 'var(--gold-dark)' }}>+{node.xp} ⚡</div>
              </div>
              <div className="cel-stat" style={{ borderColor: 'var(--orange)' }}>
                <div className="cel-stat-lbl">Streak</div>
                <div className="cel-stat-val" style={{ color: 'var(--orange)' }}>{streak} 🔥</div>
              </div>
              <div className="cel-stat" style={{ borderColor: 'var(--green)' }}>
                <div className="cel-stat-lbl">Accuracy</div>
                <div className="cel-stat-val" style={{ color: 'var(--green-dark)' }}>{accuracy}% 🎯</div>
              </div>
            </div>

            {course.mechanics.dailyGuardrail?.enabled && (
              <div
                className="card"
                style={{
                  textAlign: 'left',
                  background:
                    newTodayCount > course.mechanics.dailyGuardrail.idealMax
                      ? 'var(--orange-light)'
                      : 'var(--green-light)',
                  borderColor:
                    newTodayCount > course.mechanics.dailyGuardrail.idealMax ? 'var(--orange)' : 'var(--green)',
                }}
              >
                <div style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.45 }}>
                  🛡️ <strong>Today&apos;s pace: {newTodayCount} / {course.mechanics.dailyGuardrail.idealMax} ideal</strong> —{' '}
                  {course.mechanics.dailyGuardrail.reason}
                </div>
              </div>
            )}
          </div>

          <div className="lesson-footer">
            <div className="lesson-footer-inner" style={{ justifyContent: 'center' }}>
              <button
                type="button"
                className="btn btn-green btn-block"
                style={{ maxWidth: 420 }}
                onClick={onClose}
              >
                Continue to Path →
              </button>
            </div>
          </div>
        </>
      ) : currentStep ? (
        renderStep(currentStep)
      ) : (
        <div className="lesson-body" style={{ textAlign: 'center' }}>
          <Mascot id={course.mascot} mood="chill" theme={course.theme} size={90} />
          <h2>This node is currently a draft (0 steps)</h2>
          <p className="modal-text">
            Use the LibreLearn MCP server to populate steps for &ldquo;{node.title}&rdquo;.
          </p>
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Back to Path
          </button>
        </div>
      )}

      {confirmExit && (
        <div className="modal-backdrop" onClick={() => setConfirmExit(false)}>
          <div className="modal-dialog" style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
            <Mascot id={course.mascot} mood="warn" theme="orange" size={78} />
            <h2 className="modal-title" style={{ marginTop: 8 }}>Wait — leave this node?</h2>
            <p className="modal-text">
              You&apos;re mid-session! Leaving now won&apos;t count this node toward today&apos;s streak.
            </p>
            <div className="modal-actions">
              <button type="button" className="btn btn-green btn-block" onClick={() => setConfirmExit(false)}>
                Keep Learning
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-block"
                style={{ color: 'var(--red)' }}
                onClick={onClose}
              >
                End Session
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
