import type { RawPredictionResponse } from '@/types/prediction';

/**
 * Sample analyst-model response for Canada vs Bosnia and Herzegovina.
 * Used to render the results UI until the live API is wired in.
 * Mirrors the exact schema the model emits (one bet key per object + meta).
 */
export const mockPrediction: RawPredictionResponse = {
  oddsNote:
    'Verified market odds where available (Canada ML -120/-125, Under 2.5 -139, Jonathan David anytime scorer +185); all other odds are model-estimated fair-market decimal prices derived from the stated probabilities with a typical bookmaker margin — live books may vary by 5-15%.',
  teamaMatches: [
    { fixture: 'Canada – Republic of Ireland (friendly)', score: '1-1', date: '2026-06-05' },
    { fixture: 'Canada – Uzbekistan (friendly)', score: 'win', date: '2026-06-01' },
    { fixture: 'Canada – Tunisia (friendly)', score: 'draw', date: '2026 pre-tournament' },
    { fixture: 'Canada – Iceland (friendly)', score: 'draw', date: '2026 pre-tournament' },
    { fixture: 'Canada – Venezuela (friendly)', score: 'friendly window', date: '2025-11' },
    { fixture: 'Canada – Ecuador (friendly)', score: 'friendly window', date: '2025-11' },
    { fixture: 'Canada – Australia (friendly)', score: 'narrow loss (only defeat in ~12 months)', date: '2025-10' },
    { fixture: 'Canada – Wales (friendly)', score: 'draw', date: '2025-09' },
    { fixture: 'Canada – Romania (friendly)', score: '3-0', date: '2025-09-05' },
    { fixture: 'Canada – Guatemala (Gold Cup QF)', score: '1-1, lost on penalties', date: '2025-06-29' },
    { fixture: 'Canada – El Salvador (Gold Cup group)', score: 'win', date: '2025-06-24' },
    { fixture: 'Canada – Curacao (Gold Cup group)', score: '1-1', date: '2025-06-21' },
    { fixture: 'Canada – Honduras (Gold Cup group)', score: '6-0', date: '2025-06-17' },
  ],
  teambMatches: [
    { fixture: 'Bosnia – pre-tournament friendlies (Dzeko & Sunjic did not feature)', score: 'June camp', date: '2026-06' },
    { fixture: 'Bosnia & Herzegovina – Italy (UEFA playoff FINAL, Zenica)', score: 'won on penalties — qualified', date: '2026-03-31' },
    { fixture: 'Bosnia & Herzegovina – playoff semifinal', score: 'win', date: '2026-03-26' },
    { fixture: 'Austria – Bosnia & Herzegovina (WCQ Group H decider)', score: 'loss — finished 2nd, to playoffs', date: '2025-11' },
    { fixture: 'Bosnia & Herzegovina – Romania (WCQ Group H)', score: 'win', date: '2025-11' },
    { fixture: 'Bosnia & Herzegovina – Cyprus (WCQ Group H)', score: 'win', date: '2025-10' },
    { fixture: 'Bosnia & Herzegovina – Austria (WCQ Group H, home)', score: 'Group H campaign', date: '2025-09' },
    { fixture: 'Bosnia & Herzegovina – San Marino (WCQ Group H)', score: 'win', date: '2025-09' },
    { fixture: 'Bosnia & Herzegovina – Romania (WCQ Group H)', score: 'win', date: '2025-03' },
    { fixture: 'Bosnia & Herzegovina – Cyprus (WCQ Group H)', score: 'win', date: '2025-03' },
    { fixture: 'Trend marker', score: 'BTTS in 8 of last 9; 1-0-profile wins; runner-up to Austria', date: '2025-2026' },
  ],
  bets: [
    {
      teamAOrDraw: 81,
      risk: 2,
      odds: 1.18,
      description:
        "1X is the board's anchor: Canada lost once in ~12 months, are unbeaten in all four 2026 warm-ups, and play their first-ever home World Cup match in front of a sold-out Toronto crowd. Bosnia's identity is grinding 1-0s and shootout survival, so their realistic ceiling is a draw rather than beating a host. Kept from risk 1 by Canada's draw-heavy form, the likely absences of Davies and Bombito, and the unmodeled pressure of an 0W-0D-6L all-time World Cup record.",
    },
    {
      over35TotalCards: 62,
      risk: 4,
      odds: 1.55,
      description:
        'Tello carries one of the highest card rates among elite referees, meeting two high-pressing physical sides whose collision manufactures tactical fouls all match. Bosnia defending transitions against David/Buchanan/Millar turns recovery fouls into bookings, with Kolasinac vs pace a classic yellow matchup. The only deflator is showpiece leniency early — Tello\'s history says he books anyway.',
    },
    {
      teamAOver45Corners: 63,
      risk: 4,
      odds: 1.52,
      description:
        "Canada's clearest statistical edge: home territorial dominance, wide attackers, and a Bosnia block producing blocked crosses and deflections — previews explicitly framed burying Bosnia under corners as the game script. Rain at kickoff marginally inflates the count. Risk: an ultra-passive block forcing lateral recycling instead of byline situations.",
    },
    {
      teamAOver05Goals: 74,
      risk: 4,
      odds: 1.3,
      description:
        "Canada scored in 5 of their last 6 at home, David is the penalty taker against a box that concedes set-piece situations, and Bosnia's pressing donates chances rather than suffocating them. Historic-opener crowd energy lifts host shot volume early. The blank scenario is Canada's conversion weakness meeting a big Vasilj game — the pattern behind their six straight World Cup losses.",
    },
    {
      over15Goals: 61,
      risk: 4,
      odds: 1.57,
      description:
        "Bosnia hit BTTS in 8 of their last 9 and concede space behind their press; Canada score in nearly every home game — the second match goal is more likely than not. Not a runaway over: the market leans under 2.5 and Canada's warm-ups were a string of one-goal draws. The 0-0/1-0 grind is the threat side.",
    },
    {
      winnerTeamA: 52,
      risk: 5,
      odds: 1.83,
      oddsVerified: '-120 to -125 at US books',
      description:
        'Canada deserve favoritism: one defeat in a year, David in form, historic home crowd, and a Bosnia attack missing depth (Tabakovic doubtful, Dzeko 40 with a knock and no friendly minutes). Risk exceeds a normal home banker: 0-from-6 all-time at World Cups, no competitive match in nearly a year, 3 draws in 4 warm-ups, Davies and Bombito likely out — while Bosnia arrive hardened by eliminating Italy on penalties. The unbeaten year sets the floor; the draw streak caps the ceiling.',
    },
    {
      teamAOrTeamB: 72,
      risk: 5,
      odds: 1.33,
      description:
        "No-draw is suppressed because the strongest non-Canada-win outcome is the stalemate Bosnia's structure is built to bank, fed further by Canada's drawing habit. It clears 70% because home pressure plus Bosnia's late fragility usually finds a decisive goal, and Tello's penalty-friendly whistle adds a deadlock-breaker. Secondary to 1X, which buys the same Canada strength without draw exposure.",
    },
    {
      over85TotalCorners: 52,
      risk: 5,
      odds: 1.83,
      description:
        "Closer to a coin flip than Canada's team line because Bosnia's central counters through Dzeko/Bjaraktarevic cap their contribution at 2-4 corners, forcing Canada to clear 6-7 alone. Achievable in a chasing-the-breakthrough script, not guaranteed in a controlled 1-0. Prefer teamA over 4.5; take the total only at a good price.",
    },
    {
      teamBMostCards: 58,
      risk: 5,
      odds: 1.65,
      description:
        "Bosnia spend more minutes defending dangerous transitions where tactical fouls become Tello bookings, and their card-magnet profiles (Kolasinac vs Buchanan, Sunjic on compromised fitness) outnumber Canada's. Canada's exposure is mainly Eustaquio's counter-press fouls. The flip scenario — Canada fouling desperately while chasing a deficit — is the minority script.",
    },
    {
      draw: 27,
      risk: 6,
      odds: 3.5,
      description:
        "Above-baseline draw weight: Canada drew 3 of 4 warm-ups, Bosnia's group plan is banking exactly this point, and openers compress risk-taking on both benches. The 1-1 mechanism is precise — host dominates, converts once, concedes one transition or set piece. Value-only play; Canada's edge still resolves to a home win more often than not.",
    },
    {
      under25Goals: 56,
      risk: 6,
      odds: 1.72,
      oddsVerified: '-139 at US books',
      description:
        "Market and tactics align: Bosnia grind 1-0 profiles, Canada's 2026 output is one-goal performances, and this match decides second place behind Switzerland so neither coach chases. The over path is Bosnia's open BTTS data plus space behind their press if forced to chase with a 40-year-old striker. Genuinely split signal keeps it risk 6.",
    },
    {
      bothTeamsToScoreNo: 53,
      risk: 6,
      odds: 1.8,
      description:
        "Leans on Bosnia's undermanned attack, Crepeau's form after winning the No.1 shirt, and the sharp-money read of a clean low-event Canada win. Against: Bosnia's BTTS in 8 of 9 and Canada's weakened back line without Bombito and likely Davies. The deciding variable is which Bosnia shows — the trading press of qualifying or the conservative knockout version from the Italy tie; near coin-flip, slight lean no.",
    },
    {
      yellowCardsOver45: 50,
      risk: 7,
      odds: 1.9,
      description:
        "A half-step beyond the comfortable 3.5-cards line: opener-management and an early Canada goal removing Bosnia's desperation are both live deflators. The accumulation script — Kolasinac vs wing pace, Sunjic's compromised legs, Canada's counter-press triggering cynical fouls Tello punishes — supports it. Correlated add-on to the cards anchor, not standalone.",
    },
    {
      firstCardBefore30min: 55,
      risk: 7,
      odds: 1.74,
      description:
        'Both teams open press-first, opener adrenaline inflates early fouling, and Tello sets his disciplinary tone early rather than warning through the first half hour. The wide-channel duels are the likeliest flashpoints. The against-case is showpiece leniency — a minority pattern for this referee.',
    },
    {
      teamBOrDraw: 48,
      risk: 7,
      odds: 2.0,
      description:
        "X2 is carried almost entirely by the draw leg — Bosnia's structure targets this exact point and Canada's form is draw-heavy. The win leg adds little: beating a host on opening day with a knock-carrying 40-year-old as the focal striker is a multi-level upset. Playable only at generous odds.",
    },
    {
      teamBOver05Goals: 47,
      risk: 7,
      odds: 2.05,
      description:
        "Downside: weakest unit on the pitch (Bosnia's attack) against a motivated home defense, with a plan that may suppress their own xG for clean-sheet priority. Upside keeping it near 47: Canada's makeshift back line is vulnerable to direct balls and second phases where Dzeko remains elite, BTTS in 8 of 9, and rain inflating errors. One goal is coin-flip adjacent; two is a long shot.",
    },
    {
      bothTeamsToScoreYes: 47,
      risk: 7,
      odds: 2.0,
      description:
        "Stacks Bosnia's BTTS streak, end-to-end pressing sequences, and Canada's weakened spine. Stays under 50 because Bosnia's blunt undermanned attack vs an in-form Crepeau is the worst unit matchup in the game. Pair with over 1.5 if taken; conflicts with the market-favored clean-Canada script.",
    },
    {
      teamAOver15Goals: 40,
      risk: 7,
      odds: 2.4,
      description:
        "Requires the multi-goal conversion Canada's 2026 form hasn't shown against organized European defending — warm-ups were single-goal draws and Bosnia's block makes the second goal expensive. Conditional paths: David penalty plus open play, corner volume converting, or Bosnia chasing late and leaving 2-on-2s. Chase-the-rout play, not a core position.",
    },
    {
      over25Goals: 44,
      risk: 8,
      odds: 2.2,
      description:
        'Needs a Canadian rout against a defense engineered to prevent one, or goal-trading Bosnia\'s attack can\'t sustain. Live pathway is sequencing: early Canada goal, Bosnia forced out, transitions both ways after 60. Priced against by the market and both identities — upgrade in-play only if Canada lead inside 30 minutes.',
    },
    {
      winnerTeamB: 21,
      risk: 8,
      odds: 4.5,
      description:
        "Requires beating a co-host on opening day with the squad's worst-conditioned unit carrying the scoring burden. Genuine upset credentials exist — eliminating Italy under maximum pressure, a coherent Barbarez structure, Canada's 0-from-6 World Cup record and a year without competitive football. The path: one set piece or transition goal plus 60+ minutes of block defending — exactly their identity, still the clear minority outcome.",
    },
    {
      jonathanDavidAnytimeScorer: 35,
      risk: 8,
      odds: 2.85,
      oddsVerified: '+185 at US books',
      description:
        'David (39 international goals) is the reference point for everything Canada do, the penalty taker under a penalty-friendly referee, and the most-fouled striker profile feeding his own set-piece supply. The against-case is the team-wide one: Canada\'s conversion drought in warm-ups and Bosnia\'s box built to deny the central striker clean looks. Best single-scorer angle on the board, priced fairly.',
    },
    {
      mostFoulsPlayer: 'Sunjic/Memic (BIH) lead; Eustaquio leads Canada; Buchanan and David most fouled',
      risk: 8,
      odds: 'player-prop markets, typically 3.00-6.00 per named leader',
      description:
        "Bosnia's central destroyers absorb Canada's heaviest attacking traffic, making Sunjic (on compromised legs late) or Tahirovic/Hadziahmetovic the natural foul leaders. Eustaquio's counter-press brief is Canada's foul engine cutting the first pass toward Dzeko. Most-fouled points at Buchanan in isolation vs Kolasinac and David backing into center backs — high variance regardless of clean logic.",
    },
    {
      'correctScore1-0': 18,
      risk: 9,
      odds: 6.0,
      description:
        'The modal script: home control, heavy corner count, one converted chance (David likeliest), Bosnia compact and never committing numbers — matching both one-goal identities and the under-2.5 lean. Small-stake satellite only around the 1X and cards anchors.',
    },
    {
      'correctScore1-1': 14,
      risk: 9,
      odds: 6.5,
      description:
        "The strongest alternative given Canada's draw streak and Bosnia's BTTS pattern — host dominates, converts once, concedes a single transition or set piece. Also the precise result Bosnia's group strategy is engineered to produce in Toronto.",
    },
    {
      'correctScore2-0': 12,
      risk: 9,
      odds: 8.0,
      description:
        'The late-second-goal script: Canada lead, Bosnia pushed higher after 70 minutes, and a penalty, corner or counter doubles the margin behind a Crepeau clean sheet. Correlates with the teamA corners and Bosnia most-cards positions.',
    },
    {
      'correctScore2-1': 10,
      risk: 9,
      odds: 9.5,
      description:
        "The open-game branch: Canada win but Bosnia's press and Canada's weakened back line produce a consolation or early trade. The score most consistent with Bosnia's BTTS data while preserving the home-win base case.",
    },
  ],
};

/** Default teams that the mock data describes, used to label the demo. */
export const mockTeams = { teamA: 'Canada', teamB: 'Bosnia and Herzegovina' };
