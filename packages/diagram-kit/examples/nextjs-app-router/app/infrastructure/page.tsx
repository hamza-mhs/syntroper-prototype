// Next.js App Router · Server Component.
// The layout and routing run on the server; the browser receives finished SVG.
import { renderAwsDiagram, dataPipelineSample, type AwsDiagramSpec } from '@syntroper/diagram-kit';
import { AwsDiagramClient } from './AwsDiagramClient';

async function loadSpec(): Promise<AwsDiagramSpec> {
  // Replace with your data: a DB row, the scanner's output, an API call.
  return dataPipelineSample;
}

export default async function InfrastructurePage() {
  const spec = await loadSpec();
  const svg = renderAwsDiagram(spec, { theme: 'dark' });   // a string; cache it if the spec doesn't change
  return (
    <main style={{ height: '100vh', background: '#000' }}>
      <AwsDiagramClient svg={svg} spec={spec} />
    </main>
  );
}
