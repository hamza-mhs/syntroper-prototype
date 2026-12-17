/**
 * Spec validation with messages a person (or an AI assistant) can act on.
 * Every message names the field path and what to change.
 */
import type { AwsDiagramSpec } from '../types.js';
export declare function validateAwsSpec(spec: AwsDiagramSpec): string[];
