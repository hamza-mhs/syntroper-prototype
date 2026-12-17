import { attachDiagram } from './interactive.js';
export function createDiagramComponent(React) {
    return function Diagram(props) {
        const host = React.useRef(null);
        const ctl = React.useRef(null);
        const cb = React.useRef(props);
        cb.current = props;
        React.useEffect(() => {
            if (!host.current)
                return;
            const c = attachDiagram(host.current, {
                minZoom: props.minZoom, maxZoom: props.maxZoom, maxFitZoom: props.maxFitZoom, fitPadding: props.fitPadding,
                showImplicit: props.showImplicit, wheel: props.wheel,
                onSelect: s => cb.current.onSelect?.(s), onHover: s => cb.current.onHover?.(s)
            });
            ctl.current = c;
            props.onReady?.(c);
            return () => { c.destroy(); ctl.current = null; };
        }, [props.svg]);
        React.useEffect(() => { if (props.theme)
            ctl.current?.setTheme(props.theme); }, [props.theme]);
        React.useEffect(() => { if (props.showImplicit !== undefined)
            ctl.current?.setShowImplicit(!!props.showImplicit); }, [props.showImplicit]);
        React.useEffect(() => {
            if (props.selection === undefined || !ctl.current)
                return;
            const cur = ctl.current.getSelection();
            const a = props.selection, same = (!a && !cur) || (!!a && !!cur && a.kind === cur.kind && a.id === cur.id);
            if (!same)
                ctl.current.select(props.selection);
        }, [props.selection?.kind, props.selection?.id]);
        return React.createElement('div', {
            ref: host, className: props.className,
            style: { position: 'relative', width: '100%', height: '100%', overflow: 'hidden', ...(props.style || {}) },
            dangerouslySetInnerHTML: { __html: props.svg }
        });
    };
}
