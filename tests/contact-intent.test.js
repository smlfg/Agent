import test from 'node:test';
import assert from 'node:assert/strict';

import { detectContactIntent, mentionsContactCard, stripCardReferences } from '../src/agent/contact-intent.js';

test('contact intent: starke Signale (Erstgespräch, Termin, Kosten, Anfrage …) setzen business', () => {
  for (const text of [
    'Ich möchte ein Erstgespräch vereinbaren.',
    'Wann hast du einen Termin frei?',
    'Was kostet das?',
    'Ich hätte eine Anfrage',
    'Bietet ihr Beratung an?',
    'Können wir zusammenarbeiten?',
    'Can I book a call?',
    'Wie nehme ich Kontakt auf?',
  ]) {
    assert.equal(detectContactIntent({ text }).business, true, text);
  }
});

test('contact intent: Bedarf eines Betriebs (Problem + Organisation) setzt business', () => {
  const r = detectContactIntent({ text: 'TEST-AUDIT, kein echter Kunde: Handwerksbetrieb, 12 Leute, zu viele E-Mails und Angebote. Kannst du helfen?' });
  assert.equal(r.business, true);
  const need = detectContactIntent({ text: 'Unser Team ertrinkt in E-Mails, kannst du uns helfen?' });
  assert.deepEqual(need, { business: true, reason: 'need' });
});

test('contact intent: Gespräch mit Samuel setzt business, Gesprächskontext nicht', () => {
  assert.equal(detectContactIntent({ text: 'Kann ich mit Samuel sprechen?' }).business, true);
  assert.equal(detectContactIntent({ text: 'Merkst du dir das Gespräch?' }).business, false);
});

test('contact intent: keine Fehlalarme bei Smalltalk, Farbe, Terminal, Agenten-Auftrag', () => {
  for (const text of ['Hallo', 'Mach dich blau', 'Wie nutze ich Claude Code im Terminal?', 'Wie gebe ich einem Agenten einen Auftrag?', 'Was bist du?']) {
    assert.equal(detectContactIntent({ text }).business, false, text);
  }
});

test('contact intent: Zustimmung nach Fit-Call-Hinweis ist followup', () => {
  const history = [
    { role: 'user', content: 'Was kostet das?' },
    { role: 'assistant', content: 'Am besten im kostenlosen 20-Minuten-Fit-Call mit Samuel.' },
  ];
  assert.deepEqual(detectContactIntent({ text: 'Ja gerne', history }), { business: true, reason: 'followup' });
  assert.equal(detectContactIntent({ text: 'Ja gerne', history: [] }).business, false);
});

test('mentionsContactCard erkennt Verweise auf eine Karte, stripCardReferences entfernt nur diese Sätze', () => {
  assert.equal(mentionsContactCard('Die Kontaktkarte auf der Seite zeigt freie Zeiten.'), true);
  assert.equal(mentionsContactCard('The contact card below has the link.'), true);
  assert.equal(mentionsContactCard('Samuel baut Agenten.'), false);
  assert.equal(stripCardReferences('Gern. Die Kontaktkarte zeigt freie Zeiten. Worum geht es dir?'), 'Gern. Worum geht es dir?');
});

test('search.js: erweiterte Wortliste meldet business für Erstgespräch, nicht für Gesprächskontext', async () => {
  const { search } = await import('../deploy/agentfaehig-site/src/search.js');
  assert.equal((await search({ query: 'Ich möchte ein Erstgespräch vereinbaren.' })).business, true);
  assert.equal((await search({ query: 'Ich hätte eine Anfrage zur Beratung' })).business, true);
  assert.equal((await search({ query: 'Merkst du dir das Gespräch?' })).business, false);
});

