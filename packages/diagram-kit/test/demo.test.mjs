// Runs examples/vanilla.html (with the IIFE bundle) in the minimal DOM and clicks its controls.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { El, parse, installGlobals } from './dom-shim.mjs';

test('vanilla example runs: render, attach, tour, implicit, theme', () => {
  const { flush } = installGlobals();
  const html = fs.readFileSync(new URL('../examples/vanilla.html', import.meta.url), 'utf8');
  const doc = new El('html'); parse(html.replace(/<script[\s\S]*?<\/script>/g, ''), doc);
  const body = doc.querySelector('body');
  globalThis.document = { body, getElementById: id => doc.querySelector('#' + id), querySelector: s => doc.querySelector(s), createElement: t => new El(t) };
  globalThis.window = globalThis;
  (0, eval)(fs.readFileSync(new URL('../dist/diagram-kit.iife.js', import.meta.url), 'utf8'));
  const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n');
  (0, eval)(inline);
  flush();
  const $ = id => doc.querySelector('#' + id);
  assert.equal($('title').textContent, 'Data Pipeline on AWS');
  assert.equal(doc.querySelectorAll('.sdk-node').length, 18);
  $('next').onclick(); $('next').onclick();
  assert.equal($('step').textContent, '2 / 9');
  assert.equal(doc.querySelector('.sdk-edge[data-id="cf>apigw"]').getAttribute('data-state'), 'selected');
  assert.ok(!$('detail').hidden);
  $('imp').onclick({ target: $('imp') });
  assert.ok(doc.querySelector('svg.sdk-diagram').hasAttribute('data-show-implicit'));
  $('theme').onclick({ target: $('theme') });
  assert.equal(doc.querySelector('svg.sdk-diagram').getAttribute('data-theme'), 'light');
});
