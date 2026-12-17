// attachDiagram on server-rendered markup, in a minimal DOM.
import test from 'node:test';
import assert from 'node:assert/strict';
import { El, parse, installGlobals } from './dom-shim.mjs';
import { renderAwsDiagram, dataPipelineSample, attachDiagram } from '../dist/index.js';

const { flush } = installGlobals();
function mount() {
  const host = new El('div');
  parse(renderAwsDiagram(dataPipelineSample), host);
  const changes = [];
  const ctl = attachDiagram(host, { onSelect: s => changes.push(s) });
  return { host, ctl, changes, svg: host.querySelector('svg.sdk-diagram') };
}
const card = (host, id) => host.querySelector(`.sdk-node[data-id=${id}]`);
const ptr = (svg, el) => { svg.dispatch('pointermove', { target: el }); svg.dispatch('pointerdown', { target: el, button: 0, clientX: 5, clientY: 5, pointerId: 1 }); svg.dispatch('pointerup', { target: el }); };

test('fit sets a camera transform', () => {
  const { host } = mount();
  assert.match(host.querySelector('.sdk-world').getAttribute('transform'), /^translate\([-\d.]+ [-\d.]+\) scale\([\d.]+\)$/);
});

test('hover marks only the element under the pointer', () => {
  const { host, svg } = mount();
  svg.dispatch('pointermove', { target: card(host, 'sqs').querySelector('.sdk-card') });
  assert.ok(card(host, 'sqs').hasAttribute('data-hover'));
  assert.equal(host.querySelectorAll('[data-hover]').length, 1);
  assert.equal(card(host, 'dlq').getAttribute('data-state'), 'rest');
});

test('click selects, connects neighbours, dims the rest; click again clears', () => {
  const { host, svg, changes } = mount();
  ptr(svg, card(host, 'sqs').querySelector('.sdk-card'));
  assert.deepEqual(changes.at(-1), { kind: 'node', id: 'sqs' });
  assert.equal(card(host, 'sqs').getAttribute('data-state'), 'selected');
  assert.equal(card(host, 'dlq').getAttribute('data-state'), 'connected');
  assert.equal(card(host, 'client').getAttribute('data-state'), 'dimmed');
  assert.equal(host.querySelector('.sdk-edge[data-id="sqs>dlq"]').getAttribute('data-state'), 'connected');
  assert.ok(host.querySelector('.sdk-edge[data-id="kms>sqs"]').hasAttribute('data-visible'), 'implicit line shows when its end is selected');
  ptr(svg, card(host, 'sqs').querySelector('.sdk-card'));
  assert.equal(changes.at(-1), null);
  assert.equal(card(host, 'client').getAttribute('data-state'), 'rest');
});

test('controller API', () => {
  const { host, ctl, svg } = mount();
  ctl.select({ kind: 'edge', id: 'sqs>dpa' });
  assert.equal(host.querySelector('.sdk-edge[data-id="sqs>dpa"]').getAttribute('data-state'), 'selected');
  assert.equal(card(host, 'dpa').getAttribute('data-state'), 'connected');
  ctl.setTheme('light'); assert.equal(svg.getAttribute('data-theme'), 'light');
  ctl.setShowImplicit(true); assert.ok(svg.hasAttribute('data-show-implicit'));
  const k = ctl.getZoom(); ctl.zoomBy(1.25); flush(); assert.ok(ctl.getZoom() > k);
  svg.dispatch('keydown', { key: 'Escape', target: svg }); assert.equal(ctl.getSelection(), null);
  ctl.destroy();
});
