// Unit tests for the adaptive quality governor inside projects/hero.js (run: node --test tests/).
// The governor is a pure function between the hero-governor markers; it is pulled out of the bundle and
// driven with a simple frame-pacing model (vsync, the tier's frame cap, and a GPU cost per frame).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../projects/hero.js', import.meta.url), 'utf8');
const m = /\/\*hero-governor:start\*\/([\s\S]*?)\/\*hero-governor:end\*\//.exec(src);
assert.ok(m, 'governor markers present in projects/hero.js');
const heroGovernor = new Function(m[1] + '\nreturn heroGovernor;')();

const CAP30 = 1000 / 31; // low / medium tiers: Z.cap = 1/31 s
const STEPS = 5;         // e.g. reflection, bloom, three pixel-ratio cuts

// Mirrors the render loop in Wi(): rAF fires on vsync; a frame renders once 0.9 x cap has passed since the
// last render (unless the governor asks for an idle frame while measuring); a rendered frame that costs more
// GPU time than one vsync delays the next rAF.
function run({ seconds, hz, capMs = 0, cost, hitch, gov = heroGovernor({ capMs, steps: STEPS }) }) {
  const vs = 1000 / hz, levels = [], changes = [];
  let t = 0, lastRaf = 0, lastRender = 0;
  while (t < seconds * 1000) {
    const idle = lastRaf ? gov.raf(t - lastRaf) : false;
    lastRaf = t;
    let next = t + vs;
    if (!lastRender) lastRender = t;
    else if (idle) { /* the loop leaves this frame idle */ }
    else if (t - lastRender >= 0.9 * capMs) {
      const before = gov.level, lv = gov.frame(t - lastRender);
      if (lv !== before) changes.push({ t: t / 1000, from: before, to: lv });
      lastRender = t;
      const c = cost(lv, t / 1000);
      next = t + vs * Math.max(1, Math.ceil(c / vs - 1e-9));
    }
    if (hitch) next += hitch(t / 1000, next / 1000) || 0;
    levels.push(gov.level);
    t = next;
  }
  return { gov, levels, changes, final: gov.level };
}
const flat = ms => () => ms;

test('iPhone Low Power Mode (30 Hz) on the 30 fps phone tier keeps every effect', () => {
  const r = run({ seconds: 600, hz: 30, capMs: CAP30, cost: flat(22) });
  assert.equal(r.changes.length, 0, JSON.stringify(r.changes));
  assert.ok(Math.abs(r.gov.base - 1000 / 30) < 1, 'measured the 30 Hz interval as the baseline');
});

test('30 fps tier cap on a 60 Hz phone keeps every effect', () => {
  const r = run({ seconds: 600, hz: 60, capMs: CAP30, cost: flat(14) });
  assert.equal(r.changes.length, 0, JSON.stringify(r.changes));
});

test('Low Power Mode on the uncapped desktop tier is treated as a cap, not as overload', () => {
  const r = run({ seconds: 600, hz: 30, capMs: 0, cost: flat(12) });
  assert.equal(r.changes.length, 0, JSON.stringify(r.changes));
});

test('90, 120 and 144 Hz screens stay put', () => {
  for (const hz of [90, 120, 144]) {
    const r = run({ seconds: 300, hz, capMs: 0, cost: flat(1000 / hz - 1) });
    assert.equal(r.changes.length, 0, hz + ' Hz: ' + JSON.stringify(r.changes));
    const r2 = run({ seconds: 300, hz, capMs: CAP30, cost: flat(10) });
    assert.equal(r2.changes.length, 0, hz + ' Hz capped: ' + JSON.stringify(r2.changes));
  }
});

test('a high-refresh screen that only manages ~70 fps is not punished', () => {
  const r = run({ seconds: 300, hz: 144, capMs: 0, cost: flat(13) });
  assert.equal(r.changes.length, 0, JSON.stringify(r.changes));
});

test('real GPU overload sheds one step at a time, in order, and settles where frames fit', () => {
  // per-level frame cost on a 60 Hz phone with the 30 fps cap: levels 0-1 miss the cap, level 2 fits
  const costs = [40, 36, 30, 22, 15, 10];
  const r = run({ seconds: 600, hz: 60, capMs: CAP30, cost: lv => costs[lv] });
  const drops = r.changes.filter(c => c.to > c.from);
  assert.deepEqual(drops.slice(0, 2).map(c => [c.from, c.to]), [[0, 1], [1, 2]]);
  for (const c of r.changes) assert.equal(Math.abs(c.to - c.from), 1, 'one step per change');
  assert.equal(r.final, 2);
  assert.ok(Math.max(...r.levels) <= 2, 'never sheds more than needed');
  assert.ok(r.changes.length <= 4, 'at most one retry of the step it could not afford: ' + JSON.stringify(r.changes));
  assert.ok(r.changes.every(c => c.t < 120), 'stable after the first two minutes: ' + JSON.stringify(r.changes));
});

test('overload from the very first frame on the desktop tier still sheds', () => {
  const costs = [45, 30, 15, 12, 10, 9];
  const r = run({ seconds: 120, hz: 60, capMs: 0, cost: lv => costs[lv] });
  assert.ok(r.final >= 2, 'stepped down to a level that fits: ' + JSON.stringify(r.changes));
  assert.ok(Math.abs(r.gov.base - 1000 / 60) < 0.5, 'a 22 fps start is not mistaken for a display cap');
});

test('overload while in Low Power Mode (30 Hz) still sheds', () => {
  const costs = [50, 50, 28, 20, 15, 10];
  const r = run({ seconds: 120, hz: 30, capMs: CAP30, cost: lv => costs[lv] });
  assert.equal(r.final, 2, JSON.stringify(r.changes));
});

test('recovers every step after a temporary slowdown', () => {
  const r = run({ seconds: 300, hz: 60, capMs: 0, cost: (lv, s) => (s > 10 && s < 30 ? 45 : 10) });
  assert.ok(Math.max(...r.levels) >= 2, 'shed during the slowdown');
  assert.equal(r.final, 0, 'back to the starting level: ' + JSON.stringify(r.changes));
  assert.ok(Math.min(...r.levels) >= 0, 'never above the starting tier');
});

test('no oscillation: a step shed twice stays off for the session', () => {
  // level 0 just misses the frame budget, level 1 fits comfortably
  const r = run({ seconds: 1800, hz: 60, capMs: 0, cost: lv => (lv === 0 ? 24 : 12) });
  const ups = r.changes.filter(c => c.to < c.from);
  assert.equal(ups.length, 1, 'one retry only: ' + JSON.stringify(r.changes));
  assert.equal(r.final, 1);
  assert.ok(r.changes.every(c => c.t < 60), JSON.stringify(r.changes));
});

test('noisy borderline load changes level only a bounded number of times', () => {
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const r = run({ seconds: 1800, hz: 60, capMs: 0, cost: lv => (rnd() < 0.35 - 0.06 * lv ? 30 : 12) });
  assert.ok(r.changes.length <= 2 * STEPS, JSON.stringify(r.changes));
  assert.ok(r.changes.every(c => c.t < 1200), 'settles: ' + JSON.stringify(r.changes));
});

test('single long frames (shader compile, hitches, tab switch) are ignored', () => {
  const r = run({
    seconds: 600, hz: 60, capMs: 0, cost: flat(9),
    hitch: (s, n) => (Math.floor(n / 5) > Math.floor(s / 5) ? 300 : Math.floor(n / 3) > Math.floor(s / 3) ? 120 : (s < 100 && n >= 100 ? 8000 : 0)),
  });
  assert.equal(r.changes.length, 0, JSON.stringify(r.changes));
});

test('slow frames during the start-up grace period do not count', () => {
  const r = run({ seconds: 60, hz: 60, capMs: CAP30, cost: (lv, s) => (s < 1.8 ? 90 : 14) });
  assert.equal(r.changes.length, 0, JSON.stringify(r.changes));
});

test('pause() gives a settle period before judging again', () => {
  const gov = heroGovernor({ capMs: 0, steps: STEPS });
  for (let i = 0; i < 300; i++) gov.raf(1000 / 60);          // grace + warm-up
  for (let i = 0; i < 60; i++) gov.frame(1000 / 60);
  gov.pause();
  for (let i = 0; i < 100; i++) { gov.raf(1000 / 60); gov.frame(40); } // ~1.7 s of slow frames right after returning
  assert.equal(gov.level, 0);
});

test('never sheds more steps than exist', () => {
  const r = run({ seconds: 300, hz: 60, capMs: 0, cost: flat(80), gov: heroGovernor({ capMs: 0, steps: 2 }) });
  assert.equal(r.final, 2);
});
