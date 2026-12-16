import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (relative) => readFileSync(new URL(relative, import.meta.url), 'utf8');

test('agentfähig.de hat eine eigene Datenschutzseite mit KI-Chat-Anker und Zählungs-Abschnitt', () => {
  const page = read('../../../src/datenschutz-agentfaehig.html');
  assert.match(page, /<html lang="de">/);
  assert.match(page, /<h2 id="ki-chat">/);
  assert.match(page, /<h2>3a\. Serverseitige Zählung auf agentfähig\.de<\/h2>/);
  assert.match(page, /Wenn Sie dem Agenten auf agentfähig\.de schreiben, zählt unser Server einzelne Ereignisse/);
  assert.match(page, /<li>agentfähig\.de \(xn--agentfhig-02a\.de\)<\/li>/);
  assert.doesNotMatch(page, /<li>www\.human-agent-interface\.com<\/li>/);
  assert.match(page, /Samuel David Fleig/);
  assert.doesNotMatch(page, /<form|<script/);
});

test('build biegt /datenschutz/ nicht mehr auf human-agent-interface.com um, Impressum bleibt auf HAI', () => {
  const build = read('../build.sh');
  assert.doesNotMatch(build, /s#href="\/datenschutz\/"#href="https:\/\/www\.human-agent-interface\.com/);
  assert.match(build, /cp "\$ROOT\/src\/datenschutz-agentfaehig\.html" "\$OUT\/datenschutz\/index\.html"/);
  assert.match(build, /s#href="\/impressum\/"#href="https:\/\/www\.human-agent-interface\.com\/impressum\/"#/);
});

test('KI-Hinweis der Living Surface zeigt auf die eigene Datenschutzseite', () => {
  const html = read('../../../src/living-surface.html');
  assert.match(html, /href="\/datenschutz\/#ki-chat"/);
  assert.doesNotMatch(html, /human-agent-interface\.com\/datenschutz/);
});
