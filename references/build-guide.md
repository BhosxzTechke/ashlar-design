# Build guide

## 1. Files
```
preview/<client>/<page>-<letter>/
  index.html   (all sections; comment boxes; no inline styles except --d / --i delays)
  style.css    (tokens on :root first, then shared, then sections in page order, then @media, then reduced motion)
  script.js    (one IIFE, numbered PARTS)
  images/logo/ images/photos/  (webp; full-width photos 2400px+, others 1600px+)
copy/<client>/<page>.md (the only source of page text)
```
Keep the class names stable: they become CSS classes in the page builder later.

## 2. Code conventions (beginner-readable)
```css
/* ==========================================
   WHERE: Hero
   WHAT IT DOES: full-width photo, headline bottom-left
   ========================================== */
```
- A comment box above every section in HTML, CSS and JS. Label every media query: `ONLY ON PHONES (up to 640px)`, `ONLY ON DESKTOP (1024px+)`.
- One class prefix per direction (`le-`, `fo-`, `pj-`). BEM-ish: `.le-service__photo`.
- Tokens on `:root`: colours, fonts, `--wrap` (1240–1280px), `--gutter` (20px phones, 24–36px up), `--header-h`, `--ease: cubic-bezier(.2,.7,.2,1)`.
- `body { overflow-x: clip; }` and an explicit background colour.
- Links with no URL yet are `<span>`s (not `href="#"`). Real `tel:` and `mailto:` links are fine.
- Preview forms: `preventDefault`, check the required fields, show an inline thank-you. Say "not connected" in a comment, not on the page.
- Fonts from Google Fonts with `display=swap`. Load only the weights you use.

## 3. Layout patterns that read premium
- **Equal edges**: every block lines up on the wrap or the grid. A floating header sits on the same lines as the content.
- **One idea per section**; sections 1–2 screens tall on desktop; padding `clamp(96px, 12vw, 176px)` on desktop.
- **Heading row**: label + H2 left, a short intro right (align-items: end).
- **Split**: `5fr 7fr` with heading left, content right; on desktop the heading can be `position: sticky`.
- **Alternate grounds** (dark / light / lighter) so sections separate without boxes.
- **Full-bleed photo moment**: at least one image edge to edge (`width:100vw; margin-left: calc(50% - 50vw)`).
- **Numbers and labels**: small uppercase tracked labels (.14–.22em) + large light/serif numerals.
- **Lists instead of cards** where possible (services as rows, why-us as a numbered grid with hairlines).

## 4. Premium checklist (read your screenshots against this)
- [ ] The hero says what is sold + where in the H1; the main button and the phone are visible on the first screen at 1440×900 and 390×844.
- [ ] No visible placeholder clutter: placeholders are quiet chips, or sample content per the copy rules.
- [ ] No "Sample photo" stamps on the page unless asked.
- [ ] One accent colour; text contrast passes; button text passes.
- [ ] At most 2 fonts; headings light or serif, not heavy bold everywhere.
- [ ] Few boxes and few borders: whitespace and grounds do the separating.
- [ ] Photos are big, sharp (2× the display width ideally) and from the same family (light, grade).
- [ ] The header is refined: a clear logo, calm menu type, one slim button; on phones, logo + Menu.
- [ ] Phones: one column, full-width buttons, a sticky Call + main-action bar, no text cut off, nothing past 360px.
- [ ] Every section has a real purpose (services, projects, reviews, why us, process, areas, FAQ, quote).
- [ ] Motion is calm and once-only; nothing loops or blinks; reduced motion shows everything.
- [ ] The footer has NAP, menu, © line and (if any) the sample-content note.

## 5. Typical full homepage (service business)
Hero → key figures/intro → services → featured projects/work → reviews → why us → process → areas → FAQ → quote form → footer. 9–12 sections. Trim for shops/products: products → story → visit/shipping → reviews → FAQ.

## 6. Stand-in photos
- Prefer the client's own photos. Until then, use free-licence stand-ins of the **same kind of thing** (the same trade and the same quality level).
- Unsplash: open the search in a browser (the Chrome extension, if available), filter "Free", note the `images.unsplash.com/photo-…` ids, and download `?w=2400&q=80&fm=webp` (2880 for full-bleed). Headless scraping is usually blocked; don't fake user agents.
- Avoid 3D renders posing as photos, images with readable signs or another company's name, and famous award-winning houses (they belong to someone else).
- Name files `<use>-sample-<subject>.webp` so they're easy to find and replace later.
