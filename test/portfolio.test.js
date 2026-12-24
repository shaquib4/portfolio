import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {steps} from '../site/steps.js';

const html = readFileSync(new URL('../index.html',import.meta.url),'utf8');

test('the graphic and its controls do not replace the main content', () => {
  assert.match(html, /id="main"/);
  assert.match(html, /id="work"/);
  assert.match(html, /id="experience"/);
  assert.match(html, /class="static-plot"/);
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
});
test('workflow buttons match all three steps', () => {
  const indices = [...html.matchAll(/data-step="(\d+)"/g)].map(m=>Number(m[1]));
  assert.deepEqual(indices,steps.map((_,i)=>i));
  assert.equal(new Set(steps).size,3);
});
test('links and career positioning match the public profiles', () => {
  assert.ok(html.includes('https://github.com/shaquib4/Localzes'));
  assert.ok(html.includes('https://www.linkedin.com/in/mohd-shaquib-khan-7bb795202/'));
  assert.match(html,/Building @ NeuroCoach/);
  assert.match(html,/working toward putting AI into real workflows/);
  assert.match(html,/Analyst Developer at FNZ/);
});
test('the new work is featured without a repository link for Site Payment Tracker', () => {
  const ledger = html.match(/<article class="work-card ledger">([\s\S]*?)<\/article>/)?.[1];
  assert.ok(ledger?.includes('Site Payment Tracker'));
  assert.doesNotMatch(ledger,/<a\s/);
  assert.match(html,/<h3>NeuroCoach<\/h3>/);
  assert.doesNotMatch(html,/<h3>This portfolio<\/h3>/);
});
test('the Signal Room has a pause control and a static fallback', () => {
  assert.match(html,/The Signal Room/);
  assert.match(html,/id="motion" type="button" hidden/);
  assert.match(html,/id="orbit-hint"/);
});

test('the guided demo and reading progress enhance rather than replace content', () => {
  assert.match(html, /id="run-sequence" type="button" hidden/);
  assert.match(html, /class="reading-progress" aria-hidden="true"/);
  const css = readFileSync(new URL('../site/portfolio.css',import.meta.url),'utf8');
  assert.match(css,/prefers-reduced-motion:no-preference/);
});
