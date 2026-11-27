import React from 'react';
import { MascotId, ThemeColor } from '@openlearn/schema';
import { getTheme } from '../lib/themes';

export type MascotMood = 'happy' | 'celebrate' | 'coach' | 'warn' | 'chill';

interface MascotProps {
  id: MascotId;
  mood?: MascotMood;
  theme?: ThemeColor;
  size?: number;
}

function Face({
  cx = 60,
  cy = 66,
  spread = 13,
  mood = 'happy',
  ink = '#262626',
  blush = true,
  glowing = false,
}: {
  cx?: number;
  cy?: number;
  spread?: number;
  mood?: MascotMood;
  ink?: string;
  blush?: boolean;
  glowing?: boolean;
}) {
  const lx = cx - spread;
  const rx = cx + spread;
  const my = cy + 11;
  const eyeColor = glowing ? '#5ce1e6' : ink;
  const glint = '#ffffff';

  return (
    <>
      {blush && (
        <>
          <ellipse cx={lx - 7} cy={cy + 6} rx="5" ry="3.2" fill="#ff7675" opacity={glowing ? 0.35 : 0.45} />
          <ellipse cx={rx + 7} cy={cy + 6} rx="5" ry="3.2" fill="#ff7675" opacity={glowing ? 0.35 : 0.45} />
        </>
      )}

      {mood === 'celebrate' ? (
        <>
          <path d={`M${lx - 5.5} ${cy + 1} Q${lx} ${cy - 7} ${lx + 5.5} ${cy + 1}`} fill="none" stroke={eyeColor} strokeWidth="3.8" strokeLinecap="round" />
          <path d={`M${rx - 5.5} ${cy + 1} Q${rx} ${cy - 7} ${rx + 5.5} ${cy + 1}`} fill="none" stroke={eyeColor} strokeWidth="3.8" strokeLinecap="round" />
          <path d={`M${cx - 9} ${my - 2} Q${cx} ${my + 12} ${cx + 9} ${my - 2} Z`} fill={eyeColor} />
          <path d={`M${cx - 4.5} ${my + 4.5} Q${cx} ${my + 8.5} ${cx + 4.5} ${my + 4.5}`} fill="#ff6b81" />
          <path d="M16 30 L19 22 L22 30 L30 33 L22 36 L19 44 L16 36 L8 33 Z" fill="#ffc800" />
          <circle cx="104" cy="28" r="4.5" fill="#1cb0f6" />
          <circle cx="107" cy="46" r="3" fill="#ff9600" />
          <circle cx="14" cy="54" r="3" fill="#ff4b6e" />
        </>
      ) : mood === 'warn' ? (
        <>
          <circle cx={lx} cy={cy} r="6.2" fill="#ffffff" />
          <circle cx={lx} cy={cy} r="3.4" fill={ink} />
          <circle cx={rx} cy={cy} r="6.2" fill="#ffffff" />
          <circle cx={rx} cy={cy} r="3.4" fill={ink} />
          <path d={`M${lx - 5} ${cy - 10} L${lx + 4} ${cy - 8}`} stroke={eyeColor} strokeWidth="3" strokeLinecap="round" />
          <path d={`M${rx + 5} ${cy - 10} L${rx - 4} ${cy - 8}`} stroke={eyeColor} strokeWidth="3" strokeLinecap="round" />
          <ellipse cx={cx} cy={my + 2} rx="4.5" ry="5.5" fill={eyeColor} />
          <circle cx="98" cy="28" r="11" fill="#ff4b4b" />
          <circle cx="98" cy="28" r="11" fill="none" stroke="#fff" strokeWidth="2.5" />
          <text x="98" y="33" textAnchor="middle" fill="#fff" fontFamily="Nunito, sans-serif" fontSize="14" fontWeight="900">!</text>
        </>
      ) : mood === 'chill' ? (
        <>
          <path d={`M${lx - 5.5} ${cy} Q${lx} ${cy + 5.5} ${lx + 5.5} ${cy}`} fill="none" stroke={eyeColor} strokeWidth="3.5" strokeLinecap="round" />
          <path d={`M${rx - 5.5} ${cy} Q${rx} ${cy + 5.5} ${rx + 5.5} ${cy}`} fill="none" stroke={eyeColor} strokeWidth="3.5" strokeLinecap="round" />
          <path d={`M${cx - 5.5} ${my} Q${cx} ${my + 4.5} ${cx + 5.5} ${my}`} fill="none" stroke={eyeColor} strokeWidth="3.3" strokeLinecap="round" />
          <text x="91" y="30" fill="#a55eea" fontFamily="Nunito, sans-serif" fontSize="14" fontWeight="900">z</text>
          <text x="100" y="21" fill="#1cb0f6" fontFamily="Nunito, sans-serif" fontSize="11" fontWeight="900">z</text>
        </>
      ) : (
        <>
          <circle cx={lx} cy={cy} r="5.6" fill={eyeColor} />
          <circle cx={lx - 1.8} cy={cy - 1.8} r="2.1" fill={glint} />
          <circle cx={lx + 1.8} cy={cy + 1.8} r="0.95" fill={glint} opacity="0.85" />
          <circle cx={rx} cy={cy} r="5.6" fill={eyeColor} />
          <circle cx={rx - 1.8} cy={cy - 1.8} r="2.1" fill={glint} />
          <circle cx={rx + 1.8} cy={cy + 1.8} r="0.95" fill={glint} opacity="0.85" />
          {mood === 'coach' ? (
            <>
              <path d={`M${lx - 6} ${cy - 9} L${lx + 5} ${cy - 6.5}`} stroke={eyeColor} strokeWidth="3.2" strokeLinecap="round" />
              <path d={`M${rx + 6} ${cy - 9} L${rx - 5} ${cy - 6.5}`} stroke={eyeColor} strokeWidth="3.2" strokeLinecap="round" />
              <path d={`M${cx - 6.5} ${my + 1} Q${cx + 1} ${my + 4.5} ${cx + 7.5} ${my - 1.5}`} fill="none" stroke={eyeColor} strokeWidth="3.5" strokeLinecap="round" />
            </>
          ) : (
            <path d={`M${cx - 7.5} ${my - 1} Q${cx} ${my + 7.5} ${cx + 7.5} ${my - 1}`} fill="none" stroke={eyeColor} strokeWidth="3.6" strokeLinecap="round" />
          )}
        </>
      )}
    </>
  );
}

export const Mascot: React.FC<MascotProps> = ({
  id,
  mood = 'happy',
  theme = 'green',
  size = 76,
}) => {
  const p = getTheme(theme);

  if (id === 'reppy') {
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <ellipse cx="60" cy="110" rx="31" ry="5.5" fill="#000" opacity="0.10" />
        <rect x="38" y="96" width="16" height="12" rx="6" fill="#2b2b2b" />
        <rect x="38" y="102" width="16" height="6" rx="3" fill="#ffffff" />
        <rect x="66" y="96" width="16" height="12" rx="6" fill="#2b2b2b" />
        <rect x="66" y="102" width="16" height="6" rx="3" fill="#ffffff" />
        {mood === 'celebrate' ? (
          <>
            <path d="M26 66 Q12 52 17 38" stroke={p.dark} strokeWidth="10" strokeLinecap="round" />
            <path d="M26 65 Q13 52 17 39" stroke={p.main} strokeWidth="5.5" strokeLinecap="round" />
            <circle cx="17" cy="37" r="5.5" fill={p.main} stroke={p.dark} strokeWidth="2" />
            <path d="M94 66 Q108 52 103 38" stroke={p.dark} strokeWidth="10" strokeLinecap="round" />
            <path d="M94 65 Q107 52 103 39" stroke={p.main} strokeWidth="5.5" strokeLinecap="round" />
            <circle cx="103" cy="37" r="5.5" fill={p.main} stroke={p.dark} strokeWidth="2" />
          </>
        ) : (
          <>
            <path d="M26 70 Q13 68 15 55" stroke={p.dark} strokeWidth="10" strokeLinecap="round" />
            <path d="M26 69 Q14 67 15.5 55.5" stroke={p.main} strokeWidth="5.5" strokeLinecap="round" />
            <circle cx="16" cy="54" r="5.2" fill={p.main} stroke={p.dark} strokeWidth="2" />
            <path d="M94 70 Q107 68 105 55" stroke={p.dark} strokeWidth="10" strokeLinecap="round" />
            <path d="M94 69 Q106 67 104.5 55.5" stroke={p.main} strokeWidth="5.5" strokeLinecap="round" />
            <circle cx="104" cy="54" r="5.2" fill={p.main} stroke={p.dark} strokeWidth="2" />
          </>
        )}
        <path d="M38 44 C38 14, 82 14, 82 44" stroke={p.dark} strokeWidth="13" strokeLinecap="round" />
        <path d="M40 42 C40 18, 80 18, 80 42" stroke={p.main} strokeWidth="6.5" strokeLinecap="round" />
        <path d="M47 22 Q60 17 72 22" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" opacity="0.45" />
        <path d="M25 65 C25 43, 38 35, 60 35 C82 35, 95 43, 95 65 C95 88, 84 100, 60 100 C36 100, 25 88, 25 65 Z" fill={p.dark} />
        <path d="M25 62 C25 42, 38 35, 60 35 C82 35, 95 42, 95 62 C95 83, 84 94, 60 94 C36 94, 25 83, 25 62 Z" fill={p.main} />
        <path d="M40 94 Q60 98 80 94" stroke="#000" strokeWidth="2.5" strokeLinecap="round" opacity="0.14" />
        <path d="M28 52 Q60 44 92 52 L93 60 Q60 52 27 60 Z" fill="#ffffff" />
        <path d="M28 55.5 Q60 47.5 92 55.5" stroke={p.accent} strokeWidth="3" fill="none" />
        <ellipse cx="40" cy="43" rx="8" ry="3.5" transform="rotate(-18 40 43)" fill="#ffffff" opacity="0.38" />
        <Face cx={60} cy={69} spread={13.5} mood={mood} />
      </svg>
    );
  }

  if (id === 'byte') {
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <ellipse cx="60" cy="110" rx="30" ry="5.5" fill="#000" opacity="0.10" />
        <line x1="60" y1="30" x2="60" y2="16" stroke={p.dark} strokeWidth="5" strokeLinecap="round" />
        <circle cx="60" cy="14" r="6.5" fill="#ffc800" stroke="#e5a400" strokeWidth="2.2" />
        <circle cx="58" cy="12" r="2" fill="#ffffff" opacity="0.8" />
        <rect x="17" y="54" width="10" height="20" rx="5" fill={p.dark} />
        <rect x="93" y="54" width="10" height="20" rx="5" fill={p.dark} />
        <rect x="39" y="96" width="15" height="10" rx="5" fill="#2b2b2b" />
        <rect x="66" y="96" width="15" height="10" rx="5" fill="#2b2b2b" />
        <rect x="23" y="31" width="74" height="69" rx="24" fill={p.dark} />
        <rect x="23" y="28" width="74" height="65" rx="24" fill={p.main} />
        <rect x="34" y="33" width="22" height="5" rx="2.5" fill="#ffffff" opacity="0.36" />
        <rect x="31" y="42" width="58" height="42" rx="14" fill="#1e293b" />
        <path d="M37 46 L52 46" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.18" />
        <circle cx="49" cy="89" r="2.2" fill="#58cc02" />
        <circle cx="60" cy="89" r="2.2" fill="#ffc800" />
        <circle cx="71" cy="89" r="2.2" fill="#ff4b6e" />
        <Face cx={60} cy={60} spread={12} mood={mood} glowing />
      </svg>
    );
  }

  if (id === 'cadence') {
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <ellipse cx="60" cy="110" rx="29" ry="5.5" fill="#000" opacity="0.10" />
        <path d="M98 20 L98 33 M98 20 L108 17 L108 29" stroke="#1cb0f6" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="95" cy="34" r="3.8" fill="#1cb0f6" />
        <circle cx="105" cy="30" r="3.8" fill="#1cb0f6" />
        <ellipse cx="46" cy="101" rx="8.5" ry="5.5" transform="rotate(-10 46 101)" fill={p.dark} />
        <ellipse cx="74" cy="101" rx="8.5" ry="5.5" transform="rotate(10 74 101)" fill={p.dark} />
        <path d="M22 60 C22 18, 98 18, 98 60" stroke="#2b2b2b" strokeWidth="9" strokeLinecap="round" />
        <path d="M26 56 C26 23, 94 23, 94 56" stroke="#4a4a4a" strokeWidth="3" strokeLinecap="round" />
        <circle cx="60" cy="68" r="33" fill={p.dark} />
        <circle cx="60" cy="65" r="32" fill={p.main} />
        <ellipse cx="46" cy="46" rx="9" ry="4.5" transform="rotate(-28 46 46)" fill="#ffffff" opacity="0.36" />
        <rect x="14" y="51" width="15" height="28" rx="7.5" fill="#1cb0f6" stroke="#1899d6" strokeWidth="2.5" />
        <rect x="25" y="54" width="6" height="22" rx="3" fill="#2b2b2b" />
        <rect x="91" y="51" width="15" height="28" rx="7.5" fill="#1cb0f6" stroke="#1899d6" strokeWidth="2.5" />
        <rect x="89" y="54" width="6" height="22" rx="3" fill="#2b2b2b" />
        <Face cx={60} cy={64} spread={12.5} mood={mood} />
      </svg>
    );
  }

  if (id === 'sprout') {
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <ellipse cx="60" cy="110" rx="28" ry="5.5" fill="#000" opacity="0.10" />
        <path d="M29 73 Q17 69 19 59" stroke="#3d8c14" strokeWidth="7.5" strokeLinecap="round" />
        <path d="M91 73 Q103 69 101 59" stroke="#3d8c14" strokeWidth="7.5" strokeLinecap="round" />
        <rect x="44" y="98" width="11" height="9" rx="4.5" fill="#3d8c14" />
        <rect x="65" y="98" width="11" height="9" rx="4.5" fill="#3d8c14" />
        <path d="M60 28 C44 28, 37 46, 30 63 C23 81, 34 102, 60 102 C86 102, 97 81, 90 63 C83 46, 76 28, 60 28 Z" fill="#3d8c14" />
        <path d="M60 32 C47 32, 40 48, 34 64 C28 80, 38 97, 60 97 C82 97, 92 80, 86 64 C80 48, 73 32, 60 32 Z" fill="#82d616" />
        <path d="M60 37 C50 37, 44 51, 39 65 C34 78, 43 92, 60 92 C77 92, 86 78, 81 65 C76 51, 70 37, 60 37 Z" fill="#b8f261" />
        <circle cx="60" cy="80" r="11" fill="#8d5524" />
        <circle cx="60" cy="79" r="9.5" fill="#a86a32" />
        <ellipse cx="56.5" cy="75.5" rx="3.5" ry="1.8" transform="rotate(-30 56.5 75.5)" fill="#ffffff" opacity="0.38" />
        <circle cx="49" cy="20" r="8.5" fill="#ffffff" stroke="#d8d8d8" strokeWidth="2" />
        <circle cx="60" cy="16" r="10" fill="#ffffff" stroke="#d8d8d8" strokeWidth="2" />
        <circle cx="71" cy="20" r="8.5" fill="#ffffff" stroke="#d8d8d8" strokeWidth="2" />
        <rect x="46" y="21" width="28" height="12" rx="4" fill="#ffffff" stroke="#d8d8d8" strokeWidth="2" />
        <line x1="47" y1="29" x2="73" y2="29" stroke="#ff4b6e" strokeWidth="2.5" />
        <Face cx={60} cy={55} spread={10.5} mood={mood} />
      </svg>
    );
  }

  if (id === 'nova') {
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <ellipse cx="60" cy="110" rx="30" ry="5.5" fill="#000" opacity="0.10" />
        <circle cx="53" cy="15" r="4.5" fill={p.main} opacity="0.85" />
        <circle cx="51.5" cy="13.5" r="1.4" fill="#ffffff" />
        <circle cx="67" cy="10" r="3.2" fill="#ffc800" />
        <circle cx="64" cy="21" r="2.8" fill={p.main} opacity="0.7" />
        <path d="M48 27 L48 44 L28 77 C21 89, 29 103, 44 103 L76 103 C91 103, 99 89, 92 77 L72 44 L72 27 Z" fill="#e6f4fa" stroke="#b8dce8" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M36 64 Q48 59 60 64 Q72 69 84 64 L90 77 C96 87, 89 99, 76 99 L44 99 C31 99, 24 87, 30 77 Z" fill={p.dark} />
        <path d="M36 62 Q48 57 60 62 Q72 67 84 62 L89 74 C94 84, 88 94, 76 94 L44 94 C32 94, 26 84, 31 74 Z" fill={p.main} />
        <rect x="43" y="23" width="34" height="7" rx="3.5" fill="#ffffff" stroke="#b8dce8" strokeWidth="2.8" />
        <path d="M40 66 L33 78" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity="0.55" />
        <circle cx="81" cy="78" r="2.8" fill="#ffffff" opacity="0.45" />
        <circle cx="75" cy="70" r="1.8" fill="#ffffff" opacity="0.45" />
        <Face cx={60} cy={76} spread={12} mood={mood} />
      </svg>
    );
  }

  // Default: Pip (Book Buddy)
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <ellipse cx="60" cy="110" rx="30" ry="5.5" fill="#000" opacity="0.10" />
      <rect x="41" y="96" width="13" height="11" rx="5.5" fill={p.dark} />
      <rect x="66" y="96" width="13" height="11" rx="5.5" fill={p.dark} />
      <path d="M26 67 Q14 72 17 82" stroke={p.dark} strokeWidth="8" strokeLinecap="round" />
      <circle cx="17" cy="82" r="4.8" fill={p.main} stroke={p.dark} strokeWidth="2" />
      {mood === 'celebrate' ? (
        <>
          <path d="M94 64 Q109 48 104 35" stroke={p.dark} strokeWidth="8" strokeLinecap="round" />
          <circle cx="104" cy="34" r="4.8" fill={p.main} stroke={p.dark} strokeWidth="2" />
        </>
      ) : (
        <>
          <path d="M94 66 Q107 62 104 51" stroke={p.dark} strokeWidth="8" strokeLinecap="round" />
          <circle cx="104" cy="50" r="4.8" fill={p.main} stroke={p.dark} strokeWidth="2" />
        </>
      )}
      <path d="M68 28 L68 12 Q68 9 72 10 L82 14 L77 20 L83 25 L68 30 Z" fill="#ffc800" stroke="#e5a400" strokeWidth="2.2" strokeLinejoin="round" />
      <rect x="26" y="24" width="68" height="77" rx="16" fill={p.dark} />
      <rect x="33" y="28" width="60" height="69" rx="12" fill="#fff8e1" />
      <line x1="87" y1="36" x2="87" y2="88" stroke="#e6d6a8" strokeWidth="2" strokeLinecap="round" />
      <line x1="40" y1="92" x2="84" y2="92" stroke="#e6d6a8" strokeWidth="2" strokeLinecap="round" />
      <rect x="24" y="22" width="63" height="72" rx="15" fill={p.main} />
      <rect x="24" y="22" width="13" height="72" rx="12" fill={p.dark} opacity="0.35" />
      <line x1="37" y1="26" x2="37" y2="90" stroke="#ffffff" strokeWidth="2" opacity="0.28" />
      <path d="M77 32 L79 27 L81 32 L86 34 L81 36 L79 41 L77 36 L72 34 Z" fill="#ffffff" opacity="0.88" />
      <rect x="42" y="28" width="16" height="5" rx="2.5" fill="#ffffff" opacity="0.35" />
      <Face cx={58} cy={59} spread={11.5} mood={mood} />
    </svg>
  );
};
