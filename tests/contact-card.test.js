import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { normalizeContact, renderContactCard } from '../src/conversation/contact-card.js';
import { createAgentChain } from '../src/agent/chain.js';
import { createRemoteAgent } from '../src/agent/remoteAgent.js';
import { createAdaptiveAgent } from '../src/surface/surface-adapter.js';
import { createSurfaceStore } from '../src/surface/surface-state.js';

function fakeDoc() {
  return {
    createElement(tag) {
      return {
        tag,
        className: '',
        textContent: '',
        attributes: {},
        children: [],
        setAttribute(name, value) { this.attributes[name] = value; },
        append(...nodes) { this.children.push(...nodes); },
      };
    },
  };
}

function findByClass(node, className) {
  if (!node || typeof node !== 'object') return [];
  const matches = String(node.className || '').split(/\s+/).includes(className) ? [node] : [];
  for (const child of node.children || []) {
    matches.push(...findByClass(child, className));
  }
  return matches;
}

test('normalizeContact accepts http(s) booking_url and valid email', () => {
  assert.deepEqual(
    normalizeContact({
      booking_url: 'https://cal.example/samuel',
      email: 'hallo@example.org',
    }),
    {
      bookingUrl: 'https://cal.example/samuel',
      email: 'hallo@example.org',
      preview: false,
    },
  );
});

test('normalizeContact rejects unsafe URLs and invalid emails', () => {
  const unsafe = [
    'javascript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    '/relative/book',
    '//evil.example/book',
    'mailto:samuel@example.org',
  ];
  for (const booking_url of unsafe) {
    assert.equal(normalizeContact({ booking_url, email: 'bad-email' }), null, booking_url);
  }
  assert.equal(normalizeContact(null), null);
  assert.equal(normalizeContact({}), null);
  assert.equal(normalizeContact({ booking_url: '   ', email: 'samuel@' }), null);
});

test('renderContactCard builds links safely using textContent and no innerHTML', () => {
  const doc = fakeDoc();
  const card = renderContactCard(doc, {
    booking_url: 'https://example.org/book',
    email: 'samuel@example.org',
  }, { lang: 'de' });

  assert.equal(card.tag, 'aside');
  assert.equal(card.className, 'contact-card');
  assert.equal(card.attributes['aria-label'], 'Kontakt');

  const actions = findByClass(card, 'contact-card-action');
  assert.equal(actions.length, 2);
  assert.equal(actions[0].tag, 'a');
  assert.equal(actions[0].attributes.href, 'https://example.org/book');
  assert.equal(actions[0].attributes.target, '_blank');
  assert.equal(actions[0].attributes.rel, 'noopener noreferrer');
  assert.equal(actions[0].textContent, 'Kostenloser Fit-Call · 20 Min');

  assert.equal(actions[1].tag, 'a');
  assert.equal(actions[1].attributes.href, 'mailto:samuel@example.org');
  assert.equal(actions[1].textContent, 'samuel@example.org');
  assert.equal(findByClass(card, 'contact-card-badge').length, 0);
});

test('renderContactCard shows preview badge and note when preview is true', () => {
  const card = renderContactCard(fakeDoc(), {
    booking_url: 'https://example.invalid/preview',
    preview: true,
  }, { lang: 'en' });

  assert.equal(card.attributes['aria-label'], 'Contact');
  const [badge] = findByClass(card, 'contact-card-badge');
  const [note] = findByClass(card, 'contact-card-note');
  assert.equal(badge.textContent, 'Preview');
  assert.match(note.textContent, /Local preview/i);
});

test('contact and contact_card survive remoteAgent, chain, and surfaceAdapter', async () => {
  const contact = {
    booking_url: 'https://example.org/meet',
    email: 'samuel@example.org',
  };
  const remote = createRemoteAgent({
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({ text: 'Gerne.', contact_card: true, contact }),
    }),
  });
  const agent = createAdaptiveAgent({
    innerAgent: createAgentChain([remote]),
    surfaceStore: createSurfaceStore(),
  });
  const result = await agent.respond('Kann ich einen Termin buchen?');
  assert.equal(result.contact_card, true);
  assert.deepEqual(result.contact, contact);
});

test('conversation renders contact card only inside onDone after answer and chips', () => {
  const code = readFileSync(new URL('../src/conversation/conversation.js', import.meta.url), 'utf8');
  const done = code.slice(code.indexOf('onDone() {'), code.indexOf('typewriter.start()'));
  assert.match(done, /renderContactCard\(doc, result\?\.contact/);
  assert.match(done, /\(chips \?\? answerEl\)\.after\(card\)/);
});
