/* Renders exported Figma layer trees (window.DS_FIGMA) as HTML bound to the --sy-* tokens,
   and generates HTML / CSS / React / TS / Next.js code from the same trees. */
(function () {
  const FIG = window.DS_FIGMA || { sets: {}, icons: {}, lib: {} };
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const px = v => (Math.round(v * 100) / 100) + 'px';
  /* Figma stores a bound colour variable's alpha in paint.opacity too. If the token already carries alpha,
     drop the paint opacity so it isn't applied twice. */
  function tokenHasAlpha(name) {
    let v = name, guard = 0;
    while (guard++ < 6) {
      if (window.DS_MAPPED && window.DS_MAPPED[v]) v = window.DS_MAPPED[v][0];
      else if (window.DS_CORE && window.DS_CORE[v]) v = window.DS_CORE[v];
      if (v[0] === '@') { v = v.slice(1); continue; }
      return v[0] === '#' && v.length === 9;
    }
    return false;
  }
  const tv = t => {
    if (typeof t !== 'string') return null;
    if (t[0] !== '$') return t.length === 9 ? hexA(t) : t;
    let [name, op] = t.slice(1).split('@');
    if (op && tokenHasAlpha(name)) op = null;
    const v = 'var(--sy-' + name.replace(/\//g, '-') + ')';
    return op ? 'color-mix(in srgb, ' + v + ' ' + Math.round(op * 100) + '%, transparent)' : v;
  };
  function hexA(h) { const a = parseInt(h.slice(7), 16) / 255; return 'rgb(' + [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(' ') + ' / ' + (Math.round(a * 100) / 100) + ')'; }
  function paint(p) {
    if (typeof p === 'string') return p === 'IMG' ? null : tv(p);
    if (p && p.g) {
      const stops = p.s.map(s => tv(s[1]) + ' ' + Math.round(s[0] * 100) + '%').join(', ');
      return p.g === 'L' ? 'linear-gradient(' + (p.a + 90) + 'deg, ' + stops + ')' : 'radial-gradient(' + stops + ')';
    }
    return null;
  }
  function background(list) {
    const ps = list.map(paint).filter(Boolean);
    if (!ps.length) return null;
    if (ps.length === 1 && !/gradient/.test(ps[0])) return { 'background-color': ps[0] };
    return { background: ps.slice().reverse().map(c => /gradient/.test(c) ? c : 'linear-gradient(' + c + ', ' + c + ')').join(', ') };
  }
  const JC = { M: 'flex-start', C: 'center', X: 'flex-end', B: 'space-between' };
  const AI = { M: 'flex-start', C: 'center', X: 'flex-end', L: 'baseline' };

  /* style object for a node */
  function style(n, parent) {
    const s = {};
    const abs = parent && n.x !== undefined;
    if (abs) { s.position = 'absolute'; s.left = px(n.x); s.top = px(n.y); s.width = px(n.w); s.height = px(n.h); }
    else if (parent && parent.lay) {
      const row = parent.lay.d === 'H';
      const size = (axis, mode) => {
        const dim = axis === 'x' ? 'width' : 'height', val = axis === 'x' ? n.w : n.h, primary = (axis === 'x') === row;
        if (mode === 'L') { if (primary) { s.flex = '1 1 0'; s['min-' + dim] = '0'; } else s['align-self'] = 'stretch'; }
        else if (mode === 'H') { if (primary) s['flex-shrink'] = '0'; }
        else { s[dim] = px(val); if (primary) s['flex-shrink'] = '0'; }
      };
      size('x', n.gr && row ? 'L' : n.sx); size('y', n.gr && !row ? 'L' : n.sy);
    } else if (!parent) {
      if (n.sx !== 'H') s.width = px(n.w);
      if (n.sy !== 'H') s.height = px(n.h);
    }
    if (n.mnw) s['min-width'] = px(n.mnw);
    if (n.mxw) s['max-width'] = px(n.mxw);
    if (n.op !== undefined) s.opacity = n.op;
    if (n.rot) s.transform = 'rotate(' + n.rot + 'deg)';
    if (n.k === 'i') {
      Object.assign(s, { display: 'inline-flex', width: px(n.w), height: px(n.h), 'flex-shrink': '0' });
      if (n.col) s.color = tv(n.col);
      return s;
    }
    if (n.k === 't') {
      s['font-family'] = n.fam === 'Inter' ? 'var(--sy-font-sans)' : (/Mono/.test(n.fam) ? 'var(--sy-font-mono)' : "'" + n.fam + "', var(--sy-font-sans)");
      s['font-size'] = px(n.s); s['font-weight'] = n.fw;
      if (n.lh !== undefined) s['line-height'] = typeof n.lh === 'string' ? n.lh : px(n.lh);
      if (n.ls !== undefined) s['letter-spacing'] = typeof n.ls === 'string' ? (parseFloat(n.ls) / 100) + 'em' : px(n.ls);
      if (n.col && n.col[0]) s.color = paint(n.col[0]);
      if (n.it) s['font-style'] = 'italic';
      if (n.deco) s['text-decoration'] = n.deco === 'U' ? 'underline' : 'line-through';
      if (n.al && n.al !== 'L') s['text-align'] = { C: 'center', R: 'right', J: 'justify' }[n.al];
      if (n.tc) s['text-transform'] = { U: 'uppercase', L: 'lowercase', T: 'capitalize' }[n.tc] || 'none';
      s['white-space'] = n.ar === 'W' ? 'pre' : 'pre-wrap';
      if (n.tr) { s.overflow = 'hidden'; s['text-overflow'] = 'ellipsis'; if (n.tr > 1) { s.display = '-webkit-box'; s['-webkit-line-clamp'] = n.tr; s['-webkit-box-orient'] = 'vertical'; s['white-space'] = 'normal'; } else s['white-space'] = 'nowrap'; }
      if (!abs && parent && parent.lay && n.ar === 'W') { delete s.width; }
      return s;
    }
    // frame / ellipse
    if (n.lay) {
      const L = n.lay;
      s.display = 'flex'; s['flex-direction'] = L.d === 'H' ? 'row' : 'column';
      if (L.p.some(Boolean)) s.padding = L.p.map(px).join(' ');
      if (L.pa !== 'B' && L.g) s.gap = px(L.g);
      if (L.pa && L.pa !== 'M') s['justify-content'] = JC[L.pa];
      s['align-items'] = AI[L.ca] || 'flex-start';
      if (L.wr) { s['flex-wrap'] = 'wrap'; if (L.cg) s['row-gap'] = px(L.cg); }
    }
    if (!abs) s.position = 'relative';
    if (n.bg) Object.assign(s, background(n.bg) || {});
    if (n.k === 'e') s['border-radius'] = '50%';
    else if (n.r) s['border-radius'] = Array.isArray(n.r) ? n.r.map(px).join(' ') : px(n.r);
    const sh = [];
    if (n.bd) {
      const c = paint(n.bd.c[0]);
      if (c && /gradient/.test(c)) {
        // gradient stroke: transparent border + gradient on the border box, fill on the padding box
        const w = Array.isArray(n.bd.w) ? Math.max.apply(null, n.bd.w) : n.bd.w;
        const fill = n.bg ? (n.bg.map(paint).filter(Boolean)[0] || 'transparent') : 'transparent';
        delete s['background-color'];
        s.border = px(w) + ' solid transparent';
        s.background = (/gradient/.test(fill) ? fill : 'linear-gradient(' + fill + ', ' + fill + ')') + ' padding-box, ' + c + ' border-box';
        if (n.lay) s.padding = n.lay.p.map(v => px(Math.max(0, v - w))).join(' ');
      } else if (c) {
        const w = n.bd.w;
        if (n.bd.d) {
          s.border = (Array.isArray(w) ? 1 : w) + 'px dashed ' + c;
          if (Array.isArray(w)) s['border-width'] = w.map(px).join(' ');
        } else if (Array.isArray(w)) {
          if (w[0]) sh.push('inset 0 ' + px(w[0]) + ' 0 0 ' + c);
          if (w[1]) sh.push('inset ' + px(-w[1]) + ' 0 0 0 ' + c);
          if (w[2]) sh.push('inset 0 ' + px(-w[2]) + ' 0 0 ' + c);
          if (w[3]) sh.push('inset ' + px(w[3]) + ' 0 0 0 ' + c);
        } else if (n.bd.a === 'O') sh.push('0 0 0 ' + px(w) + ' ' + c);
        else sh.push('inset 0 0 0 ' + px(w) + ' ' + c);
      }
    }
    if (n.fx) {
      const fxs = [];
      n.fx.forEach(e => {
        if (e.t === 'D') fxs.push(px(e.x) + ' ' + px(e.y) + ' ' + px(e.r) + ' ' + px(e.s) + ' ' + tv(e.c));
        else if (e.t === 'I') fxs.push('inset ' + px(e.x) + ' ' + px(e.y) + ' ' + px(e.r) + ' ' + px(e.s) + ' ' + tv(e.c));
        else if (e.t === 'L') s.filter = 'blur(' + px(e.r / 2) + ')';
        else if (e.t === 'B') s['backdrop-filter'] = 'blur(' + px(e.r / 2) + ')';
      });
      // Figma lists effects bottom-first; CSS paints the first shadow on top
      sh.push(...fxs.reverse());
    }
    // Figma paints drop shadows under inset strokes: order inset strokes first
    if (sh.length) s['box-shadow'] = sh.join(', ');
    if (n.clip) s.overflow = 'hidden';
    return s;
  }
  const css = s => Object.entries(s).map(([k, v]) => k + ':' + v).join(';');
  function iconSvg(ref) {
    const ic = FIG.icons[ref] || (FIG.lib && FIG.lib[ref]);
    if (!ic) return '';
    if (ic.svg.startsWith('PNG:')) return '<img alt="" src="data:image/png;base64,' + ic.svg.slice(4) + '" style="width:100%;height:100%;display:block">';
    return ic.svg;
  }

  /* ------------------------------------------------ preview html (inline styles) */
  function render(n, parent) {
    const s = style(n, parent);
    if (n.img) return '<img alt="" src="data:image/png;base64,' + n.img + '" style="' + css(Object.assign(s, { width: px(n.w), height: px(n.h), display: 'block', 'flex-shrink': '0' })) + '">';
    if (n.k === 'i') return '<span style="' + css(s) + '">' + iconSvg(n.ref) + '</span>';
    if (n.k === 't') return '<span style="' + css(s) + '">' + textHTML(n) + '</span>';
    return '<div style="' + css(s) + '">' + (n.c || []).map(c => render(c, n)).join('') + '</div>';
  }
  function textHTML(n) {
    if (!n.sg) return esc(n.tx);
    return n.sg.map(g => {
      const s = {};
      if (g.s !== n.s) s['font-size'] = px(g.s);
      if (g.fw !== n.fw) s['font-weight'] = g.fw;
      if (g.col && g.col[0] && JSON.stringify(g.col) !== JSON.stringify(n.col)) s.color = paint(g.col[0]);
      if (g.deco) s['text-decoration'] = g.deco === 'U' ? 'underline' : 'line-through';
      return Object.keys(s).length ? '<span style="' + css(s) + '">' + esc(g.tx) + '</span>' : esc(g.tx);
    }).join('');
  }

  /* ------------------------------------------------ token list for a variant */
  function tokensOf(t) {
    const out = [];
    const walk = (n, path) => {
      const p = path + (n.nm ? ' / ' + n.nm : '');
      const add = (prop, v) => { if (typeof v === 'string' && v[0] === '$') { const nm = v.slice(1).split('@')[0]; out.push({ layer: p.replace(/^ \/ /, ''), prop, token: nm, opacity: v.includes('@') && !tokenHasAlpha(nm) ? +v.split('@')[1] : undefined }); } else if (typeof v === 'string' && v[0] === '#') out.push({ layer: p.replace(/^ \/ /, ''), prop, token: null, raw: v }); };
      (n.bg || []).forEach(v => add(n.k === 't' ? 'text' : 'fill', v));
      if (n.bd) n.bd.c.forEach(v => add('stroke', v));
      (n.col && Array.isArray(n.col) ? n.col : []).forEach(v => add('text', v));
      if (n.k === 'i' && n.col) add('icon', n.col);
      (n.fx || []).forEach(e => e.c && add(e.t === 'D' ? 'shadow' : 'inner shadow', e.c));
      (n.c || []).forEach(c => walk(c, p));
    };
    walk(t, '');
    return out;
  }

  /* ------------------------------------------------ code generation */
  const slug = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'el';
  const pascal = s => slug(s).split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('').replace(/^(\d)/, 'C$1');
  const camel = s => { const p = pascal(s); return p.charAt(0).toLowerCase() + p.slice(1); };
  function codegen(set, v) {
    const block = 'sy-' + slug(set.name.replace(/\//g, '-'));
    const used = {}; const rules = []; const texts = [];
    const cls = n => { const b = n === v.t ? block : block + '__' + slug(n.nm || (n.k === 't' ? 'text' : n.k === 'i' ? 'icon' : 'box')); used[b] = (used[b] || 0) + 1; return used[b] > 1 ? b + '-' + used[b] : b; };
    const walk = (n, parent, depth) => {
      const c = cls(n); const s = style(n, parent);
      rules.push('.' + c + ' {\n' + Object.entries(s).map(([k, x]) => '  ' + k + ': ' + x + ';').join('\n') + '\n}');
      const ind = '  '.repeat(depth);
      if (n.img) return ind + '<img class="' + c + '" alt="" src="data:image/png;base64,…" />';
      if (n.k === 'i') { const ic = FIG.icons[n.ref]; return ind + '<span class="' + c + '" aria-hidden="true">' + (ic && !ic.svg.startsWith('PNG:') ? ic.svg : '<!-- ' + (ic ? ic.nm : 'icon') + ' -->') + '</span>'; }
      if (n.k === 't') { const key = camel(n.nm || 'text'); if (!texts.find(x => x.key === key)) texts.push({ key, val: n.tx }); return ind + '<span class="' + c + '" data-text="' + key + '">' + esc(n.tx) + '</span>'; }
      if (!n.c) return ind + '<div class="' + c + '"></div>';
      return ind + '<div class="' + c + '">\n' + n.c.map(x => walk(x, n, depth + 1)).join('\n') + '\n' + ind + '</div>';
    };
    const html = walk(v.t, null, 0);
    const cssText = '/* ' + set.name + ' · ' + (v.n || '') + ' — generated from Figma layers (' + v.id + ') */\n' + rules.join('\n\n') + '\n';
    const name = pascal(set.name.replace(/\//g, ' ')) || 'Component';
    const variantSuffix = Object.values(v.p || {}).map(pascal).join('');
    const comp = name + (variantSuffix && variantSuffix.length < 40 ? variantSuffix : '');
    const fileBase = slug([set.name.replace(/\//g, ' ')].concat(variantSuffix.length < 40 ? Object.values(v.p || {}) : []).join(' '));
    const jsxBody = (mod) => html
      .replace(/ data-text="([a-zA-Z0-9]+)">[^<]*</g, (_, k) => '>{' + k + '}<')
      .replace(/class="([^"]+)"/g, (_, c) => mod ? 'className={styles[\'' + c + '\']}' : 'className="' + c + '"')
      .replace(/ (stroke-width|stroke-linecap|stroke-linejoin|fill-rule|fill-opacity|clip-rule|clip-path|stroke-opacity|stroke-dasharray)=/g, (_, a) => ' ' + a.replace(/-(\w)/g, (__, ch) => ch.toUpperCase()) + '=')
      .replace(/aria-hidden="true"/g, 'aria-hidden')
      .replace(/<!--(.*?)-->/g, '{/*$1*/}');
    const propsDef = texts.map(t => t.key + ' = ' + JSON.stringify(t.val.length > 80 ? t.val.slice(0, 80) + '…' : t.val));
    const tsType = texts.length ? 'export interface ' + comp + 'Props {\n' + texts.map(t => '  ' + t.key + '?: string;').join('\n') + '\n}\n\n' : '';
    const indentJSX = s => s.split('\n').map(l => '    ' + l).join('\n');
    const react = (ts, mod) => (mod ? "import styles from './" + comp + ".module.css';\n\n" : "import './" + fileBase + ".css';\n\n") + (ts ? tsType : '') +
      'export function ' + comp + '(' + (texts.length ? '{ ' + propsDef.join(', ') + ' }' + (ts ? ': ' + comp + 'Props' : '') : '') + ') {\n  return (\n' + indentJSX(jsxBody(mod)) + '\n  );\n}\n';
    return {
      name: comp, block,
      files: {
        html: [{ name: fileBase + '.html', lang: 'html', code: '<!-- Generated from Figma layers. Needs tokens.css and ' + slug(comp) + '.css -->\n' + html }],
        css: [{ name: fileBase + '.css', lang: 'css', code: cssText }],
        react: [{ name: comp + '.jsx', lang: 'js', code: react(false, false) }, { name: 'Example.jsx', lang: 'js', code: "import { " + comp + " } from './" + comp + "';\n\nexport default function Example() {\n  return <" + comp + " />;\n}" }],
        ts: [{ name: comp + '.tsx', lang: 'js', code: react(true, false) }, { name: 'Example.tsx', lang: 'js', code: "import { " + comp + " } from './" + comp + "';\n\nexport default function Example() {\n  return <" + comp + (texts[0] ? ' ' + texts[0].key + '=' + JSON.stringify(texts[0].val.slice(0, 40)) : '') + " />;\n}" }],
        next: [{ name: 'components/ui/' + comp + '.tsx', lang: 'js', code: react(true, true) }, { name: 'components/ui/' + comp + '.module.css', lang: 'css', code: cssText }, { name: 'app/page.tsx', lang: 'js', code: "import { " + comp + " } from '@/components/ui/" + comp + "';\n\nexport default function Page() {\n  return <" + comp + " />;\n}" }]
      }
    };
  }

  /* ------------------------------------------------ variant grid layout */
  function axesOf(set) {
    const ax = [];
    for (const k in (set.props || {})) if (set.props[k].t === 'V') ax.push({ key: k, options: set.props[k].o });
    // keep only options that exist
    ax.forEach(a => a.options = a.options.filter(o => set.v.some(v => v.p && v.p[a.key] === o)));
    return ax.filter(a => a.options.length);
  }
  function gridPlan(set) {
    const ax = axesOf(set);
    if (!ax.length || set.v.length === 1) return { single: true };
    const mode = ax.find(a => /^mode$/i.test(a.key));
    let rest = ax.filter(a => a !== mode);
    const isState = a => /state|interaction|type|property 1/i.test(a.key);
    let col = rest.find(a => /state|interaction/i.test(a.key)) || rest.slice().sort((a, b) => a.options.length - b.options.length)[0];
    if (col && col.options.length > 9) col = rest.find(a => a !== col && a.options.length <= 9) || col;
    rest = rest.filter(a => a !== col);
    let row = rest.slice().sort((a, b) => b.options.length - a.options.length)[0] || null;
    rest = rest.filter(a => a !== row);
    const groups = (mode ? [mode] : []).concat(rest);
    return { col, row, groups, mode };
  }
  function combos(axes) {
    let out = [{}];
    axes.forEach(a => { const n = []; out.forEach(p => a.options.forEach(o => n.push(Object.assign({}, p, { [a.key]: o })))); out = n; });
    return out;
  }
  function findVariant(set, props) {
    return set.v.findIndex(v => Object.keys(props).every(k => v.p[k] === props[k]));
  }

  window.FR = { render, style, tokensOf, codegen, gridPlan, combos, findVariant, axesOf, iconSvg, tv, FIG, slug, pascal };
})();
