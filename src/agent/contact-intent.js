// Erkennt Kontakt-Bedarf aus der laufenden Konversation (Server und Tests).
// Reine Funktionen, kein DOM, keine Netzwerkzugriffe. Ergebnis ist ein
// Intent-Flag mit Grund; es steuert, ob der Kontakt-Zustand (genau eine
// Kontaktkarte zum 20-Min-Fit-Call) erscheint.

export function normalizeIntentText(value) {
  return String(value ?? '').toLocaleLowerCase('de-DE')
    .replaceAll('ä', 'ae').replaceAll('ö', 'oe').replaceAll('ü', 'ue').replaceAll('ß', 'ss')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[\p{P}\p{S}]+/gu, ' ').replace(/\s+/g, ' ').trim();
}

// Starke Signale: allein ausreichend. Bewusst NICHT enthalten: "terminal",
// "auftrag" (Agenten-Auftrag auf /classic/), "meeting" (Meeting-Mitschrift als Use Case).
const STRONG = new RegExp('\\b(' + [
  'erstgespraech\\w*', 'kennenlerngespraech\\w*', 'beratungsgespraech\\w*',
  'kontakt', 'kontaktier\\w*', 'kontaktaufnahme', 'anfrage\\w*', 'beratung\\w*',
  'vereinbar\\w*', 'termin', 'termine', 'terminen', 'terminvereinbarung', 'terminbuchung',
  'buchen', 'buche', 'buchung\\w*', 'call', 'calls', 'fit call', 'fitcall',
  'zusammenarbeit\\w*', 'zusammenarbeiten', 'angebot\\w*', 'kosten', 'kostet', 'preis', 'preise',
  'beauftrag\\w*', 'honorar', 'budget',
  'hire', 'hiring', 'price', 'prices', 'pricing', 'cost', 'costs', 'quote', 'book', 'booking',
  'contact', 'consult\\w*', 'collaborat\\w*', 'commission\\w*',
].join('|') + ')\\b');

const TALK_TO_SAMUEL = /\b(gespraech|sprechen|reden|telefonier\w*)\b.*\b(mit (samuel|ihm|dir|euch|ihnen)|persoenlich\w*)\b|\b(mit (samuel|ihm|euch|ihnen)) (sprechen|reden|telefonier\w*)\b|\bgespraech (fuehren|vereinbar\w*)\b|\b(talk|speak) (to|with) (samuel|someone|you)\b|\bwork (with you|together)\b/;

const ORG = /\b(wir|uns|unser\w*|firma|betrieb|handwerksbetrieb|unternehmen|kanzlei|praxis|agentur|team|mitarbeiter\w*|leute|kunden|we|our|company|business)\b/;
const PAIN = /\b(brauchen|braeuchten|suchen|helfen|hilfe|unterstuetz\w*|automatisier\w*|ertrinken|zu viel\w*|problem\w*|aufwand|zeitfresser|nervt|chaos|einfuehren|umsetzen|need|help|automate|struggl\w*|drowning|too many|looking for)\b/;

const AFFIRMATIVE = /^(ja|jo|jep|gern\w*|okay|ok|klar|passt|super|sehr gern\w*|yes|yeah|sure|sounds good|wie (geht|buche)\w*|und jetzt|wie weiter)\b/;
const OFFERED_CONTACT = /\b(fit call|fitcall|kontaktkarte|20 min\w*|contact card)\b/;

/**
 * @param {{ text: string, history?: {role: string, content: string}[] }} input
 * @returns {{ business: boolean, reason: 'keyword'|'talk'|'need'|'followup'|null }}
 */
export function detectContactIntent({ text, history = [] } = {}) {
  const t = normalizeIntentText(text);
  if (!t) return { business: false, reason: null };
  if (STRONG.test(t)) return { business: true, reason: 'keyword' };
  if (TALK_TO_SAMUEL.test(t)) return { business: true, reason: 'talk' };
  if (ORG.test(t) && PAIN.test(t)) return { business: true, reason: 'need' };
  const lastAssistant = [...(Array.isArray(history) ? history : [])].reverse()
    .find((turn) => turn?.role === 'assistant');
  if (lastAssistant && OFFERED_CONTACT.test(normalizeIntentText(lastAssistant.content)) && AFFIRMATIVE.test(t)) {
    return { business: true, reason: 'followup' };
  }
  return { business: false, reason: null };
}

const CARD_REFERENCE = /(kontaktkarte|kontakt karte|karte (unten|darunter|unter)|unter (dieser|der|meiner) antwort|link (unten|darunter)|freie zeiten|verfuegbare (zeiten|termine)|buchungsformular|contact card|card below|link below|below this answer|below my answer|available (times|slots)|booking form)/;

/** True, wenn ein Antworttext auf eine Karte/einen Link "unten" verweist. */
export function mentionsContactCard(text) {
  return CARD_REFERENCE.test(normalizeIntentText(text));
}

/** Entfernt Sätze, die auf eine nicht angezeigte Karte verweisen. */
export function stripCardReferences(text) {
  const parts = String(text ?? '').split(/(?<=[.!?])\s+/);
  return parts.filter((sentence) => !mentionsContactCard(sentence)).join(' ').trim();
}
