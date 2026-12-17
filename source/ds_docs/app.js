/* Syntroper design system docs — app */
(function () {
  const META = window.DS_META, CORE = window.DS_CORE, MAPPED = window.DS_MAPPED, COMP_T = window.DS_COMP_TOKENS;
  const COMPS = window.DS_COMPONENTS, TYPE = window.DS_TYPE, SIZES = window.DS_SIZES, ICON = window.DS_ICON;
  const MODES = ['dark', 'light'];
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  const words = k => cap(k.replace(/([A-Z])/g, ' $1').toLowerCase());
  const cssVar = n => '--sy-' + n.replace(/\//g, '-');

  /* ------------------------------------------------------------ token engine */
  const OVR = {};
  const coreHex = n => OVR[n] || CORE[n];
  function resolve(token, mi) {
    if (!token) return null;
    if (token.startsWith('#')) return { hex: token, chain: [token] };
    if (COMP_T[token]) { const r = resolve(COMP_T[token][mi], mi); return { hex: r.hex, chain: [token].concat(r.chain) }; }
    if (MAPPED[token]) {
      const val = MAPPED[token][mi];
      if (val.startsWith('@')) { const r = resolve(val.slice(1), mi); return { hex: r.hex, chain: [token].concat(r.chain) }; }
      return { hex: val, chain: [token, val] };
    }
    if (CORE[token]) return { hex: coreHex(token), chain: [token] };
    return { hex: '?', chain: [token] };
  }
  const refVal = v => v.startsWith('@') ? 'var(' + cssVar(v.slice(1)) + ')' : v;
  function fontStack() { return "'Inter', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"; }
  function tokensCSS(opts = {}) {
    const withOvr = opts.overrides !== false;
    let s = '/* Syntroper tokens — generated from Figma "' + META.fileName + '" on ' + META.readOn + ' */\n:root {\n';
    s += '  --sy-font-sans: ' + fontStack() + ";\n  --sy-font-mono: 'JetBrains Mono', ui-monospace, monospace;\n\n  /* Core colours (Brand collection) */\n";
    for (const k in CORE) s += '  ' + cssVar(k) + ': ' + (withOvr ? coreHex(k) : CORE[k]) + ';\n';
    s += '\n  /* Size scale (size/*), spacing/* and radius/* alias it 1:1 */\n';
    for (const n of SIZES) s += '  --sy-spacing-' + n + ': ' + n + 'px;\n';
    for (const n of SIZES) s += '  --sy-radius-' + n + ': ' + n + 'px;\n';
    s += '  --sy-radius-full: 9999px;\n}\n';
    MODES.forEach((m, mi) => {
      s += '\n' + (mi === 0 ? ':root,\n[data-theme="dark"]' : '[data-theme="light"]') + ' {\n  color-scheme: ' + m + ';\n';
      for (const k in MAPPED) s += '  ' + cssVar(k) + ': ' + refVal(MAPPED[k][mi]) + ';\n';
      s += '\n  /* Component tokens */\n';
      for (const k in COMP_T) {
        if (k === 'ring') { s += '  --sy-ring: ' + COMP_T.ring[0] + ';\n'; continue; }
        const v = COMP_T[k][mi]; s += '  ' + cssVar(k) + ': ' + (v.startsWith('#') ? v : 'var(' + cssVar(v) + ')') + ';\n';
      }
      s += '}\n';
    });
    return s;
  }
  /* subset of tokens a CSS string needs (follows aliases) */
  function usedTokensCSS(css) {
    const need = new Set();
    const walk = name => {
      if (need.has(name)) return; need.add(name);
      for (const mi of [0, 1]) {
        let v = null;
        if (MAPPED[name]) v = MAPPED[name][mi];
        else if (COMP_T[name] && name !== 'ring') v = '@' + COMP_T[name][mi];
        if (v && v.startsWith('@')) walk(v.slice(1));
      }
    };
    const all = Object.keys(CORE).concat(Object.keys(MAPPED), Object.keys(COMP_T).filter(k => k !== 'ring'));
    const byVar = {}; all.forEach(n => byVar[cssVar(n)] = n);
    (css.match(/--sy-[a-z0-9-]+/g) || []).forEach(v => { if (byVar[v]) walk(byVar[v]); });
    if (/--sy-ring/.test(css)) { walk('bg/canvas'); walk('border/focus'); }
    const sp = Array.from(new Set(css.match(/--sy-(spacing|radius)-[a-z0-9]+/g) || []));
    let s = '/* Tokens used by this component. Full set: tokens.css */\n:root {\n  --sy-font-sans: ' + fontStack() + ';\n';
    sp.forEach(v => s += '  ' + v + ': ' + (v.endsWith('full') ? '9999' : v.split('-').pop()) + 'px;\n');
    Object.keys(CORE).filter(k => need.has(k)).forEach(k => s += '  ' + cssVar(k) + ': ' + coreHex(k) + ';\n');
    s += '}\n';
    MODES.forEach((m, mi) => {
      s += '\n' + (mi === 0 ? ':root,\n[data-theme="dark"]' : '[data-theme="light"]') + ' {\n';
      Object.keys(MAPPED).filter(k => need.has(k)).forEach(k => s += '  ' + cssVar(k) + ': ' + refVal(MAPPED[k][mi]) + ';\n');
      Object.keys(COMP_T).filter(k => need.has(k)).forEach(k => { const v = COMP_T[k][mi]; s += '  ' + cssVar(k) + ': ' + (v.startsWith('#') ? v : 'var(' + cssVar(v) + ')') + ';\n'; });
      if (/--sy-ring/.test(css)) s += '  --sy-ring: ' + COMP_T.ring[0] + ';\n';
      s += '}\n';
    });
    return s;
  }
  function applyOverrides() {
    const root = document.documentElement.style;
    for (const k in CORE) root.removeProperty(cssVar(k));
    for (const k in OVR) {
      root.setProperty(cssVar(k), OVR[k]);
      for (const a in CORE) if (a.startsWith(k + '-a')) { const alpha = CORE[a].slice(7); const v = OVR[k] + alpha; root.setProperty(cssVar(a), v); }
    }
    renderEditChip();
  }
  const usedBy = name => {
    const out = [];
    for (const k in MAPPED) MAPPED[k].forEach((v, mi) => { if (v === '@' + name) out.push([k, MODES[mi]]); });
    return out;
  };

  /* ------------------------------------------------------------ state */
  const S = {
    page: 'overview', preview: 'dark', chrome: 'dark', edit: false,
    sel: {}, opts: {}, tab: 'html', file: 0, color: 'color/indigo/500', type: 'regular/md', q: ''
  };
  COMPS.forEach(c => {
    S.sel[c.id] = {}; c.axes.forEach(a => S.sel[c.id][a.key] = a.options[0]);
    S.opts[c.id] = {}; c.opts.forEach(o => S.opts[c.id][o.key] = o.def);
  });

  /* ------------------------------------------------------------ highlighter */
  const RX = {
    html: /(<!--[\s\S]*?-->)|(<\/?[a-zA-Z][\w-]*)|(\s[a-zA-Z-:]+(?==))|("[^"]*")|(\/?>)/g,
    css: /(\/\*[\s\S]*?\*\/)|("[^"]*")|(--[a-z0-9-]+)|(#[0-9a-fA-F]{3,8}\b)|(^[^{}\n:;]+(?=\s*\{)|^[^{}\n:;]+,(?=\s*$))|(\b[a-z-]+(?=\s*:[^:]))|(\b\d+(?:\.\d+)?(?:px|ms|s|%)?\b)/gm,
    js: /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`)|(\b(?:import|export|from|function|return|const|let|type|interface|extends|default|if|else|as|typeof|undefined|true|false|null|new)\b)|(<\/?[A-Za-z][\w.]*|\/?>)|(\b\d+(?:\.\d+)?\b)/g,
    json: /("(?:[^"\\]|\\.)*")(\s*:)?|(\b(?:true|false|null)\b)|(-?\b\d+(?:\.\d+)?\b)/g
  };
  const CLS = {
    html: ['c', 't', 'a', 's', 't'], css: ['c', 's', 'v', 'n', 'sel', 'p', 'n'], js: ['c', 's', 'k', 't', 'n'], json: ['s', null, 'k', 'n']
  };
  function hl(code, lang) {
    const rx = RX[lang] || RX.js, cl = CLS[lang] || CLS.js;
    rx.lastIndex = 0;
    let out = '', i = 0, m;
    while ((m = rx.exec(code))) {
      if (m[0] === '') { rx.lastIndex++; continue; }
      out += esc(code.slice(i, m.index));
      let g = 1; while (g < m.length && m[g] === undefined) g++;
      let c = cl[g - 1];
      if (lang === 'json' && g === 1) c = m[2] ? 'p' : 's';
      out += c ? '<span class="h-' + c + '">' + esc(m[0]) + '</span>' : esc(m[0]);
      i = m.index + m[0].length;
    }
    return out + esc(code.slice(i));
  }

  /* ------------------------------------------------------------ html formatter */
  function fmtHTML(h) {
    const svgs = [];
    h = h.replace(/<svg[\s\S]*?<\/svg>/g, s => { svgs.push(s); return '\u0000' + (svgs.length - 1) + '\u0000'; });
    const toks = h.match(/<[^>]+>|\u0000\d+\u0000|[^<\u0000]+/g) || [];
    const VOID = /^<(input|br|img|hr|meta|link)\b/;
    const lines = []; let d = 0;
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i];
      if (/^<\//.test(t)) { d--; lines.push('  '.repeat(Math.max(d, 0)) + t); continue; }
      if (/^</.test(t) && !VOID.test(t) && toks[i + 1] && !/^</.test(toks[i + 1]) && !/^\u0000/.test(toks[i + 1]) && /^<\//.test(toks[i + 2] || '')) {
        lines.push('  '.repeat(d) + t + toks[i + 1] + toks[i + 2]); i += 2; continue;
      }
      if (/^</.test(t) && /^<\//.test(toks[i + 1] || '') && !VOID.test(t)) { lines.push('  '.repeat(d) + t + toks[i + 1]); i++; continue; }
      lines.push('  '.repeat(d) + t);
      if (/^<[a-z]/i.test(t) && !VOID.test(t)) d++;
    }
    return lines.join('\n').replace(/\u0000(\d+)\u0000/g, (_, n) => svgs[n]);
  }

  /* ------------------------------------------------------------ code files */
  const moduleCSS = css => css
    .replace(/\.sy-([a-z]+)(?:--([a-z]+)|__([a-z]+))?/g, (_, b, mod, el) => '.' + (mod || el || b))
    .replace(/sy-spin/g, 'spin');
  function componentFiles(c, tab) {
    const v = S.sel[c.id], o = S.opts[c.id];
    const use = c.usage(v, o);
    const needsClient = ['checkbox', 'toggle'].includes(c.id);
    if (tab === 'html') {
      const live = Object.values(v).find(x => ['hover', 'pressed', 'focused', 'typing'].includes(x));
      const note = live ? '\n<!-- "' + live + '" comes from :hover / :active / :focus-visible / :focus-within. Add data-state="' + (live === 'typing' ? 'focused' : live) + '" to force it, e.g. in docs or tests. -->' : '';
      return [{ name: c.file + '.html', lang: 'html', code: '<!-- Needs tokens.css and ' + c.file + '.css -->' + note + '\n' + fmtHTML(c.html(v, o, false)) }];
    }
    if (tab === 'css') return [
      { name: c.file + '.css', lang: 'css', code: c.css },
      { name: 'tokens (used).css', lang: 'css', code: usedTokensCSS(c.css) }
    ];
    if (tab === 'react') return [
      { name: c.react + '.jsx', lang: 'js', code: c.reactSrc(false, false) },
      { name: 'Example.jsx', lang: 'js', code: "import { " + c.react + " } from './" + c.react + "';\n\nexport default function Example() {\n  return " + use + ";\n}" }
    ];
    if (tab === 'ts') return [
      { name: c.react + '.tsx', lang: 'js', code: c.reactSrc(true, false) },
      { name: 'Example.tsx', lang: 'js', code: "import { " + c.react + " } from './" + c.react + "';\n\nexport default function Example() {\n  return " + use + ";\n}" }
    ];
    if (tab === 'next') return [
      { name: 'components/ui/' + c.react + '.tsx', lang: 'js', code: (needsClient ? "'use client';\n\n" : '') + c.reactSrc(true, true) },
      { name: 'components/ui/' + c.react + '.module.css', lang: 'css', code: moduleCSS(c.css) },
      { name: 'app/layout.tsx', lang: 'js', code: "import { Inter } from 'next/font/google';\nimport './tokens.css'; // download from the top bar\n\nconst inter = Inter({ subsets: ['latin'], variable: '--sy-font-inter' });\n\nexport default function RootLayout({ children }: { children: React.ReactNode }) {\n  return (\n    <html lang=\"en\" data-theme=\"dark\" className={inter.variable}>\n      <body>{children}</body>\n    </html>\n  );\n}" },
      { name: 'app/page.tsx', lang: 'js', code: (needsClient || c.id === 'toggle' ? "'use client';\n\n" : '') + (c.id === 'toggle' ? "import { useState } from 'react';\n" : '') + "import { " + c.react + " } from '@/components/ui/" + c.react + "';\n\nexport default function Page() {\n" + (c.id === 'toggle' ? '  const [on, setOn] = useState(' + (v.state === 'on') + ');\n' : '') + "  return " + use.replace('checked={' + (v.state === 'on') + '}', 'checked={on}') + ";\n}" }
    ];
    if (tab === 'json') return [{ name: c.file + '.' + Object.values(v).join('.') + '.json', lang: 'json', code: JSON.stringify(variantSpec(c, v, o), null, 2) }];
    return [];
  }
  function typeSpec(name) {
    const t = TYPE.find(x => x[0] === name); if (!t) return null;
    return { style: t[0], fontFamily: t[5] ? 'JetBrains Mono' : 'Inter', fontWeight: t[1], fontSize: t[2], lineHeight: t[3], letterSpacing: t[4] ? t[4] + '%' : 0 };
  }
  function layoutSpec(c) {
    const o = {};
    for (const k in c.layout) {
      const v = c.layout[k];
      if (k === 'typography') o.typography = typeSpec(v);
      else if (Array.isArray(v)) o[k] = v[1] ? { px: v[0], token: v[1] } : { px: v[0] };
      else o[k] = v;
    }
    return o;
  }
  function colorSpec(t) {
    const o = {};
    for (const r in t) {
      if (typeof t[r] !== 'string') continue;
      o[r] = { token: t[r] };
      MODES.forEach((m, mi) => { const x = resolve(t[r], mi); o[r][m] = { hex: x.hex, via: x.chain.slice(1) }; });
    }
    return o;
  }
  function variantSpec(c, v, o) {
    const t = c.table(v);
    const roles = {}; const cs = colorSpec(t);
    for (const r in cs) roles[c.roles[r] ? r + ' (' + c.roles[r] + ')' : r] = cs[r];
    return {
      component: c.name,
      figma: { nodeId: c.figma, url: META.figmaUrl(c.figma) },
      variant: v,
      options: o,
      layout: layoutSpec(c),
      colors: roles,
      effects: c.effects(t),
      html: c.html(v, o, false)
    };
  }
  function combos(c) {
    let out = [{}];
    c.axes.forEach(a => { const n = []; out.forEach(p => a.options.forEach(op => n.push(Object.assign({}, p, { [a.key]: op })))); out = n; });
    return out;
  }
  function categorySpec(c) {
    const o = {}; c.opts.forEach(x => o[x.key] = x.def);
    return {
      component: c.name,
      group: c.group,
      figma: { file: META.fileName, fileKey: META.fileKey, nodeId: c.figma, url: META.figmaUrl(c.figma), variantsInFigma: c.variants, readOn: META.readOn },
      summary: c.summary,
      axes: Object.fromEntries(c.axes.map(a => [a.key, a.options])),
      options: c.opts.map(x => ({ key: x.key, type: x.type, default: x.def })),
      layout: layoutSpec(c),
      roles: c.roles,
      variants: combos(c).map(v => { const t = c.table(v); return { variant: v, colors: colorSpec(t), effects: c.effects(t), html: c.html(v, o, false) }; }),
      notes: c.notes,
      css: c.css,
      tokensCss: usedTokensCSS(c.css)
    };
  }
  function categoryMD(c) {
    const sp = categorySpec(c);
    let s = '# ' + c.name + '\n\n' + c.summary + '\n\n';
    s += '- Figma: [' + c.figma + '](' + sp.figma.url + ') · ' + c.variants + ' variants · read ' + META.readOn + '\n';
    s += '- Axes: ' + c.axes.map(a => a.label + ' (' + a.options.join(', ') + ')').join(' × ') + '\n';
    if (c.opts.length) s += '- Options: ' + c.opts.map(x => x.label + ' (' + x.type + ', default ' + x.def + ')').join(', ') + '\n';
    s += '\n## Layout\n\n| Property | Value | Token |\n|---|---|---|\n';
    for (const k in sp.layout) {
      const v = sp.layout[k];
      if (k === 'typography') s += '| Typography | ' + v.fontFamily + ' ' + v.fontWeight + ' · ' + v.fontSize + '/' + v.lineHeight + ' | ' + v.style + ' |\n';
      else if (typeof v === 'object') s += '| ' + words(k) + ' | ' + v.px + (typeof v.px === 'number' ? 'px' : '') + ' | ' + (v.token || '—') + ' |\n';
      else s += '| ' + words(k) + ' | ' + v + ' | — |\n';
    }
    s += '\n## Variants\n\n| Variant | Role | Token | Dark | Light |\n|---|---|---|---|---|\n';
    sp.variants.forEach(x => {
      const name = Object.values(x.variant).join(' / ');
      const rs = Object.keys(x.colors);
      if (!rs.length) s += '| ' + name + ' | — | — | — | — |\n';
      rs.forEach((r, i) => s += '| ' + (i ? '' : name) + ' | ' + (c.roles[r] || r) + ' | `' + x.colors[r].token + '` | ' + x.colors[r].dark.hex + ' | ' + x.colors[r].light.hex + ' |\n');
      if (x.effects.length) s += '| | Effects | ' + x.effects.join('; ') + ' | | |\n';
    });
    s += '\n## Figma notes\n\n' + c.notes.map(n => '- ' + n).join('\n') + '\n';
    s += '\n## CSS\n\n```css\n' + c.css + '```\n\n## Tokens used\n\n```css\n' + sp.tokensCss + '```\n\n## React (TypeScript)\n\n```tsx\n' + c.reactSrc(true, false) + '\n```\n';
    return s;
  }

  /* foundations specs */
  function coreSpec() {
    const fam = {};
    for (const k in CORE) { const f = k.split('/')[1]; (fam[f] = fam[f] || {})[k.split('/')[2]] = { token: k, hex: coreHex(k), cssVar: cssVar(k), usedBy: usedBy(k).map(u => u[0] + ' (' + u[1] + ')') }; }
    return { collection: 'Brand', collectionId: META.coreCollection, file: META.fileName, readOn: META.readOn, edited: Object.keys(OVR).length ? OVR : undefined, colors: fam, $dtcg: dtcg() };
  }
  function dtcg() {
    const o = {};
    for (const k in CORE) { const p = k.split('/'); let n = o; p.forEach((x, i) => { if (i === p.length - 1) n[x] = { $type: 'color', $value: coreHex(k) }; else n = n[x] = n[x] || {}; }); }
    return o;
  }
  function coreMD() {
    let s = '# Core colours\n\nFigma variable collection **Brand** (`' + META.coreCollection + '`), one mode. Read ' + META.readOn + '.\n';
    if (Object.keys(OVR).length) s += '\n> Contains ' + Object.keys(OVR).length + ' edited value(s) from the docs edit mode.\n';
    const fam = {}; for (const k in CORE) (fam[k.split('/')[1]] = fam[k.split('/')[1]] || []).push(k);
    for (const f in fam) {
      s += '\n## ' + cap(f) + '\n\n| Token | Hex | CSS variable | Used by (mapped) |\n|---|---|---|---|\n';
      fam[f].forEach(k => s += '| `' + k + '` | ' + coreHex(k) + (OVR[k] ? ' (was ' + CORE[k] + ')' : '') + ' | `' + cssVar(k) + '` | ' + (usedBy(k).map(u => u[0] + ' ' + u[1]).join(', ') || '—') + ' |\n');
    }
    return s;
  }
  function typeMD() {
    let s = '# Typography\n\nLocal text styles in Figma. Inter for UI, JetBrains Mono for code. Letter spacing is % of font size.\n\n| Style | Family | Weight | Size | Line height | Letter spacing |\n|---|---|---|---|---|---|\n';
    TYPE.forEach(t => s += '| `' + t[0] + '` | ' + (t[5] ? 'JetBrains Mono' : 'Inter') + ' | ' + t[1] + ' | ' + t[2] + 'px | ' + t[3] + 'px | ' + (t[4] ? t[4] + '%' : '0') + ' |\n');
    return s;
  }
  function typeCSS(names) {
    return names.map(n => { const t = TYPE.find(x => x[0] === n); return '.sy-text-' + n.replace('/', '-') + ' {\n  font-family: var(' + (t[5] ? '--sy-font-mono' : '--sy-font-sans') + ');\n  font-weight: ' + t[1] + ';\n  font-size: ' + t[2] + 'px;\n  line-height: ' + t[3] + 'px;' + (t[4] ? '\n  letter-spacing: ' + (t[4] / 100) + 'em;' : '') + '\n}'; }).join('\n\n') + '\n';
  }
  function spacingMD() {
    return '# Spacing and radius\n\n`size/*` in the Brand collection runs 0–100 in steps of 2, plus `size/full` = 9999. `spacing/*` and `radius/*` in Mapped alias it 1:1 in every mode.\n\n| Token | px |\n|---|---|\n' + SIZES.map(n => '| `spacing/' + n + '` · `radius/' + n + '` | ' + n + ' |').join('\n') + '\n| `radius/full` | 9999 |\n';
  }

  /* ------------------------------------------------------------ download / copy */
  function download(name, text, type) {
    const b = new Blob([text], { type: type || 'text/plain' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name.split('/').pop();
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 200);
    toast('Downloaded ' + a.download);
  }
  function copy(text) {
    const done = () => toast('Copied');
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
    function fallback() { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (e) { toast('Copy failed'); } t.remove(); }
  }
  let toastT;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 1600); }
  function pageDownload(kind) {
    const c = COMPS.find(x => x.id === S.page);
    if (c) return kind === 'md' ? download(c.file + '.spec.md', categoryMD(c), 'text/markdown') : download(c.file + '.spec.json', JSON.stringify(categorySpec(c), null, 2), 'application/json');
    if (S.page === 'colors') return kind === 'md' ? download('core-colours.spec.md', coreMD()) : download('core-colours.spec.json', JSON.stringify(coreSpec(), null, 2));
    if (S.page === 'type') return kind === 'md' ? download('typography.spec.md', typeMD()) : download('typography.spec.json', JSON.stringify(TYPE.map(t => typeSpec(t[0])), null, 2));
    const fam = FAMS.find(x => x.id === S.page);
    if (fam) return kind === 'md' ? download(fam.id + '.spec.md', famMD(fam), 'text/markdown') : download(fam.id + '.spec.json', JSON.stringify(famSpec(fam), null, 2), 'application/json');
    if (S.page === 'icons') return kind === 'md' ? download('icons.md', '# Icons\n\n| Name | Set | Category | Size | Figma |\n|---|---|---|---|---|\n' + ICON_IDS.map(k => '| ' + LIB[k].nm + ' | ' + LIB[k].set + ' | ' + (LIB[k].cat || '') + ' | ' + LIB[k].w + '×' + LIB[k].h + ' | ' + k + ' |').join('\n') + '\n') : download('icons.json', JSON.stringify(ICON_IDS.map(k => ({ id: k, name: LIB[k].nm, set: LIB[k].set, category: LIB[k].cat, size: [LIB[k].w, LIB[k].h], svg: LIB[k].svg })), null, 1), 'application/json');
    if (S.page === 'spacing') return kind === 'md' ? download('spacing-radius.spec.md', spacingMD()) : download('spacing-radius.spec.json', JSON.stringify({ spacing: Object.fromEntries(SIZES.map(n => ['spacing/' + n, n])), radius: Object.assign(Object.fromEntries(SIZES.map(n => ['radius/' + n, n])), { 'radius/full': 9999 }) }, null, 2));
  }
  function downloadAll() {
    const all = { generatedFrom: { file: META.fileName, fileKey: META.fileKey, readOn: META.readOn }, coreColors: coreSpec(), mapped: MAPPED, componentTokens: COMP_T, typography: TYPE.map(t => typeSpec(t[0])), sizes: SIZES, components: COMPS.map(categorySpec), figmaComponents: FAMS.map(famSpec), icons: ICON_IDS.map(k => ({ id: k, name: LIB[k].nm, set: LIB[k].set, category: LIB[k].cat, svg: LIB[k].svg })) };
    download('syntroper-design-system.json', JSON.stringify(all, null, 2), 'application/json');
  }

  /* ------------------------------------------------------------ sidebar */
  const FAMS = window.DS_FAMILIES || [];
  const FIGSETS = (window.DS_FIGMA && window.DS_FIGMA.sets) || {};
  const LIB = (window.DS_FIGMA && window.DS_FIGMA.lib) || {};
  const famCount = f => f.sets.reduce((n, s) => n + (FIGSETS[s[0]] ? FIGSETS[s[0]].v.length : 0), 0);
  const famItems = g => FAMS.filter(f => f.group === g).map(f => [f.id, f.name, famCount(f)]);
  const NAV = [
    { title: 'Get started', items: [['overview', 'Overview']] },
    { title: 'Foundations', items: [['colors', 'Core colours', Object.keys(CORE).length], ['type', 'Typography', TYPE.length], ['spacing', 'Spacing and radius', SIZES.length + 1], ['icons', 'Icons', Object.keys(LIB).length]] },
    { title: 'Actions', items: [['button', 'Button', 30]].concat(famItems('Actions')) },
    { title: 'Selection', items: [['checkbox', 'Checkbox', 24], ['radio', 'Radio', 16], ['toggle', 'Toggle', 8]].concat(famItems('Selection')) },
    { title: 'Inputs', items: [['field', 'Input field', 28], ['hint', 'Input hint', 3]] },
    { title: 'Navigation', items: famItems('Navigation') },
    { title: 'Data display', items: famItems('Data display') },
    { title: 'Menus & popovers', items: famItems('Menus & popovers') },
    { title: 'Tables', items: famItems('Tables') },
    { title: 'Chat', items: famItems('Chat') }
  ];
  function renderSidebar() {
    const q = S.q.toLowerCase();
    let h = '';
    NAV.forEach(g => {
      const items = g.items.filter(i => !q || i[1].toLowerCase().includes(q) || g.title.toLowerCase().includes(q));
      if (!items.length) return;
      h += '<div class="nav-g"><div class="nav-t">' + g.title + '</div>';
      items.forEach(i => h += '<a href="#' + i[0] + '" class="nav-i' + (S.page === i[0] ? ' on' : '') + '"><span>' + i[1] + '</span>' + (i[2] ? '<em>' + i[2] + '</em>' : '') + '</a>');
      h += '</div>';
    });
    const up = window.DS_UPCOMING.filter(u => !q || u[0].toLowerCase().includes(q));
    if (up.length) {
      h += '<div class="nav-g"><div class="nav-t">Not imported yet</div>';
      up.forEach(u => h += '<a class="nav-i off" href="' + META.figmaUrl(u[1]) + '" target="_blank" rel="noopener" title="Open in Figma"><span>' + u[0] + '</span><em>' + u[2] + '</em></a>');
      h += '</div>';
    }
    $('#navList').innerHTML = h || '<div class="nav-empty">Nothing matches “' + esc(S.q) + '”</div>';
  }

  /* ------------------------------------------------------------ preview frames */
  function frames(inner, cls = '') {
    const ms = S.preview === 'both' ? ['dark', 'light'] : [S.preview];
    return '<div class="pv-row ' + cls + '">' + ms.map(m => '<div class="pv" data-theme="' + m + '">' + (S.preview === 'both' ? '<span class="pv-tag">' + cap(m) + '</span>' : '') + inner(m) + '</div>').join('') + '</div>';
  }
  const swatch = hex => '<i class="sw" style="--c:' + hex + '"></i>';

  /* ------------------------------------------------------------ pages */
  function pageHead(crumb, title, desc, extra) {
    return '<header class="ph"><div class="crumb">' + crumb + '</div><div class="ph-row"><h1>' + title + '</h1><div class="ph-act">' + (extra || '') +
      '<button class="btn-d" data-dl="md">' + svgDl + 'Spec .md</button><button class="btn-d" data-dl="json">' + svgDl + 'Spec .json</button></div></div><p class="lead">' + desc + '</p></header>';
  }
  const svgDl = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.33" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2.7v7.6M4.7 7 8 10.3 11.3 7M3 13.3h10"/></svg>';
  const svgExt = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.33" stroke-linecap="round" stroke-linejoin="round"><path d="M9.3 2.7h4v4M13.3 2.7 7.3 8.7M11.3 9.3v3.4a.7.7 0 0 1-.6.6H3.3a.7.7 0 0 1-.6-.6V5.3c0-.3.3-.6.6-.6h3.4"/></svg>';
  const figmaBtn = id => '<a class="btn-d" href="' + META.figmaUrl(id) + '" target="_blank" rel="noopener">' + svgExt + 'Figma</a>';

  function overviewPage() {
    const card = (id, t, d, n) => '<a class="ov-card" href="#' + id + '"><div class="ov-n">' + n + '</div><div class="ov-t">' + t + '</div><div class="ov-d">' + d + '</div></a>';
    return '<header class="ph"><div class="crumb">Syntroper design system</div><div class="ph-row"><h1>Overview</h1><div class="ph-act"><button class="btn-d" data-act="tokens">' + svgDl + 'tokens.css</button><button class="btn-d" data-act="all">' + svgDl + 'Everything .json</button></div></div>' +
      '<p class="lead">Internal reference for the Arcus and Codona UI. Every value on these pages was read from the Figma file “' + META.fileName + '” on ' + META.readOn + '. Pick a component on the left, click any state to see its code, and download the full spec for a whole category in one go.</p></header>' +
      '<section class="ov-grid">' +
      card('colors', 'Core colours', 'The Brand collection. Edit mode lets you change a value and watch every component update.', Object.keys(CORE).length + ' colours') +
      card('type', 'Typography', 'Inter text styles from 10 to 64px, plus JetBrains Mono for code.', TYPE.length + ' styles') +
      card('spacing', 'Spacing and radius', 'One 2px step scale shared by spacing and radius.', '52 steps') +
      card('button', 'Button', 'Primary, secondary, tertiary, link, destructive.', '30 variants') +
      card('checkbox', 'Checkbox', 'Checked, unchecked, indeterminate.', '24 variants') +
      card('radio', 'Radio', 'Selected and unselected.', '16 variants') +
      card('toggle', 'Toggle', 'On / off switch.', '8 variants') +
      card('field', 'Input field', 'Text, select, search, textarea.', '28 variants') +
      card('hint', 'Input hint', 'Default, error, success.', '3 variants') +
      card('icons', 'Icons', 'Untitled UI and legacy icons with SVG and React code.', Object.keys(LIB).length + ' icons') +
      FAMS.map(f => card(f.id, f.name, f.group, famCount(f) + ' variants')).join('') +
      '</section>' +
      '<section class="card"><h2>How to use it</h2><ol class="steps">' +
      '<li><b>Add the tokens.</b> Download <code>tokens.css</code> from the top bar and load it once. It defines core colours, mapped dark and light tokens, spacing and radius as CSS variables.</li>' +
      '<li><b>Set the theme.</b> Put <code>data-theme="dark"</code> or <code>data-theme="light"</code> on <code>&lt;html&gt;</code> or any container. Dark is the default.</li>' +
      '<li><b>Add a component.</b> Copy the component CSS and markup, or the React / TypeScript / Next.js file, from the code panel on the right.</li>' +
      '<li><b>Hand it to someone.</b> “Spec .md” and “Spec .json” on each page export every variant with token names and resolved dark and light hex values.</li>' +
      '</ol></section>' +
      '<section class="card"><h2>How tokens connect</h2><div class="chain"><div><b>Core</b><span>color/gray/0 = #ffffff</span></div><i>→</i><div><b>Mapped</b><span>bg/primary-action: dark → color/gray/0, light → color/gray-light/950</span></div><i>→</i><div><b>Component</b><span>Button primary background</span></div></div><p class="muted">Change a core colour and everything mapped to it changes in both themes. That is what edit mode on Core colours shows.</p></section>';
  }

  function componentPage(c) {
    const v = S.sel[c.id], o = S.opts[c.id];
    let h = pageHead('Components · ' + c.group, c.name, c.summary, figmaBtn(c.figma));
    // playground
    h += '<section class="card play"><div class="card-h"><h2>Playground</h2><span class="muted">' + (Object.values(v).some(x => ['hover', 'pressed', 'focused', 'typing'].includes(x)) ? 'State is forced. Set it to default to try it live.' : 'Live. Hover, click and tab through it.') + '</span></div>';
    h += frames(() => '<div class="pv-stage">' + c.html(v, o, true) + (c.id === 'field' ? '' : '') + '</div>', 'big');
    h += '<div class="ctrls">';
    c.axes.forEach(a => {
      h += '<div class="ctrl"><label>' + a.label + '</label><div class="seg">' + a.options.map(op => '<button data-axis="' + a.key + '" data-val="' + op + '" class="' + (v[a.key] === op ? 'on' : '') + '">' + cap(op) + '</button>').join('') + '</div></div>';
    });
    c.opts.forEach(x => {
      if (x.type === 'bool') h += '<div class="ctrl"><label>' + x.label + '</label><button class="sw-t' + (o[x.key] ? ' on' : '') + '" data-opt="' + x.key + '" role="switch" aria-checked="' + !!o[x.key] + '"><span></span></button></div>';
      else h += '<div class="ctrl"><label>' + x.label + '</label><input class="inp-d" data-opt="' + x.key + '" value="' + esc(o[x.key]) + '"></div>';
    });
    h += '</div></section>';
    // states grid
    const [rk, ck] = c.grid;
    const ra = c.axes.find(a => a.key === rk), ca = ck ? c.axes.find(a => a.key === ck) : null;
    h += '<section class="card"><div class="card-h"><h2>States</h2><span class="muted">' + combos(c).length + ' variants · click one to open its code</span></div>';
    const ms = S.preview === 'both' ? ['dark', 'light'] : [S.preview];
    ms.forEach(m => {
      h += '<div class="grid-wrap pv" data-theme="' + m + '">' + (ms.length > 1 ? '<span class="pv-tag">' + cap(m) + '</span>' : '') + '<table class="sg"><thead><tr><th></th>' + (ca ? ca.options.map(x => '<th>' + cap(x) + '</th>').join('') : '<th></th>') + '</tr></thead><tbody>';
      ra.options.forEach(r => {
        h += '<tr><th>' + cap(r) + '</th>';
        (ca ? ca.options : [null]).forEach(cc => {
          const vv = Object.assign({}, v, { [rk]: r }); if (ck) vv[ck] = cc;
          const on = Object.keys(vv).every(k => vv[k] === v[k]);
          h += '<td><div role="button" tabindex="0" class="cell' + (on ? ' on' : '') + '" data-pick=\'' + JSON.stringify(vv) + '\' title="' + Object.values(vv).map(cap).join(' / ') + '"><span class="cell-in" inert>' + c.html(vv, o, true) + '</span></div></td>';
        });
        h += '</tr>';
      });
      h += '</tbody></table></div>';
    });
    h += '</section>';
    // spec + tokens
    const t = c.table(v);
    h += '<section class="two"><div class="card"><div class="card-h"><h2>Anatomy</h2></div><table class="kv">';
    const L = layoutSpec(c);
    for (const k in L) {
      const x = L[k];
      if (k === 'typography') h += '<tr><td>Typography</td><td>' + x.fontFamily + ' ' + x.fontWeight + ' · ' + x.fontSize + '/' + x.lineHeight + '</td><td><code>' + x.style + '</code></td></tr>';
      else if (typeof x === 'object') h += '<tr><td>' + words(k) + '</td><td>' + x.px + (typeof x.px === 'number' ? 'px' : '') + '</td><td>' + (x.token ? '<code>' + x.token + '</code>' : '') + '</td></tr>';
      else h += '<tr><td>' + words(k) + '</td><td colspan="2">' + x + '</td></tr>';
    }
    h += '</table></div><div class="card"><div class="card-h"><h2>Tokens</h2><span class="muted">' + Object.values(v).map(cap).join(' / ') + '</span></div><table class="kv tok"><tr class="kv-h"><td>Role</td><td>Token</td><td>Dark</td><td>Light</td></tr>';
    const roles = Object.keys(t).filter(r => typeof t[r] === 'string');
    if (!roles.length) h += '<tr><td colspan="4" class="muted">No fill, border or colour change</td></tr>';
    roles.forEach(r => {
      const d = resolve(t[r], 0), l = resolve(t[r], 1);
      h += '<tr><td>' + (c.roles[r] || r) + '</td><td><code>' + t[r] + '</code></td><td title="' + d.chain.join(' → ') + '">' + swatch(d.hex) + d.hex + '</td><td title="' + l.chain.join(' → ') + '">' + swatch(l.hex) + l.hex + '</td></tr>';
    });
    const fx = c.effects(t);
    if (fx.length) h += '<tr><td>Effects</td><td colspan="3">' + fx.join('<br>') + '</td></tr>';
    h += '</table></div></section>';
    h += '<section class="card notes"><div class="card-h"><h2>Figma notes</h2><span class="muted">Things found while reading the component</span></div><ul>' + c.notes.map(n => '<li>' + esc(n) + '</li>').join('') + '</ul></section>';
    return h;
  }

  function kit() {
    const c = id => COMPS.find(x => x.id === id);
    const b = c('button'), cb = c('checkbox'), r = c('radio'), tg = c('toggle'), f = c('field'), hi = c('hint');
    const o = { label: 'Button' };
    return '<div class="kit">' +
      '<div class="kit-r">' + ['primary', 'secondary', 'tertiary', 'link', 'destructive'].map(h => b.html({ hierarchy: h, state: 'default' }, o, true)).join('') + '</div>' +
      '<div class="kit-r">' + b.html({ hierarchy: 'primary', state: 'focused' }, o, true) + b.html({ hierarchy: 'secondary', state: 'hover' }, o, true) + b.html({ hierarchy: 'primary', state: 'disabled' }, o, true) + '</div>' +
      '<div class="kit-r">' + cb.html({ state: 'checked', interaction: 'default' }, {}, true) + cb.html({ state: 'indeterminate', interaction: 'default' }, {}, true) + cb.html({ state: 'unchecked', interaction: 'default' }, {}, true) +
      r.html({ state: 'selected', interaction: 'default' }, { name: 'k' + Math.random() }, true) + r.html({ state: 'unselected', interaction: 'default' }, { name: 'k2' }, true) +
      tg.html({ state: 'on', interaction: 'default' }, {}, true) + tg.html({ state: 'off', interaction: 'default' }, {}, true) + '</div>' +
      '<div class="kit-c">' + f.html({ type: 'text', state: 'focused' }, { placeholder: 'Search workloads' }, true) + f.html({ type: 'search', state: 'default' }, { placeholder: 'Search' }, true) + f.html({ type: 'text', state: 'error' }, { value: 'acme-prod' }, true) + hi.html({ tone: 'error' }, { text: 'Name already in use.', icon: true }) + '</div>' +
      '</div>';
  }

  function colorsPage() {
    const fam = {}; for (const k in CORE) (fam[k.split('/')[1]] = fam[k.split('/')[1]] || []).push(k);
    const n = Object.keys(OVR).length;
    let h = pageHead('Foundations', 'Core colours', 'The Brand collection in Figma (' + Object.keys(CORE).length + ' colours, one mode). Mapped tokens like bg/canvas point at these. Click a colour for its code and where it is used.',
      '<button class="btn-d' + (S.edit ? ' on' : '') + '" data-act="edit"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.33" stroke-linecap="round" stroke-linejoin="round"><path d="M10.7 2.7a1.9 1.9 0 0 1 2.6 2.6L5.7 13l-3 .7.7-3z"/></svg>' + (S.edit ? 'Editing' : 'Edit mode') + '</button>');
    if (S.edit) {
      h += '<section class="card live"><div class="card-h"><h2>Live preview</h2><span class="muted">' + (n ? n + ' colour' + (n > 1 ? 's' : '') + ' changed' : 'Click any swatch below to change it') + '</span><div class="grow"></div>' + (n ? '<button class="btn-d" data-act="export">' + svgDl + 'Export changes</button><button class="btn-d" data-act="reset">Reset all</button>' : '') + '</div>' +
        '<div class="pv-row"><div class="pv" data-theme="dark"><span class="pv-tag">Dark</span>' + kit() + '</div><div class="pv" data-theme="light"><span class="pv-tag">Light</span>' + kit() + '</div></div></section>';
    }
    for (const f in fam) {
      h += '<section class="card fam"><div class="card-h"><h2>' + cap(f.replace('-', ' ')) + '</h2><span class="muted">' + fam[f].length + (f === 'gray-light' ? ' · ' + window.DS_CORE_NOTES['color/gray-light'] : '') + '</span></div><div class="ramp">';
      fam[f].forEach(k => {
        const step = k.split('/')[2], alpha = /-a\d+$/.test(k), hex = coreHex(k), ed = !!OVR[k];
        h += '<button class="tile' + (S.color === k ? ' on' : '') + (alpha ? ' alpha' : '') + (ed ? ' ed' : '') + '" data-color="' + k + '"><span class="tile-c"><span class="tile-f" style="background:var(' + cssVar(k) + ')"></span>' +
          (S.edit && !alpha ? '<input type="color" value="' + hex.slice(0, 7) + '" data-pick-color="' + k + '" aria-label="Edit ' + k + '">' : '') + '</span><span class="tile-n">' + step + (ed ? ' <b>edited</b>' : '') + '</span><span class="tile-h">' + hex + '</span></button>';
      });
      h += '</div></section>';
    }
    return h;
  }

  function typePage() {
    let h = pageHead('Foundations', 'Typography', 'Local text styles from Figma. Product UI uses 12, 14, 16 and up; 11, 13 and 15px are not in the scale. Click a style for its CSS.');
    const groups = { Regular: 'regular/', Medium: 'medium/', Semibold: 'semibold/', Code: 'code' };
    for (const g in groups) {
      h += '<section class="card"><div class="card-h"><h2>' + g + '</h2></div><div class="tlist">';
      TYPE.filter(t => t[0].startsWith(groups[g])).forEach(t => {
        h += '<button class="trow' + (S.type === t[0] ? ' on' : '') + '" data-type="' + t[0] + '"><span class="tmeta"><code>' + t[0] + '</code><span>' + t[2] + ' / ' + t[3] + (t[4] ? ' · ' + t[4] + '%' : '') + '</span></span><span class="tsample" style="font-family:' + (t[5] ? 'var(--d-mono)' : 'var(--d-sans)') + ';font-weight:' + t[1] + ';font-size:' + t[2] + 'px;line-height:' + t[3] + 'px;letter-spacing:' + (t[4] / 100) + 'em">' + (t[5] ? 'const map = codona.scan(repo);' : (t[2] >= 40 ? 'Map every system' : 'Map every system, see every change')) + '</span></button>';
      });
      h += '</div></section>';
    }
    return h;
  }

  function spacingPage() {
    let h = pageHead('Foundations', 'Spacing and radius', 'size/* runs 0–100 in 2px steps plus size/full (9999). spacing/* and radius/* alias it 1:1 in every mode, so spacing/12 and radius/12 are both 12px.');
    h += '<section class="card"><div class="card-h"><h2>Spacing</h2><span class="muted">Most used in components: 2, 4, 6, 8, 10, 12</span></div><div class="sp">';
    SIZES.filter(n => n <= 64).forEach(n => h += '<div class="sp-r"><code>spacing/' + n + '</code><span class="sp-b" style="width:' + n * 3 + 'px"></span><em>' + n + 'px</em></div>');
    h += '<div class="sp-r muted">66 to 100 continue in 2px steps</div></div></section>';
    h += '<section class="card"><div class="card-h"><h2>Radius</h2></div><div class="rad">';
    [0, 2, 4, 6, 8, 10, 12, 16, 20, 24, 32, 'full'].forEach(n => h += '<div class="rad-i"><span style="border-radius:' + (n === 'full' ? 9999 : n) + 'px"></span><code>radius/' + n + '</code><em>' + (n === 'full' ? '9999px' : n + 'px') + '</em></div>');
    h += '</div></section>';
    return h;
  }

  /* ------------------------------------------------------------ Figma-generated families */
  const FR = window.FR;
  S.fsel = {}; S.icon = null; S.iq = ''; S.iset = 'all'; S.icat = 'all'; S.isize = 24;
  function famSel(f) {
    if (!S.fsel[f.id]) { const first = f.sets.find(s => FIGSETS[s[0]]); S.fsel[f.id] = { set: first ? first[0] : null, i: 0 }; }
    return S.fsel[f.id];
  }
  function propChips(set) {
    const out = [];
    for (const k in (set.props || {})) {
      const p = set.props[k];
      if (p.t === 'V') continue;
      out.push('<span class="chip">' + esc(k) + ' <em>' + ({ T: 'text', B: 'boolean', I: 'icon swap', S: 'slot' }[p.t] || p.t) + (p.d !== undefined && p.t !== 'I' ? ' · ' + esc(String(p.d)).slice(0, 24) : '') + '</em></span>');
    }
    return out.join('');
  }
  function cellBtn(setId, i, inner, on, wide) {
    return '<div role="button" tabindex="0" class="cell' + (on ? ' on' : '') + (wide ? ' wide' : '') + '" data-fv="' + setId + '|' + i + '"><span class="cell-in" inert>' + inner + '</span></div>';
  }
  function setGrid(set, sel) {
    const plan = FR.gridPlan(set);
    const isSel = i => sel.set === set.id && sel.i === i;
    const ms = S.preview === 'both' ? ['dark', 'light'] : [S.preview];
    const wide = set.v[0].t.w > 360;
    if (plan.single) {
      // reference frames named "… · Light" / "… · Dark" were designed for that theme
      const named = /\blight\b/i.test(set.name) ? ['light'] : /\bdark\b/i.test(set.name) ? ['dark'] : ms;
      return named.map(m => '<div class="grid-wrap pv fx" data-theme="' + m + '">' + (named.length > 1 ? '<span class="pv-tag">' + cap(m) + '</span>' : '') + '<div class="fx-row">' + set.v.map((v, i) => cellBtn(set.id, i, FR.render(v.t), isSel(i), wide)).join('') + '</div></div>').join('');
    }
    const groups = plan.groups.length ? FR.combos(plan.groups) : [{}];
    let h = '';
    const maxW = Math.max.apply(null, set.v.map(v => v.t.w));
    if (maxW * plan.col.options.length > 720) {
      // wide components: labelled list instead of a table
      groups.forEach(g => {
        const mv = plan.mode ? g[plan.mode.key] : null;
        const themes = mv && /^(dark|light)$/i.test(mv) ? [mv.toLowerCase()] : ms;
        const label = Object.entries(g).map(([k, v]) => cap(k) + ' ' + v).join(' · ');
        themes.forEach(m => {
          h += '<div class="grid-wrap pv" data-theme="' + m + '"><span class="pv-tag">' + esc(label) + ((!mv && ms.length > 1) ? (label ? ' · ' : '') + cap(m) : '') + '</span><div class="flist">';
          set.v.forEach((v, i) => {
            if (!Object.keys(g).every(k => v.p[k] === g[k])) return;
            const cap2 = Object.entries(v.p).filter(([k]) => !(k in g)).map(([k, x]) => x).join(' · ');
            h += '<figure>' + cellBtn(set.id, i, FR.render(v.t), isSel(i), wide) + '<figcaption>' + esc(cap2) + '</figcaption></figure>';
          });
          h += '</div></div>';
        });
      });
      return h;
    }
    groups.forEach(g => {
      const mv = plan.mode ? g[plan.mode.key] : null;
      const themes = mv && /^(dark|light)$/i.test(mv) ? [mv.toLowerCase()] : ms;
      const label = Object.entries(g).map(([k, v]) => cap(k) + ' ' + v).join(' · ');
      themes.forEach(m => {
        h += '<div class="grid-wrap pv" data-theme="' + m + '"><span class="pv-tag">' + esc(label || '') + (themes.length > 1 || (!mv && ms.length > 1) ? (label ? ' · ' : '') + cap(m) : '') + '</span><table class="sg"><thead><tr>' + (plan.row ? '<th></th>' : '') + plan.col.options.map(o => '<th>' + esc(o) + '</th>').join('') + '</tr></thead><tbody>';
        (plan.row ? plan.row.options : [null]).forEach(r => {
          const cells = plan.col.options.map(c => {
            const props = Object.assign({}, g, { [plan.col.key]: c }); if (plan.row) props[plan.row.key] = r;
            const i = FR.findVariant(set, props);
            return '<td>' + (i < 0 ? '<span class="muted">—</span>' : cellBtn(set.id, i, FR.render(set.v[i].t), isSel(i), wide)) + '</td>';
          });
          if (cells.every(c => c.includes('muted">—'))) return;
          h += '<tr>' + (plan.row ? '<th>' + esc(r) + '</th>' : '') + cells.join('') + '</tr>';
        });
        h += '</tbody></table></div>';
      });
    });
    return h;
  }
  function familyPage(f) {
    const sel = famSel(f);
    const sets = f.sets.filter(s => FIGSETS[s[0]]);
    let h = pageHead('Components · ' + f.group, f.name, f.desc + ' ' + sets.length + ' component' + (sets.length > 1 ? 's' : '') + ', ' + famCount(f) + ' variants, read from Figma on ' + META.readOn + '.', figmaBtn(f.sets[0][0]));
    if (sets.length > 3) h += '<nav class="jump">' + sets.map(s => '<a href="#' + f.id + '" data-jump="' + s[0] + '">' + esc(s[1]) + '</a>').join('') + '</nav>';
    sets.forEach(([id, title, note]) => {
      const set = FIGSETS[id];
      h += '<section class="card fset" id="set-' + id.replace(':', '-') + '"><div class="card-h"><h2>' + esc(title) + '</h2><span class="muted">' + esc(set.name) + ' · ' + set.v.length + ' variant' + (set.v.length > 1 ? 's' : '') + (note ? ' · ' + esc(note) : '') + '</span><div class="grow"></div><a class="btn-d sm" href="' + META.figmaUrl(id) + '" target="_blank" rel="noopener">' + svgExt + 'Figma</a></div>';
      const pc = propChips(set); if (pc) h += '<div class="props">' + pc + '</div>';
      h += setGrid(set, sel) + '</section>';
    });
    return h;
  }
  function resolvedTokens(t) {
    return FR.tokensOf(t).map(x => {
      if (!x.token) return Object.assign(x, { dark: x.raw, light: x.raw });
      const d = resolve(x.token, 0), l = resolve(x.token, 1);
      return Object.assign(x, { dark: d.hex, light: l.hex });
    });
  }
  function famVariantSpec(set, v, title) {
    return { component: title || set.name, figma: { name: set.name, nodeId: v.id, setId: set.id, url: META.figmaUrl(v.id) }, variant: v.p, tokens: resolvedTokens(v.t).map(x => ({ layer: x.layer, property: x.prop, token: x.token || undefined, raw: x.raw, opacity: x.opacity, dark: x.dark, light: x.light })), tree: v.t };
  }
  function famSpec(f) {
    return {
      family: f.name, group: f.group, description: f.desc, file: META.fileName, fileKey: META.fileKey, readOn: META.readOn,
      treeFormat: 'k: f frame / t text / i icon / e ellipse · w,h size · sx,sy sizing (X fixed, H hug, L fill) · lay: d direction, p padding [t r b l], g gap, pa/ca alignment · bg fills · bd stroke · r radius · fx effects · col text/icon colour · $token = bound variable',
      components: f.sets.filter(s => FIGSETS[s[0]]).map(([id, title, note]) => {
        const set = FIGSETS[id];
        return { title, figmaName: set.name, setId: id, url: META.figmaUrl(id), note, properties: set.props || {}, variants: set.v.map(v => famVariantSpec(set, v, title)) };
      })
    };
  }
  function famMD(f) {
    let s = '# ' + f.name + '\n\n' + f.desc + '\n\nRead from Figma "' + META.fileName + '" on ' + META.readOn + '. Colours are tokens; dark and light are the resolved hex values.\n';
    f.sets.filter(x => FIGSETS[x[0]]).forEach(([id, title, note]) => {
      const set = FIGSETS[id];
      s += '\n## ' + title + '\n\nFigma: [' + set.name + '](' + META.figmaUrl(id) + ') · ' + set.v.length + ' variants' + (note ? ' · ' + note : '') + '\n';
      const props = Object.entries(set.props || {});
      if (props.length) s += '\n| Property | Type | Options / default |\n|---|---|---|\n' + props.map(([k, p]) => '| ' + k + ' | ' + ({ V: 'variant', T: 'text', B: 'boolean', I: 'instance swap', S: 'slot' }[p.t] || p.t) + ' | ' + (p.o ? p.o.join(', ') : (p.d !== undefined ? String(p.d) : '')) + ' |').join('\n') + '\n';
      set.v.forEach(v => {
        const t = v.t;
        s += '\n### ' + (Object.entries(v.p || {}).map(([k, x]) => k + ' = ' + x).join(', ') || title) + '\n\n';
        s += '- Size ' + t.w + ' × ' + t.h + (t.lay ? ' · ' + (t.lay.d === 'H' ? 'row' : 'column') + ', padding ' + t.lay.p.join(' ') + ', gap ' + t.lay.g + (t.lay.gv ? ' (' + t.lay.gv + ')' : '') : '') + (t.r ? ' · radius ' + t.r + (t.rv ? ' (' + t.rv + ')' : '') : '') + '\n';
        const toks = resolvedTokens(t);
        if (toks.length) {
          s += '\n| Layer | Property | Token | Dark | Light |\n|---|---|---|---|---|\n';
          const seen = new Set();
          toks.forEach(x => { const key = x.layer + x.prop + (x.token || x.raw); if (seen.has(key)) return; seen.add(key); s += '| ' + (x.layer || '(root)') + ' | ' + x.prop + ' | ' + (x.token ? '`' + x.token + '`' + (x.opacity ? ' @ ' + Math.round(x.opacity * 100) + '%' : '') : 'raw') + ' | ' + x.dark + ' | ' + x.light + ' |\n'; });
        }
      });
    });
    return s;
  }

  /* ------------------------------------------------------------ icons */
  const ICON_IDS = Object.keys(LIB);
  const ICON_CATS = Array.from(new Set(ICON_IDS.map(k => LIB[k].cat || 'Other')));
  function iconsMatch() {
    const q = S.iq.trim().toLowerCase();
    return ICON_IDS.filter(k => { const x = LIB[k]; return (S.iset === 'all' || x.set === S.iset) && (S.icat === 'all' || (x.cat || 'Other') === S.icat) && (!q || x.nm.toLowerCase().includes(q) || (x.cat || '').toLowerCase().includes(q)); });
  }
  function iconGrid() {
    const ids = iconsMatch();
    if (!ids.length) return '<div class="muted">No icons match “' + esc(S.iq) + '”</div>';
    const by = {}; ids.forEach(k => (by[LIB[k].set + ' · ' + (LIB[k].cat || 'Other')] = by[LIB[k].set + ' · ' + (LIB[k].cat || 'Other')] || []).push(k));
    return Object.entries(by).map(([c, ks]) => '<div class="icat"><div class="icat-t">' + esc(c) + ' <em>' + ks.length + '</em></div><div class="igrid">' + ks.map(k => '<button class="itile' + (S.icon === k ? ' on' : '') + '" data-icon="' + k + '" title="' + esc(LIB[k].nm) + '">' + LIB[k].svg + '<span>' + esc(LIB[k].nm.replace('Legacy icon/', '')) + '</span></button>').join('') + '</div></div>').join('');
  }
  function iconsPage() {
    const nU = ICON_IDS.filter(k => LIB[k].set === 'Untitled UI').length, nL = ICON_IDS.length - nU;
    let h = pageHead('Foundations', 'Icons', nU + ' Untitled UI icons and ' + nL + ' legacy icons, exported from the Figma sections “Untitled UI Icons” and “Legacy icons”. Click an icon for SVG, React, TypeScript and Next.js code. Icons use currentColor, so they take the text colour they sit in.',
      '<button class="btn-d" data-act="sprite">' + svgDl + 'SVG sprite</button>');
    h += '<div class="ibar"><input class="inp-d isearch" id="iq" placeholder="Search ' + ICON_IDS.length + ' icons" value="' + esc(S.iq) + '" autocomplete="off">' +
      '<div class="seg">' + [['all', 'All'], ['Untitled UI', 'Untitled UI'], ['Legacy', 'Legacy']].map(([k, l]) => '<button data-iset="' + k + '" class="' + (S.iset === k ? 'on' : '') + '">' + l + '</button>').join('') + '</div>' +
      '<div class="seg">' + [16, 20, 24, 32].map(n => '<button data-isize="' + n + '" class="' + (S.isize === n ? 'on' : '') + '">' + n + '</button>').join('') + '</div></div>';
    h += '<div class="icats"><button data-icat="all" class="chip' + (S.icat === 'all' ? ' on' : '') + '">All</button>' + ICON_CATS.map(c => '<button data-icat="' + esc(c) + '" class="chip' + (S.icat === c ? ' on' : '') + '">' + esc(c) + '</button>').join('') + '</div>';
    h += '<div id="igrid" style="--is:' + S.isize + 'px">' + iconGrid() + '</div>';
    return h;
  }
  function iconFiles(tab) {
    const k = S.icon || ICON_IDS[0]; const x = LIB[k]; if (!x) return [];
    const name = FR.pascal(x.nm.replace('Legacy icon/', '')) + 'Icon';
    const inner = x.svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    const vb = (x.svg.match(/viewBox="([^"]+)"/) || [])[1] || '0 0 24 24';
    const jsx = inner.replace(/ (stroke-width|stroke-linecap|stroke-linejoin|fill-rule|fill-opacity|clip-rule|stroke-opacity)=/g, (_, a) => ' ' + a.replace(/-(\w)/g, (__, c) => c.toUpperCase()) + '=').replace(/\/>/g, ' />').replace(/></g, '>\n      <');
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + x.w + '" height="' + x.h + '" viewBox="' + vb + '" fill="none">' + inner + '</svg>';
    if (tab === 'svg') return [{ name: x.nm.replace('Legacy icon/', '').replace(/[^\w.-]+/g, '-') + '.svg', lang: 'html', code: svg.replace(/></g, '>\n  <') }];
    if (tab === 'react') return [{ name: name + '.jsx', lang: 'js', code: 'export function ' + name + '({ size = ' + x.w + ', ...props }) {\n  return (\n    <svg width={size} height={size} viewBox="' + vb + '" fill="none" aria-hidden="true" {...props}>\n      ' + jsx + '\n    </svg>\n  );\n}' }];
    if (tab === 'ts') return [{ name: name + '.tsx', lang: 'js', code: "import type { SVGProps } from 'react';\n\nexport function " + name + '({ size = ' + x.w + ', ...props }: SVGProps<SVGSVGElement> & { size?: number }) {\n  return (\n    <svg width={size} height={size} viewBox="' + vb + '" fill="none" aria-hidden="true" {...props}>\n      ' + jsx + '\n    </svg>\n  );\n}' }];
    if (tab === 'next') return [{ name: 'components/icons/' + name + '.tsx', lang: 'js', code: "import type { SVGProps } from 'react';\n\nexport function " + name + '({ size = ' + x.w + ', ...props }: SVGProps<SVGSVGElement> & { size?: number }) {\n  return (\n    <svg width={size} height={size} viewBox="' + vb + '" fill="none" aria-hidden="true" {...props}>\n      ' + jsx + '\n    </svg>\n  );\n}' }, { name: 'app/page.tsx', lang: 'js', code: "import { " + name + " } from '@/components/icons/" + name + "';\n\nexport default function Page() {\n  return <" + name + " size={16} style={{ color: 'var(--sy-icon-secondary)' }} />;\n}" }];
    if (tab === 'json') return [{ name: x.nm.replace(/[^\w.-]+/g, '-') + '.json', lang: 'json', code: JSON.stringify({ name: x.nm, set: x.set, category: x.cat, figmaId: k, url: META.figmaUrl(k), size: [x.w, x.h], monochrome: x.mono, svg }, null, 2) }];
    return [];
  }
  function sprite() {
    return '<svg xmlns="http://www.w3.org/2000/svg" style="display:none">\n' + ICON_IDS.map(k => { const x = LIB[k]; const vb = (x.svg.match(/viewBox="([^"]+)"/) || [])[1]; return '  <symbol id="' + FR.slug(x.nm.replace('Legacy icon/', 'legacy-')) + '" viewBox="' + vb + '">' + x.svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '') + '</symbol>'; }).join('\n') + '\n</svg>\n<!-- usage: <svg width="16" height="16"><use href="#search-md"/></svg> -->';
  }

  /* ------------------------------------------------------------ code panel */
  const TABS_COMP = [['html', 'HTML'], ['css', 'CSS'], ['react', 'React'], ['ts', 'TypeScript'], ['next', 'Next.js'], ['json', 'JSON']];
  const TABS_TOK = [['css', 'CSS'], ['json', 'JSON'], ['ts', 'TypeScript'], ['tw', 'Tailwind'], ['next', 'Next.js']];
  function tokenFiles(tab) {
    if (S.page === 'colors') {
      const k = S.color, hex = coreHex(k), v = cssVar(k);
      const all = Object.keys(CORE);
      const tsKey = s => s.replace('color/', '').replace(/[\/-](\w)/g, (_, c) => c.toUpperCase());
      if (tab === 'css') return [{ name: 'selected.css', lang: 'css', code: ':root {\n  ' + v + ': ' + hex + ';\n}\n\n/* usage */\n.example {\n  background: var(' + v + ');\n}' }, { name: 'core-colours.css', lang: 'css', code: ':root {\n' + all.map(x => '  ' + cssVar(x) + ': ' + coreHex(x) + ';').join('\n') + '\n}' }];
      if (tab === 'json') return [{ name: 'selected.json', lang: 'json', code: JSON.stringify({ [k]: { $type: 'color', $value: hex, cssVar: v, usedBy: usedBy(k).map(u => u[0] + ' (' + u[1] + ')') } }, null, 2) }, { name: 'core-colours.tokens.json', lang: 'json', code: JSON.stringify(dtcg(), null, 2) }];
      if (tab === 'ts') return [{ name: 'colors.ts', lang: 'js', code: 'export const coreColors = {\n' + all.map(x => "  '" + x + "': '" + coreHex(x) + "',").join('\n') + '\n} as const;\n\nexport type CoreColor = keyof typeof coreColors;\n\n// ' + k + '\nexport const ' + tsKey(k) + " = coreColors['" + k + "'];" }];
      if (tab === 'tw') return [{ name: 'tailwind.config.ts', lang: 'js', code: "import type { Config } from 'tailwindcss';\n\nexport default {\n  theme: {\n    extend: {\n      colors: {\n" + Object.entries(all.reduce((o, x) => { const p = x.split('/'); (o[p[1]] = o[p[1]] || []).push(x); return o; }, {})).map(([f, ks]) => "        '" + f + "': {\n" + ks.map(x => "          '" + x.split('/')[2] + "': 'var(" + cssVar(x) + ")',").join('\n') + '\n        },').join('\n') + '\n      },\n    },\n  },\n} satisfies Config;\n\n// class for this colour: bg-' + k.split('/')[1] + '-' + k.split('/')[2] }];
      if (tab === 'next') return [{ name: 'app/layout.tsx', lang: 'js', code: "import './tokens.css';\n\nexport default function RootLayout({ children }: { children: React.ReactNode }) {\n  return (\n    <html lang=\"en\" data-theme=\"dark\">\n      <body style={{ background: 'var(--sy-bg-canvas)', color: 'var(--sy-text-primary)' }}>{children}</body>\n    </html>\n  );\n}" }, { name: 'app/page.tsx', lang: 'js', code: "export default function Page() {\n  return <div style={{ background: 'var(" + v + ")' }} />;\n}" }];
    }
    if (S.page === 'type') {
      const t = typeSpec(S.type);
      if (tab === 'css') return [{ name: 'selected.css', lang: 'css', code: typeCSS([S.type]) }, { name: 'typography.css', lang: 'css', code: typeCSS(TYPE.map(x => x[0])) }];
      if (tab === 'json') return [{ name: 'selected.json', lang: 'json', code: JSON.stringify(t, null, 2) }, { name: 'typography.json', lang: 'json', code: JSON.stringify(TYPE.map(x => typeSpec(x[0])), null, 2) }];
      if (tab === 'ts') return [{ name: 'typography.ts', lang: 'js', code: 'export const textStyles = {\n' + TYPE.map(x => "  '" + x[0] + "': { fontWeight: " + x[1] + ', fontSize: ' + x[2] + ', lineHeight: ' + x[3] + (x[4] ? ", letterSpacing: '" + x[4] / 100 + "em'" : '') + (x[5] ? ", fontFamily: 'var(--sy-font-mono)'" : '') + ' },').join('\n') + '\n} as const;' }];
      if (tab === 'tw') return [{ name: 'tailwind.config.ts', lang: 'js', code: "export default {\n  theme: {\n    extend: {\n      fontSize: {\n" + TYPE.filter(x => !x[5]).map(x => "        '" + x[0].replace('/', '-') + "': ['" + x[2] + "px', { lineHeight: '" + x[3] + "px', fontWeight: '" + x[1] + "'" + (x[4] ? ", letterSpacing: '" + x[4] / 100 + "em'" : '') + ' }],').join('\n') + '\n      },\n    },\n  },\n};' }];
      if (tab === 'next') return [{ name: 'app/layout.tsx', lang: 'js', code: "import { Inter } from 'next/font/google';\nimport './typography.css';\n\nconst inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600'] });\n\nexport default function RootLayout({ children }: { children: React.ReactNode }) {\n  return (\n    <html lang=\"en\" className={inter.className}>\n      <body>{children}</body>\n    </html>\n  );\n}" }, { name: 'app/page.tsx', lang: 'js', code: 'export default function Page() {\n  return <p className="sy-text-' + S.type.replace('/', '-') + '">Map every system</p>;\n}' }];
    }
    if (S.page === 'spacing') {
      if (tab === 'css') return [{ name: 'spacing.css', lang: 'css', code: ':root {\n' + SIZES.map(n => '  --sy-spacing-' + n + ': ' + n + 'px;').join('\n') + '\n' + SIZES.map(n => '  --sy-radius-' + n + ': ' + n + 'px;').join('\n') + '\n  --sy-radius-full: 9999px;\n}' }];
      if (tab === 'json') return [{ name: 'spacing.json', lang: 'json', code: JSON.stringify({ spacing: Object.fromEntries(SIZES.map(n => [n, n + 'px'])), radius: Object.assign(Object.fromEntries(SIZES.map(n => [n, n + 'px'])), { full: '9999px' }) }, null, 2) }];
      if (tab === 'ts') return [{ name: 'spacing.ts', lang: 'js', code: 'export const spacing = [' + SIZES.join(', ') + '] as const;\nexport const radius = { ' + SIZES.map(n => n + ': ' + n).join(', ') + ", full: 9999 } as const;\n\nexport const space = (n: (typeof spacing)[number]) => `var(--sy-spacing-${n})`;" }];
      if (tab === 'tw') return [{ name: 'tailwind.config.ts', lang: 'js', code: "export default {\n  theme: {\n    spacing: {\n" + SIZES.map(n => "      '" + n + "': 'var(--sy-spacing-" + n + ")',").join('\n') + "\n    },\n    borderRadius: {\n" + SIZES.map(n => "      '" + n + "': 'var(--sy-radius-" + n + ")',").join('\n') + "\n      full: '9999px',\n    },\n  },\n};" }];
      if (tab === 'next') return [{ name: 'app/page.tsx', lang: 'js', code: "export default function Page() {\n  return (\n    <section style={{ padding: 'var(--sy-spacing-16)', gap: 'var(--sy-spacing-8)', borderRadius: 'var(--sy-radius-12)', display: 'flex' }}>\n      …\n    </section>\n  );\n}" }];
    }
    if (S.page === 'overview') {
      if (tab === 'css') return [{ name: 'tokens.css', lang: 'css', code: tokensCSS() }];
      if (tab === 'json') return [{ name: 'mapped.json', lang: 'json', code: JSON.stringify(MAPPED, null, 2) }];
      return [{ name: 'note.txt', lang: 'js', code: '// Pick a page on the left for TypeScript, Tailwind and Next.js snippets.' }];
    }
    return [];
  }
  function renderPanel() {
    const c = COMPS.find(x => x.id === S.page);
    const fam = FAMS.find(x => x.id === S.page);
    const TABS_ICON = [['svg', 'SVG'], ['react', 'React'], ['ts', 'TypeScript'], ['next', 'Next.js'], ['json', 'JSON']];
    const tabs = (c || fam) ? TABS_COMP : S.page === 'icons' ? TABS_ICON : (S.page === 'overview' ? [['css', 'tokens.css'], ['json', 'Mapped JSON']] : TABS_TOK);
    if (!tabs.find(t => t[0] === S.tab)) S.tab = tabs[0][0];
    let fset = null, fv = null, ftitle = '';
    if (fam) { const sel = famSel(fam); fset = FIGSETS[sel.set]; fv = fset && fset.v[sel.i]; const e = fam.sets.find(s => s[0] === sel.set); ftitle = e ? e[1] : (fset ? fset.name : ''); }
    let files;
    if (c) files = componentFiles(c, S.tab);
    else if (fam) files = !fv ? [] : S.tab === 'json' ? [{ name: FR.slug(ftitle) + '.json', lang: 'json', code: JSON.stringify(famVariantSpec(fset, fv, ftitle), null, 2) }] : FR.codegen(fset, fv).files[S.tab];
    else if (S.page === 'icons') files = iconFiles(S.tab);
    else files = tokenFiles(S.tab);
    if (S.file >= files.length) S.file = 0;
    const f = files[S.file];
    let title = 'Code', sub = '';
    if (c) { title = c.name; sub = Object.values(S.sel[c.id]).map(cap).join(' / '); }
    else if (fam) { title = ftitle; sub = fv ? (Object.entries(fv.p || {}).map(([k, v]) => k + ' ' + v).join(' · ') || 'Single component') + ' · generated from Figma layers' : ''; }
    else if (S.page === 'icons') { const x = LIB[S.icon || ICON_IDS[0]]; title = x ? x.nm : 'Icons'; sub = x ? x.set + ' · ' + (x.cat || '') + ' · ' + x.w + '×' + x.h : ''; }
    else if (S.page === 'colors') { title = S.color; sub = coreHex(S.color); }
    else if (S.page === 'type') { title = S.type; sub = 'Text style'; }
    else if (S.page === 'spacing') { title = 'Spacing and radius'; sub = '52 steps'; }
    else { title = 'tokens.css'; sub = 'Everything in one file'; }
    let h = '<div class="cp-h"><div><div class="cp-t">' + esc(title) + '</div><div class="cp-s">' + esc(sub) + '</div></div><button class="ic" data-act="panel" title="Hide code panel"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.33" stroke-linecap="round"><path d="m4 4 8 8M12 4l-8 8"/></svg></button></div>';
    if (S.page === 'colors') h += colorDetail();
    if (fam && fv) h += famDetail(fset, fv);
    if (S.page === 'icons') h += iconDetail();
    h += '<div class="tabs">' + tabs.map(t => '<button data-tab="' + t[0] + '" class="' + (S.tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>').join('') + '</div>';
    if (files.length > 1) h += '<div class="files">' + files.map((x, i) => '<button data-file="' + i + '" class="' + (i === S.file ? 'on' : '') + '">' + esc(x.name) + '</button>').join('') + '</div>';
    h += '<div class="code-wrap"><div class="code-bar"><span>' + esc(f ? f.name : '') + '</span><div class="grow"></div><button class="btn-d sm" data-act="copy">Copy</button><button class="btn-d sm" data-act="dlfile">' + svgDl + 'Download</button></div><pre class="code"><code>' + (f ? hl(f.code, f.lang) : '') + '</code></pre></div>';
    $('#panel').innerHTML = h;
    $('#panel')._file = f;
  }
  function famDetail(set, v) {
    const toks = resolvedTokens(v.t); const seen = new Set(); const rows = [];
    toks.forEach(x => { const key = x.prop + (x.token || x.raw); if (seen.has(key)) return; seen.add(key); rows.push(x); });
    const raw = rows.filter(x => !x.token).length;
    let h = '<div class="cd"><div class="fd-sum">' + v.t.w + ' × ' + v.t.h + (v.t.lay ? ' · ' + (v.t.lay.d === 'H' ? 'row' : 'column') + ' · padding ' + v.t.lay.p.join(' ') + ' · gap ' + v.t.lay.g : '') + (v.t.r ? ' · radius ' + v.t.r : '') + '</div>';
    h += '<details class="fd"' + (rows.length <= 8 ? ' open' : '') + '><summary>Tokens used <em>' + rows.length + (raw ? ' · ' + raw + ' raw' : '') + '</em></summary><table class="kv tok">' + rows.slice(0, 60).map(x => '<tr><td>' + x.prop + '</td><td>' + (x.token ? '<code>' + x.token + '</code>' + (x.opacity ? ' ' + Math.round(x.opacity * 100) + '%' : '') : '<span class="muted">raw</span>') + '</td><td>' + swatch(x.dark) + '</td><td>' + swatch(x.light) + '</td></tr>').join('') + '</table></details>';
    h += '<a class="btn-d sm" href="' + META.figmaUrl(v.id) + '" target="_blank" rel="noopener">' + svgExt + 'Open variant in Figma</a></div>';
    return h;
  }
  function iconDetail() {
    const k = S.icon || ICON_IDS[0], x = LIB[k]; if (!x) return '';
    return '<div class="cd"><div class="id-prev">' + [16, 24, 32, 48].map(n => '<span style="--is:' + n + 'px">' + x.svg + '<em>' + n + '</em></span>').join('') + '</div><a class="btn-d sm" href="' + META.figmaUrl(k) + '" target="_blank" rel="noopener">' + svgExt + 'Open in Figma</a></div>';
  }
  function colorDetail() {
    const k = S.color, hex = coreHex(k), alpha = /-a\d+$/.test(k);
    const rgb = hex.length >= 7 ? [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) : [0, 0, 0];
    const a = hex.length === 9 ? +(parseInt(hex.slice(7), 16) / 255).toFixed(2) : 1;
    const ub = usedBy(k);
    let h = '<div class="cd"><div class="cd-sw' + (alpha ? ' alpha' : '') + '"><span style="background:var(' + cssVar(k) + ')"></span></div><table class="kv">' +
      '<tr><td>Hex</td><td>' + (S.edit && !alpha ? '<input class="inp-d hex" data-hex="' + k + '" value="' + hex + '" spellcheck="false">' : hex) + (OVR[k] ? ' <span class="muted">was ' + CORE[k] + '</span>' : '') + '</td></tr>' +
      '<tr><td>RGB</td><td>rgb(' + rgb.join(' ') + (a < 1 ? ' / ' + a : '') + ')</td></tr><tr><td>CSS</td><td><code>var(' + cssVar(k) + ')</code></td></tr>' +
      (alpha ? '<tr><td>Derived</td><td>Alpha of ' + k.replace(/-a\d+$/, '') + '. Edit the base colour.</td></tr>' : '') + '</table>';
    h += '<div class="ub"><div class="ub-t">Used by mapped tokens</div>' + (ub.length ? ub.map(u => '<span class="chip">' + u[0] + ' <em>' + u[1] + '</em></span>').join('') : '<span class="muted">No mapped token points here directly</span>') + '</div></div>';
    return h;
  }

  /* ------------------------------------------------------------ render + routing */
  function renderEditChip() {
    const n = Object.keys(OVR).length;
    $('#editChip').innerHTML = n ? '<span class="dot"></span>' + n + ' colour' + (n > 1 ? 's' : '') + ' edited <button data-act="export">Export</button><button data-act="reset">Reset</button>' : '';
    $('#editChip').style.display = n ? '' : 'none';
  }
  function render() {
    renderSidebar();
    const c = COMPS.find(x => x.id === S.page);
    let h = '';
    if (c) h = componentPage(c);
    else if (S.page === 'colors') h = colorsPage();
    else if (S.page === 'type') h = typePage();
    else if (S.page === 'spacing') h = spacingPage();
    else if (S.page === 'icons') h = iconsPage();
    else if (FAMS.find(x => x.id === S.page)) h = familyPage(FAMS.find(x => x.id === S.page));
    else h = overviewPage();
    const main = $('#main'); const st = main.scrollTop;
    main.innerHTML = '<div class="main-in">' + h + '</div>';
    main.scrollTop = st;
    $$('[data-indeterminate]', main).forEach(i => i.indeterminate = true);
    $$('.seg button[data-pv]').forEach(b => b.classList.toggle('on', b.dataset.pv === S.preview));
    renderPanel();
    renderEditChip();
  }
  function route() {
    const id = (location.hash || '#overview').slice(1);
    const ok = ['overview', 'colors', 'type', 'spacing', 'icons'].concat(COMPS.map(c => c.id), FAMS.map(f => f.id));
    const p = ok.includes(id) ? id : 'overview';
    if (p !== S.page) { S.page = p; S.file = 0; $('#main').scrollTop = 0; }
    render();
  }

  /* ------------------------------------------------------------ events */
  document.addEventListener('click', e => {
    const t = e.target.closest('.cell, button, a, [data-color], [data-type]');
    if (!t) return;
    const d = t.dataset;
    if (d.pv) { S.preview = d.pv; render(); return; }
    if (d.chrome) { S.chrome = S.chrome === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.chrome = S.chrome; return; }
    if (d.axis) { const c = COMPS.find(x => x.id === S.page); S.sel[c.id][d.axis] = d.val; render(); return; }
    if (d.opt && t.classList.contains('sw-t')) { const c = COMPS.find(x => x.id === S.page); S.opts[c.id][d.opt] = !S.opts[c.id][d.opt]; render(); return; }
    if (d.pick) { const c = COMPS.find(x => x.id === S.page); S.sel[c.id] = JSON.parse(d.pick); render(); openPanel(); return; }
    if (d.tab) { S.tab = d.tab; S.file = 0; renderPanel(); return; }
    if (d.file) { S.file = +d.file; renderPanel(); return; }
    if (d.dl) { pageDownload(d.dl); return; }
    if (d.color && !e.target.matches('input')) { S.color = d.color; $$('.tile').forEach(x => x.classList.toggle('on', x.dataset.color === d.color)); renderPanel(); openPanel(); return; }
    if (d.type) { S.type = d.type; $$('.trow').forEach(x => x.classList.toggle('on', x.dataset.type === d.type)); renderPanel(); openPanel(); return; }
    if (d.fv) {
      const [sid, i] = d.fv.split('|'); const f = FAMS.find(x => x.id === S.page); if (!f) return;
      S.fsel[f.id] = { set: sid, i: +i };
      $$('.cell[data-fv]').forEach(x => x.classList.toggle('on', x.dataset.fv === d.fv));
      renderPanel(); openPanel(); return;
    }
    if (d.jump) { e.preventDefault(); const el = document.getElementById('set-' + d.jump.replace(':', '-')); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (d.icon) { S.icon = d.icon; $$('.itile').forEach(x => x.classList.toggle('on', x.dataset.icon === d.icon)); renderPanel(); openPanel(); return; }
    if (d.iset) { S.iset = d.iset; render(); return; }
    if (d.icat) { S.icat = d.icat; render(); return; }
    if (d.isize) { S.isize = +d.isize; render(); return; }
    if (d.act === 'sprite') { download('syntroper-icons.svg', sprite(), 'image/svg+xml'); return; }
    if (d.act === 'copy') { const f = $('#panel')._file; if (f) copy(f.code); return; }
    if (d.act === 'dlfile') { const f = $('#panel')._file; if (f) download(f.name.replace(' (used)', '-used'), f.code); return; }
    if (d.act === 'panel') { document.body.classList.toggle('no-panel'); return; }
    if (d.act === 'edit') { S.edit = !S.edit; render(); return; }
    if (d.act === 'reset') { for (const k in OVR) delete OVR[k]; applyOverrides(); render(); toast('Colours reset to Figma values'); return; }
    if (d.act === 'export') { download('core-colour-changes.json', JSON.stringify({ basedOn: META.fileName + ' · ' + META.readOn, changes: Object.keys(OVR).map(k => ({ token: k, figma: CORE[k], new: OVR[k], usedBy: usedBy(k).map(u => u[0] + ' (' + u[1] + ')') })) }, null, 2)); return; }
    if (d.act === 'tokens') { download('tokens.css', tokensCSS(), 'text/css'); return; }
    if (d.act === 'all') { downloadAll(); return; }
    if (d.act === 'menu') { $('#dlMenu').classList.toggle('on'); e.stopPropagation(); return; }
    // live toggle in previews
    if (t.classList.contains('sy-toggle') && !t.disabled && t.closest('.pv-stage')) { t.setAttribute('aria-checked', t.getAttribute('aria-checked') === 'true' ? 'false' : 'true'); }
  });
  document.addEventListener('click', e => { if (!e.target.closest('#dlWrap')) $('#dlMenu').classList.remove('on'); }, true);
  function setColor(k, hex) {
    if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return false;
    hex = hex.toLowerCase();
    if (hex === CORE[k].slice(0, 7) && CORE[k].length === 7) delete OVR[k]; else OVR[k] = hex;
    applyOverrides();
    const tile = $('.tile[data-color="' + k + '"] .tile-h'); if (tile) tile.textContent = hex;
    return true;
  }
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.pickColor) { setColor(t.dataset.pickColor, t.value); S.color = t.dataset.pickColor; renderPanel(); return; }
    if (t.dataset.opt && t.classList.contains('inp-d')) { const c = COMPS.find(x => x.id === S.page); S.opts[c.id][t.dataset.opt] = t.value; const pos = t.selectionStart; render(); const n = $('.inp-d[data-opt="' + t.dataset.opt + '"]'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } return; }
    if (t.id === 'q') { S.q = t.value; renderSidebar(); }
    if (t.id === 'iq') { S.iq = t.value; $('#igrid').innerHTML = iconGrid(); }
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.pickColor) { render(); return; }
    if (t.dataset.hex) { let v = t.value.trim(); if (!v.startsWith('#')) v = '#' + v; if (setColor(t.dataset.hex, v)) render(); else toast('Use a 6-digit hex like #624ed5'); }
  });
  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('cell')) { e.preventDefault(); e.target.click(); return; }
    if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName))) { e.preventDefault(); $('#q').focus(); }
  });
  function openPanel() { document.body.classList.remove('no-panel'); }
  window.addEventListener('hashchange', route);

  /* ------------------------------------------------------------ boot */
  $('#sy-tokens').textContent = tokensCSS({ overrides: false });
  $('#sy-components').textContent = COMPS.map(c => c.css).join('\n');
  $('#metaLine').textContent = 'Figma · read ' + META.readOn;
  route();
  window.SYDS = { S, OVR, resolve, tokensCSS, categorySpec, categoryMD, componentFiles, render };
})();
