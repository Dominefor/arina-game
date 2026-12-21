import {useEffect, useState} from 'react';

function pickRussianVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  try {
    const voices = window.speechSynthesis.getVoices();
    if (!Array.isArray(voices) || voices.length === 0) return null;
    const exact = voices.find((v) => v.lang.toLowerCase() === 'ru-ru');
    if (exact) return exact;
    return voices.find((v) => v.lang.toLowerCase().startsWith('ru')) ?? null;
  } catch {
    return null;
  }
}

export function isRussianSpeechAvailable(): boolean {
  return pickRussianVoice() !== null;
}

/**
 * Safely speaks a Russian word or short rule via browser speechSynthesis (ru-RU, rate 0.9).
 * Never interferes with Web Audio music or throws when unsupported.
 */
export function speakRussianWord(text: string): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  const cleaned = text.trim();
  if (!cleaned) return false;
  const voice = pickRussianVoice();
  if (!voice) return false;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.lang = 'ru-RU';
    utterance.rate = 0.9;
    utterance.voice = voice;
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

export function useRussianSpeechSupport(): boolean {
  const [supported, setSupported] = useState<boolean>(() => isRussianSpeechAvailable());

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSupported(false);
      return;
    }
    const refresh = () => setSupported(isRussianSpeechAvailable());
    refresh();
    try {
      window.speechSynthesis.addEventListener?.('voiceschanged', refresh);
      return () => {
        window.speechSynthesis.removeEventListener?.('voiceschanged', refresh);
      };
    } catch {
      return undefined;
    }
  }, []);

  return supported;
}
