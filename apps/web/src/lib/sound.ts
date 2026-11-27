let audioCtx: AudioContext | null = null;
let soundEnabled = true;
let masterVolume = 0.8;

export function configureSound(enabled: boolean, volume = 0.8) {
  soundEnabled = enabled;
  masterVolume = Math.max(0.05, Math.min(1, volume));
}

export function playTone(type: 'tap' | 'pop' | 'good' | 'wrong' | 'warn' | 'complete') {
  if (!soundEnabled) return;
  try {
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return;
    if (!audioCtx) audioCtx = new AudioCtor();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;

    const note = (
      freq: number,
      start: number,
      dur: number,
      gainVal: number,
      wave: OscillatorType = 'triangle',
      slideToFreq?: number
    ) => {
      if (!audioCtx) return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2800, now + start);

      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now + start);
      if (slideToFreq) {
        osc.frequency.exponentialRampToValueAtTime(slideToFreq, now + start + dur);
      }

      const scaled = gainVal * masterVolume;
      gain.gain.setValueAtTime(0.0008, now + start);
      gain.gain.linearRampToValueAtTime(scaled, now + start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + start + dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + start);
      osc.stop(now + start + dur + 0.03);
    };

    if (type === 'tap') {
      note(620, 0, 0.045, 0.06, 'sine', 420);
    } else if (type === 'pop') {
      note(480, 0, 0.06, 0.07, 'triangle', 760);
    } else if (type === 'good') {
      // Warm harmonic marimba chime (C5 + E5 + G5)
      note(523.25, 0, 0.14, 0.10, 'triangle');
      note(659.25, 0.06, 0.16, 0.10, 'triangle');
      note(783.99, 0.12, 0.22, 0.09, 'sine');
    } else if (type === 'wrong') {
      // Gentle muted double low thud (friendly, never harsh)
      note(220, 0, 0.12, 0.09, 'triangle', 180);
      note(175, 0.11, 0.18, 0.09, 'triangle', 145);
    } else if (type === 'warn') {
      note(392, 0, 0.12, 0.08, 'sine');
      note(311.13, 0.11, 0.18, 0.08, 'sine');
    } else if (type === 'complete') {
      // Celebratory 5-note rising arpeggio + octave shimmer
      note(523.25, 0, 0.13, 0.10, 'triangle');
      note(659.25, 0.09, 0.13, 0.10, 'triangle');
      note(783.99, 0.18, 0.14, 0.10, 'triangle');
      note(1046.5, 0.27, 0.34, 0.12, 'triangle');
      note(1567.98, 0.31, 0.28, 0.06, 'sine');
    }
  } catch {
    // Ignore audio context restrictions
  }
}
