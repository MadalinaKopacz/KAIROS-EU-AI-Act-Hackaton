/**
 * Enhanced Metric Generators
 * Provides richer scoring and dynamic content for improved KAIROS analysis
 */

// Generate comprehensive priority metrics
export function generateMetrics(detectedTypes, severity, seed) {
  const severityMultiplier = severity === 'Critical' ? 1.2 : severity === 'Severe' ? 1.0 : 0.85

  return {
    civilProtectionPriority: Math.min(
      100,
      Math.round(
        (40 + (detectedTypes.water ? 25 : 0) + (detectedTypes.health ? 35 : 0) + (detectedTypes.transport ? 15 : 0)) *
          severityMultiplier +
          Math.sin(seed) * 8,
      ),
    ),
    energyStabilityRisk: Math.min(
      100,
      Math.round(
        (45 + (detectedTypes.energy ? 30 : 0) + (detectedTypes.cyber ? 15 : 0)) * severityMultiplier +
          Math.sin(seed + 1) * 8,
      ),
    ),
    cyberContainmentNeed: Math.min(
      100,
      Math.round(
        (35 + (detectedTypes.cyber ? 40 : 0) + (detectedTypes.satellite ? 20 : 0)) * severityMultiplier +
          Math.sin(seed + 2) * 8,
      ),
    ),
    logisticsDisruption: Math.min(
      100,
      Math.round(
        (30 + (detectedTypes.port ? 35 : 0) + (detectedTypes.cyber ? 20 : 0) + (detectedTypes.transport ? 15 : 0)) *
          severityMultiplier +
          Math.sin(seed + 3) * 8,
      ),
    ),
    governanceEscalation: Math.min(
      100,
      Math.round(
        (25 + (severity === 'Critical' ? 40 : 20) + (detectedTypes.cyber && detectedTypes.port ? 20 : 0)) *
          severityMultiplier +
          Math.sin(seed + 4) * 8,
      ),
    ),
    crossBorderCoordination: Math.min(
      100,
      Math.round(
        (35 + (detectedTypes.border ? 30 : 0) + (detectedTypes.energy ? 15 : 0)) * severityMultiplier +
          Math.sin(seed + 5) * 8,
      ),
    ),
    publicImpactSeverity: Math.min(
      100,
      Math.round(
        (35 + (detectedTypes.health ? 30 : 0) + (detectedTypes.water ? 25 : 0) + (detectedTypes.wildfire ? 20 : 0)) *
          severityMultiplier +
          Math.sin(seed + 6) * 8,
      ),
    ),
  }
}

// Generate dynamic alerts tailored to specific scenario profile
export function generateDynamicAlerts(detectedTypes, metrics, seed) {
  const alerts = []

  // Cyber-specific tensions
  if (detectedTypes.cyber && detectedTypes.port) {
    alerts.push({
      title: 'Forensic preservation vs. operational continuity',
      severity: metrics.energyStabilityRisk > 75 ? 'High' : 'Medium',
      body: `System isolation for containment will constrain port throughput and accelerate logistics backlog within 24-36 hours.`,
    })
  }

  // Energy tensions
  if (detectedTypes.energy && (detectedTypes.cyber || detectedTypes.wildfire)) {
    alerts.push({
      title: 'Continuity vs. security isolation',
      severity: 'High',
      body: `Maintaining energy flows requires operational control systems, but this expands cyber exposure under current threat indicators.`,
    })
  }

  // Civil protection tensions
  if ((detectedTypes.water || detectedTypes.wildfire) && detectedTypes.health) {
    alerts.push({
      title: 'Evacuation urgency vs. healthcare capacity',
      severity: 'High',
      body: `Mass evacuation will saturate regional medical systems already under strain from ongoing health pressures.`,
    })
  }

  // Border coordination tensions
  if (detectedTypes.border && detectedTypes.cyber) {
    alerts.push({
      title: 'National response speed vs. EU coordination',
      severity: metrics.governanceEscalation > 70 ? 'High' : 'Medium',
      body: 'Rapid national cyber response may conflict with EU-level evidence gathering and attribution protocols.',
    })
  }

  // Default tension if none detected
  if (alerts.length < 2) {
    alerts.push({
      title: 'Cross-domain response coherence',
      severity: 'Medium',
      body: `Multiple agencies require explicit coordination and escalation gates to prevent policy reversals under operational pressure.`,
    })
  }

  return alerts.slice(0, 3)
}

// Generate tailored decision options based on crisis type
export function generateTailoredDecisionOptions(detectedTypes, severity, metrics) {
  const options = []

  // Option 1: Containment-focused
  options.push({
    id: 'containment',
    title: detectedTypes.cyber ? 'Isolate & Preserve Evidence' : 'Rapid Risk Containment',
    summary: detectedTypes.cyber
      ? 'Prioritize incident containment and forensic preservation. Accept operational disruption for strategic clarity.'
      : 'Focus on immediate risk reduction. Balance speed with stakeholder alignment.',
    effect24h: detectedTypes.cyber
      ? `Cyber exposure falls sharply; system access protected for forensics.`
      : 'Key risks stabilized; some secondary effects remain unresolved.',
    effect72h: detectedTypes.cyber ? 'Improved attribution certainty; logistics backlog persistent.' : 'Trajectory stabilized over 72h.',
    risk: detectedTypes.cyber ? `LNG disruption risk if port isolation extends >48h.` : 'Incomplete remediation may enable secondary effects.',
    legal: 'Member States lead operational execution; Commission coordinates.',
    tone: 'from-slate-950 to-blue-900',
    confidence: [
      { label: '0h', value: 58 },
      { label: ' 12h', value: 72 },
      { label: '24h', value: 78 },
      { label: '48h', value: 82 },
      { label: '72h', value: 85 },
    ],
  })

  // Option 2: Continuity-focused
  options.push({
    id: 'continuity',
    title: 'Prioritize Critical Services',
    summary: 'Maintain continuity in vital infrastructure. Execute containment in parallel with lower immediate urgency.',
    effect24h: `Services remain available; ${detectedTypes.cyber ? 'cyber exposure partially unresolved' : 'residual risks monitored'}.`,
    effect72h: 'Operational resilience holds; incident resolution deferred.',
    risk: `${detectedTypes.cyber ? 'Persistent adversary access may enable secondary effects.' : 'Incomplete response amplifies downstream pressures.'}`,
    legal: 'EU coordination activates rapidly; Member States retain authority.',
    tone: 'from-blue-950 to-sky-900',
    confidence: [
      { label: '0h', value: 64 },
      { label: '12h', value: 68 },
      { label: '24h', value: 72 },
      { label: '48h', value: 76 },
      { label: '72h', value: 78 },
    ],
  })

  // Option 3: Phased balanced
  options.push({
    id: 'balanced',
    title: 'Phased Coherence Response',
    summary: 'Sequence actions under explicit governance gates. Maximize cross-domain alignment throughout.',
    effect24h: 'Balanced risk reduction with clear governance narrative.',
    effect72h: 'Most coherent cross-system posture; institutional control maintained.',
    risk: 'Requires disciplined inter-agency coordination and escalation gates.',
    legal: 'Best aligned with Commission coordination mandates and subsidiarity.',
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

// Generate legal/competence flags based on scenario
export function generateCompetenceFlags(detectedTypes, severity) {
  const flags = []

  if (detectedTypes.cyber) {
    flags.push('NIS2 Directive applies')
    flags.push('EU CIRT coordination')
  }

  if (detectedTypes.port || detectedTypes.transport) {
    flags.push('National port authority lead')
  }

  if (detectedTypes.energy) {
    flags.push('CER Directive relevant')
  }

  if (severity === 'Critical' && (detectedTypes.border || (detectedTypes.cyber && detectedTypes.port))) {
    flags.push('Article 222 TFEU may apply')
    flags.push('Politically sensitive')
  }

  if (detectedTypes.health || detectedTypes.water || detectedTypes.wildfire) {
    flags.push('Civil Protection Mechanism')
  }

  return flags.slice(0, 4)
}
