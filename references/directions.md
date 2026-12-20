# Design directions

> **Starting points, not templates.** Using the same skeleton for every client made previews feel "stuck on one pattern". Read `quality-and-motion.md` (section 3, anti-template rule) before using anything below, and change at least four things from the last client's build.

Starting points that have worked for premium client previews. Adapt them to the business and logo. Two directions shown to the same client must differ in **hero type, section order, heading style and light/dark balance**.

## Contents
1. Limestone & Bronze (quiet, architectural, photo-led)
2. Split Folio (crisp, editorial, brand-accent)
3. Other starters
4. Palette rules
5. Font pairings

---

## 1. Limestone & Bronze

**Mood:** a high-end architect's or builder's studio. Quiet, heavy, expensive. Lots of dark sections and big photos.
**Fits:** builders, renovators, interiors, landscapers, architects, joiners, premium trades, boutique hospitality.

**Palette tokens**
```css
--espresso: #1C1A17;   /* dark sections */
--limestone: #E8E2D6;  /* light sections */
--paper: #F4F0E8;      /* header, footer, lighter sections */
--sand: #CFC4B2;       /* lines on light */
--line-dark: #3A3631;  /* lines on dark */
--bronze: #A47A4F;     /* accent: lines, big numbers, stars */
--bronze-btn: #8A6440; /* button bg: white text passes contrast */
--bronze-text: #7A5532;/* small accent text on light */
--bronze-light: #C9A27A;/* small accent text on dark */
--cream: #EDE7DC; --cream-soft: #B5AC9E; /* text on dark */
```
The brand colour (e.g. an orange logo) lives **in the logo only**. Bronze is warm, so it sits next to most warm logos.

**Fonts:** Cormorant Garamond 500/600 (headings: large, since it has a small x-height) + Jost 400/500 (body; uppercase labels with wide tracking .16–.22em).

**Header:** a floating paper bar that sits on the page's content lines (`top: 18px`, a soft shadow), with the hero photo showing around it. Serif mixed-case menu items, a small "CALL US" label above the phone number, and a slim bronze button. It hides on scroll down and comes back on scroll up.

**Section rhythm**
1. Hero: full-bleed photo at `100svh`; a dark gradient from the left and the bottom; H1 bottom-left at 88–96px; a thin rule above the lead text and buttons; the Google rating.
2. Intro (dark): centred label + H2 + text; 4 big serif figures with a short bronze line above each (no boxes).
3. Services (limestone): full-width list rows `num | name | text + link | photo`.
4. Projects (paper): the first photo edge to edge (21:9), then two below, offset like a magazine spread; caption = number, serif name, uppercase suburb.
5. Reviews (dark): big serif "5.0" + stars; one large italic serif quote with a big bronze quote mark; two smaller quotes.
6. Why us (limestone): heading left, 2×2 numbered points right.
7. Process (dark): 4 steps with large bronze numerals; a bronze line draws across.
8. Areas (paper): heading + text left, two suburb lists right.
9. FAQ (limestone): split, details/summary with a thin plus that rotates.
10. Quote (dark): text + contact rows left, a limestone form card right.
11. Footer (paper).

**Buttons:** square corners, uppercase, 12–13px, tracking .18em, min-height 52–56px.

---

## 2. Split Folio

**Mood:** crisp, modern, editorial; confident use of the brand accent.
**Fits:** builders, trades, consultants, agencies, clinics; any brand with one strong logo colour.

**Palette tokens**
```css
--orange: <brand accent>;  --orange-text: <darker accent for small text>;
--black: #0F1112; --charcoal: #1B1D1E;
--stone: #F5F2EC; --stone-2: #ECE7DF; --white: #FFFFFF;
--line: #DCD5CA; --line-dark: rgba(255,255,255,.14);
--text-soft: #5A5955; --text-light: #B7B2AA;
```

**Fonts:** Archivo (variable: `font-stretch: 112%`, weights 200–400 for headings, light and wide) + Inter (body).

**Signature details**
- A thin dark top bar (location, email, phone) that scrolls away; the main bar stays sticky.
- Split hero: text left; the photo runs to the right screen edge (negative margin-right); the photo "wipes" open on load; a rating line under the buttons.
- A dark figures band under the hero: big light numbers, the first one in the accent colour.
- A giant **outlined numeral** (`-webkit-text-stroke: 1.5px var(--orange)`, transparent fill), e.g. "2018" in About and "5.0" in Reviews. Reuse the motif.
- Small accent **squares** (8×8) before eyebrows and numbers.
- Primary button: black with a hairline arrow drawn by CSS masks; it turns accent on hover and the arrow shaft lengthens.
- Process: a sticky heading left; a timeline right whose accent line fills as you scroll.
- Areas: huge place names in rows; an accent bar slides in under each; suburbs listed on the right.

**Section rhythm:** hero (stone) → figures (dark) → about (white) → services cards (stone) → projects (black: one tall photo + two stacked) → reviews (stone, white cards, featured card with an accent top border) → why us (white, 4 columns) → process (stone) → areas (white) → FAQ (stone, sticky heading) → quote (charcoal) → footer (stone-2).

---

## 3. Other starters (when a third, different option is needed)

- **Project Journal** (light editorial): warm off-white, a serif like Fraunces, a split hero with a tall photo, alternating photo/text rows, almost no dark sections. Calm, but can read as "similar" beside other light designs. Pair it with a dark option.
- **Deep Navy & Accent**: navy `#14202E`, sand, the brand accent for buttons. Corporate-premium; good for orange/yellow logos (complementary).
- **Forest & Sand**: deep green `#1F2A24`, sand `#D8CBB3`, cream; earthy. Good for landscapers, eco builders, wellness.
- **Monochrome Gallery**: near-black, white, one grey; huge photography; a condensed sans. For photographers, architects, fashion.

## 4. Palette rules
- 1 dark, 1–2 lights, 1 line colour, **1 accent**. Define a darker accent for small text so it passes 4.5:1 contrast. Check button text contrast (white on mid-bronze fails; darken the button).
- No purple/blue tech gradients, no glassmorphism, no emoji icons, no neon.
- If the logo has black parts, dark headers and footers need a white/reversed logo. Until one exists, keep the logo on light.

## 5. Font pairings that read premium
| Headings | Body | Feel |
|---|---|---|
| Cormorant Garamond | Jost | luxury, architectural |
| Fraunces | Instrument Sans | warm editorial |
| Archivo (wide, light) | Inter | crisp modern |
| Playfair Display | Manrope | classic upscale |
| Barlow Condensed | Barlow | rugged trade (less premium) |
Avoid the defaults Inter/Inter and Poppins/Poppins as the whole system: they read as templates.
