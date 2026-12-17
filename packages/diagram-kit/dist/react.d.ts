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
/** The parts of React this adapter uses. */
export interface ReactLike {
    createElement: (type: string, props: Record<string, unknown> | null, ...children: unknown[]) => unknown;
    useEffect: (fn: () => void | (() => void), deps?: unknown[]) => void;
    useRef: <T>(init: T) => {
        current: T;
    };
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
export declare function createDiagramComponent(React: ReactLike): (props: DiagramProps) => unknown;
