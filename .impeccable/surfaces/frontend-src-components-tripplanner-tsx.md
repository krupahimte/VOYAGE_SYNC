---
version: 1
slug: "frontend-src-components-tripplanner-tsx"
primary_target: "frontend/src/components/TripPlanner.tsx"
related_targets: ["frontend/src/components/TripWorkspace.tsx"]
---

# Surface: VoyageSync planner + live workspace (single page)

Scope: frontend/src (App, Layout, Navbar, TripPlanner and every component it renders). Redesign: replace the old warm-cream look entirely.
Mode: Operate, with a Persuade-weight opening band (the demo's first impression).
Audience/job: see PRODUCT.md. Evaluators at viva first, framed as a traveller product.
Constraints: React + Tailwind v4 + React Flow + lucide; mock mode; section order stays Form -> plan -> graph -> disruptions/metrics -> approvals/Risk Gate log. Demo labels may be refined but README flow must still read.

## Direction contract

THESIS: A travel plan that speaks with the confidence of a fintech money app: one deep forest-green voice, one lime spark for "do this next", huge block headlines. Refuses the category default of soft cream travel-brochure cards and stock beach photography.

OWN-WORLD: Forest ink (#163300) carries text, nav and dark bands; lime (#9fe870) only on the primary action, the active segment, and "regenerated" nodes; fog (#e8ebe6) panels on a white canvas, linen-mist (#e2f6d5) tints. Pills for every button, tab, chip, tag; 10px cards/inputs, 28px large dark cards. Inter 900 display tracked tight, Inter 400-700 for UI. Flat: hairline rings, no gradients. Status set: alarm red disrupted, ochre stale, lime regenerated, signal blue awaiting approval, fog untouched.

STORY: Visitor reads one shouted promise (only the broken part gets replanned), fills the trip form inside the band, sees the graph build, injects a disruption, watches red/ochre/lime propagate while the hotel stays untouched, approves T2 bookings, and reads the measured win over B1.

FIRST VIEWPORT: Full-bleed forest band under a white 64px nav. Left: lime display headline ~88px/0.85, two-line subhead in white, three inline proof figures from eval (99.6% precision, 84% fewer tasks, 0 unsafe actions). Right: white 28px-radius card holding the trip form's journey section (with budget), other preferences behind a disclosure, and the lime "Create trip" pill inside the 1440x900 fold as the only lime CTA.

FORM: Pinned whole: the world by the user's supplied reference style, the first surface by the user's confirmed answer. seed: none (pinned) "now i want it to be redesigned like a theme i saw of this design but customised according to our app" + first screen: "Big headline band" (a deep-forest band with a huge heavy headline and the trip form right under it).

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
