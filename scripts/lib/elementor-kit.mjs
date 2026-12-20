// lib/elementor-kit.mjs - generic Elementor JSON helpers shared by EVERY client's build script.
// new-client.mjs copies this file to <project>/elementor/_shared/lib.mjs once.
// Nothing here is specific to one website. Per-site things (uploads URL, colours, copy) stay in elementor/<client>/tools/build.mjs.
//
// usage in elementor/<client>/tools/build.mjs:
//   import { createKit } from '../../_shared/lib.mjs';
//   const { id, img, px, box, gap, font, UP, C, W, grad, bgImg, boxed, DEVICES, float, all } = createKit({ uploads: 'https://site.com/wp-content/uploads/' });
export function createKit({ uploads }) {
  let n = 0;
  const id = () => (0x1000000 + (n++ * 7919 + 0x3a5f1) % 0xefffff).toString(16).slice(-7);
  const img = (p, alt = '') => ({ url: uploads + p, id: '', alt, source: 'library' });
  const px = (size) => ({ unit: 'px', size, sizes: [] });
  const box = (t, r, b, l) => ({ unit: 'px', top: String(t), right: String(r), bottom: String(b), left: String(l), isLinked: false });
  const gap = (g) => ({ column: String(g), row: String(g), unit: 'px', isLinked: true, size: g });
  const font = (family, size, weight, lh, extra = {}) => ({
    typography_typography: 'custom', typography_font_family: family,
    typography_font_size: px(size), typography_font_weight: String(weight),
    typography_line_height: px(lh), ...extra,
  });
  const UP = { typography_text_transform: 'uppercase' };
  // every container starts with 0 padding (Elementor adds padding by default otherwise)
  // KEY NAMES: containers use css_classes, widgets use _css_classes (swapped keys are silently ignored)
  const C = (settings, elements = [], isInner = false) => ({ id: id(), elType: 'container', isInner, settings: { content_width: 'full', padding: box(0, 0, 0, 0), ...settings }, elements });
  const W = (widgetType, settings) => ({ id: id(), elType: 'widget', widgetType, settings, elements: [] });
  const grad = (a, b) => ({ background_background: 'gradient', background_color: a, background_color_b: b, background_gradient_angle: { unit: 'deg', size: 90 } });
  const bgImg = (p) => ({ background_background: 'classic', background_image: img(p), background_position: 'center center', background_size: 'cover' });
  const boxed = { content_width: 'boxed', boxed_width: px(1140) };
  const DEVICES = ['desktop', 'laptop', 'tablet_extra', 'tablet', 'mobile_extra', 'mobile'];
  // Pro Motion Effects: vertical scroll (parallax). Its offset at scroll 0 is +150px (speed 3) / +200px (speed 4): never copy a measured `top` that includes it.
  const float = (speed = 3) => ({ motion_fx_motion_fx_scrolling: 'yes', motion_fx_translateY_effect: 'yes', motion_fx_translateY_speed: { unit: 'px', size: speed, sizes: [] },
    motion_fx_translateY_affectedRange: { unit: '%', size: '', sizes: { start: 0, end: 100 } }, motion_fx_devices: DEVICES });
  const all = (v, unit = 'px') => ({ unit, top: String(v), right: String(v), bottom: String(v), left: String(v), isLinked: true });
  return { id, img, px, box, gap, font, UP, C, W, grad, bgImg, boxed, DEVICES, float, all };
}
