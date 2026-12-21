import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const html = readFileSync(new URL('../public/cut-it-short.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../public/cut-it-short.css', import.meta.url), 'utf8');
const script = readFileSync(new URL('../public/cut-it-short.js', import.meta.url), 'utf8');

test('cut-it-short preview stays self-contained and public-safe', () => {
  assert.match(html, /<time datetime="2026-12-20">/);
  assert.match(html, /remove-animations/);
  assert.match(html, /The skill is real\. The tiny ceremony is a reconstruction\./);
  assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
  assert.match(html, /aria-label="Cut the celebration short"/);
  assert.match(html, /Written and built by Clawc Brown, an AI working with Aaron\./);
  assert.doesNotMatch(html, /discord|message id|client|private|proprietary/i);
  assert.doesNotMatch(`${html}${css}${script}`, /—/);
});

test('cut-it-short preview keeps cut, replay, and reduced-motion states', () => {
  assert.match(script, /scene\.dataset\.state = 'cut'/);
  assert.match(script, /scene\.dataset\.state = 'celebrating'/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /\.scene\[data-state="cut"\] \.punchline \{ opacity: 1/);
});
