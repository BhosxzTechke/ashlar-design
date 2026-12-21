# Ashlar: interview-first website design skill for Claude

**Premium, non-template website previews, built the way a real designer works: ask first, measure the references, then build and check.**

Ashlar is an [Agent Skill](https://docs.claude.com/en/docs/agents-and-tools/agent-skills/overview) for Claude. You describe a client or a business, Claude interviews you, proposes a direction, writes the copy, builds a static HTML/CSS/JS preview (or Elementor JSON), and checks it with real screenshots before it says "done".

It has two modes:

| Mode | Use it when | What you get |
|---|---|---|
| **Design mode** | You need a new homepage or landing page, design options to show a client, or a redesign that "looks too generic" | A piece-by-piece preview (hero, header, footer, section order, then the full page) |
| **Clone mode** | You need an existing live page copied exactly (spacing, hover, motion, images) | Elementor JSON (Pro or Free) or plain HTML/CSS/JS that matches the live site |

---

## What makes it different

| | |
|---|---|
| **Interview first** | It asks before it builds: new design or clone, brand material, inspiration, main action, pages, copy, photos, animation level, build target. It never assumes facts about your client. |
| **Measures references** | When you pick a reference site, it measures it (type sizes, colours, borders, shadows, masks, fades) with a headless browser and writes a teardown. It copies the *craft*, never the logo, name or wording. |
| **Anti-template** | Every client must differ from the last ones in at least four "levers" (hero type, section order, heading style, lists, background rhythm, motion, skeleton, reference-derived devices). A per-client `patterns-used.md` log keeps learned tricks from turning into a new template. |
| **Honest copy** | Client-only facts (reviews, prices, licence numbers, stats) are never invented. They become `[PLACEHOLDER]` or clearly marked `SAMPLE` content. SEO, GEO and AEO rules are built in. |
| **No AI images** | It never generates, edits, crops or upscales website images. Without photos it draws the visuals as product UI and CSS. |
| **Piece by piece** | 3 options for the hero, then 3 headers, 3 footers, 3 section orders. You pick each one. The full page comes last. |
| **Checks like a reviewer** | Screenshots at 1440, 1024, 768, 390 and 360, horizontal-overflow check, every animated block checked, copy audit. It tells you what it did *not* check. |
| **Calm motion** | You choose Quiet, Balanced, High or Mixed. Every animation turns off under `prefers-reduced-motion`. |

---

## Install

### What you need
- **Claude Code** (CLI, desktop app or IDE extension). The skill also loads in other Claude apps that support custom skills, but the screenshot and measuring scripts need a computer with Node and a browser.
- **Node.js 22 or newer** (the scripts use the built-in `fetch` and `WebSocket`).
- **Google Chrome, Microsoft Edge or Chromium**. Found automatically on Windows, macOS and Linux. If yours is somewhere else, set `CHROME_PATH`:
  ```bash
  # macOS / Linux
  export CHROME_PATH="/path/to/chrome"
  # Windows (PowerShell)
  $env:CHROME_PATH = "C:\Path\To\chrome.exe"
  ```

### Option A: for all your projects (personal skill)
The folder must be named `ashlar` (the same as the `name` in `SKILL.md`).

```bash
# macOS / Linux
git clone https://github.com/BhosxzTechke/ashlar-design.git ~/.claude/skills/ashlar

# Windows (PowerShell)
git clone https://github.com/BhosxzTechke/ashlar-design.git "$env:USERPROFILE\.claude\skills\ashlar"
```

No git? Click **Code → Download ZIP**, unzip it, rename the folder to `ashlar` and move it to `~/.claude/skills/` (Windows: `C:\Users\<you>\.claude\skills\`).

### Option B: for one project only
Put the folder at `<your-project>/.claude/skills/ashlar/`. Anyone who opens that project with Claude Code gets the skill.

### Option C: other Claude apps
Zip the folder so that `SKILL.md` is at the top of the zip, then upload it where your Claude app lets you add custom skills. The interview, direction, copy and build steps work there; the screenshot scripts need Node and a browser.

### Check it works
Start Claude Code in a project folder and ask:
```
What skills do you have? 
```
`ashlar` should be in the list. Or just ask for a homepage design and it starts the interview.

---

## How to use it

Say what you need in plain words. For example:

```
Design a homepage for a roofing company in Brisbane. Give me options to show the client.
```
```
Use ashlar. I want a SaaS landing page that feels like linear.app, with clickable widgets instead of images.
```
```
Copy this page exactly as Elementor Free JSON: https://example.com/
```

Claude will ask its questions first. Open questions (name, what they sell) are plain chat; choices come as a short list with a recommendation.

### Useful things to say
| Say | What happens |
|---|---|
| "Scout 5 reference sites for me" | It looks at 12 to 16 modern sites, mostly outside your trade, drops the dated ones and shows you 5 to pick from |
| "Make it more premium" | It removes before adding: fewer boxes, more space, calmer type, then one or two quiet motions |
| "They look similar" | It changes structure and mood (hero type, section order, rhythm), not only colours |
| "Measure this section of <url>" | It runs the probe on that section and writes a teardown |
| "It feels not alive" | It measures how the reference tells a story per section and rebuilds with working details |

---

## The flow

```mermaid
flowchart TD
    A([User asks for a website design]) --> B{Step 0: new design or clone?}
    B -- Clone --> C[Clone mode: build target, URL, inspect-site.mjs, build, compare and fix] --> R
    B -- New design --> D[Step 1: brand material?<br/>full guidelines / logo only / nothing]
    D --> E[Step 1b: inspiration?<br/>URL / image / scout 5 sites / none]
    E --> F[Measure each picked reference<br/>probe-reference.mjs + teardown.md]
    F --> G[Step 2: core questions<br/>business facts, main action, pages, copy, photos,<br/>animation level, build target]
    G --> H[Phase 2: direction plan<br/>palette, fonts, hero, sections, motion,<br/>what changes from the last clients]
    H --> I{User says yes?}
    I -- Change --> H
    I -- Yes --> J[Phase 3: copy file first<br/>PLACEHOLDER and SAMPLE marked]
    J --> K[Phase 4: build piece by piece<br/>3 heroes, 3 headers, 3 footers, 3 section orders,<br/>then the full page]
    K --> L[Phase 5: check<br/>screenshots at 5 widths, overflow, reveal, copy audit]
    L --> R[Phase 6: report<br/>files, what was and was not checked,<br/>samples, what the client still owes]
```

It stops and waits for you twice: after the direction plan and after the copy file. Nothing is committed, pushed or published unless you ask.

---

## Project folders

The skill keeps every client in the same layout, so many clients can live in one project. Create them with:

```bash
node <skill>/scripts/new-client.mjs acme-plumbing "Acme Plumbing" https://acme.example/
```

```
preview/<client>/<page>-<letter>/   index.html, style.css, script.js, images/   (the previews)
copy/<client>/<page>.md             every visible string (the only source of page text)
_research/<client>/live/            measurements of the client's live site (clone mode)
_research/<client>/refs/            reference teardowns (probe output + teardown.md)
_research/<client>/patterns-used.md what this build used, read before the next client
_shots/<client>/                    screenshots
elementor/<client>/                 Elementor JSON, build script, README for importing
elementor/_shared/lib.mjs           Elementor helper kit (copied once by new-client.mjs)
```

---

## Scripts

All scripts are read-only towards websites: they never click "save", submit forms or log in.

| Script | What it does |
|---|---|
| `scripts/new-client.mjs` | Creates the client folders above (never overwrites a file) |
| `scripts/scout-shots.mjs` | Screenshots candidate reference sites (3 scroll positions each) into contact sheets, so every site is looked at before it is recommended |
| `scripts/probe-reference.mjs` | Measures the first screen of a reference site, or any section with an anchor text: 2x screenshot, every element's computed style, a type-ladder and surfaces summary |
| `scripts/shot.mjs` | Real-viewport full-page screenshot, scrolls slowly so reveal animations fire, reports horizontal overflow |
| `scripts/probe-reveal.mjs` | Lists any animated block that never became visible |
| `scripts/inspect-site.mjs` | Clone mode: dumps sections, text styles, images, hovers, transitions, breakpoints, fonts of a live page |
| `scripts/probe-selector.mjs` | Clone mode: computed styles of one selector, including hover and pseudo-elements |
| `scripts/summarize-dump.mjs`, `scripts/diff-dumps.mjs` | Clone mode: summarise a dump, compare live against your build |
| `scripts/merge-elementor-sections.mjs` | Joins per-section Elementor JSON into one importable page (Pro or Free mode) |
| `scripts/lib/elementor-kit.mjs` | Small helpers for generating Elementor JSON |

Examples:
```bash
node <skill>/scripts/scout-shots.mjs _research/acme/scout first=https://example.com second=https://example.org
node <skill>/scripts/probe-reference.mjs https://example.com _research/acme/refs/example-teardown/example
node <skill>/scripts/probe-reference.mjs https://example.com _research/acme/refs/example-teardown/pricing 1440 1000 "Simple pricing"
node <skill>/scripts/shot.mjs file:///abs/path/preview/acme/home-a/index.html 1440 900 _shots/acme/home-1440.png
```

---

## Built-in rules

- **References are mood and structure only.** No copied logos, names, wording, illustrations or features the client has not confirmed. It will not build a page that impersonates a real company.
- **No invented client facts.** Reviews, ratings, prices, licence or registration numbers, stats and awards are placeholders, or `SAMPLE` content you allowed. Samples are never published as real and never go into review schema.
- **No AI-made website images.** Real photos come from the client; stand-ins are labelled as samples.
- **Read-only on live and dev sites.** It inspects; you import.
- **Accessibility basics.** Keyboard alternatives for drag, visible focus, labels on widgets, reduced-motion fallbacks, no horizontal scroll at 360px.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `No Chrome/Edge found` | Install Chrome or Edge, or set `CHROME_PATH` (see Install) |
| `WebSocket is not defined` | Update Node to version 22 or newer |
| `anchor text not found` (probe) | Use the exact start of a heading on that page; some sites split text into many spans, so try a shorter phrase or a nearby heading |
| A site returns a blank or blocked screenshot | Some sites block headless browsers. Send Claude your own screenshots instead |
| The skill does not start | Check the folder is named `ashlar` and `SKILL.md` is directly inside it; restart Claude Code |

---

## What's inside

```
ashlar/
├── SKILL.md                         ← the workflow Claude follows (mode check, interview, plan, copy, build, check, report)
├── references/
│   ├── quality-and-motion.md        ← animation levels, quality bar, anti-template rule, reference teardown
│   ├── copy-rules.md                ← placeholders vs samples, not-generic copy, SEO / GEO / AEO
│   ├── build-guide.md               ← file layout, code conventions, premium checklist
│   ├── motion.md                    ← motion recipes and bugs to avoid
│   ├── directions.md                ← starting points for directions (not templates)
│   └── clone-existing-site.md       ← clone mode, Elementor native-first rules, lessons from real runs
├── scripts/                         ← the tools listed above
├── README.md
└── LICENSE
```

---

## License

[MIT](LICENSE). Free to use, change and share. Reference sites you measure and their content belong to their owners: use your teardowns for learning structure and craft, not for copying.

## Credits

Rendering and measuring use headless Chrome or Edge through the Chrome DevTools Protocol.
