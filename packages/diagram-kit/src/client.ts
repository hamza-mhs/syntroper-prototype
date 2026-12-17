/**
 * Browser-only entry without the layout engine or the 900 KB icon set.
 * Use it in client components when the SVG was rendered on the server:
 *
 *   import { attachDiagram } from '@syntroper/diagram-kit/client';
 */
export type * from './types.js';
export { attachDiagram } from './interactive.js';
export { computeStates } from './core/states.js';
export { describeSelection } from './describe.js';
export { diagramCss, TOKENS } from './theme.js';
