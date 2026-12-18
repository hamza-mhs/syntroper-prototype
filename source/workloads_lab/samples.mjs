// FB217 (18 Dec 2026, Hamza): test workloads for the Workloads testing tab of Codona_Galaxy_Explorer.html.
// Writes samples.json (read by build_galaxy_explorer.py). Run: node samples.mjs
// Each valid sample is a different kind of system, written to the spec format, not tuned to pass
// the layout checker. Broken samples are the mistakes GPT tends to make, to test the error display.
import fs from 'node:fs';
import { moreSamples } from './samples_more.mjs';

const N = (id, icon, title, subtitle, extra = {}) => ({ id, ...(icon.startsWith('g:') ? { glyph: icon.slice(2) } : { icon }), title, ...(subtitle ? { subtitle } : {}), ...extra });
const C = (kind, id, label, sublabel, direction, children, extra = {}) => ({ type: 'container', kind, id, label, ...(sublabel ? { sublabel } : {}), direction, children, ...extra });
const S = (direction, children, extra = {}) => ({ type: 'stack', direction, children, ...extra });
const E = (from, to, label, extra = {}) => ({ from, to, ...(label ? { label } : {}), ...extra });
const P = (t, r, b, l) => [t, r, b, l];

/* ------------------------------------------------------------------ 1. Global e-commerce, two regions */
function ecommerce() {
  const nodes = [
    N('shoppers', 'g:browser', 'Shoppers', 'Web and mobile · outside AWS', { external: true, placement: { crossTo: 'cf' } }),
    N('r53', 'route-53', 'shop.example.com', 'Route 53 · latency routing', { details: { facts: ['Health checks on both ALBs', 'Fails over to eu-west-1 in 30 s'] } }),
    N('cf', 'cloudfront', 'shop-edge', 'CloudFront · 2 origins'),
    N('waf', 'waf', 'shop-waf', 'WAF · bot control'),
    N('stripe', 'g:globe', 'Stripe', 'Payments API · outside AWS', { external: true }),
    N('ses', 'simple-email-service', 'order-mail', 'SES · transactional'),
    N('cw', 'cloudwatch', 'shop-observability', 'CloudWatch · logs, alarms'),
  ];
  const region = (r, code, name, primary) => {
    const sfx = '-' + r;
    nodes.push(
      N('alb' + sfx, 'elastic-load-balancing', 'shop-alb', 'ALB · internet-facing'),
      N('igw' + sfx, 'g:igw', 'igw-shop', 'Internet gateway', { compact: true }),
      N('vpce' + sfx, 'g:endpoint', 'vpce-dynamodb', 'Gateway endpoint', { compact: true }),
      N('cache' + sfx, 'elasticache', 'sessions', 'ElastiCache · Redis 7'),
      N('ddb' + sfx, 'dynamodb', 'carts', 'DynamoDB · global table', { placement: { alignTo: 'vpce' + sfx } }),
      N('sqs' + sfx, 'simple-queue-service', 'order-events', 'SQS · FIFO'),
      N('worker' + sfx, 'lambda', 'fulfil-order', 'Lambda · Python 3.12'),
    );
    const az = z => {
      nodes.push(
        N(`nat${z}${sfx}`, 'g:nat', `nat-${z}`, 'NAT gateway'),
        N(`eks${z}${sfx}`, 'elastic-kubernetes-service', 'storefront', `EKS · m6i node group`, { details: { where: `${code}${z} · private subnet`, facts: ['checkout, catalog, cart pods', 'HPA 6 to 40 pods'] } }),
        N(`db${z}${sfx}`, 'aurora', primary && z === 'a' ? 'orders-db writer' : 'orders-db reader', 'Aurora PostgreSQL 15' + (primary && z === 'a' ? '' : ' · replica')),
      );
      return C('az', `az${z}${sfx}`, 'Availability Zone', code + z, 'row', [
        C('public-subnet', `pub${z}${sfx}`, 'Public subnet', null, 'row', [`nat${z}${sfx}`]),
        C('private-subnet', `app${z}${sfx}`, 'Private subnet', 'app', 'row', [`eks${z}${sfx}`]),
        C('private-subnet', `data${z}${sfx}`, 'Private subnet', 'data', 'row', [`db${z}${sfx}`]),
      ], { gap: 32 });
    };
    return C('region', 'region' + sfx, 'Region', `${code} · ${name}`, 'column', [
      S('row', ['cache' + sfx, 'ddb' + sfx, 'sqs' + sfx, 'worker' + sfx], { gap: 40 }),
      S('row', ['alb' + sfx,
        C('vpc', 'vpc' + sfx, 'VPC', 'shop · 10.' + (primary ? 0 : 1) + '.0.0/16', 'column', [az('a'), az('b')],
          { gap: 32, padding: P(40, 72, 32, 32), dock: [{ node: 'igw' + sfx, side: 'right' }, { node: 'vpce' + sfx, side: 'top' }] })
      ], { gap: 64 }),
    ], { gap: 56 });
  };
  const use1 = region('use1', 'us-east-1', 'N. Virginia', true);
  const euw1 = region('euw1', 'eu-west-1', 'Ireland', false);
  const edges = [
    E('shoppers', 'r53', 'DNS'), E('shoppers', 'cf', 'HTTPS'), E('waf', 'cf', 'filters', { style: 'async' }),
    E('cf', 'alb-use1', 'origin', { bundle: 'origin' }), E('cf', 'alb-euw1', 'failover', { bundle: 'origin' }),
    E('dba-use1', 'dbb-use1', 'replicate', { style: 'async' }),
    E('dba-use1', 'dba-euw1', 'global replication', { style: 'async' }),
    E('ddb-use1', 'ddb-euw1', 'global table', { style: 'async' }),
    E('cw', 'worker-use1', 'logs', { implicit: true, style: 'async', bundle: 'logs' }),
    E('cw', 'eksa-use1', 'logs', { implicit: true, style: 'async', bundle: 'logs' }),
  ];
  for (const r of ['use1', 'euw1']) {
    const s = '-' + r;
    edges.push(
      E('alb' + s, 'eksa' + s, 'HTTP', { bundle: 'alb' + s }), E('alb' + s, 'eksb' + s, 'HTTP', { bundle: 'alb' + s }),
      E('eksa' + s, 'cache' + s, 'session', { bundle: 'c' + s }), E('eksb' + s, 'cache' + s, 'session', { bundle: 'c' + s }),
      E('eksa' + s, 'vpce' + s, null, { bundle: 'v' + s }), E('eksb' + s, 'vpce' + s, null, { bundle: 'v' + s }),
      E('vpce' + s, 'ddb' + s, 'GetItem'),
      E('eksa' + s, 'dba-use1', 'SQL write', { id: `w-a${s}`, bundle: 'w' + s }), E('eksb' + s, 'dba-use1', 'SQL write', { id: `w-b${s}`, bundle: 'w' + s }),
      E('eksa' + s, 'sqs' + s, 'SendMessage', { bundle: 'q' + s }), E('eksb' + s, 'sqs' + s, 'SendMessage', { bundle: 'q' + s }),
      E('sqs' + s, 'worker' + s, 'trigger', { style: 'async' }),
      E('worker' + s, 'stripe', 'capture', { bundle: 'stripe' }),
      E('nata' + s, 'igw' + s, null, { bundle: 'igw' + s }), E('natb' + s, 'igw' + s, null, { bundle: 'igw' + s }),
      E('eksa' + s, 'nata' + s, 'egress', { implicit: true }), E('eksb' + s, 'natb' + s, 'egress', { implicit: true }),
    );
  }
  edges.push(E('worker-use1', 'ses', 'SendEmail'));
  return {
    id: 'global-ecommerce', title: 'Global storefront, active / standby',
    subtitle: 'us-east-1 + eu-west-1 · EKS, Aurora Global Database, DynamoDB global tables',
    nodes,
    layout: S('row', ['shoppers',
      C('cloud', 'cloud', 'AWS Cloud', null, 'row', [S('column', ['r53', 'cf', 'waf'], { gap: 48 }), S('column', [use1, euw1], { gap: 72 }), S('column', ['ses', 'cw'], { gap: 48 })], { gap: 72, padding: P(8, 32, 32, 32), align: 'start' }),
      'stripe'], { gap: 96 }),
    edges,
    tour: { edges: ['shoppers>r53', 'shoppers>cf', 'cf>alb-use1', 'alb-use1>eksa-use1', 'eksa-use1>sqs-use1', 'sqs-use1>worker-use1', 'worker-use1>stripe'],
      captions: ['The shopper resolves shop.example.com with latency routing.', 'The page and API calls go through CloudFront.', 'CloudFront sends traffic to the primary region.', 'The ALB spreads it over the EKS node groups in two zones.', 'Checkout drops an order event on the FIFO queue.', 'The queue triggers fulfil-order.', 'fulfil-order captures the payment at Stripe.'] },
  };
}

/* ------------------------------------------------------------------ 2. IoT telemetry and data lake, no VPC */
function iot() {
  const nodes = [
    N('turbines', 'g:bolt', 'Wind turbines', '12,400 devices · MQTT', { external: true }),
    N('gg', 'iot-greengrass', 'site-gateway', 'IoT Greengrass · edge core', { external: true }),
    N('core', 'iot-core', 'telemetry-broker', 'IoT Core · MQTT over TLS'),
    N('events', 'iot-events', 'turbine-alarms', 'IoT Events · detector model'),
    N('registry', 'dynamodb', 'device-registry', 'DynamoDB · on-demand'),
    N('kds', 'kinesis-data-streams', 'telemetry-stream', 'Kinesis Data Streams · 64 shards'),
    N('enrich', 'lambda', 'enrich-reading', 'Lambda · Rust'),
    N('flink', 'kinesis-data-analytics', 'anomaly-scoring', 'Managed Flink · Java 11'),
    N('ts', 'timestream', 'turbine-metrics', 'Timestream · 7 days hot'),
    N('fh', 'kinesis-firehose', 'lake-delivery', 'Firehose · Parquet'),
    N('raw', 'simple-storage-service', 'telemetry-raw', 'S3 · raw zone'),
    N('glue', 'glue', 'nightly-etl', 'Glue · Spark 3.3'),
    N('cur', 'simple-storage-service', 'telemetry-curated', 'S3 · curated zone'),
    N('lf', 'lake-formation', 'lake-permissions', 'Lake Formation'),
    N('athena', 'athena', 'ad-hoc-queries', 'Athena · engine v3'),
    N('qs', 'quicksight', 'fleet-dashboards', 'QuickSight · SPICE'),
    N('grafana', 'managed-grafana', 'live-ops', 'Managed Grafana'),
    N('sm', 'sagemaker', 'failure-forecast', 'SageMaker · real-time endpoint'),
    N('sns', 'simple-notification-service', 'maintenance-alerts', 'SNS · standard topic'),
    N('eng', 'g:person', 'Field engineers', 'On-call rota · outside AWS', { external: true }),
    N('cw', 'cloudwatch', 'pipeline-metrics', 'CloudWatch'),
    N('kms', 'key-management-service', 'lake-key', 'KMS · CMK'),
  ];
  const G = (id, label, dir, kids) => C('group', id, label, null, dir, kids, { gap: 40 });
  return {
    id: 'iot-telemetry', title: 'Wind farm telemetry and predictive maintenance',
    subtitle: 'eu-north-1 · fully managed, no VPC · stream, lake and ML',
    nodes,
    layout: S('row', [
      C('group', 'site', 'Wind farm site', 'Hornsea, 3 substations', 'column', ['turbines', 'gg'], { gap: 64 }),
      C('cloud', 'cloud', 'AWS Cloud', null, 'row', [
        C('region', 'region', 'Region', 'eu-north-1 · Stockholm', 'row', [
          G('ingest', 'Ingest', 'column', ['core', 'events', 'registry']),
          G('stream', 'Stream processing', 'column', ['kds', 'enrich', 'flink', 'ts']),
          G('lake', 'Data lake', 'column', ['fh', 'raw', 'glue', 'cur', 'lf']),
          G('serve', 'Serve', 'column', ['athena', 'qs', 'grafana', 'sm', 'sns']),
          S('column', ['cw', 'kms'], { gap: 40 }),
        ], { gap: 56, align: 'start' }),
      ], { padding: P(8, 32, 32, 32) }),
      'eng'], { gap: 96 }),
    edges: [
      E('turbines', 'gg', 'MQTT'), E('gg', 'core', 'MQTT / TLS'),
      E('core', 'kds', 'rule: PutRecords'), E('core', 'events', 'rule'), E('core', 'registry', 'shadow sync', { style: 'async' }),
      E('kds', 'enrich', 'batch of 500', { style: 'async' }), E('enrich', 'registry', 'GetItem'),
      E('kds', 'flink', 'consume', { style: 'async' }), E('flink', 'ts', 'write'), E('flink', 'sm', 'score'),
      E('kds', 'fh', 'deliver', { style: 'async' }), E('fh', 'raw', 'PutObject'),
      E('raw', 'glue', 'read'), E('glue', 'cur', 'write'), E('lf', 'cur', 'grants', { implicit: true }),
      E('athena', 'cur', 'query'), E('qs', 'athena', 'SQL'), E('grafana', 'ts', 'query'),
      E('events', 'sns', 'alarm', { style: 'async', bundle: 'alert' }), E('flink', 'sns', 'anomaly', { style: 'async', bundle: 'alert' }),
      E('sns', 'eng', 'page', { style: 'async' }),
      E('cw', 'flink', 'metrics', { implicit: true, style: 'async', bundle: 'cw' }), E('cw', 'enrich', 'logs', { implicit: true, style: 'async', bundle: 'cw' }), E('cw', 'glue', 'logs', { implicit: true, style: 'async', bundle: 'cw' }),
      E('kms', 'raw', 'encrypts', { implicit: true, style: 'async', bundle: 'k' }), E('kms', 'cur', 'encrypts', { implicit: true, style: 'async', bundle: 'k' }),
    ],
  };
}

/* ------------------------------------------------------------------ 3. Bank: hybrid core, hub and spoke */
function bank() {
  const nodes = [
    N('tellers', 'g:person', 'Branch tellers', '320 branches', { external: true }),
    N('mainframe', 'g:server', 'Core ledger', 'IBM z15 · CICS · outside AWS', { external: true }),
    N('oracle', 'g:db', 'Customer master', 'Oracle 19c · on-premises', { external: true }),
    N('dx', 'direct-connect', 'dx-primary', 'Direct Connect · 2 × 10 Gbps'),
    N('vpn', 'site-to-site-vpn', 'vpn-backup', 'Site-to-Site VPN · IPsec'),
    N('tgw', 'transit-gateway', 'tgw-core', 'Transit Gateway · 4 route tables'),
    N('nfwa', 'network-firewall', 'inspect-a', 'Network Firewall · stateful'),
    N('nfwb', 'network-firewall', 'inspect-b', 'Network Firewall · stateful'),
    N('ad', 'directory-service', 'corp.bank.local', 'Managed Microsoft AD'),
    N('resolver', 'route-53', 'hybrid-dns', 'Route 53 Resolver · inbound + outbound'),
    N('nlb', 'elastic-load-balancing', 'payments-nlb', 'NLB · internal'),
    N('vpce', 'privatelink', 'vpce-svc-payments', 'Endpoint service', { compact: true }),
    N('ecsa', 'fargate', 'payments-api', 'ECS Fargate · Java 21'),
    N('ecsb', 'fargate', 'payments-api', 'ECS Fargate · Java 21'),
    N('rdsa', 'rds', 'payments-db', 'RDS PostgreSQL · primary'),
    N('rdsb', 'rds', 'payments-db', 'RDS PostgreSQL · standby'),
    N('mq', 'mq', 'swift-outbound', 'Amazon MQ · ActiveMQ'),
    N('secrets', 'secrets-manager', 'db-credentials', 'Secrets Manager · 30-day rotation'),
    N('apigw', 'api-gateway', 'open-banking-api', 'API Gateway · mTLS, private integration'),
    N('partners', 'g:globe', 'Fintech partners', 'PSD2 TPPs · outside AWS', { external: true }),
    N('swift', 'g:globe', 'SWIFT network', 'Alliance Connect · outside AWS', { external: true }),
    N('trail', 'cloudtrail', 'org-trail', 'CloudTrail · organization'),
    N('gd', 'guardduty', 'threat-detection', 'GuardDuty'),
    N('hub', 'security-hub', 'findings', 'Security Hub · PCI DSS'),
    N('kms', 'key-management-service', 'payments-cmk', 'KMS · external key store'),
    N('hsm', 'cloudhsm', 'payments-hsm', 'CloudHSM · 2 HSMs'),
  ];
  const zone = z => C('az', 'az' + z, 'Availability Zone', 'eu-west-2' + z, 'row', [
    C('private-subnet', 'app' + z, 'Private subnet', 'app · 10.20.' + (z === 'a' ? 1 : 2) + '.0/24', 'row', ['ecs' + z]),
    C('private-subnet', 'data' + z, 'Private subnet', 'data · 10.20.' + (z === 'a' ? 11 : 12) + '.0/24', 'row', ['rds' + z]),
  ], { gap: 32 });
  return {
    id: 'bank-hybrid', title: 'Retail bank payments, hybrid hub and spoke',
    subtitle: 'eu-west-2 · on-premises core over Direct Connect · PCI DSS scope',
    nodes,
    layout: S('row', [
      C('group', 'onprem', 'On-premises data centre', 'Slough DC1', 'column', ['tellers', 'mainframe', 'oracle'], { gap: 48 }),
      S('column', ['dx', 'vpn'], { gap: 64 }),
      C('cloud', 'cloud', 'AWS Cloud', null, 'row', [
        C('region', 'region', 'Region', 'eu-west-2 · London', 'column', [
          S('row', [C('group', 'sec', 'Security tooling account', null, 'row', ['trail', 'gd', 'hub', 'kms', 'hsm'], { gap: 32 }), 'apigw'], { gap: 72 }),
          S('row', ['tgw', S('column', [
            C('vpc', 'inspect', 'VPC', 'inspection · 10.0.0.0/16', 'row', ['nfwa', 'nfwb'], { gap: 48 }),
            C('vpc', 'shared', 'VPC', 'shared services · 10.10.0.0/16', 'row', ['ad', 'resolver'], { gap: 48 }),
            S('row', ['nlb', C('vpc', 'payments', 'VPC', 'payments · 10.20.0.0/16', 'column', [zone('a'), zone('b')], { gap: 32, padding: P(40, 32, 32, 32), dock: [{ node: 'vpce', side: 'top' }] }), S('column', ['mq', 'secrets'], { gap: 40 })], { gap: 56 }),
          ], { gap: 48, align: 'start' })], { gap: 72 }),
        ], { gap: 56 }),
      ], { padding: P(8, 32, 32, 32) }),
      S('column', ['partners', 'swift'], { gap: 120 })], { gap: 80 }),
    edges: [
      E('tellers', 'mainframe', 'TN3270'), E('mainframe', 'oracle', 'batch sync', { style: 'async' }),
      E('mainframe', 'dx', 'IBM MQ', { bundle: 'dx' }), E('oracle', 'dx', 'CDC', { bundle: 'dx' }), E('mainframe', 'vpn', 'failover', { style: 'async' }),
      E('dx', 'tgw', 'BGP'), E('vpn', 'tgw', 'BGP backup', { style: 'async' }),
      E('tgw', 'nfwa', 'inspect', { bundle: 'fw' }), E('tgw', 'nfwb', 'inspect', { bundle: 'fw' }),
      E('tgw', 'ad', 'LDAPS'), E('tgw', 'resolver', 'DNS'), E('tgw', 'nlb', 'TLS 1.3'),
      E('nlb', 'ecsa', 'TCP 8443', { bundle: 'nlb' }), E('nlb', 'ecsb', 'TCP 8443', { bundle: 'nlb' }),
      E('ecsa', 'rdsa', 'JDBC', { bundle: 'db' }), E('ecsb', 'rdsa', 'JDBC', { bundle: 'db' }),
      E('rdsa', 'rdsb', 'sync replication', { style: 'async' }),
      E('ecsa', 'mq', 'publish', { bundle: 'mq' }), E('ecsb', 'mq', 'publish', { bundle: 'mq' }), E('mq', 'swift', 'ISO 20022'),
      E('partners', 'apigw', 'mTLS'), E('apigw', 'vpce', 'VPC link'), E('vpce', 'nlb', 'private'),
      E('ecsa', 'secrets', 'GetSecretValue', { implicit: true, bundle: 's' }), E('ecsb', 'secrets', 'GetSecretValue', { implicit: true, bundle: 's' }),
      E('kms', 'rdsa', 'encrypts', { implicit: true, style: 'async' }), E('hsm', 'kms', 'key store', { implicit: true }),
      E('gd', 'hub', 'findings', { style: 'async' }), E('trail', 'gd', 'events', { style: 'async' }),
    ],
    tour: { edges: ['partners>apigw', 'apigw>vpce', 'vpce>nlb', 'nlb>ecsa', 'ecsa>rdsa', 'ecsa>mq', 'mq>swift'],
      captions: ['A partner calls the Open Banking API with a client certificate.', 'API Gateway reaches the payments VPC over a VPC link.', 'The endpoint service hands it to the internal NLB.', 'The NLB sends it to a Fargate task.', 'The payment is written to the primary database.', 'A SWIFT message is queued.', 'Amazon MQ sends it to the SWIFT network.'] },
  };
}

/* ------------------------------------------------------------------ 4. GenAI RAG support assistant */
function rag() {
  const nodes = [
    N('agents', 'g:browser', 'Support agents', 'Internal web app', { external: true }),
    N('okta', 'g:shield', 'Okta', 'Identity provider · outside AWS', { external: true }),
    N('cf', 'cloudfront', 'console-edge', 'CloudFront'),
    N('site', 'simple-storage-service', 'agent-console', 'S3 · static site'),
    N('cognito', 'cognito', 'workforce-pool', 'Cognito · SAML federation'),
    N('ws', 'api-gateway', 'chat-api', 'API Gateway · WebSocket'),
    N('orch', 'lambda', 'chat-orchestrator', 'Lambda · Python 3.12 · 3 GB', { change: 'Changed in v4: streaming responses on' }),
    N('history', 'dynamodb', 'chat-history', 'DynamoDB · TTL 90 days'),
    N('guard', 'g:shield', 'pii-guardrail', 'Bedrock Guardrails'),
    N('bedrock', 'g:bolt', 'Claude on Bedrock', 'Amazon Bedrock · on-demand', { details: { facts: ['The icon set has no Bedrock icon, so this is a glyph'] } }),
    N('kendra', 'kendra', 'policy-search', 'Kendra · enterprise edition'),
    N('aoss', 'opensearch-service', 'kb-vectors', 'OpenSearch Serverless · vector'),
    N('appflow', 'appflow', 'kb-sync', 'AppFlow · hourly'),
    N('docs', 'simple-storage-service', 'kb-source-docs', 'S3 · versioned'),
    N('eb', 'eventbridge', 'docs-events', 'EventBridge · default bus'),
    N('sfn', 'step-functions', 'ingest-workflow', 'Step Functions · standard'),
    N('textract', 'textract', 'ocr', 'Textract · async'),
    N('comprehend', 'comprehend', 'pii-detect', 'Comprehend · PII'),
    N('embed', 'lambda', 'chunk-and-embed', 'Lambda · in VPC'),
    N('rerank', 'sagemaker', 'reranker', 'SageMaker · ml.g5.xlarge'),
    N('vpce', 'privatelink', 'vpce-bedrock', 'Interface endpoint', { compact: true }),
    N('confluence', 'g:globe', 'Confluence', 'Wiki · outside AWS', { external: true }),
    N('zendesk', 'g:globe', 'Zendesk', 'Tickets · outside AWS', { external: true }),
    N('cw', 'cloudwatch', 'rag-logs', 'CloudWatch · logs'),
    N('xray', 'x-ray', 'rag-traces', 'X-Ray'),
  ];
  return {
    id: 'genai-rag', title: 'Support assistant with retrieval-augmented generation',
    subtitle: 'us-west-2 · Bedrock, OpenSearch vectors, Kendra, document ingest',
    nodes,
    layout: S('row', [
      S('column', ['agents', 'okta'], { gap: 120 }),
      C('cloud', 'cloud', 'AWS Cloud', null, 'row', [
        S('column', ['cf', 'site'], { gap: 48 }),
        C('region', 'region', 'Region', 'us-west-2 · Oregon', 'column', [
          S('row', ['cognito', 'ws', 'orch', 'history', 'guard', 'bedrock', 'kendra'], { gap: 48 }),
          S('row', [
            C('group', 'ingest', 'Document ingest', null, 'row', ['appflow', 'docs', 'eb', 'sfn', 'textract', 'comprehend'], { gap: 40 }),
            C('vpc', 'mlvpc', 'VPC', 'ml · 10.30.0.0/16', 'row', [
              C('private-subnet', 'mlsub', 'Private subnet', '10.30.1.0/24', 'row', ['embed', 'rerank'], { gap: 64 })
            ], { padding: P(40, 32, 32, 32), dock: [{ node: 'vpce', side: 'top', at: 'embed' }] }),
            'aoss',
          ], { gap: 56 }),
          S('row', ['cw', 'xray'], { gap: 40 }),
        ], { gap: 64 }),
      ], { gap: 64, padding: P(8, 32, 32, 32), align: 'start' }),
      S('column', ['confluence', 'zendesk'], { gap: 64 })], { gap: 96 }),
    edges: [
      E('agents', 'cf', 'HTTPS'), E('cf', 'site', 'origin'), E('agents', 'cognito', 'sign in'), E('cognito', 'okta', 'SAML'),
      E('agents', 'ws', 'wss'), E('ws', 'orch', '$default'), E('orch', 'history', 'Query'),
      E('orch', 'guard', 'ApplyGuardrail'), E('orch', 'bedrock', 'InvokeModel stream'), E('orch', 'kendra', 'Retrieve'),
      E('orch', 'aoss', 'kNN search'), E('orch', 'rerank', 'rerank top 50'),
      E('appflow', 'confluence', 'pull', { bundle: 'pull' }), E('appflow', 'zendesk', 'pull', { bundle: 'pull' }),
      E('appflow', 'docs', 'write'), E('docs', 'eb', 'Object Created', { style: 'async' }), E('eb', 'sfn', 'start'),
      E('sfn', 'textract', 'OCR', { bundle: 'sfn' }), E('sfn', 'comprehend', 'redact', { bundle: 'sfn' }), E('sfn', 'embed', 'invoke', { bundle: 'sfn' }),
      E('embed', 'vpce', 'embeddings'), E('vpce', 'bedrock', 'Titan Embed'), E('embed', 'aoss', 'index'),
      E('cw', 'orch', 'logs', { implicit: true, style: 'async', bundle: 'l' }), E('cw', 'embed', 'logs', { implicit: true, style: 'async', bundle: 'l' }),
      E('xray', 'orch', 'traces', { implicit: true, style: 'async' }),
    ],
  };
}

/* ------------------------------------------------------------------ 5. Live sport streaming + VOD, AZs without a VPC */
function media() {
  const nodes = [
    N('enc', 'g:server', 'Stadium encoders', 'SRT contribution · outside AWS', { external: true }),
    N('mc', 'elemental-mediaconnect', 'contribution-flow', 'MediaConnect · SRT listener'),
    N('mla', 'elemental-medialive', 'live-channel', 'MediaLive · pipeline 0'),
    N('mlb', 'elemental-medialive', 'live-channel', 'MediaLive · pipeline 1'),
    N('mp', 'elemental-mediapackage', 'live-origin', 'MediaPackage · HLS, DASH, CMAF'),
    N('mt', 'elemental-mediatailor', 'ad-insertion', 'MediaTailor · SSAI'),
    N('cf', 'cloudfront', 'video-cdn', 'CloudFront · Origin Shield'),
    N('archive', 'simple-storage-service', 'live-archive', 'S3 · harvest jobs'),
    N('eb', 'eventbridge', 'media-events', 'EventBridge'),
    N('sfn', 'step-functions', 'vod-pipeline', 'Step Functions · standard'),
    N('mconv', 'elemental-mediaconvert', 'vod-transcode', 'MediaConvert · QVBR ladder'),
    N('rek', 'rekognition', 'highlight-detect', 'Rekognition · video'),
    N('trans', 'transcribe', 'captions', 'Transcribe · en-GB'),
    N('tl', 'translate', 'subtitles', 'Translate · 12 languages'),
    N('pub', 'lambda', 'publish-asset', 'Lambda · Node.js 20'),
    N('cat', 'dynamodb', 'catalogue', 'DynamoDB · streams on'),
    N('search', 'opensearch-service', 'catalogue-search', 'OpenSearch Service'),
    N('vod', 'simple-storage-service', 'vod-renditions', 'S3 · Intelligent-Tiering'),
    N('ivs', 'interactive-video-service', 'watch-party', 'IVS · low-latency'),
    N('chat', 'appsync', 'live-chat', 'AppSync · subscriptions'),
    N('viewers', 'g:browser', 'Viewers', '2.1 M peak · TV, web, mobile', { external: true }),
    N('ads', 'g:globe', 'Ad decision server', 'VAST · outside AWS', { external: true }),
    N('drm', 'g:key', 'DRM provider', 'SPEKE v2 · outside AWS', { external: true }),
    N('cw', 'cloudwatch', 'channel-alarms', 'CloudWatch · alarms'),
  ];
  return {
    id: 'live-sport', title: 'Live sport streaming with VOD and highlights',
    subtitle: 'eu-west-1 · dual-pipeline MediaLive, SSAI, automated catch-up',
    nodes,
    layout: S('row', ['enc',
      C('cloud', 'cloud', 'AWS Cloud', null, 'row', [
        C('region', 'region', 'Region', 'eu-west-1 · Ireland', 'column', [
          C('group', 'live', 'Live channel', null, 'row', ['mc',
            S('column', [
              C('az', 'aza', 'Availability Zone', 'eu-west-1a', 'row', ['mla']),
              C('az', 'azb', 'Availability Zone', 'eu-west-1b', 'row', ['mlb']),
            ], { gap: 32 }), 'mp', 'mt', 'cw'], { gap: 64 }),
          C('group', 'vodg', 'Catch-up and highlights', null, 'row', [
            S('column', ['archive', 'eb'], { gap: 48 }), 'sfn',
            S('column', ['mconv', 'rek', 'trans', 'tl'], { gap: 32 }),
            S('column', ['vod', 'pub', 'cat', 'search'], { gap: 32 }),
          ], { gap: 72 }),
          S('row', ['ivs', 'chat'], { gap: 64 }),
        ], { gap: 56, align: 'start' }),
        'cf',
      ], { gap: 72, padding: P(8, 32, 32, 32) }),
      S('column', ['viewers', 'ads', 'drm'], { gap: 80 })], { gap: 96 }),
    edges: [
      E('enc', 'mc', 'SRT'), E('mc', 'mla', null, { bundle: 'mc' }), E('mc', 'mlb', null, { bundle: 'mc' }),
      E('mla', 'mp', 'HLS ingest', { bundle: 'mp' }), E('mlb', 'mp', 'HLS ingest', { bundle: 'mp' }),
      E('mp', 'drm', 'SPEKE keys'), E('viewers', 'cf', 'HLS / DASH'), E('cf', 'mt', 'manifests'), E('mt', 'mp', 'origin'),
      E('mt', 'ads', 'VAST'), E('cf', 'vod', 'origin'),
      E('mp', 'archive', 'harvest', { style: 'async' }), E('archive', 'eb', 'Object Created', { style: 'async' }), E('eb', 'sfn', 'start'),
      E('sfn', 'mconv', 'transcode', { bundle: 'sfn' }), E('sfn', 'rek', 'detect', { bundle: 'sfn' }), E('sfn', 'trans', 'captions', { bundle: 'sfn' }), E('trans', 'tl', 'translate'),
      E('mconv', 'vod', 'write'), E('sfn', 'pub', 'publish'), E('pub', 'cat', 'PutItem'), E('cat', 'search', 'stream', { style: 'async' }),
      E('viewers', 'ivs', 'watch party'), E('viewers', 'chat', 'wss'),
      E('cw', 'mla', 'alarms', { implicit: true, style: 'async', bundle: 'a' }), E('cw', 'mlb', 'alarms', { implicit: true, style: 'async', bundle: 'a' }),
    ],
  };
}

/* ------------------------------------------------------------------ 6. Multi-tenant SaaS, serverless */
function saas() {
  const nodes = [
    N('users', 'g:browser', 'Tenant users', 'React SPA', { external: true }),
    N('admins', 'g:person', 'Tenant admins', 'Self-service onboarding', { external: true }),
    N('cf', 'cloudfront', 'app-edge', 'CloudFront'), N('waf', 'waf', 'app-waf', 'WAF · rate limits per tenant'), N('spa', 'simple-storage-service', 'spa-assets', 'S3 · static'),
    N('cognito', 'cognito', 'tenant-pools', 'Cognito · user pool per tier'),
    N('gql', 'appsync', 'graphql-api', 'AppSync · Lambda authorizer'),
    N('avp', 'verified-permissions', 'tenant-policies', 'Verified Permissions · Cedar'),
    N('rp', 'lambda', 'projects-resolver', 'Lambda · TypeScript'),
    N('rb', 'lambda', 'billing-resolver', 'Lambda · TypeScript'),
    N('rs', 'lambda', 'search-resolver', 'Lambda · TypeScript'),
    N('pool', 'dynamodb', 'tenant-data', 'DynamoDB · pooled, PK tenantId'),
    N('silo', 'dynamodb', 'enterprise-silo', 'DynamoDB · one table per tenant'),
    N('os', 'opensearch-service', 'tenant-search', 'OpenSearch · index per tenant'),
    N('bus', 'eventbridge', 'tenant-bus', 'EventBridge · custom bus'),
    N('onb', 'step-functions', 'tenant-onboarding', 'Step Functions · express', { change: 'Changed in v31: silo tier provisioning added' }),
    N('prov', 'lambda', 'provision-tenant', 'Lambda · Go'),
    N('cfn', 'cloudformation', 'silo-stack', 'CloudFormation · StackSets'),
    N('hook', 'api-gateway', 'stripe-webhooks', 'API Gateway · HTTP API'),
    N('meter', 'lambda', 'meter-usage', 'Lambda · Python'),
    N('fh', 'kinesis-firehose', 'usage-events', 'Firehose'),
    N('lake', 'simple-storage-service', 'usage-lake', 'S3 · partitioned by tenant'),
    N('ath', 'athena', 'cost-per-tenant', 'Athena'),
    N('ses', 'simple-email-service', 'tenant-mail', 'SES · dedicated IPs'),
    N('pin', 'pinpoint', 'in-app-messages', 'Pinpoint'),
    N('stripe', 'g:globe', 'Stripe', 'Billing · outside AWS', { external: true }),
    N('sec', 'secrets-manager', 'stripe-keys', 'Secrets Manager'),
    N('xray', 'x-ray', 'traces', 'X-Ray'),
  ];
  const G = (id, label, dir, kids, gap = 32) => C('group', id, label, null, dir, kids, { gap });
  return {
    id: 'saas-multitenant', title: 'Multi-tenant SaaS, pooled and silo tiers',
    subtitle: 'ap-southeast-2 · serverless, no VPC · tenant isolation by policy',
    nodes,
    layout: S('row', [
      S('column', ['users', 'admins'], { gap: 96 }),
      C('cloud', 'cloud', 'AWS Cloud', null, 'row', [
        S('column', ['waf', 'cf', 'spa'], { gap: 40 }),
        C('region', 'region', 'Region', 'ap-southeast-2 · Sydney', 'column', [
          S('row', ['cognito', 'gql', 'avp', 'sec', 'xray'], { gap: 56 }),
          S('row', [G('compute', 'Resolvers', 'column', ['rp', 'rb', 'rs']), G('data', 'Tenant data', 'column', ['pool', 'silo', 'os']), G('ev', 'Tenant lifecycle', 'column', ['bus', 'onb', 'prov', 'cfn'])], { gap: 72, align: 'start' }),
          S('row', [G('bill', 'Billing and usage', 'row', ['hook', 'meter', 'fh', 'lake', 'ath'], 40), 'ses', 'pin'], { gap: 56 }),
        ], { gap: 64 }),
      ], { gap: 64, padding: P(8, 32, 32, 32), align: 'start' }),
      'stripe'], { gap: 96 }),
    edges: [
      E('users', 'cf', 'HTTPS'), E('waf', 'cf', 'protects', { style: 'async' }), E('cf', 'spa', 'origin'),
      E('users', 'cognito', 'sign in'), E('admins', 'cognito', 'sign up'), E('users', 'gql', 'GraphQL'),
      E('gql', 'avp', 'IsAuthorized'),
      E('gql', 'rp', 'resolve', { bundle: 'r' }), E('gql', 'rb', 'resolve', { bundle: 'r' }), E('gql', 'rs', 'resolve', { bundle: 'r' }),
      E('rp', 'pool', 'Query', { bundle: 'p' }), E('rp', 'silo', 'Query', { bundle: 'p' }), E('rs', 'os', 'search'), E('pool', 'os', 'stream', { style: 'async' }),
      E('cognito', 'bus', 'PostConfirmation', { style: 'async' }), E('bus', 'onb', 'TenantCreated', { style: 'async' }),
      E('onb', 'prov', 'invoke'), E('prov', 'cfn', 'CreateStackInstances'), E('cfn', 'silo', 'creates', { style: 'async' }),
      E('onb', 'ses', 'welcome mail'), E('bus', 'pin', 'events', { style: 'async' }),
      E('rb', 'stripe', 'subscriptions'), E('stripe', 'hook', 'webhook'), E('hook', 'meter', 'invoke'),
      E('meter', 'fh', 'PutRecord'), E('fh', 'lake', 'deliver'), E('ath', 'lake', 'query'),
      E('rb', 'sec', 'GetSecretValue', { implicit: true }), E('xray', 'gql', 'traces', { implicit: true, style: 'async' }),
    ],
  };
}

/* ------------------------------------------------------------------ broken: what GPT gets wrong */
const brokenSyntax = '```json\n' + `{
  "id": "checkout-gpt",
  "title": "Checkout service",
  // GPT likes comments and trailing commas
  "nodes": [
    { "id": "api", "icon": "api-gateway", "title": "checkout-api", "subtitle": "API Gateway · REST" },
    { "id": "fn", "icon": "lambda", "title": "checkout", "subtitle": "Lambda · Node.js 20" },
    { "id": "db", "icon": "dynamodb", "title": "orders", "subtitle": "DynamoDB" },
  ],
  "layout": { "type": "container", "kind": "region", "id": "r", "label": "Region", "direction": "row", "children": ["api", "fn", "db"] },
  "edges": [
    { "from": "api", "to": "fn", "label": "invoke" },
    { "from": "fn", "to": "db", "label": "PutItem" }
  ]
}` + '\n```';

const brokenSpec = {
  id: 'video-gpt', title: 'Video upload service (GPT draft)',
  nodes: [
    { id: 'client', glyph: 'browser', external: true, title: 'Uploader app' },
    { id: 'alb', icon: 'alb', title: 'upload-alb', subtitle: 'Application Load Balancer' },
    { id: 'api', icon: 'ecs', title: 'upload-api', subtitle: 'ECS service' },
    { id: 'bucket', icon: 's3', title: 'raw-uploads', subtitle: 'S3 bucket' },
    { id: 'llm', icon: 'bedrock', title: 'summarise', subtitle: 'Amazon Bedrock' },
    { id: 'queue', icon: 'sqs', title: 'jobs', subtitle: 'SQS' },
    { id: 'queue', icon: 'simple-queue-service', title: 'jobs-dlq', subtitle: 'SQS DLQ' },
    { id: 'worker', icon: 'lambda', title: 'transcode-worker' },
    { id: 'cdn', glyph: 'cdn', title: 'video-cdn' },
    { id: 'db', title: 'metadata', subtitle: 'Aurora' },
  ],
  layout: { type: 'container', kind: 'region', id: 'r', label: 'Region', sublabel: 'us-east-1', direction: 'horizontal', children: [
    'client', 'alb',
    { type: 'container', kind: 'subnet', id: 'sub', label: 'Private subnet', direction: 'row', children: ['api', 'worker', 'lambda-x'] },
    'bucket', 'queue', 'llm',
  ] },
  edges: [
    { from: 'client', to: 'alb', label: 'HTTPS' },
    { from: 'alb', to: 'api' },
    { from: 'api', to: 'bucket', label: 'PutObject' },
    { from: 'bucket', to: 'queue', label: 'event', style: 'dashed' },
    { from: 'queue', to: 'worker', label: 'poll', fromSide: 'down' },
    { from: 'worker', to: 'worker', label: 'retry' },
    { from: 'worker', to: 'llm', label: 'InvokeModel' },
    { from: 'worker', to: 'database', label: 'UPDATE' },
  ],
};

const otherFormat = {
  name: 'Ride hailing backend',
  cloud: 'AWS',
  services: [
    { name: 'API Gateway', type: 'apigateway' }, { name: 'Trip service', type: 'ecs' }, { name: 'Matching', type: 'lambda' },
    { name: 'Trips table', type: 'dynamodb' }, { name: 'Driver locations', type: 'elasticache' },
  ],
  connections: [
    { source: 'API Gateway', target: 'Trip service' }, { source: 'Trip service', target: 'Matching' },
    { source: 'Matching', target: 'Driver locations' }, { source: 'Trip service', target: 'Trips table' },
  ],
};

const j = o => JSON.stringify(o, null, 2);
const samples = [
  { key: 'ecom', name: 'Global storefront', kind: 'valid', blurb: 'Two regions, two zones each, EKS, Aurora Global Database, DynamoDB global tables, Stripe. Big and symmetrical.', text: j(ecommerce()) },
  { key: 'bank', name: 'Bank, hybrid hub and spoke', kind: 'valid', blurb: 'On-premises mainframe over Direct Connect and VPN, Transit Gateway, three VPCs, Fargate, RDS, SWIFT, security account.', text: j(bank()) },
  { key: 'iot', name: 'Wind farm telemetry', kind: 'valid', blurb: 'IoT Core, Kinesis, Flink, Timestream, S3 lake, Glue, Athena, SageMaker. No VPC at all, only groups.', text: j(iot()) },
  { key: 'rag', name: 'GenAI support assistant', kind: 'valid', blurb: 'Bedrock RAG: WebSocket API, OpenSearch vectors, Kendra, document ingest workflow, VPC endpoint. Bedrock has no icon, so it is a glyph.', text: j(rag()) },
  { key: 'media', name: 'Live sport streaming', kind: 'valid', blurb: 'MediaConnect, dual-pipeline MediaLive in two zones without a VPC, MediaPackage, ad insertion, VOD and highlights.', text: j(media()) },
  { key: 'saas', name: 'Multi-tenant SaaS', kind: 'valid', blurb: 'AppSync, Cognito, Cedar policies, pooled and silo DynamoDB, tenant onboarding, Stripe billing. Serverless only.', text: j(saas()) },
  ...moreSamples.map(s => ({ key: s.key, name: s.name, kind: 'valid', blurb: s.blurb, text: j(s.spec()) })), // FB225
  { key: 'bad-json', name: 'Broken: not valid JSON', kind: 'broken', blurb: 'What GPT often pastes: code fences, a // comment and a trailing comma. Tests the JSON error with line and column.', text: brokenSyntax },
  { key: 'bad-spec', name: 'Broken: GPT mistakes', kind: 'broken', blurb: 'Valid JSON, wrong spec: made-up icon keys (s3, alb, bedrock), duplicate ids, missing nodes, bad kinds and sides. Try auto-fix.', text: j(brokenSpec) },
  { key: 'bad-format', name: 'Broken: a different format', kind: 'broken', blurb: 'GPT ignored the format and invented its own (services + connections). Tests what happens with no layout at all.', text: j(otherFormat) },
];
fs.writeFileSync(new URL('./samples.json', import.meta.url), JSON.stringify(samples, null, 1));
console.log('wrote', samples.length, 'samples');
