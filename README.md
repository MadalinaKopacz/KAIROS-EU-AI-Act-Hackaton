# KAIROS Crisis Coherence Prototype

KAIROS is a frontend prototype for crisis-policy decision support in an EU institutional context. It demonstrates how cross-domain signals can be synthesized into a single coherence brief with transparent tradeoffs, governance cues, and explainable outputs.

## What Is Implemented

- Two-page routed experience:
	- Overview/landing page with narrative framing and architecture sections.
	- Interactive tool page with simulated multi-domain analysis output.
- Scenario analysis pipeline with deterministic mock logic and AI-like staged loading states.
- The real prototype used OpenAI API key for the demo for tailored answers for each scenario analysis.
- Domain-level assessments (civil protection, energy, cyber, health, market, security, external/defense).
- Coherence alerts, response posture options, and dependency cascade timelines.
- Competence-aware guardrails and provenance tabs for explainability.
- Polished institutional UI with animation and charting support.

## Tech Stack

- React 19
- Vite 8
- Tailwind CSS 4
- React Router 7
- Framer Motion
- Lucide React
- Recharts

## Project Structure

- App entry and routing:
	- src/main.jsx
	- src/App.jsx
	- src/AppRouter.jsx
- Pages:
	- src/pages/OverviewPage.jsx
	- src/pages/ToolPage.jsx
- Shared UI config/components:
	- src/components/shared.jsx
- Analysis and service layer:
	- src/utils/scenarioAnalyzer.js
	- src/utils/metricGenerators.js
	- src/services/openaiService.js

## Current AI/Service Behavior

The service layer is currently mocked for demo reliability:

- src/services/openaiService.js returns static, deterministic content with simulated latency.
- No external API calls are required to run the prototype.
- All generated content is suitable for UI demonstration only.

## Local Development

Install dependencies:

```bash
npm install
```

Start dev server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview production build:

```bash
npm run preview
```

Run lint:

```bash
npm run lint
```

## Scripts

- dev: Starts Vite dev server.
- build: Creates optimized production build.
- preview: Serves the production build locally.
- lint: Runs ESLint across the project.

## Notes

- This repository currently ships as a frontend prototype.
- Routing is implemented for / (overview) and /tool (interactive workspace).
- The scenario seed and run flow are tuned for consistent demo behavior.

<img width="1600" height="727" alt="WhatsApp Image 2026-04-27 at 19 58 26" src="https://github.com/user-attachments/assets/8ea30d12-df5f-4e78-b9ce-428732d49c65" />
<img width="1600" height="738" alt="WhatsApp Image 2026-04-27 at 19 58 27" src="https://github.com/user-attachments/assets/c1a82791-ea4d-4081-b0d1-f8461972b1a8" />
<img width="1600" height="1018" alt="WhatsApp Image 2026-04-27 at 19 58 27 (1)" src="https://github.com/user-attachments/assets/8c4dadb1-10ba-4742-b53a-38e6fae04a22" />
<img width="1600" height="791" alt="WhatsApp Image 2026-04-27 at 19 58 27 (2)" src="https://github.com/user-attachments/assets/67827cc0-472f-4add-a6eb-b6730c6f1b6f" />
<img width="1600" height="1062" alt="WhatsApp Image 2026-04-27 at 19 58 27 (3)" src="https://github.com/user-attachments/assets/c4e31264-f8e0-4568-9d89-0a123bb15e45" />
<img width="1600" height="1022" alt="WhatsApp Image 2026-04-27 at 19 58 27 (4)" src="https://github.com/user-attachments/assets/c1effcef-2b0d-4237-bdd1-5400e0290402" />
