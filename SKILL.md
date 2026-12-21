---
name: ashlar
description: Interview-first workflow for designing premium, non-generic website previews (HTML/CSS/JS) for any client or business. It first asks what brand material exists (full guidelines, logo only, or nothing), asks more and recommends options when material is thin, proposes clearly different design directions, drafts SEO/GEO/AEO-friendly copy with strict rules for client-only facts, then builds a calm, premium, mobile-first preview with tasteful motion and checks it with screenshots. Use this whenever the user wants a homepage or landing page design, design options or directions to show a client, a website mockup or preview, a redesign that "looks too similar" or "too generic", or says "make it more premium" — even if they don't say "skill" or "preview". ALSO use it in CLONE MODE when the user wants an existing website copied exactly ("copy/match this site", "gagayahin", same padding, margin, hover, motion, images) as Elementor JSON (Pro or Free) or plain HTML/CSS/JS.
---

# Ashlar

Builds website **design previews** (static `index.html` + `style.css` + `script.js`) that look like a real, premium company site, not a template, and gets there by **asking before building**.

The work happens in six phases. Do not skip ahead: the interview and the plan are where most quality comes from, and building before the user agrees wastes their time.

Talk to the user in their own language and register (if they write Taglish, answer in short simple Taglish). Files, code comments and page copy stay in the language of the site.

## Step 0: mode check (the very first question when the user types ashlar)

Before anything else, ask this as a real question. Never assume the mode, even when the user pastes a link (a link can be a reference or a site to copy):

> New design, or copy an existing live site exactly?
> 1. **New design** (a fresh direction; any site they paste is only inspiration)
> 2. **Clone** (copy a live site exactly: same padding, margin, hover, motion, images)

If **clone**: read `references/clone-existing-site.md` and follow it instead of Phases 1-2. It asks what to build with (Elementor Pro / Elementor Free / HTML-CSS-JS) and for the URL, inspects everything with `scripts/inspect-site.mjs`, builds (Elementor JSON or HTML), then compares and fixes until it matches. Phases 5-6 (check, report) still apply. Do not redesign in this mode. A clone is for the client's own site; never clone another company's branding as a new brand (logo, name, wording).

If **new design**: go on to Phase 1. New website? Run `scripts/new-client.mjs <slug> "<Name>" <url>` first so the folders match every other client (the folder layout is in this skill's README, "Project folders").

## Phase 1 — Interview (always first)

### Step 1: find out what brand material exists

Ask this first, because it decides how many other questions you need:

> What brand material do we have for this client?
> 1. **Full brand guidelines** (colours, fonts, logo rules, tone)
> 2. **Logo only** (no colours or fonts given)
> 3. **Nothing yet**

Then branch:

| Material | How much to ask | What you recommend |
|---|---|---|
| Full guidelines | Short round (3–4 questions). Follow the guidelines exactly. | Only layout/structure and motion. |
| Logo only | Medium round (5–7). Look at the logo file: note its colours, and whether it works on dark backgrounds (dark text or rings disappear on dark). | 2–3 palettes that sit well beside the logo (the logo colour can stay in the logo only), font pairings, ask for a white/reversed logo. |
| Nothing | Longer round (8–10), in two batches. | 2–3 full directions with names, palettes and fonts. Ask about the business's personality and the clients it wants. |

### Step 1b: inspiration (ask right after brand material, before the core questions)

Ask this as its own question, with these options:
1. **I have a URL or two** (user pastes links).
2. **I have an image or screenshot** (user shares one or more as a visual direction).
3. **Scout for me**: you search for **5 sites** that fit what the interview has told you so far (business, audience, feel) and the user picks one or more. Give each pick one line on why it fits. Never scout before you know the business. Follow **How to scout 5** below.
4. **No reference, go with the flow**: you propose from the interview answers only.

**How to scout 5** (a list of same-trade sites was rejected as "not modern and old"; this is the method that worked):
1. **Look outside the client's trade.** Trade, supplier and "best <trade> websites" lists are mostly dated. Search neighbouring fields where design is current: home tech, prefab and architecture, modern home services, consumer hardware, hospitality. A same-trade site only gets in if it stands beside those.
2. **Collect 12 to 16 candidates and look at every one** with `scripts/scout-shots.mjs` (contact sheets). Never recommend from a search result, a title or memory.
3. **Drop anything that looks dated:** icon rows, sliders, stock hero with a centred caption, cramped menus, default fonts, small images. Also drop sites that were blocked, blank or broken.
4. **Keep 5 that differ from each other** in hero, type and mood, so the pick tells you something. Avoid ones that lead back to the last client's look (check its `patterns-used.md`).
5. **Show a table:** link, and what to take from it for THIS client (structure and craft). Recommend a pair: one for structure or force, one for tone or explanation.
6. If all 5 are rejected, ask for one site they like from any industry, and say what you will change in the search. Do not send the same kind of list again.

Rules:
- **Measure every picked reference** with `scripts/probe-reference.mjs` and write a `teardown.md` before designing (see `references/quality-and-motion.md` section 5). Copy its craft, not only its idea.
- A reference is **input, not the answer**. After the user picks or shares one, do NOT start building and do NOT fill in answers yourself from the image.
- Keep asking the questions that are still open, **informed by the reference**: for example, ask which part of it they want (the type, the dark ground, the interactive product widgets, the motion, the layout) and how far to go. Show what you noticed in the reference and ask them to confirm or correct it.
- A reference is a mood and structure guide only. Never copy a real company's logo, name, wording or page 1:1 (unless this is clone mode, which is a different job).
- Open questions (business name, what they sell, who for) are asked as **plain chat questions**, not as a choice dialog. Use the choice dialog only when there are real options to pick from.
- Never state a fact about the client (name, business, what they sell) before the user has said it, even if it can be seen in the logo file or the folder name.

### Step 2: the core questions

Ask in **one batch** (4–6 questions; the animation-level question is always one of them), then follow up only on gaps. Use the `AskUserQuestion` tool when it exists (put your recommended option first, labelled "(Recommended)"). Otherwise use a short numbered list in chat, with your recommendation for each question.

Cover these, skipping anything the conversation or project files already answer:
1. **Business facts**: name, what they sell, location/areas, years trading, phone/email. Read any brief, CLAUDE.md or copy files first.
2. **Main action**: call, quote form, booking, buy.
3. **Pages and sections**: which page, and roughly how full. Clients usually want a full homepage (9–12 sections), not a hero and 2 sections.
4. **Copy source**: client copy provided? May you draft copy? May you fill gaps with **sample** content (reviews, stats, project names) so the preview looks finished?
5. **Photos**: real photos coming? If not, may you use free stock stand-ins (e.g. Unsplash), labelled as samples?
6. **Feel and references**: 2–3 words (e.g. calm, premium, bold), sites they like or hate, competitors.
7. **Constraints**: builder/platform later (Elementor, Webflow…), free plugins only, accessibility, deadline.
8. **Animation level (always ask, never assume)**: Quiet / Balanced (Stripe-like: looks normal, every detail high quality, built to convert) / High animation / Mixed (one signature moment, balanced elsewhere). Then where it may move (hero only, every section, hover only, numbers, photos) and what matters more: wow or conversion. Read `references/quality-and-motion.md` for the options table and wording, and recommend **Mixed** when the user is unsure.
9. **Build target**: Elementor Pro, Elementor Free, or plain HTML. For Elementor the rule is **native first** (see Phase 4); say which widgets will be an HTML widget and why.
10. **Reference sites**: already asked in Step 1b. Study what they picked or shared (reference teardown in `references/quality-and-motion.md` section 5) and ask only what is still open, such as which parts to take from it.

Only ask what changes what you build. A conventional default can be stated and used ("I'll use a quote form as the main action unless you say otherwise").

## Phase 2 — Direction plan (wait for approval)

Write a short plan for each direction (1 if the user asked for one, 2–3 if they want options). Each direction must differ in **structure and mood**, not just colour and font. Options that only swap colours read as "they look similar" to clients.

For each direction give:
- **Name + mood** in one line (e.g. "Limestone & Bronze: quiet, architectural, photo-led").
- **Palette** as tokens: dark, light, mid/lines, accent. One sentence on why it fits the trade and sits well beside the logo.
- **Fonts**: heading + body (Google Fonts), and why.
- **Hero type**: full-bleed photo, split, editorial text, etc.
- **Section list** in order, with light/dark rhythm.
- **Motion level**: the answer to question 8 (Quiet / Balanced / High / Mixed), what moves where, and the ONE signature moment if any.
- **Not reusing from the last build**: one line listing which patterns change (hero type, section order, heading style, list style, background rhythm, skeleton). Every client must differ in at least four. Read the last 2-3 clients' `_research/<client>/patterns-used.md` first, and never carry a reference-derived device (dark stage, connector diagram, joined card grid, story carousel, cursor glow, grid lines...) to a new client unless that client's own references call for it. Write this client's `patterns-used.md` after the build. See `references/quality-and-motion.md` section 3.

Proven starting points live in `references/directions.md`: they are **starting points, not templates**. Read `references/quality-and-motion.md` first, then adapt or replace them. If the last build for another client used the same skeleton, change it.

Then stop and ask: "OK ba ito / does this work, or change anything?" Build only after a clear yes.

## Phase 3 — Copy file first

Before coding, write `copy/<page>.md` (or the project's copy location) with every visible string. Read `references/copy-rules.md` for the full rules. The short version:

- **Client-only facts** (reviews, ratings, project names, stats, licence numbers, prices, timeframes, team, awards) are never invented as if real. Two options:
  - a visible `[PLACEHOLDER: …]` (default), or
  - **sample** content when the user allows it: marked `SAMPLE` in the copy file and in an HTML comment, with one small footer line saying "Design preview. Reviews, projects and figures are sample content." Never invent licence/ABN/registration numbers or memberships, even as samples.
- **Draftable copy** (headings, service descriptions, process, FAQ, CTAs, meta) is built only from known facts. Write it specific to this business and area, not generic.
- **SEO/GEO/AEO**: one H1 with service + area, question-style FAQ with the answer in the first sentence, the same name/phone/location written identically everywhere, SEO title ≤60 chars and meta ≤155.

Show the copy file and get a quick OK. If the user already approved the direction and said "go ahead", you can build right after writing it, but still say what is sample or placeholder.

## Phase 4 — Build

Read `references/build-guide.md` before writing code. It has the file layout, the code conventions and the premium checklist. Read `references/motion.md` for the animation and hover recipes, and for the bugs to avoid.

The essentials:
- One folder per direction: `preview/<client>/<page>-<letter>/index.html, style.css, script.js, images/` (`<client>` = kebab-case client name, e.g. `acme-plumbing`; this project holds many clients). Keep each client's other files in the same pattern: `copy/<client>/`, `_research/<client>/` (live-site downloads), `_shots/<client>/` (screenshots). Ask for the client name in Phase 1 if unclear.
- Every colour, font and size token on `:root`. One class prefix per direction (e.g. `le-`, `fo-`).
- Code a beginner can edit: a comment box above every part (`WHERE / WHAT IT DOES`), and every `@media` labelled ("ONLY ON PHONES").
- Mobile-first. No horizontal scroll at 360px. Buttons never cut off text. A sticky Call / main-action bar on phones.
- **Elementor target = native first.** Containers and native widgets (Heading, Text Editor, Image, Button, Counter, Icon List, Nested Tabs/Accordion) for everything the client may edit; styles in the widget's own controls, linked to Global Colors and Fonts. Use an **HTML widget only for what native cannot do** (an SVG diagram with callouts, a scan or pinned-scroll effect, a marquee), keep it to one self-contained piece per effect, prefix every class (e.g. `ms-`), and put a `WHERE / WHAT IT DOES` comment box at the top of its HTML, CSS and JS. Free works with the HTML widget (see `references/clone-existing-site.md` "Native first"); Pro adds Motion Effects, sticky and custom CSS. Design in plain HTML first, then translate section by section.
- **One piece at a time** when the user asks to study and enhance: finish the hero (3 small sketches that differ in concept, user picks) before the header, then products, and so on.
- Premium comes from **restraint**: generous spacing, few lines and boxes, large real photos, one accent, calm type. It does not come from added effects.
- Motion is subtle and happens once: the hero enters on load, blocks rise in on first view, photos unveil, a line draws, the FAQ opens smoothly, the header hides when scrolling down. Every animation is off under `prefers-reduced-motion`.
- If the logo has dark parts, keep it on light backgrounds (light header or a floating light bar). Never recolour or redraw a logo.
- Visible labels like "Sample photo" or "To confirm" make a preview look unfinished. Keep those notes in HTML comments and in the copy file unless the user wants them on the page.

## Phase 5 — Check it like a reviewer

Do not say "done" from code alone. Look at the result.

1. Screenshot at 1440, 1024, 768, 390 and 360 wide. `scripts/shot.mjs` takes real-viewport full-page shots (Node 22+ and Chrome/Edge). It scrolls slowly so reveal animations fire, and prints `scrollWidth` so you can spot horizontal overflow:
   ```bash
   node <skill>/scripts/shot.mjs file:///abs/path/index.html 1440 900 _shots/<client>/home-1440.png [maxHeight]
   ```
   If Node or Chrome is not available (e.g. Claude Desktop), ask the user to open the page and send screenshots, or describe what to check.
2. Confirm every animated block ends up visible (`scripts/probe-reveal.mjs` lists any `[data-reveal]`, `.reveal` or `[data-wipe]` element that never got `is-in`).
3. Read the screenshots against the premium checklist in `references/build-guide.md`, and fix what fails.
4. Run a copy audit: every visible string comes from the copy file, and nothing was added (watch for CSS `content:` text and decorative labels).

Full-page captures draw fixed headers and sticky bars in odd places. That is a capture artifact, not a bug. Check a top-of-page crop instead.

## Phase 6 — Report

Keep it short:
- the file link(s) to open;
- what was built (sections, direction, motion);
- what was checked (widths, overflow, reveal), and what was **not** checked;
- every SAMPLE / placeholder / "to confirm" item, and what is still needed from the client (real photos, white logo, real reviews, licence number…);
- an offer for the next step (another direction, push to git/hosting, a message to the client).

Do not commit, push or publish unless the user asks.

## Iterating on feedback

- "They look similar" → change structure and mood (section order, hero type, light/dark balance, heading style), not just colours.
- "Make it more premium" → remove before adding: fewer boxes, lines and labels; more space; bigger, better photos; calmer type; a refined header. Then add at most one or two quiet motions.
- "Less content" → add real sections (projects, reviews, why us, FAQ, areas), not filler text.
- Ask for higher-res photos (2400px+ for full-width) when images look soft.
