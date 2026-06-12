# BetTracker ⚽️🎰

AI-powered sports betting predictions. Pick a match, choose a model, and get every
betting market broken down by probability, risk, and odds — with the analyst's
reasoning for each one.

> **Status:** the match-prediction UI is built and wired to live AI calls. A second
> view for tracking *placed bets* is planned.

![Tech](https://img.shields.io/badge/React-18-61dafb) ![Tech](https://img.shields.io/badge/TypeScript-5-3178c6) ![Tech](https://img.shields.io/badge/Vite-6-646cff) ![Tech](https://img.shields.io/badge/Material%20UI-6-007fff)

## What it does

1. **Configure a match** — sport (World Cup), Team A vs Team B (flag autocomplete),
   date, optional notes, and which AI model to use (Claude or ChatGPT).
2. **The analyst prompt** is sent as the system prompt to your chosen provider.
3. **The model's JSON** is parsed into a risk-sorted grid of markets — match result,
   over/under goals, corners, cards, correct score, player props, and more.
4. Each market card shows a probability ring, a colour-coded risk badge, decimal
   odds, a "verified" badge where a real market price exists, and the full rationale.

Gorgeous black + neon-purple dark theme by default, with a light mode one click away.

## Quick start

```bash
cd betting-frontend
npm install

# Add your key (file is gitignored — never committed)
cp .env.example .env.local
#   then edit .env.local and paste your Claude key into VITE_ANTHROPIC_API_KEY

npm run dev        # http://localhost:5173
```

You can also paste the key directly into the form's **Claude API key** field instead
of using `.env.local`. Keys live only in your browser / local env — never in the repo.

> Don't have a key handy? Click **Load demo prediction** to preview the UI with
> bundled sample data (Canada vs Bosnia).

## Project layout

```
betting-app/
├── betting-frontend/      # React + TS + Vite + MUI app  ← see its README for details
│   ├── src/api/           # Analyst prompt + Claude/OpenAI calls + JSON parser
│   ├── src/components/     # Form, results, layout (styles in sibling *.styles.ts)
│   ├── src/data/          # World Cup teams, models, mock demo data
│   └── src/theme/         # Neon-purple dark/light theme
└── README.md              # you are here
```

Full frontend docs: [betting-frontend/README.md](betting-frontend/README.md).

## Notes on API keys & deployment

Calls go straight from the browser to Claude / OpenAI, which is great for local dev
but exposes the key to the page. For a public deployment, proxy the request through a
backend and drop the key field — it's a one-line change in
[`betting-frontend/src/api/predictionService.ts`](betting-frontend/src/api/predictionService.ts).
