/**
 * Line glyphs on a 16 px grid (stroke, round caps) for things that have no
 * official AWS service icon: VPC resources, clients, outside systems, and
 * the corner tabs of AWS containers. Drawn white on a coloured tile.
 */
export declare const GLYPHS: {
    readonly browser: '<rect x="1.75" y="2.75" width="12.5" height="10.5" rx="2"/><path d="M1.75 6h12.5"/><path d="M4 4.4h.01M5.8 4.4h.01"/>';
    readonly globe: '<circle cx="8" cy="8" r="6.25"/><path d="M1.75 8h12.5M8 1.75c1.7 1.7 2.5 3.8 2.5 6.25S9.7 12.55 8 14.25C6.3 12.55 5.5 10.45 5.5 8S6.3 3.45 8 1.75z"/>';
    readonly nat: '<circle cx="8" cy="8" r="6.25"/><path d="M4.75 6.75h6.5L9.5 5M11.25 9.25h-6.5L6.5 11"/>';
    readonly igw: '<rect x="2" y="2" width="12" height="12" rx="2"/><path d="M8 2v12M5.25 5.75 3.75 8l1.5 2.25M10.75 5.75 12.25 8l-1.5 2.25"/>';
    readonly endpoint: '<circle cx="8" cy="8" r="2.25"/><path d="M8 1.75v4M8 10.25v4M1.75 8h4M10.25 8h4"/>';
    readonly person: '<circle cx="8" cy="5.5" r="2.75"/><path d="M2.75 14c.6-2.9 2.7-4.5 5.25-4.5s4.65 1.6 5.25 4.5"/>';
    readonly server: '<rect x="2" y="2.25" width="12" height="4.75" rx="1.5"/><rect x="2" y="9" width="12" height="4.75" rx="1.5"/><path d="M4.75 4.6h.01M4.75 11.4h.01"/>';
    readonly db: '<ellipse cx="8" cy="3.75" rx="5.25" ry="2"/><path d="M2.75 3.75v8.5c0 1.1 2.35 2 5.25 2s5.25-.9 5.25-2v-8.5M2.75 8c0 1.1 2.35 2 5.25 2s5.25-.9 5.25-2"/>';
    readonly key: '<circle cx="5.25" cy="10.75" r="3"/><path d="m7.4 8.6 5.6-5.6M11 4.6l1.75 1.75M9.4 6.2l1.4 1.4"/>';
    readonly shield: '<path d="M8 1.75 13 3.5v4.25c0 3-2.1 5.4-5 6.5-2.9-1.1-5-3.5-5-6.5V3.5z"/>';
    readonly bolt: '<path d="M9 1.75 3.5 9h4l-.5 5.25L12.5 7h-4z"/>';
    readonly cloud: '<path d="M4.5 12.5a3 3 0 0 1-.4-5.97A4.25 4.25 0 0 1 12.2 6a3.25 3.25 0 0 1 .3 6.5z"/>';
    readonly flag: '<path d="M3.5 14.25V2M3.5 2.5h8.5l-1.75 3 1.75 3H3.5"/>';
    readonly lock: '<rect x="3" y="7" width="10" height="7" rx="1.5"/><path d="M5.25 7V5a2.75 2.75 0 0 1 5.5 0v2"/>';
};
export type GlyphName = keyof typeof GLYPHS;
/** Every glyph name usable as `AwsNodeSpec.glyph`. */
export declare const GLYPH_NAMES: GlyphName[];
