import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const figPath = path.join(repo, 'design/myticker.fig');
const tokensJson = JSON.parse(fs.readFileSync(path.join(repo, 'design/tokens.json'), 'utf8'));

function parsePx(val) {
  if (typeof val !== 'string') return null;
  const m = val.trim().match(/^(-?[\d.]+)px$/);
  if (m) return parseFloat(m[1]);
  const rem = val.trim().match(/^(-?[\d.]+)rem$/);
  if (rem) return parseFloat(rem[1]) * 16;
  return null;
}

const floatSpecs = [];
const wantedPrefixes = ['space-', 'radius-', 'text-'];
for (const [name, tok] of Object.entries(tokensJson.tokens || {})) {
  if (!wantedPrefixes.some((p) => name.startsWith(p))) continue;
  const px = parsePx(tok.$value);
  if (px !== null && px >= 0) {
    floatSpecs.push({ name: name.replace(/-/g, '/'), value: px });
  }
}
const fallbackFloats = [
  ['space/1', 4],
  ['space/2', 8],
  ['space/3', 12],
  ['space/4', 16],
  ['space/5', 20],
  ['space/6', 24],
  ['radius/sm', 8],
  ['radius/md', 12],
  ['radius/full', 999],
  ['text/xs', 11],
  ['text/sm', 13],
  ['text/base', 14],
  ['text/lg', 16],
  ['text/xl', 20],
];
for (const [n, v] of fallbackFloats) {
  if (!floatSpecs.some((f) => f.name === n)) floatSpecs.push({ name: n, value: v });
}

const pluginScript = String.raw`
const FLOAT_SPECS = __FLOAT_SPECS__;

await figma.loadFontAsync({ family: "Inter", style: "Regular" });
await figma.loadFontAsync({ family: "Inter", style: "Medium" });
await figma.loadFontAsync({ family: "Inter", style: "Semi Bold" });
await figma.loadFontAsync({ family: "Inter", style: "Bold" }).catch(() => {});

const cols = await figma.variables.getLocalVariableCollectionsAsync();
const col = cols.find(c => c.name === "MyTicker Colors") || cols[0];
const darkModeId = col.modes.find(m => m.name === "Dark")?.modeId || col.modes[0].modeId;
const lightModeId = col.modes.find(m => m.name === "Light")?.modeId || col.modes[1]?.modeId || darkModeId;

let allVars = await figma.variables.getLocalVariablesAsync();
const varByName = new Map(allVars.map(v => [v.name, v]));

// Add contrast-safe semantic text/surface helpers if missing
const extraColors = [
  ["gold-text", { r: 201/255, g: 151/255, b: 36/255, a: 1 }, { r: 130/255, g: 86/255, b: 0/255, a: 1 }],
  ["on-gold", { r: 12/255, g: 12/255, b: 13/255, a: 1 }, { r: 1, g: 1, b: 1, a: 1 }],
  ["gain-text", { r: 52/255, g: 211/255, b: 153/255, a: 1 }, { r: 8/255, g: 123/255, b: 88/255, a: 1 }],
  ["loss-text", { r: 248/255, g: 113/255, b: 113/255, a: 1 }, { r: 185/255, g: 28/255, b: 28/255, a: 1 }],
  ["border-subtle", { r: 48/255, g: 48/255, b: 51/255, a: 1 }, { r: 210/255, g: 210/255, b: 215/255, a: 1 }],
];
for (const [name, darkVal, lightVal] of extraColors) {
  if (!varByName.has(name)) {
    const v = figma.variables.createVariable(name, col, "COLOR");
    v.setValueForMode(darkModeId, darkVal);
    if (lightModeId !== darkModeId) v.setValueForMode(lightModeId, lightVal);
    varByName.set(name, v);
  }
}

for (const spec of FLOAT_SPECS) {
  if (!varByName.has(spec.name)) {
    const v = figma.variables.createVariable(spec.name, col, "FLOAT");
    v.setValueForMode(darkModeId, spec.value);
    if (lightModeId !== darkModeId) v.setValueForMode(lightModeId, spec.value);
    varByName.set(spec.name, v);
  }
}

const V = (names) => {
  for (const n of (Array.isArray(names) ? names : [names])) {
    if (varByName.has(n)) return varByName.get(n);
  }
  return null;
};

function parseHex(h) {
  const s = (h || "#0c0c0d").replace("#", "");
  const full = s.length === 3 ? s.split("").map(x => x + x).join("") : s.slice(0, 6);
  return {
    r: parseInt(full.slice(0, 2), 16) / 255,
    g: parseInt(full.slice(2, 4), 16) / 255,
    b: parseInt(full.slice(4, 6), 16) / 255,
  };
}

const bindPaint = (node, prop, varNames, fallbackHex = "#18181a", opacity = 1) => {
  const v = V(varNames);
  let paint = { type: "SOLID", color: parseHex(fallbackHex), opacity };
  if (v) paint = figma.variables.setBoundVariableForPaint(paint, "color", v);
  node[prop] = [paint];
};

const bindFloat = (node, field, varNames, fallbackVal) => {
  if (fallbackVal !== undefined) node[field] = fallbackVal;
  const v = V(varNames);
  if (v) {
    try { node.setBoundVariable(field, v); } catch {}
  }
};

function getOrReplacePage(name) {
  let p = figma.root.children.find(c => c.name === name);
  if (p) {
    for (const ch of [...p.children]) {
      try { ch.remove(); } catch {}
    }
  } else {
    p = figma.createPage();
    p.name = name;
  }
  return p;
}

for (const pn of ["Flows", "Screens", "States", "Components"]) {
  getOrReplacePage(pn);
}

function makeText(str, sizeVar, fallbackSize, colorVars, fallbackHex, weight = "Regular", maxW = null) {
  const t = figma.createText();
  t.fontName = { family: "Inter", style: weight };
  t.characters = String(str);
  bindFloat(t, "fontSize", sizeVar, fallbackSize);
  bindPaint(t, "fills", colorVars, fallbackHex);
  if (maxW) {
    t.textAutoResize = "HEIGHT";
    t.resize(maxW, Math.max(18, fallbackSize * 1.4));
  }
  return t;
}

function makeAutoFrame(name, dir = "VERTICAL", gapVar = ["space/2"], gapFallback = 8, padVar = ["space/3"], padFallback = 12) {
  const f = figma.createFrame();
  f.name = name;
  f.layoutMode = dir;
  f.primaryAxisSizingMode = "AUTO";
  f.counterAxisSizingMode = "AUTO";
  bindFloat(f, "itemSpacing", gapVar, gapFallback);
  bindFloat(f, "paddingTop", padVar, padFallback);
  bindFloat(f, "paddingBottom", padVar, padFallback);
  bindFloat(f, "paddingLeft", padVar, padFallback);
  bindFloat(f, "paddingRight", padVar, padFallback);
  f.fills = [];
  return f;
}

// ---------- 1. COMPONENTS PAGE (23 Components) ----------
const compPage = getOrReplacePage("Components");
figma.currentPage = compPage;

const COMP_DEFS = [
  { name: "Action Button", source: "options.html:902,popup.html:294", desc: "Primary gold, secondary outline, setup CTA, quiet link",
    variants: [
      { label: "Variant=Primary, State=Default", w: 140, h: 36, bg: ["brand-gold", "gold-text"], bgHex: "#c99724", fg: ["on-gold"], fgHex: "#0c0c0d", text: "Save changes" },
      { label: "Variant=Primary, State=Focus", w: 140, h: 36, bg: ["brand-gold", "gold-text"], bgHex: "#c99724", fg: ["on-gold"], fgHex: "#0c0c0d", stroke: ["text-primary"], strokeHex: "#f5f5f7", sw: 2, text: "Save changes" },
      { label: "Variant=Primary, State=Disabled", w: 140, h: 36, bg: ["bg-tertiary"], bgHex: "#303033", fg: ["text-secondary"], fgHex: "#a7adb7", text: "Save changes", op: 0.45 },
      { label: "Variant=Primary, State=Saved", w: 140, h: 36, bg: ["bg-surface"], bgHex: "#18181a", fg: ["gain-text"], fgHex: "#34d399", stroke: ["gain-text"], strokeHex: "#34d399", sw: 1, text: "Saved ✓" },
      { label: "Variant=Secondary, State=Default", w: 140, h: 36, bg: ["bg-surface"], bgHex: "#18181a", fg: ["text-primary"], fgHex: "#f5f5f7", stroke: ["border-subtle"], strokeHex: "#303033", sw: 1, text: "Test connection" },
    ]
  },
  { name: "Icon Utility Button", source: "popup.html:48,options.html:720", desc: "Gear icon, eye toggle, chip remove, copy entry",
    variants: [
      { label: "Variant=Gear, State=Default", w: 40, h: 36, bg: ["bg-surface"], bgHex: "#18181a", fg: ["text-primary"], fgHex: "#f5f5f7", stroke: ["border-subtle"], strokeHex: "#303033", sw: 1, text: "⚙" },
      { label: "Variant=Copy, State=Default", w: 72, h: 32, bg: ["bg-hover"], bgHex: "#242426", fg: ["text-primary"], fgHex: "#f5f5f7", stroke: ["border-subtle"], strokeHex: "#303033", sw: 1, text: "Copy" },
    ]
  },
  { name: "Site Action Button", source: "popup.html:90,popup.js:764", desc: "Hide/Show on this site & Report a layout problem",
    variants: [
      { label: "State=Default", w: 164, h: 34, bg: ["bg-surface"], bgHex: "#18181a", fg: ["text-primary"], fgHex: "#f5f5f7", stroke: ["border-subtle"], strokeHex: "#303033", sw: 1, text: "Hide on this site" },
      { label: "State=Disabled", w: 164, h: 34, bg: ["bg-surface"], bgHex: "#18181a", fg: ["text-secondary"], fgHex: "#a7adb7", stroke: ["border-subtle"], strokeHex: "#303033", sw: 1, text: "Hide on this site", op: 0.5 },
    ]
  },
  { name: "Tab Bar", source: "popup.html:112,options.html:40", desc: "Popup Holdings/Watchlist & Options 5-tab strip",
    variants: [
      { label: "Surface=Popup, Selected=Holdings", w: 280, h: 38, bg: ["bg-surface"], bgHex: "#18181a", fg: ["text-primary"], fgHex: "#f5f5f7", stroke: ["gold-text"], strokeHex: "#c99724", sw: 1, text: "[Holdings]   Watchlist" },
      { label: "Surface=Options, Selected=Portfolio", w: 320, h: 38, bg: ["bg-surface"], bgHex: "#18181a", fg: ["text-primary"], fgHex: "#f5f5f7", stroke: ["gold-text"], strokeHex: "#c99724", sw: 1, text: "[Portfolio]  Watchlist  Crypto  Data  Appearance" },
    ]
  },
  { name: "Text Input", source: "options.html:269,popup.html:111", desc: "Symbol, API key, vault code, speed & diagnostic textarea",
    variants: [
      { label: "State=Default", w: 230, h: 38, bg: ["bg"], bgHex: "#0c0c0d", fg: ["text-secondary"], fgHex: "#a7adb7", stroke: ["border-subtle"], strokeHex: "#303033", sw: 1, text: "Enter symbol (e.g. AAPL)" },
      { label: "State=Focus", w: 230, h: 38, bg: ["bg"], bgHex: "#0c0c0d", fg: ["text-primary"], fgHex: "#f5f5f7", stroke: ["gold-text"], strokeHex: "#c99724", sw: 2, text: "TCS.NS" },
    ]
  },
  { name: "Select Dropdown", source: "options.html:274,2371", desc: "Market, NSE/BSE exchange, broker preset, crypto mode",
    variants: [
      { label: "State=Default", w: 200, h: 36, bg: ["bg-surface"], bgHex: "#18181a", fg: ["text-primary"], fgHex: "#f5f5f7", stroke: ["border-subtle"], strokeHex: "#303033", sw: 1, text: "Zerodha Kite CSV  ▾" },
      { label: "State=Focus", w: 200, h: 36, bg: ["bg-surface"], bgHex: "#18181a", fg: ["text-primary"], fgHex: "#f5f5f7", stroke: ["gold-text"], strokeHex: "#c99724", sw: 2, text: "Top 5 Coins  ▾" },
    ]
  },
  { name: "Toggle Switch", source: "options.html:852,2715", desc: "Show Ticker Tape, Show stocks, Show crypto",
    variants: [
      { label: "State=Checked", w: 190, h: 36, bg: ["bg-surface"], bgHex: "#18181a", fg: ["text-primary"], fgHex: "#f5f5f7", stroke: ["gold-text"], strokeHex: "#c99724", sw: 1, text: "[●]  Show Ticker Tape" },
      { label: "State=Unchecked", w: 190, h: 36, bg: ["bg-surface"], bgHex: "#18181a", fg: ["text-secondary"], fgHex: "#a7adb7", stroke: ["border-subtle"], strokeHex: "#303033", sw: 1, text: "[○]  Show Crypto" },
    ]
  },
  { name: "Radio Option Group", source: "options.html:1650,2762", desc: "Theme & Tape Scale 3-up cards, Merge/Replace mode",
    variants: [
      { label: "State=Checked", w: 240, h: 40, bg: ["bg-surface"], bgHex: "#18181a", fg: ["text-primary"], fgHex: "#f5f5f7", stroke: ["gold-text"], strokeHex: "#c99724", sw: 2, text: "● Comfortable (1.08×)   ○ Large" },
      { label: "State=Unchecked", w: 240, h: 40, bg: ["bg-surface"], bgHex: "#18181a", fg: ["text-secondary"], fgHex: "#a7adb7", stroke: ["border-subtle"], strokeHex: "#303033", sw: 1, text: "○ Compact   ○ Comfortable" },
    ]
  },
  { name: "Speed Control", source: "options.html:1697,2777", desc: "Tape scroll speed slider + numeric seconds input (5-300s)",
    variants: [
      { label: "State=Default", w: 240, h: 38, bg: ["bg-surface"], bgHex: "#18181a", fg: ["text-primary"], fgHex: "#f5f5f7", stroke: ["border-subtle"], strokeHex: "#303033", sw: 1, text: "Speed: ───●───  [ 45 s ]" },
    ]
  },
  { name: "Drop Zone", source: "options.html:953,2440", desc: "Drag-and-drop CSV upload zone for Portfolio & Crypto",
    variants: [
      { label: "State=Default", w: 260, h: 64, bg: ["bg"], bgHex: "#0c0c0d", fg: ["text-secondary"], fgHex: "#a7adb7", stroke: ["border-subtle"], strokeHex: "#303033", sw: 1, text: "Drop broker CSV here\nor click Choose file" },
      { label: "State=DragOver", w: 260, h: 64, bg: ["bg-hover"], bgHex: "#242426", fg: ["text-primary"], fgHex: "#f5f5f7", stroke: ["gold-text"], strokeHex: "#c99724", sw: 2, text: "Release to import CSV" },
    ]
  },
  { name: "Hero & Surface Card", source: "popup.html:161,options.html:186", desc: "Popup Hero Day P&L card & Options settings card",
    variants: [
      { label: "State=Default", w: 280, h: 92, bg: ["bg-surface"], bgHex: "#18181a", fg: ["text-primary"], fgHex: "#f5f5f7", stroke: ["border-subtle"], strokeHex: "#303033", sw: 1, text: "Day P&L · +₹1,240.00 (+1.42%)\n5m: +0.18% · 12 holdings" },
      { label: "State=Highlighted", w: 280, h: 92, bg: ["bg-surface"], bgHex: "#18181a", fg: ["text-primary"], fgHex: "#f5f5f7", stroke: ["gold-text"], strokeHex: "#c99724", sw: 2, text: "Day P&L · +₹1,240.00 (+1.42%)\nFocused from wizard" },
    ]
  },
  { name: "Disclosure Accordion", source: "options.html:554,2424", desc: "Collapsible formats, vault & tips disclosures",
    variants: [
      { label: "State=Collapsed", w: 260, h: 38, bg: ["bg-surface"], bgHex: "#18181a", fg: ["text-primary"], fgHex: "#f5f5f7", stroke: ["border-subtle"], strokeHex: "#303033", sw: 1, text: "▸ Supported CSV formats" },
      { label: "State=Open", w: 260, h: 68, bg: ["bg-surface"], bgHex: "#18181a", fg: ["text-primary"], fgHex: "#f5f5f7", stroke: ["gold-text"], strokeHex: "#c99724", sw: 1, text: "▾ Supported CSV formats\nZerodha · Groww · Upstox · Generic" },
    ]
  },
  { name: "Status Pill", source: "popup.html:180,options.html:383", desc: "Live, stale, pending, error & health badges",
    variants: [
      { label: "Tone=Live", w: 132, h: 32, bg: ["bg-surface"], bgHex: "#18181a", fg: ["gain-text"], fgHex: "#34d399", stroke: ["gain-text"], strokeHex: "#34d399", sw: 1, text: "● Live · 12s ago" },
      { label: "Tone=Stale", w: 132, h: 32, bg: ["bg-surface"], bgHex: "#18181a", fg: ["gold-text"], fgHex: "#c99724", stroke: ["gold-text"], strokeHex: "#c99724", sw: 1, text: "▲ Stale" },
      { label: "Tone=Error", w: 132, h: 32, bg: ["bg-surface"], bgHex: "#18181a", fg: ["loss-text"], fgHex: "#f87171", stroke: ["loss-text"], strokeHex: "#f87171", sw: 1, text: "! Key required" },
    ]
  },
  { name: "Warning Banner", source: "options.html:420,2323", desc: "First-install welcome & Finnhub rate-limit banner",
    variants: [
      { label: "State=Visible", w: 280, h: 52, bg: ["bg-surface"], bgHex: "#18181a", fg: ["gold-text"], fgHex: "#c99724", stroke: ["gold-text"], strokeHex: "#c99724", sw: 1, text: "Welcome to MyTicker · Complete 3 steps below" },
    ]
  },
  { name: "Wizard Stepper", source: "popup.html:417,options.html:436", desc: "Popup checklist & Options 3-step setup wizard",
    variants: [
      { label: "State=Next", w: 240, h: 48, bg: ["bg-surface"], bgHex: "#18181a", fg: ["text-primary"], fgHex: "#f5f5f7", stroke: ["gold-text"], strokeHex: "#c99724", sw: 2, text: "2. Import your portfolio CSV\nNext step →" },
      { label: "State=Done", w: 240, h: 48, bg: ["bg-surface"], bgHex: "#18181a", fg: ["gain-text"], fgHex: "#34d399", stroke: ["gain-text"], strokeHex: "#34d399", sw: 1, text: "✓ 1. India quotes connected" },
    ]
  },
  { name: "Preview Table", source: "options.html:1056,2475", desc: "Scrollable holdings & crypto preview table",
    variants: [
      { label: "State=Populated", w: 300, h: 80, bg: ["bg-surface"], bgHex: "#18181a", fg: ["text-primary"], fgHex: "#f5f5f7", stroke: ["border-subtle"], strokeHex: "#303033", sw: 1, text: "SYMBOL   QTY   PRICE     DAY %\nTCS.NS   10    ₹3,840    +1.4%" },
      { label: "State=Empty", w: 300, h: 60, bg: ["bg"], bgHex: "#0c0c0d", fg: ["text-secondary"], fgHex: "#a7adb7", stroke: ["border-subtle"], strokeHex: "#303033", sw: 1, text: "No holdings imported yet" },
    ]
  },
  { name: "Chip Tag", source: "options.html:682,809", desc: "Crypto selected chip & excluded site chip",
    variants: [
      { label: "State=Default", w: 136, h: 32, bg: ["bg-hover"], bgHex: "#242426", fg: ["text-primary"], fgHex: "#f5f5f7", stroke: ["border-subtle"], strokeHex: "#303033", sw: 1, text: "BTC · Bitcoin  ×" },
    ]
  },
  { name: "Toast Notification", source: "options.html:1129,2907", desc: "Bottom status pill for save/import/vault feedback",
    variants: [
      { label: "Tone=Success", w: 220, h: 38, bg: ["bg-surface"], bgHex: "#18181a", fg: ["gain-text"], fgHex: "#34d399", stroke: ["gain-text"], strokeHex: "#34d399", sw: 1, text: "✓ Portfolio CSV imported" },
      { label: "Tone=Error", w: 220, h: 38, bg: ["bg-surface"], bgHex: "#18181a", fg: ["loss-text"], fgHex: "#f87171", stroke: ["loss-text"], strokeHex: "#f87171", sw: 1, text: "! Unlock code mismatch" },
    ]
  },
  { name: "Error Log Entry", source: "options.html:1274,2382", desc: "Setup error log entry with copy button",
    variants: [
      { label: "State=Visible", w: 280, h: 52, bg: ["bg-surface"], bgHex: "#18181a", fg: ["loss-text"], fgHex: "#f87171", stroke: ["loss-text"], strokeHex: "#f87171", sw: 1, text: "10:12:04 · Finnhub 429 rate limit  [Copy]" },
    ]
  },
  { name: "Ambient Tape Preview", source: "popup.html:439,popup.js:386", desc: "Popup checklist decorative ambient tape preview",
    variants: [
      { label: "State=Static", w: 260, h: 56, bg: ["bg"], bgHex: "#0c0c0d", fg: ["text-secondary"], fgHex: "#a7adb7", stroke: ["border-subtle"], strokeHex: "#303033", sw: 1, text: "Preview strip: AAPL +1.2% · TCS +0.9%" },
    ]
  },
  { name: "Shadow Ticker Strip", source: "ticker.css:53,contentScript.js:498", desc: "Fixed top closed Shadow DOM ticker bar",
    variants: [
      { label: "State=Scrolling", w: 320, h: 38, bg: ["bg-surface"], bgHex: "#18181a", fg: ["text-primary"], fgHex: "#f5f5f7", stroke: ["border-subtle"], strokeHex: "#303033", sw: 1, text: "P&L +₹1,240  │  AAPL +1.2%   TCS +0.9%" },
      { label: "State=Paused", w: 320, h: 38, bg: ["bg-hover"], bgHex: "#242426", fg: ["gold-text"], fgHex: "#c99724", stroke: ["gold-text"], strokeHex: "#c99724", sw: 1, text: "⏸ Paused · AAPL $228.40 (+1.2%)" },
      { label: "State=Stale", w: 320, h: 38, bg: ["bg-surface"], bgHex: "#18181a", fg: ["gold-text"], fgHex: "#c99724", stroke: ["gold-text"], strokeHex: "#c99724", sw: 1, text: "▲ Stale  │  Last quote 18m ago" },
    ]
  },
  { name: "Shadow Ticker Item", source: "ticker.css:174,contentScript.js:720", desc: "Individual holding, watchlist or crypto tape item",
    variants: [
      { label: "Trend=Up", w: 148, h: 32, bg: ["bg-surface"], bgHex: "#18181a", fg: ["gain-text"], fgHex: "#34d399", text: "AAPL  228.4  ▲1.24%" },
      { label: "Trend=Down", w: 148, h: 32, bg: ["bg-surface"], bgHex: "#18181a", fg: ["loss-text"], fgHex: "#f87171", text: "INFY  1842  ▼0.65%" },
      { label: "Trend=Flat", w: 148, h: 32, bg: ["bg-surface"], bgHex: "#18181a", fg: ["text-secondary"], fgHex: "#a7adb7", text: "BTC   64210  0.00%" },
    ]
  },
  { name: "Mover & Watchlist Row", source: "popup.html:322,popup.js:489", desc: "Popup top mover and watchlist symbol rows",
    variants: [
      { label: "Trend=Positive", w: 260, h: 42, bg: ["bg-surface"], bgHex: "#18181a", fg: ["gain-text"], fgHex: "#34d399", stroke: ["border-subtle"], strokeHex: "#303033", sw: 1, text: "TCS.NS · ₹3,840.00   +1.42%" },
      { label: "Trend=Negative", w: 260, h: 42, bg: ["bg-surface"], bgHex: "#18181a", fg: ["loss-text"], fgHex: "#f87171", stroke: ["border-subtle"], strokeHex: "#303033", sw: 1, text: "INFY.NS · ₹1,842.00  -0.65%" },
      { label: "Trend=Unavailable", w: 260, h: 42, bg: ["bg-surface"], bgHex: "#18181a", fg: ["text-secondary"], fgHex: "#a7adb7", stroke: ["border-subtle"], strokeHex: "#303033", sw: 1, text: "DEMO.NS · Unavailable  [×]" },
    ]
  },
];

const setByName = {};
let cy = 120;
const pageHeader = makeAutoFrame("Components Header", "VERTICAL", ["space/1"], 4, ["space/4"], 16);
pageHeader.x = 40; pageHeader.y = 24;
pageHeader.appendChild(makeText("MyTicker — Components (23 component sets, bound to MyTicker Colors)", ["text/xl"], 20, ["text-primary"], "#f5f5f7", "Bold"));
pageHeader.appendChild(makeText("Every variant and state combined via combineAsVariants; fills, strokes, text & dimensions bound to variables.", ["text/sm"], 13, ["text-secondary"], "#a7adb7"));
compPage.appendChild(pageHeader);

for (const def of COMP_DEFS) {
  const created = [];
  let maxH = 0;
  for (const v of def.variants) {
    const c = figma.createComponent();
    c.name = v.label;
    c.description = "Source: " + def.source + " — " + def.desc;
    c.resize(v.w, v.h);
    c.layoutMode = "VERTICAL";
    c.primaryAxisAlignItems = "CENTER";
    c.counterAxisAlignItems = "CENTER";
    bindFloat(c, "cornerRadius", ["radius/sm"], 8);
    bindFloat(c, "paddingLeft", ["space/3"], 12);
    bindFloat(c, "paddingRight", ["space/3"], 12);
    bindFloat(c, "paddingTop", ["space/2"], 8);
    bindFloat(c, "paddingBottom", ["space/2"], 8);
    bindPaint(c, "fills", v.bg, v.bgHex, v.op ?? 1);
    if (v.stroke) {
      bindPaint(c, "strokes", v.stroke, v.strokeHex, 1);
      c.strokeWeight = v.sw || 1;
    }
    const label = makeText(v.text, ["text/xs"], 11.5, v.fg, v.fgHex, "Medium", v.w - 20);
    label.textAlignHorizontal = "CENTER";
    c.appendChild(label);
    compPage.appendChild(c);
    created.push(c);
    if (v.h > maxH) maxH = v.h;
  }
  const compSet = figma.combineAsVariants(created, compPage);
  compSet.name = def.name;
  compSet.description = "Source: " + def.source + " — " + def.desc;
  compSet.x = 40;
  compSet.y = cy;
  compSet.layoutMode = "HORIZONTAL";
  compSet.primaryAxisSizingMode = "AUTO";
  compSet.counterAxisSizingMode = "AUTO";
  bindFloat(compSet, "itemSpacing", ["space/3"], 12);
  bindFloat(compSet, "paddingLeft", ["space/3"], 12);
  bindFloat(compSet, "paddingRight", ["space/3"], 12);
  bindFloat(compSet, "paddingTop", ["space/3"], 12);
  bindFloat(compSet, "paddingBottom", ["space/3"], 12);
  bindFloat(compSet, "cornerRadius", ["radius/md"], 12);
  bindPaint(compSet, "strokes", ["border-subtle"], "#303033", 1);
  compSet.strokeWeight = 1;
  setByName[def.name] = { set: compSet, def, variants: created };
  cy += maxH + 56;
}

// ---------- 2. STATES PAGE (23 Instance Rows) ----------
const statesPage = getOrReplacePage("States");
figma.currentPage = statesPage;

const stHeader = makeAutoFrame("States Header", "VERTICAL", ["space/1"], 4, ["space/4"], 16);
stHeader.x = 40; stHeader.y = 24;
stHeader.appendChild(makeText("MyTicker — Component States (23 rows, live component instances)", ["text/xl"], 20, ["text-primary"], "#f5f5f7", "Bold"));
stHeader.appendChild(makeText("Each cell is an instance of the corresponding ComponentSet variant on Components.", ["text/sm"], 13, ["text-secondary"], "#a7adb7"));
statesPage.appendChild(stHeader);

let sy = 120;
for (const def of COMP_DEFS) {
  const row = makeAutoFrame("Row / " + def.name, "VERTICAL", ["space/2"], 8, ["space/3"], 12);
  row.x = 40; row.y = sy;
  bindPaint(row, "fills", ["bg"], "#0c0c0d");
  bindPaint(row, "strokes", ["border-subtle"], "#303033");
  row.strokeWeight = 1;
  bindFloat(row, "cornerRadius", ["radius/md"], 12);
  row.appendChild(makeText(def.name + "  —  " + def.source, ["text/sm"], 13, ["text-primary"], "#f5f5f7", "Semi Bold"));

  const strip = makeAutoFrame(def.name + " Instances", "HORIZONTAL", ["space/3"], 12, ["space/1"], 4);
  let maxVH = 40;
  for (const v of setByName[def.name].variants) {
    const cell = makeAutoFrame(v.name, "VERTICAL", ["space/1"], 4, ["space/1"], 2);
    cell.appendChild(v.createInstance());
    cell.appendChild(makeText(v.name, ["text/xs"], 11, ["text-secondary"], "#a7adb7"));
    strip.appendChild(cell);
    if (v.height > maxVH) maxVH = v.height;
  }
  row.appendChild(strip);
  statesPage.appendChild(row);
  sy += maxVH + 92;
}

// ---------- 3. SCREENS PAGE (14 Screens x Dark & Light, built from Instances) ----------
const screensPage = getOrReplacePage("Screens");
figma.currentPage = screensPage;

const scHeader = makeAutoFrame("Screens Header", "VERTICAL", ["space/1"], 4, ["space/4"], 16);
scHeader.x = 40; scHeader.y = 24;
scHeader.appendChild(makeText("MyTicker — Screens (14 screens in Dark & Light modes, built from Component Instances)", ["text/xl"], 20, ["text-primary"], "#f5f5f7", "Bold"));
scHeader.appendChild(makeText("Synthetic fixture data only (AAPL, TCS.NS, BTC). Light frames bind Light mode on MyTicker Colors.", ["text/sm"], 13, ["text-secondary"], "#a7adb7"));
screensPage.appendChild(scHeader);

const SCREEN_DEFS = [
  { name: "Popup — Loading", source: "popup.html:619-620,popup.js:153", w: 340, comps: ["Status Pill"] },
  { name: "Popup — Setup Checklist", source: "popup.html:620,popup.js:382", w: 340, comps: ["Ambient Tape Preview", "Wizard Stepper", "Action Button"] },
  { name: "Popup — Empty / Waiting", source: "popup.html:620,popup.js:457", w: 340, comps: ["Status Pill", "Action Button"] },
  { name: "Popup — Holdings Tab", source: "popup.html:615,popup.js:515", w: 340, comps: ["Tab Bar", "Hero & Surface Card", "Mover & Watchlist Row"] },
  { name: "Popup — Watchlist Tab", source: "popup.html:616,popup.js:638", w: 340, comps: ["Tab Bar", "Mover & Watchlist Row", "Icon Utility Button"] },
  { name: "Popup — Site Escape Footer", source: "popup.html:623-630,popup.js:743", w: 340, comps: ["Site Action Button", "Text Input"] },
  { name: "Options — Portfolio Tab", source: "options.html:2396-2480", w: 420, comps: ["Tab Bar", "Select Dropdown", "Drop Zone", "Preview Table"] },
  { name: "Options — Watchlist Tab", source: "options.html:2362-2380", w: 420, comps: ["Tab Bar", "Select Dropdown", "Text Input", "Action Button"] },
  { name: "Options — Crypto Tab", source: "options.html:2626-2701", w: 420, comps: ["Tab Bar", "Select Dropdown", "Chip Tag", "Drop Zone"] },
  { name: "Options — Data & Diagnostics", source: "options.html:2307-2623", w: 420, comps: ["Warning Banner", "Wizard Stepper", "Disclosure Accordion", "Error Log Entry"] },
  { name: "Options — Appearance Tab", source: "options.html:2704-2809", w: 420, comps: ["Toggle Switch", "Radio Option Group", "Speed Control", "Action Button"] },
  { name: "Options — Toast Overlay", source: "options.html:2907,options.js:1640", w: 340, comps: ["Toast Notification"] },
  { name: "Content — Live Ticker Strip", source: "contentScript.js:498,ticker.css:53", w: 420, comps: ["Shadow Ticker Strip", "Shadow Ticker Item"] },
  { name: "Content — Suspended / Hidden", source: "contentScript.js:117-235,ticker.css:306", w: 340, comps: ["Status Pill", "Site Action Button"] },
];

const screenFrameByName = {};
function buildScreenFrame(def, modeName, modeId, x, y) {
  const f = makeAutoFrame("Screen / " + def.name + " (" + modeName + ")", "VERTICAL", ["space/3"], 12, ["space/4"], 16);
  f.description = "Source: " + def.source;
  f.x = x; f.y = y;
  f.primaryAxisSizingMode = "AUTO";
  f.counterAxisSizingMode = "FIXED";
  f.resize(def.w, 240);
  bindPaint(f, "fills", ["bg"], modeName === "Light" ? "#f5f5f7" : "#0c0c0d");
  bindPaint(f, "strokes", ["border-subtle"], "#303033");
  f.strokeWeight = 1;
  bindFloat(f, "cornerRadius", ["radius/md"], 12);
  if (modeId) {
    try { f.setExplicitVariableModeForCollection(col, modeId); } catch {}
  }
  const top = makeAutoFrame("TopBar", "HORIZONTAL", ["space/2"], 8, ["space/1"], 4);
  top.appendChild(makeText("MYTICKER · " + def.name, ["text/sm"], 13, ["text-primary"], modeName === "Light" ? "#1d1d1f" : "#f5f5f7", "Semi Bold"));
  top.appendChild(makeText("[" + modeName + "]", ["text/xs"], 11, ["text-secondary"], modeName === "Light" ? "#58585c" : "#a7adb7", "Medium"));
  f.appendChild(top);
  f.appendChild(makeText("Source: " + def.source, ["text/xs"], 11, ["text-secondary"], modeName === "Light" ? "#58585c" : "#a7adb7"));
  for (const cname of def.comps) {
    const entry = setByName[cname];
    if (entry && entry.variants[0]) f.appendChild(entry.variants[0].createInstance());
  }
  screensPage.appendChild(f);
  return f;
}

let sx = 40, sy2 = 120, rowMaxH = 0;
for (let i = 0; i < SCREEN_DEFS.length; i++) {
  const def = SCREEN_DEFS[i];
  const darkF = buildScreenFrame(def, "Dark", darkModeId, sx, sy2);
  const lightF = buildScreenFrame(def, "Light", lightModeId, sx + def.w + 24, sy2);
  screenFrameByName[def.name] = darkF;
  rowMaxH = Math.max(rowMaxH, darkF.height, lightF.height);
  if (i % 2 === 1) {
    sx = 40;
    sy2 += rowMaxH + 48;
    rowMaxH = 0;
  } else {
    sx += (def.w + 24) * 2 + 64;
  }
}

// ---------- 4. FLOWS PAGE (9 Flows with Connectors) ----------
const flowsPage = getOrReplacePage("Flows");
figma.currentPage = flowsPage;

const flHeader = makeAutoFrame("Flows Header", "VERTICAL", ["space/1"], 4, ["space/4"], 16);
flHeader.x = 40; flHeader.y = 24;
flHeader.appendChild(makeText("MyTicker — User Flows (9 journeys, connected screen steps)", ["text/xl"], 20, ["text-primary"], "#f5f5f7", "Bold"));
flHeader.appendChild(makeText("Screen steps joined left-to-right with labelled createConnector() edges.", ["text/sm"], 13, ["text-secondary"], "#a7adb7"));
flowsPage.appendChild(flHeader);

const FLOW_DEFS = [
  { name: "Flow 1: First-Run Onboarding -> Setup Wizard -> Live P&L", steps: [
    { screen: "Popup — Setup Checklist", action: "Open Setup Wizard" },
    { screen: "Options — Data & Diagnostics", action: "Import CSV" },
    { screen: "Options — Portfolio Tab", action: "Poll quotes" },
    { screen: "Popup — Holdings Tab", action: "Mount tape" },
    { screen: "Content — Live Ticker Strip", action: "" },
  ]},
  { name: "Flow 2: Broker CSV / Demo Sample Import", steps: [
    { screen: "Options — Portfolio Tab", action: "Choose file / Demo" },
    { screen: "Options — Toast Overlay", action: "" },
  ]},
  { name: "Flow 3: Finnhub Key & Encrypted Vault", steps: [
    { screen: "Options — Data & Diagnostics", action: "Save & test key" },
    { screen: "Options — Toast Overlay", action: "" },
  ]},
  { name: "Flow 4: India Automatic Pricing Verification", steps: [
    { screen: "Options — Data & Diagnostics", action: "Test India quotes" },
    { screen: "Options — Toast Overlay", action: "" },
  ]},
  { name: "Flow 5: Watchlist Management", steps: [
    { screen: "Options — Watchlist Tab", action: "Add symbol" },
    { screen: "Popup — Watchlist Tab", action: "" },
  ]},
  { name: "Flow 6: Crypto Mode & Wallet CSV Import", steps: [
    { screen: "Options — Crypto Tab", action: "Save crypto config" },
    { screen: "Content — Live Ticker Strip", action: "" },
  ]},
  { name: "Flow 7: Live Strip -> Pause -> Hide on Site", steps: [
    { screen: "Content — Live Ticker Strip", action: "Open popup footer" },
    { screen: "Popup — Site Escape Footer", action: "Hide on this site" },
    { screen: "Content — Suspended / Hidden", action: "" },
  ]},
  { name: "Flow 8: Appearance, Speed & Tape Scale", steps: [
    { screen: "Options — Appearance Tab", action: "Save appearance" },
    { screen: "Content — Live Ticker Strip", action: "" },
  ]},
  { name: "Flow 9: Diagnostics & Setup Error Inspection", steps: [
    { screen: "Options — Toast Overlay", action: "Inspect error log" },
    { screen: "Options — Data & Diagnostics", action: "" },
  ]},
];

let fy = 120;
for (const flow of FLOW_DEFS) {
  const title = makeText(flow.name, ["text/lg"], 16, ["text-primary"], "#f5f5f7", "Semi Bold");
  title.x = 40; title.y = fy;
  flowsPage.appendChild(title);

  let fx = 40;
  const stepY = fy + 32;
  const stepNodes = [];
  let maxStepH = 0;

  for (const st of flow.steps) {
    const srcFrame = screenFrameByName[st.screen];
    const card = srcFrame ? srcFrame.clone() : makeAutoFrame("Step / " + st.screen, "VERTICAL");
    card.name = "FlowStep / " + st.screen;
    card.x = fx;
    card.y = stepY;
    flowsPage.appendChild(card);
    stepNodes.push({ node: card, action: st.action });
    fx += card.width + 130;
    if (card.height > maxStepH) maxStepH = card.height;
  }

  for (let i = 0; i < stepNodes.length - 1; i++) {
    const a = stepNodes[i];
    const b = stepNodes[i + 1];
    const conn = figma.createConnector();
    conn.name = "Edge: " + a.action;
    conn.connectorStart = { endpointNodeId: a.node.id, magnet: "RIGHT" };
    conn.connectorEnd = { endpointNodeId: b.node.id, magnet: "LEFT" };
    conn.connectorLineType = "ELBOWED";
    conn.connectorEndStrokeCap = "ARROW_EQUILATERAL";
    if (a.action && conn.text) {
      try { conn.text.characters = a.action; } catch {}
    }
    flowsPage.appendChild(conn);
  }
  fy = stepY + maxStepH + 72;
}

console.log("Built Components:", Object.keys(setByName).length, "Screens:", SCREEN_DEFS.length, "Flows:", FLOW_DEFS.length);
`;

execFileSync('openpencil', ['eval', figPath, '-w', '--stdin'], {
  input: pluginScript.replace('__FLOAT_SPECS__', JSON.stringify(floatSpecs)),
  stdio: ['pipe', 'inherit', 'inherit'],
  maxBuffer: 20 * 1024 * 1024,
});
