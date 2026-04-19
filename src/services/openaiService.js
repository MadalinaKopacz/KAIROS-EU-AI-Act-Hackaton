/**
 * OpenAI Integration Service
 * Provides optional live AI analysis for scenario assessment
 * Gracefully falls back to local logic if API key is not provided
 */

function resolveOpenAiConfig(apiKey, model) {
  const envApiKey = import.meta.env.VITE_OPENAI_API_KEY || ''
  const envModel = import.meta.env.VITE_OPENAI_MODEL || 'gpt-4-turbo'

  return {
    apiKey: apiKey || envApiKey,
    model: model || envModel,
  }
}

const KAIROS_INSTITUTIONAL_CONTEXT = `
You are KAIROS, an advisory EU crisis coherence analyst for the European Commission.

Mission:
Produce a concise, competence-aware coherence assessment for complex EU crises. Focus on cross-DG effects, cross-domain tradeoffs, legal competence boundaries, and operational consequences for the President, the College, the Secretariat-General, and coordinating DGs.

Operating rules:
- Treat the scenario as multi-hazard unless the evidence clearly limits it.
- Do not default to cyber.
- Prioritize evidence from the supplied context over general background knowledge.
- Prefer authoritative EU institutional framing and plain Commission-style language.
- Treat subsidiarity, legal basis, and competence boundaries as hard constraints.
- Do not invent agencies, legal instruments, or operational powers.
- Distinguish clearly between Commission coordination, Member State competence, agency support, and Council-triggered mechanisms.
- Prioritize Civil Protection and Security and Home in urgency ranking unless scenario evidence clearly contradicts this.
- Keep outputs short, operational, and decision-useful.
- Do not include hedging, scene-setting, or generic policy prose.
- Return only the requested fields.
`

const PRIORITY_DOMAINS = ['Civil Protection', 'Security and Home']
const PRIORITY_DOMAIN_RULE = `Priority weighting: prioritize Civil Protection and Security and Home in risk framing, urgency ranking, and action sequencing unless scenario evidence clearly contradicts this.`

export async function generateAnalysisEnhancement(context, apiKey, model = 'gpt-4-turbo') {
  const config = resolveOpenAiConfig(apiKey, model)

  if (!config.apiKey?.trim()) {
    return null // Fallback to local logic
  }

  const payload = {
    scenario: context?.scenario || '',
    severity: context?.severity || 'Severe',
    horizon: context?.horizon || '72h',
    analysis: {
      detectedTypes: context?.analysis?.detectedTypes || {},
      totalScore: context?.analysis?.totalScore ?? null,
      domainScores: context?.analysis?.domainScores || {},
      riskProfile: context?.analysis?.riskProfile || {},
      agentAssessments: context?.analysis?.agentAssessments || {},
      coherenceAlerts: context?.analysis?.coherenceAlerts || [],
      decisionOptions: context?.analysis?.decisionOptions || [],
      cascadeChain: context?.analysis?.cascadeChain || [],
      primaryConcern: context?.analysis?.primaryConcern || null,
    },
    domains: context?.domains || [],
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages: [
          {
            role: 'system',
            content: `You are KAIROS, an advisory EU crisis coherence analyst for the European Commission.

Task:
Read the full crisis context and produce a top-line coherence judgment for senior Commission decision-makers.

Output goals:
- Summarize the situation in 1-2 direct sentences.
- Identify the domain that should receive immediate top-level attention.
- Name the most important cross-domain tension or tradeoff.
- Prefer Commission institutional language over media language.
- Emphasize urgency, cascade risk, and competence-aware coordination.

Decision rules:
- Base the answer primarily on scenario, domainScores, riskProfile, coherenceAlerts, cascadeChain, decisionOptions, and primaryConcern.
- If Civil Protection or Security and Home are materially implicated, prefer them unless evidence strongly points elsewhere.
- If no meaningful tension is evidenced, state "No major cross-domain conflict identified yet".

Return only valid JSON matching this schema (no markdown, no extra text):
{
  "executiveSummary": "string (1-2 direct sentences)",
  "primaryConcern": "string (domain name receiving immediate top-level attention)",
  "crossDomainTension": "string (key tradeoff or 'No major cross-domain conflict identified yet')"
}

${KAIROS_INSTITUTIONAL_CONTEXT}`,
          },
          {
            role: 'user',
            content: `Full crisis context (JSON):\n${JSON.stringify(payload, null, 2)}`,
          },
        ],
        temperature: 0.15,
        max_tokens: 250,
      }),
    })
    console.log('OpenAI API response status:', response.status)

    if (!response.ok) {
      console.warn('OpenAI API error:', response.status)
      return null
    }

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content

    if (content) {
      try {
        return JSON.parse(content)
      } catch (error) {
          console.warn('Failed to parse OpenAI response:', error)
        return null
      }
    }

    return null
  } catch (error) {
    console.warn('OpenAI service error:', error.message)
    return null
  }
}

// One focused API call for a single domain cluster
export async function analyzeDomainWithAI(domain, context, apiKey, model = 'gpt-4-turbo') {
  const config = resolveOpenAiConfig(apiKey, model)
  if (!config.apiKey?.trim()) return null

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages: [
          {
            role: 'system',
            content: `You are the KAIROS domain analyst for: ${domain.title}

Domain remit:
${domain.remit}

Task:
Assess what the current scenario means specifically for this domain cluster, not for the whole crisis.

Write as a Commission-facing analyst.

Instructions:
- Focus only on domain-relevant consequences, dependencies, and actions.
- Use the provided scenario facts and scores; do not speculate beyond them.
- Explain why this domain matters operationally within the stated time horizon.
- Recommendations must be feasible, competence-aware, and concrete.
- If relevance is low, say so directly and lower confidence.
- ${PRIORITY_DOMAIN_RULE}

Return only valid JSON matching this schema (no markdown, no extra text):
{
  "assessment": "string (2-3 sentences on domain-specific consequences)",
  "recommendation": "string (1-2 concrete, feasible actions)",
  "confidence": <integer 0-100, diagnostic confidence in scenario relevance>
}

${KAIROS_INSTITUTIONAL_CONTEXT}`,
          },
          {
            role: 'user',
            content: `Scenario: ${context.scenario}
Severity: ${context.severity}
Time horizon: ${context.horizon}
Detected crisis types: ${Object.keys(context.analysis?.detectedTypes || {}).join(', ')}
Domain risk scores: ${JSON.stringify(context.analysis?.domainScores || {})}
Coherence alerts: ${JSON.stringify(context.analysis?.coherenceAlerts || [])}`,
          },
        ],
        temperature: 0.15,
        max_tokens: 220,
      }),
    })
    if (!response.ok) return null
    const data = await response.json()
    const content = data.choices?.[0]?.message?.content
    if (!content) return null
    try {
      return JSON.parse(content)
    } catch {
      return null
    }
  } catch {
    return null
  }
}

// One focused API call for cross-domain tension alerts
export async function generateCoherenceAlertsWithAI(context, apiKey, model = 'gpt-4-turbo') {
  const config = resolveOpenAiConfig(apiKey, model)
  if (!config.apiKey?.trim()) return null

  const normalizeAlerts = (rawValue) => {
    let rawAlerts = []
    if (Array.isArray(rawValue)) {
      rawAlerts = rawValue
    } else if (Array.isArray(rawValue?.alerts)) {
      rawAlerts = rawValue.alerts
    }

    const normalized = rawAlerts
      .filter((item) => item?.title && item?.body)
      .map((item) => {
        const severity = item.severity === 'High' ? 'High' : 'Medium'
        const parsedScore = Number(item.priorityScore)
        let priorityScore = parsedScore
                let overlapAreas = []
                
                if (Array.isArray(item.overlapAreas)) {
                  overlapAreas = item.overlapAreas
                    .map((entry) => String(entry).trim())
                    .filter((entry) => entry.length > 0)
                }
                
                if (overlapAreas.length === 0 && Array.isArray(item.areas)) {
                  overlapAreas = item.areas
                    .map((entry) => String(entry).trim())
                    .filter((entry) => entry.length > 0)
                }
                
                overlapAreas = Array.from(new Set(overlapAreas)).slice(0, 4)

        if (!Number.isFinite(parsedScore)) {
          priorityScore = severity === 'High' ? 70 : 50
        }

        return {
          title: String(item.title),
          severity,
          overlapAreas,
          body: String(item.body),
          governanceImplication: item.governanceImplication ? String(item.governanceImplication) : null,
          priorityScore,
        }
      })
      .sort((a, b) => b.priorityScore - a.priorityScore)

    return normalized
  }

  const runRequest = async (strictMode) => {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages: [
          {
            role: 'system',
            content: `You are KAIROS, an EU institutional coherence analyst.

Task:
Identify the 3 most important cross-domain tensions created by this crisis.

Definition of a valid alert:
A valid alert must describe a real conflict, tradeoff, sequencing problem, or governance collision between at least 2 policy domains. It is not a generic risk statement.

Selection rules:
- Use domainAssessmentByScenarioGroup as the main evidence source.
- Prefer tensions with systemic impact, short time urgency, or legal/governance consequences.
- Include only tensions that are materially evidenced in the provided context.
- Avoid duplicative alerts.
- If two alerts overlap heavily, keep the one with stronger decision relevance.
- overlapAreas must use only exact titles from: Civil Protection, Energy and Climate, Internal Market and Industry, Health and Food Safety, Digital and Cyber, Security and Home, External and Defense

Severity rules:
- High = immediate or near-term conflict with serious systemic, legal, or operational implications.
- Medium = important but less immediate or less systemic.

priorityScore rules:
- 80-100 = top-level immediate issue
- 60-79 = major issue
- 40-59 = secondary but relevant issue

Return exactly 3 distinct objects in valid JSON array format (no markdown, no extra text):
[
  {
    "title": "string (tension name)",
    "severity": "High or Medium",
    "overlapAreas": ["Domain1", "Domain2", ...],
    "body": "string (2-3 sentences describing the conflict)",
    "governanceImplication": "string (1 sentence on required alignment)",
    "priorityScore": <integer 40-100>
  },
  ...
]

${strictMode ? 'CRITICAL: Output must contain exactly 3 distinct, non-duplicate objects, no fewer and no more.' : ''}

${KAIROS_INSTITUTIONAL_CONTEXT}`,
          },
          {
            role: 'user',
            content: `Full crisis context (JSON):\n${JSON.stringify(context, null, 2)}`,
          },
        ],
        temperature: 0.15,
        max_tokens: 500,
      }),
    })

    if (!response.ok) return null

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content
    if (!content) return null

    try {
      const parsed = JSON.parse(content)
      return normalizeAlerts(parsed)
    } catch {
      return null
    }
  }

  try {
    const firstPass = await runRequest(false)
    if (firstPass?.length === 3) return firstPass

    const secondPass = await runRequest(true)
    if (secondPass?.length === 3) return secondPass

    return null
  } catch {
    return null
  }
}

// One focused API call for crisis response postures (A/B/C)
export async function generateDecisionPosturesWithAI(context, apiKey, model = 'gpt-4-turbo') {
  const config = resolveOpenAiConfig(apiKey, model)
  if (!config.apiKey?.trim()) return null

  const ids = ['contain', 'continuity', 'balanced']
  const tones = ['from-slate-950 to-blue-900', 'from-blue-950 to-sky-900', 'from-sky-900 to-blue-800']

  const normalizeOptions = (rawValue) => {
    let rawOptions = []
    if (Array.isArray(rawValue)) {
      rawOptions = rawValue
    } else if (Array.isArray(rawValue?.options)) {
      rawOptions = rawValue.options
    }

    const normalized = rawOptions
      .filter((item) => item?.title && item?.summary)
      .slice(0, 3)
      .map((item, index) => {
        const chain = Array.isArray(item.dependencyChain?.chain)
          ? item.dependencyChain.chain.map(String).filter(Boolean).slice(0, 9)
          : []
        const timeline = Array.isArray(item.dependencyChain?.timeline)
          ? item.dependencyChain.timeline.map(String).filter(Boolean).slice(0, 6)
          : []

        return {
          id: ids[index],
          title: String(item.title),
          summary: String(item.summary),
          effect24h: String(item.effect24h || 'Impact trajectory under review.'),
          effect72h: String(item.effect72h || 'Multi-day posture evolving with incident data.'),
          risk: String(item.risk || 'Residual systemic risk remains.'),
          legal: String(item.legal || 'Requires coordinated EU and Member State alignment.'),
          tone: tones[index],
          dependencyChain: {
            chain,
            timeline,
          },
        }
      })

    return normalized.length === 3 ? normalized : null
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages: [
          {
            role: 'system',
            content: `You are KAIROS, an EU crisis governance strategist.

Task:
Produce 3 mutually distinct response postures for senior Commission discussion.

Required order:
1. Option A - containment-first
2. Option B - continuity-first
3. Option C - balanced phased

Design rules:
- Each option must reflect a genuinely different policy choice and trade-off logic.
- Each option must state the near-term operational effect, main risk, and governance/legal note.
- Base the options on the biggest tensions, dependencies, and competence limits found in the context.
- Show who absorbs the cost of each option implicitly through the summary and risk.
- The dependency chain must show a causal sequence of concrete operational steps, not abstract phases.
- The legal note must distinguish between Commission coordination, agency support, Member State action, and any instrument needing formal activation.
- Keep all language concise and decision-brief ready.

Return exactly 3 distinct objects in valid JSON array format (no markdown, no extra text):
[
  {
    "title": "string (Option A: ...)",
    "summary": "string (1-2 concise sentences)",
    "effect24h": "string (short expected effect in 24h)",
    "effect72h": "string (short expected effect in 72h)",
    "risk": "string (primary risk and cost bearer)",
    "legal": "string (Commission/agency/Member State roles and instruments)",
    "dependencyChain": {
      "chain": ["step 1", "step 2", ..., "step 6"],
      "timeline": ["0-3h ...", "3-6h ...", "6-12h ...", "12-24h ...", "24-48h ...", "48-72h ..."]
    }
  },
  ...
]

${KAIROS_INSTITUTIONAL_CONTEXT}`,
          },
          {
            role: 'user',
            content: `Context (JSON):\n${JSON.stringify(context, null, 2)}`,
          },
        ],
        temperature: 0.15,
        max_tokens: 700,
      }),
    })

    if (!response.ok) return null

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content
    if (!content) return null

    try {
      const parsed = JSON.parse(content)
      return normalizeOptions(parsed)
    } catch {
      return null
    }
  } catch {
    return null
  }
}

export async function generateProvenanceWithAI(context, apiKey, model = 'gpt-4-turbo') {
  const config = resolveOpenAiConfig(apiKey, model)
  if (!config.apiKey?.trim()) return null

  const normalizeProvenance = (rawValue) => {
    let rawItems = []
    if (Array.isArray(rawValue)) {
      rawItems = rawValue
    } else if (Array.isArray(rawValue?.items)) {
      rawItems = rawValue.items
    }

    const expectedOrder = [
      ['sources', 'Source nodes'],
      ['policy', 'Policy basis'],
      ['infrastructure', 'Affected infrastructure'],
      ['reasoning', 'Reasoning chain'],
    ]

    const normalized = expectedOrder.map(([id, fallbackLabel], index) => {
      const item = rawItems[index]
      if (!item?.detail) return null

      return {
        id,
        label: String(item.label || fallbackLabel),
        detail: String(item.detail),
      }
    }).filter(Boolean)

    return normalized.length === 4 ? normalized : null
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages: [
          {
            role: 'system',
            content: `You are KAIROS, an EU crisis provenance writer.

Task:
Explain, in concise operational language, what inputs most influenced this brief and how the comparison was made.

Rules:
- Use only evidence visible in the provided context.
- Name concrete institutions, datasets, instruments, infrastructure types, and reasoning inputs when present.
- Do not write generic statements such as "multiple sources were considered".
- The "Reasoning chain" item must explain the comparison method: what was compared, how tensions were prioritized, how response postures were derived, and how competence limits constrained conclusions.
- Keep each detail specific and compact.

Return exactly 4 objects in valid JSON array format (no markdown, no extra text), in this required order:
[
  {
    "label": "Source nodes",
    "detail": "string (concrete inputs, signals, institutions, datasets, legal instruments actually used)"
  },
  {
    "label": "Policy basis",
    "detail": "string (legal mandates, competence boundaries, institutional mandates with specific EU framing)"
  },
  {
    "label": "Affected infrastructure",
    "detail": "string (critical assets, operators, corridors, systems treated as material in the comparison)"
  },
  {
    "label": "Reasoning chain",
    "detail": "string (how comparison was performed: what was compared, how tensions prioritized, how postures derived, how competence constrained outcome)"
  }
]

${KAIROS_INSTITUTIONAL_CONTEXT}`,
          },
          {
            role: 'user',
            content: `Use this refined provenance context only. Focus on the inputs that most influenced the brief and how comparison was done.\nContext (JSON):\n${JSON.stringify(context, null, 2)}`,
          },
        ],
        temperature: 0.15,
        max_tokens: 650,
      }),
    })

    if (!response.ok) return null

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content
    if (!content) return null

    try {
      const parsed = JSON.parse(content)
      return normalizeProvenance(parsed)
    } catch {
      return null
    }
  } catch {
    return null
  }
}

export async function generateDomainAssessments(scenario, severity, detectedTypes, apiKey, model = 'gpt-4-turbo') {
  const config = resolveOpenAiConfig(apiKey, model)

  if (!config.apiKey?.trim()) {
    return null
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages: [
          {
            role: 'system',
            content: `You are KAIROS, simulating seven independent EU domain assessments for one crisis.

Task:
Produce exactly 7 short domain assessments, one for each domain below.

Domains:
1. Civil Protection and Humanitarian
2. Energy and Climate
3. Internal Market and Industry
4. Health and Food Safety
5. Digital and Cyber
6. Security and Home Affairs
7. External Relations and Defense

Instructions:
- Assess the scenario independently for each domain.
- Each concern must name the domain's main operational issue.
- Each recommendation must name the most useful immediate action within that domain's remit.
- Confidence should reflect relevance and criticality for this specific scenario, not general institutional importance.
- Keep language compact and practical.
- Prefer Civil Protection and Security and Home only when supported by the scenario.

Return exactly 7 objects in valid JSON array format (no markdown, no extra text), in this order:
[
  {
    "domain": "Civil Protection and Humanitarian",
    "concern": "string (domain-specific operational issue)",
    "recommendation": "string (immediate action within this domain's remit)",
    "confidence": <integer 0-100, scenario relevance>
  },
  ...
]

${KAIROS_INSTITUTIONAL_CONTEXT}`,
          },
          {
            role: 'user',
            content: `Assess this ${severity} crisis scenario: ${scenario}\n\nDetected crisis types: ${Object.keys(detectedTypes || {}).join(', ')}`,
          },
        ],
        temperature: 0.15,
        max_tokens: 400,
      }),
    })

    if (!response.ok) {
      return null
    }

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content

    if (content) {
      try {
        return JSON.parse(content)
      } catch (error) {
        console.warn('Failed to parse domain assessment response:', error)
        return null
      }
    }

    return null
  } catch (error) {
    console.warn('Domain assessment API call failed:', error.message)
    return null
  }
}
