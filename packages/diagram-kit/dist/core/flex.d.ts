export interface FlexNode {
    id: string;
    x: number;
    y: number;
    w: number;
    h: number;
    alignTo?: string;
    crossTo?: string;
    gapBefore?: number;
    docked?: 'top' | 'right' | 'bottom' | 'left';
    /** absolute position from the previous pass */
    abs?: {
        x: number;
        y: number;
    };
}
export interface FlexDock {
    node: string;
    side: 'top' | 'right' | 'bottom' | 'left';
    at?: string | [string, string];
    shift?: number;
}
export interface FlexBox {
    id?: string;
    direction: 'row' | 'column';
    gap: number;
    padding: [number, number, number, number];
    align: 'start' | 'center' | 'end';
    /** label band height on top (containers: 40, stacks: 0) */
    header: number;
    children: Array<FlexBox | string>;
    dock?: FlexDock[];
    /** present on containers: copied to the output group */
    group?: {
        kind: string;
        label: string;
        sublabel?: string;
    };
    w?: number;
    h?: number;
    abs?: {
        x: number;
        y: number;
    };
    offs?: Array<[number, number]>;
}
export interface FlexGroup {
    id: string;
    kind: string;
    label: string;
    sublabel?: string;
    x: number;
    y: number;
    w: number;
    h: number;
    depth: number;
}
export declare function layoutFlex(root: FlexBox, nodes: Record<string, FlexNode>, passes?: number): {
    groups: FlexGroup[];
    w: number;
    h: number;
};
