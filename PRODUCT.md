# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences, with the demo deciding trade-offs:

- **Primary in practice: evaluators.** The project guide (Prof. Nancy Nadar, Dept. of Computer Engineering, DJSCE), viva examiners and paper reviewers watching a live walkthrough or demo video. Their job is to see, within minutes, that the graph, the partial replanning, the Risk Gate and the metrics are real and work as claimed.
- **Framed as: travellers.** The UI should read as a credible product for someone planning a trip and dealing with a disruption (delay, cancellation, storm). Their job is to plan a trip, approve what costs money or can't be undone, and trust that a disruption is handled without the whole plan being thrown away.

When the two pull apart, the demo story for evaluators wins, but nothing should look like a debug console to a traveller.

## Product Purpose

VoyageSync plans a trip as a typed graph of dependent tasks (flights, hotel, transfers, day plans, budget). When something breaks, it repairs only the tasks whose edge contracts actually break, acts on its own for low-risk changes, asks the traveller before anything irreversible or costly, and measures how precisely it replanned.

Success: an evaluator watching the demo can see which tasks were affected and why, sees that no booking happened without approval, and sees the replan measured against the B1 (full) and B2 (naive) baselines.

## Positioning

Three contributions carry equal weight, and the UI should make all three obvious:

1. **Contract-checked partial replanning.** Each edge carries a checkable contract (e.g. "arrival + 90 min ≤ hotel check-in cutoff"); invalidation spreads only across edges whose contract breaks. A 5 h delay regenerates the transfer, day 1 and the budget, and leaves the hotel alone.
2. **Risk-tiered action gate.** Every action is scored on reversibility, money at stake and user visibility: T0 auto, T1 auto + notify (with undo), T2 needs approval. Payment and cancellation are always T2; money is never spent in T0/T1; an unanswered approval is held, never auto-executed.
3. **Replan efficiency measured, not claimed.** Replan precision, recall, plan stability, latency and LLM/API cost, compared live with B1 and B2.

Single-service tools (Skyscanner, Booking.com, Expedia) and LLM travel agents (TravelAgent, APEC-Travel, TDAG) regenerate flat plans, have all-or-nothing autonomy, and score only the final itinerary.

## Operating Context

- Shown live at a viva/demo, on a laptop or shared screen, and in a recorded demo video; also read alongside the research paper (`VoyageSync_Reconstructed_Research_Paper.md`) and results reports.
- Demo script (README): plan Santorini from Mumbai, 14–19 Jun 2027, 4000 USD, Luxury, Food + Relaxation → approve the three T2 booking cards → simulate "Outbound flight delayed 5 h" → watch nodes turn red / amber / green while the hotel stays grey, T1 toast with Undo → simulate "Outbound flight cancelled" → T2 approval card with price difference → Replan metrics panel vs B1. Strategy can be switched to B2 naive or B1 full.
- Live updates stream over WebSocket (`/ws/trips/{trip_id}`); the last trip is restored on reload.

## Capabilities and Constraints

- **Stack (binding):** React 19 + TypeScript, Vite, Tailwind CSS v4, React Flow (`reactflow`), lucide-react icons. Future UI work stays on this stack.
- **Mock mode (binding):** the full demo must run offline with no API keys, on deterministic recorded/synthetic data and a mock LLM. Live mode (Open-Meteo, Frankfurter, OSRM, Duffel test mode, Geoapify, any OpenAI-compatible LLM) is optional and falls back to mock with a warning.
- Backend: FastAPI on port 8000; frontend dev server on port 5173 (`.claude/launch.json` has both).
- Existing UI surfaces (`frontend/src/components/`): trip goal form, task graph, disruption panel, approval cards, toasts with undo, metrics panel, itinerary / adaptive plan preview, upcoming trips, empty state.
- Bookings only ever go through the project's own sandbox after approval.
- Terminology: Task Dependency Graph (TDG), contract, node, edge, disruption, replan, Risk Gate, T0 / T1 / T2, approval card, B1 (full replan), B2 (naive replan), ablation, replan precision / recall, plan stability, unsafe-action rate.

## Brand Commitments

- Name: **VoyageSync**. Tagline in use: "A Dependency-Aware, Risk-Tiered Multi-Agent System for Adaptive Travel Planning."
- Team: Ashita Patel, Krupa Himte, Mahima Acharekar, Risha Deshmukh; guide Prof. Nancy Nadar; DJSCE, 2025-26.
- Existing assets: `frontend/public/favicon.svg`, `frontend/public/icons.svg`, `frontend/src/assets/hero.png`, architecture diagram `docs/voyagesync_architecture.png`. No formal logo or visual identity has been confirmed.

## Evidence on Hand

- Benchmark results, 160 scenarios (`eval/RESULTS.md`, `eval/results/`): vs full replan, 84 % fewer tasks regenerated at the same 100 % recall; replan precision 99.6 % vs 15.8 %; plan stability 88.8 % vs 31.0 %; 95 % fewer LLM calls; 89 % fewer API calls; 0 % unsafe-action rate (0 of 306 T2 actions executed without approval).
- Oracle agreement: 71/71 hand labels. Further reports: `eval/results_v2/METRICS_REPORT.md`, `eval/results_v3/heldout/HELDOUT_FINAL_REPORT.md`.
- Charts: `eval/results/*.png`.
- Not on hand, do not fabricate: user-study results (planned, 10–15 participants), testimonials, real-traveller usage, pricing.

## Product Principles

1. **Show the why, not just the what.** Every change after a disruption should be traceable to a broken contract on a specific edge.
2. **Untouched is a result.** What the system deliberately did not replan is as important to show as what it did.
3. **Nothing irreversible without a yes.** The approval moment must be unmistakable, with the option, price, what changes and why.
4. **Claims come with numbers.** Wherever the UI asserts precision or efficiency, it shows the measured comparison against the baselines.
5. **The demo always works.** Mock mode is a first-class path, not a fallback.
