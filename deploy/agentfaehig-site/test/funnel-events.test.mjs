// Funnel-Messung: Kennzeichnung real/test/synthetic, keine personenbezogenen Daten,
// Zähl-Weiterleitung zum Fit-Call.
import test from 'node:test';
import assert from 'node:assert/strict';

import worker, { createWorkerHandler } from '../src/worker.js';
import { classifyTraffic, recordAgentTurn, recordFunnelEvent, trackedContact } from '../src/funnel-events.js';

const PROD = 'https://www.xn--agentfhig-02a.de';
const ASSETS = { fetch: () => new Response('asset', { status: 200 }) };

function sink() {
  const points = [];
  return { points, writeDataPoint: (p) => points.push(p) };
}

function agentRequest(prompt, { origin = PROD, headers = {}, query = '' } = {}) {
  return new Request(origin + '/api/agent' + query, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: origin, ...headers },
    body: JSON.stringify({ prompt }),
  });
}

const ai = (text) => ({ run: async () => ({ response: text }) });
const events = (s) => s.points.map((p) => p.blobs[0]);
const kinds = (s) => [...new Set(s.points.map((p) => p.blobs[1]))];

test('classifyTraffic: Header, Query, TEST-AUDIT, Host', () => {
  const r = (url, headers = {}) => new Request(url, { headers });
  assert.equal(classifyTraffic({ request: r(PROD + '/api/agent') }), 'real');
  assert.equal(classifyTraffic({ request: r(PROD + '/api/agent', { 'x-agentfaehig-traffic': 'synthetic' }) }), 'synthetic');
  assert.equal(classifyTraffic({ request: r(PROD + '/api/agent', { 'x-agentfaehig-traffic': 'TEST' }) }), 'test');
  assert.equal(classifyTraffic({ request: r(PROD + '/api/agent?traffic=test') }), 'test');
  assert.equal(classifyTraffic({ request: r(PROD + '/api/agent'), prompt: 'TEST-AUDIT: Was kostet das?' }), 'test');
  assert.equal(classifyTraffic({ request: r('https://agentfaehig.example.workers.dev/api/agent') }), 'test');
  assert.equal(classifyTraffic({ request: r(PROD + '/api/agent', { 'x-agentfaehig-traffic': 'real' }) }), 'real');
  assert.equal(classifyTraffic({ request: r('http://localhost/api/agent', { 'x-agentfaehig-traffic': 'real' }) }), 'test');
});

test('recordFunnelEvent: nur bekannte Ereignisse, Log-Fallback ohne Binding', () => {
  const s = sink();
  assert.equal(recordFunnelEvent({ FUNNEL_EVENTS: s }, 'page_view', {}), null);
  assert.equal(s.points.length, 0);
  const original = console.log;
  const lines = [];
  console.log = (...args) => lines.push(args.join(' '));
  try {
    recordFunnelEvent({}, 'agent_request', { traffic: 'real', reason: 'minimax', lang: 'de' });
  } finally {
    console.log = original;
  }
  assert.equal(lines.length, 1);
  assert.deepEqual(JSON.parse(lines[0].replace(/^funnel_event /, '')), { event: 'agent_request', traffic: 'real', reason: 'minimax', lang: 'de' });
  const broken = { FUNNEL_EVENTS: { writeDataPoint() { throw new Error('down'); } } };
  assert.doesNotThrow(() => recordFunnelEvent(broken, 'agent_request', {}));
});

test('Echter Bedarf auf der Produktionsdomain: request, need, card als real, ohne Prompt-Inhalt', async () => {
  const s = sink();
  const prompt = 'Unser Team ertrinkt in E-Mails, kannst du uns helfen?';
  await worker.fetch(agentRequest(prompt), { ASSETS, AI: ai('Gern.'), FUNNEL_EVENTS: s });
  assert.deepEqual(events(s), ['agent_request', 'need_detected', 'contact_card_shown']);
  assert.deepEqual(kinds(s), ['real']);
  const serialized = JSON.stringify(s.points);
  assert.doesNotMatch(serialized, /E-Mails|Team|helfen/);
  for (const p of s.points) assert.equal(p.blobs.length, 4);
});

test('Eval/CI mit Header synthetic, Audit mit TEST-AUDIT: richtig gekennzeichnet', async () => {
  const s1 = sink();
  await worker.fetch(agentRequest('Hallo', { headers: { 'x-agentfaehig-traffic': 'synthetic' } }), { ASSETS, AI: ai('Hey.'), FUNNEL_EVENTS: s1 });
  assert.deepEqual(events(s1), ['agent_request']);
  assert.deepEqual(kinds(s1), ['synthetic']);
  const s2 = sink();
  await worker.fetch(agentRequest('TEST-AUDIT: Was kostet ein Termin?'), { ASSETS, AI: ai('Gern.'), FUNNEL_EVENTS: s2 });
  assert.deepEqual(kinds(s2), ['test']);
});

test('Fallback wird gezählt (agent_fallback mit Grund)', async () => {
  const s = sink();
  await worker.fetch(agentRequest('Hallo'), { ASSETS, FUNNEL_EVENTS: s });
  const fb = s.points.find((p) => p.blobs[0] === 'agent_fallback');
  assert.ok(fb);
  assert.equal(fb.blobs[2], 'no_provider');
  assert.ok(events(s).includes('contact_card_shown'));
});

test('GET /api/go/fit-call: 302 zum Buchungslink und zählt den Klick', async () => {
  const s = sink();
  const res = await worker.fetch(new Request(PROD + '/api/go/fit-call'), { ASSETS, FUNNEL_EVENTS: s });
  assert.equal(res.status, 302);
  assert.equal(res.headers.get('location'), 'https://cal.com/human-agent-interface/agent-check');
  assert.equal(res.headers.get('cache-control'), 'no-store');
  assert.deepEqual(s.points.map((p) => p.blobs.slice(0, 2)), [['fit_call_click', 'real']]);

  const s2 = sink();
  await worker.fetch(new Request(PROD + '/api/go/fit-call?traffic=test'), { ASSETS, FUNNEL_EVENTS: s2 });
  assert.deepEqual(kinds(s2), ['test']);

  const s3 = sink();
  const head = await worker.fetch(new Request(PROD + '/api/go/fit-call', { method: 'HEAD' }), { ASSETS, FUNNEL_EVENTS: s3 });
  assert.equal(head.status, 302);
  assert.equal(s3.points.length, 0);
});

test('Ohne freigegebenen Kontakt: kein Redirect (404)', async () => {
  const handler = createWorkerHandler({ contact: { approved: false, booking_url: 'https://cal.example/x' } });
  const res = await handler.fetch(new Request(PROD + '/api/go/fit-call'), { ASSETS });
  assert.equal(res.status, 404);
});

test('track_clicks: Kontakt-Link zeigt auf den Zähl-Endpunkt, Testverkehr behält sein Kennzeichen', async () => {
  const config = {
    contact: { approved: true, booking_url: 'https://cal.example/samuel', track_clicks: true },
    booking_slots: { enabled: false },
  };
  const handler = createWorkerHandler(config);
  const res = await handler.fetch(agentRequest('TEST-AUDIT: Ich möchte einen Termin buchen.'), { ASSETS, AI: ai('Gern.') });
  const body = await res.json();
  assert.equal(body.contact_card, true);
  assert.equal(body.contact.booking_url, PROD + '/api/go/fit-call?traffic=test');

  const plain = trackedContact({ contact: { booking_url: 'https://cal.example/samuel' } }, { origin: PROD, contactConfig: { track_clicks: false } });
  assert.equal(plain.contact.booking_url, 'https://cal.example/samuel');
});

test('recordAgentTurn ignoriert leere Payloads', () => {
  assert.deepEqual(recordAgentTurn({}, null), []);
});
