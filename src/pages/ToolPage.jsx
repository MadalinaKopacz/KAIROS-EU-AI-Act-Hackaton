import { useMemo, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Landmark,
  ArrowRight,
  Play,
  User,
  Activity,
  CircleAlert,
  GitBranch,
  Waypoints,
  Shield,
  ScanSearch,
  ChevronRight,
} from 'lucide-react'
import { analyzeScenario, getCascadeForOption } from '../utils/scenarioAnalyzer'
import { generateAnalysisEnhancement, analyzeDomainWithAI, generateCoherenceAlertsWithAI, generateDecisionPosturesWithAI, generateProvenanceWithAI } from '../services/openaiService'
import {
  MotionDiv,
  severityLevels,
  timeHorizons,
  provenanceItems,
  SectionLabel,
  domainBlueprints,
} from '../components/shared'

const FIXED_SCENARIO_INPUT = {
  scenario: 'Hybrid attack: subsea cables severed in North Sea. Ransomware hits Rotterdam port. LNG flows delayed. Energy, logistics, civil protection under pressure.',
  severity: 'Critical',
  horizon: '72h',
  seed: 42424,
}

export function ToolPage() {
  const navigate = useNavigate()

  const [scenario, setScenario] = useState(FIXED_SCENARIO_INPUT.scenario)
  const [severity, setSeverity] = useState(FIXED_SCENARIO_INPUT.severity)
  const [horizon, setHorizon] = useState(FIXED_SCENARIO_INPUT.horizon)

  const [analysis, setAnalysis] = useState(null)
  const [hasRun, setHasRun] = useState(false)
  const [isRunning, setIsRunning] = useState(false)
  const [runVersion, setRunVersion] = useState(0)
  const [selectedOption, setSelectedOption] = useState('balanced')
  const [provenanceTab, setProvenanceTab] = useState('reasoning')
  const [expandedAgentDetails, setExpandedAgentDetails] = useState({})
  const [agents, setAgents] = useState([])
  const [aiDomainData, setAiDomainData] = useState({})
  const [sectionLoading, setSectionLoading] = useState({
    coherence: false,
    decision: false,
    provenance: false,
  })

  const runScenario = useCallback(() => {
    setHasRun(true)
    setIsRunning(true)
    setSectionLoading({
      coherence: true,
      decision: true,
      provenance: true,
    })
    setAgents(domainBlueprints.map((item) => ({ ...item, status: 'processing' })))

    const result = analyzeScenario(
      FIXED_SCENARIO_INPUT.scenario,
      FIXED_SCENARIO_INPUT.severity,
      FIXED_SCENARIO_INPUT.horizon,
      FIXED_SCENARIO_INPUT.seed,
    )
    setAnalysis(result)
    setSelectedOption('balanced')
    setProvenanceTab('reasoning')
    setExpandedAgentDetails({})
    setAiDomainData({})

    const simulationContext = {
      scenario: FIXED_SCENARIO_INPUT.scenario,
      severity: FIXED_SCENARIO_INPUT.severity,
      horizon: FIXED_SCENARIO_INPUT.horizon,
      analysis: {
        detectedTypes: result?.detectedTypes ?? {},
        totalScore: result?.totalScore,
        domainScores: result?.domainScores ?? {},
        riskProfile: result?.riskProfile ?? {},
        agentAssessments: result?.agentAssessments ?? {},
        coherenceAlerts: result?.coherenceAlerts ?? [],
        decisionOptions: result?.decisionOptions ?? [],
        cascadeChain: result?.cascadeChain ?? [],
        primaryConcern: result?.primaryConcern,
      },
      domains: domainBlueprints.map((domain) => ({
        id: domain.id,
        title: domain.title,
        remit: domain.remit,
      })),
    }

    generateAnalysisEnhancement(simulationContext).then((enhancement) => {
      if (enhancement) {
        setAnalysis((prev) => prev ? { ...prev, aiEnhancement: enhancement } : prev)
      }
    })

    const domainAssessmentPromises = domainBlueprints.map(async (domain) => {
      const aiResult = await analyzeDomainWithAI(domain, simulationContext)

      if (!aiResult) return null

      setAiDomainData((prev) => ({ ...prev, [domain.id]: aiResult }))

      return {
        domainId: domain.id,
        domainTitle: domain.title,
        assessment: aiResult.assessment,
        recommendation: aiResult.recommendation,
        confidence: aiResult.confidence,
      }
    })

    Promise.allSettled(domainAssessmentPromises).then((settled) => {
      const domainAssessmentByScenarioGroup = settled
        .filter((item) => item.status === 'fulfilled' && item.value)
        .map((item) => item.value)

      setAnalysis((prev) => (prev ? { ...prev, aiDomainAssessments: domainAssessmentByScenarioGroup } : prev))

      const coherenceContext = {
        ...simulationContext,
        domainAssessmentByScenarioGroup,
      }

      generateCoherenceAlertsWithAI(coherenceContext).then((aiAlerts) => {
        const tensions = Array.isArray(aiAlerts) ? aiAlerts : []

        if (aiAlerts?.length) {
          setAnalysis((prev) => (prev ? { ...prev, aiCoherenceAlerts: aiAlerts } : prev))
        }

        setSectionLoading((prev) => ({
          ...prev,
          coherence: false,
        }))

        const biggestIssues = tensions.map((item) => ({
          title: item.title,
          severity: item.severity,
          overlapAreas: item.overlapAreas || [],
          body: item.body,
        }))

        const decisionContext = {
          ...coherenceContext,
          biggestIssues,
          crossDomainTensions: tensions,
        }

        generateDecisionPosturesWithAI(decisionContext).then((aiOptions) => {
          if (aiOptions?.length > 0) {
            setAnalysis((prev) => (prev ? { ...prev, aiDecisionOptions: aiOptions } : prev))
          }

          const provenanceContext = {
            scenario: simulationContext.scenario,
            severity: simulationContext.severity,
            horizon: simulationContext.horizon,
            institutionalScope: {
              purpose: 'Commission coherence brief for fast crisis decision-making',
              audience: 'President, College of Commissioners, Secretariat-General, Security College',
              constraints: ['subsidiarity', 'competence boundaries', 'cross-DG coherence'],
            },
            analysis: {
              detectedTypes: simulationContext.analysis.detectedTypes,
              totalScore: simulationContext.analysis.totalScore,
              primaryConcern: simulationContext.analysis.primaryConcern,
              domainScores: simulationContext.analysis.domainScores,
              riskProfile: simulationContext.analysis.riskProfile,
            },
            domains: simulationContext.domains,
            domainAssessmentByScenarioGroup,
            crossDomainTensions: tensions,
            biggestIssues,
            responsePostures: aiOptions || [],
          }

          generateProvenanceWithAI(provenanceContext).then((aiProvenance) => {
            if (aiProvenance?.length === 4) {
              setAnalysis((prev) => (prev ? { ...prev, aiProvenanceItems: aiProvenance } : prev))
            }

            setSectionLoading((prev) => ({
              ...prev,
              provenance: false,
            }))
          })

          setSectionLoading((prev) => ({
            ...prev,
            decision: false,
          }))
        })
      })
    })

    domainBlueprints.forEach((item, index) => {
      globalThis.setTimeout(() => {
        setAgents((current) =>
          current.map((agent) => (agent.id === item.id ? { ...agent, status: 'complete' } : agent)),
        )
      }, 850 + index * 700)
    })

    globalThis.setTimeout(() => {
      setIsRunning(false)
    }, 3300)

    setRunVersion((value) => value + 1)
  }, [])

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const activeProvenance = provenanceItems.find((item) => item.id === provenanceTab)
  const provenanceEntries = useMemo(() => {
    if (analysis?.aiProvenanceItems?.length === 4) {
      return analysis.aiProvenanceItems
    }

    return []
  }, [analysis])
  const activeAiProvenance = provenanceEntries.find((item) => item.id === provenanceTab)
  const decisionOptions = useMemo(() => {
    if (analysis?.aiDecisionOptions?.length > 0) {
      return analysis.aiDecisionOptions
    }

    return analysis?.decisionOptions || []
  }, [analysis])
  const currentCascade = useMemo(() => {
    const selectedDecision = decisionOptions.find((option) => option.id === selectedOption)
    const cascade = selectedDecision?.dependencyChain

    if (!cascade) {
      if (!analysis) return null
      return getCascadeForOption(selectedOption, analysis.detectedTypes)
    }
    if (!Array.isArray(cascade.chain) || cascade.chain.length === 0) {
      if (!analysis) return null
      return getCascadeForOption(selectedOption, analysis.detectedTypes)
    }
    if (!Array.isArray(cascade.timeline) || cascade.timeline.length === 0) {
      if (!analysis) return null
      return getCascadeForOption(selectedOption, analysis.detectedTypes)
    }

    return cascade
  }, [analysis, decisionOptions, selectedOption])
  const coherenceAlerts = useMemo(() => {
    const aiAlerts = analysis?.aiCoherenceAlerts || []
    return aiAlerts.slice(0, 3)
  }, [analysis])

  const renderSectionPlaceholder = (message) => (
    <div className="rounded-[2rem] border border-slate-200/90 bg-white/82 p-7 text-center text-sm font-medium text-slate-500 shadow-[0_28px_90px_-44px_rgba(30,64,175,0.12)] ring-1 ring-slate-100/70 backdrop-blur-xl">
      {message}
    </div>
  )

  const renderSectionLoading = (variant = 'default') => {
    const shellClassName = 'rounded-[2rem] border border-slate-200/90 bg-white/82 p-7 shadow-[0_28px_90px_-44px_rgba(30,64,175,0.12)] ring-1 ring-slate-100/70 backdrop-blur-xl'
    const shimmerClassName = 'animate-pulse rounded-full bg-gradient-to-r from-slate-100 via-slate-200 to-slate-100'

    if (variant === 'decision') {
      return (
        <div className="grid gap-5 xl:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => (
            <MotionDiv
              key={`decision-loading-${index}`}
              animate={{ opacity: [0.5, 1, 0.5], y: [0, -2, 0] }}
              transition={{ duration: 1.4, repeat: Infinity, delay: index * 0.12 }}
              className={shellClassName}
            >
              <div className="rounded-[1.5rem] bg-slate-50 p-5">
                <div className={`h-3 w-20 ${shimmerClassName}`} />
                <div className={`mt-5 h-8 w-3/4 ${shimmerClassName}`} />
                <div className={`mt-4 h-3 w-full ${shimmerClassName}`} />
                <div className={`mt-3 h-3 w-11/12 ${shimmerClassName}`} />
              </div>
              <div className="mt-5 space-y-3">
                <div className={`h-3 w-5/6 ${shimmerClassName}`} />
                <div className={`h-3 w-4/5 ${shimmerClassName}`} />
                <div className={`h-3 w-[88%] ${shimmerClassName}`} />
                <div className={`h-3 w-3/4 ${shimmerClassName}`} />
              </div>
              <div className={`mt-6 h-10 w-32 ${shimmerClassName}`} />
            </MotionDiv>
          ))}
        </div>
      )
    }

    if (variant === 'coherence') {
      return (
        <div className="grid gap-5 xl:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => (
            <MotionDiv
              key={`coherence-loading-${index}`}
              animate={{ opacity: [0.45, 1, 0.45] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: index * 0.1 }}
              className={shellClassName}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="h-11 w-11 animate-pulse rounded-2xl bg-rose-100" />
                <div className={`h-7 w-16 ${shimmerClassName}`} />
              </div>
              <div className={`mt-5 h-7 w-2/3 ${shimmerClassName}`} />
              <div className="mt-4 flex gap-2">
                <div className={`h-7 w-24 ${shimmerClassName}`} />
                <div className={`h-7 w-28 ${shimmerClassName}`} />
              </div>
              <div className={`mt-5 h-3 w-full ${shimmerClassName}`} />
              <div className={`mt-3 h-3 w-10/12 ${shimmerClassName}`} />
              <div className="mt-5 rounded-[1.5rem] border border-white bg-white/90 p-4">
                <div className={`h-3 w-1/3 ${shimmerClassName}`} />
                <div className={`mt-3 h-3 w-full ${shimmerClassName}`} />
              </div>
            </MotionDiv>
          ))}
        </div>
      )
    }

    if (variant === 'cascade') {
      return (
        <MotionDiv
          animate={{ opacity: [0.55, 1, 0.55] }}
          transition={{ duration: 1.4, repeat: Infinity }}
          className={shellClassName}
        >
          <div className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
            <div>
              <div className="rounded-[1.8rem] border border-slate-200/90 bg-slate-50/75 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
                <div className={`h-3 w-24 ${shimmerClassName}`} />
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  {Array.from({ length: 5 }, (_, index) => (
                    <div key={`cascade-step-${index}`} className="flex items-center gap-3">
                      <div className={`h-12 w-28 rounded-[1.4rem] ${shimmerClassName}`} />
                      {index < 4 ? <ArrowRight className="h-4 w-4 text-slate-200" /> : null}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="rounded-[1.8rem] border border-slate-200/90 bg-slate-50/75 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
              <div className={`h-3 w-20 ${shimmerClassName}`} />
              <div className="mt-4 space-y-3">
                {Array.from({ length: 4 }, (_, index) => (
                  <div key={`cascade-timeline-${index}`} className={`h-10 w-full ${shimmerClassName}`} />
                ))}
              </div>
            </div>
          </div>
        </MotionDiv>
      )
    }

    if (variant === 'provenance') {
      return (
        <MotionDiv
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className={shellClassName}
        >
          <div className="grid gap-3">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={`provenance-loading-${index}`} className="rounded-[1.5rem] border border-slate-200 bg-white px-4 py-4">
                <div className="flex items-center justify-between gap-4">
                  <div className={`h-4 w-40 ${shimmerClassName}`} />
                  <div className={`h-3 w-24 ${shimmerClassName}`} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-[1.9rem] border border-slate-200/90 bg-slate-50/80 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
            <div className={`h-3 w-28 ${shimmerClassName}`} />
            <div className={`mt-4 h-3 w-full ${shimmerClassName}`} />
            <div className={`mt-3 h-3 w-11/12 ${shimmerClassName}`} />
            <div className={`mt-3 h-3 w-3/4 ${shimmerClassName}`} />
          </div>
        </MotionDiv>
      )
    }

    return (
      <MotionDiv
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.4, repeat: Infinity }}
        className={shellClassName}
      >
        <div className={`h-4 w-28 ${shimmerClassName}`} />
        <div className={`mt-5 h-3 w-full ${shimmerClassName}`} />
        <div className={`mt-3 h-3 w-10/12 ${shimmerClassName}`} />
        <div className={`mt-3 h-3 w-3/4 ${shimmerClassName}`} />
      </MotionDiv>
    )
  }

  const dynamicAgents = useMemo(() => {
    const enriched = agents.map((agent) => {
      if (!analysis) return agent

      const ai = aiDomainData[agent.id]
      const assessment = ai?.assessment || analysis.agentAssessments[agent.id] || agent.assessment
      const confidence = ai ? ai.confidence : Math.round(analysis.domainScores[agent.id] || agent.confidence)
      const signal = ai?.recommendation || agent.signal

      return {
        ...agent,
        assessment,
        confidence,
        signal,
        aiLoaded: Boolean(ai),
      }
    })

    return [...enriched].sort((a, b) => (b.confidence || 0) - (a.confidence || 0))
  }, [agents, analysis, aiDomainData])

  const toggleAgentDetails = (agentId) => {
    setExpandedAgentDetails((current) => ({
      ...current,
      [agentId]: !current[agentId],
    }))
  }

  const leadingAgents = dynamicAgents.slice(0, 6)
  const trailingAgent = dynamicAgents[6]

  return (
    <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(58,123,213,0.12),transparent_28%),radial-gradient(circle_at_85%_8%,_rgba(14,116,144,0.10),transparent_22%),linear-gradient(180deg,_#f8fbff_0%,_#eef4fb_48%,_#f7fafc_100%)] text-slate-900">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[32rem] bg-[linear-gradient(120deg,rgba(255,255,255,0.85),rgba(255,255,255,0.28))]" />
      <div className="pointer-events-none absolute left-1/2 top-24 h-72 w-72 -translate-x-1/2 rounded-full bg-blue-200/25 blur-3xl" />

      <header className="sticky top-0 z-30 border-b border-white/60 bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-4 lg:px-10">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-4 transition hover:opacity-80"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-white shadow-[0_14px_36px_-18px_rgba(15,23,42,0.75)]">
              <Landmark className="h-5 w-5" />
            </div>
            <div>
              <div className="text-lg font-semibold tracking-[0.18em] text-slate-950">KAIROS</div>
              <div className="text-xs uppercase tracking-[0.24em] text-slate-500">Interactive Tool</div>
            </div>
          </button>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 xl:flex">
            {[
              ['Scenario', 'scenario-lab'],
              ['Analysis', 'analysis'],
              ['Decision', 'decision-options'],
              ['Provenance', 'provenance'],
            ].map(([label, id]) => (
              <button
                key={id}
                type="button"
                onClick={() => scrollToSection(id)}
                className="transition hover:text-slate-950"
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 sm:inline-flex">
              <span className={`h-2 w-2 rounded-full ${isRunning ? 'animate-pulse bg-blue-600' : 'bg-emerald-500'}`} />
              <span>Tool</span>
            </div>
            <div className="hidden h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm sm:flex">
              <User className="h-4 w-4" />
            </div>
            <button
              type="button"
              onClick={runScenario}
              disabled={isRunning}
              className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_14px_36px_-18px_rgba(15,23,42,0.85)] transition hover:-translate-y-0.5 hover:bg-blue-900 disabled:opacity-60"
            >
              <Play className="h-4 w-4" />
              {isRunning ? 'Generating...' : 'Generate response'}
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex max-w-7xl flex-col gap-8 px-6 pb-14 pt-8 lg:px-10 lg:pt-10">
        <section id="scenario-lab" className="space-y-6">
          <div className="rounded-[2rem] border border-white/80 bg-white/80 p-7 shadow-[0_28px_90px_-44px_rgba(30,64,175,0.2)] ring-1 ring-slate-100/70 backdrop-blur-xl sm:p-8 lg:p-9">
            <SectionLabel
              icon={ScanSearch}
              eyebrow="Scenario Lab"
              title="Frame the crisis input"
              body="KAIROS ingests the scenario spine, then generates analysis based on detected crisis types."
            />

            <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm leading-6 text-amber-900">
              Disclaimer: This prototype currently uses mocked static data. In production mode, this section was designed to use AI for dynamic responses.
            </div>

            <div className="mt-8 space-y-7">
              <div className="space-y-3">
                <label htmlFor="scenario-statement" className="text-sm font-semibold text-slate-700">Scenario statement</label>
                <textarea
                  id="scenario-statement"
                  value={scenario}
                  onChange={(event) => setScenario(event.target.value)}
                  className="min-h-44 w-full rounded-[1.8rem] border border-slate-200/90 bg-slate-50/75 px-5 py-5 text-base leading-8 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-100"
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-3">
                  <div className="text-sm font-semibold text-slate-700">Severity</div>
                  <div className="flex flex-wrap gap-2">
                    {severityLevels.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setSeverity(item)}
                        className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                          severity === item
                            ? 'bg-slate-950 text-white shadow-lg shadow-slate-950/10'
                            : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="text-sm font-semibold text-slate-700">Time horizon</div>
                  <div className="flex flex-wrap gap-2">
                    {timeHorizons.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setHorizon(item)}
                        className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                          horizon === item
                            ? 'bg-blue-700 text-white shadow-lg shadow-blue-700/15'
                            : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-[1.8rem] border border-slate-200/90 bg-slate-50/80 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
                <button
                  type="button"
                  onClick={runScenario}
                  disabled={isRunning}
                  className="mx-auto inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white shadow-[0_18px_42px_-20px_rgba(15,23,42,0.75)] transition hover:-translate-y-0.5 hover:bg-blue-900 disabled:opacity-60"
                >
                  <Play className="h-4 w-4" />
                  {isRunning ? 'Generating...' : 'Generate response'}
                </button>
              </div>
            </div>
          </div>
        </section>

        <section id="analysis" className="space-y-6">
          <SectionLabel
            icon={Activity}
            eyebrow="Analysis Pipeline"
            title="Domain assessment by scenario group"
            body="Each policy cluster analyzes the scenario through its lens, generating risk metrics and recommendations."
          />

          <div className="space-y-5">
            <div className="grid items-start gap-5 md:grid-cols-2 xl:grid-cols-3">
              {leadingAgents.map((agent, index) => {
                const Icon = agent.icon
                const isProcessing = agent.status === 'processing'
                const isAiPending = !agent.aiLoaded
                const isExpanded = Boolean(expandedAgentDetails[agent.id])

                return (
                  <MotionDiv
                    key={`${agent.id}-${runVersion}`}
                    initial={{ opacity: 0, y: 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ y: -5 }}
                    transition={{ duration: 0.45, delay: index * 0.08 }}
                    className="relative w-[28rem] max-w-full self-start overflow-hidden rounded-[2rem] border border-white/80 bg-white/84 p-6 shadow-[0_28px_90px_-44px_rgba(30,64,175,0.22)] ring-1 ring-slate-100/70 backdrop-blur-xl"
                  >
                    <div className={`absolute inset-x-0 top-0 h-24 bg-gradient-to-br ${agent.tint}`} />
                    <div className="relative flex items-start justify-between gap-4">
                      <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ${agent.ring}`}>
                        <Icon className="h-5 w-5 text-slate-900" />
                      </div>
                      <div className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${isProcessing ? 'bg-amber-50 text-amber-700' : isAiPending ? 'bg-sky-50 text-sky-700' : 'bg-emerald-50 text-emerald-700'}`}>
                        <span className={`h-2 w-2 rounded-full ${isProcessing ? 'animate-pulse bg-amber-500' : isAiPending ? 'animate-pulse bg-sky-500' : 'bg-emerald-500'}`} />
                        {isProcessing ? 'Processing' : isAiPending ? 'Simulating…' : 'Ready'}
                      </div>
                    </div>

                    <div className="relative mt-6 space-y-3">
                      <div>
                        <h3 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-slate-950">{agent.title}</h3>
                      </div>
                      <p className="text-sm leading-7 text-slate-600">{agent.description}</p>

                      <button
                        type="button"
                        onClick={() => toggleAgentDetails(agent.id)}
                        className="inline-flex w-fit items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:text-slate-950"
                      >
                        {isExpanded ? 'See less' : 'See more'}
                        <ChevronRight className={`h-4 w-4 transition ${isExpanded ? 'rotate-90' : ''}`} />
                      </button>

                      {isExpanded ? (
                        <>
                          <div className="rounded-[1.6rem] border border-slate-100 bg-slate-50/85 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
                            <div className="font-['IBM_Plex_Mono'] text-[10px] uppercase tracking-[0.24em] text-slate-500">Dynamic assessment</div>
                            <p className="mt-3 min-h-16 text-sm leading-7 text-slate-700">
                              {isProcessing || isAiPending ? 'Awaiting simulated assessment…' : agent.assessment}
                            </p>
                          </div>

                          <div className="rounded-[1.5rem] border border-slate-100 bg-white p-4 text-sm leading-7 text-slate-600 shadow-[0_16px_40px_-30px_rgba(15,23,42,0.24)]">
                            <span className="font-semibold text-slate-900">Operational signal: </span>
                            {isProcessing || isAiPending ? 'Awaiting simulated recommendation…' : agent.signal}
                          </div>
                        </>
                      ) : null}

                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm text-slate-600">
                          <span>Domain priority</span>
                          <span className="font-semibold text-slate-900">{isProcessing || isAiPending ? '…' : `${agent.confidence}%`}</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100">
                          <MotionDiv
                            className="h-2 rounded-full bg-gradient-to-r from-blue-600 to-sky-400"
                            animate={{ width: isProcessing || isAiPending ? '12%' : `${agent.confidence}%` }}
                            transition={{ duration: 0.75 }}
                          />
                        </div>
                      </div>

                    </div>
                  </MotionDiv>
                )
              })}
            </div>

            {trailingAgent ? (() => {
              const agent = trailingAgent
              const Icon = agent.icon
              const isProcessing = agent.status === 'processing'
              const isAiPending = !agent.aiLoaded
              const isExpanded = Boolean(expandedAgentDetails[agent.id])

              return (
                <div className="grid items-start gap-5 md:grid-cols-2 xl:grid-cols-3">
                  <MotionDiv
                    key={`${agent.id}-${runVersion}`}
                    initial={{ opacity: 0, y: 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ y: -5 }}
                    transition={{ duration: 0.45, delay: 0.48 }}
                    className="relative w-[28rem] max-w-full self-start overflow-hidden rounded-[2rem] border border-white/80 bg-white/84 p-6 shadow-[0_28px_90px_-44px_rgba(30,64,175,0.22)] ring-1 ring-slate-100/70 backdrop-blur-xl"
                  >
                    <div className={`absolute inset-x-0 top-0 h-24 bg-gradient-to-br ${agent.tint}`} />
                    <div className="relative flex items-start justify-between gap-4">
                      <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ${agent.ring}`}>
                        <Icon className="h-5 w-5 text-slate-900" />
                      </div>
                      <div className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${isProcessing ? 'bg-amber-50 text-amber-700' : isAiPending ? 'bg-sky-50 text-sky-700' : 'bg-emerald-50 text-emerald-700'}`}>
                        <span className={`h-2 w-2 rounded-full ${isProcessing ? 'animate-pulse bg-amber-500' : isAiPending ? 'animate-pulse bg-sky-500' : 'bg-emerald-500'}`} />
                        {isProcessing ? 'Processing' : isAiPending ? 'Simulating…' : 'Ready'}
                      </div>
                    </div>

                    <div className="relative mt-6 space-y-3">
                      <div>
                        <h3 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-slate-950">{agent.title}</h3>
                      </div>
                      <p className="text-sm leading-7 text-slate-600">{agent.description}</p>

                      <button
                        type="button"
                        onClick={() => toggleAgentDetails(agent.id)}
                        className="inline-flex w-fit items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:text-slate-950"
                      >
                        {isExpanded ? 'See less' : 'See more'}
                        <ChevronRight className={`h-4 w-4 transition ${isExpanded ? 'rotate-90' : ''}`} />
                      </button>

                      {isExpanded ? (
                        <>
                          <div className="rounded-[1.6rem] border border-slate-100 bg-slate-50/85 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
                            <div className="font-['IBM_Plex_Mono'] text-[10px] uppercase tracking-[0.24em] text-slate-500">Dynamic assessment</div>
                            <p className="mt-3 min-h-16 text-sm leading-7 text-slate-700">
                              {isProcessing || isAiPending ? 'Awaiting simulated assessment…' : agent.assessment}
                            </p>
                          </div>

                          <div className="rounded-[1.5rem] border border-slate-100 bg-white p-4 text-sm leading-7 text-slate-600 shadow-[0_16px_40px_-30px_rgba(15,23,42,0.24)]">
                            <span className="font-semibold text-slate-900">Operational signal: </span>
                            {isProcessing || isAiPending ? 'Awaiting simulated recommendation…' : agent.signal}
                          </div>
                        </>
                      ) : null}

                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm text-slate-600">
                          <span>Domain priority</span>
                          <span className="font-semibold text-slate-900">{isProcessing || isAiPending ? '…' : `${agent.confidence}%`}</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100">
                          <MotionDiv
                            className="h-2 rounded-full bg-gradient-to-r from-blue-600 to-sky-400"
                            animate={{ width: isProcessing || isAiPending ? '12%' : `${agent.confidence}%` }}
                            transition={{ duration: 0.75 }}
                          />
                        </div>
                      </div>
                    </div>
                  </MotionDiv>
                </div>
              )
            })() : null}
          </div>
        </section>

        <section className="space-y-6">
          <SectionLabel
            icon={CircleAlert}
            eyebrow="Coherence Alerts"
            title="Cross-domain tensions"
            body="Where individually defensible actions create system-level conflicts."
          />
          {!hasRun
            ? renderSectionPlaceholder('Run to see results')
            : sectionLoading.coherence
              ? renderSectionLoading('coherence')
              : coherenceAlerts.length > 0
                ? (
                  <div className="grid gap-5 xl:grid-cols-3">
                    {coherenceAlerts.map((alert, index) => (
                      <MotionDiv
                        key={alert.title}
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        whileHover={{ y: -5 }}
                        viewport={{ once: true, amount: 0.35 }}
                        transition={{ duration: 0.4, delay: index * 0.08 }}
                        className="rounded-[2rem] border border-rose-100 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(255,248,248,0.92))] p-6 shadow-[0_26px_70px_-38px_rgba(190,24,93,0.24)] ring-1 ring-rose-50"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-rose-700">
                            <CircleAlert className="h-5 w-5" />
                          </div>
                          <div className={`rounded-full px-3 py-1 text-xs font-semibold ${alert.severity === 'High' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'}`}>
                            {alert.severity}
                          </div>
                        </div>
                        <h3 className="mt-5 text-xl font-semibold tracking-[-0.04em] text-slate-950">{alert.title}</h3>
                        {Array.isArray(alert.overlapAreas) && alert.overlapAreas.length > 0 ? (
                          <div className="mt-3 space-y-2">
                            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Overlapping areas</div>
                            <div className="flex flex-wrap gap-2">
                              {alert.overlapAreas.map((area) => (
                                <span
                                  key={`${alert.title}-${area}`}
                                  className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700"
                                >
                                  {area}
                                </span>
                              ))}
                            </div>
                          </div>
                        ) : null}
                        <p className="mt-4 text-sm leading-7 text-slate-600">{alert.body}</p>
                        <div className="mt-5 rounded-[1.5rem] border border-white bg-white/90 p-4 text-sm leading-7 text-slate-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
                          <span className="font-semibold text-slate-900">Governance implication:</span> {alert.governanceImplication || 'Explicit governance alignment is required to maintain coherence under operational pressure.'}
                        </div>
                      </MotionDiv>
                    ))}
                  </div>
                )
                : renderSectionPlaceholder('No results available')}
        </section>

        <section id="decision-options" className="space-y-6">
          <SectionLabel
            icon={GitBranch}
            eyebrow="Decision Options"
            title="Response postures for this crisis"
            body="Select one to update the consequence cascade."
          />
          {!hasRun
            ? renderSectionPlaceholder('Run to see results')
            : sectionLoading.decision
              ? renderSectionLoading('decision')
              : decisionOptions.length > 0
                ? (
                  <div className="grid gap-5 xl:grid-cols-3">
                    {decisionOptions.map((option, index) => {
                      const selected = selectedOption === option.id

                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => setSelectedOption(option.id)}
                          aria-pressed={selected}
                          className={`group rounded-[2rem] border p-6 text-left transition ${
                            selected
                              ? 'border-blue-300 bg-slate-950 text-white shadow-[0_32px_100px_-42px_rgba(30,64,175,0.44)] ring-1 ring-blue-300/50'
                              : 'border-white/85 bg-white/84 text-slate-900 shadow-[0_28px_90px_-44px_rgba(30,64,175,0.2)] ring-1 ring-slate-100/70 hover:-translate-y-1 hover:border-slate-200'
                          }`}
                        >
                          <div className={`rounded-[1.5rem] bg-gradient-to-br p-5 ${selected ? option.tone : 'from-slate-50 to-white'}`}>
                            <div className="flex items-center justify-between gap-4">
                              <div className={`font-['IBM_Plex_Mono'] text-[10px] font-semibold uppercase tracking-[0.26em] ${selected ? 'text-blue-100' : 'text-slate-500'}`}>
                                Option {String.fromCodePoint(65 + index)}
                              </div>
                              {selected ? (
                                <div className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-white">Selected</div>
                              ) : null}
                            </div>
                            <h3 className={`mt-4 text-2xl font-semibold tracking-[-0.04em] ${selected ? 'text-white' : 'text-slate-950'}`}>{option.title}</h3>
                            <p className={`mt-4 text-sm leading-7 ${selected ? 'text-slate-200' : 'text-slate-600'}`}>{option.summary}</p>
                          </div>

                          <div className={`mt-5 space-y-3 text-sm leading-7 ${selected ? 'text-slate-200' : 'text-slate-600'}`}>
                            <p><span className={`font-semibold ${selected ? 'text-white' : 'text-slate-900'}`}>24h effect:</span> {option.effect24h}</p>
                            <p><span className={`font-semibold ${selected ? 'text-white' : 'text-slate-900'}`}>72h effect:</span> {option.effect72h}</p>
                            <p><span className={`font-semibold ${selected ? 'text-white' : 'text-slate-900'}`}>Key risk:</span> {option.risk}</p>
                            <p><span className={`font-semibold ${selected ? 'text-white' : 'text-slate-900'}`}>Legal note:</span> {option.legal}</p>
                          </div>

                          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-current/15 px-4 py-2 text-sm font-semibold">
                            {selected ? 'Selected' : 'Select Option'}
                            <ChevronRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                          </div>
                        </button>
                      )
                    })}
                  </div>
                )
                : renderSectionLoading('decision')}

        </section>

        <section className="space-y-6">
          <SectionLabel
            icon={Waypoints}
            eyebrow="Consequence Cascade"
            title="Dependency chain for selected option"
            body="Second-order effects across sectors."
          />

          {!hasRun
            ? renderSectionPlaceholder('Run to see results')
            : sectionLoading.decision
              ? renderSectionLoading('cascade')
              : !currentCascade
                ? renderSectionLoading('cascade')
              : (
                <div className="rounded-[2rem] border border-white/80 bg-white/82 p-7 shadow-[0_28px_90px_-44px_rgba(30,64,175,0.2)] ring-1 ring-slate-100/70 backdrop-blur-xl">
                  <div className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
                    <div>
                      <div className="rounded-[1.8rem] border border-slate-200/90 bg-slate-50/75 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
                        <div className="font-['IBM_Plex_Mono'] text-[10px] uppercase tracking-[0.26em] text-slate-500">Dependency chain</div>
                        <div className="mt-4 flex flex-wrap items-center gap-3">
                          {currentCascade.chain.map((step, index) => (
                            <MotionDiv
                              key={`${selectedOption}-${step}`}
                              initial={{ opacity: 0, x: -12 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.35, delay: index * 0.08 }}
                              className="flex items-center gap-3"
                            >
                              <div className="rounded-[1.4rem] border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-[0_16px_40px_-30px_rgba(15,23,42,0.2)]">
                                {step}
                              </div>
                              {index < currentCascade.chain.length - 1 ? <ArrowRight className="h-4 w-4 text-slate-300" /> : null}
                            </MotionDiv>
                          ))}
                        </div>
                      </div>

                      
                    </div>
                  </div>
                </div>
              )}
        </section>

        <section id="provenance" className="space-y-6">
          <div className="rounded-[2rem] border border-white/80 bg-white/82 p-7 shadow-[0_28px_90px_-44px_rgba(30,64,175,0.2)] ring-1 ring-slate-100/70 backdrop-blur-xl">
            <SectionLabel
              icon={Shield}
              eyebrow="Provenance"
              title="Where it comes from"
              body="Inspect sources, policy basis, and how dependencies shape recommendations."
            />

            {!hasRun
              ? renderSectionPlaceholder('Run to see results')
              : sectionLoading.provenance
                ? renderSectionLoading('provenance')
                : provenanceEntries.length !== 4
                  ? renderSectionPlaceholder('No results available')
                : (
                  <>
                    <div className="mt-8 grid gap-3">
                      {provenanceEntries.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setProvenanceTab(item.id)}
                          className={`flex items-center justify-between rounded-[1.5rem] border px-4 py-4 text-left transition ${
                            provenanceTab === item.id
                              ? 'border-blue-200 bg-blue-50/80 text-slate-900'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          <span className="font-semibold">{item.label}</span>
                          <span className="text-xs font-semibold uppercase tracking-[0.24em]">Click to inspect</span>
                        </button>
                      ))}
                    </div>

                    <div className="mt-6 rounded-[1.9rem] border border-slate-200/90 bg-slate-50/80 p-5 text-sm leading-7 text-slate-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
                      <div className="font-['IBM_Plex_Mono'] text-[10px] uppercase tracking-[0.26em] text-slate-500">Inspection panel</div>
                      <p className="mt-3">{activeAiProvenance?.detail || activeProvenance.detail}</p>
                    </div>
                  </>
                )}
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/60 bg-white/60 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 text-sm text-slate-600 lg:flex-row lg:items-center lg:justify-between lg:px-10">
          <p className="max-w-2xl text-sm leading-7">
            KAIROS: Fragmented input → Coherent decision brief. All outputs advisory.
          </p>
          <div className="flex flex-wrap gap-5 text-sm font-medium text-slate-500">
            <button type="button" onClick={() => navigate('/')} className="transition hover:text-slate-900">
              Return to Overview
            </button>
            <button type="button" className="transition hover:text-slate-900">
              Architecture
            </button>
            <button type="button" className="transition hover:text-slate-900">
              Governance
            </button>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default ToolPage
