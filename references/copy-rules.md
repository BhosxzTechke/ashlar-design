# Copy rules

## 1. Three kinds of text

**A. Client-only facts. Never presented as real unless the client gave them.**
Reviews and ratings, review counts, reviewer names; project names, suburbs and budgets; stats (projects done, team size, years beyond what is known); awards, memberships, badges; licence/ABN/registration numbers, insurance, warranties, guarantees; prices, timeframes, payment terms; team names and bios; services or approvals the client hasn't confirmed.

Show them in one of two ways:
- **Placeholder** (default): visible `[PLACEHOLDER: Google rating + review count]`, styled as a quiet tinted chip, not a loud dashed box.
- **Sample** (only when the user allows it so the client sees a full page):
  - realistic, modest, specific (e.g. "5.0 from 38 Google reviews", not "1,000+ 5-star reviews");
  - marked `SAMPLE` in the copy file and in an HTML comment beside it;
  - one small footer line: "Design preview. Reviews, projects and figures are sample content.";
  - never a licence/ABN/registration number or a membership, even as a sample;
  - before go-live, every SAMPLE item is replaced with real content or removed. Fake reviews must never reach the live site or the review schema. Say this in the report.

**B. Draftable copy.** Headings, intros, service descriptions, process steps, why-us points, area text, FAQ answers, CTAs, SEO title and meta. Build every line from the known facts. If a line needs a fact you don't have, it becomes type A.

**C. Approved client copy.** Use it exactly: no rewriting, shortening or "improving". Developer notes in copy files are instructions, not page text.

## 2. Not generic
Cut filler such as "quality craftsmanship you can trust", "your dream home", "one-stop shop", "second to none", "we pride ourselves", "look no further", "elevate", "seamless", "unparalleled", "tailored solutions". Every line should say something only this business could say: its services, its area, how it works, what it focuses on.

Good: "Most of our work is architectural: renovations, extensions and new builds where the design matters and the finish has to match it."
Bad: "We deliver exceptional quality and service on every project."

## 3. SEO, GEO (AI search) and AEO (answer engines)
- **H1**: one per page, main service + area ("Architectural renovations, extensions and new builds in the Hills District.").
- **Local terms**: real suburbs and regions written naturally. Confirm suburb lists with the client; mark them "to confirm" in the copy file.
- **Answer-first FAQ**: questions people actually search (cost, how long, what's included, areas, approvals, how to get a quote). The first 1–2 sentences answer directly (40–60 words), then add detail. No prices or timeframes unless given (or clearly SAMPLE).
- **Entity consistency**: the business name, phone, email and location written the same way everywhere (header, hero, contact, footer).
- **Structure**: clean H2/H3 order, short paragraphs, descriptive alt text and file names.
- **Meta**: SEO title ≤ ~60 chars, meta description ≤ ~155 chars, in the copy file.
- **Schema later** (on the real site): LocalBusiness (or the trade subtype) with NAP + areaServed; FAQPage; Review/AggregateRating **only** from real reviews.

## 4. Copy file template
```markdown
# <Page> copy
STATUS: DRAFT (Claude), needs approval
Legend: [PLACEHOLDER] client-only · `SAMPLE` preview-only guess · [TO CONFIRM] drafted, client must confirm

## SEO
- SEO title: …
- Meta description: …

## 1. Hero
- Eyebrow: …
- H1: …
- Text: …
- Buttons: …
- Rating: 5.0 from 38 Google reviews `SAMPLE`
…
```
