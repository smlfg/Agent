// The same projection runs in the Worker and on the surface.
import { enforceResponseLength, stripSurfaceTags } from '../surface/surface-adapter.js';

export function spokenText(raw, length) {
  const clean = String(raw ?? '')
    .replace(/<think\b[^>]*>[\s\S]*?(?:<\/think>|$)/gi, '')
    .replace(/\[\[[\s\S]*?(?:\]\]|$)/g, '');
  return enforceResponseLength(stripSurfaceTags(clean).replace(/\s+/g, ' '), length);
}

export function speechLanguage(text) {
  // Silence is preferable to reading an uncertain language with an English voice.
  const words = text.replace(/agentf[äa]hig/gi, '');
  if (/[äöüß]|\b(ich|wir|sie|und|ist|im|dein|deine|einen?|eine|das|der|die|nicht|danke|kann|für|mit|auf|samuel hat|eine[rmns]?)\b/i.test(words)) return 'de';
  return /\b(I|I'm|I'll|I've|you|your|the|is|it|it’s|it's|a|an|we|yes|no|hello|hi|thanks|welcome|sure|here|can|that|this|my|built|works|are|there|try|let|what|how)\b/i.test(words) ? 'en' : 'unknown';
}

export const isEnglish = text => speechLanguage(text) === 'en';

const segmenter = new Intl.Segmenter('en', { granularity: 'sentence' });
export function sentences(text) {
  return Array.from(segmenter.segment(text), part => part.segment.trim()).filter(Boolean);
}

export function earlySentence(raw) {
  // A partial citation or control tag must never become speech. Require evidence
  // of the next sentence: a period in an unfinished URL/decimal is insufficient.
  const clean = spokenText(raw).split(/\[|</, 1)[0];
  const parts = sentences(clean);
  if (parts.length < 2) return '';
  const first = parts[0];
  if (!/[.!?]["'”’)]?$/.test(first) || /\b(?:Mr|Mrs|Ms|Dr|Prof|St|e\.g|i\.e)\.$/i.test(first)) return '';
  return isEnglish(first) ? first : '';
}

// A token is releasable only after its following whitespace has arrived. URL
// fragments, contractions and decimals stay together. The final result flushes
// the unmatched tail; it never waits for a minimum number of words.
export function nextWordChunk(raw, committed = '', final = false) {
  const clean = spokenText(raw).split(/[[<]/, 1)[0].trim();
  if (!clean.startsWith(committed)) return '';
  const rest = clean.slice(committed.length).trimStart();
  const tokens = [...rest.matchAll(/\S+/gu)];
  if (!final && !/\s$/u.test(raw)) tokens.pop();
  let words = 0;
  for (const token of tokens) {
    if (/[\p{L}\p{N}]/u.test(token[0])) words++;
    const initial = !committed;
    const naturalBreak = /[,;:!?—.]["'”’)]*$/u.test(token[0]) &&
      !/\b(?:Mr|Mrs|Ms|Dr|Prof|St|e\.g|i\.e)\.$/iu.test(token[0]);
    if ((initial && words === 10) || (!initial && words >= 10 && (naturalBreak || words === 20))) {
      const phrase = rest.slice(0, token.index + token[0].length);
      const lang = speechLanguage(phrase);
      return lang === 'en' || ((committed || (final && isEnglish(clean))) && lang === 'unknown') ? phrase : '';
    }
  }
  return final ? rest : '';
}
