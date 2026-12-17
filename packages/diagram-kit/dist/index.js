import { buildAwsDiagram } from './aws/build.js';
import { renderDiagramSvg } from './aws/render.js';
export { buildAwsDiagram, DiagramSpecError, CONTAINER_HEADER } from './aws/build.js';
export { renderDiagramSvg } from './aws/render.js';
export { validateAwsSpec } from './aws/validate.js';
export { dataPipelineSample } from './aws/sample.js';
export { AWS_ICONS, AWS_ICON_NAMES } from './aws/icons-data.js';
export { GLYPHS, GLYPH_NAMES } from './aws/glyphs.js';
export { describeSelection } from './describe.js';
export { attachDiagram } from './interactive.js';
export { computeStates } from './core/states.js';
export { diagramCss, TOKENS, AWS_GROUP_STYLE } from './theme.js';
export { defaultMeasureText } from './core/text.js';
/**
 * Spec → SVG string in one call. Use this on the server.
 * Throws DiagramSpecError (with `.problems`) when the spec is invalid.
 */
export function renderAwsDiagram(spec, options = {}) {
    return renderDiagramSvg(buildAwsDiagram(spec, options), options);
}
