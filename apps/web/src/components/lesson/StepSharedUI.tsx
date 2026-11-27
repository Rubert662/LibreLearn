import React from 'react';
import { AudioRef } from '@openlearn/schema';
import { speakText } from '../../lib/speech';
import { playTone } from '../../lib/sound';

export const AudioControls: React.FC<{ audio?: AudioRef }> = ({ audio }) => {
  if (!audio) return null;
  return (
    <div className="audio-controls">
      <button
        type="button"
        className="audio-btn"
        onClick={() => {
          playTone('tap');
          speakText(audio.text, audio.lang, { slow: false });
        }}
      >
        <span>🔊</span>
        <span>Listen</span>
      </button>
      <button
        type="button"
        className="btn btn-outline btn-sm"
        onClick={() => {
          playTone('tap');
          speakText(audio.text, audio.lang, { slow: true });
        }}
        title="Play slowly"
      >
        🐢 Slow
      </button>
    </div>
  );
};

export const CheckBannerFooter: React.FC<{
  checked: boolean;
  isCorrect: boolean;
  canSubmit: boolean;
  explanation?: string;
  onCheck: () => void;
  onContinue: () => void;
  continueLabel?: string;
}> = ({
  checked,
  isCorrect,
  canSubmit,
  explanation,
  onCheck,
  onContinue,
  continueLabel = 'Continue →',
}) => {
  if (!checked) {
    return (
      <div className="lesson-footer">
        <div className="lesson-footer-inner" style={{ justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="btn btn-green"
            style={{ minWidth: 200 }}
            disabled={!canSubmit}
            onClick={onCheck}
          >
            Check Answer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`lesson-footer ${isCorrect ? 'tone-green' : 'tone-red'}`}>
      <div className="lesson-footer-inner">
        <div style={{ flex: 1, minWidth: 220 }}>
          <div className="feedback-msg-title">
            {isCorrect ? '🎉 Nicely done!' : '💡 Not quite — keep going!'}
          </div>
          {explanation && <div className="feedback-msg-text">{explanation}</div>}
        </div>
        <button
          type="button"
          className={`btn ${isCorrect ? 'btn-green' : 'btn-red'}`}
          onClick={onContinue}
        >
          {continueLabel}
        </button>
      </div>
    </div>
  );
};
