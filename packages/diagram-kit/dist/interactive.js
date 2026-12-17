import { computeStates } from './core/states.js';
export function attachDiagram(target, options = {}) {
    const svg = (target.tagName.toLowerCase() === 'svg' ? target : target.querySelector('svg.sdk-diagram'));
    if (!svg)
        throw new Error('attachDiagram: no <svg class="sdk-diagram"> found. Render it with renderDiagramSvg() first.');
    const world = svg.querySelector('.sdk-world');
    const o = { minZoom: 0.2, maxZoom: 3, maxFitZoom: 1.1, fitPadding: 40, wheel: true, ...options };
    const [bx, by, bw, bh] = (svg.getAttribute('data-bounds') || '0,0,100,100').split(',').map(Number);
    // the svg now fills its container; the camera replaces the viewBox
    svg.removeAttribute('viewBox');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    svg.style.display = 'block';
    svg.style.touchAction = 'none';
    const bg = svg.querySelector('.sdk-bg'), bgd = svg.querySelector('.sdk-bgdots'), dots = svg.querySelector('pattern.sdk-dots');
    for (const r of [bg, bgd])
        if (r) {
            r.setAttribute('x', '0');
            r.setAttribute('y', '0');
            r.setAttribute('width', '100%');
            r.setAttribute('height', '100%');
        }
    // graph from the markup
    const nodeEls = Array.from(svg.querySelectorAll('.sdk-node'));
    const edgeEls = Array.from(svg.querySelectorAll('.sdk-edge'));
    const chipEls = Array.from(svg.querySelectorAll('.sdk-chip'));
    const graph = {
        nodes: nodeEls.map(el => el.dataset.id),
        edges: edgeEls.map(el => ({ id: el.dataset.id, from: el.dataset.from, to: el.dataset.to, implicit: el.hasAttribute('data-implicit') }))
    };
    const edgeLayer = svg.querySelector('.sdk-edges');
    let sel = null, hov = null;
    const Z = { k: 1, x: 0, y: 0 };
    let anim = 0;
    function paint() {
        const st = computeStates(graph, sel, hov);
        const apply = (el, kind) => {
            const key = `${kind}:${el.dataset.id}`;
            el.setAttribute('data-state', st.state.get(key) || 'rest');
            if (st.hover === key)
                el.setAttribute('data-hover', '');
            else
                el.removeAttribute('data-hover');
            if (kind === 'edge') {
                if (st.visibleImplicit.has(el.dataset.id))
                    el.setAttribute('data-visible', '');
                else
                    el.removeAttribute('data-visible');
            }
        };
        nodeEls.forEach(el => apply(el, 'node'));
        edgeEls.forEach(el => apply(el, 'edge'));
        chipEls.forEach(el => apply(el, 'edge'));
        // the active line is drawn on top, so a shared trunk shows its state
        for (const s of ['connected', 'hover', 'selected'])
            edgeEls.forEach(el => { if (el.getAttribute('data-state') === s || (s === 'hover' && el.hasAttribute('data-hover')))
                edgeLayer.appendChild(el); });
    }
    function apply() {
        world.setAttribute('transform', `translate(${Z.x.toFixed(2)} ${Z.y.toFixed(2)}) scale(${Z.k.toFixed(4)})`);
        if (dots)
            dots.setAttribute('patternTransform', `translate(${Z.x.toFixed(2)} ${Z.y.toFixed(2)}) scale(${Z.k.toFixed(4)})`);
    }
    function to(k, x, y, animate) {
        cancelAnimationFrame(anim);
        const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!animate || still) {
            Z.k = k;
            Z.x = x;
            Z.y = y;
            apply();
            return;
        }
        const a = { ...Z }, t0 = performance.now(), ease = (t) => 1 - Math.pow(1 - t, 3);
        const step = (now) => {
            const t = Math.min(1, (now - t0) / 260), q = ease(t);
            Z.k = a.k + (k - a.k) * q;
            Z.x = a.x + (x - a.x) * q;
            Z.y = a.y + (y - a.y) * q;
            apply();
            if (t < 1)
                anim = requestAnimationFrame(step);
        };
        anim = requestAnimationFrame(step);
    }
    const pad = () => typeof o.fitPadding === 'number' ? { top: o.fitPadding, right: o.fitPadding, bottom: o.fitPadding, left: o.fitPadding } : o.fitPadding;
    function fit(animate = false) {
        const r = svg.getBoundingClientRect(), p = pad();
        const W = r.width - p.left - p.right, H = r.height - p.top - p.bottom;
        if (W <= 0 || H <= 0)
            return;
        const k = Math.max(o.minZoom, Math.min(o.maxFitZoom, W / bw, H / bh));
        to(k, p.left + (W - bw * k) / 2 - bx * k, p.top + (H - bh * k) / 2 - by * k, animate);
    }
    function zoomAt(f, cx, cy, animate) {
        const k = Math.max(o.minZoom, Math.min(o.maxZoom, Z.k * f));
        const wx = (cx - Z.x) / Z.k, wy = (cy - Z.y) / Z.k;
        to(k, cx - wx * k, cy - wy * k, animate);
    }
    function select(next) {
        sel = next;
        paint();
        o.onSelect?.(sel);
    }
    /* ---------- events ---------- */
    const targetOf = (el) => {
        const t = el?.closest?.('.sdk-node, .sdk-edge, .sdk-chip');
        if (!t || !svg.contains(t))
            return null;
        return { kind: t.classList.contains('sdk-node') ? 'node' : 'edge', id: t.dataset.id };
    };
    const same = (a, b) => (!a && !b) || (!!a && !!b && a.kind === b.kind && a.id === b.id);
    let drag = null;
    let userMoved = false;
    const onWheel = (e) => {
        if (!o.wheel)
            return;
        e.preventDefault();
        userMoved = true;
        const r = svg.getBoundingClientRect();
        const isWheel = e.deltaMode !== 0 || (Math.abs(e.deltaX) < 0.5 && Number.isInteger(e.deltaY) && Math.abs(e.deltaY) >= 50);
        if (e.ctrlKey || e.metaKey || isWheel)
            zoomAt(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), e.clientX - r.left, e.clientY - r.top, false);
        else {
            Z.x -= e.deltaX;
            Z.y -= e.deltaY;
            apply();
        }
    };
    const onDown = (e) => { if (e.button !== 0)
        return; drag = { x: e.clientX, y: e.clientY, zx: Z.x, zy: Z.y, t: targetOf(e.target), moved: false, id: e.pointerId }; };
    const onMove = (e) => {
        if (!drag) {
            const t = targetOf(e.target);
            if (!same(t, hov)) {
                hov = t;
                paint();
                o.onHover?.(hov);
            }
            return;
        }
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!drag.moved && Math.hypot(dx, dy) < 4)
            return;
        if (!drag.moved) {
            drag.moved = true;
            userMoved = true;
            svg.style.cursor = 'grabbing';
            try {
                svg.setPointerCapture(drag.id);
            }
            catch { /* ignore */ }
        }
        Z.x = drag.zx + dx;
        Z.y = drag.zy + dy;
        apply();
    };
    const onUp = () => {
        if (!drag)
            return;
        const d = drag;
        drag = null;
        svg.style.cursor = '';
        if (d.moved)
            return;
        if (!d.t) {
            if (sel)
                select(null);
            return;
        }
        select(sel && same(sel, d.t) ? null : d.t);
    };
    const onLeave = () => { if (!drag && hov) {
        hov = null;
        paint();
        o.onHover?.(null);
    } };
    const onDbl = (e) => { if (targetOf(e.target))
        return; const r = svg.getBoundingClientRect(); userMoved = true; zoomAt(1.6, e.clientX - r.left, e.clientY - r.top, true); };
    const onFocusIn = (e) => { const t = targetOf(e.target); if (t) {
        hov = t;
        paint();
    } };
    const onFocusOut = () => { hov = null; paint(); };
    const onKey = (e) => {
        const t = targetOf(e.target);
        if (t && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            select(sel && same(sel, t) ? null : t);
        }
        if (e.key === 'Escape' && sel)
            select(null);
    };
    svg.addEventListener('wheel', onWheel, { passive: false });
    svg.addEventListener('pointerdown', onDown);
    svg.addEventListener('pointermove', onMove);
    svg.addEventListener('pointerup', onUp);
    svg.addEventListener('pointercancel', () => { drag = null; });
    svg.addEventListener('pointerleave', onLeave);
    svg.addEventListener('dblclick', onDbl);
    svg.addEventListener('focusin', onFocusIn);
    svg.addEventListener('focusout', onFocusOut);
    svg.addEventListener('keydown', onKey);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { if (!userMoved)
        fit(false); }) : null;
    ro?.observe(svg);
    if (o.showImplicit)
        svg.setAttribute('data-show-implicit', '');
    paint();
    fit(false);
    return {
        select,
        getSelection: () => sel,
        fit: (animate = true) => { userMoved = false; fit(animate); },
        zoomBy: (f) => { const r = svg.getBoundingClientRect(); userMoved = true; zoomAt(f, r.width / 2, r.height / 2, true); },
        getZoom: () => Z.k,
        setShowImplicit: (show) => { if (show)
            svg.setAttribute('data-show-implicit', '');
        else
            svg.removeAttribute('data-show-implicit'); },
        setTheme: (theme) => svg.setAttribute('data-theme', theme),
        destroy: () => {
            cancelAnimationFrame(anim);
            ro?.disconnect();
            svg.removeEventListener('wheel', onWheel);
            svg.removeEventListener('pointerdown', onDown);
            svg.removeEventListener('pointermove', onMove);
            svg.removeEventListener('pointerup', onUp);
            svg.removeEventListener('pointerleave', onLeave);
            svg.removeEventListener('dblclick', onDbl);
            svg.removeEventListener('focusin', onFocusIn);
            svg.removeEventListener('focusout', onFocusOut);
            svg.removeEventListener('keydown', onKey);
        }
    };
}
