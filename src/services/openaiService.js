/**
 * Mocked analysis service
 * Static responses only: output remains the same regardless of input text.
 */

const delay = (ms) => new Promise((resolve) => globalThis.setTimeout(resolve, ms))

const STATIC_ANALYSIS_ENHANCEMENT = {
  executiveSummary:
    'Mock synthesis: Multi-domain pressure requires a phased and competence-aware coordination posture across core EU crisis functions.',
  primaryConcern: 'Civil Protection',
  crossDomainTension:
    'Operational continuity and containment depth are in tension and require explicit governance gates.',
}

const STATIC_COHERENCE_ALERTS = [
  {
    title: 'Containment tempo vs. continuity pressure',
    severity: 'High',
    overlapAreas: ['Digital and Cyber', 'Internal Market and Industry'],
    body: 'Containment actions reduce systemic exposure but constrain throughput in logistics and industrial operations during the first cycle.',
    governanceImplication: 'A single escalation gate is required before broad continuity exceptions are granted.',
    priorityScore: 88,
  },
  {
    title: 'National urgency vs. EU coherence cadence',
    severity: 'High',
    overlapAreas: ['Security and Home', 'Civil Protection'],
    body: 'Rapid unilateral measures can fragment shared situational awareness and create cross-domain policy reversals.',
    governanceImplication: 'Daily cross-DG synchronization windows should be mandatory for operational pivots.',
    priorityScore: 81,
  },
  {
    title: 'Short-horizon stabilization vs. medium-horizon resilience',
    severity: 'Medium',
    overlapAreas: ['Energy and Climate', 'External and Defense'],
    body: 'Immediate stabilization can defer resilience upgrades, increasing strategic exposure after the first 72 hours.',
    governanceImplication: 'Pair emergency actions with a bounded resilience workstream and explicit ownership.',
    priorityScore: 69,
  },
]

const STATIC_DECISION_OPTIONS = [
  {
    id: 'containment',
    title: 'Isolate and Stabilize Core Systems',
    summary:
      'Contain active disruption aggressively to stop cascade spread, accepting short-term service constraints in non-critical segments.',
    effect24h: 'Rapid containment perimeter established around affected infrastructure and digital control zones.',
    effect72h: 'Incident growth slows materially; controlled restoration begins with improved evidence integrity.',
    risk: 'Commercial throughput and regional service continuity are temporarily reduced.',
    legal: 'Commission coordinates coherence; Member States execute containment authorities in national competence.',
    tone: 'from-slate-950 to-blue-900',
    dependencyChain: {
      chain: ['Threat segmentation', 'Control isolation', 'Joint incident board', 'Critical-load reroute', 'Evidence retention', 'Phased restoration'],
      timeline: ['0-3h perimeter lock', '3-6h isolate control paths', '6-12h align command', '12-24h reroute essentials', '24-48h verify integrity', '48-72h restore services'],
    },
  },
  {
    id: 'continuity',
    title: 'Critical Services First',
    summary:
      'Keep public-facing services and strategic logistics online while executing targeted remediation in the background.',
    effect24h: 'Public service availability remains high, reducing immediate social pressure.',
    effect72h: 'Operational continuity remains intact, but latent technical risk persists.',
    risk: 'Residual adversary footholds and deferred remediation complexity may accumulate.',
    legal: 'Commission enables coordination and standards; national operators implement continuity actions.',
    tone: 'from-blue-950 to-sky-900',
    dependencyChain: {
      chain: ['Service inventory', 'Criticality triage', 'Continuity routing', 'Selective remediation', 'Stress monitoring', 'Progressive hardening'],
      timeline: ['0-3h map essential services', '3-6h triage outages', '6-12h reroute continuity', '12-24h patch high-risk nodes', '24-48h monitor drift', '48-72h harden baseline'],
    },
  },
  {
    id: 'balanced',
    title: 'Phased Coherence Response',
    summary:
      'Sequence containment and continuity through explicit governance gates to maximize institutional coherence.',
    effect24h: 'Operational tempo is controlled with transparent escalation criteria across domains.',
    effect72h: 'Most stable multi-domain posture with reduced policy reversals and clearer accountability.',
    risk: 'Requires high discipline in cross-DG coordination and message consistency.',
    legal: 'Best fit for Commission coherence mandate with subsidiarity and competence boundaries preserved.',
    tone: 'from-sky-900 to-blue-800',
    dependencyChain: {
      chain: ['Shared baseline', 'Risk gate design', 'Dual-track execution', 'Cross-domain checkpoint', 'Priority reweighting', 'Consolidated briefing'],
      timeline: ['0-3h align baseline', '3-6h set governance gates', '6-12h run dual track', '12-24h checkpoint review', '24-48h adjust priorities', '48-72h consolidate posture'],
    },
  },
]

const STATIC_PROVENANCE = [
  {
    id: 'sources',
    label: 'Source nodes',
    detail:
      'Scenario statement, severity level, horizon, domain score stack, and detected type markers are used as prototype evidence inputs.',
  },
  {
    id: 'policy',
    label: 'Policy basis',
    detail:
      'Assessment logic follows Commission coordination role, subsidiarity constraints, and competence boundaries between EU-level orchestration and Member State execution.',
  },
  {
    id: 'infrastructure',
    label: 'Affected infrastructure',
    detail:
      'Priority attention focuses on digital control systems, transport and port operations, strategic energy continuity assets, and emergency public-service delivery channels.',
  },
  {
    id: 'reasoning',
    label: 'Reasoning chain',
    detail:
      'The comparison ranks domain pressure, identifies cross-domain tradeoffs, then generates postures by balancing containment, continuity, and legal-operational feasibility under a fixed horizon.',
  },
]

const STATIC_DOMAIN_LIBRARY = {
  'Civil Protection': {
    assessment:
      'Civil protection posture is the lead stabilizer for first-response coherence across Member States. Resource routing and shelter readiness determine whether disruption remains regional or systemic.',
    recommendation:
      'Activate coordinated shelter, rescue, and civil contingency logistics with a single operational picture shared through the Secretariat-General channel.',
    confidence: 91,
  },
  'Energy and Climate': {
    assessment:
      'Energy stability risk remains elevated because infrastructure stress and transport friction couple into supply timing uncertainty.',
    recommendation:
      'Prioritize critical-load balancing and issue a joint continuity protocol to transmission operators and emergency coordinators.',
    confidence: 84,
  },
  'Internal Market and Industry': {
    assessment:
      'Industrial continuity is constrained by transport bottlenecks and supplier uncertainty, increasing cross-border commercial friction.',
    recommendation:
      'Publish a temporary critical supply corridor list and align customs and port handling priorities for protected industrial flows.',
    confidence: 82,
  },
  'Health and Food Safety': {
    assessment:
      'Health system resilience is exposed by compounding logistics disruption and potential public panic behavior.',
    recommendation:
      'Stand up a rapid hospital and medicine continuity coordination cell with daily inventory and referral synchronization.',
    confidence: 78,
  },
  'Digital and Cyber': {
    assessment:
      'Digital dependency risk remains high because incident containment and operational continuity are competing objectives.',
    recommendation:
      'Enforce segmented access controls immediately and issue a synchronized forensic-preservation protocol across affected operators.',
    confidence: 89,
  },
  'Security and Home': {
    assessment:
      'Security and home affairs relevance is high due to public order pressure and cross-border operational dependencies.',
    recommendation:
      'Coordinate a unified situational reporting cadence with national authorities and align escalation thresholds for public order measures.',
    confidence: 86,
  },
  'External and Defense': {
    assessment:
      'External signaling and strategic resilience are linked to domestic response credibility under stress conditions.',
    recommendation:
      'Issue a coordinated external communication line and synchronize infrastructure resilience messaging with diplomatic channels.',
    confidence: 74,
  },
}

export async function generateAnalysisEnhancement(_context, _apiKey, _model = 'mock-v1') {
  void _context
  void _apiKey
  void _model
  await delay(380)
  return STATIC_ANALYSIS_ENHANCEMENT
}

export async function analyzeDomainWithAI(domain, _context, _apiKey, _model = 'mock-v1') {
  void _context
  void _apiKey
  void _model
  await delay(720)

  const fallback = {
    assessment:
      'Domain implications are significant and require immediate cross-DG coordination to maintain coherence.',
    recommendation:
      'Adopt a phased response with explicit governance triggers and daily alignment checkpoints.',
    confidence: 72,
  }

  return STATIC_DOMAIN_LIBRARY[domain?.title] || fallback
}

export async function generateCoherenceAlertsWithAI(_context, _apiKey, _model = 'mock-v1') {
  void _context
  void _apiKey
  void _model
  await delay(980)
  return STATIC_COHERENCE_ALERTS
}

export async function generateDecisionPosturesWithAI(_context, _apiKey, _model = 'mock-v1') {
  void _context
  void _apiKey
  void _model
  await delay(1100)
  return STATIC_DECISION_OPTIONS
}

export async function generateProvenanceWithAI(_context, _apiKey, _model = 'mock-v1') {
  void _context
  void _apiKey
  void _model
  await delay(860)
  return STATIC_PROVENANCE
}

export async function generateDomainAssessments(_scenario, _severity, _detectedTypes, _apiKey, _model = 'mock-v1') {
  void _scenario
  void _severity
  void _detectedTypes
  void _apiKey
  void _model
  await delay(700)

  const domains = [
    'Civil Protection and Humanitarian',
    'Energy and Climate',
    'Internal Market and Industry',
    'Health and Food Safety',
    'Digital and Cyber',
    'Security and Home Affairs',
    'External Relations and Defense',
  ]

  return domains.map((domain, index) => ({
    domain,
    concern: `Static concern ${index + 1}: cross-domain pressure requires active governance sequencing in ${domain}.`,
    recommendation: `Static recommendation ${index + 1}: execute the predefined rapid coordination protocol for ${domain}.`,
    confidence: 70 + index * 3,
  }))
}
