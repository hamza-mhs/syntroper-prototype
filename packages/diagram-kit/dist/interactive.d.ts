/**
 * attachDiagram: make a rendered diagram interactive in the browser.
 *
 * Works on markup from renderDiagramSvg(), whether it was rendered on the
 * server (SSR / RSC) or on the client. It reads the graph from the data-*
 * attributes, so it does not need the spec or the world.
 *
 *   pan       drag, or two-finger trackpad scroll
 *   zoom      mouse wheel, pinch, ctrl/⌘ + scroll, double-click empty canvas
 *   hover     dashed border / line on the element under the pointer only
 *   select    click; click again, click empty canvas or press Esc to clear
 *   keyboard  Tab focuses cards (looks like hover), Enter / Space selects
 *
 * The camera transforms `.sdk-world` and moves the dot pattern with it, so
 * the dots pan and zoom with the diagram.
 */
import type { AttachOptions, DiagramController } from './types.js';
export declare function attachDiagram(target: Element, options?: AttachOptions): DiagramController;
