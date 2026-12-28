// HablaYa — Motor de audio: Síntesis de voz (TTS), efectos suaves y reconocimiento de voz

let audioCtx = null;

function ensureAudioCtx() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTone(type = 'correct', enabled = true) {
  if (!enabled) return;
  const ctx = ensureAudioCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const playNote = (freq, start, duration, gainPeak = 0.08, wave = 'sine') => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  };

  if (type === 'correct') {
    playNote(523.25, now, 0.14, 0.07);
    playNote(659.25, now + 0.09, 0.22, 0.08);
  } else if (type === 'wrong') {
    playNote(240, now, 0.16, 0.06, 'triangle');
    playNote(195, now + 0.12, 0.22, 0.06, 'triangle');
  } else if (type === 'complete') {
    playNote(523.25, now, 0.15, 0.07);
    playNote(659.25, now + 0.11, 0.15, 0.07);
    playNote(783.99, now + 0.22, 0.18, 0.08);
    playNote(1046.5, now + 0.34, 0.36, 0.09);
  } else if (type === 'flip') {
    playNote(420, now, 0.06, 0.03);
  }
}

export function getEnglishVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const voices = window.speechSynthesis.getVoices() || [];
  return voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('en'));
}

export function speakEnglish(text, { rate = 0.95, voiceURI = '' } = {}) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { supported: false, spoke: false };
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    utter.rate = Math.max(0.55, Math.min(1.25, Number(rate) || 0.95));

    const voices = getEnglishVoices();
    if (voiceURI) {
      const selected = voices.find((v) => v.voiceURI === voiceURI);
      if (selected) utter.voice = selected;
    } else if (voices.length > 0) {
      const preferred =
        voices.find((v) => v.lang === 'en-US') ||
        voices.find((v) => v.lang === 'en-GB') ||
        voices[0];
      utter.voice = preferred;
    }

    window.speechSynthesis.speak(utter);
    return { supported: true, spoke: true };
  } catch {
    return { supported: false, spoke: false };
  }
}

export function isSpeechRecognitionSupported() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function createSpeechRecognizer({ onResult, onError, onEnd } = {}) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return null;

  const rec = new SR();
  rec.lang = 'en-US';
  rec.interimResults = false;
  rec.maxAlternatives = 1;

  rec.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript || '';
    if (onResult) onResult(transcript);
  };
  rec.onerror = (event) => {
    if (onError) onError(event.error || 'unknown');
  };
  rec.onend = () => {
    if (onEnd) onEnd();
  };
  return rec;
}

export function scorePronunciation(targetText, spokenText) {
  const clean = (s) =>
    s
      .toLowerCase()
      .replace(/[’']/g, "'")
      .replace(/[^a-z0-9'\s]/g, '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);

  const targetWords = clean(targetText);
  const spokenSet = new Set(clean(spokenText));
  const results = targetWords.map((word) => ({
    word,
    matched: spokenSet.has(word)
  }));
  const matchedCount = results.filter((r) => r.matched).length;
  const pct = targetWords.length ? Math.round((matchedCount / targetWords.length) * 100) : 0;
  return { pct, results, matchedCount, total: targetWords.length };
}
