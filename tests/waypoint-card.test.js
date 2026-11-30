import { test } from 'node:test';
import assert from 'node:assert/strict';

import { normalizeWaypoint, renderWaypointCard } from '../src/conversation/waypoint-card.js';
import { detectCardLanguage } from '../src/conversation/conversation.js';
import { createRemoteAgent } from '../src/agent/remoteAgent.js';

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

test('normalizeWaypoint accepts http(s) URLs and normalizes fields', () => {
  assert.deepEqual(
    normalizeWaypoint({
      kind: 'read_more',
      id: 'gh-agent',
      waypoint: 'what-this-is',
      title: 'Agentfähig auf GitHub',
      url: 'https://github.com/smlfg/Agent',
    }),
    {
      kind: 'read_more',
      id: 'gh-agent',
      waypoint: 'what-this-is',
      title: 'Agentfähig auf GitHub',
      url: 'https://github.com/smlfg/Agent',
    },
  );
});

test('normalizeWaypoint rejects unsafe or missing URLs', () => {
  for (const url of ['javascript:alert(1)', 'data:text/html,hi', '/relative', '//evil.example/a', 'mailto:a@b.de', '']) {
    assert.equal(normalizeWaypoint({ title: 'Bad', url }), null, url);
  }
  assert.equal(normalizeWaypoint(null), null);
  assert.equal(normalizeWaypoint([]), null);
});

test('renderWaypointCard renders safe German and English cards via textContent', () => {
  const deCard = renderWaypointCard(fakeDoc(), {
    id: 'gh-agent',
    waypoint: 'what-this-is',
    title: 'Agentfähig <script>alert(1)</script>',
    url: 'https://github.com/smlfg/Agent',
  }, { lang: 'de' });
  assert.ok(deCard);
  assert.equal(deCard.attributes['aria-label'], 'Reinlesen');
  assert.equal(findByClass(deCard, 'waypoint-card-label')[0].textContent, 'Reinlesen · Was ist das?');
  const deLink = findByClass(deCard, 'waypoint-card-action')[0];
  assert.equal(deLink.attributes.href, 'https://github.com/smlfg/Agent');
  assert.equal(deLink.attributes.target, '_blank');
  assert.equal(deLink.attributes.rel, 'noopener noreferrer');
  assert.equal(deLink.textContent, 'Agentfähig <script>alert(1)</script>');

  const enCard = renderWaypointCard(fakeDoc(), {
    id: 'about-samuel',
    waypoint: 'creator',
    title: 'About Samuel',
    url: 'https://samuelfleig.com',
  }, { lang: 'en' });
  assert.ok(enCard);
  assert.equal(enCard.attributes['aria-label'], 'Read more');
  assert.equal(findByClass(enCard, 'waypoint-card-label')[0].textContent, 'Read more · About Samuel');
});

test('createRemoteAgent forwards waypoint_card and waypoint from server payload', async () => {
  const agent = createRemoteAgent({
    endpoint: 'https://example.test/api/agent',
    fetchImpl: async () => new Response(JSON.stringify({
      text: 'Agentfähig ist ein Human-Agent Interface.',
      provider: 'minimax',
      model: 'MiniMax-M3.1-Flash',
      sources: [{ id: 'gh-agent', title: 'Agentfähig', link: 'https://github.com/smlfg/Agent' }],
      contact_card: false,
      waypoint_card: true,
      waypoint: {
        kind: 'read_more',
        id: 'gh-agent',
        waypoint: 'what-this-is',
        title: 'Agentfähig',
        url: 'https://github.com/smlfg/Agent',
      },
      coverage: 'GIVEN',
    }), { status: 200, headers: { 'Content-Type': 'application/json' } }),
  });

  const res = await agent.respond('Was ist Agentfähig?');
  assert.equal(res.waypoint_card, true);
  assert.deepEqual(res.waypoint, {
    kind: 'read_more',
    id: 'gh-agent',
    waypoint: 'what-this-is',
    title: 'Agentfähig',
    url: 'https://github.com/smlfg/Agent',
  });
});

test('detectCardLanguage matches answer language first and falls back to prompt only when answer is neutral', () => {
  assert.equal(
    detectCardLanguage('Was ist Agentfähig?', 'Agentfähig means the page itself — a living interface.'),
    'en',
  );
  assert.equal(
    detectCardLanguage('What is Agentfähig?', 'Agentfähig ist ein lebendiges Human-Agent Interface.'),
    'de',
  );
  assert.equal(detectCardLanguage('Was ist Agentfähig?', 'OK.'), 'de');
  assert.equal(detectCardLanguage('What is Agentfähig?', 'OK.'), 'en');
});
