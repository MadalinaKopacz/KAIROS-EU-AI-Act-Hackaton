import { useNavigate } from 'react-router-dom'
import {
  Landmark,
  ArrowRight,
  Zap,
  Globe,
  Lock,
  FileText,
  CheckCircle2,
  Users,
  GitBranch,
  Shield,
  Activity,
  BookMarked,
  CircleAlert,
} from 'lucide-react'
import { MotionDiv, trustBadges, SectionLabel } from '../components/shared'

export function OverviewPage() {
  const navigate = useNavigate()

  const scrollToSection = (id) => {
    const element = document.getElementById(id)
    if (element) element.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(58,123,213,0.12),transparent_28%),radial-gradient(circle_at_85%_8%,_rgba(14,116,144,0.10),transparent_22%),linear-gradient(180deg,_#f8fbff_0%,_#eef4fb_48%,_#f7fafc_100%)] text-slate-900">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[32rem] bg-[linear-gradient(120deg,rgba(255,255,255,0.85),rgba(255,255,255,0.28))]" />
      <div className="pointer-events-none absolute left-1/2 top-24 h-72 w-72 -translate-x-1/2 rounded-full bg-blue-200/25 blur-3xl" />

      {/* Header - kept clean for overview page */}
      <header className="sticky top-0 z-30 border-b border-white/60 bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-4 lg:px-10">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-white shadow-[0_14px_36px_-18px_rgba(15,23,42,0.75)]">
              <Landmark className="h-5 w-5" />
            </div>
            <div>
              <div className="text-lg font-semibold tracking-[0.18em] text-slate-950">KAIROS</div>
              <div className="text-xs uppercase tracking-[0.24em] text-slate-500">EU Crisis Coherence Engine</div>
            </div>
          </div>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 xl:flex">
            {[
              ['The Problem', 'problem'],
              ['Why KAIROS', 'why'],
              ['How It Works', 'howitworks'],
              ['Governance', 'governance'],
              ['Architecture', 'architecture'],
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

          <button
            type="button"
            onClick={() => navigate('/tool')}
            className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_14px_36px_-18px_rgba(15,23,42,0.85)] transition hover:-translate-y-0.5 hover:bg-blue-900"
          >
            Open Tool
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex max-w-7xl flex-col gap-12 px-6 pb-14 pt-8 lg:px-10 lg:pt-10">
        {/* Hero Section */}
        <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <MotionDiv
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="overflow-hidden rounded-[2rem] border border-white/75 bg-white/78 p-8 shadow-[0_24px_80px_-34px_rgba(30,64,175,0.28)] backdrop-blur-xl sm:p-10"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-500">
              <Zap className="h-3.5 w-3.5 text-blue-700" />
              Strategic Crisis Platform
            </div>
            <div className="mt-6 max-w-3xl space-y-6">
              <h1 className="max-w-4xl text-5xl font-semibold leading-[1.02] tracking-[-0.06em] text-slate-950 sm:text-6xl">
                See cross-EU consequences before crisis decisions
              </h1>
              <p className="max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
                A policy coherence engine for EU leadership. Synthesizes fragmented crisis views into one executive brief. Aligns domains. Surfaces tradeoffs. Enables coordinated response.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('/tool')}
                className="inline-flex items-center gap-2 rounded-full bg-blue-700 px-5 py-3 text-sm font-semibold text-white shadow-[0_18px_42px_-20px_rgba(29,78,216,0.65)] transition hover:-translate-y-0.5 hover:bg-blue-800"
              >
                Launch Tool
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('howitworks')}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:-translate-y-0.5 hover:border-slate-300 hover:text-slate-950"
              >
                <FileText className="h-4 w-4" />
                How It Works
              </button>
            </div>

            <div className="mt-10 flex flex-wrap gap-3">
              {trustBadges.map((badge) => (
                <div
                  key={badge}
                  className="rounded-full border border-blue-100 bg-blue-50/70 px-4 py-2 text-sm font-medium text-slate-700"
                >
                  {badge}
                </div>
              ))}
            </div>
          </MotionDiv>

          <MotionDiv
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="grid gap-6"
          >
            <div className="rounded-[2rem] border border-white/75 bg-slate-950 p-7 text-white shadow-[0_24px_80px_-34px_rgba(15,23,42,0.55)]">
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Globe className="h-5 w-5 mt-0.5 text-blue-300 flex-shrink-0" />
                  <div>
                    <div className="font-semibold text-white">Multi-domain synthesis</div>
                    <p className="text-sm text-slate-300 mt-1">Civil protection, energy, cyber—one policy spine.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Lock className="h-5 w-5 mt-0.5 text-blue-300 flex-shrink-0" />
                  <div>
                    <div className="font-semibold text-white">Competence-aware</div>
                    <p className="text-sm text-slate-300 mt-1">Union, Member State, or escalation—always marked.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Users className="h-5 w-5 mt-0.5 text-blue-300 flex-shrink-0" />
                  <div>
                    <div className="font-semibold text-white">Human-in-the-loop by design</div>
                    <p className="text-sm text-slate-300 mt-1">Advisory, transparent, accountable.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-[2rem] border border-white/75 bg-white/78 p-6 shadow-[0_24px_80px_-34px_rgba(30,64,175,0.18)] backdrop-blur-xl">
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="text-xs uppercase tracking-[0.28em] text-slate-500">Status indicators</div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">Ready</span>
                </div>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Policy coherence engine</span>
                    <span className="font-semibold text-slate-900">Active</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Governance awareness</span>
                    <span className="font-semibold text-slate-900">Enabled</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Decision support</span>
                    <span className="font-semibold text-slate-900">Available</span>
                  </div>
                </div>
              </div>
            </div>
          </MotionDiv>
        </section>

        {/* Problem Section */}
        <section id="problem" className="space-y-6">
          <SectionLabel
            icon={CircleAlert}
            eyebrow="The Problem"
            title="Crisis response is fragmented across EU domains"
            body="Separate reports from separate clusters. No coherent cross-domain view. Response is reactive, uncoordinated, vulnerable."
          />

          <div className="grid gap-6 lg:grid-cols-3">
            {[
              {
                title: 'Fragmented Analysis',
                description: 'Each DG works alone. No integrated view for leadership.',
              },
              {
                title: 'Hidden Tradeoffs',
                description: 'Cyber containment degrades logistics. Energy continuity increases exposure.',
              },
              {
                title: 'Governance Ambiguity',
                description: 'Unclear who decides: MS, Commission, or political escalation?',
              },
            ].map((item) => (
              <div key={item.title} className="rounded-[2rem] border border-white/80 bg-white/82 p-6 shadow-[0_28px_90px_-44px_rgba(30,64,175,0.2)] ring-1 ring-slate-100/70 backdrop-blur-xl">
                <h3 className="text-xl font-semibold tracking-[-0.04em] text-slate-950">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Why KAIROS Section */}
        <section id="why" className="space-y-6">
          <SectionLabel
            icon={Zap}
            eyebrow="Why KAIROS"
            title="Built for institutional crisis governance"
            body="Purpose-built for EU crisis response. Synthesizes domain expertise. Respects boundaries. Human-controlled."
          />

          <div className="grid gap-6 lg:grid-cols-2">
            {[
              {
                icon: Activity,
                title: 'Cross-DG Coordination',
                description: 'Seven EU policy clusters—one coherent brief.',
              },
              {
                icon: GitBranch,
                title: 'Tradeoff Visibility',
                description: 'See domain conflicts and governance choices.',
              },
              {
                icon: Lock,
                title: 'Competence Awareness',
                description: 'Every recommendation marked: Union, MS, escalation, or legal review.',
              },
              {
                icon: Shield,
                title: 'Explainable Reasoning',
                description: 'Transparent, auditable, defensible.',
              },
              {
                icon: BookMarked,
                title: 'Institutional Control',
                description: 'Advisory and accountable. Humans decide.',
              },
              {
                icon: CheckCircle2,
                title: 'Risk-Aware Design',
                description: 'Second-order effects across sectors made visible.',
              },
            ].map((item) => {
              const Icon = item.icon
              return (
                <div key={item.title} className="rounded-[1.8rem] border border-white/80 bg-white/82 p-6 shadow-[0_24px_80px_-34px_rgba(30,64,175,0.2)] ring-1 ring-slate-100/70 backdrop-blur-xl">
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-700 flex-shrink-0">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-950">{item.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-slate-600">{item.description}</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* How It Works Section */}
        <section id="howitworks" className="space-y-6">
          <SectionLabel
            icon={FileText}
            eyebrow="How It Works"
            title="Simple 4-step crisis response"
            body="Input → Analysis → Synthesis → Decision brief."
          />

          <div className="grid gap-6 lg:grid-cols-4">
            {[
              {
                step: '1',
                title: 'Input Crisis Scenario',
                description: 'Crisis description, severity, timeline, regions.',
              },
              {
                step: '2',
                title: 'Domain Analysis',
                description: 'Civil Protection, Energy, Cyber agents analyze in parallel.',
              },
              {
                step: '3',
                title: 'Identify Conflicts',
                description: 'Surface tradeoffs and competence boundaries.',
              },
              {
                step: '4',
                title: 'Decision Brief',
                description: 'Options, recommendations, and risk assessments.',
              },
            ].map((item) => (
              <div key={item.step} className="rounded-[2rem] border border-white/80 bg-white/82 p-6 shadow-[0_28px_90px_-44px_rgba(30,64,175,0.2)] ring-1 ring-slate-100/70 backdrop-blur-xl">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-xl font-bold text-blue-700">
                  {item.step}
                </div>
                <h3 className="mt-4 font-semibold text-slate-950">{item.title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Governance Section */}
        <section id="governance" className="space-y-6">
          <SectionLabel
            icon={Shield}
            eyebrow="Governance & Control"
            title="Transparent, accountable crisis support"
            body="Human judgment. Legal compliance. Democratic accountability."
          />

          <div className="rounded-[2rem] border border-white/80 bg-white/82 p-8 shadow-[0_28px_90px_-44px_rgba(30,64,175,0.2)] ring-1 ring-slate-100/70 backdrop-blur-xl">
            <div className="grid gap-8 lg:grid-cols-2">
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold text-slate-950 mb-2">Human Accountability</h3>
                  <p className="text-sm leading-6 text-slate-600">Executives decide. KAIROS informs judgment, not replaces it.</p>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-950 mb-2">Explainability</h3>
                  <p className="text-sm leading-6 text-slate-600">Reasoning trace: which signals triggered which recommendations.</p>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-950 mb-2">Competence Clarity</h3>
                  <p className="text-sm leading-6 text-slate-600">Union, MS, or escalation—always explicit.</p>
                </div>
              </div>
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold text-slate-950 mb-2">Risk Awareness</h3>
                  <p className="text-sm leading-6 text-slate-600">Second-order effects across sectors surfaced.</p>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-950 mb-2">Legal Defensibility</h3>
                  <p className="text-sm leading-6 text-slate-600">Audit trail and documented decision process.</p>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-950 mb-2">Democratic Accountability</h3>
                  <p className="text-sm leading-6 text-slate-600">Advisory, not autonomous. Humans decide.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Architecture Section */}
        <section id="architecture" className="space-y-6">
          <SectionLabel
            icon={GitBranch}
            eyebrow="Architecture"
            title="How the engine works"
            body="Institutional + domain expertise + scenario logic = guidance."
          />

          <div className="rounded-[2rem] border border-slate-800/70 bg-[linear-gradient(180deg,rgba(15,23,42,0.98),rgba(15,23,42,0.94))] p-8 text-white shadow-[0_28px_90px_-40px_rgba(15,23,42,0.62)]">
            <div className="grid gap-8 lg:grid-cols-4">
              {[
                {
                  title: 'Scenario Input',
                  bullet: 'Crisis description, severity, horizon',
                },
                {
                  title: 'Domain Agents',
                  bullet: 'Multi-perspective analysis',
                },
                {
                  title: 'Coherence Synthesis',
                  bullet: 'Conflict detection & resolution',
                },
                {
                  title: 'Decision Brief',
                  bullet: 'Options and recommendations',
                },
              ].map((item) => (
                <div key={item.title} className="rounded-[1.5rem] border border-white/10 bg-white/5 p-6">
                  <h3 className="font-semibold text-white">{item.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-300">{item.bullet}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-3">
              <div>
                <h4 className="font-semibold text-blue-100 mb-3">Policy Layer</h4>
                <p className="text-sm leading-6 text-slate-300">Institutional rules and governance.</p>
              </div>
              <div>
                <h4 className="font-semibold text-blue-100 mb-3">Analysis Layer</h4>
                <p className="text-sm leading-6 text-slate-300">Domain knowledge and signals fused.</p>
              </div>
              <div>
                <h4 className="font-semibold text-blue-100 mb-3">Output Layer</h4>
                <p className="text-sm leading-6 text-slate-300">Briefs, options, and reasoning trails.</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="space-y-6">
          <div className="rounded-[2rem] border border-white/80 bg-white/82 p-10 shadow-[0_28px_90px_-44px_rgba(30,64,175,0.2)] ring-1 ring-slate-100/70 backdrop-blur-xl text-center">
            <h2 className="text-4xl font-semibold tracking-[-0.04em] text-slate-950">Ready to test crisis coherence analysis?</h2>
            <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">Launch the tool. Input your crisis. See cross-domain synthesis in action.</p>
            <button
              type="button"
              onClick={() => navigate('/tool')}
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-blue-700 px-6 py-3 text-base font-semibold text-white shadow-[0_18px_42px_-20px_rgba(29,78,216,0.65)] transition hover:-translate-y-0.5 hover:bg-blue-800"
            >
              Launch Tool
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/60 bg-white/60 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 text-sm text-slate-600 lg:flex-row lg:items-center lg:justify-between lg:px-10">
          <p className="max-w-2xl text-sm leading-7">
            KAIROS: EU Crisis Coherence Engine — Institutional decision support for complex multi-domain crises.
          </p>
          <div className="flex flex-wrap gap-5 text-sm font-medium text-slate-500">
            <button type="button" className="transition hover:text-slate-900">
              About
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

export default OverviewPage
