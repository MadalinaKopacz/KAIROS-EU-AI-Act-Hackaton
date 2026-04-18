/**
 * Scenario Analyzer
 * Processes crisis scenario input and generates dynamic, contextual outputs
 * Detects crisis types, calculates domain impacts, generates coherent recommendations
 */

const CRISIS_KEYWORDS = {
  cyber: ['cyber', 'ransomware', 'malware', 'intrusion', 'breach', 'attack', 'exploit', 'hack', 'compromise', 'disinformation'],
  port: ['port', 'terminal', 'harbor', 'berth', 'shipping', 'cargo', 'logistics', 'rotterdam', 'hamburg'],
  energy: ['energy', 'power', 'grid', 'blackout', 'lng', 'gas', 'electricity', 'generation', 'distribution'],
  health: ['health', 'pandemic', 'epidemic', 'virus', 'disease', 'hospital', 'medical', 'outbreak', 'infection'],
  transport: ['transport', 'rail', 'road', 'flight', 'aviation', 'traffic', 'blockade', 'disruption'],
  water: ['flood', 'water', 'storm', 'hurricane', 'typhoon', 'inundation', 'dam', 'river'],
  wildfire: ['fire', 'wildfire', 'burn', 'smoke', 'evacuate', 'forest'],
  border: ['border', 'migration', 'crossing', 'security', 'frontex'],
  satellite: ['satellite', 'space', 'communication', 'gps', 'connectivity'],
  food: ['food', 'agriculture', 'supply', 'crop', 'livestock', 'famine'],
}

// Generate hash-based pseudo-random within bounds for repeatability within a session
function seededRandom(seed, min, max) {
  const x = Math.sin(seed) * 10000
  const randomValue = x - Math.floor(x)
  return min + randomValue * (max - min)
}

// Detect which crisis types are mentioned in the scenario
function detectCrisisTypes(scenario) {
  const lower = scenario.toLowerCase()
  const detected = {}
  let totalScore = 0

  Object.entries(CRISIS_KEYWORDS).forEach(([type, keywords]) => {
    const matches = keywords.filter(kw => lower.includes(kw)).length
    if (matches > 0) {
      detected[type] = matches
      totalScore += matches
    }
  })

  return { detected, totalScore }
}

// Generate domain-specific scores based on detected crisis types
function calculateDomainScores(detectedTypes, severity, seed) {
  const baseScores = {
    civil_humanitarian: 42,
    energy_climate: 40,
    internal_market: 38,
    digital_cyber: 42,
    security_home: 39,
    external_defense: 36,
    health_food: 37,
  }

  // Boost scores based on detected crisis types
  if (detectedTypes.port || detectedTypes.water || detectedTypes.wildfire) baseScores.civil_humanitarian += 22
  if (detectedTypes.energy || detectedTypes.water || detectedTypes.wildfire) baseScores.energy_climate += 24
  if (detectedTypes.port || detectedTypes.transport || detectedTypes.food) baseScores.internal_market += 23
  if (detectedTypes.cyber || detectedTypes.satellite || detectedTypes.border) baseScores.digital_cyber += 28
  if (detectedTypes.border || detectedTypes.cyber || detectedTypes.transport) baseScores.security_home += 21
  if (detectedTypes.border || detectedTypes.satellite || detectedTypes.cyber) baseScores.external_defense += 22
  if (detectedTypes.health || detectedTypes.food || detectedTypes.water) baseScores.health_food += 27

  if (detectedTypes.health) baseScores.civil_humanitarian += 14
  if (detectedTypes.energy && detectedTypes.cyber) baseScores.energy_climate += 10
  if (detectedTypes.port && detectedTypes.cyber) baseScores.internal_market += 10
  if (detectedTypes.health && detectedTypes.food) baseScores.health_food += 10

  // Apply severity multiplier
  const severityMultiplier = severity === 'Critical' ? 1.25 : severity === 'Severe' ? 1.1 : 0.95

  const scores = {}
  Object.entries(baseScores).forEach(([domain, base]) => {
    const bounded = Math.min(100, Math.max(50, base * severityMultiplier))
    scores[domain] = Math.round(bounded + seededRandom(seed + domain.charCodeAt(0), -3, 5))
  })

  return scores
}

// Generate risk levels and affected systems
function generateRiskProfile(detectedTypes, severity, seed) {
  const affectedSystems = []

  if (detectedTypes.cyber) affectedSystems.push('Digital infrastructure', 'Critical systems', 'Communications')
  if (detectedTypes.port) affectedSystems.push('Logistics networks', 'Customs systems', 'Supply chains')
  if (detectedTypes.energy) affectedSystems.push('Power grids', 'LNG facilities', 'Industrial control systems')
  if (detectedTypes.health) affectedSystems.push('Healthcare services', 'Public health', 'Emergency response')
  if (detectedTypes.transport) affectedSystems.push('Transport networks', 'Mobility services', 'Regional continuity')
  if (detectedTypes.water) affectedSystems.push('Infrastructure resilience', 'Regional stability', 'Emergency services')
  if (detectedTypes.wildfire) affectedSystems.push('Power infrastructure', 'Transport corridors', 'Emergency resources')
  if (detectedTypes.border) affectedSystems.push('National borders', 'Security posture', 'EU external action')
  if (detectedTypes.satellite) affectedSystems.push('EU digital autonomy', 'Critical services', 'Military capabilities')

  const escalationNeed = Math.round(30 + seededRandom(seed * 0.7, 0, 40) + (severity === 'Critical' ? 30 : severity === 'Severe' ? 15 : 0))

  return {
    affectedSystems: affectedSystems.slice(0, 5),
    escalationNeed: Math.min(100, escalationNeed),
    primaryDomain: Object.entries(detectedTypes).length > 0 ? Object.entries(detectedTypes).sort((a, b) => b[1] - a[1])[0][0] : 'cyber',
  }
}

// Generate dynamic agent assessments
function generateAgentAssessments(detectedTypes, domainScores, seed) {
  const assessments = {
    civil_humanitarian: generateCivilHumanitarianAssessment(detectedTypes, seed),
    energy_climate: generateEnergyClimateAssessment(detectedTypes, domainScores, seed),
    internal_market: generateInternalMarketAssessment(detectedTypes, seed),
    digital_cyber: generateDigitalCyberAssessment(detectedTypes, domainScores, seed),
    security_home: generateSecurityHomeAssessment(detectedTypes, seed),
    external_defense: generateExternalDefenseAssessment(detectedTypes, seed),
    health_food: generateHealthFoodAssessment(detectedTypes, seed),
  }

  return assessments
}

function generateCivilHumanitarianAssessment(detectedTypes, seed) {
  const templates = [
    `Cross-border support demand is elevated${detectedTypes.water ? ' by infrastructure stress' : ''}. Activation posture requires review.`,
    `Readiness depends on coordination timing and ${detectedTypes.health ? 'medical resource availability' : 'regional mobility'}.`,
    `Pre-notification of Union support assets would reduce mobilisation latency.`,
  ]
  return templates[Math.floor(seededRandom(seed, 0, templates.length))]
}

function generateEnergyClimateAssessment(detectedTypes, scores, seed) {
  const templates = [
    `Energy continuity remains${scores.energy_climate > 75 ? ' critical and' : ''} manageable if key infrastructure is safeguarded${detectedTypes.cyber ? ' from digital threats' : ''}.`,
    `Grid stability and LNG flow protection are interdependent. Diagnostics must run in parallel with continuity maintenance.`,
    `Substitution capacity is limited. Demand coordination and market messaging will shape system stability.`,
  ]
  return templates[Math.floor(seededRandom(seed + 1, 0, templates.length))]
}

function generateInternalMarketAssessment(detectedTypes, seed) {
  const templates = [
    `Market continuity depends on transport throughput and targeted logistics prioritization.`,
    `Industrial resilience requires synchronized movement of goods, energy inputs, and core materials.`,
    `Supply-chain pressure remains manageable if corridor protection and routing flexibility are maintained.`,
  ]
  return templates[Math.floor(seededRandom(seed + 2, 0, templates.length))]
}

function generateDigitalCyberAssessment(detectedTypes, scores, seed) {
  const templates = [
    `Immediate containment is required${detectedTypes.cyber ? ' to arrest lateral propagation and preserve evidence' : ''}.`,
    `Exposure assessment indicates${scores.digital_cyber > 80 ? ' high-confidence adversary persistence' : ' moderate intrusion depth'}. Staged segmentation is preferred.`,
    `Forensic certainty depends on tightly controlled evidence preservation and response discipline.`,
  ]
  return templates[Math.floor(seededRandom(seed + 3, 0, templates.length))]
}

function generateSecurityHomeAssessment(detectedTypes, seed) {
  const templates = [
    `Security tempo and legal safeguards must remain synchronized during operational escalation.`,
    `Law-enforcement posture should balance rapid disruption with evidentiary integrity.`,
    `Judicial defensibility and operational speed require explicit coordination protocols.`,
  ]
  return templates[Math.floor(seededRandom(seed + 4, 0, templates.length))]
}

function generateExternalDefenseAssessment(detectedTypes, seed) {
  const templates = [
    `External signaling and strategic posture require coherent escalation thresholds.`,
    `Intelligence fusion and diplomatic messaging must align before higher-order escalation.`,
    `Defense readiness should be calibrated to preserve deterrence without policy fragmentation.`,
  ]
  return templates[Math.floor(seededRandom(seed + 5, 0, templates.length))]
}

function generateHealthFoodAssessment(detectedTypes, seed) {
  const templates = [
    `Health capacity and food safety assurance require proactive continuity controls.`,
    `Surveillance, supply assurance, and risk communication must operate in one tempo.`,
    `Medical and food-system resilience depends on rapid coordination and transparent triggers.`,
  ]
  return templates[Math.floor(seededRandom(seed + 6, 0, templates.length))]
}

// Generate dynamic coherence alerts
function generateCoherenceAlerts(detectedTypes, seed) {
  const alerts = []

  if (detectedTypes.cyber && detectedTypes.port) {
    alerts.push({
      title: 'Containment vs. logistics tradeoff',
      severity: 'High',
      body: 'System isolation improves cyber defense. Accelerates logistics backlog.',
    })
  }

  if (detectedTypes.cyber && detectedTypes.energy) {
    alerts.push({
      title: 'Energy continuity increases cyber exposure',
      severity: 'High',
      body: 'Maintaining fallback pathways stabilises flows but widens persistence window for adversary access.',
    })
  }

  if (detectedTypes.energy && (detectedTypes.health || detectedTypes.water)) {
    alerts.push({
      title: 'Infrastructure stress amplifies secondary impacts',
      severity: 'High',
      body: 'Energy disruption compounds other sectors. Forces early Union escalation.',
    })
  }

  if (detectedTypes.border || detectedTypes.import) {
    alerts.push({
      title: 'National speed vs. EU coordination',
      severity: 'Medium',
      body: 'Fast unilateral action reduces immediate risk. Can undermine coherent Union positioning.',
    })
  }

  if (detectedTypes.health) {
    alerts.push({
      title: 'Health response may constrain economic measures',
      severity: 'High',
      body: 'Health containment and economic stability can conflict without explicit governance alignment.',
    })
  }

  // Ensure at least 3 alerts for visual consistency
  while (alerts.length < 3) {
    const fallback = [
      {
        title: 'Escalation governance clarity needed',
        severity: 'Medium',
        body: 'Unclear authority risks fragmented action and reversals under pressure.',
      },
      {
        title: 'Institute coordination architecture',
        severity: 'Medium',
        body: 'Technical analysis must integrate with political decision-making explicitly.',
      },
      {
        title: 'Clarify competence boundaries',
        severity: 'Medium',
        body: 'Ambiguous mandates delay response and weaken legal defensibility.',
      },
    ]
    alerts.push(fallback[Math.floor(seededRandom(seed + alerts.length, 0, fallback.length))])
  }

  return alerts.slice(0, 3)
}

// Generate dynamic decision options
function generateDecisionOptions(detectedTypes) {
  const options = []

  // Option A: Containment-first or stabilization-first
  if (detectedTypes.cyber || detectedTypes.health) {
    options.push({
      id: 'contain',
      title: 'Option A: Rapid Containment & Isolation',
      summary: 'Rapid segmentation, evidence preservation, targeted isolation. Accept operational friction for clarity.',
      effect24h: 'Threat reduced. Operational constraints increase.',
      effect72h: 'Forensic certainty and legal clarity improve.',
      risk: 'Secondary impacts may force escalation.',
      legal: 'Member States execute. Commission coordinates.',
      tone: 'from-slate-950 to-blue-900',
      confidence: [
        { label: '0h', value: 58 },
        { label: '12h', value: 72 },
        { label: '24h', value: 78 },
        { label: '48h', value: 82 },
        { label: '72h', value: 85 },
      ],
    })
  } else {
    options.push({
      id: 'contain',
      title: 'Option A: Targeted Stabilisation',
      summary: 'Selective controls on critical infrastructure. Maintain minimum continuity. Preserve escalation flexibility.',
      effect24h: 'Risk reduced in key sectors.',
      effect72h: 'Trajectory stabilises. Emergency pressure eases.',
      risk: 'Incomplete response allows secondary effects.',
      legal: 'EU coordinates cross-border infrastructure.',
      tone: 'from-slate-950 to-blue-900',
      confidence: [
        { label: '0h', value: 62 },
        { label: '12h', value: 70 },
        { label: '24h', value: 76 },
        { label: '48h', value: 80 },
        { label: '72h', value: 83 },
      ],
    })
  }

  // Option B: Continuity or coordination
  options.push({
    id: 'continuity',
    title: 'Option B: Continuity & Coordination First',
    summary: 'Cross-domain collaboration. Safeguard critical services. Manage containment in parallel.',
    effect24h: 'Services available. Some exposure remains.',
    effect72h: 'Operational resilience holds.',
    risk: `Residual${detectedTypes.cyber ? ' cyber' : ''} exposure risks persistence.`,
    legal: 'EU coordinates rapidly. Member States lead.',
    tone: 'from-blue-950 to-sky-900',
    confidence: [
      { label: '0h', value: 64 },
      { label: '12h', value: 68 },
      { label: '24h', value: 72 },
      { label: '48h', value: 76 },
      { label: '72h', value: 78 },
    ],
  })

  // Option C: Balanced phased response
  options.push({
    id: 'balanced',
    title: 'Option C: Phased Coherence Response',
    summary: 'Sequence isolation, continuity, escalation under governance gates. Coherent cross-domain response.',
    effect24h: 'Balanced risk reduction. Clear governance narrative.',
    effect72h: 'Coherent cross-system posture.',
    risk: 'Requires disciplined escalation and coordination.',
    legal: 'Best aligned with Commission mandates.',
    tone: 'from-sky-900 to-blue-800',
    confidence: [
      { label: '0h', value: 66 },
      { label: '12h', value: 73 },
      { label: '24h', value: 81 },
      { label: '48h', value: 88 },
      { label: '72h', value: 92 },
    ],
  })

  return options
}

// Generate consequence cascade
function generateCascade(decisionOption, detectedTypes) {
  const cascades = {
    contain: {
      headline: 'Isolate → Stabilise → Recover',
      chain: ['System Segmentation', 'Operational Friction', 'Continuity Buffer Shrinks', 'Emergency Preparedness Hardens', 'Recovery Pathway Defined'],
      timeline: ['0-6h isolate systems', '6-24h preserve evidence', '24-72h staged reopen'],
    },
    continuity: {
      headline: 'Safeguard → Maintain → Resolve',
      chain: ['Safeguarded Operations', 'Services Maintained', 'Exposure Remains Partial', 'Secondary Concerns Manageable', 'Resolution Extended'],
      timeline: ['0-6h maintain flows', '6-24h harden exposed pathways', '24-72h re-scope perimeter'],
    },
    balanced: {
      headline: 'Isolate → Protect → Escalate → Recover',
      chain: ['Selective Isolation', 'Protected Critical Functions', 'Governance Clarity', 'Incident Confidence Rises', 'Institutional Control Held'],
      timeline: ['0-6h activate phased protocol', '6-24h open protected lanes', '24-72h escalate by threshold'],
    },
  }

  const base = cascades[decisionOption] || cascades.balanced

  return {
    ...base,
    sectors: [
      ['Digital and Cyber', detectedTypes.cyber ? 'Exposure falls progressively while critical functions stay online.' : 'Monitored and stable.'],
      ['Energy and Climate', detectedTypes.energy ? 'Continuity remains credible with lower volatility risk.' : 'Operational integrity maintained.'],
      ['Civil Protection and Humanitarian', detectedTypes.health || detectedTypes.water ? 'Preparedness focused on targeted contingencies.' : 'Readiness posture adequate.'],
    ],
  }
}

// Generate executive summary
function generateExecutiveSummary(detectedTypes, seed) {
  const threat = Object.entries(detectedTypes).length > 0 ? Object.keys(detectedTypes)[0] : 'unknown'
  const isMultiDomain = Object.keys(detectedTypes).length > 1

  const templates = [
    `Multi-domain crisis requiring coordinated response. Phased approach balances threat reduction, continuity, and governance.`,
    `Crisis spans multiple domains. Union coordination essential to avoid fragmentation. Escalation governance critical.`,
    `Success requires synchronized Member State, EU, and private-sector action. Resolve decision authority before escalation.`,
  ]
  return templates[Math.floor(seededRandom(seed * 1.3, 0, templates.length))]
}

// Main scenario analyzer function
export function analyzeScenario(scenario, severity = 'Severe', horizon = '72h', seed = Math.random() * 10000) {
  const { detected: detectedTypes, totalScore } = detectCrisisTypes(scenario)
  const domainScores = calculateDomainScores(detectedTypes, severity, seed)
  const riskProfile = generateRiskProfile(detectedTypes, severity, seed)
  const agentAssessments = generateAgentAssessments(detectedTypes, domainScores, seed)
  const coherenceAlerts = generateCoherenceAlerts(detectedTypes, seed)
  const decisionOptions = generateDecisionOptions(detectedTypes)
  const executiveSummary = generateExecutiveSummary(detectedTypes, seed)

  return {
    detectedTypes,
    totalScore,
    domainScores,
    riskProfile,
    agentAssessments,
    coherenceAlerts,
    decisionOptions,
    executiveSummary,
    horizon,
    cascadeChain: generateCascade('balanced', detectedTypes),
    primaryConcern: riskProfile.primaryDomain,
  }
}

// Utility to update cascade when decision option changes
export function getCascadeForOption(option, detectedTypes) {
  return generateCascade(option, detectedTypes)
}
