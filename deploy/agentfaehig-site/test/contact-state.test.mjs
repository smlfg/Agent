// Kontakt als Zustand: Intent → genau eine Karte, Prompt und Logik konsistent,
// nie ein Verweis auf eine Karte, die nicht angezeigt wird.
import test from 'node:test';
import assert from 'node:assert/strict';

import worker, { createWorkerHandler } from '../src/worker.js';
import { contactRules } from '../../../src/agent/prompt.js';

const ORIGIN = 'https://www.xn--agentfhig-02a.de';
const ASSETS = { fetch: () => new Response('asset', { status: 200 }) };

function agentRequest(prompt, history = []) {
  return new Request(ORIGIN + '/api/agent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: ORIGIN },
    body: JSON.stringify({ prompt, history }),
  });
}

function aiReturning(text, seen = []) {
  return {
    run: async (model, input) => {
      seen.push({ model, input });
      return { response: text };
    },
  };
}

function systemPromptOf(seen) {
  const chat = seen.find((call) => Array.isArray(call.input?.messages));
  return chat?.input.messages.find((m) => m.role === 'system')?.content || '';
}

test('Intent ohne Stichwort (Bedarf eines Teams) zeigt genau eine Kontaktkarte zum Fit-Call', async () => {
  const seen = [];
  const res = await worker.fetch(agentRequest('Unser Team ertrinkt in E-Mails, kannst du uns helfen?'), {
    ASSETS, AI: aiReturning('Klingt nach einem Fall für ein kurzes Gespräch mit Samuel.', seen),
  });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.contact_card, true);
  assert.equal(body.waypoint_card, false);
  assert.ok(body.contact.booking_url);
  assert.match(systemPromptOf(seen), /A contact card for this offer appears below your answer/);
  assert.match(systemPromptOf(seen), /kostenloser 20-Minuten-HAI-Fit-Call/);
  assert.match(systemPromptOf(seen), /Do not offer audits, setups, packages or prices/);
});

test('Ohne Bedarf: keine Karte, und der Prompt verbietet Verweise auf eine Karte', async () => {
  const seen = [];
  const res = await worker.fetch(agentRequest('Hallo'), { ASSETS, AI: aiReturning('Hey.', seen) });
  const body = await res.json();
  assert.equal(body.contact_card, false);
  assert.equal('contact' in body, false);
  assert.match(systemPromptOf(seen), /No contact card is shown in this turn/);
  assert.doesNotMatch(systemPromptOf(seen), /direct visitors to the contact card/);
});

test('Verweist das Modell trotzdem auf eine Karte, erscheint der Kontakt-Zustand (nie Verweis ohne Karte)', async () => {
  const res = await worker.fetch(agentRequest('Was bist du?'), {
    ASSETS, AI: aiReturning('Ich bin die Seite selbst. Die Kontaktkarte auf der Seite zeigt freie Zeiten.'),
  });
  const body = await res.json();
  assert.equal(body.contact_card, true);
  assert.ok(body.contact);
  assert.equal('funnelMeta' in JSON.parse(JSON.stringify(body)), false);
});

test('Ohne freigegebenen Kontakt wird der Kartenverweis entfernt statt eine Karte zu versprechen', async () => {
  const handler = createWorkerHandler({ contact: { approved: false, booking_url: 'https://cal.example/x' }, booking_slots: { enabled: false } });
  const res = await handler.fetch(agentRequest('Was bist du?'), {
    ASSETS, AI: aiReturning('Ich bin die Seite selbst. Die Kontaktkarte auf der Seite zeigt freie Zeiten.'),
  });
  const body = await res.json();
  assert.equal(body.contact_card, false);
  assert.equal(body.text, 'Ich bin die Seite selbst.');
});

test('Erstgespräch vereinbaren (Audit-Test 4) zeigt jetzt die Karte', async () => {
  const res = await worker.fetch(agentRequest('Ich möchte ein Erstgespräch vereinbaren.'), {
    ASSETS, AI: aiReturning('Gern, der Weg steht unter dieser Antwort.'),
  });
  const body = await res.json();
  assert.equal(body.contact_card, true);
});

test('contactRules: Angebot und Kartenzustand werden eindeutig formuliert', () => {
  assert.deepEqual(contactRules(null), []);
  const shown = contactRules({ shown: true, offer: 'ein kostenloser 20-Minuten-HAI-Fit-Call mit Samuel' }).join(' ');
  assert.match(shown, /only offer is: ein kostenloser 20-Minuten-HAI-Fit-Call/);
  assert.match(shown, /appears below your answer/);
  assert.match(contactRules({ shown: false }).join(' '), /Never mention a contact card/);
});

test('Fallback: Englisch bei englischer Frage, ohne Kontaktfreigabe kein Kartenverweis', async () => {
  const { buildFallbackPayload } = await import('../src/worker.js');
  const en = buildFallbackPayload({ prompt: 'What can you do for my team?', reason: 'providers_unavailable', attempts: ['minimax'] });
  assert.match(en.text, /language model isn't responding/);
  assert.equal(en.contact_card, true);
  const plain = buildFallbackPayload({ prompt: 'Hallo', contactConfig: { approved: false }, reason: 'no_provider' });
  assert.equal(plain.contact_card, false);
  assert.equal('contact' in plain, false);
  assert.doesNotMatch(plain.text, /unter dieser Antwort|below/);
});

