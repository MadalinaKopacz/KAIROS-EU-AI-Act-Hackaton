/* eslint-disable react-refresh/only-export-components */
import { createElement } from 'react'
import PropTypes from 'prop-types'
import { motion } from 'framer-motion'
import {
  ShieldCheck,
  Bolt,
  Radar,
  Factory,
  Shield,
  Globe,
  HeartPulse,
} from 'lucide-react'

export const MotionDiv = motion.div

// Shared constants
export const trustBadges = [
  'Human-in-the-loop',
  'Competence-aware',
  'Explainable reasoning',
  'Risk-aware by design',
]

export const severityLevels = ['Elevated', 'Severe', 'Critical']
export const timeHorizons = ['6h', '12h', '24h', '72h', '7d']
export const regionOptions = [
  'North Sea',
  'Rotterdam Corridor',
  'Benelux Grid',
  'Baltic Monitoring',
]

export const domainBlueprints = [
  {
    id: 'civil_humanitarian',
    title: 'Civil Protection',
    icon: ShieldCheck,
    tint: 'from-sky-500/18 to-white',
    ring: 'ring-sky-200/80',
    description: 'DG ECHO, ERCC, rescEU: cross-border support and resilience.',
    assessment:
      'Cross-border support demand rising. Pre-positioning and coordination timing are critical.',
    confidence: 91,
    signal: 'Early UCPM coordination reduces response latency.',
  },
  {
    id: 'energy_climate',
    title: 'Energy and Climate',
    icon: Bolt,
    tint: 'from-blue-500/18 to-white',
    ring: 'ring-blue-200/80',
    description: 'DG ENER, DG CLIMA, DG ENV: continuity, climate, environmental stress.',
    assessment:
      'Grid continuity depends on protected infrastructure and substitution margins.',
    confidence: 87,
    signal: 'Protect critical energy pathways while maintaining market stability.',
  },
  {
    id: 'internal_market',
    title: 'Internal Market and Industry',
    icon: Factory,
    tint: 'from-indigo-500/18 to-white',
    ring: 'ring-indigo-200/80',
    description: 'DG GROW, DG MOVE, DG AGRI: logistics, industry, market continuity.',
    assessment:
      'Supply-chain stability depends on transport continuity and targeted market safeguards.',
    confidence: 85,
    signal: 'Maintain essential freight lanes and strategic industrial throughput.',
  },
  {
    id: 'health_food',
    title: 'Health and Food Safety',
    icon: HeartPulse,
    tint: 'from-rose-500/18 to-white',
    ring: 'ring-rose-200/80',
    description: 'DG SANTE, ECDC, EFSA, EMA: public health and food-system resilience.',
    assessment:
      'Health capacity and food safety assurance require proactive continuity controls.',
    confidence: 86,
    signal: 'Protect medical and food assurance channels against secondary disruptions.',
  },
  {
    id: 'digital_cyber',
    title: 'Digital and Cyber',
    icon: Radar,
    tint: 'from-slate-500/18 to-white',
    ring: 'ring-slate-300/80',
    description: 'DG CNECT, ENISA, EU CSIRTs: containment, exposure control, restoration.',
    assessment:
      'Containment, evidence integrity, and restoration sequencing are immediate priorities.',
    confidence: 93,
    signal: 'Staged segmentation reduces exposure with controlled service impact.',
  },
  {
    id: 'security_home',
    title: 'Security and Home',
    icon: Shield,
    tint: 'from-amber-500/18 to-white',
    ring: 'ring-amber-200/80',
    description: 'DG HOME, Europol, DG JUST: internal security and legal coordination.',
    assessment:
      'Operational security and legal defensibility must remain synchronized under pressure.',
    confidence: 84,
    signal: 'Coordinate law-enforcement tempo with judicial and rights constraints.',
  },
  {
    id: 'external_defense',
    title: 'External and Defense',
    icon: Globe,
    tint: 'from-cyan-500/18 to-white',
    ring: 'ring-cyan-200/80',
    description: 'EEAS, INTCEN, DG DEFIS, EUMS: external posture and defense readiness.',
    assessment:
      'External signaling and strategic posture require coherent escalation thresholds.',
    confidence: 82,
    signal: 'Align diplomatic messaging with defense and intelligence assessments.',
  },
]

export const guardrails = [
  {
    title: 'Commission coordination',
    tag: 'Union-level mandate',
    body: 'Cross-border synthesis, ERCC coordination, civil protection activation, internal-market guidance.',
  },
  {
    title: 'Member State action',
    tag: 'National competence',
    body: 'Operational orders, enforcement, port directives, energy dispatch, local execution.',
  },
  {
    title: 'Political escalation',
    tag: 'College / Council gate',
    body: 'Solidarity signalling, market interventions, coordinated communication, diplomatic posture.',
  },
  {
    title: 'Legally sensitive',
    tag: 'Legal review required',
    body: 'Data access, evidence transfers, operator obligations, proportionality implications.',
  },
]

export const provenanceItems = [
  {
    id: 'sources',
    label: 'Source nodes',
    detail:
      'North Sea logs, Rotterdam telemetry, ENTSO-E signals, CERT-EU thread fused into one scenario spine.',
  },
  {
    id: 'policy',
    label: 'Policy basis',
    detail:
      'References: civil protection mandates, NIS2 cyber, infrastructure resilience, internal market continuity.',
  },
  {
    id: 'infrastructure',
    label: 'Affected infrastructure',
    detail:
      'Subsea cables, LNG systems, terminal services, regional power balancing treated as linked critical assets.',
  },
  {
    id: 'reasoning',
    label: 'Reasoning chain',
    detail:
      'KAIROS surfaces: where cyber action degrades throughput, where continuity expands exposure, where governance constrains execution.',
  },
]

export const ontologyNodes = [
  { id: 'rotterdam', label: 'Port of Rotterdam', top: '14%', left: '12%' },
  { id: 'lng', label: 'LNG Flows', top: '58%', left: '10%' },
  { id: 'cable', label: 'North Sea Cable', top: '24%', left: '42%' },
  { id: 'echo', label: 'DG ECHO', top: '12%', left: '72%' },
  { id: 'ener', label: 'DG ENER', top: '56%', left: '68%' },
  { id: 'cyber', label: 'Cyber Systems', top: '62%', left: '42%' },
  { id: 'states', label: 'Member States', top: '34%', left: '84%' },
]

// Shared components
export function SectionLabel({ icon: Icon, eyebrow, title, body, titleColor = 'text-slate-950', bodyColor = 'text-slate-600' }) {
  const iconElement = createElement(Icon, { className: 'h-3.5 w-3.5 text-blue-700' })

  return (
    <div className="max-w-3xl space-y-3">
      <div className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/75 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-500 shadow-sm backdrop-blur">
        {iconElement}
        {eyebrow}
      </div>
      <div className="space-y-2">
        <h2 className={`text-3xl font-semibold tracking-[-0.04em] ${titleColor} sm:text-4xl`}>{title}</h2>
        <p className={`max-w-2xl text-sm leading-7 ${bodyColor} sm:text-base`}>{body}</p>
      </div>
    </div>
  )
}

SectionLabel.propTypes = {
  icon: PropTypes.elementType.isRequired,
  eyebrow: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  body: PropTypes.string.isRequired,
  titleColor: PropTypes.string,
  bodyColor: PropTypes.string,
}
