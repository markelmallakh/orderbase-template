// Reads what the OrderBase template offers (layouts, presets, category slugs) straight from its
// own files, so the generator always follows the template's current state.
const fs = require("fs"), path = require("path"), vm = require("vm");

function themeMeta(templateDir) {
  const code = fs.readFileSync(path.join(templateDir, "assets/theme.js"), "utf8");
  const noop = () => {};
  const sandbox = {
    window: {},
    document: { documentElement: { style: { setProperty: noop }, setAttribute: noop }, querySelector: () => null },
    localStorage: { getItem: () => null, setItem: noop }
  };
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox, { timeout: 1000 });
  const T = sandbox.window.OBTheme;
  if (!T) throw new Error("theme.js did not expose window.OBTheme");
  return JSON.parse(JSON.stringify({ PRESETS: T.PRESETS, DEFAULT: T.DEFAULT, LAYOUTS: T.LAYOUTS, RADII: T.RADII, FONTS: T.FONTS }));
}

// Category slugs in template order (used to remap hard-coded links like shop.html?cat=gifts).
function categorySlugs(templateDir) {
  const app = fs.readFileSync(path.join(templateDir, "assets/app.js"), "utf8");
  const block = app.match(/var CATEGORIES = \[([\s\S]*?)\];/);
  if (!block) return [];
  return [...block[1].matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]);
}

function iconNames(templateDir) {
  const app = fs.readFileSync(path.join(templateDir, "assets/app.js"), "utf8");
  const block = app.match(/var ICONS = \{([\s\S]*?)\n  \};/);
  if (!block) return [];
  return [...block[1].matchAll(/^\s{4}([a-zA-Z0-9]+):/gm)].map((m) => m[1]);
}

function pages(templateDir) {
  return fs.readdirSync(templateDir).filter((f) => f.endsWith(".html") && !f.startsWith("_"));
}

module.exports = { themeMeta, categorySlugs, iconNames, pages };
