import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  COLOR_COUNT,
  COLOR_LEXICON,
  contrastRatio,
  deriveCustomColorPalette,
  hasColorIntent,
  parseColorIntent,
  parseHex,
} from '../src/surface/color-lexicon.js';
import { createSurfaceStore } from '../src/surface/surface-state.js';
import { createAdaptiveAgent, parseAdaptationIntent } from '../src/surface/surface-adapter.js';
import { mountSurfaceProjector, projectSurfaceState } from '../src/surface/surface-projector.js';

function createFakeRoot() {
  const styles = new Map();
  const attrs = {};
  return {
    dataset: {},
    style: {
      setProperty(k, v) { styles.set(k, String(v)); },
      removeProperty(k) { styles.delete(k); },
      getPropertyValue(k) { return styles.get(k) ?? ''; },
    },
    setAttribute(k, v) { attrs[k] = String(v); },
    getAttribute(k) { return attrs[k] ?? null; },
    styles,
  };
}

test('COLOR_LEXICON provides >= 200 color words and every word passes WCAG AA on both gradient stops', () => {
  assert.ok(COLOR_COUNT >= 200, `expected >= 200 colors, got ${COLOR_COUNT}`);

  for (const word of Object.keys(COLOR_LEXICON)) {
    const parsed = parseColorIntent(`mach ${word}`);
    assert.ok(parsed, `failed to parse "mach ${word}"`);
    assert.match(parsed.primaryHex, /^#[0-9A-F]{6}$/);
    assert.match(parsed.secondaryHex, /^#[0-9A-F]{6}$/);

    const pal = deriveCustomColorPalette(parsed.primaryHex, parsed.secondaryHex, {
      visualIntensity: parsed.visualIntensity,
      contrast: 0.58,
    });

    for (const stop of [pal.bgStart, pal.bgEnd]) {
      const cText = contrastRatio(pal.textRgb, stop);
      const cMuted = contrastRatio(pal.mutedRgb, stop);
      const cPrompt = contrastRatio(pal.promptRgb, stop);
      assert.ok(cText >= 4.5, `${word}: text contrast ${cText.toFixed(2)} < 4.5`);
      assert.ok(cMuted >= 4.5, `${word}: muted contrast ${cMuted.toFixed(2)} < 4.5`);
      assert.ok(cPrompt >= 4.5, `${word}: prompt contrast ${cPrompt.toFixed(2)} < 4.5`);
    }
  }
});

test('modifiers, German inflections, two-color combos, and hex codes resolve accurately', () => {
  const cases = [
    ['mach hellblau', '#60A5FA'],
    ['mach dunkel blau', null],
    ['pastell grün', null],
    ['neon pink', null],
    ['tiefes rot', null],
    ['dark teal', null],
    ['light lavender', null],
    ['hell-grün', null],
    ['blauer hintergrund bitte', '#2563EB'],
    ['grünes design', '#16A34A'],
    ['roten look', '#DC2626'],
    ['weiße oberfläche', '#F8FAFC'],
    ['etwas bläulich', '#2563EB'],
    ['orangene farbe', '#F97316'],
    ['türkise fläche', '#14B8A6'],
    ['mach #3b82f6', '#3B82F6'],
    ['farbe #f0a', '#FF00AA'],
  ];

  for (const [utterance, expectedPrimary] of cases) {
    const parsed = parseColorIntent(utterance);
    assert.ok(parsed, `expected color intent for "${utterance}"`);
    if (expectedPrimary) {
      assert.equal(parsed.primaryHex, expectedPrimary, utterance);
    }
  }

  const twoColors = parseColorIntent('mach blau und gold');
  assert.ok(twoColors);
  assert.equal(twoColors.primaryHex, '#2563EB');
  assert.equal(twoColors.secondaryHex, '#D97706');

  const hyphenCombo = parseColorIntent('rot-schwarz');
  assert.ok(hyphenCombo);
  assert.equal(hyphenCombo.primaryHex, '#DC2626');
  assert.equal(hyphenCombo.secondaryHex, '#111317');

  const mitCombo = parseColorIntent('lila mit türkis');
  assert.ok(mitCombo);
  assert.equal(mitCombo.primaryHex, '#9333EA');
  assert.equal(mitCombo.secondaryHex, '#14B8A6');
});

test('dark colors produce dark WCAG-AA surfaces with isDark=true', () => {
  for (const word of ['schwarz', 'dunkelblau', 'anthrazit', 'bordeaux', 'dunkelgrün', 'dunkel blau']) {
    const parsed = parseColorIntent(`mach ${word}`);
    assert.ok(parsed, word);
    const pal = deriveCustomColorPalette(parsed.primaryHex, parsed.secondaryHex);
    assert.equal(pal.isDark, true, `expected ${word} to be dark`);
    assert.ok(contrastRatio(pal.textRgb, pal.bgStart) >= 5.0, word);
    assert.ok(contrastRatio(pal.textRgb, pal.bgEnd) >= 5.0, word);
  }
});

test('regression: "mach bunt" followed by "mach blau" switches to blue and sets matching --dark-bg', async () => {
  const store = createSurfaceStore();
  const root = createFakeRoot();
  const projector = mountSurfaceProjector({ surfaceStore: store, root });
  const agent = createAdaptiveAgent({
    innerAgent: { async respond() { return { text: 'Ist angepasst.', dev: false }; } },
    surfaceStore: store,
    projector,
  });

  await agent.respond('mach bunt');
  assert.equal(store.getState().atmosphere.background, 'vivid');
  assert.equal(root.dataset.surfaceBackground, 'vivid');

  await agent.respond('mach blau');
  assert.equal(store.getState().atmosphere.background, 'custom');
  assert.equal(store.getState().atmosphere.primaryColor, '#2563EB');
  assert.equal(root.dataset.surfaceBackground, 'custom');

  const bgStart = parseHex(root.styles.get('--bg-start'));
  const darkBg = parseHex(root.styles.get('--dark-bg'));
  const skinMid = parseHex(root.styles.get('--surface-skin'));
  assert.ok(bgStart && bgStart[2] > bgStart[0], `expected blue --bg-start, got ${root.styles.get('--bg-start')}`);
  assert.ok(darkBg && darkBg[2] > darkBg[0], `expected blue --dark-bg eyelid, got ${root.styles.get('--dark-bg')}`);
  assert.ok(skinMid && skinMid[2] > skinMid[0], `expected blue --surface-skin eyelid, got ${root.styles.get('--surface-skin')}`);
  assert.notEqual(root.styles.get('--surface-skin'), '#E6D4BB');
});

test('regression: active bones from "überrasch mich" are cleared on "mach blau" and "mach dunkel blau" is not hijacked by Nocturne', async () => {
  const store = createSurfaceStore();
  const root = createFakeRoot();
  const projector = mountSurfaceProjector({ surfaceStore: store, root });
  const agent = createAdaptiveAgent({
    innerAgent: { async respond() { return { text: 'Geändert.', dev: false }; } },
    surfaceStore: store,
    projector,
  });

  await agent.respond('überrasch mich');
  assert.equal(root.dataset.bonesActive, 'true');

  await agent.respond('mach blau');
  assert.equal(root.dataset.bonesActive, undefined);
  assert.equal(store.getState().atmosphere.background, 'custom');
  assert.equal(store.getState().atmosphere.primaryColor, '#2563EB');

  await agent.respond('mach dunkel blau');
  assert.equal(store.getState().atmosphere.background, 'custom');
  assert.equal(root.dataset.bonesActive, undefined);
  assert.equal(root.dataset.surfaceDark, 'true');
  const darkBlue = parseHex(root.styles.get('--bg-start'));
  assert.ok(darkBlue && darkBlue[2] > darkBlue[0], `expected dark blue --bg-start, got ${root.styles.get('--bg-start')}`);
});

test('false-positive guard rejects everyday sentences with ambiguous nouns, ton, iris, and factual questions', () => {
  const nonColorInputs = [
    'Ich trinke Kaffee',
    'Ich mag Schokolade',
    'Schau dir die Iris an',
    'Mach den Ton aus',
    'Ohne Ton bitte',
    'Wer hat dich gebaut?',
    'Was ist HAI?',
    'Das ist Gold wert',
  ];

  for (const input of nonColorInputs) {
    assert.equal(parseColorIntent(input), null, `unexpected color match for "${input}"`);
    assert.equal(hasColorIntent(input), false, `unexpected hasColorIntent for "${input}"`);
    const intent = parseAdaptationIntent(input, createSurfaceStore().getState());
    assert.equal(intent.action, 'none', `unexpected adaptation action for "${input}"`);
  }

  // Short direct ambiguous wishes still work
  assert.ok(parseColorIntent('lachs'));
  assert.ok(parseColorIntent('mach gold'));
  assert.ok(parseColorIntent('in koralle'));
  assert.ok(parseColorIntent('pistazie bitte'));

  // Plain projectSurfaceState custom check
  const projected = projectSurfaceState({
    ...createSurfaceStore().getState(),
    atmosphere: {
      primaryColor: '#DC2626',
      secondaryColor: '#111317',
      background: 'custom',
      contrast: 0.6,
      visualIntensity: 0.78,
    },
  });
  const redBg = parseHex(projected.variables['--bg-start']);
  assert.ok(redBg && redBg[0] > redBg[2]);
});
