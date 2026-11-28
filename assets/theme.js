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
    indigo:     { label: "Indigo",     brand: "#4F46E5", accent: "#F59E0B" },
    teal:       { label: "Teal",       brand: "#0F9B8E", accent: "#E76F51" },
    rose:       { label: "Rose",       brand: "#D22760", accent: "#2A9D8F" },
    forest:     { label: "Forest",     brand: "#2F6B4F", accent: "#D4A373" },
    terracotta: { label: "Terracotta", brand: "#C2541D", accent: "#3D5A80" },
    cocoa:      { label: "Cocoa",      brand: "#6B4226", accent: "#E9A23B" },
    ocean:      { label: "Ocean",      brand: "#1D5FD6", accent: "#FF7A59" },
    midnight:   { label: "Midnight",   brand: "#111827", accent: "#C9A227" }
  };

  var DEFAULT = { preset: "indigo", brand: "#4F46E5", accent: "#F59E0B", mode: "light", radius: "soft", font: "modern" };

  var RADII = { sharp: ["0px", "0px", "0px"], soft: ["6px", "10px", "16px"], round: ["12px", "18px", "28px"] };
  var FONTS = {
    modern:   { body: "'Inter', system-ui, sans-serif", display: "'Inter', system-ui, sans-serif", weight: "700" },
    classic:  { body: "'Inter', system-ui, sans-serif", display: "'Playfair Display', Georgia, serif", weight: "600" },
    friendly: { body: "'Nunito', system-ui, sans-serif", display: "'Nunito', system-ui, sans-serif", weight: "800" }
  };

  function hexToRgb(hex) {
    var h = String(hex || "").replace("#", "");
    if (h.length === 3) h = h.replace(/./g, function (c) { return c + c; });
    var n = parseInt(h, 16);
    if (isNaN(n) || h.length !== 6) return null;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  // WCAG relative luminance → pick readable text on top of a colour.
  function onColor(hex) {
    var rgb = hexToRgb(hex);
    if (!rgb) return "#FFFFFF";
    var l = rgb.map(function (v) {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    var L = 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2];
    return L > 0.42 ? "#111111" : "#FFFFFF";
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
    s.setProperty("--brand", t.brand);
    s.setProperty("--on-brand", onColor(t.brand));
    s.setProperty("--accent", t.accent);
    s.setProperty("--on-accent", onColor(t.accent));
    var r = RADII[t.radius] || RADII.soft;
    s.setProperty("--r-sm", r[0]);
    s.setProperty("--r", r[1]);
    s.setProperty("--r-lg", r[2]);
    var f = FONTS[t.font] || FONTS.modern;
    s.setProperty("--font-body", f.body);
    s.setProperty("--font-display", f.display);
    s.setProperty("--display-weight", f.weight);
    root.setAttribute("data-theme", t.mode === "dark" ? "dark" : "light");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t.brand);
  }

  window.OBTheme = { KEY: KEY, PRESETS: PRESETS, DEFAULT: DEFAULT, RADII: RADII, FONTS: FONTS, read: read, save: save, apply: apply, onColor: onColor };
  apply();
})();
