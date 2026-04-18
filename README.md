# KAIROS Prototype

KAIROS is a polished frontend prototype for an EU crisis-policy decision support platform. The app presents a serious, executive-facing interface for exploring crisis scenarios, surfacing cross-domain conflicts, showing competence-aware guardrails, and compiling a coherent decision brief.

## Stack

- React
- Vite
- Tailwind CSS
- Framer Motion
- Lucide React
- Recharts

## Prototype Features

- Institutional, premium light-theme UI for a European Commission demo
- Scenario authoring with mock crisis controls and simulated analysis runs
- Animated multi-agent assessments for civil protection, energy, and cyber domains
- Executive coherence alerts and a structured decision brief
- Interactive response option switching with dynamic consequence cascade updates
- Competence and legal guardrails panel
- Provenance and ontology sections to reinforce explainability

## Run Locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Notes

- This is a frontend-only prototype with no backend integration.
- All scenario content, alerts, and decision logic are mocked in the React app.
- The main experience is implemented in a single self-contained component at `src/App.jsx`.
