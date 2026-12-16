/* Syntroper design system — component definitions.
   Every token table below is read from the Figma component sets on the Design System page (7:60004), 16 Dec 2026.
   CSS is generated from these tables, so preview, code and spec downloads all come from one source. */
(function () {
  const V = t => t.startsWith('#') ? t : 'var(--sy-' + t.replace(/\//g, '-') + ')';
  const RING = 'var(--sy-ring)';
  const ICON = {
    placeholder: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.33" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="5.5"/></svg>',
    check: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.33" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8.2 6.6 10.8 12 5.4"/></svg>',
    spinner: '<svg class="sy-spin" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.33" stroke-linecap="round" aria-hidden="true"><path d="M8 2a6 6 0 1 1-6 6" /></svg>',
    search: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.33" stroke-linecap="round" aria-hidden="true"><circle cx="7.3" cy="7.3" r="4.7"/><path d="m13.3 13.3-2.6-2.6"/></svg>',
    chevronDown: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.33" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg>',
    chevronUp: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.33" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 10 4-4 4 4"/></svg>',
    alert: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.33" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="M8 5.3V8M8 10.7h0"/></svg>'
  };
  window.DS_ICON = ICON;

  /* Component-level tokens: [dark, light]. Checkbox and radio use mode variants in Figma
     instead of variable modes, so their dark/light colours differ by token, not just by value. */
  window.DS_COMP_TOKENS = {
    'control/on': ['bg/inverse', 'bg/primary-action'],
    'control/on-hover': ['text/secondary', 'bg/primary-action-hover'],
    'control/mark': ['icon/inverse', 'text/on-primary-action'],
    'control/border': ['#353b50', 'border/strong'],
    'control/minus': ['bg/panel', 'bg/canvas'],
    'ring': ['0 0 0 2px var(--sy-bg-canvas), 0 0 0 4px var(--sy-border-focus)', 'same']
  };

  const titleCase = s => s.charAt(0).toUpperCase() + s.slice(1);
  const attrs = o => Object.entries(o).filter(([, v]) => v !== false && v != null).map(([k, v]) => v === true ? ' ' + k : ' ' + k + '="' + v + '"').join('');
  const indent = (s, n) => s.split('\n').map(l => l ? ' '.repeat(n) + l : l).join('\n');

  /* ---------------------------------------------------------------- Button */
  const BTN = {
    primary: {
      default: { bg: 'bg/primary-action', fg: 'text/on-primary-action' },
      hover: { bg: 'bg/primary-action-hover', fg: 'text/on-primary-action' },
      pressed: { bg: 'bg/primary-action-pressed', fg: 'text/on-primary-action' },
      focused: { bg: 'bg/primary-action', fg: 'text/on-primary-action', ring: 1 },
      disabled: { bg: 'bg/disabled', fg: 'text/disabled' },
      loading: { bg: 'bg/primary-action', fg: 'text/on-primary-action' }
    },
    secondary: {
      default: { bg: null, fg: 'text/primary', bd: 'border/default', sh: 1 },
      hover: { bg: 'bg/surface', fg: 'text/primary', bd: 'border/default', sh: 1 },
      pressed: { bg: 'bg/pressed', fg: 'text/primary', bd: 'border/default', sh: 1 },
      focused: { bg: 'bg/raised', fg: 'text/primary', bd: 'border/default', sh: 1, ring: 1 },
      disabled: { bg: 'bg/disabled', fg: 'text/disabled' },
      loading: { bg: 'bg/raised', fg: 'text/primary', bd: 'border/default', sh: 1 }
    },
    tertiary: {
      default: { bg: null, fg: 'text/primary' },
      hover: { bg: 'bg/hover', fg: 'text/primary' },
      pressed: { bg: 'bg/pressed', fg: 'text/primary' },
      focused: { bg: 'bg/canvas', fg: 'text/primary', ring: 1 },
      disabled: { bg: null, fg: 'text/disabled' },
      loading: { bg: null, fg: 'text/primary' }
    },
    link: {
      default: { bg: null, fg: 'text/primary' },
      hover: { bg: null, fg: 'text/secondary' },
      pressed: { bg: null, fg: 'text/secondary' },
      focused: { bg: 'bg/canvas', fg: 'text/primary', ring: 1 },
      disabled: { bg: null, fg: 'text/disabled' },
      loading: { bg: null, fg: 'text/primary' }
    },
    destructive: {
      default: { bg: 'bg/danger', fg: 'text/on-primary-action' },
      hover: { bg: 'bg/danger', fg: 'text/on-primary-action' },
      pressed: { bg: 'bg/danger', fg: 'text/on-primary-action' },
      focused: { bg: 'bg/danger', fg: 'text/on-primary-action', ring: 1 },
      disabled: { bg: 'bg/disabled', fg: 'text/disabled' },
      loading: { bg: 'bg/danger', fg: 'text/on-primary-action' }
    }
  };
  const BTN_SEL = {
    default: c => '.sy-btn--' + c,
    hover: c => '.sy-btn--' + c + ':hover:not(:disabled):not([aria-busy="true"]),\n.sy-btn--' + c + '[data-state="hover"]',
    pressed: c => '.sy-btn--' + c + ':active:not(:disabled):not([aria-busy="true"]),\n.sy-btn--' + c + '[data-state="pressed"]',
    focused: c => '.sy-btn--' + c + ':focus-visible,\n.sy-btn--' + c + '[data-state="focused"]',
    loading: c => '.sy-btn--' + c + '[aria-busy="true"]',
    disabled: c => '.sy-btn--' + c + ':disabled,\n.sy-btn--' + c + '[data-state="disabled"]'
  };
  function btnShadow(t) {
    const p = [];
    if (t.bd) p.push('inset 0 0 0 1px ' + V(t.bd));
    if (t.sh) p.push('0 1px 2px rgb(0 0 0 / 0.06)');
    if (t.ring) p.push('0 0 0 2px var(--sy-bg-canvas)', '0 0 0 4px var(--sy-border-focus)');
    return p.length ? p.join(', ') : 'none';
  }
  function buttonCSS() {
    let s = `/* Button — Figma 11003:96434 · 32px high, pill, semibold/sm */
.sy-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--sy-spacing-6);
  height: 32px;
  padding: 0 var(--sy-spacing-12);
  border: 0;
  border-radius: var(--sy-radius-full);
  background: transparent;
  color: var(--sy-text-primary);
  font: 600 12px/18px var(--sy-font-sans);
  white-space: nowrap;
  cursor: pointer;
  outline: none;
  transition: background-color .12s ease, color .12s ease, box-shadow .12s ease;
}
.sy-btn svg { width: 16px; height: 16px; flex: none; }
.sy-btn--link { padding: 0; }
.sy-btn:disabled, .sy-btn[data-state="disabled"] { cursor: not-allowed; }
.sy-btn[aria-busy="true"] { cursor: progress; }
.sy-btn .sy-spin { animation: sy-spin .8s linear infinite; }
@keyframes sy-spin { to { transform: rotate(360deg); } }
`;
    for (const h of Object.keys(BTN)) {
      s += '\n/* ' + titleCase(h) + ' */\n';
      for (const st of ['default', 'hover', 'pressed', 'focused', 'loading', 'disabled']) {
        const t = BTN[h][st];
        s += BTN_SEL[st](h) + ' {\n  background: ' + (t.bg ? V(t.bg) : 'transparent') + ';\n  color: ' + V(t.fg) + ';\n  box-shadow: ' + btnShadow(t) + ';\n}\n';
      }
    }
    return s;
  }
  function buttonHTML(v, o, docs) {
    const st = v.state;
    const a = { type: 'button', class: 'sy-btn sy-btn--' + v.hierarchy };
    if (docs && ['hover', 'pressed', 'focused'].includes(st)) a['data-state'] = st;
    if (st === 'disabled') a.disabled = true;
    if (st === 'loading') a['aria-busy'] = 'true';
    let inner = '';
    if (st === 'loading') inner += ICON.spinner;
    if (o.leadingIcon) inner += ICON.placeholder;
    inner += '<span>' + (o.label || 'Button') + '</span>';
    if (o.trailingIcon) inner += ICON.placeholder;
    return '<button' + attrs(a) + '>' + inner + '</button>';
  }

  /* ---------------------------------------------------------------- Checkbox */
  const CB = {
    checked: {
      default: { fill: 'control/on', bd: 'control/on', mark: 'control/mark' },
      hover: { fill: 'control/on-hover', bd: 'control/on-hover', mark: 'control/mark' },
      focused: { fill: 'control/on', bd: 'control/on', mark: 'control/mark', ring: 1 },
      disabled: { fill: 'bg/disabled', bd: 'border/default', mark: 'text/disabled' }
    },
    unchecked: {
      default: { fill: null, bd: 'control/border' },
      hover: { fill: null, bd: 'bg/primary-action' },
      focused: { fill: null, bd: 'control/border', ring: 1 },
      disabled: { fill: 'bg/disabled', bd: 'border/default' }
    },
    indeterminate: {
      default: { fill: 'control/on', bd: 'control/on', mark: 'control/minus' },
      hover: { fill: 'control/on-hover', bd: 'control/on-hover', mark: 'control/minus' },
      focused: { fill: 'control/on', bd: 'control/on', mark: 'control/minus', ring: 1 },
      disabled: { fill: 'bg/disabled', bd: 'border/default', mark: 'text/disabled' }
    }
  };
  const checkboxCSS = `/* Checkbox — Figma 353:314775 · 16px hit area, 13px box, radius/4 */
.sy-checkbox {
  position: relative;
  display: inline-grid;
  place-items: center;
  width: 16px;
  height: 16px;
  cursor: pointer;
}
.sy-checkbox__input {
  position: absolute;
  inset: 0;
  margin: 0;
  opacity: 0;
  cursor: inherit;
}
.sy-checkbox__box {
  display: grid;
  place-items: center;
  width: 13px;
  height: 13px;
  box-sizing: border-box;
  border: 1px solid var(--sy-control-border);
  border-radius: var(--sy-radius-4);
  background: transparent;
  color: var(--sy-control-mark);
  pointer-events: none;
}
.sy-checkbox__box svg { display: none; width: 11px; height: 11px; }
.sy-checkbox__box i { display: none; width: 8px; height: 2px; border-radius: var(--sy-radius-full); background: var(--sy-control-minus); }

/* Checked + indeterminate */
.sy-checkbox__input:checked + .sy-checkbox__box,
.sy-checkbox__input:indeterminate + .sy-checkbox__box {
  background: var(--sy-control-on);
  border-color: var(--sy-control-on);
}
.sy-checkbox__input:checked:not(:indeterminate) + .sy-checkbox__box svg { display: block; }
.sy-checkbox__input:indeterminate + .sy-checkbox__box i { display: block; }

/* Hover */
.sy-checkbox:hover .sy-checkbox__input:not(:disabled) + .sy-checkbox__box,
.sy-checkbox[data-state="hover"] .sy-checkbox__input + .sy-checkbox__box {
  border-color: var(--sy-bg-primary-action);
}
.sy-checkbox:hover .sy-checkbox__input:is(:checked, :indeterminate):not(:disabled) + .sy-checkbox__box,
.sy-checkbox[data-state="hover"] .sy-checkbox__input:is(:checked, :indeterminate) + .sy-checkbox__box {
  background: var(--sy-control-on-hover);
  border-color: var(--sy-control-on-hover);
}

/* Focus */
.sy-checkbox__input:focus-visible + .sy-checkbox__box,
.sy-checkbox[data-state="focused"] .sy-checkbox__box {
  box-shadow: var(--sy-ring);
}

/* Disabled */
.sy-checkbox:has(.sy-checkbox__input:disabled) { cursor: not-allowed; }
.sy-checkbox__input:disabled + .sy-checkbox__box,
.sy-checkbox__input:disabled:is(:checked, :indeterminate) + .sy-checkbox__box {
  background: var(--sy-bg-disabled);
  border-color: var(--sy-border-default);
  color: var(--sy-text-disabled);
}
.sy-checkbox__input:disabled + .sy-checkbox__box i { background: var(--sy-text-disabled); }
`;
  function checkboxHTML(v, o, docs) {
    const wrap = { class: 'sy-checkbox' };
    if (docs && ['hover', 'focused'].includes(v.interaction)) wrap['data-state'] = v.interaction;
    const inp = { type: 'checkbox', class: 'sy-checkbox__input', 'aria-label': o.label || 'Checkbox' };
    if (v.state === 'checked') inp.checked = true;
    if (v.state === 'indeterminate') inp['data-indeterminate'] = true;
    if (v.interaction === 'disabled') inp.disabled = true;
    return '<label' + attrs(wrap) + '><input' + attrs(inp) + '><span class="sy-checkbox__box">' + ICON.check + '<i></i></span></label>';
  }

  /* ---------------------------------------------------------------- Radio */
  const RADIO = {
    selected: {
      default: { fill: 'control/on', bd: 'control/on', dot: 'bg/canvas' },
      hover: { fill: 'control/on-hover', bd: 'control/on-hover', dot: 'bg/canvas' },
      focused: { fill: 'control/on', bd: 'control/on', dot: 'bg/canvas', ring: 1 },
      disabled: { fill: 'bg/disabled', bd: 'border/default', dot: 'text/disabled' }
    },
    unselected: {
      default: { fill: null, bd: 'control/border' },
      hover: { fill: null, bd: 'bg/primary-action' },
      focused: { fill: 'bg/canvas', bd: 'control/border', ring: 1 },
      disabled: { fill: 'bg/disabled', bd: 'border/default' }
    }
  };
  const radioCSS = `/* Radio — Figma 929:33694 · 16px hit area, 13px circle, 8px dot */
.sy-radio {
  position: relative;
  display: inline-grid;
  place-items: center;
  width: 16px;
  height: 16px;
  cursor: pointer;
}
.sy-radio__input {
  position: absolute;
  inset: 0;
  margin: 0;
  opacity: 0;
  cursor: inherit;
}
.sy-radio__circle {
  display: grid;
  place-items: center;
  width: 13px;
  height: 13px;
  box-sizing: border-box;
  border: 1px solid var(--sy-control-border);
  border-radius: var(--sy-radius-full);
  background: transparent;
  pointer-events: none;
}
.sy-radio__circle::after {
  content: "";
  display: none;
  width: 8px;
  height: 8px;
  border-radius: var(--sy-radius-full);
  background: var(--sy-bg-canvas);
}
.sy-radio__input:checked + .sy-radio__circle {
  background: var(--sy-control-on);
  border-color: var(--sy-control-on);
}
.sy-radio__input:checked + .sy-radio__circle::after { display: block; }

/* Hover */
.sy-radio:hover .sy-radio__input:not(:disabled) + .sy-radio__circle,
.sy-radio[data-state="hover"] .sy-radio__input + .sy-radio__circle {
  border-color: var(--sy-bg-primary-action);
}
.sy-radio:hover .sy-radio__input:checked:not(:disabled) + .sy-radio__circle,
.sy-radio[data-state="hover"] .sy-radio__input:checked + .sy-radio__circle {
  background: var(--sy-control-on-hover);
  border-color: var(--sy-control-on-hover);
}

/* Focus */
.sy-radio__input:focus-visible + .sy-radio__circle,
.sy-radio[data-state="focused"] .sy-radio__circle {
  box-shadow: var(--sy-ring);
}
.sy-radio__input:not(:checked):focus-visible + .sy-radio__circle,
.sy-radio[data-state="focused"] .sy-radio__input:not(:checked) + .sy-radio__circle {
  background: var(--sy-bg-canvas);
}

/* Disabled */
.sy-radio:has(.sy-radio__input:disabled) { cursor: not-allowed; }
.sy-radio__input:disabled + .sy-radio__circle,
.sy-radio__input:disabled:checked + .sy-radio__circle {
  background: var(--sy-bg-disabled);
  border-color: var(--sy-border-default);
}
.sy-radio__input:disabled + .sy-radio__circle::after { background: var(--sy-text-disabled); }
`;
  function radioHTML(v, o, docs) {
    const wrap = { class: 'sy-radio' };
    if (docs && ['hover', 'focused'].includes(v.interaction)) wrap['data-state'] = v.interaction;
    const inp = { type: 'radio', class: 'sy-radio__input', name: o.name || 'group', 'aria-label': o.label || 'Option' };
    if (v.state === 'selected') inp.checked = true;
    if (v.interaction === 'disabled') inp.disabled = true;
    return '<label' + attrs(wrap) + '><input' + attrs(inp) + '><span class="sy-radio__circle"></span></label>';
  }

  /* ---------------------------------------------------------------- Toggle */
  const TOGGLE = {
    off: {
      default: { track: 'bg/surface-strong', knob: 'text/disabled' },
      hover: { track: 'border/input-hover', knob: 'text/disabled' },
      focused: { track: 'bg/surface-strong', knob: 'text/disabled', ring: 1 },
      disabled: { track: 'bg/disabled', knob: 'text/disabled' }
    },
    on: {
      default: { track: 'bg/primary-action', knob: 'text/on-primary-action' },
      hover: { track: 'bg/primary-action-hover', knob: 'text/on-primary-action' },
      focused: { track: 'bg/primary-action', knob: 'text/on-primary-action', ring: 1 },
      disabled: { track: 'bg/disabled', knob: 'text/disabled' }
    }
  };
  const toggleCSS = `/* Toggle — Figma 399:11312 · 32 × 17 track, 13px knob, 2px padding */
.sy-toggle {
  appearance: none;
  display: inline-flex;
  align-items: center;
  width: 32px;
  height: 17px;
  padding: var(--sy-spacing-2);
  box-sizing: border-box;
  border: 0;
  border-radius: var(--sy-radius-full);
  background: var(--sy-bg-surface-strong);
  cursor: pointer;
  outline: none;
  transition: background-color .15s ease;
}
.sy-toggle__knob {
  width: 13px;
  height: 13px;
  border-radius: var(--sy-radius-full);
  background: var(--sy-text-disabled);
  box-shadow: 0 0 3.2px rgb(0 0 0 / 0.16);
  transition: transform .15s ease, background-color .15s ease;
}
.sy-toggle[aria-checked="true"] { background: var(--sy-bg-primary-action); }
.sy-toggle[aria-checked="true"] .sy-toggle__knob {
  transform: translateX(15px);
  background: var(--sy-text-on-primary-action);
}

/* Hover */
.sy-toggle:hover:not(:disabled),
.sy-toggle[data-state="hover"] { background: var(--sy-border-input-hover); }
.sy-toggle[aria-checked="true"]:hover:not(:disabled),
.sy-toggle[aria-checked="true"][data-state="hover"] { background: var(--sy-bg-primary-action-hover); }

/* Focus */
.sy-toggle:focus-visible,
.sy-toggle[data-state="focused"] { box-shadow: var(--sy-ring); }

/* Disabled */
.sy-toggle:disabled { background: var(--sy-bg-disabled); cursor: not-allowed; }
.sy-toggle:disabled .sy-toggle__knob { background: var(--sy-text-disabled); }
`;
  function toggleHTML(v, o, docs) {
    const a = { type: 'button', role: 'switch', class: 'sy-toggle', 'aria-checked': v.state === 'on' ? 'true' : 'false', 'aria-label': o.label || 'Toggle' };
    if (docs && ['hover', 'focused'].includes(v.interaction)) a['data-state'] = v.interaction;
    if (v.interaction === 'disabled') a.disabled = true;
    return '<button' + attrs(a) + '><span class="sy-toggle__knob"></span></button>';
  }

  /* ---------------------------------------------------------------- Input field */
  const FIELD_STATE = {
    default: { fill: 'bg/input', bd: 'border/input', text: 'text/placeholder', icon: 'icon/secondary' },
    hover: { fill: 'bg/input', bd: 'border/input-hover', text: 'text/placeholder', icon: 'icon/secondary' },
    focused: { fill: 'bg/input', bd: 'bg/accent', text: 'text/placeholder', icon: 'icon/secondary', glow: 'bg/accent-subtle', caret: 'bg/accent' },
    filled: { fill: 'bg/input', bd: 'border/input', text: 'text/primary', icon: 'icon/secondary' },
    typing: { fill: 'bg/input', bd: 'bg/accent', text: 'text/primary', icon: 'icon/secondary', glow: 'bg/accent-subtle', caret: 'bg/accent' },
    error: { fill: 'bg/input', bd: 'bg/danger', text: 'text/primary', icon: 'icon/secondary', errorIcon: 'bg/danger' },
    disabled: { fill: 'bg/disabled', bd: 'border/input', text: 'text/disabled', icon: 'text/disabled' }
  };
  const FIELD = {};
  for (const t of ['text', 'select', 'search', 'textarea']) {
    FIELD[t] = {};
    for (const s in FIELD_STATE) {
      const r = Object.assign({}, FIELD_STATE[s]);
      if (t === 'search' && s !== 'disabled') r.fill = 'bg/canvas';
      if (t === 'search') r.kbd = 'bg/surface-strong', r.kbdText = 'text/secondary';
      FIELD[t][s] = r;
    }
  }
  const fieldCSS = `/* Input field — Figma 11003:158135 · 32px high, radius/8, regular/md */
.sy-field {
  display: flex;
  align-items: center;
  gap: var(--sy-spacing-8);
  width: 280px;
  height: 32px;
  padding: 0 var(--sy-spacing-10);
  box-sizing: border-box;
  border-radius: var(--sy-radius-8);
  background: var(--sy-bg-input);
  box-shadow: inset 0 0 0 1px var(--sy-border-input);
  color: var(--sy-icon-secondary);
  transition: box-shadow .12s ease;
}
.sy-field svg { width: 16px; height: 16px; flex: none; }
.sy-field__control {
  flex: 1;
  min-width: 0;
  height: 22px;
  margin: 0;
  padding: 0;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--sy-text-primary);
  caret-color: var(--sy-bg-accent);
  font: 400 14px/22px var(--sy-font-sans);
  resize: none;
}
.sy-field__control::placeholder { color: var(--sy-text-placeholder); opacity: 1; }
.sy-field__error { display: none; color: var(--sy-bg-danger); }
.sy-field__kbd {
  display: inline-grid;
  place-items: center;
  min-width: 18px;
  height: 18px;
  padding: 0 var(--sy-spacing-4);
  box-sizing: border-box;
  border-radius: var(--sy-radius-4);
  background: var(--sy-bg-surface-strong);
  color: var(--sy-text-secondary);
  font: 500 12px/18px var(--sy-font-sans);
}

/* Types */
.sy-field--search { background: var(--sy-bg-canvas); }
.sy-field--select { cursor: pointer; }
.sy-field--select .sy-field__control { appearance: none; cursor: pointer; }
.sy-field--textarea { height: 64px; align-items: flex-start; padding: var(--sy-spacing-6) var(--sy-spacing-10); }
.sy-field--textarea .sy-field__control { height: 52px; }
.sy-field--textarea svg { margin-top: 3px; }

/* Hover */
.sy-field:hover:not([data-disabled]),
.sy-field[data-state="hover"] { box-shadow: inset 0 0 0 1px var(--sy-border-input-hover); }

/* Focus + typing */
.sy-field:focus-within,
.sy-field[data-state="focused"] {
  box-shadow: inset 0 0 0 1px var(--sy-bg-accent), 0 0 0 3px var(--sy-bg-accent-subtle);
}

/* Error */
.sy-field[data-invalid],
.sy-field[data-invalid]:hover { box-shadow: inset 0 0 0 1px var(--sy-bg-danger); }
.sy-field[data-invalid] .sy-field__error { display: block; }

/* Disabled */
.sy-field[data-disabled] {
  background: var(--sy-bg-disabled);
  box-shadow: inset 0 0 0 1px var(--sy-border-input);
  color: var(--sy-text-disabled);
  cursor: not-allowed;
}
.sy-field[data-disabled] .sy-field__control,
.sy-field[data-disabled] .sy-field__control::placeholder { color: var(--sy-text-disabled); cursor: not-allowed; }
`;
  function fieldHTML(v, o, docs) {
    const t = v.type, s = v.state;
    const w = { class: 'sy-field' + (t !== 'text' ? ' sy-field--' + t : '') };
    if (docs && ['hover', 'focused', 'typing'].includes(s)) w['data-state'] = s === 'typing' ? 'focused' : s;
    if (s === 'error') w['data-invalid'] = true;
    if (s === 'disabled') w['data-disabled'] = true;
    const hasVal = ['filled', 'typing', 'error'].includes(s);
    const val = o.value || 'Value', ph = o.placeholder || 'Placeholder';
    let inner = '';
    if (t === 'search') inner += ICON.search;
    else if (o.leadingIcon) inner += ICON.placeholder;
    if (t === 'textarea') {
      inner += '<textarea class="sy-field__control" rows="2" placeholder="' + ph + '"' + (s === 'disabled' ? ' disabled' : '') + (s === 'error' ? ' aria-invalid="true"' : '') + '>' + (hasVal ? val : '') + '</textarea>';
    } else if (t === 'select') {
      inner += '<select class="sy-field__control"' + (s === 'disabled' ? ' disabled' : '') + (s === 'error' ? ' aria-invalid="true"' : '') + '>' +
        (hasVal ? '<option>' + val + '</option>' : '<option value="" selected>' + ph + '</option>') + '</select>';
    } else {
      inner += '<input class="sy-field__control" type="' + (t === 'search' ? 'search' : 'text') + '" placeholder="' + ph + '"' + (hasVal ? ' value="' + val + '"' : '') + (s === 'disabled' ? ' disabled' : '') + (s === 'error' ? ' aria-invalid="true"' : '') + '>';
    }
    if (o.trailingIcon) inner += ICON.placeholder;
    if (t === 'search' && o.shortcut !== false) inner += '<kbd class="sy-field__kbd">/</kbd>';
    if (t === 'select') inner += (s === 'focused' || s === 'typing') ? ICON.chevronUp : ICON.chevronDown;
    inner += '<span class="sy-field__error">' + ICON.alert + '</span>';
    return '<div' + attrs(w) + '>' + inner + '</div>';
  }

  /* ---------------------------------------------------------------- Input hint */
  const HINT = { default: { fg: 'text/secondary' }, error: { fg: 'text/danger' }, success: { fg: 'text/success' } };
  const hintCSS = `/* Input hint — Figma 11003:157948 · regular/sm, 12px icon, gap 4 */
.sy-hint {
  display: flex;
  align-items: center;
  gap: var(--sy-spacing-4);
  margin: 0;
  color: var(--sy-text-secondary);
  font: 400 12px/18px var(--sy-font-sans);
}
.sy-hint svg { width: 12px; height: 12px; flex: none; }
.sy-hint[data-tone="error"] { color: var(--sy-text-danger); }
.sy-hint[data-tone="success"] { color: var(--sy-text-success); }
`;
  function hintHTML(v, o) {
    return '<p class="sy-hint"' + (v.tone !== 'default' ? ' data-tone="' + v.tone + '"' : '') + '>' + (o.icon ? ICON.alert : '') + '<span>' + (o.text || 'This is a hint text to help the user.') + '</span></p>';
  }

  /* ---------------------------------------------------------------- React sources */
  const SPIN_JSX = `function Spinner() {
  return (
    <svg className="sy-spin" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.33} strokeLinecap="round" aria-hidden="true">
      <path d="M8 2a6 6 0 1 1-6 6" />
    </svg>
  );
}`;
  const react = {
    button: (ts, mod) => `${ts ? "import type { ButtonHTMLAttributes, ReactNode } from 'react';\n" : ''}${mod ? "import styles from './Button.module.css';" : "import './button.css';"}
${ts ? `
export type ButtonHierarchy = 'primary' | 'secondary' | 'tertiary' | 'link' | 'destructive';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  hierarchy?: ButtonHierarchy;
  loading?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
}
` : ''}
export function Button({
  hierarchy = 'primary',
  loading = false,
  leadingIcon,
  trailingIcon,
  className,
  children,
  ...props
}${ts ? ': ButtonProps' : ''}) {
  return (
    <button
      type="button"
      className={[${mod ? "styles.btn, styles[hierarchy]" : "'sy-btn', `sy-btn--${hierarchy}`"}, className].filter(Boolean).join(' ')}
      aria-busy={loading || undefined}
      {...props}
      onClick={loading ? undefined : props.onClick}
    >
      {loading && <Spinner />}
      {leadingIcon}
      <span>{children}</span>
      {trailingIcon}
    </button>
  );
}

${SPIN_JSX.replace('className="sy-spin"', mod ? 'className={styles.spin}' : 'className="sy-spin"')}`,

    checkbox: (ts, mod) => `${ts ? "import { useEffect, useRef, type InputHTMLAttributes } from 'react';\n" : "import { useEffect, useRef } from 'react';\n"}${mod ? "import styles from './Checkbox.module.css';" : "import './checkbox.css';"}
${ts ? `
export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  indeterminate?: boolean;
}
` : ''}
export function Checkbox({ indeterminate = false, className, ...props }${ts ? ': CheckboxProps' : ''}) {
  const ref = useRef${ts ? '<HTMLInputElement>' : ''}(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <label className={[${mod ? 'styles.checkbox' : "'sy-checkbox'"}, className].filter(Boolean).join(' ')}>
      <input ref={ref} type="checkbox" className=${mod ? '{styles.input}' : '"sy-checkbox__input"'} {...props} />
      <span className=${mod ? '{styles.box}' : '"sy-checkbox__box"'}>
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.33} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 8.2 6.6 10.8 12 5.4" />
        </svg>
        <i />
      </span>
    </label>
  );
}`,

    radio: (ts, mod) => `${ts ? "import type { InputHTMLAttributes } from 'react';\n" : ''}${mod ? "import styles from './Radio.module.css';" : "import './radio.css';"}
${ts ? `
export type RadioProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>;
` : ''}
export function Radio({ className, ...props }${ts ? ': RadioProps' : ''}) {
  return (
    <label className={[${mod ? 'styles.radio' : "'sy-radio'"}, className].filter(Boolean).join(' ')}>
      <input type="radio" className=${mod ? '{styles.input}' : '"sy-radio__input"'} {...props} />
      <span className=${mod ? '{styles.circle}' : '"sy-radio__circle"'} />
    </label>
  );
}`,

    toggle: (ts, mod) => `${ts ? "import type { ButtonHTMLAttributes } from 'react';\n" : ''}${mod ? "import styles from './Toggle.module.css';" : "import './toggle.css';"}
${ts ? `
export interface ToggleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  checked: boolean;
  onCheckedChange?: (checked: boolean) => void;
}
` : ''}
export function Toggle({ checked, onCheckedChange, className, ...props }${ts ? ': ToggleProps' : ''}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className={[${mod ? 'styles.toggle' : "'sy-toggle'"}, className].filter(Boolean).join(' ')}
      onClick={() => onCheckedChange?.(!checked)}
      {...props}
    >
      <span className=${mod ? '{styles.knob}' : '"sy-toggle__knob"'} />
    </button>
  );
}`,

    field: (ts, mod) => `${ts ? "import type { InputHTMLAttributes, ReactNode } from 'react';\n" : ''}${mod ? "import styles from './InputField.module.css';" : "import './input-field.css';"}
${ts ? `
export type InputFieldType = 'text' | 'search' | 'select' | 'textarea';

export interface InputFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  type?: InputFieldType;
  invalid?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  shortcut?: string | false;
  options?: string[];
}
` : ''}
export function InputField({
  type = 'text',
  invalid = false,
  disabled = false,
  leadingIcon,
  trailingIcon,
  shortcut = '/',
  options = [],
  className,
  ...props
}${ts ? ': InputFieldProps' : ''}) {
  const cls = [${mod ? 'styles.field, type !== \'text\' && styles[type]' : "'sy-field', type !== 'text' && `sy-field--${type}`"}, className].filter(Boolean).join(' ');
  const control = ${mod ? 'styles.control' : "'sy-field__control'"};

  return (
    <div className={cls} data-invalid={invalid || undefined} data-disabled={disabled || undefined}>
      {type === 'search' ? <SearchIcon /> : leadingIcon}
      {type === 'textarea' ? (
        <textarea className={control} rows={2} disabled={disabled} aria-invalid={invalid || undefined} {...${ts ? '(props as any)' : 'props'}} />
      ) : type === 'select' ? (
        <select className={control} disabled={disabled} aria-invalid={invalid || undefined} {...${ts ? '(props as any)' : 'props'}}>
          {props.placeholder && <option value="">{props.placeholder}</option>}
          {options.map((o) => <option key={o}>{o}</option>)}
        </select>
      ) : (
        <input className={control} type={type} disabled={disabled} aria-invalid={invalid || undefined} {...props} />
      )}
      {trailingIcon}
      {type === 'search' && shortcut && <kbd className=${mod ? '{styles.kbd}' : '"sy-field__kbd"'}>{shortcut}</kbd>}
      {type === 'select' && <ChevronDownIcon />}
      {invalid && <span className=${mod ? '{styles.error}' : '"sy-field__error"'}><AlertIcon /></span>}
    </div>
  );
}

const icon = { viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.33, strokeLinecap: 'round'${ts ? ' as const' : ''}, 'aria-hidden': true };
const SearchIcon = () => <svg {...icon}><circle cx="7.3" cy="7.3" r="4.7" /><path d="m13.3 13.3-2.6-2.6" /></svg>;
const ChevronDownIcon = () => <svg {...icon}><path d="m4 6 4 4 4-4" /></svg>;
const AlertIcon = () => <svg {...icon}><circle cx="8" cy="8" r="6" /><path d="M8 5.3V8M8 10.7h0" /></svg>;`,

    hint: (ts, mod) => `${ts ? "import type { HTMLAttributes, ReactNode } from 'react';\n" : ''}${mod ? "import styles from './InputHint.module.css';" : "import './input-hint.css';"}
${ts ? `
export type HintTone = 'default' | 'error' | 'success';

export interface InputHintProps extends HTMLAttributes<HTMLParagraphElement> {
  tone?: HintTone;
  icon?: ReactNode;
}
` : ''}
export function InputHint({ tone = 'default', icon, className, children, ...props }${ts ? ': InputHintProps' : ''}) {
  return (
    <p
      className={[${mod ? 'styles.hint' : "'sy-hint'"}, className].filter(Boolean).join(' ')}
      data-tone={tone === 'default' ? undefined : tone}
      {...props}
    >
      {icon}
      <span>{children}</span>
    </p>
  );
}`
  };

  /* usage lines for the selected variant */
  const usage = {
    button: (v, o) => {
      const p = [];
      if (v.hierarchy !== 'primary') p.push('hierarchy="' + v.hierarchy + '"');
      if (v.state === 'disabled') p.push('disabled');
      if (v.state === 'loading') p.push('loading');
      if (o.leadingIcon) p.push('leadingIcon={<PlaceholderIcon />}');
      if (o.trailingIcon) p.push('trailingIcon={<PlaceholderIcon />}');
      return '<Button' + (p.length ? ' ' + p.join(' ') : '') + '>' + (o.label || 'Button') + '</Button>';
    },
    checkbox: v => '<Checkbox aria-label="Select row"' + (v.state === 'checked' ? ' defaultChecked' : '') + (v.state === 'indeterminate' ? ' indeterminate' : '') + (v.interaction === 'disabled' ? ' disabled' : '') + ' />',
    radio: v => '<Radio name="plan" value="pro" aria-label="Pro"' + (v.state === 'selected' ? ' defaultChecked' : '') + (v.interaction === 'disabled' ? ' disabled' : '') + ' />',
    toggle: v => '<Toggle aria-label="Notifications" checked={' + (v.state === 'on') + '} onCheckedChange={setOn}' + (v.interaction === 'disabled' ? ' disabled' : '') + ' />',
    field: (v, o) => {
      const p = [];
      if (v.type !== 'text') p.push('type="' + v.type + '"');
      p.push('placeholder="' + (o.placeholder || 'Placeholder') + '"');
      if (['filled', 'typing', 'error'].includes(v.state)) p.push('defaultValue="' + (o.value || 'Value') + '"');
      if (v.state === 'error') p.push('invalid');
      if (v.state === 'disabled') p.push('disabled');
      if (v.type === 'select') p.push("options={['Value']}");
      return '<InputField ' + p.join(' ') + ' />';
    },
    hint: (v, o) => '<InputHint' + (v.tone !== 'default' ? ' tone="' + v.tone + '"' : '') + (o.icon ? ' icon={<AlertIcon />}' : '') + '>' + (o.text || 'This is a hint text to help the user.') + '</InputHint>'
  };

  /* ---------------------------------------------------------------- Registry */
  window.DS_COMPONENTS = [
    {
      id: 'button', name: 'Button', group: 'Actions', figma: '11003:96434', variants: 30, file: 'button', react: 'Button',
      summary: 'The main action control. Five hierarchies, six states, optional leading and trailing icons. Pill shaped, 32px high.',
      axes: [
        { key: 'hierarchy', label: 'Hierarchy', options: ['primary', 'secondary', 'tertiary', 'link', 'destructive'] },
        { key: 'state', label: 'State', options: ['default', 'hover', 'pressed', 'focused', 'disabled', 'loading'] }
      ],
      opts: [{ key: 'label', label: 'Label', type: 'text', def: 'Button' }, { key: 'leadingIcon', label: 'Leading icon', type: 'bool', def: false }, { key: 'trailingIcon', label: 'Trailing icon', type: 'bool', def: false }],
      grid: ['hierarchy', 'state'],
      layout: { height: [32, null], paddingX: [12, 'spacing/12'], paddingXLink: [0, 'spacing/0'], gap: [6, 'spacing/6'], radius: [9999, 'radius/full'], iconSize: [16, null], borderSecondary: [1, null], typography: 'semibold/sm' },
      table: (v) => BTN[v.hierarchy][v.state],
      roles: { bg: 'Background', fg: 'Label + icon', bd: 'Border (inset 1px)' },
      effects: (t) => [t.sh ? 'Shadow 0 1px 2px #000 @ 6%' : null, t.ring ? 'Focus ring: 2px bg/canvas gap + 4px border/focus' : null].filter(Boolean),
      css: buttonCSS(), html: buttonHTML, reactSrc: react.button, usage: usage.button,
      notes: [
        'Destructive hover and pressed use the same fill as default (bg/danger). Figma has no darker danger token yet.',
        'Destructive label uses text/on-primary-action, which is black on red in dark mode and white in light mode.',
        'Secondary disabled drops the border and shadow and fills with bg/disabled.',
        'Loading keeps the default colours and adds a 16px spinner before the label.'
      ]
    },
    {
      id: 'checkbox', name: 'Checkbox', group: 'Selection', figma: '353:314775', variants: 24, file: 'checkbox', react: 'Checkbox',
      summary: 'Checked, unchecked and indeterminate, each with default, hover, focused and disabled. 16px hit area around a 13px box.',
      axes: [
        { key: 'state', label: 'State', options: ['checked', 'unchecked', 'indeterminate'] },
        { key: 'interaction', label: 'Interaction', options: ['default', 'hover', 'focused', 'disabled'] }
      ],
      opts: [],
      grid: ['state', 'interaction'],
      layout: { hitArea: [16, null], box: [13, null], radius: [4, 'radius/4'], border: [1, null], mark: [8, null], minus: ['8 × 2', null] },
      table: (v) => CB[v.state][v.interaction],
      roles: { fill: 'Box fill', bd: 'Box border', mark: 'Tick / minus' },
      effects: (t) => [t.ring ? 'Focus ring: 2px bg/canvas gap + 4px border/focus' : null].filter(Boolean),
      css: checkboxCSS, html: checkboxHTML, reactSrc: react.checkbox, usage: usage.checkbox,
      notes: [
        'Figma uses a "mode" variant (dark / light) instead of variable modes, so checked uses bg/inverse in dark and bg/primary-action in light. The code maps this through control/* component tokens.',
        'Unchecked border in dark is a raw hex #353b50, not bound to a variable. Worth binding to border/strong.',
        'No label in the Figma component. Pair it with your own text and aria-label.'
      ]
    },
    {
      id: 'radio', name: 'Radio', group: 'Selection', figma: '929:33694', variants: 16, file: 'radio', react: 'Radio',
      summary: 'Selected and unselected, each with default, hover, focused and disabled. 13px circle with an 8px dot.',
      axes: [
        { key: 'state', label: 'State', options: ['selected', 'unselected'] },
        { key: 'interaction', label: 'Interaction', options: ['default', 'hover', 'focused', 'disabled'] }
      ],
      opts: [],
      grid: ['state', 'interaction'],
      layout: { hitArea: [16, null], circle: [13, null], dot: [8, null], radius: [9999, 'radius/full'], border: [1, null] },
      table: (v) => RADIO[v.state][v.interaction],
      roles: { fill: 'Circle fill', bd: 'Circle border', dot: 'Dot' },
      effects: (t) => [t.ring ? 'Focus ring: 2px bg/canvas gap + 4px border/focus' : null].filter(Boolean),
      css: radioCSS, html: radioHTML, reactSrc: react.radio, usage: usage.radio,
      notes: [
        'Same mode-variant setup as Checkbox. Shares the control/* component tokens.',
        'Unselected border in dark is raw #353b50.',
        'Variant frames are 16 × 24 in Figma; the control itself is 16 × 16.'
      ]
    },
    {
      id: 'toggle', name: 'Toggle', group: 'Selection', figma: '399:11312', variants: 8, file: 'toggle', react: 'Toggle',
      summary: 'On / off switch with default, hover, focused and disabled. 32 × 17 track, 13px knob.',
      axes: [
        { key: 'state', label: 'State', options: ['on', 'off'] },
        { key: 'interaction', label: 'Interaction', options: ['default', 'hover', 'focused', 'disabled'] }
      ],
      opts: [],
      grid: ['state', 'interaction'],
      layout: { width: [32, null], height: [17, null], padding: [2, 'spacing/2'], knob: [13, null], travel: [15, null], radius: [9999, 'radius/full'] },
      table: (v) => TOGGLE[v.state][v.interaction],
      roles: { track: 'Track', knob: 'Knob' },
      effects: (t) => ['Knob shadow blur 3.2 #000 @ 16%', t.ring ? 'Focus ring: 2px bg/canvas gap + 4px border/focus' : null].filter(Boolean),
      css: toggleCSS, html: toggleHTML, reactSrc: react.toggle, usage: usage.toggle,
      notes: [
        'Figma only has mode=dark variants. Light here is the same tokens resolved in Light mode, not a designed variant.',
        'The Mapped collection has bg/toggle-track-off and bg/toggle-knob, but the component does not use them.',
        'Knob shadow offset is not exposed in the read; blur and colour are exact.'
      ]
    },
    {
      id: 'field', name: 'Input field', group: 'Inputs', figma: '11003:158135', variants: 28, file: 'input-field', react: 'InputField',
      summary: 'Text, select, search and textarea. Seven states including typing and error. 32px high (textarea 64px), radius/8.',
      axes: [
        { key: 'type', label: 'Type', options: ['text', 'select', 'search', 'textarea'] },
        { key: 'state', label: 'State', options: ['default', 'hover', 'focused', 'typing', 'filled', 'error', 'disabled'] }
      ],
      opts: [{ key: 'placeholder', label: 'Placeholder', type: 'text', def: 'Placeholder' }, { key: 'value', label: 'Value', type: 'text', def: 'Value' }, { key: 'leadingIcon', label: 'Leading icon', type: 'bool', def: false }, { key: 'trailingIcon', label: 'Trailing icon', type: 'bool', def: false }],
      grid: ['type', 'state'],
      layout: { height: [32, null], heightTextarea: [64, null], width: [280, null], paddingX: [10, 'spacing/10'], paddingYTextarea: [6, 'spacing/6'], gap: [8, 'spacing/8'], radius: [8, 'radius/8'], iconSize: [16, null], border: [1, null], typography: 'regular/md', shortcutKey: '18 × 18, radius/4, medium/sm' },
      table: (v) => FIELD[v.type][v.state],
      roles: { fill: 'Background', bd: 'Border (inset 1px)', text: 'Text', icon: 'Icons', caret: 'Caret', glow: 'Focus glow (3px)', errorIcon: 'Error icon', kbd: 'Shortcut key fill', kbdText: 'Shortcut key text' },
      effects: (t) => [t.glow ? 'Focus glow 0 0 0 3px bg/accent-subtle' : null].filter(Boolean),
      css: fieldCSS, html: fieldHTML, reactSrc: react.field, usage: usage.field,
      notes: [
        'Search uses bg/canvas as fill; the other types use bg/input (bg/canvas in dark, bg/raised in light).',
        'Typing = focused with a value. The browser shows this on its own; data-state is only for the docs.',
        'Focus border uses bg/accent, not border/focus.'
      ]
    },
    {
      id: 'hint', name: 'Input hint', group: 'Inputs', figma: '11003:157948', variants: 3, file: 'input-hint', react: 'InputHint',
      summary: 'Helper text under a field. Default, error and success tones, optional 12px icon.',
      axes: [{ key: 'tone', label: 'Tone', options: ['default', 'error', 'success'] }],
      opts: [{ key: 'text', label: 'Text', type: 'text', def: 'This is a hint text to help the user.' }, { key: 'icon', label: 'Icon', type: 'bool', def: false }],
      grid: ['tone', null],
      layout: { gap: [4, 'spacing/4'], iconSize: [12, null], typography: 'regular/sm' },
      table: (v) => HINT[v.tone],
      roles: { fg: 'Text + icon' },
      effects: () => [],
      css: hintCSS, html: hintHTML, reactSrc: react.hint, usage: usage.hint,
      notes: ['Icon is off by default in Figma (boolean property "Icon").']
    }
  ];

  window.DS_UPCOMING = [
    ['Button / Social', '11003:157801', 20], ['Button / Split', '11003:157928', 14], ['Button large', '289:30266', 24],
    ['Badge / Count', '11031:194748', 6], ['Nav item', '11031:194794', 9], ['Status', '289:29428', 12]
  ];
})();
