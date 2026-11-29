/* =====================================================================
   OrderBase Storefront Template — app.js
   One file powers every page:
     1. CONFIG + DATA       swap these for your store / your API
     2. STORE (state)       cart, favourites, wallet, points, addresses
     3. UI HELPERS          icons, placeholders, money, toasts, overlays
     4. SHELL               header, footer, drawers, search, theme panel
     5. PAGES               init functions keyed by <body data-page="…">
   ===================================================================== */
(function () {
  "use strict";

  /* ================================================================
     1. CONFIG + DATA
     ================================================================ */
  var CONFIG = {
    brand: "OrderBase",
    tagline: "Storefront",
    logo: "assets/orderbase-logo.svg",   // image logo; set null to use the text logo
    logoDark: "assets/orderbase-logo-dark.svg", // light-coloured version for dark mode
    currency: "EGP",
    countryCode: "+20",
    deliveryFee: 50,
    freeShippingAt: 1000,
    walletStart: 250,          // demo wallet balance on first visit
    pointsStart: 1240,
    pointsPerCurrency: 10,     // 10 points = 1 currency unit when converting
    announcement: 'Free delivery on orders over 1,000 EGP — use code <b>WELCOME10</b> for 10% off',
    phone: "+20 100 000 0000",
    email: "hello@yourbrand.com"
  };

  // Promo codes: {CODE: {type: "percent"|"amount", value}}. Keep in sync with CONFIG.announcement.
  var PROMO_CODES = {
    WELCOME10: { type: "percent", value: 10 },
    SAVE50: { type: "amount", value: 50 },
    VIP20: { type: "percent", value: 20 }
  };
  // Wallet top-up vouchers (redeemed on the wallet page)
  var WALLET_VOUCHERS = { GIFT100: 100, GIFT250: 250, GIFT500: 500 };

  var CATEGORIES = [
    { slug: "new", name: "New Arrivals", icon: "sparkle", subs: ["This week", "Back in stock", "Limited drops", "Coming soon"] },
    { slug: "best", name: "Best Sellers", icon: "star", subs: ["Top rated", "Most gifted", "Staff picks", "Under EGP 500"] },
    { slug: "gifts", name: "Gift Boxes", icon: "gift", menu: true, subs: ["Gift boxes", "Hampers", "Corporate gifts", "Personalised", "Gift cards", "Add-ons & cards"] },
    { slug: "essentials", name: "Essentials", icon: "box", subs: ["Everyday", "Bundles & packs", "Refills", "Travel size"] },
    { slug: "seasonal", name: "Seasonal", icon: "leaf", menu: true, subs: ["Winter edit", "Ramadan & Eid", "Holidays", "Valentine’s", "Mother’s Day"] },
    { slug: "accessories", name: "Accessories", icon: "tag", subs: ["Bags", "Packaging", "Candles", "Cards & notes"] }
  ];

  var SIZES = ["Small", "Medium", "Large"];
  var COLORS = [
    { name: "Natural", hex: "#E9DFD0" },
    { name: "Charcoal", hex: "#3A3B40" },
    { name: "Sage", hex: "#A9B9A0" },
    { name: "Clay", hex: "#C98B6B" }
  ];

  function P(id, name, cat, price, old, rating, reviews, badge, extra) {
    var p = { id: id, name: name, cat: cat, price: price, old: old || 0, rating: rating, reviews: reviews, badge: badge || "" };
    if (extra) for (var k in extra) p[k] = extra[k];
    return p;
  }
  // A product with sizes or colors is VARIABLE: its card shows a chevron that
  // opens the product page. Anything else is SIMPLE: its card shows "+",
  // which adds straight to the cart and expands into a qty counter.
  var PRODUCTS = [
    P("p01", "Signature Product Name", "best", 850, 0, 4.9, 214, "Best seller", { sizes: SIZES, colors: COLORS }),
    P("p02", "Classic Item — Large", "essentials", 420, 520, 4.7, 98, "Sale"),
    P("p03", "Premium Gift Box", "gifts", 1250, 0, 5.0, 61, "New", { sizes: ["6 pcs", "12 pcs", "24 pcs"] }),
    P("p04", "Everyday Essential", "essentials", 180, 0, 4.6, 340, ""),
    P("p05", "Seasonal Limited Edition", "seasonal", 690, 0, 4.8, 47, "Limited", { sizes: SIZES }),
    P("p06", "Accessory Product Title", "accessories", 240, 300, 4.5, 75, "Sale"),
    P("p07", "New Collection Piece", "new", 560, 0, 4.7, 22, "New", { sizes: SIZES, colors: COLORS }),
    P("p08", "Bundle of Three", "gifts", 980, 1150, 4.9, 130, "Sale", { sizes: ["Set A", "Set B"] }),
    P("p09", "Mini Product Sample", "essentials", 95, 0, 4.4, 410, ""),
    P("p10", "Deluxe Item Name", "best", 1490, 0, 4.9, 88, "Best seller", { sizes: SIZES }),
    P("p11", "Holiday Special", "seasonal", 470, 0, 4.6, 39, ""),
    P("p12", "Travel Accessory", "accessories", 320, 0, 4.3, 56, ""),
    P("p13", "Fresh Arrival Product", "new", 380, 0, 4.8, 12, "New"),
    P("p14", "Customer Favourite", "best", 640, 760, 4.9, 502, "Sale", { sizes: SIZES }),
    P("p15", "Corporate Gift Set", "gifts", 2200, 0, 5.0, 18, "", { sizes: ["10 boxes", "25 boxes", "50 boxes"] }),
    P("p16", "Starter Kit", "essentials", 299, 0, 4.5, 143, "")
  ];

  // Branch tree for the store picker: {City: {Area: [branches]}}
  var STORE_TREE = {
    Cairo: {
      "New Cairo": [
        { name: "Branch Name — Fifth Settlement", addr: "90th Street, Building 12", hours: "9 AM – 11 PM" },
        { name: "Branch Name — Mall Kiosk", addr: "Mall name, Ground floor", hours: "10 AM – 12 AM" }
      ],
      Maadi: [{ name: "Branch Name — Maadi", addr: "Road 9, Building 30", hours: "9 AM – 11 PM" }],
      Zamalek: [],
      Heliopolis: [{ name: "Branch Name — Korba", addr: "Baghdad Street, Building 5", hours: "9 AM – 10 PM" }]
    },
    Giza: {
      "Sheikh Zayed": [{ name: "Branch Name — Zayed", addr: "Central Axis, Mall name", hours: "10 AM – 12 AM" }],
      "6th of October": [{ name: "Branch Name — October", addr: "Main Street, Building 2", hours: "9 AM – 11 PM" }]
    },
    Alexandria: {
      Smouha: [{ name: "Branch Name — Smouha", addr: "Victor Emmanuel Sq.", hours: "9 AM – 11 PM" }],
      Gleem: []
    }
  };
  // City → Area → District for delivery addresses
  var GEO = {
    Cairo: { "New Cairo": ["Fifth Settlement", "First Settlement", "Rehab"], Maadi: ["Degla", "Sarayat", "Old Maadi"], Zamalek: ["North Zamalek", "South Zamalek"], Heliopolis: ["Korba", "Almaza"] },
    Giza: { "Sheikh Zayed": ["District 1", "District 2", "Beverly Hills"], "6th of October": ["District 1", "Hosary"] },
    Alexandria: { Smouha: ["Smouha"], Gleem: ["Gleem", "San Stefano"] }
  };
  // Approximate centre of each district, used by "Use my current location" to snap the
  // device position to the nearest area we deliver to. Replace with your own zones.
  var GEO_POINTS = [
    ["Cairo", "New Cairo", "Fifth Settlement", 30.008, 31.428], ["Cairo", "New Cairo", "First Settlement", 30.059, 31.450], ["Cairo", "New Cairo", "Rehab", 30.058, 31.491],
    ["Cairo", "Maadi", "Degla", 29.960, 31.262], ["Cairo", "Maadi", "Sarayat", 29.963, 31.249], ["Cairo", "Maadi", "Old Maadi", 29.957, 31.256],
    ["Cairo", "Zamalek", "North Zamalek", 30.069, 31.220], ["Cairo", "Zamalek", "South Zamalek", 30.057, 31.223],
    ["Cairo", "Heliopolis", "Korba", 30.090, 31.322], ["Cairo", "Heliopolis", "Almaza", 30.084, 31.343],
    ["Giza", "Sheikh Zayed", "District 1", 30.044, 30.982], ["Giza", "Sheikh Zayed", "District 2", 30.050, 30.975], ["Giza", "Sheikh Zayed", "Beverly Hills", 30.064, 30.986],
    ["Giza", "6th of October", "District 1", 29.957, 30.928], ["Giza", "6th of October", "Hosary", 29.974, 30.946],
    ["Alexandria", "Smouha", "Smouha", 31.214, 29.944], ["Alexandria", "Gleem", "Gleem", 31.240, 29.963], ["Alexandria", "Gleem", "San Stefano", 31.245, 29.967]
  ];
  var SERVICE_RADIUS_KM = 30;
  var SLOTS = ["10:00 AM – 12:00 PM", "12:00 PM – 2:00 PM", "2:00 PM – 4:00 PM", "4:00 PM – 6:00 PM", "6:00 PM – 8:00 PM", "8:00 PM – 10:00 PM"];

  var ORDER_STATUSES = ["Placed", "Preparing", "On the way", "Delivered"];
  var ORDERS = [
    { id: "100245", date: "Nov 24, 2026", status: "On the way", step: 2, items: [["p01", 1, "Medium"], ["p04", 2, ""]], payment: "Cash on delivery", ship: "Deliver to address" },
    { id: "100231", date: "Nov 12, 2026", status: "Delivered", step: 3, items: [["p03", 1, "12 pcs"]], payment: "Credit card •••• 4242", ship: "Deliver to address" },
    { id: "100198", date: "Oct 30, 2026", status: "Delivered", step: 3, items: [["p10", 1, "Large"], ["p09", 3, ""], ["p12", 1, ""]], payment: "Wallet + card", ship: "Pickup from store" },
    { id: "100170", date: "Oct 02, 2026", status: "Cancelled", step: -1, items: [["p06", 1, ""]], payment: "Cash on delivery", ship: "Deliver to address" },
    { id: "100142", date: "Sep 18, 2026", status: "Delivered", step: 3, items: [["p14", 2, "Small"]], payment: "Credit card •••• 4242", ship: "Deliver to address" }
  ];
  var VOUCHERS = [
    { code: "WELCOME10", title: "10% off your next order", value: "10%", until: "Dec 31, 2026", used: false },
    { code: "SAVE50", title: "50 EGP off orders over 500", value: "50", until: "Jan 15, 2027", used: false },
    { code: "VIP20", title: "VIP members — 20% off", value: "20%", until: "Feb 01, 2027", used: false },
    { code: "SUMMER15", title: "Summer collection 15% off", value: "15%", until: "Aug 31, 2026", used: true }
  ];
  var TIERS = [
    { name: "Bronze", from: 0, perk: "1 point per 1 EGP" },
    { name: "Silver", from: 1000, perk: "1.25× points" },
    { name: "Gold", from: 2500, perk: "1.5× points + free delivery" },
    { name: "Platinum", from: 5000, perk: "2× points + gifts" }
  ];
  var USER = { first: "Customer", last: "Name", email: "customer@email.com", phone: "1000000000", birthday: "1995-01-01" };

  /* ================================================================
     2. STORE — tiny localStorage-backed state with safe fallbacks
     ================================================================ */
  var mem = {};
  function load(key, fallback) {
    try {
      var raw = localStorage.getItem("ob-" + key);
      if (raw != null) return JSON.parse(raw);
    } catch (e) {
      if (key in mem) return mem[key];
    }
    return typeof fallback === "function" ? fallback() : fallback;
  }
  function persist(key, val) {
    mem[key] = val;
    try { localStorage.setItem("ob-" + key, JSON.stringify(val)); } catch (e) {}
  }
  var Store = {
    cart: function () { return load("cart", function () { return [{ id: "p01", qty: 1, v: "Medium · Natural" }, { id: "p03", qty: 1, v: "12 pcs" }]; }); },
    setCart: function (c) { persist("cart", c); emit("cart"); },
    favs: function () { return load("favs", ["p03", "p07", "p10", "p14"]); },
    setFavs: function (f) { persist("favs", f); emit("favs"); },
    wallet: function () { return load("wallet", CONFIG.walletStart); },
    setWallet: function (w) { persist("wallet", Math.max(0, Math.round(w * 100) / 100)); emit("wallet"); },
    walletTx: function () {
      return load("wallet-tx", [
        { t: "Refund — Order #100170", a: 240, d: "Oct 03, 2026" },
        { t: "Paid — Order #100198", a: -300, d: "Oct 30, 2026" },
        { t: "Voucher GIFT250 redeemed", a: 250, d: "Sep 10, 2026" },
        { t: "Points converted", a: 60, d: "Aug 22, 2026" }
      ]);
    },
    addTx: function (t, a) { var l = Store.walletTx(); l.unshift({ t: t, a: a, d: today() }); persist("wallet-tx", l); },
    points: function () { return load("points", CONFIG.pointsStart); },
    setPoints: function (p) { persist("points", Math.max(0, Math.round(p))); emit("points"); },
    addresses: function () {
      return load("addresses", [
        { id: "a1", label: "Home", name: "Customer Name", phone: "1000000000", city: "Cairo", area: "New Cairo", district: "Fifth Settlement", street: "Street name, Building 12", building: "12", floor: "3", apt: "8", type: "apartment", def: true },
        { id: "a2", label: "Work", name: "Customer Name", phone: "1000000000", city: "Giza", area: "Sheikh Zayed", district: "District 2", street: "Business park, Tower B", building: "B", floor: "5", apt: "502", type: "office", def: false }
      ]);
    },
    setAddresses: function (a) { persist("addresses", a); emit("addresses"); },
    lastOrder: function () { return load("last-order", null); },
    setLastOrder: function (o) { persist("last-order", o); },
    pendingOrder: function () { return load("pending-order", null); },
    setPendingOrder: function (o) { persist("pending-order", o); }
  };
  var listeners = {};
  function on(evt, fn) { (listeners[evt] = listeners[evt] || []).push(fn); }
  function emit(evt) { (listeners[evt] || []).forEach(function (fn) { fn(); }); }

  /* ================================================================
     3. UI HELPERS
     ================================================================ */
  // OrderBase line kit: 24px grid, 1.5px rounded stroke, one tinted shape per icon (class "t")
  // drawn underneath. The tint is currentColor at low opacity, so every icon follows the theme.
  var ICONS = {
    search: '<circle class="t" cx="10.5" cy="10.5" r="6.5"/><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 4.5 4.5"/>',
    user: '<circle class="t" cx="12" cy="8.5" r="3.75"/><circle cx="12" cy="8.5" r="3.75"/><path d="M4.75 20.25c.9-3.7 3.7-5.75 7.25-5.75s6.35 2.05 7.25 5.75"/>',
    bag: '<path class="t" d="M5.75 9h12.5l-.95 10.15a2 2 0 0 1-2 1.85H8.7a2 2 0 0 1-2-1.85z"/><path d="M5.75 9h12.5l-.95 10.15a2 2 0 0 1-2 1.85H8.7a2 2 0 0 1-2-1.85z"/><path d="M9 9V7.25a3 3 0 0 1 6 0V9"/><path d="M9.5 12.75h5"/>',
    heart: '<path class="t" d="M12 19.75s-7.25-4.4-8.75-8.9C2.3 7.9 4.3 5 7.3 5c1.95 0 3.4 1.05 4.7 2.75C13.3 6.05 14.75 5 16.7 5c3 0 5 2.9 4.05 5.85-1.5 4.5-8.75 8.9-8.75 8.9z"/><path d="M12 19.75s-7.25-4.4-8.75-8.9C2.3 7.9 4.3 5 7.3 5c1.95 0 3.4 1.05 4.7 2.75C13.3 6.05 14.75 5 16.7 5c3 0 5 2.9 4.05 5.85-1.5 4.5-8.75 8.9-8.75 8.9z"/>',
    menu: '<path d="M4 8.5h16M4 15.5h10"/>',
    close: '<path d="m6.5 6.5 11 11M17.5 6.5l-11 11"/>',
    right: '<path d="m10 6.5 5.5 5.5-5.5 5.5"/>',
    left: '<path d="M14 6.5 8.5 12l5.5 5.5"/>',
    down: '<path d="m6.5 10 5.5 5.5 5.5-5.5"/>',
    plus: '<path d="M12 5.5v13M5.5 12h13"/>',
    minus: '<path d="M5.5 12h13"/>',
    trash: '<path class="t" d="M6.75 8h10.5l-.75 11.1a2 2 0 0 1-2 1.9h-5a2 2 0 0 1-2-1.9z"/><path d="M4.75 8h14.5M10 4.5h4M6.75 8l.75 11.1a2 2 0 0 0 2 1.9h5a2 2 0 0 0 2-1.9L17.25 8M10.5 11.75v5M13.5 11.75v5"/>',
    truck: '<path class="t" d="M3 6.75h10.75v9.5H3z"/><path d="M3 6.75h10.75v9.5H3zM13.75 9.5h3.6l3.4 3.4v3.35h-7"/><circle cx="7" cy="17.75" r="1.75"/><circle cx="17" cy="17.75" r="1.75"/>',
    store: '<path class="t" d="M4.75 10.5v9h14.5v-9"/><path d="M4 9.5 5.6 4.5h12.8L20 9.5a2.65 2.65 0 0 1-5.3 0 2.7 2.7 0 0 1-5.4 0A2.65 2.65 0 0 1 4 9.5zM4.75 11.5v8h14.5v-8M10 19.5v-4.75h4v4.75"/>',
    clock: '<circle class="t" cx="12" cy="12" r="8.25"/><circle cx="12" cy="12" r="8.25"/><path d="M12 7.75V12l2.75 1.75"/>',
    bolt: '<path class="t" d="M13.25 3.5 5.5 13.5h6l-1 7 8-10h-6z"/><path d="M13.25 3.5 5.5 13.5h6l-1 7 8-10h-6z"/>',
    calendar: '<path class="t" d="M4 9.5h16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2z"/><rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 9.5h16M8.5 3.5v3M15.5 3.5v3M8 13.5h2M14 13.5h2M8 16.75h2"/>',
    card: '<path class="t" d="M3 10h18V7.5a2.5 2.5 0 0 0-2.5-2.5h-13A2.5 2.5 0 0 0 3 7.5z"/><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 10h18M6.5 15h3.5"/>',
    cash: '<circle class="t" cx="12" cy="12" r="2.75"/><rect x="2.75" y="6" width="18.5" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.75"/><path d="M6 10v4M18 10v4"/>',
    wallet: '<rect class="t" x="3.25" y="7.25" width="17.5" height="12.5" rx="2.5"/><path d="M4.5 7.25V6.5a2 2 0 0 1 2-2h10v2.75"/><rect x="3.25" y="7.25" width="17.5" height="12.5" rx="2.5"/><path d="M15.5 13.5h1.75"/>',
    gift: '<rect class="t" x="3.75" y="8" width="16.5" height="4" rx="1.25"/><rect x="3.75" y="8" width="16.5" height="4" rx="1.25"/><path d="M5.25 12v6.75a1.5 1.5 0 0 0 1.5 1.5h10.5a1.5 1.5 0 0 0 1.5-1.5V12M12 8v12.25M12 8c-1.4-2.9-4.75-3.4-4.75-1.4S10.1 8 12 8zm0 0c1.4-2.9 4.75-3.4 4.75-1.4S13.9 8 12 8z"/>',
    tag: '<path class="t" d="M3.5 4.75v6.6c0 .5.2 1 .55 1.35l8 8a1.5 1.5 0 0 0 2.1 0l6.1-6.1a1.5 1.5 0 0 0 0-2.1l-8-8a1.9 1.9 0 0 0-1.35-.55H4.75c-.7 0-1.25.55-1.25 1.25z"/><path d="M3.5 4.75v6.6c0 .5.2 1 .55 1.35l8 8a1.5 1.5 0 0 0 2.1 0l6.1-6.1a1.5 1.5 0 0 0 0-2.1l-8-8a1.9 1.9 0 0 0-1.35-.55H4.75c-.7 0-1.25.55-1.25 1.25z"/><circle cx="8" cy="8" r="1.25"/>',
    check: '<path d="m5.5 12.5 4.25 4.25L18.5 8"/>',
    checkc: '<circle class="t" cx="12" cy="12" r="8.75"/><circle cx="12" cy="12" r="8.75"/><path d="m8.25 12.25 2.6 2.6 4.9-5.35"/>',
    star: '<path d="m12 3.75 2.5 5.1 5.6.8-4.05 3.95.95 5.6L12 16.55 7 19.2l.95-5.6L3.9 9.65l5.6-.8z" fill="currentColor" stroke="none"/>',
    staro: '<path class="t" d="m12 3.75 2.5 5.1 5.6.8-4.05 3.95.95 5.6L12 16.55 7 19.2l.95-5.6L3.9 9.65l5.6-.8z"/><path d="m12 3.75 2.5 5.1 5.6.8-4.05 3.95.95 5.6L12 16.55 7 19.2l.95-5.6L3.9 9.65l5.6-.8z"/>',
    pin: '<path class="t" d="M12 20.75s-6.75-5.85-6.75-11A6.75 6.75 0 0 1 12 3a6.75 6.75 0 0 1 6.75 6.75c0 5.15-6.75 11-6.75 11z"/><path d="M12 20.75s-6.75-5.85-6.75-11A6.75 6.75 0 0 1 12 3a6.75 6.75 0 0 1 6.75 6.75c0 5.15-6.75 11-6.75 11z"/><circle cx="12" cy="9.75" r="2.5"/>',
    phone: '<path class="t" d="M5.25 3.75h3.2l1.75 4.4-2.2 1.45a10.8 10.8 0 0 0 6.4 6.4l1.45-2.2 4.4 1.75v3.2a1.5 1.5 0 0 1-1.6 1.5C10.6 19.75 4.25 13.4 3.75 5.35a1.5 1.5 0 0 1 1.5-1.6z"/><path d="M5.25 3.75h3.2l1.75 4.4-2.2 1.45a10.8 10.8 0 0 0 6.4 6.4l1.45-2.2 4.4 1.75v3.2a1.5 1.5 0 0 1-1.6 1.5C10.6 19.75 4.25 13.4 3.75 5.35a1.5 1.5 0 0 1 1.5-1.6z"/>',
    mail: '<rect class="t" x="3.25" y="5.25" width="17.5" height="13.5" rx="2.5"/><rect x="3.25" y="5.25" width="17.5" height="13.5" rx="2.5"/><path d="m4 7 8 6.25L20 7"/>',
    box: '<path class="t" d="m3.75 7.75 8.25 4.5v8.5l-8.25-4.5z"/><path d="m12 3.25 8.25 4.5v8.5L12 20.75l-8.25-4.5v-8.5z"/><path d="m3.75 7.75 8.25 4.5 8.25-4.5M12 12.25v8.5M7.9 5.5l8.25 4.5"/>',
    logout: '<path d="M14 4.25h3.75a2 2 0 0 1 2 2v11.5a2 2 0 0 1-2 2H14M10.25 16 6.25 12l4-4M6.5 12h9.75"/>',
    home: '<path class="t" d="M4.75 10.25 12 4.5l7.25 5.75v9.25H4.75z"/><path d="M3.75 11 12 4.5l8.25 6.5M5.25 9.75v9.75h13.5V9.75M10 19.5v-5.25h4v5.25"/>',
    grid: '<rect class="t" x="4" y="4" width="7" height="7" rx="2"/><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
    edit: '<path class="t" d="M4.5 19.5h3.75L18.9 8.85l-3.75-3.75L4.5 15.75z"/><path d="M4.5 19.5h3.75L18.9 8.85a1.5 1.5 0 0 0 0-2.1L17.25 5.1a1.5 1.5 0 0 0-2.1 0L4.5 15.75zM13.5 6.75l3.75 3.75"/>',
    coins: '<ellipse class="t" cx="9" cy="7.25" rx="5.75" ry="2.75"/><ellipse cx="9" cy="7.25" rx="5.75" ry="2.75"/><path d="M3.25 7.25v4.5c0 1.5 2.6 2.75 5.75 2.75s5.75-1.25 5.75-2.75v-4.5"/><path d="M9.25 14.5v2.25c0 1.5 2.6 2.75 5.75 2.75s5.75-1.25 5.75-2.75v-4.5c0-1.45-2.3-2.65-5.25-2.75"/>',
    ticket: '<path class="t" d="M3.5 8.25a2 2 0 0 0 2-2h13a2 2 0 0 0 2 2v1.5a2.25 2.25 0 0 0 0 4.5v1.5a2 2 0 0 0-2 2h-13a2 2 0 0 0-2-2v-1.5a2.25 2.25 0 0 0 0-4.5z"/><path d="M3.5 8.25a2 2 0 0 0 2-2h13a2 2 0 0 0 2 2v1.5a2.25 2.25 0 0 0 0 4.5v1.5a2 2 0 0 0-2 2h-13a2 2 0 0 0-2-2v-1.5a2.25 2.25 0 0 0 0-4.5z"/><path d="M14.25 6.75v10.5" stroke-dasharray="1.5 2.25"/>',
    palette: '<path class="t" d="M12 3.75a8.25 8.25 0 1 0 0 16.5c1.15 0 1.75-.85 1.75-1.75 0-1.15-1-1.55-1-2.65 0-1 .8-1.6 1.75-1.6h2.1a3.6 3.6 0 0 0 3.6-3.6c0-3.65-3.65-6.9-8.2-6.9z"/><path d="M12 3.75a8.25 8.25 0 1 0 0 16.5c1.15 0 1.75-.85 1.75-1.75 0-1.15-1-1.55-1-2.65 0-1 .8-1.6 1.75-1.6h2.1a3.6 3.6 0 0 0 3.6-3.6c0-3.65-3.65-6.9-8.2-6.9z"/><circle cx="7.75" cy="11" r="1.1"/><circle cx="10.25" cy="7.5" r="1.1"/><circle cx="14.5" cy="7.5" r="1.1"/>',
    sun: '<circle class="t" cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="4"/><path d="M12 3v1.75M12 19.25V21M3 12h1.75M19.25 12H21M5.65 5.65l1.25 1.25M17.1 17.1l1.25 1.25M5.65 18.35l1.25-1.25M17.1 6.9l1.25-1.25"/>',
    moon: '<path class="t" d="M19.75 14.25A7.75 7.75 0 0 1 9.75 4.25a8 8 0 1 0 10 10z"/><path d="M19.75 14.25A7.75 7.75 0 0 1 9.75 4.25a8 8 0 1 0 10 10z"/>',
    arrow: '<path d="M4.75 12h14.5M13.75 6.5 19.25 12l-5.5 5.5"/>',
    filter: '<path d="M4 7h16M7 12h10M10 17h4"/>',
    eye: '<circle class="t" cx="12" cy="12" r="3"/><path d="M2.75 12S6.25 5.75 12 5.75 21.25 12 21.25 12 17.75 18.25 12 18.25 2.75 12 2.75 12z"/><circle cx="12" cy="12" r="3"/>',
    image: '<path class="t" d="m3.5 17 5-5 4.25 4.25 2.5-2.5 5.25 5.25H5.5a2 2 0 0 1-2-2z"/><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="15.25" cy="9" r="1.5"/><path d="m3.5 17 5-5 4.25 4.25M12.75 16.25l2.5-2.5 5.25 5.25"/>',
    sparkle: '<path class="t" d="M11 3.5c.55 4.45 2.05 5.95 6.5 6.5-4.45.55-5.95 2.05-6.5 6.5-.55-4.45-2.05-5.95-6.5-6.5 4.45-.55 5.95-2.05 6.5-6.5z"/><path d="M11 3.5c.55 4.45 2.05 5.95 6.5 6.5-4.45.55-5.95 2.05-6.5 6.5-.55-4.45-2.05-5.95-6.5-6.5 4.45-.55 5.95-2.05 6.5-6.5zM18.5 15c.25 1.75.85 2.35 2.5 2.5-1.65.25-2.25.85-2.5 2.5-.25-1.65-.85-2.25-2.5-2.5 1.65-.15 2.25-.75 2.5-2.5z"/>',
    leaf: '<path class="t" d="M5.25 18.75C5.25 11 10 5.25 19.75 5.25c0 9.75-5.75 14.5-13.5 14.5z"/><path d="M5.25 18.75C5.25 11 10 5.25 19.75 5.25c0 9.75-5.75 14.5-13.5 14.5zM5.25 18.75l7.5-7.5"/>',
    shield: '<path class="t" d="M12 3.25 4.75 6v5.5c0 4.4 3.1 8 7.25 9.25 4.15-1.25 7.25-4.85 7.25-9.25V6z"/><path d="M12 3.25 4.75 6v5.5c0 4.4 3.1 8 7.25 9.25 4.15-1.25 7.25-4.85 7.25-9.25V6z"/><path d="m9.25 12 2 2 3.75-3.85"/>',
    refresh: '<path d="M4.75 12a7.25 7.25 0 0 1 12.6-4.9L19.5 9.5M19.5 4.75V9.5h-4.75M19.25 12a7.25 7.25 0 0 1-12.6 4.9L4.5 14.5M4.5 19.25V14.5h4.75"/>',
    chat: '<path class="t" d="M4.25 6.25a2 2 0 0 1 2-2h11.5a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9.5l-5.25 4z"/><path d="M4.25 6.25a2 2 0 0 1 2-2h11.5a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9.5l-5.25 4zM8.5 9.25h7M8.5 12.25h4.5"/>',
    copy: '<rect class="t" x="8.25" y="8.25" width="11.5" height="11.5" rx="2.25"/><rect x="8.25" y="8.25" width="11.5" height="11.5" rx="2.25"/><path d="M15.75 8.25V6.5a2.25 2.25 0 0 0-2.25-2.25h-7A2.25 2.25 0 0 0 4.25 6.5v7a2.25 2.25 0 0 0 2.25 2.25h1.75"/>',
    note: '<path class="t" d="M14.75 3.75v4.5h4.5"/><path d="M5.25 5.75a2 2 0 0 1 2-2h7.5l4.5 4.5v10a2 2 0 0 1-2 2H7.25a2 2 0 0 1-2-2z"/><path d="M14.75 3.75v4.5h4.5M8.75 12.5h6.5M8.75 16h4.5"/>',
    lock: '<rect class="t" x="5" y="10.25" width="14" height="10" rx="2.5"/><rect x="5" y="10.25" width="14" height="10" rx="2.5"/><path d="M8 10.25V7.75a4 4 0 0 1 8 0v2.5M12 14.25v2"/>',
    insta: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".9" fill="currentColor"/>',
    fb: '<path d="M14.5 8.5H16V5h-2.5C11 5 10 6.6 10 9v2H8v3.5h2V21h3.5v-6.5H16l.5-3.5h-3V9.2c0-.5.3-.7 1-.7z"/>',
    tiktok: '<path d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5M14 4c.5 2.7 2.3 4.3 5 4.5"/>',
    google: '<path d="M20.5 12.2c0-.7-.1-1.3-.2-1.9H12v3.6h4.8a4.2 4.2 0 0 1-1.8 2.7v2.2h2.9c1.7-1.6 2.6-3.9 2.6-6.6z"/><path d="M12 21c2.4 0 4.5-.8 5.9-2.2L15 16.6c-.8.6-1.8.9-3 .9-2.3 0-4.3-1.6-5-3.7H4v2.3A9 9 0 0 0 12 21z"/><path d="M7 13.8a5.4 5.4 0 0 1 0-3.6V7.9H4a9 9 0 0 0 0 8.2z"/><path d="M12 6.5c1.3 0 2.5.5 3.4 1.3L18 5.3A9 9 0 0 0 4 7.9l3 2.3c.7-2.1 2.7-3.7 5-3.7z"/>',
    apple: '<path d="M16.4 12.6c0-2.2 1.8-3.2 1.9-3.3-1-1.5-2.6-1.7-3.2-1.7-1.4-.1-2.6.8-3.3.8-.7 0-1.7-.8-2.9-.8-1.5 0-2.9.9-3.6 2.2-1.6 2.7-.4 6.7 1.1 8.9.8 1.1 1.6 2.3 2.8 2.2 1.1 0 1.6-.7 2.9-.7s1.7.7 2.9.7 2-1.1 2.7-2.2c.9-1.2 1.2-2.4 1.2-2.5-.1 0-2.5-.9-2.5-3.6zM14.2 6c.6-.8 1-1.8.9-2.8-.9 0-2 .6-2.6 1.4-.6.6-1.1 1.7-.9 2.7 1 .1 2-.5 2.6-1.3z"/>'
  };
  function icon(name, cls) {
    return '<span class="i ' + (cls || "") + '" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || ICONS.image) + "</svg></span>";
  }
  function hydrateIcons(root) {
    (root || document).querySelectorAll("[data-i]").forEach(function (el) {
      if (el.dataset.iDone) return;
      el.dataset.iDone = "1";
      el.outerHTML = icon(el.dataset.i, el.className);
    });
  }
  // Theme-tinted image placeholder. ar = CSS aspect-ratio, e.g. "4 / 5"
  function ph(label, opts) {
    opts = opts || {};
    var style = opts.ar ? ' style="--ar:' + opts.ar + '"' : "";
    return '<div class="ph ' + (opts.cls || "") + '"' + style + ">" + (label === false ? "" : '<span class="ph__label">' + icon(opts.icon || "image") + (label ? "<span>" + label + "</span>" : "") + "</span>") + "</div>";
  }
  function hydratePlaceholders(root) {
    (root || document).querySelectorAll("[data-ph]").forEach(function (el) {
      var label = el.getAttribute("data-ph");
      var html = ph(label === "-" ? false : label, { ar: el.dataset.ar, icon: el.dataset.icon, cls: el.className });
      // A real photo: <div data-ph="…" data-src="photo.jpg" data-alt="…"> → lazy <img> that fades in
      if (el.dataset.src) html = html.replace(/<\/div>$/, '<img src="' + el.dataset.src + '" alt="' + esc(el.dataset.alt || "") + '" loading="lazy" decoding="async" onload="this.classList.add(\'is-loaded\')"></div>');
      el.outerHTML = html;
    });
  }
  // Lazy reveal ─ placeholders shimmer until they scroll into view, then settle ("develop");
  // sections and page heads rise in once. Nothing is hidden without JS or under reduced motion.
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var lazyIO = ("IntersectionObserver" in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      lazyIO.unobserve(e.target);
      var el = e.target;
      if (el.classList.contains("ph")) setTimeout(function () { el.classList.add("is-in"); }, 120 + Math.random() * 260);
      else el.classList.add("rv-in");
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }) : null;
  function watchLazy(root) {
    if (!lazyIO || REDUCED) { $$(".ph", root).forEach(function (p) { p.classList.add("is-in"); }); return; }
    $$(".ph:not(.is-in):not([data-lz])", root).forEach(function (p) { p.dataset.lz = "1"; lazyIO.observe(p); });
  }
  function initReveal() {
    if (!lazyIO || REDUCED) return;
    document.documentElement.classList.add("reveal-on");
    $$("main > section:not(.hero-v), main > .about-v > section, main > .about-v > .section, main .page-head, main > .container, .acct__main > *, footer.footer").forEach(function (sec) {
      if (sec.classList.contains("rv")) return;
      sec.classList.add("rv");
      var kids = sec.querySelectorAll(":scope > .container > *, :scope > *:not(.container)");
      Array.prototype.slice.call(kids, 0, 8).forEach(function (k, i) { k.style.setProperty("--rv-i", i); });
      lazyIO.observe(sec);
    });
    // safety net: anything still waiting after 4 s is shown
    setTimeout(function () { $$(".rv:not(.rv-in)").forEach(function (s) { if (s.getBoundingClientRect().top < innerHeight) s.classList.add("rv-in"); }); }, 4000);
  }
  // re-scan for placeholders that scripts render later (product grids, menus, drawers)
  if ("MutationObserver" in window) {
    var lzTimer;
    new MutationObserver(function () { clearTimeout(lzTimer); lzTimer = setTimeout(function () { watchLazy(document); }, 60); }).observe(document.documentElement, { childList: true, subtree: true });
  }

  function money(n) {
    var v = Math.round(n * 100) / 100;
    return CONFIG.currency + " " + v.toLocaleString("en-US", { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function byId(id) { for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === id) return PRODUCTS[i]; return null; }
  function catName(slug) { for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].slug === slug) return CATEGORIES[i].name; return slug; }
  function today() { return new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }); }
  function param(k) { return new URLSearchParams(location.search).get(k); }
  function initials() { return (USER.first[0] + USER.last[0]).toUpperCase(); }

  function toast(msg, type) {
    var wrap = $(".toast-wrap");
    if (!wrap) return;
    var t = document.createElement("div");
    t.className = "toast toast--" + (type || "success");
    t.setAttribute("role", "status");
    t.innerHTML = icon(type === "error" ? "close" : "checkc") + "<span>" + msg + "</span>";
    wrap.appendChild(t);
    setTimeout(function () { t.classList.add("is-leaving"); setTimeout(function () { t.remove(); }, 260); }, 2600);
  }
  function confetti(x, y) {
    var colors = ["var(--brand)", "var(--accent)", "var(--success)", "#FFD166"];
    for (var i = 0; i < 26; i++) {
      var c = document.createElement("span");
      c.className = "confetti";
      c.style.left = x + "px";
      c.style.top = y + "px";
      c.style.background = colors[i % colors.length];
      c.style.setProperty("--dx", (Math.random() * 240 - 120) + "px");
      c.style.setProperty("--dy", (Math.random() * -160 - 30) + "px");
      c.style.setProperty("--rot", (Math.random() * 720 - 360) + "deg");
      document.body.appendChild(c);
      setTimeout(c.remove.bind(c), 1200);
    }
  }

  // ---------- Overlay plumbing (one backdrop, one open overlay) ----------
  var openEl = null;
  function openOverlay(key) {
    var el = $('[data-overlay="' + key + '"]') || $('[data-modal="' + key + '"]');
    if (!el) return;
    if (openEl && openEl !== el) openEl.classList.remove("is-open");
    openEl = el;
    el.classList.add("is-open");
    $(".backdrop").classList.add("is-open");
    document.body.classList.add("no-scroll");
    var f = el.querySelector("[autofocus], input:not([type=hidden])");
    if (f && key === "search") setTimeout(function () { f.focus(); }, 60);
    el.dispatchEvent(new CustomEvent("overlay:open"));
  }
  function closeOverlay() {
    if (openEl) openEl.classList.remove("is-open");
    openEl = null;
    var b = $(".backdrop");
    if (b) b.classList.remove("is-open");
    document.body.classList.remove("no-scroll");
  }

  /* ================================================================
     4. SHELL — header, footer, drawers, search, theme panel
     ================================================================ */
  // Main row = product categories (built from CATEGORIES). Info pages sit small in the top bar.
  function subHref(c, sub) { return "shop.html?cat=" + c.slug + "&sub=" + encodeURIComponent(sub.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")); }
  function catNav() { return [["shop.html", "All products"]].concat(CATEGORIES.map(function (c) { return ["shop.html?cat=" + c.slug, c.name]; })); }
  var INFO_NAV = [["about.html", "About"], ["branches.html", "Branches"], ["blog.html", "Blog"], ["contact.html", "Contact us"], ["faqs.html", "FAQs"]];
  function logoHTML() {
    if (CONFIG.logo) {
      return '<a href="index.html" class="logo" aria-label="' + CONFIG.brand + ' home"><img class="logo-img' + (CONFIG.logoDark ? " logo-img--light" : "") + '" src="' + CONFIG.logo + '" alt="' + CONFIG.brand + '">' +
        (CONFIG.logoDark ? '<img class="logo-img logo-img--dark" src="' + CONFIG.logoDark + '" alt="" aria-hidden="true">' : "") + "</a>";
    }
    return '<a href="index.html" class="logo" aria-label="' + CONFIG.brand + ' home"><span class="logo__mark">' + CONFIG.brand[0] + "</span><span>" + CONFIG.brand + "<small>" + CONFIG.tagline + "</small></span></a>";
  }
  function renderHeader() {
    var mount = $("#site-header");
    if (!mount) return;
    var page = document.body.dataset.page;
    if (page === "checkout" || page === "payment") {
      mount.outerHTML = '<header class="header header--minimal"><div class="container header__bar">' + logoHTML() +
        '<span class="row muted" style="font-size:13px">' + icon("lock", "i-16") + "Secure checkout</span></div></header>";
      return;
    }
    var here = (location.pathname.split("/").pop() || "index.html") + location.search;
    var nav = catNav().map(function (n) {
      var link = '<a href="' + n[0] + '"' + (n[0] === here ? ' class="is-active" aria-current="page"' : "") + ">" + n[1] + "</a>";
      var c = CATEGORIES.filter(function (x) { return "shop.html?cat=" + x.slug === n[0]; })[0];
      if (!c || !c.menu || !c.subs) return link;
      return '<div class="navdrop" data-navdrop><a href="' + n[0] + '" class="navdrop__link' + (n[0] === here ? " is-active" : "") + '" aria-haspopup="true" aria-expanded="false">' + n[1] + icon("down", "i-16") + "</a>" +
        '<div class="navdrop__panel"><div class="navdrop__list">' + c.subs.map(function (sb) { return '<a href="' + subHref(c, sb) + '">' + sb + "</a>"; }).join("") + "</div>" +
        '<a class="navdrop__all" href="' + n[0] + '">Shop all ' + c.name.toLowerCase() + icon("arrow", "i-16") + "</a></div></div>";
    }).join("");
    var info = INFO_NAV.map(function (n) { return '<a href="' + n[0] + '"' + (here.indexOf(n[0]) === 0 || (n[0] === "blog.html" && here.indexOf("blog-post.html") === 0) ? ' class="is-active"' : "") + ">" + n[1] + "</a>"; }).join("");
    var locMenu = '<div class="locmenu" data-locmenu>' +
      '<button type="button" class="locmenu__toggle" data-loc-toggle aria-haspopup="true" aria-expanded="false"><span class="locmenu__tag">Location</span>' + icon("truck", "i-18") +
      '<span class="locmenu__text"><span data-loc-street>Street 9</span> <b data-loc-place>| New Cairo, Cairo</b></span></button>' +
      '<form class="locmenu__panel" data-loc-form>' +
      '<p class="locmenu__title">Choose your delivery location</p>' +
      '<p class="loc-gate-only locmenu__copy">Stock differs by branch: pick your area and we’ll only show what we can deliver to you.</p>' +
      '<p class="loc-hint" data-loc-hint hidden></p>' + geoRows(false) +
      '<button type="submit" class="btn btn--primary btn--block">Confirm location</button></form></div>';
    var locBar = '<div class="header__locbar"><div class="container"><button type="button" class="locbar" data-open="location">' + icon("truck", "i-18") +
      '<span class="locbar__text"><small>Location</small> <b><span data-loc-street>Street 9</span> <span data-loc-place>| New Cairo, Cairo</span></b></span>' + icon("down", "i-16") + "</button></div></div>";
    var cats = CATEGORIES.map(function (c) { var h = "shop.html?cat=" + c.slug; return '<a href="' + h + '"' + (h === here ? ' class="is-active"' : "") + ">" + c.name + "</a>"; }).join("");
    var quick = '<div class="quickmenu" data-quickmenu><button type="button" class="icon-btn" data-quick-toggle aria-haspopup="true" aria-expanded="false" aria-label="Quick links">' + icon("menu") + "</button>" +
      '<div class="quickmenu__panel"><p class="quickmenu__title">Quick links</p>' + INFO_NAV.map(function (n) { return '<a href="' + n[0] + '">' + n[1] + icon("right", "i-16") + "</a>"; }).join("") +
      '<hr><a href="my-account-orders.html">Track my order' + icon("right", "i-16") + '</a><a href="my-account.html">My account' + icon("right", "i-16") + "</a></div></div>";
    mount.outerHTML =
      '<div class="topbar"><div class="container topbar__inner"><p class="topbar__promo">' + CONFIG.announcement + "</p>" +
      '<a class="topbar__flash" href="shop.html?cat=best">' + icon("bolt", "i-16") + "<b>Flash sale</b><span>Up to 40% off · ends in</span>" + '<span class="countdown" data-countdown></span><u>Shop now</u></a>' +
      '<nav class="topbar__links" aria-label="Information">' + info + "</nav></div></div>" +
      '<header class="header"><div class="container header__bar">' +
      '<button class="icon-btn hamburger" data-open="menu" aria-label="Open menu">' + icon("menu") + "</button>" +
      logoHTML() + locMenu +
      '<nav class="hdr-inline" aria-label="Shop categories">' + cats + "</nav>" +
      '<div class="header__actions">' +
      '<a class="lang-link" href="#" lang="ar" dir="rtl" hreflang="ar" data-lang-switch aria-label="Switch to Arabic">العربية</a>' +
      '<button class="icon-btn" data-open="search" aria-label="Search">' + icon("search") + "</button>" +
      '<a class="icon-btn hide-xs" href="my-account-favorites.html" aria-label="Favourites">' + icon("heart") + '<span class="badge-count" data-fav-count></span></a>' +
      '<a class="icon-btn" href="my-account.html" aria-label="My account">' + icon("user") + "</a>" +
      '<button class="icon-btn cartbtn" data-open="cart" aria-label="Cart">' + icon("bag") + '<span class="badge-count badge-hot" data-cart-count></span></button>' +
      quick + "</div></div>" +
      '<nav class="header__nav" aria-label="Shop categories"><div class="container nav">' + megaHTML() + nav + "</div></nav>" +
      locBar +
      "</header>";
  }
  // Abu Auf–style "All products" mega menu: categories on the left, the hovered
  // category's products + a promo tile on the right.
  function megaHTML() {
    var side = CATEGORIES.map(function (c, i) { return '<button type="button" class="mega__cat' + (i ? "" : " is-active") + '" data-mega-cat="' + c.slug + '">' + icon(c.icon, "i-18") + "<span>" + c.name + "</span>" + icon("right", "i-16") + "</button>"; }).join("");
    var panes = CATEGORIES.map(function (c, i) {
      var count = PRODUCTS.filter(function (p) { return p.cat === c.slug; }).length;
      return '<div class="mega__pane' + (i ? "" : " is-active") + '" data-mega-pane="' + c.slug + '"><div class="mega__head"><span><b>' + c.name + "</b><small>" + c.subs.length + " collections · " + count + ' products</small></span><a class="link" href="shop.html?cat=' + c.slug + '">Shop all ' + c.name.toLowerCase() + "</a></div>" +
        '<div class="mega__body"><div class="mega__subs">' + c.subs.map(function (sb) { return '<a class="mega__sub" href="' + subHref(c, sb) + '"><span>' + sb + "</span>" + icon("arrow", "i-16") + "</a>"; }).join("") + "</div>" +
        '<a class="mega__promo" href="shop.html?cat=' + c.slug + '">' + ph("Promo 600×800", { cls: "ph--dark", ar: "3 / 4" }) + "<span><small>This week</small><b>Save up to 25% on " + c.name.toLowerCase() + "</b></span></a></div></div>";
    }).join("");
    return '<div class="mega" data-mega><button type="button" class="mega__btn" data-mega-toggle aria-expanded="false">' + icon("menu", "i-18") + "All products" + icon("down", "i-16") + "</button>" +
      '<div class="mega__panel"><div class="mega__side">' + side + '<a class="mega__all" href="shop.html">View all products' + icon("arrow", "i-16") + "</a></div>" + panes + "</div></div>";
  }
  // Header over hero: the page measures the header so the hero can slide under it,
  // and the header turns solid once the page scrolls.
  // Floating cart: appears under the sticky category row when the header bar (and its cart) scrolls away
  function initCartDock() {
    var hdr = $(".header:not(.header--minimal)"); if (!hdr) return;
    document.body.insertAdjacentHTML("beforeend", '<button type="button" class="cart-dock" data-open="cart" aria-label="Open cart"><span class="cart-dock__icon">' + icon("bag") + '<span class="badge-count badge-hot" data-cart-count></span></span><span data-cart-total></span></button>');
    var dock = $(".cart-dock");
    function sync() { var hidden = hdr.getBoundingClientRect().top < -(parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 72) + 2; dock.classList.toggle("is-shown", hidden && scrollY > 80); }
    addEventListener("scroll", sync, { passive: true }); addEventListener("resize", sync); sync();
    renderCart();
  }
  function initHeaderOverlay() {
    var hdr = $(".header"); if (!hdr || document.body.dataset.page !== "home") return;
    var root = document.documentElement;
    function measure() { root.style.setProperty("--hdr-real", hdr.offsetHeight + "px"); }
    function onScroll() { hdr.classList.toggle("is-solid", scrollY > 24 || !!$(".header [data-locmenu].is-open, .header [data-mega].is-open, .header [data-quickmenu].is-open")); }
    measure(); onScroll();
    addEventListener("resize", measure);
    addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", function () { setTimeout(onScroll, 0); });
    document.addEventListener("ob:layout", function () { setTimeout(function () { measure(); onScroll(); }, 30); });
  }
  function initNavDrops() {
    $$("[data-navdrop]").forEach(function (d) {
      var link = $(".navdrop__link", d), t;
      function set(open) { d.classList.toggle("is-open", open); link.setAttribute("aria-expanded", String(open)); }
      d.addEventListener("mouseenter", function () { clearTimeout(t); set(true); });
      d.addEventListener("mouseleave", function () { t = setTimeout(function () { set(false); }, 120); });
      d.addEventListener("focusin", function () { set(true); });
      d.addEventListener("focusout", function (e) { if (!d.contains(e.relatedTarget)) set(false); });
      link.addEventListener("keydown", function (e) { if (e.key === "ArrowDown") { e.preventDefault(); set(true); var f = $(".navdrop__list a", d); if (f) f.focus(); } });
      d.addEventListener("keydown", function (e) { if (e.key === "Escape") { set(false); link.focus(); } });
    });
  }
  function initLangSwitch() {
    $$("[data-lang-switch]").forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); toast("Arabic version is coming soon"); }); });
  }
  function initHeaderMenus() {
    function wire(rootSel, toggleSel) {
      var root = $(rootSel); if (!root) return;
      var btn = $(toggleSel, root);
      btn.addEventListener("click", function (e) { e.stopPropagation(); var open = !root.classList.contains("is-open"); closeMenus(); root.classList.toggle("is-open", open); btn.setAttribute("aria-expanded", String(open)); });
    }
    function closeMenus() { $$("[data-mega], [data-quickmenu]").forEach(function (m) { m.classList.remove("is-open"); var b = $("[aria-expanded]", m); if (b) b.setAttribute("aria-expanded", "false"); }); }
    wire("[data-mega]", "[data-mega-toggle]");
    wire("[data-quickmenu]", "[data-quick-toggle]");
    document.addEventListener("click", function (e) { if (!e.target.closest("[data-mega]") && !e.target.closest("[data-quickmenu]")) closeMenus(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenus(); });
    $$("[data-mega-cat]").forEach(function (b) {
      var show = function () { $$("[data-mega-cat]").forEach(function (x) { x.classList.toggle("is-active", x === b); }); $$("[data-mega-pane]").forEach(function (p) { p.classList.toggle("is-active", p.dataset.megaPane === b.dataset.megaCat); }); };
      b.addEventListener("mouseenter", show); b.addEventListener("focus", show); b.addEventListener("click", function () { location.href = "shop.html?cat=" + b.dataset.megaCat; });
    });
  }
  // Flash sale countdown: runs to midnight, shown wherever [data-countdown] sits (top bar, product page)
  function initCountdowns() {
    var els = $$("[data-countdown]"); if (!els.length) return;
    function pad(n) { return (n < 10 ? "0" : "") + n; }
    function tick() {
      var now = new Date(), end = new Date(now); end.setHours(23, 59, 59, 999);
      var s = Math.max(0, Math.floor((end - now) / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
      els.forEach(function (el) {
        el.innerHTML = el.hasAttribute("data-countdown-boxes")
          ? "<span><b>" + pad(h) + "</b><small>Hours</small></span><i>:</i><span><b>" + pad(m) + "</b><small>Mins</small></span><i>:</i><span><b>" + pad(sec) + "</b><small>Secs</small></span>"
          : pad(h) + ":" + pad(m) + ":" + pad(sec);
      });
    }
    tick(); setInterval(tick, 1000);
  }

  function renderFooter() {
    var mount = $("#site-footer");
    if (!mount) return;
    if (document.body.dataset.page === "checkout" || document.body.dataset.page === "payment") {
      mount.outerHTML = '<footer class="footer"><div class="container footer__bottom"><span>© 2026 ' + CONFIG.brand + '. All rights reserved.</span><span class="row"><a href="terms.html">Terms</a><a href="privacy.html">Privacy</a><a href="returns.html">Returns</a></span></div></footer>';
      return;
    }
    function col(title, links) { return "<div><h4>" + title + "</h4><ul>" + links.map(function (l) { return '<li><a href="' + l[0] + '">' + l[1] + "</a></li>"; }).join("") + "</ul></div>"; }
    mount.outerHTML =
      '<footer class="footer">' +
      '<div class="footer__news"><div class="container"><div><h3>Join the newsletter</h3><p style="opacity:.85;margin-top:4px">New drops, offers and stories — once a week, no spam.</p></div>' +
      '<form data-demo-form="Thanks — you are subscribed!"><input class="input" type="email" required placeholder="Your email address" aria-label="Email" /><button class="btn">Subscribe</button></form></div></div>' +
      '<div class="container"><div class="footer__cols"><div>' + logoHTML() +
      '<p class="muted" style="margin-top:14px;max-width:300px;font-size:14px">A short description of your brand goes here. Two lines that say what you sell and why customers love it.</p>' +
      '<div class="socials"><a href="#" aria-label="Instagram">' + icon("insta", "i-18") + '</a><a href="#" aria-label="Facebook">' + icon("fb", "i-18") + '</a><a href="#" aria-label="TikTok">' + icon("tiktok", "i-18") + "</a></div></div>" +
      col("Shop", [["shop.html", "All products"], ["shop.html?cat=new", "New arrivals"], ["shop.html?cat=best", "Best sellers"], ["shop.html?cat=gifts", "Gift boxes"]]) +
      col("Account", [["my-account.html", "My account"], ["my-account-orders.html", "Orders"], ["my-account-wallet.html", "Wallet"], ["my-account-points.html", "Loyalty points"]]) +
      col("Help", [["faqs.html", "FAQs"], ["contact.html", "Contact us"], ["branches.html", "Branches"], ["returns.html", "Return policy"], ["terms.html", "Terms & conditions"], ["privacy.html", "Privacy policy"]]) +
      '</div><div class="footer__bottom"><span>© 2026 ' + CONFIG.brand + '. All rights reserved.</span><span class="pay-logos"><span>VISA</span><span>MC</span><span>MEEZA</span><span>COD</span></span></div></div></footer>';
  }
  function renderOverlays() {
    var cities = Object.keys(GEO).map(function (c) { return "<option>" + c + "</option>"; }).join("");
    document.body.insertAdjacentHTML("beforeend",
      '<div class="backdrop" data-close></div>' +
      // Cart drawer
      '<aside class="drawer" data-overlay="cart" aria-label="Cart"><div class="drawer__head"><h3>Your cart <span class="muted" data-cart-items-label></span></h3><a href="cart.html" class="link drawer__head-link">View cart</a><button class="icon-btn" data-close aria-label="Close">' + icon("close") + '</button></div>' +
      '<div class="drawer__body" data-cart-drawer></div><div class="drawer__foot" data-cart-foot></div></aside>' +
      // Mobile menu
      '<aside class="drawer drawer--left" data-overlay="menu" aria-label="Menu"><div class="drawer__head">' + logoHTML() + '<button class="icon-btn" data-close aria-label="Close">' + icon("close") + '</button></div><div class="drawer__body"><nav class="mobile-nav">' +
      '<p class="mobile-nav__title">Shop</p>' + catNav().map(function (n) { return '<a href="' + n[0] + '">' + n[1] + icon("right", "i-16") + "</a>"; }).join("") +
      '<p class="mobile-nav__title">Information</p>' + INFO_NAV.map(function (n) { return '<a href="' + n[0] + '">' + n[1] + icon("right", "i-16") + "</a>"; }).join("") +
      '</nav><div class="stack" style="margin-top:24px"><a class="btn btn--primary btn--block" href="login.html">Log in</a><a class="btn btn--secondary btn--block" href="register.html">Create account</a></div></div></aside>' +
      // Search
      '<div class="modal search-modal" data-overlay="search" role="dialog" aria-label="Search"><div class="search-box">' + icon("search") + '<input type="search" placeholder="Search products…" data-search-input aria-label="Search products" /><button class="icon-btn" data-close aria-label="Close">' + icon("close") + '</button></div><div class="search-results" data-search-results></div></div>' +
      // Location: bottom sheet on phones (the desktop picker is the header dropdown)
      '<form class="modal modal--sheet" data-overlay="location" data-loc-form role="dialog" aria-label="Choose your location"><span class="sheet-handle" aria-hidden="true"></span>' +
      '<div class="modal__head"><h3>Choose your location</h3><button type="button" class="icon-btn" data-close aria-label="Close">' + icon("close") + "</button></div>" +
      '<div class="modal__body stack"><p class="loc-gate-only locmenu__copy">Stock differs by branch: pick your area and we’ll only show what we can deliver to you.</p><p class="loc-hint" data-loc-hint hidden></p>' +
      geoRows(true) + '<button type="submit" class="btn btn--primary btn--block btn--lg">Confirm location</button></div></form>' +
      // First visit: ask for location once, then fall back to the picker
      '<div class="modal modal--welcome" data-overlay="welcome" role="dialog" aria-label="Allow location"><div class="wc">' +
      '<span class="wc__art" aria-hidden="true"><i></i><i></i>' + icon("pin", "i-28") + "</span>" +
      "<h2>Allow location for a better experience</h2>" +
      "<p>We deliver from the branch nearest to you, and stock differs by branch. Share your location once and we’ll pick your area automatically.</p>" +
      '<button type="button" class="btn btn--primary btn--block btn--lg" data-wc-allow>Allow location</button>' +
      '<button type="button" class="wc__skip" data-wc-skip>I’ll choose my area</button></div></div>' +
      '<div class="toast-wrap" aria-live="polite"></div>'
    );
  }

  function geoRows(stacked) {
    var row = function (label, attr, opts) { return '<label class="locrow' + (stacked ? " locrow--stack" : "") + '"><span>' + label + '</span><select class="select" ' + attr + ">" + opts + "</select></label>"; };
    return row("City", "data-geo-city", cityOptions()) + row("Area", "data-geo-area", "") + row("District", "data-geo-district", "");
  }
  function cityOptions() { return Object.keys(GEO).map(function (c) { return "<option>" + c + "</option>"; }).join(""); }
  // Cascading City → Area → District selects. Works for any container holding the three data attributes.
  function bindGeo(root, onChange) {
    var c = $("[data-geo-city]", root), a = $("[data-geo-area]", root), d = $("[data-geo-district]", root);
    if (!c || !a) return;
    function fillAreas(keep) {
      var areas = Object.keys(GEO[c.value] || {});
      a.innerHTML = areas.map(function (x) { return "<option" + (x === keep ? " selected" : "") + ">" + x + "</option>"; }).join("");
      fillDistricts();
    }
    function fillDistricts(keep) {
      if (!d) return;
      var ds = (GEO[c.value] || {})[a.value] || [];
      d.innerHTML = ds.map(function (x) { return "<option" + (x === keep ? " selected" : "") + ">" + x + "</option>"; }).join("");
    }
    c.addEventListener("change", function () { fillAreas(); onChange && onChange(); });
    a.addEventListener("change", function () { fillDistricts(); onChange && onChange(); });
    if (d) d.addEventListener("change", function () { onChange && onChange(); });
    return {
      set: function (city, area, district) { c.value = city; fillAreas(area); a.value = area; fillDistricts(district); if (d && district) d.value = district; },
      init: function () { fillAreas(); }
    };
  }

  function initShell() {
    document.addEventListener("click", function (e) {
      var o = e.target.closest("[data-open]");
      if (o) { e.preventDefault(); openOverlay(o.dataset.open); return; }
      if (e.target.closest("[data-close]")) { closeOverlay(); }
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeOverlay(); });

    // Location — Exception pattern.
    // Desktop: the header pill toggles a dropdown. Phones: the location card opens a bottom sheet.
    // First visit: a one-time "Allow location" prompt. Detection snaps to the nearest district in
    // GEO_POINTS (no map API); every failure lands on the manual picker, and dismissing the picker
    // during that first visit accepts the default area, so an area is always resolved.
    var DEFAULT_LOC = { city: "Cairo", area: "New Cairo", district: "Fifth Settlement" };
    var locForms = $$("[data-loc-form]"), menu = $("[data-locmenu]");
    var geos = locForms.map(function (f) { return bindGeo(f); });
    function current() { return load("location", null) || DEFAULT_LOC; }
    function paintLoc(v) {
      $$("[data-loc-place]").forEach(function (el) { el.textContent = "| " + v.area + ", " + v.city; });
      $$("[data-loc-street]").forEach(function (el) { el.textContent = v.district; });
      $$("[data-loc-label]").forEach(function (el) { el.textContent = v.area; });
    }
    function fillForms(v) { geos.forEach(function (g) { if (g) g.set(v.city, v.area, v.district); }); }
    function hint(msg) { $$("[data-loc-hint]").forEach(function (el) { el.textContent = msg || ""; el.hidden = !msg; }); }
    function closeMenu() { if (menu) { menu.classList.remove("is-open"); $("[data-loc-toggle]", menu).setAttribute("aria-expanded", "false"); } }
    function endGate() { document.body.classList.remove("loc-gate"); $(".backdrop").classList.remove("is-open"); document.body.classList.remove("no-scroll"); }
    function commit(v, quiet) {
      persist("location", v); paintLoc(v); fillForms(v); closeMenu(); endGate(); closeOverlay();
      if (!quiet) toast("Delivering to " + v.area + ", " + v.city);
    }
    function openPicker() {
      var desktop = menu && menu.offsetParent && matchMedia("(min-width: 768px)").matches;
      if (desktop) { menu.classList.add("is-open"); $("[data-loc-toggle]", menu).setAttribute("aria-expanded", "true"); } else openOverlay("location");
      if (document.body.classList.contains("loc-gate")) { $(".backdrop").classList.add("is-open"); document.body.classList.add("no-scroll"); }
    }
    function dismissGate() { if (document.body.classList.contains("loc-gate")) commit(current(), true); }
    paintLoc(current()); fillForms(current());
    locForms.forEach(function (f) {
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        commit({ city: $("[data-geo-city]", f).value, area: $("[data-geo-area]", f).value, district: $("[data-geo-district]", f).value });
      });
    });
    if (menu) {
      $("[data-loc-toggle]", menu).addEventListener("click", function () {
        if (menu.classList.contains("is-open")) { if (!document.body.classList.contains("loc-gate")) closeMenu(); return; }
        hint(""); fillForms(current()); openPicker();
      });
      document.addEventListener("click", function (e) {
        if (!menu.classList.contains("is-open") || e.target.closest("[data-locmenu]") || e.target.closest("[data-overlay]")) return;
        if (document.body.classList.contains("loc-gate")) dismissGate(); else closeMenu();
      });
    }
    $('[data-overlay="location"]') && $('[data-overlay="location"]').addEventListener("overlay:open", function () { fillForms(current()); });
    $(".backdrop").addEventListener("click", dismissGate);
    document.addEventListener("keydown", function (e) { if (e.key !== "Escape") return; if (document.body.classList.contains("loc-gate")) dismissGate(); else closeMenu(); });

    // First-visit prompt
    function km(a1, o1, a2, o2) {
      var rad = Math.PI / 180, dA = (a2 - a1) * rad, dO = (o2 - o1) * rad;
      var x = Math.sin(dA / 2) * Math.sin(dA / 2) + Math.cos(a1 * rad) * Math.cos(a2 * rad) * Math.sin(dO / 2) * Math.sin(dO / 2);
      return 12742 * Math.asin(Math.sqrt(x));
    }
    function toPicker(v, msg) {
      closeOverlay();
      setTimeout(function () { if (v) fillForms(v); document.body.classList.add("loc-gate"); hint(msg); openPicker(); }, 0);
    }
    var wc = $('[data-overlay="welcome"]');
    if (wc && load("location", null) === null && !load("loc-asked", false) && document.body.dataset.page !== "checkout" && document.body.dataset.page !== "payment") {
      persist("loc-asked", true);
      var allow = $("[data-wc-allow]", wc);
      allow.addEventListener("click", function () {
        if (!navigator.geolocation) return toPicker(null, "This browser can’t share a location — pick your area below.");
        allow.disabled = true; allow.textContent = "Finding your area…";
        navigator.geolocation.getCurrentPosition(function (pos) {
          var best = null;
          GEO_POINTS.forEach(function (p) { var d = km(pos.coords.latitude, pos.coords.longitude, p[3], p[4]); if (!best || d < best.d) best = { p: p, d: d }; });
          if (!best || best.d > SERVICE_RADIUS_KM) return toPicker(null, "You’re outside our delivery range — pick an area below to browse.");
          var v = { city: best.p[0], area: best.p[1], district: best.p[2] };
          persist("location", v); paintLoc(v);
          var dist = best.d < 1 ? Math.round(best.d * 1000) + " m" : best.d.toFixed(1) + " km";
          toPicker(v, "Nearest area: " + v.district + ", " + v.area + " (" + dist + " away). Change it if that’s not right.");
        }, function (err) {
          toPicker(null, err && err.code === 1 ? "Location is off — pick your area below and we’ll remember it." : "Couldn’t get a location — pick your area below.");
        }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 });
      });
      $("[data-wc-skip]", wc).addEventListener("click", function () { toPicker(null, ""); });
      setTimeout(function () { openOverlay("welcome"); }, 500);
    }

    // Search
    var input = $("[data-search-input]");
    var results = $("[data-search-results]");
    function runSearch() {
      var q = input.value.trim().toLowerCase();
      var hits = PRODUCTS.filter(function (p) { return !q || p.name.toLowerCase().indexOf(q) > -1 || catName(p.cat).toLowerCase().indexOf(q) > -1; }).slice(0, 6);
      results.innerHTML = (q ? "" : '<p class="muted" style="font-size:12px;padding:6px 10px;text-transform:uppercase;letter-spacing:.08em">Popular right now</p>') +
        (hits.length ? hits.map(function (p) {
          return '<a class="search-hit" href="product.html?id=' + p.id + '">' + ph(false, { ar: "1 / 1" }) + '<span style="flex:1"><b style="font-size:14px;display:block">' + esc(p.name) + '</b><small class="muted">' + catName(p.cat) + '</small></span><span class="price">' + money(p.price) + "</span></a>";
        }).join("") : '<div class="empty"><p class="muted">No products match “' + esc(input.value) + "”.</p></div>");
    }
    if (input) { input.addEventListener("input", runSearch); runSearch(); }

    // Demo forms: intercept, toast, optional redirect
    document.addEventListener("submit", function (e) {
      var f = e.target.closest("[data-demo-form]");
      if (!f) return;
      e.preventDefault();
      if (!f.checkValidity()) { f.reportValidity(); return; }
      toast(f.dataset.demoForm || "Saved");
      if (f.dataset.reset !== "false") f.reset();
      if (f.dataset.redirect) setTimeout(function () { location.href = f.dataset.redirect; }, 450);
    });

    // Favourites (delegated)
    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-fav]");
      if (!b) return;
      e.preventDefault();
      var id = b.dataset.fav, favs = Store.favs(), i = favs.indexOf(id);
      if (i > -1) favs.splice(i, 1); else favs.push(id);
      Store.setFavs(favs);
      toast(i > -1 ? "Removed from favourites" : "Saved to favourites");
    });
    on("favs", paintFavs);
    paintFavs();

    // Quick add (delegated)
    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-add]");
      if (!b) return;
      e.preventDefault();
      var p = byId(b.dataset.add);
      var v = b.dataset.variant || [p.sizes && p.sizes[0], p.colors && p.colors[0].name].filter(Boolean).join(" · ");
      addToCart(p.id, +(b.dataset.qty || 1), v);
    });

    // Password eye toggles
    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-pass-toggle]");
      if (!b) return;
      var inp = b.parentNode.querySelector("input");
      inp.type = inp.type === "password" ? "text" : "password";
    });

    initCart();
    initWidgets();
    initHeaderMenus();
    initLangSwitch();
    initNavDrops();
    initCartDock();
    initHeaderOverlay();
    initCountdowns();
    initThemePanel();
  }
  function paintFavs() {
    var favs = Store.favs();
    $$("[data-fav]").forEach(function (b) { var on = favs.indexOf(b.dataset.fav) > -1; b.classList.toggle("is-active", on); b.setAttribute("aria-pressed", on); });
    $$("[data-fav-count]").forEach(function (el) { el.textContent = favs.length || ""; });
  }

  /* ---------- Cart ---------- */
  function cartLines() {
    return Store.cart().map(function (l) { var p = byId(l.id); return p ? { p: p, qty: l.qty, v: l.v } : null; }).filter(Boolean);
  }
  function cartSubtotal() { return cartLines().reduce(function (s, l) { return s + l.p.price * l.qty; }, 0); }
  function cartCount() { return cartLines().reduce(function (s, l) { return s + l.qty; }, 0); }
  function addToCart(id, qty, v, silent) {
    var c = Store.cart(), found = null;
    c.forEach(function (l) { if (l.id === id && (l.v || "") === (v || "")) found = l; });
    if (found) found.qty += qty; else c.push({ id: id, qty: qty, v: v || "" });
    Store.setCart(c);
    if (!silent) { toast(esc(byId(id).name) + " added to cart"); openOverlay("cart"); }
  }
  function setQty(index, qty) {
    var c = Store.cart();
    if (qty <= 0) c.splice(index, 1); else c[index].qty = qty;
    Store.setCart(c);
  }
  function lineHTML(l, i, big) {
    var tags = (l.v ? l.v.split(" · ") : []).map(function (t) { return '<span class="vtag">' + esc(t) + "</span>"; }).join("");
    var price = l.p.old ? '<span class="price price--sale">' + money(l.p.price * l.qty) + '</span><div class="price__old" style="margin:0">' + money(l.p.old * l.qty) + "</div>" : '<span class="price">' + money(l.p.price * l.qty) + "</span>";
    return '<div class="line"><a href="product.html?id=' + l.p.id + '">' + ph(false, { ar: "1 / 1" }) + "</a><div>" +
      '<a class="line__name" href="product.html?id=' + l.p.id + '">' + esc(l.p.name) + '</a><div class="line__meta">' + tags + '<span class="vtag">' + l.qty + " × " + l.p.price.toLocaleString("en-US") + "</span></div>" +
      '<div class="qty qty--sm"><button data-qty-dec="' + i + '" aria-label="Decrease">' + icon("minus", "i-16") + "</button><span>" + l.qty + '</span><button data-qty-inc="' + i + '" aria-label="Increase">' + icon("plus", "i-16") + "</button></div>" +
      '</div><div class="line__price">' + price + '<div><button class="line__remove" data-qty-remove="' + i + '">' + icon("trash", "i-16") + "Remove</button></div></div></div>";
  }
  // Compact free-delivery meter. Lives in the drawer footer / cart summary,
  // directly above the subtotal, so it stays visible while the list scrolls.
  function shipMeterHTML(sub) {
    var left = CONFIG.freeShippingAt - sub, pct = Math.min(100, (sub / CONFIG.freeShippingAt) * 100), done = left <= 0;
    return '<div class="ship-meter' + (done ? " is-done" : "") + '">' +
      '<span class="ship-meter__icon">' + icon(done ? "check" : "truck", "i-16") + "</span>" +
      '<div class="ship-meter__main"><span class="ship-meter__text">' + (done ? "<b>Free delivery</b> unlocked" : "<b>" + money(left) + "</b> away from free delivery") + "</span>" +
      '<span class="ship-meter__bar"><span style="width:' + pct + '%"></span></span></div></div>';
  }
  function emptyCartHTML() {
    return '<div class="empty"><div class="empty__icon">' + icon("bag", "i-28") + '</div><h3>Your cart is empty</h3><p class="muted">Browse the shop and add something you love.</p><a href="shop.html" class="btn btn--primary">Start shopping</a></div>';
  }
  function renderCart() {
    var lines = cartLines(), sub = cartSubtotal(), count = cartCount();
    $$("[data-cart-count]").forEach(function (el) { el.textContent = count || ""; });
    $$("[data-cart-total]").forEach(function (el) { el.textContent = count ? money(sub) : "Cart"; });
    var body = $("[data-cart-drawer]"), foot = $("[data-cart-foot]");
    if (body) {
      $("[data-cart-items-label]").textContent = count ? "(" + count + ")" : "";
      body.innerHTML = lines.length ? lines.map(function (l, i) { return lineHTML(l, i); }).join("") : emptyCartHTML();
      foot.hidden = !lines.length;
      foot.innerHTML = shipMeterHTML(sub) + '<div class="totals"><div class="grand" style="border:0;padding:0"><span>Subtotal</span><span>' + money(sub) + '</span></div></div><p class="muted" style="font-size:12px;margin-top:-4px">Delivery and discounts are calculated at checkout.</p>' +
        '<a href="checkout.html" class="btn btn--primary btn--lg btn--block">Checkout</a><button type="button" class="btn btn--secondary btn--block" data-close>Continue shopping</button>';
    }
    emit("cart-rendered");
  }
  function initCart() {
    document.addEventListener("click", function (e) {
      var inc = e.target.closest("[data-qty-inc]"), dec = e.target.closest("[data-qty-dec]"), rm = e.target.closest("[data-qty-remove]");
      var c = Store.cart();
      if (inc) setQty(+inc.dataset.qtyInc, c[+inc.dataset.qtyInc].qty + 1);
      else if (dec) setQty(+dec.dataset.qtyDec, c[+dec.dataset.qtyDec].qty - 1);
      else if (rm) { setQty(+rm.dataset.qtyRemove, 0); toast("Item removed"); }
    });
    on("cart", renderCart);
    renderCart();
  }

  /* ---------- Product card (Exception pattern) ----------
     Square image · heart top-left · badge top-right · price first, then name.
     The bottom-right widget depends on the product type:
       simple   → "+" button that elastically expands into trash/minus · qty · plus
       variable → chevron that opens the product page to pick options
     The counter mirrors the real cart line (same id, no variant).          */
  function isVariable(p) { return !!(p.sizes || p.colors); }
  function simpleLineIndex(id) {
    var c = Store.cart();
    for (var i = 0; i < c.length; i++) if (c[i].id === id && !c[i].v) return i;
    return -1;
  }
  function simpleQty(id) { var i = simpleLineIndex(id); return i > -1 ? Store.cart()[i].qty : 0; }
  function priceHTML(p) {
    var whole = Math.floor(p.price), dec = (p.price - whole).toFixed(2).slice(1);
    return '<div class="pcard__price"><span class="pcard__amt"><b>' + whole.toLocaleString("en-US") + "</b><small>" + dec + "</small><small>" + CONFIG.currency + "</small></span>" +
      (p.old ? '<s class="pcard__old">' + money(p.old) + "</s>" : "") + "</div>";
  }
  function widgetHTML(p) {
    if (isVariable(p)) {
      return '<a class="pw pw--go" href="product.html?id=' + p.id + '" aria-label="Choose options for ' + esc(p.name) + '">' + icon("right", "i-24") + '<span class="pw__label">Choose options</span></a>';
    }
    var q = simpleQty(p.id);
    return '<span class="pw" data-pw="' + p.id + '">' +
      '<button type="button" class="pw__add" data-pw-add aria-label="Add ' + esc(p.name) + ' to cart"' + (q ? " hidden" : "") + ">" + icon("plus", "i-24") + '<span class="pw__label">Add to cart</span></button>' +
      '<span class="pw__counter" data-pw-counter' + (q ? "" : " hidden") + ">" +
      '<button type="button" class="pw__dec" data-pw-dec data-icon="' + (q > 1 ? "minus" : "trash") + '" aria-label="Remove one">' + icon(q > 1 ? "minus" : "trash", "i-18") + "</button>" +
      '<span class="pw__qty" data-pw-qty aria-live="polite">' + (q || 1) + "</span>" +
      '<button type="button" class="pw__inc" data-pw-inc aria-label="Add one more">' + icon("plus", "i-16") + "</button></span></span>";
  }
  function cardHTML(p) {
    var badgeCls = p.badge === "Sale" ? "pill--error" : p.badge === "New" ? "pill--brand" : "pill--warn";
    return '<article class="pcard' + (isVariable(p) ? " pcard--variable" : "") + '">' +
      '<div class="pcard__media">' +
      '<a href="product.html?id=' + p.id + '" class="pcard__img" tabindex="-1" aria-hidden="true">' + ph(false, { ar: "1 / 1" }) + "</a>" +
      '<button type="button" class="pcard__fav card__fav" data-fav="' + p.id + '" aria-label="Save ' + esc(p.name) + '">' + icon("heart", "i-18") + "</button>" +
      (p.badge ? '<span class="pcard__badge pill ' + badgeCls + '">' + p.badge + "</span>" : "") +
      widgetHTML(p) + "</div>" +
      '<div class="pcard__body">' + priceHTML(p) +
      '<a class="pcard__name" href="product.html?id=' + p.id + '">' + esc(p.name) + "</a>" +
      '<span class="pcard__meta">' + (isVariable(p) ? (p.sizes ? p.sizes.length + " options" : p.colors.length + " colours") : catName(p.cat)) + "</span></div></article>";
  }
  // Repaint every simple-product widget from the cart (no animation).
  function paintWidgets() {
    $$("[data-pw]").forEach(function (w) {
      var q = simpleQty(w.dataset.pw);
      $("[data-pw-add]", w).hidden = !!q;
      $("[data-pw-counter]", w).hidden = !q;
      if (q) {
        $("[data-pw-qty]", w).textContent = q;
        var dec = $("[data-pw-dec]", w), want = q > 1 ? "minus" : "trash";
        if (dec.dataset.icon !== want) { dec.dataset.icon = want; dec.innerHTML = icon(want, "i-18"); }
      }
    });
  }
  // A brand-coloured dot arcs from the button into the header cart, then the badge bumps.
  function flyToCart(fromEl, done) {
    var cart = $$('[data-open="cart"]').filter(function (b) { return b.offsetParent; })[0];
    if (!cart || !fromEl || !fromEl.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) { if (done) done(); return; }
    var a = fromEl.getBoundingClientRect(), b = cart.getBoundingClientRect();
    var sx = a.left + a.width / 2, sy = a.top + a.height / 2, ex = b.left + b.width / 2, ey = b.top + b.height / 2;
    var dot = document.createElement("div");
    dot.className = "fly-dot";
    dot.style.left = sx + "px"; dot.style.top = sy + "px";
    document.body.appendChild(dot);
    var midX = (ex - sx) / 2, midY = Math.min(sy, ey) - 90 - sy;
    var anim = dot.animate([
      { transform: "translate(-50%,-50%) translate(0,0) scale(1)", offset: 0 },
      { transform: "translate(-50%,-50%) translate(" + midX + "px," + midY + "px) scale(1.35)", borderRadius: "60% 40% 55% 45%", offset: .5 },
      { transform: "translate(-50%,-50%) translate(" + (ex - sx) + "px," + (ey - sy) + "px) scale(.35)", opacity: .5, offset: 1 }
    ], { duration: 750, easing: "cubic-bezier(.5,0,.35,1)" });
    anim.onfinish = function () {
      dot.parentNode.removeChild(dot);
      cart.classList.toggle("cart-bump", false); void cart.offsetWidth; cart.classList.add("cart-bump");
      if (done) done();
    };
  }
  function initWidgets() {
    document.addEventListener("click", function (e) {
      var add = e.target.closest("[data-pw-add]"), inc = e.target.closest("[data-pw-inc]"), dec = e.target.closest("[data-pw-dec]");
      if (!add && !inc && !dec) return;
      e.preventDefault();
      var w = e.target.closest("[data-pw]"), id = w.dataset.pw;
      if (add) {
        var counter = $("[data-pw-counter]", w);
        add.hidden = true; counter.hidden = false;
        $("[data-pw-qty]", w).textContent = 1;
        counter.classList.toggle("is-pop", false); void counter.offsetWidth; counter.classList.add("is-pop");
        flyToCart(counter, function () { addToCart(id, 1, "", true); });
        return;
      }
      var i = simpleLineIndex(id);
      if (inc) { if (i > -1) setQty(i, Store.cart()[i].qty + 1); else addToCart(id, 1, "", true); }
      if (dec && i > -1) setQty(i, Store.cart()[i].qty - 1);
    });
    on("cart", paintWidgets);
  }
  // <div data-shelf="best|all|cat|p01,p02" data-limit="4">
  function fillShelves(root) {
    $$("[data-shelf]", root).forEach(function (el) {
      var key = el.dataset.shelf, limit = +(el.dataset.limit || 8), list;
      if (key === "all") list = PRODUCTS.slice();
      else if (key === "favs") list = Store.favs().map(byId).filter(Boolean);
      else if (key.indexOf(",") > -1 || /^p\d+$/.test(key)) list = key.split(",").map(byId).filter(Boolean);
      else if (key === "sale") list = PRODUCTS.filter(function (p) { return p.old; });
      else list = PRODUCTS.filter(function (p) { return p.cat === key; });
      if (list.length < limit && key !== "favs") PRODUCTS.forEach(function (p) { if (list.length < limit && list.indexOf(p) < 0) list.push(p); });
      el.innerHTML = list.slice(0, limit).map(cardHTML).join("");
    });
    paintFavs();
  }

  /* ---------- Theme panel (the sellable feature) ---------- */
  // Layout section of the Customize panel: one option group per area + where to see it
  var LAYOUT_META = {
    nav: ["Navigation", "index.html"], hero: ["Hero banner", "index.html"], cats: ["Home categories", "index.html#cats"],
    card: ["Product card", "shop.html"], filters: ["Shop filters", "shop.html"], nutrition: ["Nutrition facts", "product.html?id=p01#nutrition"], about: ["About page", "about.html"]
  };
  function layoutControls() {
    var T = window.OBTheme;
    return '<div class="tp__layout"><h5>Layout styles</h5><p class="tp__note">Switch any area live. “View” opens the page where it shows.</p>' +
      Object.keys(LAYOUT_META).map(function (k) {
        return '<div class="tp__group"><div class="tp__group-head"><b>' + LAYOUT_META[k][0] + '</b><a href="' + LAYOUT_META[k][1] + '" class="link">View</a></div><div class="tp__opts">' +
          T.LAYOUTS[k].map(function (o) { return '<button type="button" data-tp-layout="' + k + '" data-v="' + o[0] + '">' + o[1] + "</button>"; }).join("") + "</div>" +
          (k === "hero" ? '<label class="tp__switch"><span><b>Header over hero</b><small>Transparent header on the banner, white once you scroll. Full width and Full + 2 below.</small></span><span class="switch"><input type="checkbox" data-tp-overlay><span class="switch__track"></span></span></label>' : "") + "</div>";
      }).join("") +
      '<label class="tp__flash"><span class="tp__flash-icon">' + icon("bolt", "i-18") + '</span><span><b>Flash sale</b><small>Countdown in the top bar and on product pages</small></span><span class="switch"><input type="checkbox" data-tp-flash><span class="switch__track"></span></span></label>' +
      '<button type="button" class="btn btn--secondary btn--sm" data-tp-layout-reset>Reset layout</button></div>';
  }

  function initThemePanel() {
    var T = window.OBTheme;
    if (!T) return;
    var state = T.read();
    var presets = Object.keys(T.PRESETS).map(function (k) {
      var p = T.PRESETS[k];
      return '<button class="tp__preset" data-tp-preset="' + k + '" style="--p-brand:' + p.brand + ";--p-accent:" + p.accent + '"><i></i>' + p.label + "</button>";
    }).join("");
    function seg(name, opts) {
      return '<div class="tp__seg" role="group">' + opts.map(function (o) { return '<button data-tp-' + name + '="' + o[0] + '">' + (o[2] ? icon(o[2], "i-16") : "") + o[1] + "</button>"; }).join("") + "</div>";
    }
    document.body.insertAdjacentHTML("beforeend",
      '<button class="tp-fab" data-tp-open aria-label="Customize theme"><span class="tp-fab__dots"><span style="background:var(--brand)"></span><span style="background:var(--accent)"></span><span style="background:var(--paper)"></span></span>Customize</button>' +
      '<aside class="tp" data-tp aria-label="Theme customizer"><div class="drawer__head"><div><h3 style="font-size:18px">Customize theme</h3><p class="muted" style="font-size:12.5px">Every colour on the site follows these tokens.</p></div><div class="tp__head-actions"><div class="tp__seg tp__seg--icons" role="group" aria-label="Colour mode"><button data-tp-mode="light" aria-label="Light mode" title="Light">' + icon("sun", "i-18") + '</button><button data-tp-mode="dark" aria-label="Dark mode" title="Dark">' + icon("moon", "i-18") + '</button></div><button class="icon-btn" data-tp-close aria-label="Close">' + icon("close") + "</button></div></div>" +
      '<div class="tp__body">' +
      "<div><h5>Brand colours</h5>" +
      '<label class="tp__color"><input type="color" data-tp-color="brand" aria-label="Brand colour" /><div>Brand<small>Buttons, links, highlights</small></div><input type="text" data-tp-hex="brand" maxlength="7" aria-label="Brand hex" /></label>' +
      '<label class="tp__color"><input type="color" data-tp-color="accent" aria-label="Accent colour" /><div>Accent<small>Badges, ratings, decoration</small></div><input type="text" data-tp-hex="accent" maxlength="7" aria-label="Accent hex" /></label><div class="tp__contrast" data-tp-contrast aria-live="polite"></div></div>' +
      layoutControls() +
      "</div></aside>"
    );
    var panel = $("[data-tp]");
    function paint() {
      $$("[data-tp-preset]", panel).forEach(function (b) { b.classList.toggle("is-active", b.dataset.tpPreset === state.preset); });
      ["mode"].forEach(function (k) { $$("[data-tp-" + k + "]", panel).forEach(function (b) { b.classList.toggle("is-active", b.getAttribute("data-tp-" + k) === state[k]); }); });
      ["brand", "accent"].forEach(function (k) { $('[data-tp-color="' + k + '"]', panel).value = state[k]; $('[data-tp-hex="' + k + '"]', panel).value = state[k].toUpperCase(); });
      $$("[data-tp-layout]", panel).forEach(function (b) { b.classList.toggle("is-active", (state[b.dataset.tpLayout] || T.DEFAULT[b.dataset.tpLayout]) === b.dataset.v); });
      $("[data-tp-flash]", panel).checked = state.flash === "on";
      // Live WCAG readout: what the page will actually use, and whether anything was corrected
      var sc = T.scheme(state), notes = [];
      $("[data-tp-contrast]", panel).innerHTML = '<div class="tp__contrast-head">Readability<small>WCAG contrast</small></div>' + sc.report.map(function (r) {
        if (r.adjusted) notes.push(r.label.toLowerCase() + " adjusted from " + r.raw.toFixed(1) + ":1");
        return '<div class="tp__cr"><span class="tp__cr-sample" style="background:' + r.bg + ";color:" + r.fg + '">Aa</span><span>' + r.label + (r.adjusted ? "<small>Auto-adjusted for readability</small>" : "") + '</span><span class="tp__cr-grade" data-g="' + r.grade + '">' + r.ratio.toFixed(1) + ":1 " + r.grade + "</span></div>";
      }).join("") + (notes.length || sc.liftedBrand ? '<p class="tp__contrast-note">' + (sc.liftedBrand ? "Brand lifted in dark mode so buttons stand out. " : "") + (notes.length ? "Your colours are kept for buttons and fills; only text uses the readable shade." : "") + "</p>" : "");
      $("[data-tp-overlay]", panel).checked = state.overlay === "on";
    }
    function commit() { state.radius = T.DEFAULT.radius; state.font = T.DEFAULT.font; T.save(state); T.apply(state); paint(); document.dispatchEvent(new CustomEvent("ob:theme-changed")); }
    panel.addEventListener("click", function (e) {
      var lb = e.target.closest("[data-tp-layout]");
      if (lb) { state[lb.dataset.tpLayout] = lb.dataset.v; commit(); document.dispatchEvent(new CustomEvent("ob:layout", { detail: { key: lb.dataset.tpLayout } })); return; }
      if (e.target.closest("[data-tp-layout-reset]")) { Object.keys(T.LAYOUTS).concat(["flash", "overlay"]).forEach(function (k) { state[k] = T.DEFAULT[k]; }); commit(); document.dispatchEvent(new CustomEvent("ob:layout")); toast("Layout reset"); return; }
      var pr = e.target.closest("[data-tp-preset]");
      if (pr) { var p = T.PRESETS[pr.dataset.tpPreset]; state.preset = pr.dataset.tpPreset; state.brand = p.brand; state.accent = p.accent; commit(); return; }
      ["mode"].forEach(function (k) { var b = e.target.closest("[data-tp-" + k + "]"); if (b) { state[k] = b.getAttribute("data-tp-" + k); commit(); } });
    });
    $("[data-tp-overlay]", panel).addEventListener("change", function (e) { state.overlay = e.target.checked ? "on" : "off"; commit(); document.dispatchEvent(new CustomEvent("ob:layout", { detail: { key: "overlay" } })); });
    $("[data-tp-flash]", panel).addEventListener("change", function (e) { state.flash = e.target.checked ? "on" : "off"; commit(); document.dispatchEvent(new CustomEvent("ob:layout", { detail: { key: "flash" } })); });
    $$("[data-tp-color]", panel).forEach(function (inp) {
      inp.addEventListener("input", function () { state[inp.dataset.tpColor] = inp.value; state.preset = "custom"; commit(); });
    });
    $$("[data-tp-hex]", panel).forEach(function (inp) {
      inp.addEventListener("change", function () {
        var v = inp.value.trim(); if (v[0] !== "#") v = "#" + v;
        if (/^#[0-9a-f]{6}$/i.test(v)) { state[inp.dataset.tpHex] = v; state.preset = "custom"; commit(); } else { paint(); toast("Use a 6-digit hex like #4F46E5", "error"); }
      });
    });
    function open() { state = T.read(); paint(); panel.classList.add("is-open"); }
    // Other UI can change the theme and fire "ob:theme" to keep this panel in sync
    document.addEventListener("ob:theme", function () { state = T.read(); paint(); });
    function close() { panel.classList.remove("is-open"); }
    $("[data-tp-open]").addEventListener("click", open);
    $("[data-tp-close]", panel).addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    document.addEventListener("click", function (e) { if (panel.classList.contains("is-open") && !e.target.closest("[data-tp]") && !e.target.closest("[data-tp-open]")) close(); });
    $$("[data-open-theme]").forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); open(); }); });
    paint();
  }

  /* ================================================================
     5. PAGES
     ================================================================ */
  var Pages = {};

  // Generic slider for every hero style.
  //   data-slider="fade"  → [data-slide] items toggle .is-active (items sharing an index move together)
  //   data-slider="track" → [data-track] slides sideways so the active slide is centred and neighbours peek
  // Dots ([data-dots]) get a progress fill, autoplay pauses on hover/focus, swipe + arrow keys work.
  function initSlider(root) {
    var all = $$("[data-slide]", root), track = $("[data-track]", root), dots = $("[data-dots]", root), DELAY = 6000, timer;
    var groups = [];
    if (track) groups = all.map(function (el) { return [el]; });
    else {
      // a slide index = position among siblings of the same parent
      var byParent = new Map();
      all.forEach(function (el) { var l = byParent.get(el.parentNode) || []; l.push(el); byParent.set(el.parentNode, l); });
      byParent.forEach(function (list) { list.forEach(function (el, i) { (groups[i] = groups[i] || []).push(el); }); });
    }
    var n = groups.length, idx = 0;
    if (!n) return;
    idx = track ? Math.min(1, n - 1) : 0;
    root.style.setProperty("--hero-delay", DELAY / 1000 + "s");
    if (dots) dots.innerHTML = groups.map(function (_, i) { return '<button type="button" aria-label="Go to slide ' + (i + 1) + '"></button>'; }).join("");
    var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    function place() {
      if (!track) return;
      var vp = track.parentNode, sl = groups[idx][0], gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      var x = sl.offsetLeft - (vp.clientWidth - sl.offsetWidth) / 2;
      track.style.transform = "translateX(" + -x + "px)";
      void gap;
    }
    function go(i) {
      idx = (i + n) % n;
      groups.forEach(function (g, k) { g.forEach(function (el) { el.classList.toggle("is-active", k === idx); el.setAttribute("aria-hidden", k === idx ? "false" : "true"); if (!track) el.inert = k !== idx; }); });
      if (dots) $$("button", dots).forEach(function (d, k) { d.classList.remove("is-active"); if (k === idx) { void d.offsetWidth; d.classList.add("is-active"); d.setAttribute("aria-current", "true"); } else d.removeAttribute("aria-current"); });
      place(); restart();
    }
    function restart() { clearInterval(timer); if (!reduce && !root.classList.contains("is-paused")) timer = setInterval(function () { if (root.offsetParent) go(idx + 1); }, DELAY); }
    if (dots) $$("button", dots).forEach(function (d, k) { d.addEventListener("click", function () { go(k); }); });
    var prev = $("[data-prev]", root), next = $("[data-next]", root);
    if (prev) prev.addEventListener("click", function () { go(idx - 1); });
    if (next) next.addEventListener("click", function () { go(idx + 1); });
    if (track) groups.forEach(function (g, k) { g[0].addEventListener("click", function (e) { if (k !== idx) { e.preventDefault(); go(k); } }); });
    root.addEventListener("mouseenter", function () { root.classList.add("is-paused"); clearInterval(timer); });
    root.addEventListener("mouseleave", function () { root.classList.remove("is-paused"); restart(); });
    root.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") go(idx - 1); if (e.key === "ArrowRight") go(idx + 1); });
    var x0 = null;
    root.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    root.addEventListener("touchend", function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 40) go(idx + (dx < 0 ? 1 : -1)); });
    addEventListener("resize", place);
    document.addEventListener("ob:layout", function () { setTimeout(function () { go(idx); }, 30); });
    go(idx);
  }
  // 3D product stage: tilts toward the pointer
  function initTilt() {
    $$("[data-tilt]").forEach(function (st) {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      st.addEventListener("pointermove", function (e) {
        var r = st.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        st.style.setProperty("--ry", (x * 18).toFixed(2) + "deg"); st.style.setProperty("--rx", (-y * 14).toFixed(2) + "deg");
      });
      st.addEventListener("pointerleave", function () { st.style.setProperty("--ry", "0deg"); st.style.setProperty("--rx", "0deg"); });
    });
  }

  Pages.home = function () {
    $$("[data-slider]").forEach(initSlider);
    initTilt();
    // Category styles (grid / compact slider / tiles); circles are rendered just below
    var count = function (c) { return PRODUCTS.filter(function (p) { return p.cat === c.slug; }).length; };
    var cg = $("[data-cats-grid]"), cr = $("[data-cats-rail]"), ct = $("[data-cats-tiles]");
    if (cg) cg.innerHTML = CATEGORIES.map(function (c) { return '<a class="catcard" href="shop.html?cat=' + c.slug + '">' + ph(c.name + " 600×450", { ar: "4 / 3", icon: c.icon }) + '<span class="catcard__body"><b>' + c.name + "</b><small>" + count(c) + " products</small></span>" + icon("arrow", "i-18") + "</a>"; }).join("");
    if (cr) cr.innerHTML = CATEGORIES.concat(CATEGORIES).map(function (c) { return '<a class="catpill" href="shop.html?cat=' + c.slug + '"><span class="catpill__icon">' + icon(c.icon, "i-24") + "</span><span><b>" + c.name + "</b><small>" + count(c) + " items</small></span></a>"; }).join("");
    if (ct) ct.innerHTML = CATEGORIES.map(function (c, i) { return '<a class="cattile cattile--' + i + '" href="shop.html?cat=' + c.slug + '">' + ph(c.name, { cls: "ph--dark", ar: "auto", icon: c.icon }) + '<span class="cattile__body"><small>' + count(c) + " products</small><b>" + c.name + "</b><span class=\"cattile__cta\">Shop now" + icon("arrow", "i-16") + "</span></span></a>"; }).join("");
    // Category circles
    var cats = $("[data-cats]");
    if (cats) cats.innerHTML = CATEGORIES.map(function (c) { return '<a class="cat" href="shop.html?cat=' + c.slug + '">' + ph(false, { cls: "ph--round", icon: c.icon }).replace('class="ph__label"', 'class="ph__label"') + "<span>" + c.name + "</span></a>"; }).join("");
    $$("[data-cats] .ph").forEach(function (el, i) { el.innerHTML = '<span class="ph__label">' + icon(CATEGORIES[i].icon) + "</span>"; });
    // Product tabs
    var tabs = $("[data-tabs]"), grid = $("[data-tab-grid]");
    if (tabs) {
      tabs.addEventListener("click", function (e) {
        var b = e.target.closest("[data-tab]");
        if (!b) return;
        $$("[data-tab]", tabs).forEach(function (x) { x.classList.toggle("is-active", x === b); });
        grid.dataset.shelf = b.dataset.tab;
        fillShelves(grid.parentNode);
      });
    }
    bindRails();
  };
  function bindRails() {
    $$("[data-rail-prev],[data-rail-next]").forEach(function (b) {
      b.addEventListener("click", function () {
        var rail = $(b.dataset.railPrev || b.dataset.railNext);
        rail.scrollBy({ left: (b.dataset.railNext ? 1 : -1) * rail.clientWidth * 0.8, behavior: "smooth" });
      });
    });
  }

  Pages.shop = function () {
    var cat = param("cat");
    var grid = $("[data-shop-grid]"), countEl = $("[data-shop-count]"), sort = $("[data-sort]");
    var title = $("[data-shop-title]");
    if (cat && title) { title.textContent = catName(cat); $("[data-crumb-cat]").textContent = catName(cat); $("[data-crumb-cat]").hidden = false; }
    var catBox = $("[data-filter-cats]");
    catBox.innerHTML = CATEGORIES.map(function (c) {
      var n = PRODUCTS.filter(function (p) { return p.cat === c.slug; }).length;
      return '<label class="check"><input type="checkbox" value="' + c.slug + '"' + (c.slug === cat ? " checked" : "") + "><span>" + c.name + "</span><span>" + n + "</span></label>";
    }).join("");
    var chips = $("[data-cat-chips]");
    if (chips) chips.innerHTML = '<a class="chip' + (!cat ? " is-active" : "") + '" href="shop.html">All</a>' + CATEGORIES.map(function (c) { return '<a class="chip' + (c.slug === cat ? " is-active" : "") + '" href="shop.html?cat=' + c.slug + '">' + c.name + "</a>"; }).join("");
    function apply() {
      var cats = $$("input:checked", catBox).map(function (i) { return i.value; });
      var min = +$("[data-min]").value || 0, max = +$("[data-max]").value || Infinity;
      var saleOnly = $("[data-sale-only]").checked;
      var list = PRODUCTS.filter(function (p) { return (!cats.length || cats.indexOf(p.cat) > -1) && p.price >= min && p.price <= max && (!saleOnly || p.old); });
      var s = sort.value;
      list.sort(function (a, b) { return s === "low" ? a.price - b.price : s === "high" ? b.price - a.price : s === "rating" ? b.rating - a.rating : 0; });
      grid.innerHTML = list.length ? list.map(cardHTML).join("") : '<div class="empty" style="grid-column:1/-1"><div class="empty__icon">' + icon("search", "i-28") + '</div><h3>No products found</h3><p class="muted">Try removing a filter.</p></div>';
      countEl.textContent = list.length + " products";
      paintFavs();
    }
    // Active-filter counts on the group buttons (visible in the top-bar style)
    function counts() {
      var nCat = $$("input:checked", catBox).length, nPrice = ($("[data-min]").value ? 1 : 0) + ($("[data-max]").value ? 1 : 0), nSale = $("[data-sale-only]").checked ? 1 : 0;
      [["cat", nCat], ["price", nPrice], ["offers", nSale]].forEach(function (x) { var b = $('[data-fgroup="' + x[0] + '"]'); if (b) b.dataset.count = x[1] || ""; });
      paintChips();
    }
    // Quick chips (chips style): drive the same inputs as the sidebar
    var qf = $("[data-quickfilters]");
    var PRICE_BUCKETS = [["Under 300", "", "299"], ["300 – 600", "300", "600"], ["Over 600", "601", ""]];
    if (qf) {
      qf.innerHTML = '<div class="qf__row">' + CATEGORIES.map(function (c) { return '<button type="button" class="chip" data-qf-cat="' + c.slug + '">' + icon(c.icon, "i-16") + c.name + "</button>"; }).join("") + "</div>" +
        '<div class="qf__row">' + PRICE_BUCKETS.map(function (b, i) { return '<button type="button" class="chip" data-qf-price="' + i + '">' + b[0] + "</button>"; }).join("") +
        '<button type="button" class="chip" data-qf-sale>' + icon("tag", "i-16") + 'On sale</button><button type="button" class="link qf__clear" data-clear-filters-2>Clear all</button></div>';
      qf.addEventListener("click", function (e) {
        var c = e.target.closest("[data-qf-cat]"), pr = e.target.closest("[data-qf-price]"), sa = e.target.closest("[data-qf-sale]");
        if (c) { var box = $('input[value="' + c.dataset.qfCat + '"]', catBox); box.checked = !box.checked; }
        if (pr) { var b = PRICE_BUCKETS[+pr.dataset.qfPrice], on = pr.classList.contains("is-active"); $("[data-min]").value = on ? "" : b[1]; $("[data-max]").value = on ? "" : b[2]; }
        if (sa) $("[data-sale-only]").checked = !$("[data-sale-only]").checked;
        if (e.target.closest("[data-clear-filters-2]")) { $("[data-clear-filters]").click(); return; }
        if (c || pr || sa) { apply(); counts(); }
      });
    }
    function paintChips() {
      if (!qf) return;
      $$("[data-qf-cat]", qf).forEach(function (b) { b.classList.toggle("is-active", !!$('input[value="' + b.dataset.qfCat + '"]:checked', catBox)); });
      $$("[data-qf-price]", qf).forEach(function (b) { var x = PRICE_BUCKETS[+b.dataset.qfPrice]; b.classList.toggle("is-active", $("[data-min]").value === x[1] && $("[data-max]").value === x[2] && (x[1] || x[2])); });
      var sb = $("[data-qf-sale]", qf); if (sb) sb.classList.toggle("is-active", $("[data-sale-only]").checked);
    }
    $$("[data-fgroup]").forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        var g = b.parentNode, open = !g.classList.contains("is-open");
        $$(".fgroup.is-open").forEach(function (x) { x.classList.remove("is-open"); });
        g.classList.toggle("is-open", open);
      });
    });
    document.addEventListener("click", function (e) { if (!e.target.closest(".fgroup")) $$(".fgroup.is-open").forEach(function (x) { x.classList.remove("is-open"); }); });
    $(".filters").addEventListener("input", counts);
    $(".filters").addEventListener("input", apply);
    sort.addEventListener("change", apply);
    $("[data-clear-filters]").addEventListener("click", function () { $$(".filters input").forEach(function (i) { if (i.type === "checkbox") i.checked = false; else i.value = ""; }); apply(); counts(); });
    $$("[data-filters-toggle]").forEach(function (b) { b.addEventListener("click", function () { $(".filters").classList.toggle("is-open"); $(".backdrop").classList.toggle("is-open"); }); });
    $(".backdrop").addEventListener("click", function () { $(".filters").classList.remove("is-open"); });
    apply(); counts();
  };

  Pages.product = function () {
    var p = byId(param("id")) || PRODUCTS[0];
    document.title = p.name + " — " + CONFIG.brand;
    $$("[data-p-name]").forEach(function (el) { el.textContent = p.name; });
    $("[data-p-cat]").textContent = catName(p.cat);
    $("[data-p-cat]").href = "shop.html?cat=" + p.cat;
    $("[data-p-rating]").innerHTML = icon("star") + p.rating.toFixed(1) + " · " + p.reviews + " reviews";
    $("[data-p-price]").innerHTML = p.old ? '<span class="price--sale">' + money(p.price) + '</span><span class="price__old" style="font-size:18px">' + money(p.old) + '</span><span class="pill pill--error">Save ' + Math.round((1 - p.price / p.old) * 100) + "%</span>" : money(p.price);
    $$("[data-sticky-price]").forEach(function (el) { el.textContent = money(p.price); });
    $("[data-p-fav]").dataset.fav = p.id;
    if (p.badge) { var b = $("[data-p-badge]"); b.textContent = p.badge; b.hidden = false; }

    // Gallery
    var main = $("[data-gallery-main]");
    $$("[data-gallery-thumbs] button").forEach(function (t, i) {
      t.addEventListener("click", function () {
        $$("[data-gallery-thumbs] button").forEach(function (x) { x.classList.toggle("is-active", x === t); });
        main.querySelector(".ph__label span").textContent = "Product image " + (i + 1);
      });
    });

    // Variations
    var sel = { size: p.sizes ? p.sizes[0] : null, color: p.colors ? p.colors[0].name : null }, qty = 1;
    var opts = $("[data-p-opts]");
    var html = "";
    if (p.colors) html += '<div><div class="opt-label">Colour: <span data-sel-color>' + sel.color + '</span></div><div class="swatches">' + p.colors.map(function (c, i) { return '<button class="swatch' + (i ? "" : " is-active") + '" style="background:' + c.hex + '" data-color="' + c.name + '" aria-label="' + c.name + '"></button>'; }).join("") + "</div></div>";
    if (p.sizes) html += '<div><div class="opt-label row between">Option: <span data-sel-size>' + sel.size + '</span><a class="link" style="font-size:13px;margin-left:auto" href="#details" data-ptab-link="2">Size guide</a></div><div class="seg">' + p.sizes.map(function (s, i) { return '<button class="' + (i ? "" : "is-active") + (i === p.sizes.length - 1 && p.sizes.length > 2 ? "" : "") + '" data-size="' + s + '">' + s + "</button>"; }).join("") + "</div></div>";
    html += '<div><div class="opt-label">Personal message <span>(optional)</span></div><textarea class="textarea" maxlength="120" placeholder="Add a short note to print with your order"></textarea></div>';
    opts.innerHTML = html;
    opts.addEventListener("click", function (e) {
      var c = e.target.closest("[data-color]"), s = e.target.closest("[data-size]");
      if (c) { sel.color = c.dataset.color; $$("[data-color]", opts).forEach(function (x) { x.classList.toggle("is-active", x === c); }); $("[data-sel-color]").textContent = sel.color; }
      if (s) { sel.size = s.dataset.size; $$("[data-size]", opts).forEach(function (x) { x.classList.toggle("is-active", x === s); }); $("[data-sel-size]").textContent = sel.size; }
    });
    var qtyEl = $("[data-p-qty]");
    $("[data-p-dec]").addEventListener("click", function () { qty = Math.max(1, qty - 1); qtyEl.textContent = qty; });
    $("[data-p-inc]").addEventListener("click", function () { qty++; qtyEl.textContent = qty; });
    $$("[data-p-add]").forEach(function (b) {
      b.addEventListener("click", function () { addToCart(p.id, qty, [sel.size, sel.color].filter(Boolean).join(" · ")); });
    });
    $("[data-p-buy]").addEventListener("click", function () { addToCart(p.id, qty, [sel.size, sel.color].filter(Boolean).join(" · "), true); location.href = "checkout.html"; });

    // Tabs
    var tabs = $$("[data-ptab]");
    function showTab(i) { tabs.forEach(function (t, j) { t.classList.toggle("is-active", j === i); }); $$("[data-ptab-panel]").forEach(function (pn, j) { pn.hidden = j !== i; }); }
    tabs.forEach(function (t, i) { t.addEventListener("click", function () { showTab(i); }); });
    $$("[data-ptab-link]").forEach(function (a) { a.addEventListener("click", function () { showTab(+a.dataset.ptabLink); }); });

    // Sticky mobile buy bar
    var bar = $(".sticky-buy"), anchor = $(".pdp__buy");
    if (bar && "IntersectionObserver" in window) new IntersectionObserver(function (en) { bar.classList.toggle("is-visible", !en[0].isIntersecting && en[0].boundingClientRect.top < 0); }).observe(anchor);

    $("[data-related]").dataset.shelf = p.cat;
    fillShelves();
    bindRails();
  };

  Pages.cart = function () {
    var list = $("[data-cart-page]"), sum = $("[data-cart-summary]");
    function paint() {
      var lines = cartLines(), sub = cartSubtotal();
      $("[data-cart-layout]").hidden = !lines.length;
      $("[data-cart-empty]").hidden = !!lines.length;
      $("[data-cart-empty]").innerHTML = emptyCartHTML();
      list.innerHTML = lines.map(function (l, i) { return lineHTML(l, i, true); }).join("");
      var delivery = sub >= CONFIG.freeShippingAt ? 0 : CONFIG.deliveryFee;
      var saved = lines.reduce(function (s, l) { return s + (l.p.old ? (l.p.old - l.p.price) * l.qty : 0); }, 0);
      $("[data-cart-meter]").innerHTML = shipMeterHTML(sub);
      sum.innerHTML = '<div><span>Subtotal (' + cartCount() + ' items)</span><span>' + money(sub) + "</span></div>" +
        (saved ? '<div><span>You save</span><span class="neg">− ' + money(saved) + "</span></div>" : "") +
        "<div><span>Delivery</span><span>" + (delivery ? money(delivery) : '<b class="text-success">Free</b>') + "</span></div>" +
        '<div class="grand"><span>Total<small>Including VAT</small></span><span>' + money(sub + delivery) + "</span></div>";
    }
    on("cart", paint);
    paint();
    fillShelves();
  };

  /* ---------- CHECKOUT (OrderBase blueprint) ---------- */
  Pages.checkout = function () {
    var form = $("[data-checkout-form]");
    var state = { step: 1, promo: null, promoDiscount: 0, walletApplied: false, gift: false };

    // ---- Summary: lines + ONE owner of money math ----
    function renderLines() {
      var lines = cartLines();
      if (!lines.length) { location.href = "cart.html"; return; }
      $("[data-summary-lines]").innerHTML = lines.map(function (l) {
        var tags = (l.v ? l.v.split(" · ") : []).map(function (t) { return '<span class="vtag">' + esc(t) + "</span>"; }).join("");
        return '<div class="line" style="grid-template-columns:64px 1fr auto">' + ph(false, { ar: "1 / 1" }) + '<div><div class="line__name">' + esc(l.p.name) + '</div><div class="line__meta" style="margin-bottom:0">' + tags + '<span class="vtag">x' + l.qty + '</span></div></div><div class="line__price">' +
          (l.p.old ? '<span class="price price--sale">' + money(l.p.price * l.qty) + '</span><div class="price__old" style="margin:0">' + money(l.p.old * l.qty) + "</div>" : '<span class="price">' + money(l.p.price * l.qty) + "</span>") + "</div></div>";
      }).join("");
      $("[data-summary-count]").textContent = "(" + cartCount() + ")";
    }
    function promoDiscountFor(sub) {
      if (!state.promo) return 0;
      var c = PROMO_CODES[state.promo];
      return c.type === "percent" ? Math.round(sub * c.value) / 100 : Math.min(c.value, sub);
    }
    function deliveryFee(sub) {
      var ship = selected("shiptype");
      if (ship === "pickup") return 0;
      return sub >= CONFIG.freeShippingAt ? 0 : CONFIG.deliveryFee;
    }
    function syncSummary() {
      var sub = cartSubtotal();
      var delivery = deliveryFee(sub);
      var discount = promoDiscountFor(sub);
      var afterPromo = Math.max(0, sub + delivery - discount);
      var walletBal = Store.wallet();
      var walletUsed = state.walletApplied ? Math.min(walletBal, afterPromo) : 0;
      var total = Math.max(0, afterPromo - walletUsed);
      $("[data-summary-sub]").textContent = money(sub);
      $("[data-summary-delivery]").innerHTML = delivery ? money(delivery) : '<b class="text-success">Free</b>';
      $("[data-summary-discount-row]").hidden = !discount;
      $("[data-summary-discount]").textContent = "− " + money(discount);
      $("[data-summary-wallet-row]").hidden = !walletUsed;
      $("[data-summary-wallet]").textContent = "− " + money(walletUsed);
      $("[data-summary-total]").textContent = money(total);
      $$("[data-wallet-balance]").forEach(function (el) { el.textContent = money(walletBal); });
      state.totals = { sub: sub, delivery: delivery, discount: discount, walletUsed: walletUsed, total: total };
      if ($("[data-cta-label]")) syncCta();
    }

    // ---- Option rows ----
    function selected(group) { var r = $('[data-optgroup="' + group + '"] .optrow.is-selected'); return r ? r.dataset.opt : null; }
    function select(group, key) {
      $$('[data-optgroup="' + group + '"] .optrow').forEach(function (r) {
        var on = r.dataset.opt === key;
        r.classList.toggle("is-selected", on);
        var radio = r.querySelector("input[type=radio]");
        if (radio) radio.checked = on;
      });
      form.dispatchEvent(new CustomEvent("opt:change", { detail: { group: group, key: key } }));
    }
    function setMeta(key, text, prompt) {
      var m = $('[data-opt-meta="' + key + '"]');
      if (!m) return;
      m.textContent = text;
      m.classList.toggle("optrow__meta--prompt", !!prompt);
    }
    form.addEventListener("click", function (e) {
      var row = e.target.closest(".optrow");
      if (!row || row.classList.contains("is-disabled")) return;
      var group = row.closest("[data-optgroup]").dataset.optgroup;
      if (row.tagName === "LABEL") e.preventDefault();
      select(group, row.dataset.opt);
      if (row.dataset.opens) { var k = row.dataset.opens; setTimeout(function () { openOverlay(k); }, 30); }
    });
    form.addEventListener("opt:change", function (e) {
      var g = e.detail.group, k = e.detail.key;
      if (g === "shiptype") {
        $("[data-address-block]").hidden = k === "pickup";
        $$("[data-address-block] [data-req]").forEach(function (i) { i.required = k !== "pickup"; });
        syncSummary();
      }
      if (g === "payment") syncCta();
    });

    // ---- Address mirror into "Deliver to my address" meta ----
    var geo = bindGeo($("[data-address-block]"), mirrorAddress);
    geo.set("Cairo", "New Cairo", "Fifth Settlement");
    function mirrorAddress() { setMeta("deliver", $("[data-address-block] [data-geo-area]").value + ", " + $("[data-address-block] [data-geo-district]").value); }
    mirrorAddress();
    // Saved address chips
    var chips = $("[data-saved-addresses]");
    chips.innerHTML = Store.addresses().map(function (a, i) { return '<button type="button" class="chip' + (a.def ? " is-active" : "") + '" data-addr="' + i + '">' + icon(a.label === "Work" ? "store" : "home", "i-16") + esc(a.label) + "</button>"; }).join("") + '<button type="button" class="chip" data-addr="new">' + icon("plus", "i-16") + "New address</button>";
    function fillAddress(a) {
      var blk = $("[data-address-block]");
      geo.set(a.city, a.area, a.district);
      $('[name="street"]', blk).value = a.street || "";
      $('[name="building"]', blk).value = a.building || "";
      $('[name="floor"]', blk).value = a.floor || "";
      $('[name="apt"]', blk).value = a.apt || "";
      mirrorAddress();
    }
    chips.addEventListener("click", function (e) {
      var b = e.target.closest("[data-addr]");
      if (!b) return;
      $$("[data-addr]", chips).forEach(function (x) { x.classList.toggle("is-active", x === b); });
      if (b.dataset.addr === "new") fillAddress({ city: "Cairo", area: "New Cairo", district: "Fifth Settlement" });
      else fillAddress(Store.addresses()[+b.dataset.addr]);
    });
    var def = Store.addresses().filter(function (a) { return a.def; })[0];
    if (def) fillAddress(def);

    // ---- Store picker ----
    var sp = $('[data-modal="storepicker"]'), spCity = $("[data-sp-city]", sp), spArea = $("[data-sp-area]", sp), spList = $("[data-sp-list]", sp), spConfirm = $("[data-sp-confirm]", sp), pickedStore = null;
    spCity.innerHTML = Object.keys(STORE_TREE).map(function (c) { return "<option>" + c + "</option>"; }).join("");
    function spAreas() { spArea.innerHTML = Object.keys(STORE_TREE[spCity.value]).map(function (a) { return "<option>" + a + "</option>"; }).join(""); spStores(); }
    function spStores() {
      var list = STORE_TREE[spCity.value][spArea.value] || [];
      pickedStore = null;
      spConfirm.disabled = true;
      spList.innerHTML = list.length ? list.map(function (s, i) {
        return '<button type="button" class="store-item" data-sp-store="' + i + '"><span class="optrow__icon">' + icon("store") + "</span><span><b>" + esc(s.name) + "</b><small>" + esc(s.addr) + "<br>" + icon("clock", "i-16").replace('class="i i-16"', 'class="i i-16" style="display:inline-flex;vertical-align:-3px;width:13px;height:13px"') + " " + s.hours + '</small></span><span class="pill pill--success">Open</span></button>';
      }).join("") : '<div class="empty" style="padding:28px"><p class="muted">No stores in this area yet.</p></div>';
    }
    spCity.addEventListener("change", spAreas);
    spArea.addEventListener("change", spStores);
    spList.addEventListener("click", function (e) {
      var b = e.target.closest("[data-sp-store]");
      if (!b) return;
      $$("[data-sp-store]", spList).forEach(function (x) { x.classList.toggle("is-selected", x === b); });
      pickedStore = STORE_TREE[spCity.value][spArea.value][+b.dataset.spStore];
      spConfirm.disabled = false;
    });
    spConfirm.addEventListener("click", function () { if (!pickedStore) return; setMeta("pickup", pickedStore.name.replace("Branch Name — ", "") + " branch"); state.storeName = pickedStore.name; closeOverlay(); });
    spAreas();

    // ---- Schedule picker ----
    var sch = $('[data-modal="schedule"]'), strip = $("[data-days]", sch), slotsEl = $("[data-slots]", sch), schConfirm = $("[data-sch-confirm]", sch);
    var days = [], pickDay = 0, pickSlot = null;
    for (var i = 0; i < 7; i++) { var d = new Date(); d.setDate(d.getDate() + i); days.push({ label: i === 0 ? "Today" : i === 1 ? "Tomorrow" : d.toLocaleDateString("en-US", { weekday: "short" }), sub: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) }); }
    strip.innerHTML = days.map(function (d, i) { return '<button type="button" class="day-chip' + (i ? "" : " is-selected") + '" data-day="' + i + '">' + d.label + "<small>" + d.sub + "</small></button>"; }).join("");
    function renderSlots() {
      pickSlot = null; schConfirm.disabled = true;
      var hour = new Date().getHours();
      slotsEl.innerHTML = SLOTS.map(function (s, i) {
        var past = pickDay === 0 && (10 + i * 2) <= hour + 1; // demo availability rule
        var full = pickDay === 2 && i === 2;
        return '<button type="button" class="slot' + (past || full ? " is-full" : "") + '" data-slot="' + i + '">' + s + (full ? " · Full" : "") + "</button>";
      }).join("");
    }
    strip.addEventListener("click", function (e) {
      var b = e.target.closest("[data-day]"); if (!b) return;
      pickDay = +b.dataset.day;
      $$("[data-day]", strip).forEach(function (x) { x.classList.toggle("is-selected", x === b); });
      renderSlots();
    });
    slotsEl.addEventListener("click", function (e) {
      var b = e.target.closest("[data-slot]"); if (!b) return;
      pickSlot = SLOTS[+b.dataset.slot];
      $$("[data-slot]", slotsEl).forEach(function (x) { x.classList.toggle("is-selected", x === b); });
      schConfirm.disabled = false;
    });
    schConfirm.addEventListener("click", function () { if (!pickSlot) return; setMeta("later", days[pickDay].label + (pickDay > 1 ? " " + days[pickDay].sub : "") + " | " + pickSlot); closeOverlay(); });
    var prev = $("[data-days-prev]", sch), next = $("[data-days-next]", sch);
    function arrows() { prev.disabled = strip.scrollLeft <= 2; next.disabled = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 2; }
    prev.addEventListener("click", function () { strip.scrollBy({ left: -200 }); });
    next.addEventListener("click", function () { strip.scrollBy({ left: 200 }); });
    strip.addEventListener("scroll", arrows);
    sch.addEventListener("overlay:open", function () { setTimeout(arrows, 30); });
    renderSlots();

    // ---- Gift order rules ----
    var savedPickupMeta = null, savedPickupPrompt = true;
    $("[data-gift-toggle]").addEventListener("change", function (e) {
      state.gift = e.target.checked;
      var fields = $("[data-gift-fields]");
      fields.hidden = !state.gift;
      if (state.gift) fields.classList.add("reveal");
      $$("[data-gift-fields] input").forEach(function (i) { i.required = state.gift; });
      var pickup = $('[data-optgroup="shiptype"] [data-opt="pickup"]'), cod = $('[data-optgroup="payment"] [data-opt="cod"]');
      var pm = $('[data-opt-meta="pickup"]');
      if (state.gift) {
        savedPickupMeta = pm.textContent; savedPickupPrompt = pm.classList.contains("optrow__meta--prompt");
        pickup.classList.add("is-disabled"); setMeta("pickup", "Not available for gift orders", true);
        cod.classList.add("is-disabled"); setMeta("cod", "Not available for gift orders", true);
        if (selected("shiptype") === "pickup") select("shiptype", "deliver");
        if (selected("payment") === "cod") select("payment", "card");
      } else {
        pickup.classList.remove("is-disabled"); setMeta("pickup", savedPickupMeta || "Choose store", savedPickupPrompt);
        cod.classList.remove("is-disabled"); setMeta("cod", "Pay when it arrives", false);
      }
    });

    // ---- Promo ----
    var promo = $("[data-promo]"), pInput = $("[data-promo-input]", promo), pMsg = $("[data-promo-msg]", promo), pBtn = $("[data-promo-apply]", promo);
    function applyPromo() {
      if (state.promo) { state.promo = null; promo.classList.remove("is-applied"); pInput.disabled = false; pInput.value = ""; pBtn.textContent = "Apply"; pMsg.hidden = true; syncSummary(); return; }
      var code = pInput.value.trim().toUpperCase();
      if (!PROMO_CODES[code]) {
        promo.classList.remove("shake"); void promo.offsetWidth; promo.classList.add("shake");
        pMsg.hidden = false; pMsg.className = "promo__msg text-error"; pMsg.innerHTML = code ? "“" + esc(code) + "” isn’t a valid code. Try <b>WELCOME10</b>." : "Enter a promo code first.";
        return;
      }
      state.promo = code;
      promo.classList.add("is-applied"); pInput.value = code; pInput.disabled = true; pBtn.textContent = "Remove";
      syncSummary();
      pMsg.hidden = false; pMsg.className = "promo__msg text-success"; pMsg.textContent = "Code applied — you save " + money(state.totals.discount) + ".";
      var r = pBtn.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top);
    }
    pBtn.addEventListener("click", applyPromo);
    pInput.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); applyPromo(); } });

    // ---- Order note ----
    var note = $("[data-order-note]"), noteText = "";
    function paintNote() {
      note.innerHTML = noteText ? '<div class="note-card">' + icon("note", "i-18") + "<p>" + esc(noteText) + '</p><button type="button" class="link" style="font-size:13px" data-note-edit>Edit</button><button type="button" class="icon-btn" style="width:28px;height:28px" data-note-remove aria-label="Remove note">' + icon("close", "i-16") + "</button></div>"
        : '<button type="button" class="link row" style="gap:6px;font-size:14px" data-note-add>' + icon("plus", "i-16") + "Add an order note</button>";
    }
    note.addEventListener("click", function (e) {
      if (e.target.closest("[data-note-add]") || e.target.closest("[data-note-edit]")) {
        note.innerHTML = '<textarea class="textarea" maxlength="250" placeholder="Anything we should know? e.g. Ring the bell twice." data-note-input>' + esc(noteText) + '</textarea><div class="row" style="margin-top:8px;justify-content:flex-end"><button type="button" class="btn btn--secondary btn--sm" data-note-cancel>Cancel</button><button type="button" class="btn btn--ink btn--sm" data-note-save>Save note</button></div>';
        $("[data-note-input]", note).focus();
      } else if (e.target.closest("[data-note-save]")) { noteText = $("[data-note-input]", note).value.trim(); paintNote(); }
      else if (e.target.closest("[data-note-cancel]")) paintNote();
      else if (e.target.closest("[data-note-remove]")) { noteText = ""; paintNote(); }
    });
    paintNote();

    // ---- Wallet ----
    $("[data-wallet-toggle]").addEventListener("change", function (e) {
      if (e.target.checked && Store.wallet() <= 0) { e.target.checked = false; toast("Your wallet is empty — top it up with a voucher", "error"); return; }
      state.walletApplied = e.target.checked; syncSummary();
    });

    // ---- One page: the CTA depends on the payment method ----
    // Card (with something left to pay) → "Continue to payment" → payment.html
    // Cash on delivery / bank transfer / fully paid by wallet → "Place order" right here
    function needsCardPage() { return selected("payment") === "card" && (!state.totals || state.totals.total > 0); }
    function syncCta() {
      var card = needsCardPage();
      $("[data-cta-label]").textContent = card ? "Continue to payment" : "Place order";
      $("[data-pay-hint]").hidden = !card;
    }
    function validate() {
      var fields = $$("input, select, textarea", form);
      for (var i = 0; i < fields.length; i++) {
        if (fields[i].closest("[hidden]") || fields[i].closest("[data-promo]")) continue;
        if (!fields[i].checkValidity()) { fields[i].scrollIntoView({ block: "center", behavior: "smooth" }); fields[i].reportValidity(); fields[i].focus({ preventScroll: true }); return false; }
      }
      if (selected("shiptype") === "pickup" && !state.storeName) { toast("Choose a store for pickup", "error"); openOverlay("storepicker"); return false; }
      if (selected("date") === "later" && $('[data-opt-meta="later"]').classList.contains("optrow__meta--prompt")) { toast("Pick a delivery date & time", "error"); openOverlay("schedule"); return false; }
      return true;
    }

    // ---- Submit ----
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate()) return;
      syncSummary();
      var t = state.totals, ship = selected("shiptype"), pay = selected("payment");
      var order = {
        id: String(100246 + Math.floor(Math.random() * 800)), totals: t, method: pay, gift: state.gift, promo: state.promo,
        ship: ship === "pickup" ? "Pickup — " + $('[data-opt-meta="pickup"]').textContent : "Delivery — " + $('[data-opt-meta="deliver"]').textContent,
        when: selected("date") === "asap" ? "As soon as possible" : $('[data-opt-meta="later"]').textContent,
        lines: Store.cart(), email: $('[name="email"]').value
      };
      var btn = $("[data-checkout-submit]");
      btn.disabled = true;
      if (needsCardPage()) {
        Store.setPendingOrder(order);
        $("[data-cta-label]").textContent = "Opening secure payment…";
        setTimeout(function () { location.href = "payment.html"; }, 350);
        return;
      }
      $("[data-cta-label]").textContent = "Placing order…";
      setTimeout(function () { completeOrder(order); }, 650);
    });

    renderLines();
    on("cart", function () { renderLines(); syncSummary(); });
    select("shiptype", "deliver"); select("date", "asap"); select("payment", "cod");
    syncSummary();
    syncCta();
  };

  // Finalises an order (used by checkout for COD/transfer and by the card page after paying):
  // deducts wallet, awards points, stores it for the thank-you page and empties the cart.
  var PAY_LABELS = { cod: "Cash on delivery", card: "Credit / debit card", instapay: "Bank transfer" };
  function completeOrder(o) {
    var t = o.totals, label = PAY_LABELS[o.method] || "Card";
    if (o.method === "card" && o.cardLast4) label = "Card •••• " + o.cardLast4;
    if (t.walletUsed) {
      Store.setWallet(Store.wallet() - t.walletUsed);
      Store.addTx("Paid — Order #" + o.id, -t.walletUsed);
      label = t.total ? label + " + wallet" : "Wallet";
    }
    o.payment = label;
    Store.setPoints(Store.points() + Math.floor(t.total));
    Store.setLastOrder(o);
    Store.setPendingOrder(null);
    Store.setCart([]);
    location.href = "thank-you.html";
  }

  Pages.payment = function () {
    var o = Store.pendingOrder();
    if (!o || !o.lines || !o.lines.length) { location.replace("checkout.html"); return; }
    var t = o.totals;
    $("[data-pay-label]").textContent = "Pay " + money(t.total);
    $("[data-pay-review]").innerHTML =
      "<div><small>" + (o.ship.indexOf("Pickup") === 0 ? "Pickup" : "Deliver to") + "</small><b>" + esc(o.ship.replace(/^(Pickup|Delivery) — /, "")) + "</b></div>" +
      "<div><small>When</small><b>" + esc(o.when) + "</b></div>" +
      (o.gift ? "<div><small>Gift order</small><b>Prices hidden on invoice</b></div>" : "") +
      "<div><small>Contact</small><b>" + esc(o.email) + "</b></div>";
    $("[data-pay-lines]").innerHTML = o.lines.map(function (l) { return { p: byId(l.id), qty: l.qty, v: l.v }; }).filter(function (l) { return l.p; }).map(function (l) {
      return '<div class="line" style="grid-template-columns:56px 1fr auto">' + ph(false, { ar: "1 / 1" }) + '<div><div class="line__name">' + esc(l.p.name) + '</div><div class="line__meta" style="margin:4px 0 0">' + (l.v ? l.v.split(" · ").map(function (x) { return '<span class="vtag">' + esc(x) + "</span>"; }).join("") : "") + '<span class="vtag">x' + l.qty + '</span></div></div><span class="price">' + money(l.p.price * l.qty) + "</span></div>";
    }).join("");
    $("[data-pay-totals]").innerHTML = "<div><span>Subtotal</span><span>" + money(t.sub) + "</span></div><div><span>Delivery fees</span><span>" + (t.delivery ? money(t.delivery) : "Free") + "</span></div>" +
      (t.discount ? '<div><span>Discount</span><span class="neg">− ' + money(t.discount) + "</span></div>" : "") +
      (t.walletUsed ? '<div><span>Wallet</span><span class="neg">− ' + money(t.walletUsed) + "</span></div>" : "") +
      '<div class="grand"><span>To pay now<small>Including VAT</small></span><span>' + money(t.total) + "</span></div>";

    var num = $("[data-cc-number]"), name = $("[data-cc-name]"), exp = $("[data-cc-exp]"), cvc = $("[data-cc-cvc]");
    function brandOf(d) { return /^4/.test(d) ? "VISA" : /^(5[1-5]|2[2-7])/.test(d) ? "MASTERCARD" : /^3[47]/.test(d) ? "AMEX" : "CARD"; }
    num.addEventListener("input", function () {
      var d = num.value.replace(/\D/g, "").slice(0, 16);
      num.value = d.replace(/(.{4})/g, "$1 ").trim();
      $("[data-pc-num]").textContent = (d + "••••••••••••••••").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
      $("[data-pc-brand]").textContent = brandOf(d);
      num.setCustomValidity(d.length === 16 ? "" : "Enter the 16-digit card number");
    });
    name.addEventListener("input", function () { $("[data-pc-name]").textContent = name.value.trim() || "YOUR NAME"; });
    exp.addEventListener("input", function (e) {
      var d = exp.value.replace(/\D/g, "").slice(0, 4);
      if (d.length === 1 && +d > 1) d = "0" + d;
      exp.value = d.length > 2 || (d.length === 2 && e.inputType !== "deleteContentBackward") ? d.slice(0, 2) + "/" + d.slice(2) : d;
      $("[data-pc-exp]").textContent = exp.value || "MM/YY";
      var m = +d.slice(0, 2), y = 2000 + +d.slice(2), now = new Date();
      var ok = d.length === 4 && m >= 1 && m <= 12 && (y > now.getFullYear() || (y === now.getFullYear() && m >= now.getMonth() + 1));
      exp.setCustomValidity(ok ? "" : "Enter a valid future date (MM/YY)");
    });
    cvc.addEventListener("input", function () { cvc.value = cvc.value.replace(/\D/g, "").slice(0, 4); cvc.setCustomValidity(cvc.value.length >= 3 ? "" : "Enter the 3 or 4 digits on the back"); });
    [num, exp, cvc].forEach(function (i) { i.dispatchEvent(new Event("input")); });

    var payForm = $("[data-pay-form]");
    payForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var fields = [num, name, exp, cvc];
      for (var i = 0; i < fields.length; i++) if (!fields[i].checkValidity()) { fields[i].reportValidity(); fields[i].focus(); return; }
      var btn = $("[data-pay-submit]");
      btn.disabled = true; $("[data-pay-label]").textContent = "Processing payment…";
      o.cardLast4 = num.value.replace(/\D/g, "").slice(-4);
      setTimeout(function () { completeOrder(o); }, 900);
    });
  };

  Pages.thankyou = function () {
    var o = Store.lastOrder();
    if (!o) {
      o = { id: "100245", totals: { sub: 1250, delivery: 0, discount: 125, walletUsed: 0, total: 1125 }, payment: "Cash on delivery", ship: "Delivery — New Cairo, Fifth Settlement", when: "As soon as possible", lines: [{ id: "p03", qty: 1, v: "12 pcs" }], email: USER.email };
    }
    $$("[data-ty-id]").forEach(function (el) { el.textContent = "#" + o.id; });
    $("[data-ty-email]").textContent = o.email || USER.email;
    $("[data-ty-grid]").innerHTML = "<div><small>Shipping</small><b>" + esc(o.ship) + "</b></div><div><small>When</small><b>" + esc(o.when) + "</b></div><div><small>Payment</small><b>" + esc(o.payment) + "</b></div>";
    var lines = o.lines.map(function (l) { return { p: byId(l.id), qty: l.qty, v: l.v }; }).filter(function (l) { return l.p; });
    $("[data-ty-lines]").innerHTML = lines.map(function (l) {
      return '<div class="line" style="grid-template-columns:56px 1fr auto">' + ph(false, { ar: "1 / 1" }) + '<div><div class="line__name">' + esc(l.p.name) + '</div><div class="line__meta" style="margin:4px 0 0">' + (l.v ? l.v.split(" · ").map(function (t) { return '<span class="vtag">' + esc(t) + "</span>"; }).join("") : "") + '<span class="vtag">x' + l.qty + '</span></div></div><span class="price">' + money(l.p.price * l.qty) + "</span></div>";
    }).join("");
    var t = o.totals;
    $("[data-ty-totals]").innerHTML = "<div><span>Subtotal</span><span>" + money(t.sub) + "</span></div><div><span>Delivery</span><span>" + (t.delivery ? money(t.delivery) : "Free") + "</span></div>" +
      (t.discount ? '<div><span>Discount</span><span class="neg">− ' + money(t.discount) + "</span></div>" : "") +
      (t.walletUsed ? '<div><span>Wallet</span><span class="neg">− ' + money(t.walletUsed) + "</span></div>" : "") +
      '<div class="grand"><span>Total paid</span><span>' + money(t.total) + "</span></div>";
    $("[data-ty-points]").textContent = Math.floor(t.total);
    fillShelves();
  };

  /* ---------- AUTH ---------- */
  Pages.auth = function () {
    // OTP inputs auto-advance
    $$(".otp").forEach(function (wrap) {
      var ins = $$("input", wrap);
      ins.forEach(function (inp, i) {
        inp.addEventListener("input", function () { inp.value = inp.value.replace(/\D/g, "").slice(-1); if (inp.value && ins[i + 1]) ins[i + 1].focus(); });
        inp.addEventListener("keydown", function (e) { if (e.key === "Backspace" && !inp.value && ins[i - 1]) ins[i - 1].focus(); });
        inp.addEventListener("paste", function (e) { var t = (e.clipboardData.getData("text") || "").replace(/\D/g, ""); if (t.length > 1) { e.preventDefault(); ins.forEach(function (x, j) { x.value = t[j] || ""; }); ins[Math.min(t.length, ins.length) - 1].focus(); } });
      });
    });
    // Multi-step forms: [data-flow] with [data-flow-step]
    $$("[data-flow]").forEach(function (flow) {
      var steps = $$("[data-flow-step]", flow);
      function show(n) { steps.forEach(function (s, i) { s.hidden = i !== n; }); }
      flow.addEventListener("submit", function (e) {
        e.preventDefault();
        var cur = steps.filter(function (s) { return !s.hidden; })[0], i = steps.indexOf(cur);
        var bad = $$("input", cur).filter(function (x) { return !x.checkValidity(); })[0];
        if (bad) { bad.reportValidity(); return; }
        if (i < steps.length - 1) { show(i + 1); var f = $("input", steps[i + 1]); if (f) f.focus(); toast(cur.dataset.flowToast || "Done"); }
        else { toast(cur.dataset.flowToast || "Done"); setTimeout(function () { location.href = flow.dataset.flow; }, 600); }
      });
      $$("[data-flow-back]", flow).forEach(function (b) { b.addEventListener("click", function () { show(0); }); });
      show(0);
    });
    // Password strength
    $$("[data-strength-for]").forEach(function (bar) {
      var inp = $(bar.dataset.strengthFor), spans = $$("span", bar);
      inp.addEventListener("input", function () {
        var v = inp.value, s = 0;
        if (v.length >= 8) s++; if (/[A-Z]/.test(v)) s++; if (/\d/.test(v)) s++; if (/[^A-Za-z0-9]/.test(v)) s++;
        var col = ["var(--error)", "var(--accent)", "var(--accent)", "var(--success)"][s - 1];
        spans.forEach(function (sp, i) { sp.style.background = i < s ? col : ""; });
      });
    });
    // Resend countdown
    $$("[data-resend]").forEach(function (b) {
      var t = 30, iv;
      function tick() { b.disabled = t > 0; b.textContent = t > 0 ? "Resend code in " + t + "s" : "Resend code"; if (t-- <= 0) clearInterval(iv); }
      b.addEventListener("click", function () { toast("A new code is on its way"); t = 30; iv = setInterval(tick, 1000); tick(); });
      iv = setInterval(tick, 1000); tick();
    });
  };

  /* ---------- ACCOUNT ---------- */
  var ACCT_NAV = [
    ["dashboard", "my-account.html", "Dashboard", "grid"],
    ["orders", "my-account-orders.html", "My orders", "box"],
    ["addresses", "my-account-addresses.html", "Addresses", "pin"],
    ["favorites", "my-account-favorites.html", "Favourites", "heart"],
    ["wallet", "my-account-wallet.html", "Wallet", "wallet"],
    ["points", "my-account-points.html", "Loyalty points", "coins"],
    ["vouchers", "my-account-vouchers.html", "Vouchers", "ticket"],
    ["profile", "my-account-profile.html", "Profile & security", "user"]
  ];
  function orderTotal(o) { return o.items.reduce(function (s, it) { var p = byId(it[0]); return s + (p ? p.price * it[1] : 0); }, 0); }
  function statusPill(s) { var c = s === "Delivered" ? "pill--success" : s === "Cancelled" ? "pill--error" : "pill--brand"; return '<span class="pill ' + c + '">' + s + "</span>"; }
  function orderRowHTML(o) {
    var count = o.items.reduce(function (s, it) { return s + it[1]; }, 0);
    return '<div class="order-row"><div><b>Order #' + o.id + "</b><small>" + o.date + '</small></div><div class="order-thumbs hide-sm">' + o.items.slice(0, 3).map(function () { return ph(false, { ar: "1 / 1" }); }).join("") +
      '</div><div class="hide-sm"><b>' + money(orderTotal(o) + (orderTotal(o) >= CONFIG.freeShippingAt ? 0 : CONFIG.deliveryFee)) + "</b><small>" + count + " item" + (count > 1 ? "s" : "") + "</small></div>" + statusPill(o.status) + '<a class="btn btn--secondary btn--sm" href="my-account-order.html?id=' + o.id + '">Details</a></div>';
  }
  function renderAccountShell() {
    var sec = document.body.dataset.account;
    var main = $("[data-account-main]");
    if (!main) return;
    var nav = ACCT_NAV.map(function (n) {
      var extra = navExtra(n[0]);
      return '<a href="' + n[1] + '" data-nav="' + n[0] + '"' + (n[0] === sec ? ' class="is-active" aria-current="page"' : "") + ">" + icon(n[3], "i-18") + n[2] + extra + "</a>";
    }).join("");
    var wrap = document.createElement("div");
    wrap.className = "container acct";
    wrap.innerHTML = '<aside class="acct__side"><div class="acct__user"><span class="avatar">' + initials() + "</span><div><b>" + USER.first + " " + USER.last + "</b><small>" + USER.email + '</small></div></div><nav class="acct__nav">' + nav + '<hr><a href="login.html" class="acct__logout">' + icon("logout", "i-18") + "Log out</a></nav></aside>";
    var tabs = '<nav class="acct-tabs" aria-label="Account sections">' + ACCT_NAV.map(function (n) { return '<a class="chip' + (n[0] === sec ? " is-active" : "") + '" href="' + n[1] + '" data-nav="' + n[0] + '">' + icon(n[3], "i-16") + n[2] + navExtra(n[0]) + "</a>"; }).join("") + "</nav>";
    main.parentNode.insertBefore(wrap, main);
    main.insertAdjacentHTML("afterbegin", tabs);
    wrap.appendChild(main);
    main.classList.add("acct__main");
    on("wallet", function () { $$("[data-side-wallet]").forEach(function (el) { el.textContent = money(Store.wallet()); }); });
    on("points", function () { $$("[data-side-points]").forEach(function (el) { el.textContent = Store.points().toLocaleString(); }); });
  }
  function navExtra(key) {
    if (key === "wallet") return '<span class="pill" data-side-wallet>' + money(Store.wallet()) + "</span>";
    if (key === "points") return '<span class="pill" data-side-points>' + Store.points().toLocaleString() + "</span>";
    if (key === "vouchers") return '<span class="pill pill--brand">' + VOUCHERS.filter(function (v) { return !v.used; }).length + "</span>";
    return "";
  }
  // Count a number up/down inside every matching element (used after redeeming)
  function countTo(sel, from, to, fmt) {
    var els = $$(sel), t0 = null, dur = 900;
    if (!els.length) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { els.forEach(function (el) { el.textContent = fmt(to); }); return; }
    function step(ts) {
      if (t0 === null) t0 = ts;
      var k = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - k, 3), v = from + (to - from) * e;
      els.forEach(function (el) { el.textContent = fmt(k < 1 ? Math.round(v) : to); });
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  function flashNav(key) {
    $$('[data-nav="' + key + '"]').forEach(function (el) { el.classList.remove("is-flash"); void el.offsetWidth; el.classList.add("is-flash"); });
  }

  Pages.account = function () {
    renderAccountShell();
    var sec = document.body.dataset.account;
    $$("[data-user-first]").forEach(function (el) { el.textContent = USER.first; });
    $$("[data-wallet-amt]").forEach(function (el) { el.textContent = money(Store.wallet()); });
    $$("[data-points-amt]").forEach(function (el) { el.textContent = Store.points().toLocaleString(); });
    $$("[data-orders-count]").forEach(function (el) { el.textContent = ORDERS.length; });
    $$("[data-vouchers-count]").forEach(function (el) { el.textContent = VOUCHERS.filter(function (v) { return !v.used; }).length; });
    (AccountSections[document.body.dataset.section || sec] || function () {})();
  };
  var AccountSections = {
    dashboard: function () {
      $("[data-recent-orders]").innerHTML = ORDERS.slice(0, 3).map(orderRowHTML).join("");
      var a = Store.addresses().filter(function (x) { return x.def; })[0] || Store.addresses()[0];
      $("[data-default-address]").innerHTML = a ? "<b>" + esc(a.label) + "</b><p class=\"muted\" style=\"font-size:14px;margin-top:4px\">" + esc(a.street) + ", " + esc(a.district) + ", " + esc(a.area) + ", " + esc(a.city) + "</p>" : '<p class="muted">No address saved yet.</p>';
      var active = ORDERS.filter(function (o) { return o.step >= 0 && o.step < 3; })[0];
      if (active) $("[data-active-order]").innerHTML = trackHTML(active) + '<div class="row between" style="margin-top:16px"><span class="muted" style="font-size:14px">Order #' + active.id + " · " + active.date + '</span><a class="link" style="font-size:14px" href="my-account-order.html?id=' + active.id + '">Track order</a></div>';
      fillShelves();
    },
    orders: function () {
      var list = $("[data-orders-list]"), tabs = $("[data-order-tabs]");
      function paint(f) {
        var l = ORDERS.filter(function (o) { return f === "all" || (f === "active" ? o.step >= 0 && o.step < 3 : o.status.toLowerCase() === f); });
        list.innerHTML = l.length ? l.map(orderRowHTML).join("") : '<div class="empty"><div class="empty__icon">' + icon("box", "i-28") + '</div><h3>No orders here</h3><a class="btn btn--primary" href="shop.html">Start shopping</a></div>';
      }
      tabs.addEventListener("click", function (e) { var b = e.target.closest("[data-f]"); if (!b) return; $$("[data-f]", tabs).forEach(function (x) { x.classList.toggle("is-active", x === b); }); paint(b.dataset.f); });
      paint("all");
    },
    order: function () {
      var o = ORDERS.filter(function (x) { return x.id === param("id"); })[0] || ORDERS[0];
      $$("[data-o-id]").forEach(function (el) { el.textContent = "#" + o.id; });
      $("[data-o-date]").textContent = "Placed on " + o.date;
      $("[data-o-status]").innerHTML = statusPill(o.status);
      $("[data-o-track]").innerHTML = o.step < 0 ? '<div class="info-card" style="background:var(--error-bg)">' + icon("close") + "<div><b>This order was cancelled</b><p class=\"muted\" style=\"font-size:14px\">The amount was refunded to your wallet.</p></div></div>" : trackHTML(o);
      var sub = orderTotal(o), del = sub >= CONFIG.freeShippingAt ? 0 : CONFIG.deliveryFee;
      $("[data-o-lines]").innerHTML = o.items.map(function (it) {
        var p = byId(it[0]);
        return '<div class="line" style="grid-template-columns:64px 1fr auto">' + ph(false, { ar: "1 / 1" }) + '<div><a class="line__name" href="product.html?id=' + p.id + '">' + esc(p.name) + '</a><div class="line__meta" style="margin-bottom:0">' + (it[2] ? '<span class="vtag">' + esc(it[2]) + "</span>" : "") + '<span class="vtag">x' + it[1] + '</span></div></div><span class="price">' + money(p.price * it[1]) + "</span></div>";
      }).join("");
      $("[data-o-totals]").innerHTML = "<div><span>Subtotal</span><span>" + money(sub) + "</span></div><div><span>Delivery</span><span>" + (del ? money(del) : "Free") + '</span></div><div class="grand"><span>Total</span><span>' + money(sub + del) + "</span></div>";
      $("[data-o-payment]").textContent = o.payment;
      $("[data-o-ship]").textContent = o.ship;
      $("[data-o-cancel]").hidden = !(o.step >= 0 && o.step < 2);
      $("[data-o-reorder]").addEventListener("click", function () { o.items.forEach(function (it) { addToCart(it[0], it[1], it[2], true); }); toast("Items added to your cart"); openOverlay("cart"); });
      $("[data-o-cancel]").addEventListener("click", function () { if (confirm("Cancel order #" + o.id + "? The amount will be refunded to your wallet.")) { o.status = "Cancelled"; o.step = -1; AccountSections.order(); toast("Order cancelled"); } });
    },
    addresses: function () {
      var grid = $("[data-addr-grid]"), modal = $('[data-modal="address"]'), form = $("form", modal), editing = null;
      var g = bindGeo(modal);
      function paint() {
        var list = Store.addresses();
        grid.innerHTML = list.map(function (a, i) {
          return '<div class="addr' + (a.def ? " is-default" : "") + '"><div class="addr__head">' + icon(a.type === "office" ? "store" : "home", "i-18") + "<b>" + esc(a.label) + "</b>" + (a.def ? '<span class="pill pill--success" style="margin-left:auto">Default</span>' : "") + "</div>" +
            "<div>" + esc(a.name) + " · " + CONFIG.countryCode + " " + esc(a.phone) + '</div><div class="muted">' + esc(a.street) + (a.floor ? ", Floor " + esc(a.floor) : "") + (a.apt ? ", Apt " + esc(a.apt) : "") + "<br>" + esc(a.district) + ", " + esc(a.area) + ", " + esc(a.city) + "</div>" +
            '<div class="addr__actions"><button class="btn btn--secondary btn--sm" data-edit="' + i + '">' + icon("edit", "i-16") + "Edit</button>" + (a.def ? "" : '<button class="btn btn--ghost btn--sm" data-default="' + i + '">Set as default</button>') + '<button class="btn btn--ghost btn--sm text-error" style="margin-left:auto" data-del="' + i + '" aria-label="Delete">' + icon("trash", "i-16") + "</button></div></div>";
        }).join("") + '<button class="add-tile" data-new>' + icon("plus", "i-24") + "Add new address</button>";
      }
      grid.addEventListener("click", function (e) {
        var list = Store.addresses(), t;
        if ((t = e.target.closest("[data-new]"))) { editing = null; form.reset(); g.init(); $("[data-modal-title]", modal).textContent = "Add new address"; openOverlay("address"); }
        else if ((t = e.target.closest("[data-edit]"))) {
          editing = +t.dataset.edit; var a = list[editing];
          $("[data-modal-title]", modal).textContent = "Edit address";
          ["label", "name", "phone", "street", "building", "floor", "apt"].forEach(function (k) { form.elements[k].value = a[k] || ""; });
          g.set(a.city, a.area, a.district);
          form.elements.def.checked = a.def;
          openOverlay("address");
        } else if ((t = e.target.closest("[data-default]"))) { list.forEach(function (a, i) { a.def = i === +t.dataset.default; }); Store.setAddresses(list); paint(); toast("Default address updated"); }
        else if ((t = e.target.closest("[data-del]"))) { if (confirm("Delete this address?")) { var wasDef = list[+t.dataset.del].def; list.splice(+t.dataset.del, 1); if (wasDef && list[0]) list[0].def = true; Store.setAddresses(list); paint(); toast("Address deleted"); } }
      });
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!form.checkValidity()) { form.reportValidity(); return; }
        var list = Store.addresses(), el = form.elements;
        var a = { id: editing != null ? list[editing].id : "a" + Date.now(), label: el.label.value, name: el.name.value, phone: el.phone.value, city: el.city.value, area: el.area.value, district: el.district.value, street: el.street.value, building: el.building.value, floor: el.floor.value, apt: el.apt.value, type: el.label.value.toLowerCase() === "work" ? "office" : "apartment", def: el.def.checked || !list.length };
        if (a.def) list.forEach(function (x) { x.def = false; });
        if (editing != null) list[editing] = a; else list.push(a);
        Store.setAddresses(list); paint(); closeOverlay(); toast(editing != null ? "Address updated" : "Address added");
      });
      paint();
    },
    favorites: function () {
      function paint() {
        var favs = Store.favs();
        $("[data-fav-empty]").hidden = !!favs.length;
        $("[data-fav-grid]").hidden = !favs.length;
        $("[data-fav-total]").textContent = favs.length + " saved";
        fillShelves();
      }
      on("favs", paint);
      paint();
    },
    wallet: function () {
      function paint() {
        $$("[data-wallet-amt]").forEach(function (el) { el.textContent = money(Store.wallet()); });
        $("[data-tx]").innerHTML = Store.walletTx().map(txHTML).join("");
      }
      $("[data-redeem]").addEventListener("submit", function (e) {
        e.preventDefault();
        var inp = $("input", e.target), code = inp.value.trim().toUpperCase();
        var used = load("used-vouchers", []);
        if (!WALLET_VOUCHERS[code]) { toast("Invalid voucher. Try GIFT100", "error"); inp.parentNode.classList.add("shake"); setTimeout(function () { inp.parentNode.classList.remove("shake"); }, 400); return; }
        if (used.indexOf(code) > -1) { toast("This voucher was already redeemed", "error"); return; }
        used.push(code); persist("used-vouchers", used);
        Store.setWallet(Store.wallet() + WALLET_VOUCHERS[code]);
        Store.addTx("Voucher " + code + " redeemed", WALLET_VOUCHERS[code]);
        inp.value = ""; paint(); toast(money(WALLET_VOUCHERS[code]) + " added to your wallet");
        var r = e.target.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top);
      });
      paint();
    },
    points: function () {
      function paint() {
        var pts = Store.points(), cur = TIERS[0], nxt = null;
        TIERS.forEach(function (t, i) { if (pts >= t.from) { cur = t; nxt = TIERS[i + 1] || null; } });
        $$("[data-points-amt]").forEach(function (el) { el.textContent = pts.toLocaleString(); });
        $("[data-points-value]").textContent = money(pts / CONFIG.pointsPerCurrency);
        $("[data-tier-name]").textContent = cur.name;
        $("[data-tier-next]").innerHTML = nxt ? "<b>" + (nxt.from - pts).toLocaleString() + "</b> points to reach <b>" + nxt.name + "</b>" : "You’re at the top tier 🎉";
        $("[data-tier-bar]").style.width = (nxt ? ((pts - cur.from) / (nxt.from - cur.from)) * 100 : 100) + "%";
        $("[data-tiers]").innerHTML = TIERS.map(function (t) { return '<div class="tier-card' + (t === cur ? " is-current" : "") + '">' + (t === cur ? '<span class="pill pill--brand">Current</span>' : '<span class="muted">from ' + t.from.toLocaleString() + "</span>") + "<b>" + t.name + '</b><span class="muted">' + t.perk + "</span></div>"; }).join("");
      }
      // ---- Redeem points → wallet ----
      var STEP = 100, rate = CONFIG.pointsPerCurrency, modal = $('[data-modal="redeem"]');
      var inp = $("[data-rd-input]", modal), all = $("[data-rd-all]", modal), err = $("[data-rd-error]", modal), confirmBtn = $("[data-rd-confirm]", modal);
      function maxPts() { return Math.floor(Store.points() / STEP) * STEP; }
      function sync() {
        var max = maxPts(), n = all.checked ? max : Math.max(0, Math.floor(+inp.value || 0));
        if (all.checked) inp.value = max;
        inp.disabled = all.checked;
        var msg = "";
        if (!max) msg = "You need at least " + STEP + " points to redeem.";
        else if (n && n % STEP) msg = "Redeem in steps of " + STEP + " points.";
        else if (n > max) msg = "You can redeem up to " + max.toLocaleString() + " points.";
        err.textContent = msg; err.hidden = !msg;
        var ok = !msg && n >= STEP;
        confirmBtn.disabled = !ok;
        confirmBtn.textContent = ok ? "Redeem " + money(n / rate) : "Redeem";
        return ok ? n : 0;
      }
      function openRedeem() {
        var max = maxPts();
        $("[data-rd-max-pts]", modal).textContent = max.toLocaleString();
        $("[data-rd-max-val]", modal).textContent = money(max / rate);
        $("[data-rd-all-pts]", modal).textContent = max.toLocaleString();
        $("[data-rd-all-val]", modal).textContent = money(max / rate);
        $("[data-rd-rate]", modal).textContent = money(STEP / rate);
        inp.max = max; inp.value = Math.min(500, max) || ""; all.checked = false;
        sync(); openOverlay("redeem");
        setTimeout(function () { inp.focus(); inp.select(); }, 60);
      }
      $("[data-redeem-open]").addEventListener("click", openRedeem);
      inp.addEventListener("input", sync);
      all.addEventListener("change", sync);
      $("[data-redeem-form]").addEventListener("submit", function (e) { e.preventDefault(); confirmBtn.click(); });
      confirmBtn.addEventListener("click", function () {
        var n = sync(); if (!n) return;
        var val = n / rate, oldPts = Store.points(), oldWallet = Store.wallet();
        Store.setPoints(oldPts - n);
        Store.setWallet(oldWallet + val);
        Store.addTx(n.toLocaleString() + " points redeemed", val);
        closeOverlay(); paint();
        countTo("[data-side-wallet]", oldWallet, oldWallet + val, money);
        countTo("[data-side-points]", oldPts, oldPts - n, function (v) { return v.toLocaleString(); });
        countTo("[data-points-amt]", oldPts, oldPts - n, function (v) { return v.toLocaleString(); });
        flashNav("wallet");
        var r = $("[data-redeem-open]").getBoundingClientRect(); confetti(r.left + r.width / 2, r.top);
        toast(money(val) + " added to your wallet");
      });
      $("[data-points-history]").innerHTML = [
        { t: "Order #100231", a: 1250, d: "Nov 12, 2026" }, { t: "Order #100198", a: 1890, d: "Oct 30, 2026" }, { t: "Redeemed to wallet", a: -600, d: "Aug 22, 2026" }, { t: "Birthday bonus", a: 200, d: "Jan 01, 2026" }
      ].map(function (x) { return '<div class="tx"><span class="tx__icon ' + (x.a > 0 ? "tx__icon--in" : "tx__icon--out") + '">' + icon(x.a > 0 ? "plus" : "minus", "i-18") + '</span><div class="tx__body">' + x.t + "<small>" + x.d + '</small></div><span class="tx__amt ' + (x.a > 0 ? "text-success" : "text-error") + '">' + (x.a > 0 ? "+" : "") + x.a.toLocaleString() + " points</span></div>"; }).join("");
      paint();
    },
    vouchers: function () {
      $("[data-vouchers]").innerHTML = VOUCHERS.map(function (v) {
        return '<div class="voucher' + (v.used ? " is-used" : "") + '"><div class="voucher__amt"><div><b>' + v.value + '</b><small>' + (v.value.indexOf("%") > -1 ? "OFF" : CONFIG.currency + " OFF") + '</small></div></div><div class="voucher__body"><b>' + v.title + '</b><span class="muted" style="font-size:13px">' + (v.used ? "Used / expired" : "Valid until " + v.until) + '</span><div class="row wrap"><span class="voucher__code">' + v.code + "</span>" + (v.used ? "" : '<button class="btn btn--ghost btn--sm" data-copy="' + v.code + '">' + icon("copy", "i-16") + "Copy</button>") + "</div></div></div>";
      }).join("");
      document.addEventListener("click", function (e) { var b = e.target.closest("[data-copy]"); if (!b) return; (navigator.clipboard ? navigator.clipboard.writeText(b.dataset.copy) : Promise.reject()).then(function () { toast("Code " + b.dataset.copy + " copied"); }, function () { toast("Code: " + b.dataset.copy); }); });
    },
    profile: function () {
      var f = $("[data-profile-form]");
      f.elements.first.value = USER.first; f.elements.last.value = USER.last; f.elements.email.value = USER.email; f.elements.phone.value = USER.phone; f.elements.birthday.value = USER.birthday;
      $("[data-avatar-lg]").textContent = initials();
    }
  };
  function trackHTML(o) {
    var dates = ["10:24 AM", "10:40 AM", "11:15 AM", "—"];
    return '<div class="track">' + ORDER_STATUSES.map(function (s, i) {
      var cls = i < o.step || o.step === 3 ? "is-done" : i === o.step ? "is-current" : "";
      var ic = ["check", "box", "truck", "home"][i];
      return '<div class="track__step ' + cls + '"><span class="track__dot">' + icon(cls === "is-done" ? "check" : ic) + "</span>" + s + "<small>" + (i <= o.step ? dates[i] : "Pending") + "</small></div>";
    }).join("") + "</div>";
  }
  function txHTML(x) {
    return '<div class="tx"><span class="tx__icon ' + (x.a > 0 ? "tx__icon--in" : "tx__icon--out") + '">' + icon(x.a > 0 ? "plus" : "minus", "i-18") + '</span><div class="tx__body">' + esc(x.t) + "<small>" + x.d + '</small></div><span class="tx__amt ' + (x.a > 0 ? "text-success" : "text-error") + '">' + (x.a > 0 ? "+ " : "− ") + money(Math.abs(x.a)) + "</span></div>";
  }

  Pages.branches = function () {
    var grid = $("[data-branches]"), city = $("[data-branch-city]");
    city.innerHTML = '<option value="">All cities</option>' + Object.keys(STORE_TREE).map(function (c) { return "<option>" + c + "</option>"; }).join("");
    function paint() {
      var out = [];
      Object.keys(STORE_TREE).forEach(function (c) { if (city.value && c !== city.value) return; Object.keys(STORE_TREE[c]).forEach(function (a) { STORE_TREE[c][a].forEach(function (s) { out.push({ s: s, c: c, a: a }); }); }); });
      grid.innerHTML = out.map(function (x) {
        return '<div class="panel" style="padding:0;overflow:hidden">' + ph("Branch photo", { ar: "16 / 9", cls: "ph--flat", icon: "store" }) + '<div style="padding:18px;display:grid;gap:8px"><div class="row between"><b>' + esc(x.s.name) + '</b><span class="pill pill--success">Open</span></div><span class="muted" style="font-size:14px">' + esc(x.s.addr) + ", " + x.a + ", " + x.c + '</span><span class="row muted" style="font-size:13px;gap:6px">' + icon("clock", "i-16") + x.s.hours + '</span><div class="row" style="margin-top:6px"><a class="btn btn--secondary btn--sm" href="tel:' + CONFIG.phone + '">' + icon("phone", "i-16") + 'Call</a><a class="btn btn--ghost btn--sm" href="#">' + icon("pin", "i-16") + "Directions</a></div></div></div>";
      }).join("");
    }
    city.addEventListener("change", paint);
    paint();
  };

  /* ================================================================
     BOOT
     ================================================================ */
  window.OB = { CONFIG: CONFIG, PRODUCTS: PRODUCTS, Store: Store, money: money, toast: toast, openOverlay: openOverlay, closeOverlay: closeOverlay, cardHTML: cardHTML };
  function boot() {
    renderHeader();
    renderFooter();
    renderOverlays();
    hydratePlaceholders();
    hydrateIcons();
    initShell();
    var page = document.body.dataset.page;
    var fn = Pages[page];
    if (document.body.dataset.account) fn = Pages.account;
    if (fn) fn();
    fillShelves();
    hydrateIcons();
    watchLazy(document);
    initReveal();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
