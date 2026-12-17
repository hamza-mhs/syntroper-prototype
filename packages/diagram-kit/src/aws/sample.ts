/**
 * The reference AWS diagram: "Data Pipeline on AWS" (Codona · Workloads).
 * Copy it as a starting point for a new diagram. It uses every feature:
 * nested containers, alignTo / crossTo / gapBefore, docked endpoints and
 * gateway, bundles (fan-out, fan-in), async and implicit lines, a tour.
 */
import type { AwsDiagramSpec, AwsNodeSpec } from '../types.js';

const ingest = (id: string, zone: string): AwsNodeSpec => ({
  id, icon: 'lambda', title: 'ingest-orders', subtitle: 'Lambda · Node.js 20',
  details: { where: `Private subnet · ${zone}`, facts: ['512 MB · timeout 30 s', 'Writes each order to orders-raw', 'Sends a message to shipments'], source: 'infra/pipeline/lambda.tf:14' }
});
const dispatch = (id: string, zone: string): AwsNodeSpec => ({
  id, icon: 'lambda', title: 'dispatch-shipments', subtitle: 'Lambda · Node.js 20', change: 'Changed in v12: timeout 15 s → 60 s',
  details: { where: `Private subnet · ${zone}`, facts: ['1024 MB · timeout 60 s', 'Triggered by shipments, 10 messages at a time', 'Calls the logistics API through the NAT gateway'], source: 'infra/pipeline/lambda.tf:41' }
});
const zone = (z: 'a' | 'b') => ({
  type: 'container' as const, kind: 'az' as const, id: `g-az-${z}`, label: 'Availability Zone', sublabel: `eu-west-1${z}`,
  direction: 'row' as const, gap: 32, padding: [8, 24, 24, 24] as [number, number, number, number], align: 'start' as const,
  children: [
    { type: 'container' as const, kind: 'private-subnet' as const, id: `g-pri-${z}`, label: 'Private subnet', sublabel: z === 'a' ? '10.0.1.0/24' : '10.0.2.0/24',
      direction: 'row' as const, gap: 176, padding: [8, 24, 24, 24] as [number, number, number, number], align: 'center' as const, children: [`in${z}`, `dp${z}`] },
    { type: 'container' as const, kind: 'public-subnet' as const, id: `g-pub-${z}`, label: 'Public subnet', sublabel: z === 'a' ? '10.0.101.0/24' : '10.0.102.0/24',
      direction: 'row' as const, gap: 24, padding: [8, 24, 24, 24] as [number, number, number, number], align: 'center' as const, children: [`nat${z}`] }
  ]
});

export const dataPipelineSample: AwsDiagramSpec = {
  id: 'data-pipeline',
  title: 'Data Pipeline on AWS',
  subtitle: 'eu-west-1 · 2 Availability Zones · 18 resources',
  nodes: [
    { id: 'client', glyph: 'browser', external: true, title: 'Storefront', subtitle: 'Next.js · outside AWS', placement: { crossTo: 'apigw' },
      details: { where: 'Outside AWS', facts: ['nextjs-starter-medusa', 'Calls POST /orders/ingest'] } },
    { id: 'cf', icon: 'cloudfront', title: 'orders-edge', subtitle: 'CloudFront · WAF attached', placement: { alignTo: 'apigw' },
      details: { where: 'Global edge', facts: ['TLS 1.2+, HTTP/2', 'AWS WAF managed rules: common, bad inputs', 'Forwards /orders/* to orders-api'], source: 'infra/edge/cloudfront.tf:3' } },
    { id: 'apigw', icon: 'api-gateway', title: 'orders-api', subtitle: 'API Gateway · REST',
      details: { where: 'eu-west-1 · regional', facts: ['POST /orders/ingest', 'Throttled at 500 requests a second'], source: 'infra/pipeline/api.tf:8' } },
    ingest('ina', 'eu-west-1a'), dispatch('dpa', 'eu-west-1a'), ingest('inb', 'eu-west-1b'), dispatch('dpb', 'eu-west-1b'),
    { id: 'nata', glyph: 'nat', title: 'nat-a', subtitle: 'NAT gateway', details: { where: 'Public subnet · eu-west-1a', facts: ['Elastic IP 34.240.18.7', 'Outbound only'], source: 'infra/network/vpc.tf:52' } },
    { id: 'natb', glyph: 'nat', title: 'nat-b', subtitle: 'NAT gateway', details: { where: 'Public subnet · eu-west-1b', facts: ['Elastic IP 34.240.77.31', 'Outbound only'], source: 'infra/network/vpc.tf:58' } },
    { id: 'igw', glyph: 'igw', title: 'igw-pipeline', subtitle: 'Internet gateway', compact: true, details: { where: 'VPC pipeline · 10.0.0.0/16', facts: ['Attached to the pipeline VPC'], source: 'infra/network/vpc.tf:31' } },
    { id: 'vpce-s3', glyph: 'endpoint', title: 'vpce-s3', subtitle: 'Gateway endpoint', compact: true, details: { where: 'VPC pipeline', facts: ['Route tables of both private subnets', 'Keeps S3 traffic off the NAT gateway'], source: 'infra/network/endpoints.tf:4' } },
    { id: 'vpce-sqs', icon: 'privatelink', title: 'vpce-sqs', subtitle: 'Interface endpoint', compact: true, details: { where: 'VPC pipeline', facts: ['One ENI in each private subnet', 'Private DNS on'], source: 'infra/network/endpoints.tf:19' } },
    { id: 's3', icon: 'simple-storage-service', title: 'orders-raw', subtitle: 'S3 · bucket', placement: { alignTo: 'vpce-s3' },
      details: { where: 'eu-west-1 · regional', facts: ['Versioning on · encrypted with KMS', 'Moves to Glacier after 90 days'], source: 'infra/pipeline/storage.tf:5' } },
    { id: 'sqs', icon: 'simple-queue-service', title: 'shipments', subtitle: 'SQS · standard queue', placement: { alignTo: 'vpce-sqs' },
      details: { where: 'eu-west-1 · regional', facts: ['Visibility timeout 90 s', 'Dead-letter queue after 5 tries'], source: 'infra/pipeline/queue.tf:3' } },
    { id: 'dlq', icon: 'simple-queue-service', title: 'shipments-dlq', subtitle: 'SQS · dead-letter queue', placement: { gapBefore: 96 },
      details: { where: 'eu-west-1 · regional', facts: ['Kept 14 days', 'Alarm on any message'], source: 'infra/pipeline/queue.tf:21' } },
    { id: 'cw', icon: 'cloudwatch', title: 'pipeline-logs', subtitle: 'CloudWatch · logs and alarms',
      details: { where: 'eu-west-1 · regional', facts: ['Log groups for both functions', 'Alarm when a message waits over 5 min'], source: 'infra/pipeline/monitoring.tf:2' } },
    { id: 'kms', icon: 'key-management-service', title: 'pipeline-key', subtitle: 'KMS · customer managed key', placement: { gapBefore: 64 },
      details: { where: 'eu-west-1 · regional', facts: ['Rotates every year', 'Used by orders-raw and shipments'], source: 'infra/pipeline/kms.tf:1' } },
    { id: 'logi', glyph: 'globe', external: true, title: 'Logistics API', subtitle: 'HTTPS · outside AWS', placement: { crossTo: 'igw' },
      details: { where: 'Outside AWS', facts: ['api.shipfast.example/v2', 'Called by dispatch-shipments'] } }
  ],
  layout: {
    type: 'stack', direction: 'row', gap: 96, padding: [0, 0, 0, 0], align: 'center', children: [
      'client',
      { type: 'container', kind: 'cloud', id: 'g-cloud', label: 'AWS Cloud', direction: 'row', gap: 64, padding: [8, 32, 32, 32], align: 'start', children: [
        { type: 'stack', direction: 'column', gap: 0, padding: [0, 0, 0, 0], children: ['cf'] },
        { type: 'container', kind: 'region', id: 'g-region', label: 'Region', sublabel: 'eu-west-1 · Ireland', direction: 'column', gap: 72, padding: [16, 104, 32, 32], align: 'start', children: [
          { type: 'stack', direction: 'row', gap: 32, padding: [0, 0, 0, 0], align: 'start', children: ['cw', 's3', 'sqs', 'dlq', 'kms'] },
          { type: 'stack', direction: 'row', gap: 72, padding: [0, 0, 0, 0], align: 'center', children: [
            'apigw',
            { type: 'container', kind: 'vpc', id: 'g-vpc', label: 'VPC', sublabel: 'pipeline · 10.0.0.0/16', direction: 'column', gap: 32, padding: [32, 104, 32, 32], align: 'start',
              dock: [{ node: 'vpce-s3', side: 'top', at: ['ina', 'dpa'], shift: 56 }, { node: 'vpce-sqs', side: 'top', at: ['ina', 'dpa'], shift: 56 }, { node: 'igw', side: 'right' }],
              children: [zone('a'), zone('b')] }
          ] }
        ] }
      ] },
      'logi'
    ]
  },
  edges: [
    { from: 'client', to: 'cf', label: 'HTTPS', priority: -2 },
    { from: 'cf', to: 'apigw', label: 'origin', priority: -2 },
    { from: 'apigw', to: 'ina', label: 'invoke', bundle: 'invoke', fromSide: 'right', toSide: 'left' },
    { from: 'apigw', to: 'inb', label: 'invoke', bundle: 'invoke', fromSide: 'right', toSide: 'left' },
    { from: 'ina', to: 'vpce-s3', fromSide: 'right', toSide: 'bottom', bundle: 's3' },
    { from: 'inb', to: 'vpce-s3', fromSide: 'right', toSide: 'bottom', bundle: 's3' },
    { from: 'vpce-s3', to: 's3', label: 'PutObject', fromSide: 'top', toSide: 'bottom' },
    { from: 'ina', to: 'vpce-sqs', fromSide: 'right', toSide: 'bottom', bundle: 'q' },
    { from: 'inb', to: 'vpce-sqs', fromSide: 'right', toSide: 'bottom', bundle: 'q' },
    { from: 'vpce-sqs', to: 'sqs', label: 'SendMessage', fromSide: 'top', toSide: 'bottom' },
    { from: 'sqs', to: 'dlq', label: 'redrive', fromSide: 'right', toSide: 'left', style: 'async' },
    { from: 'sqs', to: 'dpa', label: 'trigger', fromSide: 'bottom', toSide: 'left', bundle: 't' },
    { from: 'sqs', to: 'dpb', label: 'trigger', fromSide: 'bottom', toSide: 'left', bundle: 't' },
    { from: 'dpa', to: 'nata', label: 'HTTPS', fromSide: 'right', toSide: 'left' },
    { from: 'dpb', to: 'natb', label: 'HTTPS', fromSide: 'right', toSide: 'left' },
    { from: 'nata', to: 'igw', fromSide: 'right', toSide: 'left', bundle: 'igw' },
    { from: 'natb', to: 'igw', fromSide: 'right', toSide: 'left', bundle: 'igw' },
    { from: 'igw', to: 'logi', label: 'HTTPS', fromSide: 'right', toSide: 'left' },
    { from: 'cw', to: 'ina', label: 'logs', implicit: true, style: 'async', bundle: 'logs' },
    { from: 'cw', to: 'inb', label: 'logs', implicit: true, style: 'async', bundle: 'logs' },
    { from: 'cw', to: 'dpa', label: 'logs', implicit: true, style: 'async', bundle: 'logs' },
    { from: 'cw', to: 'dpb', label: 'logs', implicit: true, style: 'async', bundle: 'logs' },
    { from: 'kms', to: 's3', label: 'encrypts', implicit: true, style: 'async', bundle: 'keys' },
    { from: 'kms', to: 'sqs', label: 'encrypts', implicit: true, style: 'async', bundle: 'keys' }
  ],
  tour: {
    edges: ['client>cf', 'cf>apigw', 'apigw>ina', 'ina>vpce-sqs', 'vpce-sqs>sqs', 'sqs>dpa', 'dpa>nata', 'nata>igw', 'igw>logi'],
    captions: [
      'The storefront posts the order over HTTPS.', 'CloudFront checks it against WAF rules and forwards it to the API.', 'API Gateway invokes ingest-orders in either Availability Zone.',
      'ingest-orders sends a message through the private SQS endpoint, so nothing leaves the VPC.', 'The message lands in the shipments queue.', 'The queue triggers dispatch-shipments, 10 messages at a time.',
      'dispatch-shipments calls out through the NAT gateway of its own zone.', 'The NAT gateway sends it out through the internet gateway.', 'The logistics API receives the shipment.'
    ]
  }
};
