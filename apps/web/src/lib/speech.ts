export interface TtsConfig {
  enabled: boolean;
  rate: number;
  voicesByLang: Record<string, string>;
}

let ttsConfig: TtsConfig = {
  enabled: true,
  rate: 0.95,
  voicesByLang: {},
};

export function configureTts(next: TtsConfig) {
  ttsConfig = next;
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function getAvailableVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSupported()) return [];
  return window.speechSynthesis.getVoices();
}

export function getVoicesForPrefix(langPrefix: string): SpeechSynthesisVoice[] {
  const lower = langPrefix.toLowerCase();
  return getAvailableVoices().filter((v) => v.lang.toLowerCase().startsWith(lower));
}

export function speakText(
  text: string,
  lang = 'en-US',
  options?: { slow?: boolean; voiceURI?: string }
): boolean {
  if (!ttsConfig.enabled || !isSpeechSupported()) return false;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    utter.rate = options?.slow ? Math.max(0.5, ttsConfig.rate * 0.68) : ttsConfig.rate;

    const voices = getAvailableVoices();
    const langPrefix = lang.split('-')[0].toLowerCase();
    const preferredUri = options?.voiceURI || ttsConfig.voicesByLang[langPrefix] || ttsConfig.voicesByLang[lang];

    const customVoice = preferredUri ? voices.find((v) => v.voiceURI === preferredUri) : undefined;
    const exactVoice = voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase());
    const prefixVoice = voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));

    if (customVoice) {
      utter.voice = customVoice;
      utter.lang = customVoice.lang;
    } else if (exactVoice) {
      utter.voice = exactVoice;
    } else if (prefixVoice) {
      utter.voice = prefixVoice;
    }

    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    return false;
  }
}
