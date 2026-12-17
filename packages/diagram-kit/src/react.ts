/**
 * React adapter, without a React dependency: you pass your React in.
 * Works with React 17, 18, 19, Next.js (app or pages router), Remix, Vite.
 *
 *   import * as React from 'react';
 *   import { createDiagramComponent } from '@syntroper/diagram-kit/react';
 *   export const Diagram = createDiagramComponent(React);
 *
 *   <Diagram svg={svgFromServer} onSelect={setSelection} style={{ height: 640 }} />
 *
 * `svg` is the string from renderAwsDiagram() / renderDiagramSvg(). Render
 * it on the server (no layout work in the browser), pass it as a prop, and
 * the component only attaches pan / zoom / hover / select after mount.
 * The markup is identical on server and client, so hydration is clean.
 */
import type { AttachOptions, DiagramController, Selection, Theme } from './types.js';
import { attachDiagram } from './interactive.js';

/** The parts of React this adapter uses. */
export interface ReactLike {
  createElement: (type: string, props: Record<string, unknown> | null, ...children: unknown[]) => unknown;
  useEffect: (fn: () => void | (() => void), deps?: unknown[]) => void;
  useRef: <T>(init: T) => { current: T };
}

export interface DiagramProps extends Omit<AttachOptions, 'onSelect' | 'onHover'> {
  /** SVG markup from renderDiagramSvg / renderAwsDiagram. */
  svg: string;
  theme?: Theme;
  /** Controlled selection (optional). */
  selection?: Selection | null;
  onSelect?: (s: Selection | null) => void;
  onHover?: (s: Selection | null) => void;
  /** Receives the controller (fit, zoomBy, select…) once attached. */
  onReady?: (c: DiagramController) => void;
  className?: string;
  style?: Record<string, unknown>;
}

export function createDiagramComponent(React: ReactLike) {
  return function Diagram(props: DiagramProps) {
    const host = React.useRef<HTMLDivElement | null>(null);
    const ctl = React.useRef<DiagramController | null>(null);
    const cb = React.useRef(props);
    cb.current = props;
    React.useEffect(() => {
      if (!host.current) return;
      const c = attachDiagram(host.current, {
        minZoom: props.minZoom, maxZoom: props.maxZoom, maxFitZoom: props.maxFitZoom, fitPadding: props.fitPadding,
        showImplicit: props.showImplicit, wheel: props.wheel,
        onSelect: s => cb.current.onSelect?.(s), onHover: s => cb.current.onHover?.(s)
      });
      ctl.current = c; props.onReady?.(c);
      return () => { c.destroy(); ctl.current = null; };
    }, [props.svg]);
    React.useEffect(() => { if (props.theme) ctl.current?.setTheme(props.theme); }, [props.theme]);
    React.useEffect(() => { if (props.showImplicit !== undefined) ctl.current?.setShowImplicit(!!props.showImplicit); }, [props.showImplicit]);
    React.useEffect(() => {
      if (props.selection === undefined || !ctl.current) return;
      const cur = ctl.current.getSelection();
      const a = props.selection, same = (!a && !cur) || (!!a && !!cur && a.kind === cur.kind && a.id === cur.id);
      if (!same) ctl.current.select(props.selection);
    }, [props.selection?.kind, props.selection?.id]);
    return React.createElement('div', {
      ref: host, className: props.className,
      style: { position: 'relative', width: '100%', height: '100%', overflow: 'hidden', ...(props.style || {}) },
      dangerouslySetInnerHTML: { __html: props.svg }
    });
  };
}
