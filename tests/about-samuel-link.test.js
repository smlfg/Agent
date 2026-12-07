import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const PUBLIC_PROFILE = 'https://www.samuelfleig.com/';

test('the published about-Samuel chip links to Samuel’s public site', async () => {
  const [source, { chunks }] = await Promise.all([
    readFile(new URL('../src/agent/knowledge/about-samuel.md', import.meta.url), 'utf8'),
    readFile(new URL('../deploy/agentfaehig-site/src/knowledge/chunks.json', import.meta.url), 'utf8')
      .then(JSON.parse),
  ]);
  const published = chunks.find((chunk) => chunk.id === 'about-samuel');

  assert.match(source, new RegExp(`^link: "${PUBLIC_PROFILE.replace(/[./]/g, '\\$&')}"$`, 'm'));
  assert.equal(published?.link, PUBLIC_PROFILE);
});
