/*
 * theme.js — loaded synchronously in <head> on every page, BEFORE styles paint.
 *
 * Every colour on the site comes from a handful of CSS custom properties on
 * :root (see the TOKENS block at the top of styles.css). This file applies the
 * visitor's saved theme before first paint so there is no flash of the default
 * palette. The Customize panel (app.js → initThemePanel) writes the same
 * storage key and calls window.OBTheme.apply().
 *
 * To ship a single fixed brand: set DEFAULT below and delete the panel
 * (remove `initThemePanel()` from app.js). Nothing else changes.
 */
(function () {
  var KEY = "ob-theme";

  var PRESETS = {
    ink:        { label: "Ink & Amber", brand: "#1C1917", accent: "#B45309" },
    teal:       { label: "Teal",       brand: "#0F9B8E", accent: "#E76F51" },
    rose:       { label: "Rose",       brand: "#D22760", accent: "#2A9D8F" },
    forest:     { label: "Forest",     brand: "#2F6B4F", accent: "#D4A373" },
    terracotta: { label: "Terracotta", brand: "#C2541D", accent: "#3D5A80" },
    cocoa:      { label: "Cocoa",      brand: "#6B4226", accent: "#E9A23B" },
    ocean:      { label: "Ocean",      brand: "#1D5FD6", accent: "#FF7A59" },
    midnight:   { label: "Midnight",   brand: "#111827", accent: "#C9A227" }
  };

  var DEFAULT = { preset: "ink", brand: "#1C1917", accent: "#B45309", mode: "light", radius: "soft", font: "modern",
    // Layout styles (each becomes a data-* attribute on <html>; CSS shows the matching variant)
    nav: "classic", hero: "full", card: "classic", filters: "sidebar", cats: "circles", about: "story", nutrition: "label", flash: "off", overlay: "off" };
  var LAYOUTS = {
    nav:     [["classic", "Classic"], ["mega", "All-products menu"], ["inline", "Inline categories"], ["centered", "Centered logo"]],
    hero:    [["full", "Full width"], ["peek", "Center + peek"], ["product", "3D product"], ["split", "Banner + 2 side"], ["stacked", "Full + 2 below"]],
    card:    [["classic", "Classic"], ["boxed", "Boxed button"], ["hover", "Hover bar"], ["minimal", "Minimal"]],
    filters: [["sidebar", "Sidebar"], ["top", "Top bar"], ["drawer", "Drawer"], ["chips", "Quick chips"]],
    cats:    [["circles", "Circles"], ["grid", "Card grid"], ["slider", "Compact slider"], ["tiles", "Tiles"]],
    about:   [["story", "Story"], ["split", "Alternating"], ["timeline", "Timeline"], ["magazine", "Magazine"]],
    nutrition: [["label", "Classic label"], ["cards", "Macro cards"], ["bars", "Daily-value bars"], ["table", "Per 100 g table"]]
  };

  var RADII = { sharp: ["0px", "0px", "0px"], soft: ["6px", "10px", "16px"], round: ["12px", "18px", "28px"] };
  var FONTS = {
    modern:   { body: "'Open Sans', 'Tajawal', system-ui, sans-serif", display: "'Open Sans', 'Tajawal', system-ui, sans-serif", weight: "700" },
    classic:  { body: "'Open Sans', 'Tajawal', system-ui, sans-serif", display: "'Open Sans', 'Tajawal', system-ui, sans-serif", weight: "700" },
    friendly: { body: "'Open Sans', 'Tajawal', system-ui, sans-serif", display: "'Open Sans', 'Tajawal', system-ui, sans-serif", weight: "700" }
  };

  // ---------- Colour maths (WCAG 2.x) ----------
  // The page background each mode paints on: keep in sync with --paper in styles.css.
  var PAPER = { light: "#FFFFFF", dark: "#151311" };
  var INK = { light: "#1A1714", dark: "#F3EFE9" };
  function hexToRgb(hex) {
    var h = String(hex || "").replace("#", "");
    if (h.length === 3) h = h.replace(/./g, function (c) { return c + c; });
    var n = parseInt(h, 16);
    if (isNaN(n) || h.length !== 6) return null;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgbToHex(rgb) { return "#" + rgb.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? "0" : "") + v.toString(16); }).join("").toUpperCase(); }
  function mix(a, b, t) { var x = hexToRgb(a), y = hexToRgb(b); return rgbToHex(x.map(function (v, i) { return v + (y[i] - v) * t; })); }
  function luminance(hex) {
    var rgb = hexToRgb(hex); if (!rgb) return 0;
    var l = rgb.map(function (v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2];
  }
  function contrast(a, b) { var x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  // Best text colour on a fill: whichever of light or dark ink reads better (exact ratio, not a threshold)
  function onColor(hex, mode) {
    var light = "#FFFFFF", dark = "#16130F";
    return contrast(hex, light) >= contrast(hex, dark) ? light : dark;
  }
  // Nudge `fg` toward black or white, as little as possible, until it reaches `min` against `bg`
  function ensure(fg, bg, min) {
    if (contrast(fg, bg) >= min) return fg.toUpperCase();
    var target = luminance(bg) > 0.18 ? "#000000" : "#FFFFFF", out = fg;
    for (var t = 0.04; t <= 1.0001; t += 0.04) { out = mix(fg, target, t); if (contrast(out, bg) >= min) return out; }
    return target;
  }
  function grade(r) { return r >= 7 ? "AAA" : r >= 4.5 ? "AA" : r >= 3 ? "AA large" : "Fail"; }
  // Everything the page needs to stay readable for one brand/accent/mode combination
  function scheme(t) {
    var mode = t.mode === "dark" ? "dark" : "light", paper = PAPER[mode];
    var brand = t.brand, accent = t.accent;
    // In dark mode a near-black brand vanishes into the page: lift it until buttons stand apart (3:1 non-text)
    if (mode === "dark" && contrast(brand, paper) < 3) brand = ensure(brand, paper, 3);
    var onBrand = onColor(brand), onAccent = onColor(accent);
    // Text versions are checked against the tinted chip they sit on (the worst case), which also covers the plain page
    var brandTint = mix(paper, brand, 0.14), accentTint = mix(paper, accent, 0.18);
    var brandText = ensure(brand, brandTint, 4.5), accentText = ensure(accent, accentTint, 4.5);
    var accentOnInk = ensure(accent, INK[mode], 4.5); // the dark top bar is painted with the ink colour
    // Hover moves away from the text colour, so the label never loses contrast
    var hover = mix(brand, onBrand === "#FFFFFF" ? "#000000" : "#FFFFFF", 0.14);
    return {
      mode: mode, paper: paper, brand: brand, accent: accent, onBrand: onBrand, onAccent: onAccent,
      brandText: brandText, accentText: accentText, accentOnInk: accentOnInk, brandHover: hover,
      report: [
        { label: "Text on brand buttons", fg: onBrand, bg: brand, ratio: contrast(onBrand, brand) },
        { label: "Brand as text and links", fg: brandText, bg: paper, ratio: contrast(brandText, brandTint), adjusted: brandText !== t.brand.toUpperCase(), raw: contrast(t.brand, brandTint) },
        { label: "Text on accent badges", fg: onAccent, bg: accent, ratio: contrast(onAccent, accent) },
        { label: "Accent as text", fg: accentText, bg: paper, ratio: contrast(accentText, accentTint), adjusted: accentText !== t.accent.toUpperCase(), raw: contrast(t.accent, accentTint) },
        { label: "Body text on page", fg: INK[mode], bg: paper, ratio: contrast(INK[mode], paper) }
      ].map(function (r) { r.grade = grade(r.ratio); return r; }),
      liftedBrand: brand !== t.brand
    };
  }

  function read() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var t = JSON.parse(raw);
        var out = {};
        for (var k in DEFAULT) out[k] = t[k] != null ? t[k] : DEFAULT[k];
        return out;
      }
    } catch (e) {}
    var copy = {};
    for (var d in DEFAULT) copy[d] = DEFAULT[d];
    return copy;
  }

  function save(t) {
    try { localStorage.setItem(KEY, JSON.stringify(t)); } catch (e) {}
  }

  function apply(t) {
    t = t || read();
    var root = document.documentElement;
    var s = root.style;
    var c = scheme(t);
    s.setProperty("--brand", c.brand);
    s.setProperty("--on-brand", c.onBrand);
    s.setProperty("--brand-hover", c.brandHover);
    s.setProperty("--brand-text", c.brandText);
    s.setProperty("--accent", c.accent);
    s.setProperty("--on-accent", c.onAccent);
    s.setProperty("--accent-text", c.accentText);
    s.setProperty("--accent-on-ink", c.accentOnInk);
    var r = RADII[t.radius] || RADII.soft;
    s.setProperty("--r-sm", r[0]);
    s.setProperty("--r", r[1]);
    s.setProperty("--r-lg", r[2]);
    var f = FONTS[t.font] || FONTS.modern;
    s.setProperty("--font-body", f.body);
    s.setProperty("--font-display", f.display);
    s.setProperty("--display-weight", f.weight);
    root.setAttribute("data-theme", t.mode === "dark" ? "dark" : "light");
    for (var k in LAYOUTS) root.setAttribute("data-ly-" + k, t[k] || DEFAULT[k]);
    root.setAttribute("data-ly-flash", t.flash === "on" ? "on" : "off");
    root.setAttribute("data-ly-overlay", t.overlay === "on" ? "on" : "off");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t.brand);
  }

  window.OBTheme = { KEY: KEY, PRESETS: PRESETS, DEFAULT: DEFAULT, LAYOUTS: LAYOUTS, RADII: RADII, FONTS: FONTS, read: read, save: save, apply: apply, onColor: onColor, contrast: contrast, scheme: scheme };
  apply();
})();
