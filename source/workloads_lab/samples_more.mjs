// FB225 (18 Dec 2026, Hamza): 10 more test workloads for the Workloads testing tab.
// Imported by samples.mjs. Same rule as the first six: real systems, written to the format, not tuned to pass.
const N = (id, icon, title, subtitle, extra = {}) => ({ id, ...(icon.startsWith('g:') ? { glyph: icon.slice(2) } : { icon }), title, ...(subtitle ? { subtitle } : {}), ...extra });
const C = (kind, id, label, sublabel, direction, children, extra = {}) => ({ type: 'container', kind, id, label, ...(sublabel ? { sublabel } : {}), direction, children, ...extra });
const S = (direction, children, extra = {}) => ({ type: 'stack', direction, children, ...extra });
const E = (from, to, label, extra = {}) => ({ from, to, ...(label ? { label } : {}), ...extra });
const P = (t, r, b, l) => [t, r, b, l];
const X = { external: true };

/* 1. Healthcare: HIPAA patient records, private APIs only */
function health() {
  const nodes = [
    N('clin', 'g:person', 'Clinicians', 'EHR front end · hospital network', X),
    N('ehr', 'g:server', 'Epic EHR', 'HL7 v2 feed · on-premises', X),
    N('vpn', 'site-to-site-vpn', 'hospital-vpn', 'Site-to-Site VPN'),
    N('tgw', 'transit-gateway', 'clinical-tgw', 'Transit Gateway'),
    N('vpce', 'privatelink', 'vpce-execute-api', 'Interface endpoint', { compact: true }),
    N('api', 'api-gateway', 'fhir-api', 'API Gateway · private REST'),
    N('authz', 'lambda', 'smart-authorizer', 'Lambda · SMART on FHIR scopes'),
    N('idc', 'iam-identity-center', 'clinician-sso', 'IAM Identity Center'),
    N('ecsa', 'fargate', 'hl7-to-fhir', 'Fargate · Mirth Connect'),
    N('ecsb', 'fargate', 'hl7-to-fhir', 'Fargate · Mirth Connect'),
    N('nlb', 'elastic-load-balancing', 'hl7-nlb', 'NLB · MLLP 2575'),
    N('hl', 'healthlake', 'patient-store', 'HealthLake · FHIR R4'),
    N('docs', 'simple-storage-service', 'scanned-records', 'S3 · Object Lock'),
    N('tx', 'textract', 'record-ocr', 'Textract · forms and tables'),
    N('cm', 'comprehend-medical', 'entity-extract', 'Comprehend Medical'),
    N('sfn', 'step-functions', 'record-ingest', 'Step Functions'),
    N('macie', 'macie', 'phi-discovery', 'Macie'),
    N('audit', 'cloudtrail', 'phi-access-log', 'CloudTrail · data events'),
    N('kms', 'key-management-service', 'phi-key', 'KMS · CMK per data class'),
    N('backup', 'backup', 'hipaa-backup', 'AWS Backup · vault lock'),
  ];
  const az = z => C('az', 'az' + z, 'Availability Zone', 'us-east-2' + z, 'row', [
    C('private-subnet', 'sn' + z, 'Private subnet', 'integration', 'row', ['ecs' + z])]);
  return {
    id: 'hipaa-records', title: 'Patient records platform, HIPAA',
    subtitle: 'us-east-2 · no public endpoints · FHIR R4 · PHI encrypted per class',
    nodes,
    layout: S('row', [
      C('group', 'hosp', 'Hospital network', 'St Mary’s · 4 sites', 'column', ['clin', 'ehr'], { gap: 80 }),
      'vpn',
      C('cloud', 'cloud', 'AWS Cloud', null, 'row', [
        C('region', 'region', 'Region', 'us-east-2 · Ohio', 'column', [
          S('row', ['idc', 'authz', 'hl', 'sfn', 'tx', 'cm'], { gap: 72 }),
          S('row', ['tgw',
            C('vpc', 'vpc', 'VPC', 'clinical · 10.40.0.0/16', 'column', [az('a'), az('b')], { gap: 32, padding: P(48, 32, 32, 32), dock: [{ node: 'vpce', side: 'top' }, { node: 'nlb', side: 'left' }] }),
            'api', 'docs'], { gap: 96 }),
          S('row', ['macie', 'audit', 'kms', 'backup'], { gap: 72 }),
        ], { gap: 72 }),
      ], { padding: P(8, 32, 32, 32) })], { gap: 96 }),
    edges: [
      E('clin', 'vpn', 'HTTPS', { bundle: 'v' }), E('ehr', 'vpn', 'HL7 / MLLP', { bundle: 'v' }), E('vpn', 'tgw', 'BGP'),
      E('tgw', 'nlb', 'MLLP'), E('nlb', 'ecsa', null, { bundle: 'n' }), E('nlb', 'ecsb', null, { bundle: 'n' }),
      E('tgw', 'vpce', 'HTTPS'), E('vpce', 'api', 'private API'), E('api', 'authz', 'authorize'), E('authz', 'idc', 'token check'),
      E('api', 'hl', 'FHIR read / write'), E('ecsa', 'hl', 'Bundle POST', { bundle: 'h' }), E('ecsb', 'hl', 'Bundle POST', { bundle: 'h' }),
      E('docs', 'sfn', 'Object Created', { style: 'async' }), E('sfn', 'tx', 'OCR'), E('sfn', 'cm', 'detect PHI'), E('sfn', 'hl', 'DocumentReference'),
      E('macie', 'docs', 'scan', { style: 'async' }), E('audit', 'hl', 'data events', { implicit: true, style: 'async' }),
      E('kms', 'hl', 'encrypts', { implicit: true, style: 'async', bundle: 'k' }), E('kms', 'docs', 'encrypts', { implicit: true, style: 'async', bundle: 'k' }),
      E('backup', 'hl', 'daily', { implicit: true, style: 'async' }),
    ],
  };
}

/* 2. Platform engineering: multi-account CI/CD to EKS */
function cicd() {
  const nodes = [
    N('dev', 'g:person', 'Developers', '140 engineers', X),
    N('gh', 'g:globe', 'GitHub', 'Monorepo · outside AWS', X),
    N('org', 'organizations', 'org-root', 'Organizations · SCPs'),
    N('ct', 'control-tower', 'landing-zone', 'Control Tower'),
    N('sso', 'iam-identity-center', 'engineer-sso', 'IAM Identity Center'),
    N('pipe', 'codepipeline', 'release-pipeline', 'CodePipeline V2'),
    N('build', 'codebuild', 'build-and-test', 'CodeBuild · ARM'),
    N('ecr', 'elastic-container-registry', 'images', 'ECR · replicated'),
    N('insp', 'inspector', 'image-scan', 'Inspector · enhanced'),
    N('sign', 'signer', 'image-signing', 'Signer · Notation'),
    N('art', 'codeartifact', 'packages', 'CodeArtifact · npm, Maven'),
    N('stg', 'elastic-kubernetes-service', 'staging-cluster', 'EKS 1.30 · Karpenter'),
    N('argo-s', 'g:server', 'Argo CD', 'GitOps controller'),
    N('prd-a', 'elastic-kubernetes-service', 'prod-cluster', 'EKS 1.30 · zone a nodes'),
    N('prd-b', 'elastic-kubernetes-service', 'prod-cluster', 'EKS 1.30 · zone b nodes'),
    N('prd-c', 'elastic-kubernetes-service', 'prod-cluster', 'EKS 1.30 · zone c nodes'),
    N('argo-p', 'g:server', 'Argo CD', 'GitOps controller · Rollouts'),
    N('amp', 'managed-service-for-prometheus', 'metrics', 'Managed Prometheus'),
    N('amg', 'managed-grafana', 'dashboards', 'Managed Grafana'),
    N('fis', 'fault-injection-simulator', 'game-days', 'Fault Injection Service'),
  ];
  const az = z => C('az', 'paz' + z, 'Availability Zone', 'eu-central-1' + z, 'row', [C('private-subnet', 'psn' + z, 'Private subnet', null, 'row', ['prd-' + z])]);
  return {
    id: 'platform-cicd', title: 'Platform: multi-account CI/CD to EKS',
    subtitle: 'eu-central-1 · tools, staging, production accounts · GitOps, signed images',
    nodes,
    layout: S('row', [S('column', ['dev', 'gh'], { gap: 96 }),
      C('cloud', 'cloud', 'AWS Cloud', null, 'column', [
        C('group', 'mgmt', 'Management account', null, 'row', ['org', 'ct', 'sso'], { gap: 72 }),
        S('row', [
          C('group', 'tools', 'Tools account', '1111-2222-3333', 'column', [S('row', ['pipe', 'build'], { gap: 96 }), S('row', ['art', 'ecr'], { gap: 96 }), S('row', ['insp', 'sign'], { gap: 96 })], { gap: 64 }),
          C('group', 'stage', 'Staging account', null, 'column', [C('vpc', 'svpc', 'VPC', 'staging · 10.60.0.0/16', 'row', ['stg', 'argo-s'], { gap: 96 })], { gap: 32 }),
          C('group', 'prod', 'Production account', null, 'column', [
            C('vpc', 'pvpc', 'VPC', 'prod · 10.70.0.0/16', 'column', ['argo-p', az('a'), az('b'), az('c')], { gap: 32, align: 'start' }),
            S('row', ['amp', 'amg', 'fis'], { gap: 72 })], { gap: 48 }),
        ], { gap: 96, align: 'start' }),
      ], { gap: 64, padding: P(8, 32, 32, 32), align: 'start' })], { gap: 96 }),
    edges: [
      E('dev', 'gh', 'git push'), E('dev', 'sso', 'sign in'), E('gh', 'pipe', 'webhook'),
      E('pipe', 'build', 'build'), E('build', 'art', 'resolve deps'), E('build', 'ecr', 'push image'),
      E('ecr', 'insp', 'scan on push', { style: 'async' }), E('pipe', 'sign', 'sign'), E('sign', 'ecr', 'signature'),
      E('pipe', 'gh', 'bump manifest', { id: 'pipe>gh-manifest' }),
      E('argo-s', 'gh', 'watch', { style: 'async', bundle: 'w' }), E('argo-p', 'gh', 'watch', { style: 'async', bundle: 'w' }),
      E('argo-s', 'stg', 'sync'), E('argo-p', 'prd-a', 'canary', { bundle: 'p' }), E('argo-p', 'prd-b', 'sync', { bundle: 'p' }), E('argo-p', 'prd-c', 'sync', { bundle: 'p' }),
      E('stg', 'ecr', 'pull', { bundle: 'pull' }), E('prd-a', 'ecr', 'pull', { bundle: 'pull', implicit: true }),
      E('amp', 'prd-a', 'scrape', { implicit: true, style: 'async' }), E('amg', 'amp', 'PromQL'), E('fis', 'prd-b', 'kill nodes', { style: 'async' }),
      E('org', 'ct', 'guardrails'), E('ct', 'sso', 'permission sets'),
    ],
  };
}

/* 3. Multiplayer game backend, global */
function game() {
  const nodes = [
    N('players', 'g:person', 'Players', 'PC and console · 1.8 M DAU', X),
    N('ga', 'global-accelerator', 'match-edge', 'Global Accelerator'),
    N('cf', 'cloudfront', 'patch-cdn', 'CloudFront · 40 GB builds'),
    N('patches', 'simple-storage-service', 'game-builds', 'S3'),
    N('cog', 'cognito', 'player-identity', 'Cognito · Steam, PSN, Xbox'),
    N('api', 'api-gateway', 'game-api', 'API Gateway · HTTP'),
    N('lobby', 'lambda', 'lobby', 'Lambda · Go'),
    N('flex', 'gamelift', 'flexmatch', 'GameLift · FlexMatch'),
    N('q', 'gamelift', 'session-queue', 'GameLift · queue, 3 regions'),
    N('fleet-us', 'gamelift', 'fleet-us', 'GameLift · c6gn spot'),
    N('fleet-eu', 'gamelift', 'fleet-eu', 'GameLift · c6gn spot'),
    N('fleet-ap', 'gamelift', 'fleet-ap', 'GameLift · c6gn on-demand'),
    N('players-db', 'dynamodb', 'player-profiles', 'DynamoDB · global table'),
    N('lb', 'elasticache', 'leaderboards', 'ElastiCache · sorted sets'),
    N('stream', 'kinesis-data-streams', 'telemetry', 'Kinesis · 32 shards'),
    N('fh', 'kinesis-firehose', 'to-lake', 'Firehose'),
    N('lake', 'simple-storage-service', 'events-lake', 'S3 · Iceberg'),
    N('ath', 'athena', 'live-ops-queries', 'Athena'),
    N('pers', 'personalize', 'store-offers', 'Personalize'),
    N('store', 'lambda', 'store', 'Lambda · Node.js'),
    N('pay', 'g:globe', 'Platform stores', 'Steam, PSN, Xbox · outside AWS', X),
    N('shield', 'shield', 'ddos', 'Shield Advanced'),
  ];
  const R = (id, label, fleet) => C('region', id, 'Region', label, 'row', [fleet]);
  return {
    id: 'game-backend', title: 'Multiplayer game backend',
    subtitle: 'Home region us-east-1 · fleets in 3 regions · matchmaking, live ops, store',
    nodes,
    layout: S('row', ['players',
      C('cloud', 'cloud', 'AWS Cloud', null, 'row', [
        S('column', ['ga', 'shield', 'cf', 'patches'], { gap: 48 }),
        C('region', 'home', 'Region', 'us-east-1 · home', 'column', [
          S('row', ['cog', 'api', 'lobby', 'flex', 'q'], { gap: 96 }),
          S('row', ['players-db', 'lb', 'store', 'pers'], { gap: 96 }),
          C('group', 'an', 'Telemetry', null, 'row', ['stream', 'fh', 'lake', 'ath'], { gap: 96 }),
        ], { gap: 72, align: 'start' }),
        S('column', [R('rus', 'us-west-2', 'fleet-us'), R('reu', 'eu-west-1', 'fleet-eu'), R('rap', 'ap-northeast-1', 'fleet-ap')], { gap: 48 }),
      ], { gap: 96, padding: P(8, 32, 32, 32), align: 'start' }),
      'pay'], { gap: 96 }),
    edges: [
      E('players', 'cf', 'download patch'), E('cf', 'patches', 'origin'), E('players', 'cog', 'sign in'), E('players', 'api', 'HTTPS'),
      E('api', 'lobby', 'invoke'), E('lobby', 'flex', 'StartMatchmaking'), E('flex', 'q', 'place session'),
      E('q', 'fleet-us', 'place', { bundle: 'q' }), E('q', 'fleet-eu', 'place', { bundle: 'q' }), E('q', 'fleet-ap', 'place', { bundle: 'q' }),
      E('players', 'ga', 'UDP game traffic'), E('ga', 'fleet-us', 'UDP', { bundle: 'ga' }), E('ga', 'fleet-eu', 'UDP', { bundle: 'ga' }), E('ga', 'fleet-ap', 'UDP', { bundle: 'ga' }),
      E('lobby', 'players-db', 'GetItem'), E('fleet-us', 'lb', 'ZADD', { bundle: 'lb' }), E('fleet-eu', 'lb', 'ZADD', { bundle: 'lb' }),
      E('fleet-us', 'stream', 'match events', { style: 'async', bundle: 's' }), E('fleet-eu', 'stream', 'match events', { style: 'async', bundle: 's' }), E('fleet-ap', 'stream', 'match events', { style: 'async', bundle: 's' }),
      E('stream', 'fh', 'deliver', { style: 'async' }), E('fh', 'lake', 'write'), E('ath', 'lake', 'query'),
      E('api', 'store', 'purchase'), E('store', 'pers', 'GetRecommendations'), E('store', 'pay', 'entitlement'),
      E('shield', 'ga', 'protects', { implicit: true, style: 'async' }),
    ],
  };
}

/* 4. Low-latency trading, 3 AZs, cluster placement */
function trading() {
  const nodes = [
    N('ex', 'g:globe', 'Exchanges', 'FIX 4.4 / ITCH · outside AWS', X),
    N('dx', 'direct-connect', 'colo-link', 'Direct Connect · 100 Gbps, Equinix NY5'),
    N('traders', 'g:person', 'Traders', 'Desktop terminals', X),
    N('vpn', 'client-vpn', 'trader-vpn', 'Client VPN'),
    N('igw', 'g:igw', 'igw-trading', 'Internet gateway', { compact: true }),
    N('mdh', 'ec2', 'market-data-handler', 'EC2 · c7gn.16xlarge, cluster placement'),
    N('oms', 'ec2', 'order-manager', 'EC2 · c7i metal'),
    N('risk', 'ec2', 'pre-trade-risk', 'EC2 · c7i metal'),
    N('fix', 'ec2', 'fix-gateway', 'EC2 · z1d'),
    N('msk-a', 'managed-streaming-for-apache-kafka', 'ticks', 'MSK broker · zone a'),
    N('msk-b', 'managed-streaming-for-apache-kafka', 'ticks', 'MSK broker · zone b'),
    N('msk-c', 'managed-streaming-for-apache-kafka', 'ticks', 'MSK broker · zone c'),
    N('mem', 'memorydb-for-redis', 'positions', 'MemoryDB · multi-AZ'),
    N('aur', 'aurora', 'trade-ledger', 'Aurora PostgreSQL · I/O optimized'),
    N('ts', 'timestream', 'tick-history', 'Timestream'),
    N('flink', 'kinesis-data-analytics', 'surveillance', 'Managed Flink · spoofing rules'),
    N('fsx', 'fsx-for-lustre', 'backtest-scratch', 'FSx for Lustre · 1.2 PB/s'),
    N('batch', 'batch', 'backtests', 'AWS Batch · spot, 4,000 vCPU'),
    N('s3', 'simple-storage-service', 'tick-archive', 'S3 · 7-year retention'),
    N('reg', 'g:globe', 'Regulator reporting', 'CAT / MiFID II · outside AWS', X),
  ];
  return {
    id: 'hft-trading', title: 'Equities trading platform',
    subtitle: 'us-east-1 · cluster placement in zone a · Kafka across 3 zones · surveillance and backtests',
    nodes,
    layout: S('row', [S('column', ['ex', 'traders'], { gap: 160 }), S('column', ['dx', 'vpn'], { gap: 160 }),
      C('cloud', 'cloud', 'AWS Cloud', null, 'row', [
        C('region', 'region', 'Region', 'us-east-1 · N. Virginia', 'column', [
          C('vpc', 'vpc', 'VPC', 'trading · 10.80.0.0/16', 'row', [
            C('az', 'aza', 'Availability Zone', 'us-east-1a · use1-az4', 'column', [
              C('private-subnet', 'hot', 'Private subnet', 'hot path · cluster placement group', 'row', ['fix', 'mdh', 'risk', 'oms'], { gap: 96 }),
              C('private-subnet', 'ka', 'Private subnet', 'data', 'row', ['msk-a'])], { gap: 32 }),
            C('az', 'azb', 'Availability Zone', 'us-east-1b', 'column', [C('private-subnet', 'kb', 'Private subnet', 'data', 'row', ['msk-b'])]),
            C('az', 'azc', 'Availability Zone', 'us-east-1c', 'column', [C('private-subnet', 'kc', 'Private subnet', 'data', 'row', ['msk-c'])]),
          ], { gap: 32, align: 'end', padding: P(32, 48, 32, 32), dock: [{ node: 'igw', side: 'right' }] }),
          S('row', ['mem', 'aur', 'flink', 'ts', 's3'], { gap: 96 }),
          S('row', ['batch', 'fsx'], { gap: 96 }),
        ], { gap: 72, align: 'start' }),
      ], { padding: P(8, 32, 32, 32) }),
      'reg'], { gap: 96 }),
    edges: [
      E('ex', 'dx', 'multicast feeds'), E('dx', 'mdh', 'ITCH', { priority: -2 }), E('mdh', 'risk', 'shared memory'), E('risk', 'oms', 'orders'), E('oms', 'fix', 'route'), E('fix', 'dx', 'FIX orders', { id: 'fix>dx' }),
      E('traders', 'vpn', 'TLS'), E('vpn', 'oms', 'blotter'),
      E('mdh', 'msk-a', 'ticks', { style: 'async', bundle: 'k' }), E('oms', 'msk-a', 'fills', { style: 'async', bundle: 'k' }),
      E('msk-a', 'msk-b', 'replicate', { style: 'async' }), E('msk-b', 'msk-c', 'replicate', { style: 'async' }),
      E('risk', 'mem', 'positions'), E('oms', 'aur', 'trades'), E('msk-a', 'flink', 'consume', { style: 'async' }), E('msk-a', 'ts', 'sink', { style: 'async' }),
      E('ts', 's3', 'export nightly', { style: 'async' }), E('batch', 'fsx', 'read ticks'), E('fsx', 's3', 'lazy load'),
      E('flink', 'reg', 'alerts'), E('aur', 'igw', 'CAT report', { implicit: true }), E('igw', 'reg', 'SFTP'),
    ],
  };
}

/* 5. .NET lift and shift, Windows estate */
function dotnet() {
  const nodes = [
    N('staff', 'g:browser', 'Staff', 'Intranet · 6,000 users', X),
    N('dc', 'g:server', 'Head office DCs', 'AD forest corp.local', X),
    N('r53', 'route-53', 'intranet.corp', 'Route 53 · private zone'),
    N('cf', 'cloudfront', 'intranet-edge', 'CloudFront'),
    N('acm', 'certificate-manager', 'intranet-cert', 'Certificate Manager'),
    N('igw', 'g:igw', 'igw-erp', 'Internet gateway', { compact: true }),
    N('alb-a', 'elastic-load-balancing', 'erp-alb', 'ALB node · zone a'),
    N('alb-b', 'elastic-load-balancing', 'erp-alb', 'ALB node · zone b'),
    N('web-a', 'ec2-auto-scaling', 'iis-web', 'Auto Scaling · Windows 2022, IIS'),
    N('web-b', 'ec2-auto-scaling', 'iis-web', 'Auto Scaling · Windows 2022, IIS'),
    N('app-a', 'ec2', 'erp-services', 'EC2 · m6i, .NET Framework 4.8'),
    N('app-b', 'ec2', 'erp-services', 'EC2 · m6i, .NET Framework 4.8'),
    N('sql-a', 'rds', 'erp-sql', 'RDS SQL Server · primary'),
    N('sql-b', 'rds', 'erp-sql', 'RDS SQL Server · standby'),
    N('fsx', 'fsx-for-wfs', 'erp-shares', 'FSx for Windows · multi-AZ'),
    N('ad', 'directory-service', 'aws.corp.local', 'Managed AD · trust to corp.local'),
    N('ssm', 'systems-manager', 'patching', 'Systems Manager · patch baseline'),
    N('bk', 'backup', 'erp-backup', 'AWS Backup'),
    N('dx', 'direct-connect', 'office-dx', 'Direct Connect · 1 Gbps'),
    N('ws', 'workspaces-family', 'finance-desktops', 'WorkSpaces · 200 seats'),
  ];
  const az = z => C('az', 'az' + z, 'Availability Zone', 'eu-west-2' + z, 'row', [
    C('public-subnet', 'pub' + z, 'Public subnet', null, 'row', ['alb-' + z]),
    C('private-subnet', 'web' + z + 'sn', 'Private subnet', 'web', 'row', ['web-' + z]),
    C('private-subnet', 'app' + z + 'sn', 'Private subnet', 'app', 'row', ['app-' + z]),
    C('private-subnet', 'db' + z + 'sn', 'Private subnet', 'data', 'row', ['sql-' + z]),
  ], { gap: 32 });
  return {
    id: 'dotnet-lift-shift', title: 'ERP on Windows, lifted and shifted',
    subtitle: 'eu-west-2 · IIS + .NET Framework + SQL Server · AD trust to head office',
    nodes,
    layout: S('row', [
      C('group', 'office', 'Head office', 'Manchester', 'column', ['staff', 'dc'], { gap: 96 }),
      'dx',
      C('cloud', 'cloud', 'AWS Cloud', null, 'row', [
        S('column', ['r53', 'cf', 'acm'], { gap: 48 }),
        C('region', 'region', 'Region', 'eu-west-2 · London', 'column', [
          C('vpc', 'vpc', 'VPC', 'erp · 10.90.0.0/16', 'column', [az('a'), az('b')], { gap: 32, padding: P(32, 64, 32, 32), dock: [{ node: 'igw', side: 'left' }] }),
          S('row', ['fsx', 'ad', 'ws', 'ssm', 'bk'], { gap: 96 }),
        ], { gap: 64 }),
      ], { gap: 72, padding: P(8, 32, 32, 32), align: 'start' })], { gap: 96 }),
    edges: [
      E('staff', 'r53', 'DNS'), E('staff', 'cf', 'HTTPS'), E('acm', 'cf', 'TLS', { style: 'async' }), E('cf', 'igw', 'origin'),
      E('igw', 'alb-a', null, { bundle: 'i' }), E('igw', 'alb-b', null, { bundle: 'i' }),
      E('alb-a', 'web-a', 'HTTPS'), E('alb-b', 'web-b', 'HTTPS'), E('web-a', 'app-a', 'WCF'), E('web-b', 'app-b', 'WCF'),
      E('app-a', 'sql-a', 'TDS', { bundle: 's' }), E('app-b', 'sql-a', 'TDS', { bundle: 's' }), E('sql-a', 'sql-b', 'mirroring', { style: 'async' }),
      E('app-a', 'fsx', 'SMB', { bundle: 'f' }), E('app-b', 'fsx', 'SMB', { bundle: 'f' }),
      E('dc', 'dx', 'AD replication'), E('dx', 'ad', 'forest trust'), E('fsx', 'ad', 'domain join'), E('ws', 'ad', 'sign in'), E('ws', 'fsx', 'home drives'),
      E('ssm', 'web-a', 'patch', { implicit: true, style: 'async', bundle: 'p' }), E('ssm', 'app-a', 'patch', { implicit: true, style: 'async', bundle: 'p' }),
      E('bk', 'fsx', 'snapshot', { implicit: true, style: 'async', bundle: 'b' }), E('bk', 'sql-a', 'snapshot', { implicit: true, style: 'async', bundle: 'b' }),
    ],
  };
}

/* 6. Disaster recovery: warm standby across regions */
function dr() {
  const nodes = [
    N('users', 'g:browser', 'Customers', 'Insurance portal', X),
    N('r53', 'route-53', 'portal.insure.io', 'Route 53 · failover records'),
    N('arc', 'route-53', 'recovery-controller', 'Route 53 ARC · routing controls'),
    N('edr', 'elastic-disaster-recovery', 'drs', 'Elastic Disaster Recovery'),
  ];
  const region = (r, code, primary) => {
    const s = '-' + r;
    nodes.push(
      N('alb' + s, 'elastic-load-balancing', 'portal-alb', 'ALB'),
      N('app' + s, 'ec2-auto-scaling', 'portal-app', primary ? 'Auto Scaling · 12 instances' : 'Auto Scaling · 2 instances, scales on failover'),
      N('pol' + s, 'ec2', 'policy-engine', primary ? 'EC2 · legacy, replicated by DRS' : 'EC2 · launched on recovery'),
      N('db' + s, 'aurora', 'policies-db', primary ? 'Aurora Global · primary' : 'Aurora Global · secondary'),
      N('s3' + s, 'simple-storage-service', 'claims-docs', primary ? 'S3 · CRR source' : 'S3 · CRR replica'),
      N('sec' + s, 'secrets-manager', 'db-secret', primary ? 'Secrets Manager' : 'Secrets Manager · replica'),
      N('cw' + s, 'cloudwatch', 'health', 'CloudWatch · canaries'),
    );
    return C('region', 'reg' + s, 'Region', code + (primary ? ' · active' : ' · warm standby'), 'column', [
      S('row', ['cw' + s, 'sec' + s, 's3' + s], { gap: 96 }),
      C('vpc', 'vpc' + s, 'VPC', null, 'row', ['alb' + s, 'app' + s, 'pol' + s, 'db' + s], { gap: 96 }),
    ], { gap: 64 });
  };
  const a = region('use1', 'us-east-1', true), b = region('usw2', 'us-west-2', false);
  return {
    id: 'warm-standby-dr', title: 'Warm standby disaster recovery',
    subtitle: 'us-east-1 active, us-west-2 standby · RPO 1 s data, 15 min servers · RTO 30 min',
    nodes,
    layout: S('row', ['users', C('cloud', 'cloud', 'AWS Cloud', null, 'row', [S('column', ['r53', 'arc', 'edr'], { gap: 64 }), S('column', [a, b], { gap: 96 })], { gap: 96, padding: P(8, 32, 32, 32) })], { gap: 96 }),
    edges: [
      E('users', 'r53', 'DNS'), E('r53', 'alb-use1', 'primary', { bundle: 'r' }), E('r53', 'alb-usw2', 'secondary', { bundle: 'r', style: 'async' }), E('arc', 'r53', 'flip routing', { style: 'async' }),
      E('alb-use1', 'app-use1', 'HTTP'), E('app-use1', 'pol-use1', 'SOAP'), E('app-use1', 'db-use1', 'SQL'), E('app-use1', 's3-use1', 'PutObject'),
      E('alb-usw2', 'app-usw2', 'HTTP'), E('app-usw2', 'pol-usw2', 'SOAP'), E('app-usw2', 'db-usw2', 'SQL reads'), E('app-usw2', 's3-usw2', 'GetObject'),
      E('db-use1', 'db-usw2', 'storage replication < 1 s', { style: 'async' }), E('s3-use1', 's3-usw2', 'CRR + RTC', { style: 'async' }),
      E('sec-use1', 'sec-usw2', 'replicate', { style: 'async' }), E('pol-use1', 'edr', 'block replication', { style: 'async' }), E('edr', 'pol-usw2', 'recover'),
      E('cw-use1', 'arc', 'alarm', { style: 'async' }),
    ],
  };
}

/* 7. Analytics warehouse with on-premises CDC */
function warehouse() {
  const nodes = [
    N('ora', 'g:db', 'Oracle ERP', 'On-premises · 14 TB', X),
    N('sap', 'g:server', 'SAP S/4HANA', 'RISE · outside AWS', X),
    N('sf', 'g:globe', 'Salesforce', 'SaaS · outside AWS', X),
    N('dms', 'database-migration-service', 'erp-cdc', 'DMS · CDC, serverless'),
    N('appflow', 'appflow', 'crm-sync', 'AppFlow · hourly'),
    N('sap-fh', 'glue', 'sap-odp-connector', 'Glue · SAP OData'),
    N('raw', 'simple-storage-service', 'bronze', 'S3 · raw'),
    N('silver', 'simple-storage-service', 'silver', 'S3 · Iceberg'),
    N('gold', 'simple-storage-service', 'gold', 'S3 · Iceberg'),
    N('emr', 'emr', 'transform', 'EMR Serverless · Spark'),
    N('glue', 'glue', 'catalog', 'Glue Data Catalog'),
    N('dq', 'glue-databrew', 'quality-rules', 'Glue DataBrew'),
    N('lf', 'lake-formation', 'governance', 'Lake Formation · tag-based'),
    N('mwaa', 'managed-workflows-for-apache-airflow', 'orchestration', 'MWAA · Airflow 2.9'),
    N('rs', 'redshift', 'warehouse', 'Redshift Serverless · 128 RPU'),
    N('qs', 'quicksight', 'board-pack', 'QuickSight · Q'),
    N('dz', 'datazone', 'data-portal', 'DataZone'),
    N('sm', 'sagemaker', 'churn-model', 'SageMaker · batch transform'),
    N('analysts', 'g:person', 'Analysts', '320 users', X),
  ];
  return {
    id: 'analytics-warehouse', title: 'Lakehouse and warehouse with CDC from on-premises',
    subtitle: 'eu-west-1 · bronze / silver / gold on Iceberg · Redshift for BI',
    nodes,
    layout: S('row', [S('column', ['ora', 'sap', 'sf'], { gap: 64 }),
      C('cloud', 'cloud', 'AWS Cloud', null, 'row', [
        C('region', 'region', 'Region', 'eu-west-1 · Ireland', 'row', [
          C('group', 'ing', 'Ingest', null, 'column', ['dms', 'sap-fh', 'appflow'], { gap: 64 }),
          C('group', 'lake', 'Lakehouse', null, 'column', [S('row', ['raw', 'emr', 'silver', 'gold'], { gap: 96 }), S('row', ['glue', 'dq', 'lf'], { gap: 96 })], { gap: 72 }),
          C('group', 'serve', 'Serve', null, 'column', ['rs', 'qs', 'sm', 'dz'], { gap: 48 }),
          'mwaa',
        ], { gap: 96, align: 'start' }),
      ], { padding: P(8, 32, 32, 32) }),
      'analysts'], { gap: 96 }),
    edges: [
      E('ora', 'dms', 'LogMiner CDC'), E('sap', 'sap-fh', 'OData'), E('sf', 'appflow', 'Bulk API', { id: 'sf>appflow' }),
      E('dms', 'raw', 'parquet', { bundle: 'raw' }), E('sap-fh', 'raw', 'parquet', { bundle: 'raw' }), E('appflow', 'raw', 'parquet', { bundle: 'raw' }),
      E('emr', 'raw', 'read'), E('emr', 'silver', 'merge'), E('emr', 'gold', 'aggregate'), E('dq', 'silver', 'validate', { style: 'async' }),
      E('glue', 'silver', 'crawl', { implicit: true, style: 'async' }), E('lf', 'gold', 'grants', { implicit: true }),
      E('rs', 'gold', 'Spectrum + zero-ETL'), E('qs', 'rs', 'SQL'), E('sm', 'gold', 'features'), E('dz', 'glue', 'publish assets'),
      E('mwaa', 'emr', 'run job', { bundle: 'm' }), E('mwaa', 'dms', 'start task', { bundle: 'm' }), E('mwaa', 'rs', 'refresh views', { bundle: 'm' }),
      E('analysts', 'qs', 'dashboards'), E('analysts', 'dz', 'find data'),
    ],
  };
}

/* 8. Contact centre with AI */
function contact() {
  const nodes = [
    N('callers', 'g:person', 'Callers', 'Phone and chat · 40 k contacts a day', X),
    N('pstn', 'g:globe', 'Telephony', 'DID numbers · outside AWS', X),
    N('connect', 'connect', 'service-centre', 'Amazon Connect'),
    N('lex', 'lex', 'triage-bot', 'Lex V2 · 6 intents'),
    N('fn', 'lambda', 'lookup-customer', 'Lambda · Python'),
    N('ddb', 'dynamodb', 'customer-profiles', 'DynamoDB'),
    N('polly', 'polly', 'neural-voice', 'Polly · neural'),
    N('kvs', 'kinesis-video-streams', 'call-audio', 'Kinesis Video Streams'),
    N('tr', 'transcribe', 'live-transcript', 'Transcribe · streaming'),
    N('comp', 'comprehend', 'sentiment', 'Comprehend'),
    N('ctr', 'kinesis-data-streams', 'contact-records', 'Kinesis Data Streams'),
    N('fh', 'kinesis-firehose', 'ctr-delivery', 'Firehose'),
    N('s3', 'simple-storage-service', 'recordings', 'S3 · 7-year Glacier'),
    N('qs', 'quicksight', 'supervisor-dash', 'QuickSight'),
    N('kendra', 'kendra', 'agent-assist', 'Kendra · knowledge base'),
    N('agents', 'g:browser', 'Agents', 'CCP in Salesforce · 450 seats', X),
    N('sfdc', 'g:globe', 'Salesforce Service Cloud', 'CRM · outside AWS', X),
    N('pin', 'pinpoint', 'callback-sms', 'Pinpoint · SMS'),
  ];
  return {
    id: 'contact-centre', title: 'AI contact centre',
    subtitle: 'eu-west-2 · Connect + Lex triage · live transcription and sentiment · Salesforce agents',
    nodes,
    layout: S('row', [S('column', ['callers', 'pstn'], { gap: 96 }),
      C('cloud', 'cloud', 'AWS Cloud', null, 'row', [
        C('region', 'region', 'Region', 'eu-west-2 · London', 'column', [
          S('row', ['connect', 'lex', 'fn', 'ddb', 'polly'], { gap: 96 }),
          C('group', 'rt', 'Real-time analytics', null, 'row', ['kvs', 'tr', 'comp', 'kendra'], { gap: 96 }),
          C('group', 'hist', 'Records and reporting', null, 'row', ['ctr', 'fh', 's3', 'qs', 'pin'], { gap: 96 }),
        ], { gap: 72, align: 'start' }),
      ], { padding: P(8, 32, 32, 32) }),
      S('column', ['agents', 'sfdc'], { gap: 96 })], { gap: 96 }),
    edges: [
      E('callers', 'pstn', 'call'), E('pstn', 'connect', 'SIP'), E('callers', 'connect', 'chat', { id: 'chat' }),
      E('connect', 'lex', 'intent'), E('lex', 'fn', 'fulfil'), E('fn', 'ddb', 'GetItem'), E('connect', 'polly', 'prompts'),
      E('connect', 'kvs', 'audio', { style: 'async' }), E('kvs', 'tr', 'stream'), E('tr', 'comp', 'sentiment'), E('tr', 'kendra', 'suggest articles'),
      E('kendra', 'agents', 'assist cards'), E('connect', 'agents', 'route contact'), E('agents', 'sfdc', 'case'),
      E('connect', 'ctr', 'contact records', { style: 'async' }), E('ctr', 'fh', 'deliver', { style: 'async' }), E('fh', 's3', 'write'), E('qs', 's3', 'query'),
      E('connect', 's3', 'recordings', { implicit: true, style: 'async' }), E('connect', 'pin', 'queue callback', { style: 'async' }), E('pin', 'callers', 'SMS', { style: 'async' }),
    ],
  };
}

/* 9. Event-driven microservices, 3 AZs, saga */
function microservices() {
  const nodes = [
    N('client', 'g:browser', 'Mobile app', 'iOS and Android', X),
    N('cf', 'cloudfront', 'api-edge', 'CloudFront'),
    N('igw', 'g:igw', 'igw-shop', 'Internet gateway', { compact: true }),
    N('alb', 'elastic-load-balancing', 'public-alb', 'ALB · path routing'),
    N('lattice', 'vpc-lattice', 'service-network', 'VPC Lattice'),
    N('map', 'cloud-map', 'discovery', 'Cloud Map'),
    N('bus', 'eventbridge', 'domain-events', 'EventBridge · schema registry'),
    N('sns', 'simple-notification-service', 'order-placed', 'SNS · FIFO'),
    N('saga', 'step-functions', 'order-saga', 'Step Functions · compensations'),
    N('dlq', 'simple-queue-service', 'events-dlq', 'SQS · DLQ'),
    N('xray', 'x-ray', 'traces', 'X-Ray'),
  ];
  const svcs = [['orders', 'documentdb', 'orders-docs', 'DocumentDB'], ['payments', 'aurora', 'payments-db', 'Aurora MySQL'], ['inventory', 'dynamodb', 'stock', 'DynamoDB'], ['shipping', 'neptune', 'routes-graph', 'Neptune']];
  const kids = [];
  for (const [s, icon, t, sub] of svcs) {
    nodes.push(N('svc-' + s, 'fargate', s + '-service', 'ECS Fargate · 3 tasks, 1 per zone'), N('q-' + s, 'simple-queue-service', s + '-inbox', 'SQS · FIFO'), N('db-' + s, icon, t, sub));
    kids.push(C('group', 'g-' + s, s[0].toUpperCase() + s.slice(1), 'bounded context', 'column', ['q-' + s, 'svc-' + s, 'db-' + s], { gap: 56 }));
  }
  return {
    id: 'event-microservices', title: 'Event-driven microservices with a saga',
    subtitle: 'ap-south-1 · 4 bounded contexts · Lattice for sync calls, EventBridge + SNS/SQS for events',
    nodes,
    layout: S('row', ['client',
      C('cloud', 'cloud', 'AWS Cloud', null, 'row', ['cf',
        C('region', 'region', 'Region', 'ap-south-1 · Mumbai', 'column', [
          S('row', ['bus', 'sns', 'saga', 'dlq', 'map', 'xray'], { gap: 96 }),
          C('vpc', 'vpc', 'VPC', 'shop · 3 AZs, tasks spread', 'row', ['alb', 'lattice', ...kids], { gap: 72, padding: P(32, 32, 32, 48), dock: [{ node: 'igw', side: 'left' }] }),
        ], { gap: 72 })], { gap: 72, padding: P(8, 32, 32, 32) })], { gap: 96 }),
    edges: [
      E('client', 'cf', 'HTTPS'), E('cf', 'igw', 'origin'), E('igw', 'alb', null), E('alb', 'svc-orders', '/orders'),
      E('svc-orders', 'lattice', 'reserve stock / charge'), E('lattice', 'svc-inventory', 'gRPC', { bundle: 'l' }), E('lattice', 'svc-payments', 'gRPC', { bundle: 'l' }),
      E('lattice', 'map', 'resolve', { implicit: true }),
      ...svcs.map(([s]) => E('svc-' + s, 'db-' + s, 'own data')),
      ...svcs.map(([s]) => E('q-' + s, 'svc-' + s, 'poll', { style: 'async' })),
      E('svc-orders', 'sns', 'OrderPlaced', { style: 'async' }),
      E('sns', 'q-inventory', 'fan-out', { style: 'async', bundle: 'f' }), E('sns', 'q-shipping', 'fan-out', { style: 'async', bundle: 'f' }), E('sns', 'q-payments', 'fan-out', { style: 'async', bundle: 'f' }),
      E('svc-payments', 'bus', 'PaymentFailed', { style: 'async' }), E('bus', 'saga', 'start compensation'), E('saga', 'q-orders', 'CancelOrder', { style: 'async' }), E('saga', 'q-inventory', 'ReleaseStock', { style: 'async', id: 'saga-release' }),
      E('q-shipping', 'dlq', 'redrive', { style: 'async', implicit: true }),
      E('xray', 'svc-orders', 'traces', { implicit: true, style: 'async' }),
    ],
  };
}

/* 10. Smart factory: Outposts, edge, Wavelength */
function factory() {
  const nodes = [
    N('plc', 'g:bolt', 'PLCs and sensors', 'OPC UA · 2,300 tags', X),
    N('cams', 'g:server', 'Line cameras', '48 × 4K', X),
    N('gg', 'iot-greengrass', 'line-gateway', 'Greengrass · on Snowball Edge'),
    N('snow', 'snowball-edge', 'edge-compute', 'Snowball Edge · compute optimized'),
    N('panorama', 'panorama', 'defect-vision', 'Panorama appliance'),
    N('outpost', 'outposts-rack', 'plant-outpost', 'Outposts rack · 42U'),
    N('mes', 'ec2', 'mes', 'EC2 on Outposts · MES'),
    N('mesdb', 'rds', 'mes-db', 'RDS on Outposts · PostgreSQL'),
    N('s3o', 's3-on-outposts', 'local-images', 'S3 on Outposts'),
    N('sw', 'iot-sitewise', 'asset-models', 'IoT SiteWise'),
    N('twin', 'iot-twinmaker', 'plant-twin', 'IoT TwinMaker'),
    N('lfe', 'lookout-for-equipment', 'bearing-anomalies', 'Lookout for Equipment'),
    N('core', 'iot-core', 'device-broker', 'IoT Core'),
    N('s3', 'simple-storage-service', 'vision-training', 'S3'),
    N('sm', 'sagemaker', 'train-defects', 'SageMaker · training jobs'),
    N('wl', 'wavelength', 'agv-control', 'Wavelength zone · 5G'),
    N('agv', 'g:bolt', 'AGV robots', 'Private 5G', X),
    N('graf', 'managed-grafana', 'plant-floor', 'Managed Grafana'),
    N('ops', 'g:person', 'Plant engineers', 'Control room', X),
  ];
  return {
    id: 'smart-factory', title: 'Smart factory: edge, Outposts and 5G',
    subtitle: 'Plant in Pune · Outposts anchored to ap-south-1 · vision on the line, models in the region',
    nodes,
    layout: S('row', [
      C('group', 'plant', 'Plant floor', 'Line 1 to 4', 'column', [S('row', ['plc', 'cams'], { gap: 72 }), S('row', ['gg', 'panorama'], { gap: 72 }), 'snow',
        C('group', 'op', 'Outposts rack', 'on site', 'row', ['mes', 'mesdb', 's3o'], { gap: 72 }), S('row', ['agv', 'ops'], { gap: 96 })], { gap: 64 }),
      C('cloud', 'cloud', 'AWS Cloud', null, 'column', [
        C('group', 'wlz', 'Wavelength zone', 'carrier 5G edge', 'row', ['wl']),
        C('region', 'region', 'Region', 'ap-south-1 · Mumbai', 'column', [S('row', ['outpost', 'core', 'sw', 'lfe'], { gap: 96 }), S('row', ['twin', 'graf', 's3', 'sm'], { gap: 96 })], { gap: 72 }),
      ], { gap: 64, padding: P(8, 32, 32, 32), align: 'start' })], { gap: 120 }),
    edges: [
      E('plc', 'gg', 'OPC UA'), E('cams', 'panorama', 'RTSP'), E('gg', 'snow', 'runs on', { style: 'async' }),
      E('panorama', 's3o', 'defect images'), E('panorama', 'mes', 'reject part'), E('mes', 'mesdb', 'SQL'),
      E('gg', 'sw', 'property values', { style: 'async' }), E('gg', 'core', 'MQTT'), E('sw', 'lfe', 'sensor data'), E('lfe', 'sw', 'anomaly score', { style: 'async', id: 'lfe-score' }),
      E('sw', 'twin', 'asset model'), E('graf', 'twin', 'scenes'), E('ops', 'graf', 'dashboards'),
      E('s3o', 's3', 'DataSync nightly', { style: 'async' }), E('sm', 's3', 'train'), E('sm', 'panorama', 'deploy model', { style: 'async' }),
      E('outpost', 'mes', 'service link', { implicit: true }), E('agv', 'wl', '5G'), E('wl', 'mes', 'work orders'),
    ],
  };
}

export const moreSamples = [
  { key: 'health', name: 'Patient records, HIPAA', blurb: 'Private-only FHIR API over a VPN, HL7 integration on Fargate, HealthLake, OCR and PHI detection, Macie, backup vault lock.', spec: health },
  { key: 'cicd', name: 'Platform CI/CD, multi-account', blurb: 'GitHub to CodePipeline, signed and scanned images, Argo CD in staging and a 3-zone production EKS, accounts as groups.', spec: cicd },
  { key: 'game', name: 'Multiplayer game backend', blurb: 'Global Accelerator, GameLift FlexMatch and fleets in 3 regions, leaderboards, telemetry lake, store with Personalize.', spec: game },
  { key: 'trading', name: 'Equities trading', blurb: 'Direct Connect to exchanges, a hot path in one zone, MSK across 3 zones, MemoryDB, surveillance, Batch backtests on FSx Lustre.', spec: trading },
  { key: 'dotnet', name: 'Windows ERP, lift and shift', blurb: 'IIS and .NET on EC2, 4 subnets per zone, SQL Server, FSx for Windows, Managed AD trust to head office, WorkSpaces.', spec: dotnet },
  { key: 'dr', name: 'Warm standby DR', blurb: 'Two mirrored regions, Route 53 ARC failover, Aurora Global, S3 replication, Elastic Disaster Recovery for a legacy server.', spec: dr },
  { key: 'warehouse', name: 'Lakehouse and warehouse', blurb: 'Oracle CDC with DMS, SAP and Salesforce ingest, bronze/silver/gold on Iceberg, EMR, Airflow, Redshift, DataZone.', spec: warehouse },
  { key: 'contact', name: 'AI contact centre', blurb: 'Amazon Connect, Lex triage, live Transcribe + Comprehend sentiment, Kendra agent assist, Salesforce agents, callbacks.', spec: contact },
  { key: 'micro', name: 'Event-driven microservices', blurb: '4 bounded contexts each with its own queue and database (DocumentDB, Aurora, DynamoDB, Neptune), VPC Lattice, SNS fan-out, a saga.', spec: microservices },
  { key: 'factory', name: 'Smart factory, edge + 5G', blurb: 'Greengrass on Snowball Edge, Panorama vision, an Outposts rack, SiteWise, TwinMaker, Lookout for Equipment, Wavelength. Most of it is not in a region.', spec: factory },
];
