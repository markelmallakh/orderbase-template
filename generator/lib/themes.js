// Named OrderBase themes = a bundle of the template's layout styles + corners + font.
// Values are checked against the template's own LAYOUTS at runtime (see resolveTheme),
// so a theme never asks for a layout the template no longer has.
const THEMES = [
  {
    id: "classic", name: "Classic", tag: "Balanced, works for any catalogue",
    layout: { nav: "classic", hero: "full", card: "classic", filters: "sidebar", cats: "circles", about: "story" },
    radius: "soft", font: "modern"
  },
  {
    id: "boutique", name: "Boutique", tag: "Editorial look for fashion & beauty",
    layout: { nav: "centered", hero: "peek", card: "minimal", filters: "drawer", cats: "tiles", about: "magazine" },
    radius: "sharp", font: "classic"
  },
  {
    id: "market", name: "Market", tag: "Big catalogues, groceries, electronics",
    layout: { nav: "mega", hero: "split", card: "boxed", filters: "top", cats: "grid", about: "split" },
    radius: "soft", font: "modern"
  },
  {
    id: "showcase", name: "Showcase", tag: "Hero products, sweets, gifting",
    layout: { nav: "inline", hero: "product", card: "hover", filters: "chips", cats: "slider", about: "timeline" },
    radius: "round", font: "friendly"
  },
  {
    id: "bold", name: "Bold", tag: "Campaign-led brands with strong imagery",
    layout: { nav: "classic", hero: "stacked", card: "boxed", filters: "sidebar", cats: "tiles", about: "split" },
    radius: "round", font: "modern"
  }
];

function resolveTheme(choice, meta) {
  const base = THEMES.find((t) => t.id === (choice && choice.id)) || THEMES[0];
  const out = { id: base.id, name: base.name, layout: {}, radius: base.radius, font: base.font, mode: "light", flash: "off" };
  for (const key of Object.keys(meta.LAYOUTS)) {
    const allowed = meta.LAYOUTS[key].map((o) => o[0]);
    const want = (choice && choice.layout && choice.layout[key]) || base.layout[key] || meta.DEFAULT[key];
    out.layout[key] = allowed.includes(want) ? want : meta.DEFAULT[key] || allowed[0];
  }
  if (choice) {
    if (meta.RADII[choice.radius]) out.radius = choice.radius;
    if (meta.FONTS[choice.font]) out.font = choice.font;
    if (choice.mode === "dark") out.mode = "dark";
    if (choice.flash === "on") out.flash = "on";
  }
  return out;
}

module.exports = { THEMES, resolveTheme };
