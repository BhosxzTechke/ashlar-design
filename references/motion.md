# Motion & hover recipes

Calm, once-only motion. Everything turns off under `prefers-reduced-motion`. Add the `js` class to `<html>` in `<head>` (so there's no flash), and only hide things behind `.js`, so the page still shows everything without JS.

```html
<script>document.documentElement.classList.add('js');</script>
```

## 1. Hero entrance (on load)
```css
.x-enter { opacity: 0; transform: translateY(18px); animation: x-in 1.1s var(--ease) var(--d, 0s) forwards; }
@keyframes x-in { to { opacity: 1; transform: none; } }
.x-hero__img { animation: x-settle 2.4s cubic-bezier(.2,.6,.2,1) both; }
@keyframes x-settle { from { transform: scale(1.08); } to { transform: none; } }
```
Stagger with `style="--d:.15s"`, `.28s`, `.45s`.

## 2. Reveal on first view
```css
.js [data-reveal=""] { opacity: 0; transform: translateY(24px);
  transition: opacity 1s var(--ease), transform 1s var(--ease);
  transition-delay: calc(var(--i, 0) * 110ms); }
.js [data-reveal=""].is-in { opacity: 1; transform: none; }
```
**Bug to avoid:** if the hidden rule uses `:not()` chains (e.g. `[data-reveal]:not([data-reveal="img"])`), its specificity beats `.is-in` and blocks stay invisible forever. Use the exact attribute value (`[data-reveal=""]`) for both rules, or match their specificity.

Use it on heading blocks and groups, not on every tiny element.

## 3. Photo unveil
```css
/* clip the IMG inside, observe the FRAME */
.js [data-reveal="img"] img { clip-path: inset(0 0 100% 0); transform: scale(1.12);
  transition: clip-path 1.2s cubic-bezier(.7,0,.2,1), transform 1.8s cubic-bezier(.2,.6,.2,1); }
.js [data-reveal="img"].is-in img { clip-path: inset(0); transform: none; }
```
**Bug to avoid:** putting `clip-path: inset(0 0 100% 0)` on the observed element itself gives it zero visible area, so IntersectionObserver never fires and the photo never appears. Clip the child.

A sideways wipe (`inset(0 100% 0 0)`) suits split layouts.

## 4. Line draws across (process / timeline)
```css
.x-steps li { position: relative; border-top: 1px solid var(--line-dark); }
.x-steps li::before { content:""; position:absolute; left:0; right:0; top:-1px; height:1px;
  background: var(--accent); transform-origin: left; }
.js [data-reveal="line"] li::before { transform: scaleX(0); transition: transform 1.1s var(--ease);
  transition-delay: calc(var(--i,0) * 180ms); }
.js [data-reveal="line"].is-in li::before { transform: none; }
```
Alternative: a vertical timeline whose fill follows the scroll (`--fill` set from JS on scroll).

## 5. The observer
```js
var items = document.querySelectorAll('[data-reveal]');
if (reduce || !('IntersectionObserver' in window)) { items.forEach(function (el) { el.classList.add('is-in'); }); }
else {
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
  items.forEach(function (el) { io.observe(el); });
}
```

## 6. Smooth FAQ (details/summary still works without JS)
```js
document.querySelectorAll('.x-q').forEach(function (q) {
  var s = q.querySelector('summary'), b = q.querySelector('.x-q__body');
  if (!s || !b || reduce || !b.animate) { return; }
  s.addEventListener('click', function (e) {
    e.preventDefault();
    if (q.open) { var a = b.animate([{height: b.offsetHeight+'px', opacity:1},{height:'0px', opacity:0}], {duration:350, easing:'ease'}); a.onfinish = function(){ q.open = false; }; }
    else { q.open = true; b.animate([{height:'0px', opacity:0},{height: b.offsetHeight+'px', opacity:1}], {duration:400, easing:'ease'}); }
  });
});
```
Wrap each answer in `<div class="x-q__body">` with `overflow:hidden`. The icon is a thin plus made of two pseudo-lines that rotates 45° (or turns into a minus) when open.

## 7. Header: hide on scroll down, show on scroll up
```js
var lastY = scrollY;
addEventListener('scroll', function () {
  var y = scrollY;
  header.classList.toggle('is-scrolled', y > 10);
  header.classList.toggle('is-away', y > 400 && y > lastY + 4 && !document.body.classList.contains('menu-open'));
  if (y < lastY - 4 || y <= 400) header.classList.remove('is-away');
  lastY = y;
}, { passive: true });
```
```css
.x-header { transition: transform .5s var(--ease); }
.x-header.is-away { transform: translateY(calc(-100% - 24px)); }
.x-header:focus-within { transform: none; } /* keyboard users */
```

## 8. Hover details (wrap them in `@media (hover: hover)`)
- Menu item: a 1px accent line draws under it (`scaleX(0→1)`, origin right→left).
- Photo in a linked card/row: zoom 1.02–1.03 inside its frame over .6–.8s.
- Service row: the name slides 6px; the number changes colour.
- Project caption: an underline draws under the name.
- Text link: the underline redraws (`background-size 100% → 0`), the arrow nudges 4–5px.
- Button: a colour change + 1px press on `:active`; optionally an arrow whose shaft lengthens.
- Hamburger: the short line grows to full width.
No tilt, no magnetic cursor, no parallax on text, no carousels or auto-playing tabs.

## 9. Reduced motion
```css
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  .x-enter, .x-hero__img { animation: none; opacity: 1; transform: none; }
  .js [data-reveal], .js [data-reveal] img, .js [data-reveal="line"] li::before {
    opacity: 1 !important; transform: none !important; clip-path: none !important; transition: none !important; }
}
```

## 10. Screenshot gotchas
- A `100svh` hero becomes huge if you screenshot with a very tall window. Use a real viewport (`shot.mjs` sets 1440×900 and captures beyond the viewport).
- Headless Chrome windows narrower than ~500px render wider than asked. Use DevTools device metrics (`shot.mjs` does) or an iframe.
- Fixed headers and sticky bars appear mid-page in full-page captures. That is not a bug.
- Scroll slowly (about 400px per 450ms) before capturing, so the observers fire.
