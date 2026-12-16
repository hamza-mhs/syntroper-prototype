/* Preview tabs: which sample, which preset, and the toolbar each one gets. */
(function () {
const esc = DK.esc;

/* ---------- AWS infrastructure ---------- */
const AWS = { imp: false, step: -1 };
DK.tab({
  id: 'aws', label: 'AWS infrastructure', preset: 'aws',
  title: 'Data Pipeline on AWS', sub: 'Workloads · infrastructure · eu-west-1, 2 Availability Zones, 18 resources',
  spec: () => DK.SAMPLES.aws,
  tools: () => `<button data-act="imp" class="${AWS.imp ? 'on' : ''}">Show logs and keys</button><span class="div"></span>`
    + `<span class="lab">Follow an order</span><button data-act="step" data-arg="-1" aria-label="Previous hop">‹</button><span class="step">${AWS.step < 0 ? '–' : AWS.step + 1} / ${DK.SAMPLES.aws.path.length}</span><button data-act="step" data-arg="1" aria-label="Next hop">›</button>`,
  story: () => AWS.step < 0 ? '' : `<b>${AWS.step + 1}.</b> ${esc(DK.SAMPLES.aws.pathText[AWS.step])}`,
  legend: () => `<span><i class="sq" style="border-color:#00A4A6;border-style:dashed"></i>Region</span><span><i class="sq" style="border-color:#8C4FFF"></i>VPC</span>`
    + `<span><i class="sq" style="border-color:#3B8FD9;border-style:dashed"></i>Availability Zone</span><span><i class="sq" style="border-color:#00A4A6;background:rgba(0,164,166,.12)"></i>Private subnet</span>`
    + `<span><i class="sq" style="border-color:#7AA116;background:rgba(122,161,22,.14)"></i>Public subnet</span><span><i></i>Call</span><span><i class="dot"></i>Event or async</span>`
    + `<span><i class="ci" style="background:var(--k-point)"></i>Changed in this version</span>`,
  onSelect: (sel, D) => { const p = DK.SAMPLES.aws.path; if (AWS.step >= 0 && !(sel && sel.k === 'e' && sel.id === p[AWS.step])) { AWS.step = -1; DK.app.tools(); } },
  action(act, arg, D) {
    if (act === 'imp') { AWS.imp = !AWS.imp; D.showImp = AWS.imp; D.host.classList.toggle('show-imp', AWS.imp); }
    if (act === 'step') {
      const p = DK.SAMPLES.aws.path;
      AWS.step = Math.max(0, Math.min(p.length - 1, AWS.step < 0 ? 0 : AWS.step + (+arg)));
      D.select('e', p[AWS.step], { keep: true });
    }
  }
});

/* ---------- Use case levels 1–4 ---------- */
const LV = { n: 1, open: {} };
const LVN = { 1: ['Context', 'Bounded contexts Complete Checkout runs through · 6 contexts, 1 unresolved destination'], 2: ['Containers', 'Apps, services and data stores behind them · 6 containers'],
  3: ['Business process', 'Complete Checkout as a BPMN collaboration: who does what, decisions, failures and undo steps'], 4: ['Code', 'The files and lines that prove each step · open a card to read more'] };
const lvLegend = {
  1: () => `<span><i class="ci" style="background:var(--k-channel)"></i>Channel app</span><span><i class="ci" style="background:var(--k-context)"></i>Bounded context</span><span><i class="ci" style="background:var(--k-int)"></i>Other system</span><span><i></i>Call</span><span><i class="dot"></i>Event</span><span><i class="dash warn"></i>Suggested</span><span><i class="dot warn"></i>Unresolved</span>`,
  3: () => `<span><i class="sq" style="border-color:var(--ok);border-radius:50%"></i>Start</span><span><i class="sq" style="border-color:var(--text);border-width:2.5px;border-radius:50%"></i>End</span><span><i class="sq" style="border-color:var(--danger);border-radius:50%"></i>Error</span><span><i class="sq" style="border-color:var(--k-point);border-radius:50%"></i>Undo (compensation)</span><span><i></i>Sequence flow</span><span><i class="dash"></i>Message flow</span>`,
  4: () => `<span><i class="sq" style="border-color:var(--bd);background:color-mix(in srgb,var(--k-api) 14%,transparent)"></i>Line that proves the step</span><span><i></i>Call from that line</span>`
};
lvLegend[2] = lvLegend[1];
DK.tab({
  id: 'levels', label: 'Use case levels', preset: () => DK.SAMPLES['l' + LV.n].preset,
  title: () => `Complete Checkout · Level ${LV.n} · ${LVN[LV.n][0]}`, sub: () => LVN[LV.n][1],
  spec: () => Object.assign({}, DK.SAMPLES['l' + LV.n], { open: LV.open }),
  tools: () => `<span class="lab">Level</span>` + [1, 2, 3, 4].map(n => `<button data-act="lv" data-arg="${n}" class="${LV.n === n ? 'on' : ''}">L${n} · ${LVN[n][0]}</button>`).join(''),
  legend: () => lvLegend[LV.n](),
  action(act, arg, D) {
    if (act === 'lv') { LV.n = +arg; D.sel = null; DK.app.rebuild(false, true); }
    if (act === 'drill') { LV.n = Math.min(4, LV.n + 1); D.sel = null; DK.app.rebuild(false, true); }
    if (act === 'open') { LV.open[arg] = !LV.open[arg]; DK.app.rebuild(true); }
  }
});

/* ---------- Sequence steps: Sequence / Flowchart / Swim lane ---------- */
const SQ = { view: 'seq', level: 'sys' };
const SQL = { sys: 'System', ctx: 'Bounded contexts', code: 'Code' };
DK.tab({
  id: 'steps', label: 'Sequence steps', preset: () => ({ seq: 'sequence', flow: 'flowchart', swim: 'swimlane' })[SQ.view],
  title: () => 'Complete checkout · ' + ({ seq: 'Sequence diagram', flow: 'Flowchart', swim: 'Swim lane' })[SQ.view],
  sub: () => SQ.view === 'seq' ? `${SQL[SQ.level]} level · click a message to see the rest of its step` : SQ.view === 'flow' ? 'The happy path down the middle, every other path to the right of its decision' : 'One lane for the shopper, one for the system · every hand-off is a straight line',
  spec: () => SQ.view === 'seq' ? Object.assign({}, DK.SAMPLES.seq, { level: SQ.level }) : SQ.view === 'flow' ? DK.SAMPLES.flow : DK.SAMPLES.swim,
  tools: () => `<span class="lab">Diagram</span>` + [['seq', 'Sequence'], ['flow', 'Flowchart'], ['swim', 'Swim lane']].map(([k, l]) => `<button data-act="view" data-arg="${k}" class="${SQ.view === k ? 'on' : ''}">${l}</button>`).join('')
    + (SQ.view === 'seq' ? `<span class="div"></span><span class="lab">Level</span>` + Object.entries(SQL).map(([k, l]) => `<button data-act="slv" data-arg="${k}" class="${SQ.level === k ? 'on' : ''}">${l}</button>`).join('') : ''),
  legend: () => SQ.view === 'seq' ? `<span><i></i>Call</span><span><i class="dash"></i>Reply</span><span><i class="dot"></i>Event</span><span><i class="dot warn"></i>Unresolved</span><span><i class="sq" style="border-color:var(--text-3)"></i>alt · other path</span>`
    : `<span><i class="sq" style="border-color:var(--ok);border-radius:6px"></i>Start, end</span><span><i class="sq" style="border-color:var(--bd)"></i>Step</span><span><i class="sq" style="border-color:var(--k-point);transform:rotate(45deg) scale(.8)"></i>Decision</span><span><i class="sq" style="border-color:var(--warn)"></i>Validation</span><span><i class="sq" style="border-color:var(--danger)"></i>Error</span><span><i class="sq" style="border-color:var(--text-3)"></i>Leaves</span>`,
  action(act, arg, D) {
    if (act === 'view') { SQ.view = arg; D.sel = null; DK.app.rebuild(false, true); }
    if (act === 'slv') { SQ.level = arg; D.sel = null; DK.app.rebuild(false, true); }
  }
});

/* ---------- Organization ---------- */
const ORG = { open: null };
DK.tab({
  id: 'org', label: 'Organization', preset: 'org',
  detail: () => null, title: 'Acme Commerce · Teams', sub: 'Click a team to open it in place · the tree re-flows around it',
  spec: () => Object.assign({}, DK.SAMPLES.org, { open: ORG.open }),
  onSelect: (sel) => { const id = sel && sel.k === 'n' && sel.id.startsWith('t-') ? sel.id : null; if (id !== ORG.open) { ORG.open = id; DK.app.rebuild(true); } },
  action(act, arg, D) { if (act === 'invite') { D.select('n', arg, { keep: true }); } }
});
})();
