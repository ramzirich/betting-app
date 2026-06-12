# BetTracker — Frontend

AI-powered sports betting predictions UI. A user configures a match (sport, two
teams, date, optional notes, and which AI model to use); the app renders the
analyst model's expected outcomes as a gorgeous, risk-sorted breakdown of every
betting market.

Built with **React + TypeScript + Vite + Material UI**. Dark mode (neon purple on
black) is the default; a light mode (white + purple + teal) is one click away.

## Run it

```bash
cd betting-frontend
npm install
npm run dev      # http://localhost:5173
```

```bash
npm run build    # type-check + production bundle
npm run lint     # tsc --noEmit
```

## How it's organised

Styling for every component lives in a sibling `*.styles.ts` file (MUI `sx`
objects) so the JSX stays readable, per the design brief.

```
src/
  theme/            Colour palette, theme builder, dark/light ColorMode context
  data/             Hard-coded World Cup teams, sports, AI models, mock prediction
  types/            Prediction schema + normalized render types
  utils/            Risk→colour mapping, bet-key→label resolver, response normalizer
  components/
    layout/         AppHeader (theme toggle), EmptyState
    form/           MatchForm + reusable TeamSelect, ModelSelector
    results/        ResultsView = MatchHeader · TopPicks · TeamFormList ·
                    OddsNoteBanner · BetGrid → BetCard (+ RiskBadge, ProbabilityRing)
```

### Data flow

1. `MatchForm` collects `MatchFormValues` (teams, date, notes, model).
2. On submit, `App` calls `runPrediction()` which feeds the raw model response
   through `normalizePrediction()`.
3. The normalizer extracts each bet's key, resolves a human label (with real team
   names), classifies it into a category, and **sorts by risk ascending** (safest
   first — lower risk = higher chance to hit).
4. `ResultsView` renders the hero, safest picks, recent form, odds disclaimer, and
   the filterable grid of `BetCard`s.

### The live API call

The analyst prompt is the **system prompt** ([src/api/analystPrompt.ts](src/api/analystPrompt.ts));
the model's JSON response is the rendered output. On submit, `fetchPrediction()`
in [src/api/predictionService.ts](src/api/predictionService.ts) calls the chosen
provider directly from the browser:

- **Claude** → Anthropic Messages API (`claude-opus-4-8`, adaptive thinking, with
  the `anthropic-dangerous-direct-browser-access` header).
- **ChatGPT** → OpenAI Chat Completions API.

The user pastes a per-provider API key (stored in `localStorage` only, never sent
anywhere but the provider). The model emits a stream of separate JSON objects;
[src/api/parseAnalystResponse.ts](src/api/parseAnalystResponse.ts) extracts and
sorts them into the schema, which `normalizePrediction()` then renders.

> **CORS / keys:** calling these APIs from the browser exposes the key to the
> page and depends on the provider's browser-access support. For production, proxy
> the call through your backend — swap the `fetch` target in `predictionService.ts`
> and drop the key field; nothing else changes. The bundled `mockPrediction` stays
> available via **Load demo prediction**.

> Only **match expectations** are implemented for now. "Placed bets" is a planned
> second view and intentionally out of scope here.
