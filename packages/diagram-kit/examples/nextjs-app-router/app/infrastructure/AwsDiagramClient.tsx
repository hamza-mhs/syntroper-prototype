'use client';
// Client Component: adds pan / zoom / hover / select to the server-rendered SVG.
// Imports only the light client entry (no layout engine, no icon set).
import * as React from 'react';
import { createDiagramComponent } from '@syntroper/diagram-kit/react';
import type { AwsDiagramSpec, DiagramController, Selection } from '@syntroper/diagram-kit';

const Diagram = createDiagramComponent(React);

export function AwsDiagramClient({ svg, spec }: { svg: string; spec: AwsDiagramSpec }) {
  const [selection, setSelection] = React.useState<Selection | null>(null);
  const [showImplicit, setShowImplicit] = React.useState(false);
  const ctl = React.useRef<DiagramController | null>(null);
  const node = selection?.kind === 'node' ? spec.nodes.find(n => n.id === selection.id) : undefined;

  return (
    <div style={{ position: 'relative', height: '100%' }}>
      <Diagram svg={svg} selection={selection} onSelect={setSelection} showImplicit={showImplicit}
        onReady={c => (ctl.current = c)} fitPadding={{ top: 96, right: 360, bottom: 40, left: 40 }} />
      <div style={{ position: 'absolute', left: 16, top: 16, display: 'flex', gap: 8 }}>
        <button onClick={() => setShowImplicit(v => !v)}>{showImplicit ? 'Hide' : 'Show'} logs and keys</button>
        <button onClick={() => ctl.current?.fit()}>Fit</button>
      </div>
      {node && (
        <aside style={{ position: 'absolute', right: 16, top: 16, width: 300, background: '#131417', color: '#F5F5F5', borderRadius: 14, padding: 16 }}>
          <div style={{ fontSize: 11, color: '#92959D' }}>{node.subtitle}</div>
          <h3 style={{ margin: '2px 0 8px' }}>{node.title}</h3>
          <ul>{node.details?.facts?.map(f => <li key={f}>{f}</li>)}</ul>
          {node.details?.source && <code>{node.details.source}</code>}
        </aside>
      )}
    </div>
  );
}
