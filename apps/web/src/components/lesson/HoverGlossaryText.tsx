import React, { useMemo, useState } from 'react';
import { GlossaryMap } from '@openlearn/schema';

interface HoverGlossaryTextProps {
  text: string;
  glossary?: GlossaryMap;
}

export const HoverGlossaryText: React.FC<HoverGlossaryTextProps> = ({ text, glossary }) => {
  const [openKey, setOpenKey] = useState<string | null>(null);

  const segments = useMemo(() => {
    if (!glossary || Object.keys(glossary).length === 0) {
      return [{ text, meaning: null as string | null }];
    }
    // Sort longer phrases first so multi-word phrases match before single words
    const keys = Object.keys(glossary).sort((a, b) => b.length - a.length);
    const escaped = keys.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
    const parts = text.split(regex);

    return parts.filter(Boolean).map((part) => {
      const matchedKey = keys.find((k) => k.toLowerCase() === part.toLowerCase());
      return {
        text: part,
        meaning: matchedKey ? glossary[matchedKey] : null,
      };
    });
  }, [text, glossary]);

  return (
    <>
      {segments.map((seg, idx) =>
        seg.meaning ? (
          <span
            key={idx}
            className="glossary-term"
            onMouseEnter={() => setOpenKey(`${idx}-${seg.text}`)}
            onMouseLeave={() => setOpenKey((cur) => (cur === `${idx}-${seg.text}` ? null : cur))}
            onClick={(e) => {
              e.stopPropagation();
              setOpenKey((cur) => (cur === `${idx}-${seg.text}` ? null : `${idx}-${seg.text}`));
            }}
          >
            {seg.text}
            {openKey === `${idx}-${seg.text}` && (
              <span className="glossary-tooltip">{seg.meaning}</span>
            )}
          </span>
        ) : (
          <React.Fragment key={idx}>{seg.text}</React.Fragment>
        )
      )}
    </>
  );
};
