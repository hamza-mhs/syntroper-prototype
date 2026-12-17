// Next.js Route Handler: GET /api/diagram?theme=light → image/svg+xml
// Use it for <img src>, downloads, emails, PDFs, Slack previews.
import { renderAwsDiagram, dataPipelineSample } from '@syntroper/diagram-kit';

export function GET(req: Request) {
  const theme = new URL(req.url).searchParams.get('theme') === 'light' ? 'light' : 'dark';
  const svg = renderAwsDiagram(dataPipelineSample, { theme });
  return new Response(svg, { headers: { 'content-type': 'image/svg+xml; charset=utf-8', 'cache-control': 'public, max-age=300' } });
}
