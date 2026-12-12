import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, mkdirSync, copyFileSync, existsSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

// No real credentials, Git refs, npm, network or Cloudflare commands in this fixture.
function simulate(mode) {
  const home = mkdtempSync(join(tmpdir(), 'af-card-'));
  const dir = join(home, 'deploy/agentfaehig-site');
  const cards = join(home, '.local/state/agentfaehig/deployments');
  mkdirSync(join(dir, 'src/knowledge'), {recursive:true});
  for (const file of ['deploy.sh','deploy-card.py']) {
    copyFileSync(join('deploy/agentfaehig-site',file), join(dir,file));
  }
  const put = (file, data) => writeFileSync(join(dir,file), data, {mode:0o700});
  put('wrangler.jsonc','"name": "agentfaehig"\n');
  put('src/worker.js','');
  put('build.sh', 'mkdir public; echo ok >public/index.html; echo \'{"chunks":[1,2],"built_at":"test"}\' >src/knowledge/chunks.json');
  put('verify-live.sh','[ "$MODE" != verify-fail ]');
  put('npm','#!/bin/sh\nexit 0');
  put('git',`#!/bin/sh
case "$1" in
rev-parse|ls-remote) echo aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa;;
branch) echo main;;
status) echo " M deploy/agentfaehig-site/src/knowledge/chunks.json";;
show) echo '{"chunks":[1,2],"built_at":"before"}';;
log) echo "Titel";;
esac`);
  if(mode==='blocked') writeFileSync(join(home,'.local'),'occupied');
  put('fake',`#!/bin/sh
set -eu
old=aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa
new=bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb
case "$1" in
deploy)
  if [ "$2" = --dry-run ]; then echo test >"$4/worker.js"; exit 0; fi
  grep -q Vorbereitet "$HOME"/.local/state/agentfaehig/deployments/*.md || exit 99
  echo "$5" >sent
  [ "$MODE" != upload-fail ];;
deployments)
  v=$old
  if [ -f sent ]; then v=$new; fi
  pct=100
  if [ "$MODE" = split ]; then pct=50; fi
  echo '{"versions":[{"percentage":' "$pct" ', "version_id":"'\"$v\"'"}]}';;
versions)
  tag=$(cat sent)
  if [ "$MODE" = foreign ]; then tag=other; fi
  echo '{"id":"'\"$new\"'","annotations":{"workers/tag":"'\"$tag\"'"}}';;
esac`);
  const result = spawnSync('bash',['deploy.sh',...(mode==='dry'?[]:['--prod'])], {
    cwd:dir, encoding:'utf8', env:{HOME:home, PATH:dir+':'+process.env.PATH, MODE:mode, WRANGLER:join(dir,'fake')}
  });
  const files = existsSync(cards)?readdirSync(cards):[];
  return {result, sent:existsSync(join(dir,'sent')), files,
    card:files.length?readFileSync(join(cards,files[0]),'utf8'):''};
}

for (const [mode, sent, expected] of [
  ['dry',false,null],['blocked',false,null],['split',false,null],
  ['upload-fail',true,/Upload unbestätigt/],['foreign',true,/Zuordnung offen/],
  ['verify-fail',true,/Live-Test ausstehend oder fehlgeschlagen/],['ok',true,/Live geprüft/]
]) test('Deploy-Karte '+mode, () => {
  const {result, sent:actual, files, card} = simulate(mode);
  assert.equal(result.status===0, mode==='dry'||mode==='ok', result.stderr);
  assert.equal(actual, sent, result.stderr);
  assert.equal(files.length, expected?1:0);
  if (expected) assert.match(card, expected);
  if (mode==='ok') {
    assert.match(card,/bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb/);
    assert.match(card,/2 Einträge/);
    assert.match(card,/nur Build-Zeitstempel/);
  }
});
