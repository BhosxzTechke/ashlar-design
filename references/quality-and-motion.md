# Quality bar, animation level, and not looking templated

Read this in Phase 1 (to ask the animation questions) and again in Phase 2 (to write the plan).
Origin: a client preview was rejected for "feeling like every other site we make: the same fixed pattern, normal, not premium".

## 1. Ask the animation / quality questions (Phase 1, in the same batch as the core questions)

Never assume the animation level. Ask these three, with a recommendation each. Use short plain language; the user may answer in their own language.

**Q-A. How much animation?** (the single most important style question)
| Option | What it means | Typical fit |
|---|---|---|
| **Quiet** | Almost no motion. Hover states and one soft fade-in. Fast, calm, trust first. | Trades, clinics, B2B, legal |
| **Balanced (Stripe-like)** | Looks normal and clean at first glance, but every detail is high quality: perfectly set type, subtle hover, a few purposeful motions (number count-up, one signature graphic, smooth scroll reveal). Built for conversion. | Most service and product sites |
| **High animation** | Scroll-driven chapters, pinned stages, product that follows the scroll, custom cursor effects. A statement site. | Product launches, luxury, portfolio |
| **Mixed** | High animation in ONE hero or signature section, balanced everywhere else. | Recommended default when unsure |

**Q-B. Where may it move?** (multi-select) hero only · every section · only on hover and buttons · numbers and counters · images and product photos · none on text.

**Q-C. What matters more: wow or conversion?** Wow first (portfolio, launch) · Conversion first (clear next action, forms, trust) · Balanced. Conversion first means: one clear action per screen, proof near the action, no motion that delays reading, forms and buttons never animate away.

Then record the answers in the direction plan under **Motion level**. If the user cannot choose, show the table above and recommend **Mixed** (one signature moment + balanced rest).

## 2. What "high quality, not AI slop" means (checklist for every build)
- Type does the work: one strong heading style, large, tight tracking, a second weight or a muted tone for emphasis (Stripe sets a dark first sentence and a grey second sentence in one heading). Not gradient text, not 4 font sizes in one block.
- Real structure from the product or story. Stats, proof and product details are specific numbers or facts from the client, never "10x faster".
- Whitespace and alignment on one grid; few boxes; hairlines only where they separate meaning.
- One accent colour, used for action and emphasis only.
- A signature visual that only this client has (a product cutout, a diagram of the product, a generated-looking-but-real data graphic). Not stock gradient blobs.
- Hover and focus states on everything clickable. Motion has a purpose: it explains (scan, reveal, count) or confirms (hover), never decorates.
- Banned: purple-blue gradient backgrounds, glass cards with blur everywhere, emoji or clip-art icons, "Unleash / Elevate / Seamless" copy, three identical feature cards in a row as the only layout, floating blobs, loops that never stop.

## 3. Do not repeat the last build (anti-template rule)
The recipe in `directions.md` and `build-guide.md` is a starting point, not a layout. Every client must differ from the previous client in at least FOUR of these:
1. hero type (centred product / split / editorial text / pinned scroll stage / diagram)
2. section order and count
3. heading treatment (case, weight, one-tone vs two-tone, label above or none)
4. how lists are shown (rows / cards / marquee / tabs / grid of objects / timeline)
5. background rhythm (alternate / one continuous dark / one continuous light / full-bleed image moments)
6. signature motion
7. layout skeleton (sticky left heading + right content is allowed in at most ONE section per page)
8. reference-derived devices (e.g. dark rounded hero stage, layered product window, connector diagram into cards, joined 1px card grid, story carousel, cursor glow, visible grid lines, bold-lead captions): a device learned from one client's reference is NOT carried to the next client unless that client's own references call for it

Before building, write one line: "Not reusing from last build: ..." and list what changes.

**Patterns log (stops learned craft from becoming a template):** every client keeps `_research/<client>/patterns-used.md`: the hero type, section skeleton, heading system, card style, signature motion, palette mood and every reference-derived device used, plus which reference each came from. Before Phase 2, read the patterns logs of the last 2-3 clients (other folders under `_research/`) and make sure the new plan differs in at least four levers and reuses no device unless this client's references ask for it. Different references must lead to different sites: start from THIS client's product, audience and references, and only then look at the craft notes.

Patterns that came to feel stuck and must not be the default: eyebrow label + H2 on every section, sticky left heading with right column, hairline numbered rows, alternating two background colours, rounded white card for forms.

## 4. Motion recipes by level
Quiet: `motion.md` sections 2, 8, 9 only.
Balanced: add count-up (JS or the Elementor Counter widget), one line-draw, photo unveil on the hero image, smooth FAQ.
High / signature: pick ONE of these per page and build it fully, do not stack all of them:
- **Scan reveal**: a bright line sweeps the product (CSS `@property --m` + `mask-image`), then labels and callout lines draw in. Fits authenticity or technical products.
- **Pinned showroom**: a `position: sticky` stage inside a 300-400vh track; JS maps scroll progress 0..1 to transforms. Add a `window.__apply(p)` helper for screenshots. Static final state under reduced motion.
- **Monolith**: oversized product, brand word behind it, cursor tilt (3D) and a switch between two products.
Always: reduced-motion fallback, nothing hidden without JS, motion never blocks the main action.
Screenshots cannot show motion: say what was not checked and ask the user to scroll the page.

## 5. Study before designing (reference teardown)
When the user gives reference sites, **measure them, do not eyeball them**. Copying the idea of a reference (for example "an app window with a floating panel") without its craft produced two rejected rounds in a test run; measuring it got approval in one.
1. Run `node <skill>/scripts/probe-reference.mjs <url> _research/<client>/refs/<site>-teardown/<site>` (1440 wide by default). It saves a 2x screenshot, every first-screen element's computed style, and a summary with the **type ladder** and every **decorated surface** (fills, borders, radii, shadows, masks, gradients, opacity).
2. Read the screenshot with the summary and write `teardown.md` in the same folder: hierarchy (how big is the headline compared with the visual), how the hero visual is layered, the UI type ladder, controls, icons, the content, motion, and "what to take for this client". Structure and craft only: never names, logos, icons, wording or features the client has not confirmed.
3. Write down the **structure** of each section (what it is for), not the colours. Static captures do not show scroll motion: name that limit. Some sites block headless browsers; then ask the user for screenshots.

### What usually makes a product-led hero feel premium (only when this client's references are product-led; check the reference for these)
- Hierarchy flipped: a modest headline (often 40-60px, left aligned) and a very large product visual that takes most of the first screen.
- The product visual is built in layers: ghost frames stacked behind it, a soft glow shadow in the page colour, a 1px border at low opacity, a corner "shine" (a border masked by a radial gradient), light grain, an inner panel with its own faint corner highlight, and a bottom fade that dissolves it into the page.
- Inside the visual: chrome (rail, sidebar) dimmed to about 80% so the main content leads; small UI type (12-13px) on a four-step grey ladder; a 16px line icon in front of almost every label; 0.5px hairline rings instead of borders; colour only on one or two small tiles.
- Specific, written content (a real-sounding paragraph, people, dates, linked documents) instead of placeholder bars, all marked SAMPLE in the copy file.
- One working element on top (a composer, panel or palette) that rises in, plays a short demo once, then is the visitor's to use.
On a light site this works well as a dark, rounded stage inset from the page edges, paired with a dark footer.

### What made measured references feel designed (principles, NOT a recipe)
Read these as questions to ask about THIS client's own references, never as a checklist to apply. Each item came from one measured site; most clients will need different devices. Use one only when this client's references, product and audience point to it, and record it in the client's patterns log (section 3).
- One heading system for every section (same size, same two-tone treatment, same alignment).
- Diagrams that connect to the content under them (lines that run into the cards), so the layout tells one story.
- Joined multi-card containers with 1px gaps instead of separate floating cards; each card a small scene or a working widget, fading at its edges; captions with a bold lead.
- Proof as story cards (art + logo + one-line result + link) in a carousel that runs past the column edge, with a split header (heading and link left, short text right).
- Small life: link arrows that grow on hover, a glow that follows the cursor on cards, lines that draw in, a dot that travels along a line. Always off under reduced motion.
- A visible grid: thin vertical lines at the column edges and a hairline between sections.
- When there are no client photos, draw the art as product UI over colour washes; never generate images.
- Measure two references when one site gives structure and another gives proof or motion, and take different things from each.
Then make 3 small sketches that differ in concept, one hero each, and let the user choose before building the page. Piece by piece: finish one piece (hero, header, products, authenticity...) before the next.
