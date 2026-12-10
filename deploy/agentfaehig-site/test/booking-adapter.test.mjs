// Tests for Stage 1 contact_card/contact payload and Stage 3 booking adapter routes.
import test from 'node:test';
import assert from 'node:assert/strict';

import worker, { buildContactPayload, createWorkerHandler } from '../src/worker.js';
import { createSseParser } from '../../../src/state/agent-events.js';

const ORIGIN = 'https://www.xn--agentfhig-02a.de';
const ASSETS = { fetch: () => new Response('asset', { status: 200 }) };
const FIXED_NOW = () => new Date('2026-12-01T08:00:00.000Z');

function agentRequest(prompt = 'Kann ich einen Termin buchen?') {
  return new Request(`${ORIGIN}/api/agent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: ORIGIN },
    body: JSON.stringify({ prompt }),
  });
}

function slotsRequest(query = '') {
  return new Request(`${ORIGIN}/api/booking/slots${query}`, {
    method: 'GET',
    headers: { Origin: ORIGIN },
  });
}

function reserveRequest(body) {
  return new Request(`${ORIGIN}/api/booking/reserve`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: ORIGIN },
    body: JSON.stringify(body),
  });
}

test('buildContactPayload enforces approved=true and validates booking_url and email', () => {
  assert.equal(buildContactPayload(null), null);
  assert.equal(buildContactPayload({ approved: false, booking_url: 'https://cal.example/sam' }), null);
  assert.equal(buildContactPayload({ approved: true, booking_url: null, email: null }), null);
  assert.equal(buildContactPayload({ approved: true, booking_url: 'javascript:alert(1)', email: 'bad' }), null);

  assert.deepEqual(
    buildContactPayload({
      approved: true,
      booking_url: 'https://cal.example/sam',
      email: 'samuel@example.org',
    }),
    {
      booking_url: 'https://cal.example/sam',
      email: 'samuel@example.org',
    },
  );
});

test('disabled worker keeps booking routes 404 and exposes approved Stage 1 contact only on business queries', async () => {
  const disabled = createWorkerHandler({ booking_slots: { enabled: false } });
  const slotsRes = await disabled.fetch(slotsRequest(), { ASSETS });
  assert.equal(slotsRes.status, 404);
  assert.deepEqual(await slotsRes.json(), { error: 'not_found' });

  const reserveRes = await disabled.fetch(reserveRequest({}), { ASSETS });
  assert.equal(reserveRes.status, 404);
  assert.deepEqual(await reserveRes.json(), { error: 'not_found' });

  const agentRes = await worker.fetch(agentRequest('Kann ich einen Termin buchen?'), {
    ASSETS,
    AI: { run: async () => ({ response: 'Gerne direkt buchen.' }) },
  });
  assert.equal(agentRes.status, 200);
  const body = await agentRes.json();
  assert.equal(body.contact_card, true);
  assert.deepEqual(body.contact, {
    booking_url: 'https://cal.com/human-agent-interface/agent-check',
    email: 'hallo@samuelfleig.com',
  });

  const nonBusinessRes = await worker.fetch(agentRequest('Hallo'), {
    ASSETS,
    AI: { run: async () => ({ response: 'Hey.' }) },
  });
  assert.equal(nonBusinessRes.status, 200);
  const nonBusinessBody = await nonBusinessRes.json();
  assert.equal(nonBusinessBody.contact_card, false);
  assert.equal('contact' in nonBusinessBody, false);
});

test('unapproved contact config keeps contact_card false without contact object', async () => {
  const handler = createWorkerHandler({
    contact: {
      approved: false,
      booking_url: 'https://cal.com/human-agent-interface/agent-check',
      email: 'hallo@samuelfleig.com',
    },
    booking_slots: { enabled: false },
  });

  const res = await handler.fetch(agentRequest('Kann ich einen Termin buchen?'), {
    ASSETS,
    AI: { run: async () => ({ response: 'Aktuell keine Buchung.' }) },
  });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.contact_card, false);
  assert.equal('contact' in body, false);
});

test('approved contact config attaches contact payload only on business queries', async () => {
  const handler = createWorkerHandler({
    contact: {
      approved: true,
      booking_url: 'https://cal.example/samuel',
      email: 'samuel@example.org',
    },
    booking_slots: { enabled: false },
  });

  const businessRes = await handler.fetch(agentRequest('Kann ich einen Termin buchen?'), {
    ASSETS,
    AI: { run: async () => ({ response: 'Gerne direkt über den Link.' }) },
  });
  assert.equal(businessRes.status, 200);
  const businessBody = await businessRes.json();
  assert.equal(businessBody.contact_card, true);
  assert.deepEqual(businessBody.contact, {
    booking_url: 'https://cal.example/samuel',
    email: 'samuel@example.org',
  });

  const nonBusinessRes = await handler.fetch(agentRequest('Hallo'), {
    ASSETS,
    AI: { run: async () => ({ response: 'Hey.' }) },
  });
  assert.equal(nonBusinessRes.status, 200);
  const nonBusinessBody = await nonBusinessRes.json();
  assert.equal(nonBusinessBody.contact_card, false);
  assert.equal('contact' in nonBusinessBody, false);
});

test('enabled mock booking endpoints list slots, require confirmation, and prevent double booking', async () => {
  const handler = createWorkerHandler({
    contact: { approved: false },
    booking_slots: {
      enabled: true,
      provider: 'mock',
      timezone: 'Europe/Berlin',
      duration_minutes: 30,
      horizon_days: 7,
      requires_confirmation: true,
    },
  }, { now: FIXED_NOW });

  const listRes = await handler.fetch(slotsRequest(), { ASSETS });
  assert.equal(listRes.status, 200);
  const listed = await listRes.json();
  assert.equal(listed.enabled, true);
  assert.equal(listed.provider, 'mock');
  assert.equal(listed.mode, 'preview');
  assert.ok(Array.isArray(listed.slots) && listed.slots.length > 0);
  const firstSlot = listed.slots[0];
  assert.equal(firstSlot.available, true);
  assert.equal('title' in firstSlot, false);

  // Must reject unconfirmed booking attempts.
  const unconfirmed = await handler.fetch(reserveRequest({
    slotId: firstSlot.id,
    visitorName: 'Ada Lovelace',
    visitorEmail: 'ada@example.org',
    confirmed: false,
  }), { ASSETS });
  assert.equal(unconfirmed.status, 400);

  // Confirmed reservation succeeds and removes slot from subsequent listings.
  const booked = await handler.fetch(reserveRequest({
    slotId: firstSlot.id,
    visitorName: 'Ada Lovelace',
    visitorEmail: 'ada@example.org',
    confirmed: true,
    note: 'Kurzes Kennenlernen',
  }), { ASSETS });
  assert.equal(booked.status, 201);
  const bookedBody = await booked.json();
  assert.equal(bookedBody.ok, true);
  assert.equal(bookedBody.status, 'pending_confirmation');
  assert.equal(bookedBody.slot.id, firstSlot.id);
  assert.equal(bookedBody.slot.available, false);

  // Double-booking the same slot returns 409 Conflict.
  const duplicate = await handler.fetch(reserveRequest({
    slotId: firstSlot.id,
    visitorName: 'Grace Hopper',
    visitorEmail: 'grace@example.org',
    confirmed: true,
  }), { ASSETS });
  assert.equal(duplicate.status, 409);

  // Subsequent slots listing excludes the reserved slot.
  const relistRes = await handler.fetch(slotsRequest(), { ASSETS });
  const relisted = await relistRes.json();
  assert.equal(relisted.slots.some((slot) => slot.id === firstSlot.id), false);
});

test('enabled booking with unconfigured provider returns 503 booking_provider_unavailable', async () => {
  const handler = createWorkerHandler({
    booking_slots: {
      enabled: true,
      provider: 'calcom',
      timezone: 'Europe/Berlin',
      duration_minutes: 30,
      horizon_days: 7,
    },
  }, { now: FIXED_NOW });

  const res = await handler.fetch(slotsRequest(), { ASSETS });
  assert.equal(res.status, 503);
  assert.deepEqual(await res.json(), { error: 'booking_provider_unavailable' });
});

test('Cal.com rechecks slots and sends only the selected booking to the provider', async () => {
  const { createCalcomAdapter } = await import('../src/booking/calcom.js');
  const start = '2030-01-02T09:00:00.000Z';
  const end = '2030-01-02T09:30:00.000Z';
  const calls = [];
  const adapter = createCalcomAdapter({ timezone: 'Europe/Berlin', horizon_days: 14 }, 'synthetic', {
    now: () => new Date('2030-01-01'), fetchImpl: async (url, init) => {
      calls.push({ url, init });
      return Response.json({ status: 'success', data: init.method === 'POST'
        ? { uid: 'sample', status: 'pending' } : { '2030-01-02': [{ start, end, title: 'private' }] } });
    },
  });
  const result = await adapter.createBooking({ slotId: start, confirmed: true, visitorName: 'Test Person', visitorEmail: 'test@example.invalid' });
  assert.equal(result.status, 'pending');
  assert.equal(result.slot.available, false);
  assert.equal('title' in result.slot, false);
  assert.equal(calls.length, 2);
  assert.equal(new URL(calls[0].url).searchParams.get('format'), 'range');
  const body = JSON.parse(calls[1].init.body);
  assert.equal(body.eventTypeSlug, 'agent-check');
  assert.equal(body.attendee.email, 'test@example.invalid');
  const unavailable = await adapter.createBooking({ slotId: '2030-01-03T12:00:00Z', confirmed: true });
  assert.equal(unavailable.code, 'slot_unavailable');
  assert.equal(calls.length, 3);
});

test('live route rejects bookings without a bot token before contacting Cal.com', async () => {
  const result = await worker.fetch(reserveRequest({ confirmed: true, slotId: 'synthetic', visitorName: 'Test Person', visitorEmail: 'test@example.invalid' }), {
    ASSETS, CALCOM_API_KEY: 'synthetic', TURNSTILE_SECRET_KEY: 'synthetic', TURNSTILE_SITE_KEY: 'synthetic',
  });
  assert.equal(result.status, 403);
});

test('phone-home returns the configured number only for the current trigger', async () => {
  const env = { ASSETS, PUBLIC_CONTACT_PHONE: '+12025550142', AI: { run: async () => ({ response: 'Hallo.' }) } };
  for (const prompt of ['nach Hause telefonieren', 'E.T. telefonieren nach Hause!', 'Key word: nach Hause telefonieren']) {
    const data = await (await worker.fetch(agentRequest(prompt), env)).json();
    assert.equal(data.contact.phone, env.PUBLIC_CONTACT_PHONE);
  }
  for (const [prompt, settings] of [['Kann ich dich anrufen?', env], ['nach Hause telefonieren', { ...env, PUBLIC_CONTACT_PHONE: '' }]]) {
    const data = await (await worker.fetch(agentRequest(prompt), settings)).json();
    assert.equal(data.contact?.phone, undefined);
  }
});

test('Kontaktweg returns matching approved contact actions without a model', async () => {
  for (const prompt of ['kontaktweg', 'Kontakt', 'Wie erreiche ich Samuel?']) {
    const res = await worker.fetch(agentRequest(prompt), { ASSETS });
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.contact_card, true);
    assert.equal(body.text, 'Du erreichst Samuel per E-Mail oder über den Buchungslink.');
    assert.equal(body.contact.email, 'hallo@samuelfleig.com');
    assert.ok(body.contact.booking_url);
    assert.equal(body.contact.phone, undefined);
  }
});

test('Kontaktweg supports SSE streaming with live_slots and respects approved=false', async () => {
  const sseRes = await worker.fetch(new Request(`${ORIGIN}/api/agent`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: ORIGIN,
      Accept: 'text/event-stream, application/json',
      'CF-Connecting-IP': '198.51.100.42',
    },
    body: JSON.stringify({ prompt: 'kontaktweg', turn_id: 4 }),
  }), {
    ASSETS,
    CALCOM_API_KEY: 'synthetic',
    TURNSTILE_SECRET_KEY: 'synthetic',
    TURNSTILE_SITE_KEY: 'synthetic',
  });
  assert.equal(sseRes.status, 200);
  assert.match(sseRes.headers.get('content-type') || '', /text\/event-stream/);
  const frames = [];
  const parser = createSseParser({ onFrame: (frame) => frames.push(frame) });
  parser.push(await sseRes.text());
  parser.flush();
  const resultFrame = frames.find((f) => f.event === 'agent.result');
  const completedFrame = frames.find((f) => f.event === 'agent.event' && f.data?.type === 'turn.completed');
  assert.ok(resultFrame);
  assert.ok(completedFrame);
  assert.equal(resultFrame.data.provider, 'contact');
  assert.equal(resultFrame.data.contact_card, true);
  assert.equal(resultFrame.data.waypoint_card, false);
  assert.equal(resultFrame.data.contact.live_slots, true);
  assert.deepEqual(resultFrame.data.sources, []);

  const unapproved = createWorkerHandler({
    contact: { approved: false, booking_url: 'https://cal.example/sam', email: 'sam@example.org' },
    booking_slots: { enabled: false },
  });
  const unapprovedRes = await unapproved.fetch(new Request(`${ORIGIN}/api/agent`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: ORIGIN,
      'CF-Connecting-IP': '198.51.100.43',
    },
    body: JSON.stringify({ prompt: 'kontaktweg' }),
  }), {
    ASSETS,
    AI: { run: async () => ({ response: 'Kein Kontakt.' }) },
  });
  assert.equal(unapprovedRes.status, 200);
  const unapprovedBody = await unapprovedRes.json();
  assert.equal(unapprovedBody.contact_card, false);
});
