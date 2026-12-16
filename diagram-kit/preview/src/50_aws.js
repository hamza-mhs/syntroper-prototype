/* =====================================================================
   Preset · AWS infrastructure
   ---------------------------------------------------------------------
   Spec: services (nodes) + where they live (a box tree) + calls (edges).
   Layout: DK.flex nests AWS Cloud › Region › VPC › Availability Zone ›
   subnet, sizing every container from what is inside it. Both AZs share
   one structure, so their services line up exactly. Regional services
   sit above the subnet channel they are reached through (alignTo), VPC
   endpoints and the internet gateway sit on the VPC border (dock).
   Routing: DK.route with group-header labels as obstacles, so no line
   ever crosses a container name.
   ===================================================================== */
(function () {
const T = DK.text, f = DK.f;

/* AWS container styles (AWS Architecture Icons group guidelines) */
const GROUP = {
  cloud: { tone: 'var(--text-3)', icon: 'cloud', r: 12 },
  region: { tone: '#00A4A6', icon: 'flag', dash: 1, r: 12 },
  vpc: { tone: '#8C4FFF', icon: 'lock', r: 10 },
  az: { tone: '#3B8FD9', dash: 1, r: 10 },
  private: { tone: '#00A4A6', icon: 'lock', fill: 'color-mix(in srgb,#00A4A6 7%,transparent)', r: 8 },
  public: { tone: '#7AA116', icon: 'globe', fill: 'color-mix(in srgb,#7AA116 8%,transparent)', r: 8 }
};
const NET = '#8C4FFF', EXT = '#3A3D46';

function size(n) {
  const compact = n.compact;
  const tw = Math.max(T.measure(n.title, compact ? 12 : 13, 600), T.measure(n.sub, 11, 400));
  n.w = DK.snapUp(Math.max(compact ? 120 : 168, tw + (compact ? 52 : 68) + (n.change ? 14 : 0)));
  n.h = compact ? 40 : 56;
}

DK.presets.aws = {
  edgeOpts: { radius: 10, arrow: 9 },
  build(spec) {
    const nodes = spec.nodes.map(n => Object.assign({}, n));
    nodes.forEach(size);
    const N = DK.byId(nodes);
    const lay = DK.flex(spec.layout, N, { header: 40 });
    const groups = lay.groups.map(g => Object.assign({}, GROUP[g.kind] || {}, g));
    const edges = spec.edges.map((e, i) => Object.assign({ id: e.id || `${e.from}>${e.to}` }, e));
    const W = { nodes, edges, groups, blocks: [] };
    // container names are obstacles: no line crosses a label
    for (const g of groups) {
      const tw = T.measure(g.label, 12, 600) + (g.sub ? 8 + T.measure(g.sub, 11, 400) : 0) + (g.icon ? 38 : 14) + 12;
      W.blocks.push({ x: g.x, y: g.y, w: DK.snapUp(tw), h: 32 });
    }
    DK.route(W, Object.assign({ margin: 16, track: 8, tracks: 4, bend: 40, cross: 28, prefer: 'h' }, spec.route || {}));
    DK.placeLabels(W);
    W.related = sel => spec.related ? spec.related(sel, W) : [];
    return W;
  },
  drawNode(n) {
    const c = n.compact, s = c ? 24 : 32, pad = c ? 8 : 12, ix = pad, iy = (n.h - s) / 2;
    const icon = n.icon ? DK.awsIcon(n.icon, s, ix, iy, c ? 5 : 7)
      : DK.awsGlyph(n.glyph || 'globe', n.tile || (n.ext ? EXT : NET), s, ix, iy);
    const tx = ix + s + (c ? 10 : 12);
    const ty = c ? 17 : 24;
    let badge = '';
    if (n.change) badge = `<g class="chg"><circle cx="${n.w - 12}" cy="12" r="4"/><title>${DK.esc(n.change)}</title></g>`;
    return DK.frame(n, icon
      + DK.t(tx, ty, n.title, c ? 'nt sm' : 'nt')
      + DK.t(tx, ty + (c ? 14 : 17), n.sub, 'ns')
      + badge, { r: c ? 8 : 10 });
  }
};

/* ---------- the sample: Data Pipeline on AWS (from the Workloads canvas, made AWS-correct) ---------- */
const ING = { icon: 'lambda', title: 'ingest-orders', sub: 'Lambda · Node.js 20', facts: ['512 MB · timeout 30 s', 'Writes each order to orders-raw', 'Sends a message to shipments'], src: 'infra/pipeline/lambda.tf:14' };
const DSP = { icon: 'lambda', title: 'dispatch-shipments', sub: 'Lambda · Node.js 20', change: 'Changed in v12: timeout 15 s → 60 s', facts: ['1024 MB · timeout 60 s', 'Triggered by shipments, 10 messages at a time', 'Calls the logistics API through the NAT gateway'], src: 'infra/pipeline/lambda.tf:41' };
DK.SAMPLES = DK.SAMPLES || {};
DK.SAMPLES.aws = {
  title: 'Data Pipeline on AWS', sub: 'eu-west-1 · 2 Availability Zones · 17 resources',
  nodes: [
    { id: 'client', glyph: 'browser', ext: 1, title: 'Storefront', sub: 'Next.js · outside AWS', where: 'Outside AWS', crossTo: 'apigw', facts: ['nextjs-starter-medusa', 'Calls POST /orders/ingest'] },
    { id: 'cf', alignTo: 'apigw', icon: 'cloudfront', title: 'orders-edge', sub: 'CloudFront · WAF attached', where: 'Global edge', facts: ['TLS 1.2+, HTTP/2', 'AWS WAF managed rules: common, bad inputs', 'Forwards /orders/* to orders-api'], src: 'infra/edge/cloudfront.tf:3' },
    { id: 'apigw', icon: 'api-gateway', title: 'orders-api', sub: 'API Gateway · REST', where: 'eu-west-1 · regional', facts: ['POST /orders/ingest', 'Throttled at 500 requests a second'], src: 'infra/pipeline/api.tf:8' },
    Object.assign({ id: 'ina', where: 'Private subnet · eu-west-1a' }, ING),
    Object.assign({ id: 'dpa', where: 'Private subnet · eu-west-1a' }, DSP),
    Object.assign({ id: 'inb', where: 'Private subnet · eu-west-1b' }, ING),
    Object.assign({ id: 'dpb', where: 'Private subnet · eu-west-1b' }, DSP),
    { id: 'nata', glyph: 'nat', title: 'nat-a', sub: 'NAT gateway', where: 'Public subnet · eu-west-1a', facts: ['Elastic IP 34.240.18.7', 'Outbound only'], src: 'infra/network/vpc.tf:52' },
    { id: 'natb', glyph: 'nat', title: 'nat-b', sub: 'NAT gateway', where: 'Public subnet · eu-west-1b', facts: ['Elastic IP 34.240.77.31', 'Outbound only'], src: 'infra/network/vpc.tf:58' },
    { id: 'igw', glyph: 'igw', title: 'igw-pipeline', sub: 'Internet gateway', compact: 1, where: 'VPC pipeline · 10.0.0.0/16', facts: ['Attached to the pipeline VPC'], src: 'infra/network/vpc.tf:31' },
    { id: 'vpce-s3', glyph: 'endpoint', title: 'vpce-s3', sub: 'Gateway endpoint', compact: 1, where: 'VPC pipeline', facts: ['Route tables of both private subnets', 'Keeps S3 traffic off the NAT gateway'], src: 'infra/network/endpoints.tf:4' },
    { id: 'vpce-sqs', icon: 'privatelink', title: 'vpce-sqs', sub: 'Interface endpoint', compact: 1, where: 'VPC pipeline', facts: ['One ENI in each private subnet', 'Private DNS on'], src: 'infra/network/endpoints.tf:19' },
    { id: 's3', icon: 'simple-storage-service', title: 'orders-raw', sub: 'S3 · bucket', where: 'eu-west-1 · regional', facts: ['Versioning on · encrypted with KMS', 'Moves to Glacier after 90 days'], src: 'infra/pipeline/storage.tf:5', alignTo: 'vpce-s3' },
    { id: 'sqs', icon: 'simple-queue-service', title: 'shipments', sub: 'SQS · standard queue', where: 'eu-west-1 · regional', facts: ['Visibility timeout 90 s', 'Dead-letter queue after 5 tries'], src: 'infra/pipeline/queue.tf:3', alignTo: 'vpce-sqs' },
    { id: 'dlq', icon: 'simple-queue-service', title: 'shipments-dlq', sub: 'SQS · dead-letter queue', where: 'eu-west-1 · regional', facts: ['Kept 14 days', 'Alarm on any message'], src: 'infra/pipeline/queue.tf:21' },
    { id: 'cw', icon: 'cloudwatch', title: 'pipeline-logs', sub: 'CloudWatch · logs and alarms', where: 'eu-west-1 · regional', facts: ['Log groups for both functions', 'Alarm when a message waits over 5 min'], src: 'infra/pipeline/monitoring.tf:2' },
    { id: 'kms', icon: 'key-management-service', title: 'pipeline-key', sub: 'KMS · customer managed key', where: 'eu-west-1 · regional', facts: ['Rotates every year', 'Used by orders-raw and shipments'], src: 'infra/pipeline/kms.tf:1' },
    { id: 'logi', glyph: 'globe', ext: 1, title: 'Logistics API', sub: 'HTTPS · outside AWS', where: 'Outside AWS', facts: ['api.shipfast.example/v2', 'Called by dispatch-shipments'], crossTo: 'igw' }
  ],
  layout: {
    type: 'row', gap: 96, pad: [0, 0, 0, 0], align: 'center', children: [
      { id: 'client' },
      { type: 'row', id: 'g-cloud', group: { kind: 'cloud', label: 'AWS Cloud' }, gap: 64, pad: [8, 32, 32, 32], align: 'start', children: [
        { type: 'col', pad: [0, 0, 0, 0], gap: 0, children: [{ id: 'cf' }] },
        { type: 'col', id: 'g-region', group: { kind: 'region', label: 'Region', sub: 'eu-west-1 · Ireland' }, gap: 72, pad: [16, 104, 32, 32], align: 'start', children: [
          { type: 'row', gap: 32, pad: [0, 0, 0, 0], align: 'start', children: [{ id: 'cw' }, { id: 's3' }, { id: 'sqs' }, { id: 'dlq', gapBefore: 96 }, { id: 'kms', gapBefore: 64 }] },
          { type: 'row', gap: 72, pad: [0, 0, 0, 0], align: 'center', children: [
            { id: 'apigw' },
            { type: 'col', id: 'g-vpc', group: { kind: 'vpc', label: 'VPC', sub: 'pipeline · 10.0.0.0/16' }, gap: 32, pad: [32, 104, 32, 32], align: 'start',
              dock: [{ node: 'vpce-s3', side: 'top', at: ['ina', 'dpa'], shift: 56 }, { node: 'vpce-sqs', side: 'top', at: ['ina', 'dpa'], shift: 56 }, { node: 'igw', side: 'right' }],
              children: ['a', 'b'].map(z => (
                { type: 'row', id: 'g-az-' + z, group: { kind: 'az', label: 'Availability Zone', sub: 'eu-west-1' + z }, gap: 32, pad: [8, 24, 24, 24], align: 'start', children: [
                  { type: 'row', id: 'g-pri-' + z, group: { kind: 'private', label: 'Private subnet', sub: z === 'a' ? '10.0.1.0/24' : '10.0.2.0/24' }, gap: 176, pad: [8, 24, 24, 24], align: 'center', children: [{ id: 'in' + z }, { id: 'dp' + z }] },
                  { type: 'row', id: 'g-pub-' + z, group: { kind: 'public', label: 'Public subnet', sub: z === 'a' ? '10.0.101.0/24' : '10.0.102.0/24' }, gap: 24, pad: [8, 24, 24, 24], align: 'center', children: [{ id: 'nat' + z }] }
                ] }))
            }
          ] }
        ] }
      ] },
      { id: 'logi' }
    ]
  },
  edges: [
    { from: 'client', to: 'cf', label: 'HTTPS', priority: -2 },
    { from: 'cf', to: 'apigw', label: 'origin', priority: -2 },
    { from: 'apigw', to: 'ina', label: 'invoke', bundle: true, fromSide: 'R', toSide: 'L' },
    { from: 'apigw', to: 'inb', label: 'invoke', bundle: true, fromSide: 'R', toSide: 'L' },
    { from: 'ina', to: 'vpce-s3', fromSide: 'R', toSide: 'B', bundle: true, bundleKey: 's3' },
    { from: 'inb', to: 'vpce-s3', fromSide: 'R', toSide: 'B', bundle: true, bundleKey: 's3' },
    { from: 'vpce-s3', to: 's3', label: 'PutObject', fromSide: 'T', toSide: 'B' },
    { from: 'ina', to: 'vpce-sqs', fromSide: 'R', toSide: 'B', bundle: true, bundleKey: 'q' },
    { from: 'inb', to: 'vpce-sqs', fromSide: 'R', toSide: 'B', bundle: true, bundleKey: 'q' },
    { from: 'vpce-sqs', to: 'sqs', label: 'SendMessage', fromSide: 'T', toSide: 'B' },
    { from: 'sqs', to: 'dlq', label: 'redrive', fromSide: 'R', toSide: 'L', style: 'event' },
    { from: 'sqs', to: 'dpa', label: 'trigger', fromSide: 'B', toSide: 'L', bundle: true, bundleKey: 't' },
    { from: 'sqs', to: 'dpb', label: 'trigger', fromSide: 'B', toSide: 'L', bundle: true, bundleKey: 't' },
    { from: 'dpa', to: 'nata', label: 'HTTPS', fromSide: 'R', toSide: 'L' },
    { from: 'dpb', to: 'natb', label: 'HTTPS', fromSide: 'R', toSide: 'L' },
    { from: 'nata', to: 'igw', fromSide: 'R', toSide: 'L', bundle: true },
    { from: 'natb', to: 'igw', fromSide: 'R', toSide: 'L', bundle: true },
    { from: 'igw', to: 'logi', label: 'HTTPS', fromSide: 'R', toSide: 'L' },
    { from: 'cw', to: 'ina', label: 'logs', implicit: 1, style: 'event', bundle: true }, { from: 'cw', to: 'inb', label: 'logs', implicit: 1, style: 'event', bundle: true },
    { from: 'cw', to: 'dpa', label: 'logs', implicit: 1, style: 'event', bundle: true }, { from: 'cw', to: 'dpb', label: 'logs', implicit: 1, style: 'event', bundle: true },
    { from: 'kms', to: 's3', label: 'encrypts', implicit: 1, style: 'event', bundle: true }, { from: 'kms', to: 'sqs', label: 'encrypts', implicit: 1, style: 'event', bundle: true }
  ],
  /* one order, hop by hop: the "Follow an order" stepper selects these edges in turn */
  path: ['client>cf', 'cf>apigw', 'apigw>ina', 'ina>vpce-sqs', 'vpce-sqs>sqs', 'sqs>dpa', 'dpa>nata', 'nata>igw', 'igw>logi'],
  pathText: [
    'The storefront posts the order over HTTPS.', 'CloudFront checks it against WAF rules and forwards it to the API.', 'API Gateway invokes ingest-orders in either Availability Zone.',
    'ingest-orders sends a message through the private SQS endpoint, so nothing leaves the VPC.', 'The message lands in the shipments queue.', 'The queue triggers dispatch-shipments, 10 messages at a time.',
    'dispatch-shipments calls out through the NAT gateway of its own zone.', 'The NAT gateway sends it out through the internet gateway.', 'The logistics API receives the shipment.'
  ]
};
})();
