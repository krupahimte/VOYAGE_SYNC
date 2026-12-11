---
name: VoyageSync
description: Dependency-aware, risk-tiered multi-agent travel planning. Only what breaks gets replanned.
colors:
  forest: "#163300"
  spruce: "#054d28"
  lime: "#9fe870"
  lime-hover: "#8fdc5e"
  cobalt: "#0047ab"
  cobalt-deep: "#0a2a7a"
  cobalt-wash: "#e7eefb"
  wine: "#8a1a3a"
  wine-wash: "#f6e6ec"
  mist: "#e2f6d5"
  obsidian: "#0e0f0c"
  charcoal: "#454745"
  slate: "#6a6c6a"
  pebble: "#868685"
  fog: "#e8ebe6"
  fog-soft: "#f3f5f1"
  paper: "#ffffff"
  hairline: "rgba(14, 15, 12, 0.12)"
  on-dark-soft: "#c9d8f4"
  alarm-red: "#cb272f"
  red-wash: "#fbe8e7"
  ochre: "#9a5800"
  ochre-line: "#d99a2b"
  ochre-wash: "#fcf1dc"
  signal-blue: "#0b4c72"
  blue-wash: "#e3eef5"
  edge-idle: "#b9beb5"
typography:
  display:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(3.25rem, 7.2vw, 5.75rem)"
    fontWeight: 900
    lineHeight: 0.88
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 4.6vw, 3.5rem)"
    fontWeight: 900
    lineHeight: 0.95
    letterSpacing: "-0.035em"
  title-heavy:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 900
    lineHeight: 1.15
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.012em"
  figure:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "-0.04em"
    fontFeature: "\"tnum\""
  lede:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "-0.006em"
    fontFeature: "\"calt\", \"cv11\""
  body-sm:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 500
    lineHeight: 1.5
  label:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.5
  tag:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.4
rounded:
  card: "10px"
  toast: "16px"
  large: "28px"
  pill: "9999px"
spacing:
  inline: "8px"
  stack: "12px"
  gutter-sm: "20px"
  panel: "28px"
  gutter: "32px"
  section: "64px"
  section-lg: "96px"
  container: "1200px"
components:
  button-primary:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.forest}"
    typography: "{typography.body}"
    rounded: "{rounded.pill}"
    padding: "11px 24px"
  button-primary-hover:
    backgroundColor: "{colors.lime-hover}"
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.forest}"
    rounded: "{rounded.pill}"
    padding: "11px 24px"
  button-secondary-hover:
    backgroundColor: "{colors.mist}"
  button-on-dark:
    backgroundColor: "{colors.forest}"
    textColor: "{colors.lime}"
    rounded: "{rounded.pill}"
    padding: "11px 24px"
  button-sm:
    typography: "{typography.label}"
    padding: "7px 16px"
  card:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.card}"
  panel:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.large}"
    padding: "{spacing.panel}"
  panel-fog:
    backgroundColor: "{colors.fog}"
    rounded: "{rounded.large}"
    padding: "{spacing.panel}"
  panel-dark:
    backgroundColor: "{colors.forest}"
    textColor: "{colors.paper}"
    rounded: "{rounded.large}"
    padding: "{spacing.panel}"
  input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.obsidian}"
    rounded: "{rounded.card}"
    padding: "12px 16px"
  chip:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.forest}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.pill}"
    padding: "8px 16px"
  chip-active:
    backgroundColor: "{colors.forest}"
    textColor: "{colors.paper}"
  tag:
    backgroundColor: "{colors.mist}"
    textColor: "{colors.forest}"
    typography: "{typography.tag}"
    rounded: "{rounded.pill}"
    padding: "4px 10px"
  segmented:
    backgroundColor: "{colors.fog}"
    rounded: "{rounded.pill}"
    padding: "4px"
  segment-active:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.forest}"
    rounded: "{rounded.pill}"
    height: "40px"
  task-node:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.forest}"
    rounded: "{rounded.card}"
    width: "auto"
  toast:
    backgroundColor: "{colors.cobalt-deep}"
    textColor: "{colors.paper}"
    rounded: "{rounded.toast}"
    padding: "14px 16px"
  nav:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.forest}"
    height: "64px"
---

# Design System: VoyageSync

## Overview

**Creative North Star: "The Untouched Branch"**

VoyageSync draws a trip as a graph and then proves, in color, how little of it had to change. The system is built to make one thing legible at a glance: which tasks broke, which were regenerated, which are waiting for a yes, and which were deliberately left alone. Everything else is quiet so those four states can shout. The mark says it in four shapes: a forest disc, a lime path of two repaired tasks, and one last node that stays white.

The voice is two-handed: cobalt carries the full-bleed dark bands (hero, approvals, footer, toasts) and deep forest green carries text, links and form ink, answered by one lime spark that means "do this next" or "this was just remade". Cherry wine is the third, purely decorative hand: the echo behind the hero headline, evening on the day timeline, and the disruption panel. Headlines are huge, black-weight and tracked tight, and section titles carry a lime echo offset down and right, the misregistered-print motif in miniature. Every control is a pill; surfaces stay flat with hairline rings, warmed by soft tint-to-white washes keyed to their role. The page reads top to bottom as the demo does: the promise and form, the plan, the live graph, the disruption and its measured result, then the approvals and the Risk Gate log.

It rejects the category defaults of travel software: soft beige brochure cards, stock beach photography, gradient heroes, and dashboards that look like a debug console.

**Key Characteristics:**
- Cobalt bands, forest ink, one lime spark, a cherry-wine accent, and a closed status set of red, ochre, lime and dashed blue.
- Inter 900 display headlines at near-1 line height; Inter 400 to 700 for everything operational.
- Pills for every button, chip, tag, segment and nav switcher; 10px for cards and inputs; 28px for large panels.
- Flat surfaces with 1px hairline rings and tint-to-white role washes (cobalt, wine, mist); cobalt, white and pale-cobalt bands mark sections.
- Untouched work stays white: the absence of color is a reported result.

## Colors

A cobalt-and-forest palette with exactly one bright accent, one decorative wine accent, and a small, strictly semantic status set.

### Primary
- **Forest Ink** (#163300): text voice. Navigation text, links, focus outlines, checkbox accents, form labels, active chips, the Risk Gate log icon disc and the regenerated tag.
- **Spruce** (#054d28): secondary dark green, used for the "online" status dots and as the hover partner of forest.

### Secondary
- **Lime Spark** (#9fe870): the single bright accent. As a fill: the primary action pill, the active segment, regenerated graph nodes, the toast Undo, T1 dots on the Risk Gate timeline, morning dots on the day timeline, and the Approvals icon disc. As ink on cobalt or forest only: the display headline, dark-panel headings, metric figures on cobalt tiles, on-dark outline buttons and the regenerated tag. As a text-shadow echo behind obsidian section titles. Hover deepens to #8fdc5e.
- **Cobalt** (#0047ab): the dark-band color. The hero band (`section#plan`), the Approvals panel (`.panel-dark`, with a lighter cobalt glow top right), the metrics "ours vs B1" tiles, the mark's disc and the wordmark. **Cobalt Deep** (#0a2a7a) for the footer, toasts and graph edge tooltips. **Cobalt Wash** (#e7eefb) for the nav switcher track, the sidebar and metrics panel washes, and the top of the live-plan band. Distinct in role from the status blue (#0b4c72, awaiting approval): cobalt never labels state.
- **Cherry Wine** (#8a1a3a): decorative only, never a status, fill for a control, or text color for body copy. The hero headline's echo (a copy set 0.06em down and right, hidden from assistive tech); "evening" on the day-card timeline (dots from 17:00, and the end of the lime-to-wine rail); the Simulate disruption panel (wine icon disc, **Wine Wash** #f6e6ec panel tint) and its chip hover (wine border, wine text, wine-wash fill); the hotel icon badge and stay card wash.
- **Mist** (#e2f6d5): pale green wash for default tags, the "ours" metric column, metric tiles, the within-budget summary and secondary-button hover.

### Tertiary (status set)
- **Alarm Red** (#cb272f, wash #fbe8e7): disrupted or failed nodes, broken edge contracts (dashed red edges), the disruption icon, invalid inputs, and a price increase on an approval card.
- **Ochre** (#9a5800 text, #d99a2b line, #fcf1dc wash): stale, meaning invalidated and waiting to be regenerated. Hot edges that are propagating staleness use the ochre line and animate.
- **Signal Blue** (#0b4c72, wash #e3eef5): awaiting approval, the T2 tier. Graph nodes waiting for approval get a dashed blue 1.5px border on white.

### Neutral
- **Obsidian** (#0e0f0c): headings and display type on light surfaces.
- **Charcoal** (#454745): body text.
- **Slate** (#6a6c6a): secondary text and meta lines (AA on white).
- **Pebble** (#868685): input and chip outlines.
- **Fog** (#e8ebe6): side panels, the live-plan band, segmented tracks, the nav switcher, dividers.
- **Fog Soft** (#f3f5f1): inset wells.
- **Paper** (#ffffff): the canvas, cards, panels, untouched nodes.
- **Hairline** (rgba(14, 15, 12, 0.12)): the ring around every flat surface and the nav underline.
- **On-dark Soft** (#c9d8f4): cobalt-tinted secondary text on cobalt bands (5.4:1 on cobalt).
- **Edge Idle** (#b9beb5): graph edges whose contract holds and is not under review.

### Named Rules
**The One Spark Rule.** Lime is the only bright color. As a fill it marks the next action, the chosen option, or something just remade (regenerated, T1, Undo); as ink it lives only on cobalt or forest; on white it appears only as the echo behind a section title, never as readable text.

**The Status Means One Thing Rule.** Ochre means only stale. Red means only disrupted, failed or a broken contract. Dashed blue means only awaiting approval (T2). Neither hue is borrowed for decoration, warnings or emphasis elsewhere.

**The White Is a Result Rule.** A task the replan did not touch stays white with a hairline border and a fog "Untouched" tag. Never tint untouched work to make the graph look busier.

## Typography

**Display, Body and Label Font:** Inter, self-hosted as a variable font (weights 100 to 900, latin and latin-ext subsets), falling back to ui-sans-serif, system-ui, sans-serif. Body text enables the contextual alternates and the open digit set ("calt", "cv11"); figures use tabular numerals.

One family carries the whole system. The contrast comes from weight and tracking: black weight with tight negative tracking for anything shouted, regular to semibold at near-default tracking for everything read.

### Hierarchy
- **Display** (900, clamp(3.25rem, 7.2vw, 5.75rem), line height 0.88, -0.04em): the hero promise only, in lime on the cobalt hero band over its cherry-wine echo (`.hero-echo`).
- **Headline** (900, clamp(2.25rem, 4.6vw, 3.5rem), 0.95, -0.035em): section titles such as "Your plan" and "Live plan", obsidian on light with a lime text-shadow echo at 0.045em (`.section-title`, also `.title-echo`).
- **Title Heavy** (900, 1.5 to 1.75rem, -0.03em): the form card title, Approvals, day numbers.
- **Title** (700, 1.25rem, -0.012em): panel titles such as "Simulate disruption" and "Replan metrics".
- **Figure** (900, 2.25 to 2.5rem, line height 1, -0.04em, tabular): proof numbers in the hero and metric tiles; money on approval cards uses the same weight at 1.125 to 1.375rem.
- **Lede** (400, 1.125rem, 1.5): the one paragraph under the display headline.
- **Body** (400, 1rem, 1.5, -0.006em): default reading text in charcoal.
- **Body Small** (500, 0.9375rem): chips, segments, nav links, table cells.
- **Label** (600, 0.875rem): form labels in forest; meta lines at the same size in slate weight 400.
- **Tag** (600, 0.75rem, 1.4): status and tier tags.

### Named Rules
**The Weight Is the Volume Rule.** Hierarchy comes from weight 900 versus 400 to 700, never from uppercase, letter-spaced eyebrows or a second typeface.

## Layout

A single scrolling page in a fixed order: hero band with the trip form, your plan, the live graph band, disruption beside metrics, approvals beside the Risk Gate log. Content sits in a centered 1200px container with 20px side gutters, widening to 32px from 640px.

- **Bands:** cobalt (hero), white (plan), a pale-cobalt-to-fog gradient (live plan) and cobalt deep (footer), so the page reads in color blocks rather than boxed widgets. Bands pad 64px vertically, 96px from 1024px.
- **Hero:** one column on small screens; from 1024px a fluid text column beside a 500px form card (540px from 1280px), with a 64px gap and the text column sticky.
- **Plan:** a fluid itinerary column beside a 320px sticky fog side panel from 1024px; two-up booking cards from 640px.
- **Workspace:** the graph spans full width in a 28px-radius white frame; the panels beneath pair up two-up.
- **Rhythm:** 8px inline gaps, 12px between stacked cards, 24 to 28px inside panels, 40 to 64px between major columns. The sticky 64px nav sets scroll-padding-top to 80px.

## Elevation & Depth

Flat by default. Surfaces separate by tonal bands and a 1px hairline ring, never by drop shadow. Within a band, panels carry a role wash: a gradient from a pale tint to white by 55% (`.panel-wash-cobalt` for metrics and flights, `.panel-wash-wine` for disruption and the stay, `.panel-wash-mist` for the Risk Gate log and transfers). Panels open with a 36px round icon disc (`.panel-icon`) in the role color. The graph canvas and the worked example sit on graph paper (`.graph-paper`, a 22px cobalt dot grid at 13%). Shadows are reserved for things that float over other content.

**Shadow Vocabulary:**
- **Ring** (`0 0 0 1px rgba(14, 15, 12, 0.12)`): every card, panel, graph frame and the graph controls.
- **Lift** (`0 10px 32px rgba(0, 0, 0, 0.15), 0 40px 40px rgba(0, 0, 0, 0.04)`): the trip form card sitting on the cobalt band, and toasts.
- **Float** (`0 6px 20px rgba(0, 0, 0, 0.08)`): the edge-contract tooltip in the graph.
- **Selected node** (`0 0 0 3px #163300`): a forest ring on the selected graph node.

### Named Rules
**The Hairline Rule.** An in-flow surface gets a hairline ring or a tonal band, nothing heavier. Lift is earned only by an element that overlaps another layer.

## Shapes

Three radii and nothing between them. Pills (9999px) for every interactive selector: buttons, chips, tags, segmented controls, the nav switcher, the graph zoom controls and the mark itself. Cards, inputs, graph nodes and metric tiles use 10px. Large panels, the form card and the graph frame use 28px. Toasts sit at 16px. Borders are 1px (inputs, chips, secondary buttons) or 1.5px (graph nodes and their legend swatches); dashing is reserved for awaiting-approval nodes, broken edges and the empty approvals well.

## Components

### Buttons
Confident pills that say exactly one thing.
- **Primary** (`.btn-primary`): lime fill, forest text, weight 600, 11px by 24px, pill. Hover #8fdc5e; press scales to 0.97; disabled at 45% opacity. Used for Create trip, Approve and Undo.
- **Secondary** (`.btn-secondary`): white with a 1px forest border and forest text; hover fills mist. Used for Reject and the Risk Gate log Undo.
- **On Dark** (`.btn-on-dark`): transparent with a 1px lime border and lime text on cobalt; hover is a 12% lime wash. Used for Approve all.
- **Small** (`.btn-sm`): 7px by 16px at 0.875rem.
- **Link** (`.btn-link`): forest, weight 600, 1px underline offset 3px, thickening to 2px on hover; white on dark bands.

### Chips
Pill toggles for disruption scenarios and preferences (`.chip`): white with a 1px pebble border, forest text at 0.9375rem weight 500, 8px by 16px. Hover turns border and text wine over a wine-wash fill (a scenario is a thing that breaks your plan); active or aria-checked fills forest with white text.

### Tags
Small pills (`.tag`, 4px by 10px, 0.75rem weight 600) that label state. Default mist on forest; `.tag-fog` for neutral tiers (T0, untouched); `.tag-cobalt` (white on cobalt) for counts; `.tag-blue` for T2; `.tag-red` for disrupted; `.tag-ochre` for stale; `.tag-dark` (lime on forest) for regenerated and live status.

### Segmented Control
A fog pill track with 4px padding holding equal-width pill options (`.seg-option`, 40px minimum height). The active option fills lime with forest text at weight 600; hover on inactive options shows a 60% white wash. Used for the re-planning strategy, travel style and accommodation.

### Surfaces
- **Card** (`.card`): white, 10px, hairline ring. Bookings, day plans, approval items.
- **Panel** (`.panel`): white, 28px, 28px padding, hairline ring. Disruption, metrics, Risk Gate log.
- **Fog Panel** (`.panel-fog`): fog, 28px, no ring. The trips and system status side panel.
- **Dark Panel** (`.panel-dark`): cobalt with a lighter cobalt radial glow top right, white text, lime headings, a lime icon disc. Approvals, holding white approval cards.

### Inputs
`.form-input`: white, 1px pebble border, 10px radius, 12px by 16px, obsidian text, slate placeholder. Hover darkens the border to charcoal; focus turns it forest with a 1px inset forest ring; aria-invalid turns border and ring red. Labels (`.form-label`) are forest at 0.875rem weight 600.

### Navigation
A sticky white 64px bar with a hairline underline: the cobalt mark and the "VoyageSync" wordmark in cobalt at weight 900, a pale-cobalt pill switcher of section links (hover fills white, text turns cobalt), and an engine-status tag with a spruce dot.

### Task Node (signature)
The graph's unit and the system's reason to exist. A 10px card with a 1.5px border, 12px text, a pill status tag and a tabular version number. Colors come from one shared status vocabulary: untouched is white with a hairline border; disrupted and failed are red wash with a red border; stale is ochre wash with an ochre border; regenerated is a lime fill with a forest border and a lime-on-forest tag; awaiting approval is white with a dashed blue border. Edges are idle gray, animated ochre while hot, and dashed red when their contract breaks. Status changes cross-fade over 0.5s.

### Toast (signature)
A cobalt-deep card, 16px radius, lifted, rising in over 0.45s. A semibold white title, on-dark-soft body, and for T1 actions a small lime Undo pill. Auto-dismisses after 6s, or 15s when undo is offered.

### Timeline (signature)
One rail, two uses. A 2px gradient rail down the left of a list with a 12px ring dot per item. On the itinerary day card (`.day-card`) the rail runs lime to spruce to wine and dots mark morning (lime ring), afternoon (spruce ring) and evening (wine fill). On the Risk Gate log (`.timeline`) the rail runs lime to cobalt and dots mark tier: T0 a pebble ring, T1 a lime fill, T2 a dashed blue ring, matching the awaiting-approval status.

### Hero Globe (signature)
The one ambient picture in the system (`HeroGlobe.tsx`, `.hero-globe`). A dotted Earth in orthographic projection, tilted 40° north and centred on the UK, drawn on a canvas behind the cobalt hero and dissolved into it with `mix-blend-mode: screen` and a radial mask (solid to 52%, gone by 72%). Land is hand-simplified continent outlines sampled into dots on a 1.8° equal-area grid, near-white at 10–40% opacity and brighter toward the disc centre; a 30° graticule at 9% and a pale rim give it volume, with a lighter-cobalt atmosphere glow. London is the hub: a lime dot with a slow pulse ring. Lime great-circle routes (42% opacity, lifted off the surface) run to Santorini, Kyoto, New York, Mumbai, Reykjavik and Cape Town, each with a small lime glow travelling along it and a white destination dot. It sways ±28° of longitude around the UK over roughly 90 seconds and fades in from a 12px blur over 1.6s. On desktop it sits low under the promise column (1000px, rising like a horizon below the proof figures, London clear of the form card); below 1024px it shrinks to 720px in the top-right corner at 70% opacity. With reduced motion it draws one still frame: no sway, pulse or travelling lights. Decorative and `aria-hidden`; it never carries data.

## Do's and Don'ts

### Do:
- **Do** keep lime fills to the primary action, the active segment, regenerated nodes and the toast Undo.
- **Do** leave untouched graph nodes white (#ffffff) with a hairline border and an "Untouched" tag.
- **Do** use ochre (#9a5800 on #fcf1dc) for stale and only for stale.
- **Do** use red (#cb272f) only for disrupted, failed or a broken contract, and dashed blue (#0b4c72) only for awaiting approval (T2).
- **Do** separate surfaces with a 1px hairline ring (rgba(14, 15, 12, 0.12)) or a tonal band.
- **Do** make every button, chip, tag and segment a pill (9999px).
- **Do** keep the section order: form, plan, live graph, disruption and metrics, approvals and the Risk Gate log.
- **Do** set shouted type in Inter 900 with negative tracking, and figures in tabular numerals.
- **Do** keep the hero globe the only ambient animation, behind content and decorative; keep London and its routes clear of the form card.

### Don't:
- **Don't** use lime as text on white or as a fill for counts, badges or decoration.
- **Don't** borrow ochre for warnings, offline states or non-refundable notices; it would read as stale.
- **Don't** add drop shadows to in-flow cards or panels; lift is for overlays and the hero form card only.
- **Don't** add uppercase, letter-spaced eyebrows or kickers above headings.
- **Don't** add gradients beyond the role washes, cobalt glows and globe atmosphere; no stock travel photography or beige brochure-style cards.
- **Don't** introduce a second typeface or a radius outside 10px, 16px, 28px and pill.
