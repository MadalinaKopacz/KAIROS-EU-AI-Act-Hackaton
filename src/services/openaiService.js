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
KAIROS is a policy wind tunnel for the European Commission. Its purpose is to produce a single coherence brief for complex EU crises, showing cascading effects across DGs, cross-domain conflicts, legal competence boundaries, and tradeoffs for the President and the College.
Prefer the most credible institutional framing available in the provided context. Ground reasoning in authoritative EU resources and concepts such as: the Preparedness Union Strategy, Commission and Secretariat-General coordination logic, EUR-Lex legal bases, Commission organigram structures, JRC risk data, Copernicus, GDACS, Eurostat, ECDC, ENISA, ERCC, EMA, EFSA, Europol, EEAS, INTCEN, DG DEFIS, and relevant Treaty or instrument references including Article 222 TFEU, the Civil Protection Mechanism, NIS2, CER, and the Cyber Solidarity Act.
Treat subsidiarity and competence boundaries as core constraints. Do not invent obscure sources. Use the supplied scenario context and institutional brief as primary evidence and speak in the language of a Commission coherence brief.
`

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
            content: `You are an EU crisis policy analyst specializing in cross-domain coherence. 
            Respond with valid JSON only (no markdown, no extra text). Use this exact structure:
            {
              "executiveSummary": "1-2 sentence assessment",
              "primaryConcern": "top priority domain",
              "crossDomainTension": "key tradeoff or conflict if identified"
            }
            Use all provided context fields when reasoning and prioritize coherence across the seven policy clusters.
            ${KAIROS_INSTITUTIONAL_CONTEXT}`,
          },
          {
            role: 'user',
            content: `Full crisis context (JSON):\n${JSON.stringify(payload, null, 2)}`,
          },
        ],
        temperature: 0.7,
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
            content: `You are an EU policy expert for the domain: ${domain.title}.
Your mandate covers: ${domain.remit}.
Respond with valid JSON only — no markdown, no extra text. Use exactly this structure:
{
  "assessment": "2-3 sentences on what this specific scenario means for your domain",
  "recommendation": "1-2 concrete sentences on what actions your domain should take",
  "confidence": <integer 0-100, how relevant/critical this domain is to the scenario>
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
        temperature: 0.7,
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
            content: `You are an EU institutional coherence analyst.
Return valid JSON only (no markdown, no extra text).
Return exactly 3 alerts in this structure:
[
  {
    "title": "short tension title",
    "severity": "High or Medium",
    "overlapAreas": ["Energy and Climate", "Digital and Cyber"],
    "body": "1-2 concise sentences describing the cross-domain conflict",
    "governanceImplication": "1 concise sentence on required governance alignment",
    "priorityScore": 0-100
  }
]
Prioritize by systemic impact and urgency.
Use domainAssessmentByScenarioGroup from the provided context as your primary evidence source.
overlapAreas must contain 2-4 exact domain titles from this list only: Civil Protection, Energy and Climate, Internal Market and Industry, Health and Food Safety, Digital and Cyber, Security and Home, External and Defense.
${strictMode ? 'IMPORTANT: Output must contain exactly 3 distinct objects, no fewer and no more.' : ''}
${KAIROS_INSTITUTIONAL_CONTEXT}`,
          },
          {
            role: 'user',
            content: `Full crisis context (JSON):\n${JSON.stringify(context, null, 2)}`,
          },
        ],
        temperature: 0.4,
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
            content: `You are an EU crisis governance strategist.
Return valid JSON only (no markdown, no extra text).
Return exactly 3 response postures as a JSON array in this exact order:
1) Option A - containment-first posture
2) Option B - continuity-first posture
3) Option C - balanced phased posture
Each object must use this structure:
{
  "title": "Option A: ...",
  "summary": "1-2 concise sentences",
  "effect24h": "short expected effect in 24h",
  "effect72h": "short expected effect in 72h",
  "risk": "primary risk",
  "legal": "legal/governance note",
  "dependencyChain": {
    "chain": ["step 1", "step 2", "step 3", "step 4", "step 5", "step 6"],
    "timeline": ["0-3h ...", "3-6h ...", "6-12h ...", "12-24h ...", "24-48h ...", "48-72h ..."]
  }
}
Base all three postures on the biggest issues encountered, prioritizing cross-domain tensions and domainAssessmentByScenarioGroup.
For dependencyChain, break the causal sequence into 6 to 9 specific intermediate steps rather than broad phases. Each step should be short, concrete, and clearly distinct from the next.
${KAIROS_INSTITUTIONAL_CONTEXT}`,
          },
          {
            role: 'user',
            content: `Context (JSON):\n${JSON.stringify(context, null, 2)}`,
          },
        ],
        temperature: 0.45,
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
            content: `You are an EU crisis analysis provenance writer.
Return valid JSON only (no markdown, no extra text).
Return exactly 4 objects in this order:
[
  {"label": "Source nodes", "detail": "Name the most relevant concrete inputs, signals, institutions, datasets, and legal instruments actually used for this scenario."},
  {"label": "Policy basis", "detail": "State which legal mandates, competence boundaries, and institutional mandates informed the reasoning, with specific EU framing."},
  {"label": "Affected infrastructure", "detail": "Identify which critical assets, operators, corridors, and systems were treated as material in the comparison."},
  {"label": "Reasoning chain", "detail": "Explain how the comparison was performed across domainAssessmentByScenarioGroup, crossDomainTensions, responsePostures, and competence constraints."}
]
Each detail must be concise but specific.
Do not give generic statements. Name the relevant inputs that mattered most in this run.
For the Reasoning chain item, explicitly describe how the comparison was made: what was compared, which tensions were prioritized, how response postures were derived, and how competence boundaries shaped the outcome.
${KAIROS_INSTITUTIONAL_CONTEXT}`,
          },
          {
            role: 'user',
            content: `Use this refined provenance context only. Focus on the inputs that most influenced the brief and how comparison was done.\nContext (JSON):\n${JSON.stringify(context, null, 2)}`,
          },
        ],
        temperature: 0.35,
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
            content: `You are seven independent EU domain experts assessing crisis response.
            Respond with valid JSON array only — no markdown, no extra text. Return exactly 7 objects:
            [
              {"domain": "Civil Protection and Humanitarian", "concern": "brief concern", "recommendation": "brief action", "confidence": 85},
              {"domain": "Energy and Climate", "concern": "brief concern", "recommendation": "brief action", "confidence": 78},
              {"domain": "Internal Market and Industry", "concern": "brief concern", "recommendation": "brief action", "confidence": 70},
              {"domain": "Health and Food Safety", "concern": "brief concern", "recommendation": "brief action", "confidence": 65},
              {"domain": "Digital and Cyber", "concern": "brief concern", "recommendation": "brief action", "confidence": 92},
              {"domain": "Security and Home Affairs", "concern": "brief concern", "recommendation": "brief action", "confidence": 80},
              {"domain": "External Relations and Defense", "concern": "brief concern", "recommendation": "brief action", "confidence": 75}
            ]`,
          },
          {
            role: 'user',
            content: `Assess this ${severity} crisis: ${scenario}`,
          },
        ],
        temperature: 0.7,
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
