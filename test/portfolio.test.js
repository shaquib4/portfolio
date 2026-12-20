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
