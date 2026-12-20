# Clone mode: rebuild an existing website exactly

Use this when the task is **"copy this live page exactly"**, not "design something new". Goal: a faithful match of every section (padding, margin, type, colours, backgrounds, images, hover, motion, sticky, responsive).

Do **not** redesign or "improve". If something looks odd on the live site, copy it and tell the user.

## Fast and cheap by default

A first full-page run with 15 agents cost about 2 million tokens and still missed things. What works better:

1. **One inspector run per width gives the numbers.** Agents that re-measure the same page waste tokens. The inspector already captures decorations, arrows and the authored CSS.
2. **The main agent builds with a script** (`tools/build.mjs` helpers). Sections are small; one agent with the dump summary in context is faster than briefing 9 agents.
3. **Read the live CSS rules** the inspector returns (or the live Elementor `post-<id>.css`) instead of re-deriving numbers from boxes, then put them into **native Elementor settings** (Step 3).
4. **Use agents only for what is cheap and independent**: Assets + Copy (haiku). Parallel builders only for big pages (Step 1b).
5. **Compare with `diff-dumps.mjs`**, not with an agent reading two JSON files.

## Step 1 — Ask before doing anything (`AskUserQuestion`)

**Do nothing first:** no folders, no inspector run, no files, no agents until the questions below are answered. Ask even if the job looks the same as an earlier client; never assume. `AskUserQuestion` takes up to 4 questions at a time, so use a second round for the rest. Skip only what the user already said in this conversation.

1. **Which URL?** (also a dev/staging admin URL to compare against, if any).
2. **What do we build it with?** (recommend based on where it ends up)
   - **Elementor Pro** → **native** JSON: containers + widgets, styled through their own Style / Advanced controls and the Global Colors / Global Fonts (see "Native first" in Step 3). Pro widgets allowed (Nested Carousel, Nested Accordion, Motion Effects, sticky). Add an **HTML widget only when needed** (map/iframe embed, marquee markup). Never use `page_settings.custom_css`: the import does not carry it.
   - **Elementor Free** → native JSON, free widgets only. Sliders become an HTML widget (CSS scroll-snap + small JS); CSS goes in one HTML widget. Ask if the user imports into Free locally first (then use Free even if the final site has Pro).
   - **HTML / CSS / JS** → static `index.html + style.css + script.js` in `preview/<client>/home-live/`.
3. **Scope**: body only, or header + footer too? Which breakpoints must match?
4. **Where does it go?** (local import then copy/paste to the client's admin? who imports?)
5. **Read-only access** to the dev/admin site to compare? Always read-only.
6. **How to run it?** (default **Solo**)
   - **Solo (Recommended)**: main agent does everything. Cheapest and enough for most pages.
   - **Helpers**: haiku agent for Assets + Copy only, main agent builds.
   - **Parallel builders**: only for pages with 8+ sections (Step 1b). Faster, not cheaper.
7. **Model tier?** (only if helpers/parallel): **Cheap / Balanced (Recommended) / Best quality**. Show the roster table and let the user change rows.

8. **How should the JSON files come out?** (Elementor only)
   - **One file per section, plus the merged full page (Recommended)**: import or fix one section at a time.
   - **One full-page file only**.
   - **Per section only**.
9. **Is there a dev site to check first?** If yes, look at it read-only (Theme Builder, Saved Templates, Pages) before building, then ask:
   - **Header / footer:** replace the content of the existing templates, or import new ones?
   - **Repeating cards (services, vehicles, posts):** the live way (Loop Carousel / Loop Grid with the dev's loop template and pages), or static cards for now?

Never skip question 2: the output format is completely different.

## Step 1b — Helpers and parallel builders (optional)

Spawn agents only after the user chose it. Each agent starts with no context: give it the dump files, the files it owns and what to return (summary under 20 lines, details in its file). **No browser tools, no bash heredocs (use the Write tool), write only in its own folder.** Only the main agent talks to the user and uses the user's Chrome.

| Agent | Job | Cheap | Balanced | Best |
|---|---|---|---|---|
| **Assets + Copy** (one agent) | image/font list with URLs and sizes (never download or touch images); verbatim text + link URLs from the saved HTML or `inspect-site` `links[]`; to-confirm list | haiku | haiku | sonnet |
| **Section builder** (parallel, one per section, big pages only) | one section's Elementor JSON + CSS from the dump summary and `BUILD-BRIEF.md` | sonnet | sonnet | opus |
| **Fixer** (hard mismatches only) | layout/animation bugs | sonnet | opus | opus |
| **Main** | plan, brief, merge (`merge-elementor-sections.mjs`), compare (`diff-dumps.mjs`), final look, report | current | current | current |

There is **no Research agent**: the inspector is the researcher. Write a `BUILD-BRIEF.md` once (shared tokens, rules, the key names below); builders read it plus only their own section's slice of `summarize-dump.mjs` output.

Rules: one owner per file · shared tokens first · Assets+Copy before builders · rerun only the weak agent at the next model up.

## Step 2 — Inspect (read-only, one run per width)

**Check the dev site first** (read-only), before building:
- **Site Settings vs live:** Global Colors, Global Fonts (family, size, line height), body and H1–H6, breakpoints. Compare the kit CSS (`post-<kit id>.css`) of both sites and give the user a short "now → change to" table. Native settings that link to globals look wrong until this matches.
- **What the starter already provides:** if template, page or loop IDs match the live site, the live was built from that starter. A title bar, sidebar, header or footer may already exist (the page source lists every `data-elementor-id`): build only the page's own content, and feed the shared parts through their data fields instead of rebuilding them.
- A hosting warning page (for example a "technical domain" notice) can block headless tools: use the user's own Chrome instead of bypassing it.

```bash
node <skill>/scripts/inspect-site.mjs <url> 1912 _research/<client>/live/d-1912.json _research/<client>/live/d-1912
node <skill>/scripts/inspect-site.mjs <url> 1024 _research/<client>/live/t-1024.json
node <skill>/scripts/inspect-site.mjs <url> 390  _research/<client>/live/m-390.json _research/<client>/live/m-390
node <skill>/scripts/summarize-dump.mjs <dump> sections|text|decor|hover|motion   # short tables: read these, not the JSON
```

It captures: sections (padding, margin, bg, attachment), every text style, images (URL, shown size, natural size), backgrounds, **decorations and carousel arrows (position as % of parent, transform, authored CSS rules with media queries)**, sticky/fixed, hover rules, transitions, keyframes, breakpoints, carousels, Elementor motion settings, fonts, links.

Also save the live HTML + CSS into `_research/<client>/live/`, take screenshots at each width and **look at them**. The scroll probe is only a hint (Elementor sticky headers sit on an inner container): confirm sticky/parallax by scrolling the real page.

### What the numbers can lie about

- **Parallax:** a decoration's `transform: translateY(+150px)` (speed 3) or `+200px` (speed 4) at scroll 0 is the motion offset, and its measured `top` includes it. **Use the authored CSS rule or the bottom/left/right percent, never the measured top.** (Planets built from boxes sat far too low.)
- `text-align: end` and one-off hover values: verify by hovering the live page before trusting them.
- Natural size in the dump can be the scaled size; use the `srcset` file names.
- A hover that changes border width shifts the layout: check whether the live site really does that.
- A band that looks empty in the dump is often an iframe (map).
- Carousel `slides_to_show` in settings can differ from what renders: trust measurements at 1912 / 1024 / 390.

### Checklist (every section, every width)

Layout (height, padding, margin, gap, columns, z-index overlaps) · Type (family, size, line-height, weight, letter-spacing, transform, colour) · Colours · Backgrounds (image, size, position, **fixed/parallax**, overlay) · Images (URL, shown size, radius, border, shadow) · Decorations (percent positions, sizes, which widths hide them) · Hover (every `:hover` rule) · Motion (transitions, keyframes, autoplay, speed, parallax, marquee) · Sticky (header? floating buttons?) · Widgets (accordion timing, map) · Responsive (re-measure at each width) · Content (verbatim copy, links, alt text).

Rules: measure, don't eyeball · copy text verbatim into `copy/<client>/<page>.md` · **never generate, edit, crop, upscale or replace an image** (report low-res) · facts the page doesn't show (tracking phone, booking link, socials) go on a to-confirm list.

### Measure a component, do not guess it

For any component that is not a plain box (accordion, tabs, buttons, cards, menus) probe the live page with **`probe-selector.mjs`** in each state:

```bash
node <skill>/scripts/probe-selector.mjs <url> 1912 ".e-n-accordion-item" ".e-n-accordion-item-title" ".e-n-accordion-item-title-text" ".e-n-accordion-item-title-icon" ".e-n-accordion-item > .e-con" --click ".e-n-accordion-item:nth-child(2) > summary"
```

It prints box + computed styles per element (closed state, then the state after the click). Real example: the FAQ looked like "bordered items" but the live **item has no border or background; the question bar (the summary) is the pill** (1px gold border, 32px radius, #1A1A1A, padding 12/20, icon pushed to the right, margin 15px between items), the open or hovered bar turns #5D2789, and the first item is open on load. Guessing from a screenshot gave the wrong structure twice.

### Boxed sections break absolute decorations

If the section container is "boxed", Elementor wraps its children in `.e-con-inner` (1140px) and absolute widgets (stars, planets) are positioned against that box, so they land inside the cards. Live positions them against the full-width section. Native fix: copy the live container's Content Width (use Full Width when the live is full). Only if the live itself is boxed and still positions against the section, add `selector > .e-con-inner { position: static !important; }` to that one section and report it.

## Step 3 — Build

### A) Elementor JSON (Pro or Free)

- One folder per client: `elementor/<client>/` with `home/json/`, `header-footer/json/`, `style-code/`, `tools/`, and a `README-START-HERE.txt` in the user's language.
- **Generate JSON with a build script**, never hand-write thousands of lines. Validate every file parses.
- Native widgets + Flexbox Containers. Set container padding explicitly (Elementor default is 10px: set 0).

#### Native first (required for Pro, do not style with CSS)

A build styled through Custom CSS was rejected: the editor preview breaks and nobody can edit it.

- Every style goes into the widget/container **control** that produces it. Colours and fonts that the live takes from globals are linked with `__globals__` (`globals/colors?id=…`, `globals/typography?id=…`).
- **Custom CSS only** (a) where the live element itself has Custom CSS (the live CSS file marks it `Start custom CSS for …`), put back on that same element with `selector`, or (b) when no control exists. Report every leftover to the user.
- **Do not guess control names.** Open the dev editor (read-only, save nothing) and read `elementor.widgetsCache[type].controls` and the container controls: each lists the CSS it writes, so live CSS maps back to control names. Save that list under `_research/<client>/`.
- **Group switches:** a colour or image does nothing until its group is on (`background_background: classic` on containers, `background_a_background` / `background_b_background` on Flip Box, `typography_typography: custom`, shadow type), also when the value is a global. Missing this gives invisible sections and default-coloured boxes.
- Responsive values use the device suffix (`_laptop`, `_tablet_extra`, `_tablet`, `_mobile_extra`, `_mobile`), only on controls that are responsive.
- Fonts load only when a widget or a global names them.
- Free: there is no Custom CSS control, so native controls first and one HTML widget for the rest (`--mode free`).

- Decorations: absolute, anchored by **percent from the bottom/left/right** from the live CSS; hide at the widths the inspector shows.
- Theme Builder header/footer: separate templates, Display Conditions = a test page only until approved.
- Known traps: a site-wide rule forcing h1–h6 to the Secondary font with `!important` (set the global Secondary font, do not fight it); container `::before` oval; images width 0 in flex; Google fonts not loaded (name the font in a widget or global; in Free also `@import` in the style widget); changing Site Settings affects the whole dev site (ask first).

**Elementor JSON key names (real bugs from builder agents):**

| Right | Wrong (silently ignored) |
|---|---|
| containers: `css_classes` | `_css_classes` on a container |
| widgets: `_css_classes` | `css_classes` on a widget |
| nested-carousel slide: `slide_title` | `item_title` (that one is for nested-accordion) |
| nested-accordion `default_state`: copy the live page (`"expanded"` opens the first item, `"all_collapsed"` closes all). Probe it, do not assume | forcing one state for every site |
| absolute widget from bottom: `_offset_orientation_v: "end"` + `_offset_y` in `%` | `top` taken from a parallax-offset box |

Merge per-section files into one page (fixes the keys above, checks duplicate ids; its CSS options are for Free only):
```bash
node <skill>/scripts/merge-elementor-sections.mjs elementor/<client>/_build elementor/<client>/home/json/home-full.json "<Title>" --mode pro   # or --mode free
```

### B) HTML / CSS / JS

`preview/<client>/home-live/index.html + style.css + script.js + images/` (client images unchanged). Tokens on `:root`, `WHERE / WHAT IT DOES` comments, labelled `@media`. Vanilla JS for sticky header, carousel, accordion, marquee.

## Step 4 — Compare and fix (loop)

**Never say "done" or "matches" before this step.** Before the import, say plainly that it is untested. After it, measure **element by element** (box, font size/weight/family, colours, backgrounds, padding) on live and dev at the same width and list every difference; screenshots alone miss things.

1. Inspect the **built** page at the same widths.
2. `node <skill>/scripts/diff-dumps.mjs live.json built.json` prints only mismatches; read sections with `summarize-dump.mjs`. Fix numbers off by more than 1–2px.
3. Compare **behaviour**: hover every interactive element, scroll (sticky, parallax, reveals), carousel/marquee speed.
4. Side by side in the browser. For a dev site use the user's Chrome **read-only**; test fixes by injecting CSS into your own tab only, then put the verified fix in the source files.
5. Repeat for desktop, tablet, phone. A JSON-vs-JSON compare cannot see the rendered page: always finish in a real browser or with the user's screenshots.
6. **First check after the user imports: are the styles even there?** Run the inspector on the dev page and check `hover[]` has your class rules and `fontFaces` has your fonts. If not, the CSS did not load (that is a different problem from layout bugs).
7. Common misses: section not full width; container default padding; fixed background; decoration positions; hover ring; arrow position; slides per view; mobile menu/logo offsets; accordion opening the first item; stars/ratings that are not on the live page.

### Lessons from real runs (check these)

- **Drawn by CSS, not in the HTML:** stars, quotes and icons can live in `::before` / `::after`. Searching the markup finds nothing, so read computed pseudo-elements and look at a screenshot before saying "live does not have it".
- **Use the live site's real breakpoints** (read them from its CSS or Elementor settings), not 767px by habit. `hide_mobile` / `hide_tablet` can miss in-between ranges such as mobile_extra.
- **Loop Grid is empty:** posts may be missing, or filtered by a **custom taxonomy** (not `category`). A card title may come from a **custom field**, not the post title. Read the admin's real taxonomy slug and field name (read-only, with permission); never guess them.
- **Images shrunk on import:** a CDN on the live site (e.g. Cloudflare resizing) can hand the importing server a smaller file than a browser gets. Check wide images in the dev Media Library; if smaller, the user saves it from their browser (unedited) and uploads it. Never stretch it with CSS.
- **Many similar pages:** generate a WordPress import file (WXR) with terms, fields and featured-image URLs, import ONE as a test, check it, then the rest with different IDs and without the test item.

## Folders (many websites, one repo)

Every client gets the same folders under its own slug; shared code lives in the skill folder and in `elementor/_shared/lib.mjs` (new-client.mjs copies it there once; never copy it into a client folder). Create them with `node <skill>/scripts/new-client.mjs <slug> "<Client name>" <live url>`. Layout: see "Project folders" in this skill's README.

## Step 5 — Report (in the user's language, short)

Files to import and in what order · what matched at which widths, what was **not** checked · differences from live and why (Free vs Pro, srcset images, third-party widgets) · to-confirm list · nothing was saved or changed on the client's site; the user imports it · no commit/push/publish unless asked.
