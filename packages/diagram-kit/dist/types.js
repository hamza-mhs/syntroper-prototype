/**
 * Public types of @syntroper/diagram-kit.
 *
 * Mental model
 * ------------
 *   AwsDiagramSpec  (plain JSON you write or generate)
 *        │  buildAwsDiagram(spec)          pure, no DOM, runs on the server
 *        ▼
 *   DiagramWorld    (every node, line, label and container with final x/y)
 *        │  renderDiagramSvg(world)        pure, returns an SVG string
 *        ▼
 *   SVG markup      (works as-is: SSR HTML, <img>, file download, Figma)
 *        │  attachDiagram(container)       browser only, optional
 *        ▼
 *   Pan, zoom, hover, select (Syntroper interaction rules)
 *
 * Coordinates are in px, x/y are the top-left corner, y grows downwards.
 */
export {};
