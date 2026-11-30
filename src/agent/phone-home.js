// Use only the current utterance. Voice input can include the film name or punctuation.
export function isPhoneHomePhrase(value) {
  if (typeof value !== 'string') return false;
  const words = value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  return /^(?:(?:key ?word|schlüsselwort) )?(?:(?:e t|et) )?(?:nach hause telefonieren|telefonieren nach hause)$/.test(words);
}

export function phoneHomeReply(number) {
  if (typeof number !== 'string' || !/^\+[1-9]\d{6,14}$/.test(number)) return null;
  return {
    text: 'Nach Hause? Ich verbinde dich mit Samuel.',
    contact_card: true,
    contact: { phone: number },
    provider: 'phone-home',
  };
}
