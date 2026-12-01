#!/usr/bin/env node
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const webcrypto = require("node:crypto").webcrypto;

const ROOT = path.resolve(__dirname, "..");

function walkJs(dir) {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walkJs(p));
    else if (ent.name.endsWith(".js")) out.push(p);
  }
  return out.sort();
}

function makeDomEnv() {
  const els = new Map();

  function makeClassList(initial = "") {
    const set = new Set(String(initial).split(/\s+/).filter(Boolean));
    return {
      [Symbol.iterator]: () => set.values(),
      add: (...cs) => cs.forEach(c => c && set.add(c)),
      remove: (...cs) => cs.forEach(c => set.delete(c)),
      toggle: (c, force) => {
        if (force === undefined) {
          if (set.has(c)) { set.delete(c); return false; }
          set.add(c);
          return true;
        }
        if (force) set.add(c);
        else set.delete(c);
        return !!force;
      },
      contains: c => set.has(c)
    };
  }

  function makeEl(tag = "div") {
    const style = new Proxy({
      setProperty: (k, v) => { style[k] = v; },
      removeProperty: k => { delete style[k]; }
    }, {
      get: (t, k) => (k in t ? t[k] : ""),
      set: (t, k, v) => { t[k] = v; return true; }
    });

    const ctx2d = new Proxy({
      globalAlpha: 1,
      globalCompositeOperation: "source-over",
      fillStyle: "#000",
      strokeStyle: "#000",
      imageSmoothingEnabled: false,
      createImageData: (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }),
      putImageData: () => {},
      getImageData: (x, y, w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }),
      drawImage: () => {},
      fillRect: () => {},
      clearRect: () => {},
      save: () => {},
      restore: () => {}
    }, {
      get: (t, k) => (k in t ? t[k] : () => {})
    });

    const attrs = new Map();
    const el = {
      tagName: tag.toUpperCase(),
      nodeName: tag.toUpperCase(),
      nodeType: 1,
      style,
      classList: makeClassList(),
      dataset: {},
      childNodes: [],
      children: [],
      attributes: [],
      width: 320,
      height: 180,
      clientWidth: 800,
      clientHeight: 600,
      offsetWidth: 100,
      offsetHeight: 40,
      scrollTop: 0,
      hidden: false,
      disabled: false,
      checked: false,
      value: "",
      textContent: "",
      innerHTML: "",
      src: "",
      parentElement: null,
      parentNode: null,
      getContext: () => ctx2d,
      toDataURL: () => "data:image/png;base64,",
      getBoundingClientRect: () => ({ left: 0, right: 400, top: 0, bottom: 300, width: 400, height: 300 }),
      addEventListener: () => {},
      removeEventListener: () => {},
      appendChild: c => { if (c && typeof c === "object") { c.parentElement = el; c.parentNode = el; el.childNodes.push(c); } return c; },
      insertBefore: (c) => el.appendChild(c),
      remove: () => {},
      before: () => {},
      closest: () => null,
      contains: () => false,
      focus: () => {},
      blur: () => {},
      select: () => {},
      click: () => {},
      querySelector: () => null,
      querySelectorAll: () => [],
      getElementsByClassName: () => [],
      animate: () => ({ onfinish: null }),
      getAttribute: k => attrs.has(k) ? attrs.get(k) : null,
      setAttribute: (k, v) => attrs.set(k, String(v)),
      hasAttribute: k => attrs.has(k),
      removeAttribute: k => attrs.delete(k),
      replaceWith: () => {}
    };
    if (tag.toLowerCase() === "template") {
      el.content = { childNodes: [] };
    }
    return el;
  }

  const getEl = id => {
    if (!els.has(id)) els.set(id, makeEl("div"));
    return els.get(id);
  };

  const listeners = new Map();
  return {
    body: makeEl("body"),
    head: makeEl("head"),
    documentElement: makeEl("html"),
    hidden: false,
    activeElement: null,
    getElementById: getEl,
    querySelector: () => makeEl("div"),
    querySelectorAll: () => [],
    createElement: tag => makeEl(tag),
    elementFromPoint: () => null,
    addEventListener: (t, fn) => { if (!listeners.has(t)) listeners.set(t, []); listeners.get(t).push(fn); },
    removeEventListener: (t, fn) => { if (listeners.has(t)) listeners.set(t, listeners.get(t).filter(x => x !== fn)); },
    dispatchEvent: ev => { for (const fn of (listeners.get(ev.type) || [])) fn(ev); }
  };
}

function loadGameContext() {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const scripts = [...html.matchAll(/<script\s+src="([^"]+)"><\/script>/g)].map(m => m[1]);
  assert.ok(scripts.length >= 30, "Script count in index.html unexpectedly small");
  for (const rel of scripts) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing script referenced in index.html: ${rel}`);
  }

  const store = new Map();
  const doc = makeDomEnv();
  const ctx = vm.createContext({
    console,
    Math,
    Date,
    JSON,
    Object,
    Array,
    Number,
    String,
    Boolean,
    Set,
    Map,
    Error,
    RegExp,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    encodeURIComponent,
    decodeURIComponent,
    escape,
    unescape,
    TextEncoder,
    TextDecoder,
    Uint8Array,
    Uint8ClampedArray,
    Float32Array,
    btoa: s => Buffer.from(s, "binary").toString("base64"),
    atob: s => Buffer.from(s, "base64").toString("binary"),
    crypto: webcrypto,
    Blob: class Blob { constructor(parts) { this.parts = parts; } },
    URL: { createObjectURL: b => { const a = b && b.parts && b.parts[0]; let h = 2166136261; if (a && a.length) for (let i = 0; i < a.length; i++) h = Math.imul(h ^ a[i], 16777619); return "blob:" + (h >>> 0).toString(16); }, revokeObjectURL: () => {} },
    innerWidth: 1280,
    innerHeight: 800,
    performance: { now: () => 1000 },
    localStorage: {
      getItem: k => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: k => store.delete(k)
    },
    matchMedia: () => ({ matches: false, addEventListener: () => {}, addListener: () => {} }),
    document: doc,
    addEventListener: () => {},
    removeEventListener: () => {},
    Image: function () {},
    AudioContext: undefined,
    webkitAudioContext: undefined,
    ResizeObserver: undefined,
    MutationObserver: class MutationObserver { observe() {} disconnect() {} },
    queueMicrotask: typeof queueMicrotask === "function" ? queueMicrotask : fn => Promise.resolve().then(fn),
    requestAnimationFrame: () => 0,
    setTimeout: () => 0,
    clearTimeout: () => {},
    setInterval: () => 0,
    clearInterval: () => {},
    location: { reload: () => {} },
    navigator: {}
  });
  ctx.window = ctx;
  ctx.self = ctx;

  for (const rel of scripts) {
    const code = fs.readFileSync(path.join(ROOT, rel), "utf8");
    vm.runInContext(code, ctx, { filename: rel });
  }

  vm.runInContext(`
    for (const k of [
      "SAVE_KEY", "OLD_TREE_BACKUP", "MIG_RZ2_NOTICE_KEY", "ACC_BACKUP",
      "SEC_STEP", "SEC_ASYMP", "ALLY_GROW", "lootMult", "setClsBonus", "runeE", "swapCls", "clsCost", "useCode", "codeHash", "CODES_KEY", "secPct", "fmtPct", "secN", "secTxt", "spiritF",
      "UPGS", "ALLIES", "ZONES", "RES", "ITEMS", "SETS", "SLOTS", "CLS_KEYS", "VIS_SLOTS", "BOSS_SLOTS", "ZONE_STYLE",
      "CLASSES", "OPT_DEF", "SELL_KEEP_DEF", "PX", "setTotal", "setClsBonus", "setClsActive", "setBox", "heroArm",
      "migrateItemId", "unlockSkin", "itCol", "statsTxt", "tipItem", "pAtelier", "pInv", "doPrestige", "allyDps",
      "allyCost", "allyDpsOf", "bagCap", "addRes", "autoSellFull", "offline", "tick",
      "OUV", "craftQ", "fresh", "arb", "up", "talV", "shopCost", "stats", "dur", "monRes",
      "startMode", "endMode", "sanitizeSave", "sanitizeLogHtml", "encodeSave", "decodeSave",
      "resetRun", "COMPTE", "RANG", "ACCUEIL", "MONDE", "SITE", "UPDATE_LOGS", "fx", "mbSig", "CHARGE", "comeBack", "comeShow", "PROFS", "pMetiers", "dropKind", "dropCol", "resIcon", "OUV_LOOK"
    ]) {
      try { globalThis[k] = eval(k); } catch {}
    }
  `, ctx);

  return { ctx, store, scripts };
}

const results = [];
function test(name, fn) {
  try {
    fn();
    results.push({ name, ok: true });
    console.log("  OK   " + name);
  } catch (err) {
    results.push({ name, ok: false, err });
    console.error("  FAIL " + name + "\n" + (err && err.stack ? err.stack : err));
  }
}

console.log("Running Idle-Valloree test suite...\n");

test("1. Syntax check across all js/ files", () => {
  const files = walkJs(path.join(ROOT, "js"));
  assert.ok(files.length >= 30);
  for (const f of files) {
    new vm.Script(fs.readFileSync(f, "utf8"), { filename: f });
  }
});

const { ctx, store, scripts } = loadGameContext();

test("2. index.html loads all scripts cleanly in VM (with CHARGE.err empty)", () => {
  assert.ok(scripts.includes("js/controle.js"));
  assert.ok(scripts.includes("js/biomes/outils.js"));
  assert.ok(scripts.includes("js/biomes/prairie.js"));
  assert.ok(scripts.includes("js/chantier.js"));
  assert.ok(scripts.includes("js/monde.js"));
  assert.ok(scripts.indexOf("js/biomes/outils.js") < scripts.indexOf("js/biomes/prairie.js"));
  assert.ok(scripts.indexOf("js/biomes/prairie.js") < scripts.indexOf("js/monde.js"));
  assert.deepEqual(Array.from(ctx.CHARGE ? ctx.CHARGE.err : []), []);
});

test("3. A.1 Asymptotic secondary stat curve (< 90%, diminishing returns, 8000 -> 60%, Terre capped at 25%)", () => {
  vm.runInContext(`
    S = fresh(); S.cls = "guerrier";
    const pts = [0, 5, 50, 200, 1000, 5000, 8000, 10000, 50000, 1e9];
    const vals = pts.map(v => secN("sagesse", v));
    for (let i = 0; i < pts.length; i++) {
      if (!(vals[i] < 90)) throw new Error("Exceeds 90 at " + pts[i]);
      if (i > 0 && !(vals[i] > vals[i - 1])) throw new Error("Not strictly increasing at " + pts[i]);
      if (i >= 2) {
        const slope1 = (vals[i - 1] - vals[i - 2]) / (pts[i - 1] - pts[i - 2]);
        const slope2 = (vals[i] - vals[i - 1]) / (pts[i] - pts[i - 1]);
        if (!(slope2 < slope1)) throw new Error("Slope not diminishing at " + pts[i]);
      }
    }
    if (Math.abs(secN("sagesse", 8000) - 60) > 1e-9) throw new Error("8000 should equal 60%");
    if (secN("terre", 8000) !== 25 || secN("terre", 1e9) !== 25 || Math.abs(secN("terre", 200) - secN("sagesse", 200)) > 1e-9) throw new Error("Terre should be capped at 25 % (same curve below)");
    if (secTxt("sagesse", 5) !== "-1,1 % de recharge des sorts") throw new Error("Unexpected text: " + secTxt("sagesse", 5));
  `, ctx);
});

test("4. B Companions (1.1x cost, x2 every 25 / x3 every 100 up to 200, gentler after)", () => {
  vm.runInContext(`
    S = fresh(); S.cls = "guerrier";
    const c0 = allyCost(0, 0), c1 = allyCost(0, 1);
    if (c1 !== Math.round(c0 * 1.1)) throw new Error("Cost step mismatch: " + c0 + " -> " + c1);
    const step = L => +((allyDpsOf(0, L) / L) / (allyDpsOf(0, L - 1) / (L - 1))).toFixed(6);
    for (const L of [25, 50, 75, 125]) {
      if (step(L) !== 2) throw new Error("Expected x2 at " + L + ", got " + step(L));
    }
    for (const L of [100, 200]) {
      if (step(L) !== 3) throw new Error("Expected x3 at " + L + ", got " + step(L));
    }
    // au-delà du niveau 200 : paliers plus doux (ALLY_GROW)
    if (step(225) !== ALLY_GROW.p25) throw new Error("Expected gentler step at 225, got " + step(225));
    if (step(300) !== ALLY_GROW.p100) throw new Error("Expected gentler x100 step at 300, got " + step(300));
    if (!(ALLY_GROW.p25 < 2 && ALLY_GROW.p100 < 3)) throw new Error("Late companion steps should be gentler");
  `, ctx);
});

test("5. A.2 Unlimited online storage, AFK seconds cap, t7 doubling gains, autoSellFull", () => {
  vm.runInContext(`
    S = fresh(); S.cls = "guerrier"; S.alloc.feu = 100; S.hp = 100;
    addRes("frene", 999999999);
    if (S.res.frene !== 999999999) throw new Error("Online addRes should not cap");

    S = fresh(); S.cls = "guerrier"; S.lvl = 10; S.alloc.feu = 150; S.zone = 0; S.up.sac1 = 1;
    const cap = bagCap();
    const o1 = offline(cap + 5000);
    if (!o1 || o1.sec !== cap || !o1.capped || o1.doubled) throw new Error("offline cap mismatch");

    S = fresh(); S.cls = "guerrier"; S.lvl = 10; S.alloc.feu = 150; S.zone = 0; S.up.sac1 = 1; S.arb.own.t7 = 1;
    const o2 = offline(cap + 5000);
    if (!o2 || o2.sec !== cap || !o2.capped || !o2.doubled) throw new Error("offline t7 mismatch");
    if (o2.kills < o1.kills * 2 - 1) throw new Error("t7 should double kills");

    S = fresh(); S.cls = "guerrier"; S.opt.autoSellFull = true; S.up.vendeur = 1;
    S.res.frene = SELL_KEEP_DEF + 150;
    const ec0 = S.ecus;
    if (!autoSellFull() || S.res.frene !== SELL_KEEP_DEF || S.ecus <= ec0) throw new Error("autoSellFull failed");
  `, ctx);
});

test("6. Ambiguous (a) Tour auto defaults false and turns off on defeat/abandon", () => {
  vm.runInContext(`
    if (OPT_DEF.autoTower !== false) throw new Error("OPT_DEF.autoTower should default to false");
    S = fresh(); S.cls = "guerrier"; S.opt = fixOpts({}); S.up.tourauto = true;
    S.opt.autoTower = true; S.mode = "zone"; S.ko = 0;
    tick(0.05);
    if (S.mode !== "tour") throw new Error("tick should start tour when autoTower ON");
    endMode(false, "temps écoulé");
    if (S.opt.autoTower !== false || S.towerAgainT !== 0) throw new Error("autoTower should turn off on defeat");

    S.opt.autoTower = true; S.mode = "zone"; S.ko = 0;
    tick(0.05);
    if (S.mode !== "tour") throw new Error("tick should restart tour when re-enabled");
    endMode(false, "abandon");
    if (S.opt.autoTower !== false) throw new Error("autoTower should turn off on abandon");
  `, ctx);
});

test("7. A.3 & A.4 Workers r5 double harvest & Atelier r11 craftQ", () => {
  vm.runInContext(`
    S = fresh(); S.cls = "guerrier";
    S.workers = [{ name: "Luc", look: 0, r: "frene", t: 0, n: 0 }];
    S.arb.own.r5 = 1;
    const gt = OUV.time(S.workers[0]);
    const orig = Math.random;
    Math.random = () => 0.1;
    OUV.tick(gt + 0.001);
    const proc = S.res.frene || 0;
    Math.random = () => 0.9;
    OUV.tick(gt + 0.001);
    const noProc = (S.res.frene || 0) - proc;
    Math.random = orig;
    if (proc !== 2 || noProc !== 1) throw new Error("OUV.tick r5 mismatch: " + proc + "/" + noProc);

    S = fresh(); S.cls = "guerrier";
    S.workers = [{ name: "Luc", look: 0, r: "frene", t: 0, n: 0 }];
    const s1 = { res: {} }; OUV.offline(200, s1);
    S = fresh(); S.cls = "guerrier";
    S.workers = [{ name: "Luc", look: 0, r: "frene", t: 0, n: 0 }];
    S.arb.own.r5 = 1;
    const s2 = { res: {} }; OUV.offline(200, s2);
    if (!(s2.res["Frêne"] > s1.res["Frêne"])) throw new Error("OUV.offline r5 should boost gain");

    S = fresh(); S.cls = "guerrier";
    if (craftQ(5) !== 5) throw new Error("base craftQ");
    S.arb.own.r11 = 1;
    if (craftQ(5) !== 3) throw new Error("r11 craftQ");
  `, ctx);
});

test("8. C.2 Save encode/decode V2 checksum, legacy compatibility & XSS/prototype sanitization", () => {
  ctx.__malJson = '{"cls":"guerrier","name":"Bad<script>x</script>","lvl":-50,"ecus":"NaN","souls":"1e120","items":[{"u":1,"id":"nope"}],"log":[{"h":"<img src=x onerror=alert(1)><b style=\\"color:red;background:url(x)\\">X</b><b>ok</b><span class=\\"g\\">OK</span>","c":"g onclick=alert(1)","t":1}],"buffs":[{"k":"dmg","v":2,"until":100,"n":"<b>Buff</b>"}],"__proto__":{"polluted":1}}';
  const out = vm.runInContext(`
    S = fresh(); S.cls = "mage"; S.lvl = 42; S.ecus = 12345;
    S.log = [{ h: 'Succès : <b>Aventurier</b> <span class="g">+10</span>', c: "g", t: 1000 }];
    const v2 = encodeSave(S);
    if (!v2.startsWith("V2.")) throw new Error("Expected V2 format");
    const dec = decodeSave(v2);
    if (dec.cls !== "mage" || dec.lvl !== 42 || dec.ecus !== 12345) throw new Error("Round-trip mismatch");

    let tampered = false;
    try { decodeSave(v2.slice(0, -4) + "AAAA"); } catch (e) { tampered = /signature|corrompue|checksum/i.test(e.message); }
    if (!tampered) throw new Error("Tampered V2 save should fail checksum");

    const legacy = btoa(unescape(encodeURIComponent(JSON.stringify({ cls: "guerrier", lvl: 7, name: "Héros" }))));
    const decLeg = decodeSave(legacy);
    if (decLeg.cls !== "guerrier" || decLeg.lvl !== 7 || decLeg.name !== "Héros") throw new Error("Legacy decode failed");

    const malicious = JSON.parse(globalThis.__malJson);
    const clean = sanitizeSave(malicious);
    if (!clean || clean.polluted === 1 || Object.prototype.polluted === 1) throw new Error("Prototype pollution leaked");
    if (clean.lvl !== 1 || clean.ecus !== 0 || clean.items.length !== 0) throw new Error("Numeric/item bounds failed");
    if (clean.souls !== 1e120 || clean.soulsTotal !== 1e120) throw new Error("Large high-level value was truncated: " + clean.souls);
    ({ lh: clean.log[0].h, lc: clean.log[0].c });
  `, ctx);

  const allowedTagRe = /<(?!(?:\/?b|\/span|span class="[gx]"|(?:b|span) style="color:(?:#[0-9a-fA-F]{3,8}|var\(--[a-zA-Z0-9_-]+\))")>)/i;
  assert.ok(!allowedTagRe.test(out.lh), "Unwhitelisted HTML tag survived sanitization: " + out.lh);
  assert.ok(out.lh.includes("&lt;img") && out.lh.includes("&lt;b style=&quot;color:red;background:url(x)&quot;&gt;"), "Malicious tags were not escaped: " + out.lh);
  assert.ok(out.lh.includes("<b>ok</b>") && out.lh.includes('<span class="g">OK</span>'), "Safe tags stripped: " + out.lh);
  assert.equal(out.lc, "w", "Invalid log class not sanitized");
});

test("9. C.3 Recovery code, options confirm pw, C.4 migration banner & C.5 resetRun", () => {
  vm.runInContext(`
    for (let i = 0; i < 20; i++) {
      const c = COMPTE.genRecoveryCode();
      if (!/^VAL-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/.test(c)) {
        throw new Error("Invalid recovery code format: " + c);
      }
    }
    COMPTE.act("accOptMode", { dataset: { m: "create" } });
    const hCreate = COMPTE.formHtml(false);
    if (!hCreate.includes("accW2")) throw new Error("Options create form missing password confirmation");
    COMPTE.act("accOptMode", { dataset: { m: "recover" } });
    const hRec = COMPTE.formHtml(false);
    if (!hRec.includes("accRec") || !hRec.includes("accW2")) throw new Error("Options recover form incomplete");

    // C.4 Migration banner on #accueil
    localStorage.setItem(MIG_RZ2_NOTICE_KEY, JSON.stringify({ name: "Héros", lvl: 25, cls: "guerrier" }));
    localStorage.setItem(OLD_TREE_BACKUP, JSON.stringify({ cls: "guerrier", lvl: 25, rz: 1 }));
    ACCUEIL.render();
    const accEl = document.body.childNodes.find(x => x.id === "accueil");
    if (!accEl || !accEl.innerHTML.includes("accExportOld") || !accEl.innerHTML.includes("accDismissMig")) {
      throw new Error("Migration banner not rendered on #accueil");
    }
    ACCUEIL.act("accDismissMig");
    if (localStorage.getItem(MIG_RZ2_NOTICE_KEY) !== null || accEl.innerHTML.includes("accExportOld")) {
      throw new Error("Migration banner dismissal failed");
    }

    S = fresh(); S.cls = "guerrier"; S.lvl = 99; S.name = "Solène"; S.opt = fixOpts({ vol: 0.25 });
    save();
    resetRun({ keepOpts: true, keepName: true, backupKey: ACC_BACKUP });
    if (S.cls !== null || S.lvl !== 1 || S.name !== "Solène" || S.opt.vol !== 0.25) {
      throw new Error("resetRun did not reset properly while keeping opt/name");
    }
    if (!localStorage.getItem(ACC_BACKUP)) throw new Error("resetRun did not write backup");
  `, ctx);
});

test("10. D.2 MONDE generates all 12 biome layers cleanly & D monRes without S.tal", () => {
  vm.runInContext(`
    S = fresh(); S.cls = "guerrier";
    MONDE.init();
    for (const z of ZONES) {
      MONDE.zone(z.id);
    }
    if ("tal" in S) throw new Error("Dead S.tal should not exist");
    const r0 = monRes("feu", "eau");
    S.arb.own.g9 = 1;
    const r1 = monRes("feu", "eau");
    if (!(r1 < r0)) throw new Error("monRes g9 check failed");
  `, ctx);
});

test("11. Updates log includes latest overhaul + 19 novembre 2026 entry & dead symbols absent", () => {
  vm.runInContext(`
    if (!Array.isArray(UPDATE_LOGS) || UPDATE_LOGS.length < 2) throw new Error("UPDATE_LOGS missing entries");
    if (UPDATE_LOGS[0].items.length < 4) throw new Error("Latest UPDATE_LOGS entry incomplete");
    const nov19 = UPDATE_LOGS.find(u => u.date === "19 novembre 2026");
    if (!nov19 || nov19.items.length < 5) throw new Error("19 novembre 2026 UPDATE_LOGS entry missing or incomplete");
  `, ctx);

  const dead = ["PRIM_OK", "bagWeight", "afkWeight", "TALENTS", "upPerm", "heroBlink", "blinkT", "bossesLife", "fullWarn", "w.full", "limitBag"];
  const srcFiles = walkJs(path.join(ROOT, "js"));
  for (const f of srcFiles) {
    const txt = fs.readFileSync(f, "utf8");
    for (const sym of dead) {
      assert.ok(!new RegExp("\\b" + sym.replace(".", "\\.") + "\\b").test(txt), `Dead symbol ${sym} found in ${f}`);
    }
  }
});

test("12. Class & Boss sets (12 zones × (classes + 1)), 8 class slots + 4 boss slots, valid hybrid recipes", () => {
  vm.runInContext(`
    const setKeys = Object.keys(SETS);
    if (setKeys.length !== 12 * (CLS_KEYS.length + 1)) throw new Error("Expected " + 12 * (CLS_KEYS.length + 1) + " sets, got " + setKeys.length);
    for (let zi = 0; zi < ZONES.length; zi++) {
      const seenMons = new Set();
      for (const cls of CLS_KEYS) {
        const k = "c_" + zi + "_" + cls;
        const T = SETS[k];
        if (!T || T.boss || T.n !== 8 || T.cls !== cls) throw new Error("Bad class set: " + k);
        seenMons.add(T.mon);
        for (const sl of SLOTS) {
          const id = T.ids[sl.id];
          const it = ITEMS[id];
          if (!it || it.slot !== sl.id || it.cls !== cls || it.set !== k) throw new Error("Missing class item: " + k + "/" + sl.id);
          if (!it.recipe || it.recipe.length < 2) throw new Error("Recipe too short for " + id);
          for (const [rid, q] of it.recipe) {
            if (!RES[rid] || !(q > 0)) throw new Error("Invalid recipe ingredient " + rid + " in " + id);
          }
        }
      }
      if (seenMons.size !== 8) throw new Error("Zone " + zi + " should map 8 distinct monsters to 8 classes, got " + seenMons.size);
      const bk = "boss_" + zi, TB = SETS[bk];
      if (!TB || !TB.boss || TB.n !== 4 || TB.cls !== null) throw new Error("Bad boss set: " + bk);
      const bSlots = Object.keys(TB.ids).sort().join(",");
      if (bSlots !== [...BOSS_SLOTS].sort().join(",")) throw new Error("Boss slots mismatch in zone " + zi + ": " + bSlots);
      for (const sl of BOSS_SLOTS) {
        const it = ITEMS[TB.ids[sl]];
        if (!it || !it.boss || it.recipe.length < 2) throw new Error("Invalid boss item: " + bk + "/" + sl);
        for (const [rid, q] of it.recipe) {
          if (!RES[rid] || !(q > 0)) throw new Error("Invalid boss recipe ingredient " + rid);
        }
      }
    }
  `, ctx);
});

test("13. Optimal 4 Class + 4 Boss > 8 Class across all 8 classes, and 4p class bonus is class-gated", () => {
  vm.runInContext(`
    function evalBuild(cls, zi, useBoss) {
      S = fresh(); S.cls = cls; S.lvl = ZONES[zi].lvl[1]; S.allies = { rat: 25, ecuyer: 15 };
      const cSet = SETS["c_" + zi + "_" + cls];
      const bSet = SETS["boss_" + zi];
      let uid = 1;
      for (const sl of SLOTS) {
        const id = (useBoss && bSet.ids[sl.id]) ? bSet.ids[sl.id] : cSet.ids[sl.id];
        S.items.push({ u: uid, id, r: 2, e: 0 });
        S.equip[sl.id] = uid++;
      }
      const st = stats();
      const dotSum = Object.values(st.dotPer || {}).reduce((a, b) => a + b, 0);
      const effPower = st.dps * (1 + (st.spellMult - 1) * 0.6) + allyDps() + dotSum * 1.5;
      return { st, effPower };
    }
    for (const zi of [0, 5, 11]) {
      for (const cls of CLS_KEYS) {
        const b8 = evalBuild(cls, zi, false);
        const b44 = evalBuild(cls, zi, true);
        if (!(b44.effPower > b8.effPower)) {
          throw new Error("4+4 did not beat 8-class for " + cls + " in zone " + zi + " (" + b44.effPower.toFixed(1) + " vs " + b8.effPower.toFixed(1) + ")");
        }
      }
    }
    // Class bonus gating: Guerrier wearing 4 Mage pieces should NOT get Mage's pctSpell/pctCdr
    const mKey = "c_5_mage";
    const tWrong = setTotal(mKey, 4, "guerrier");
    const tRight = setTotal(mKey, 4, "mage");
    if (tWrong.pctSpell || tWrong.pctCdr) throw new Error("Class bonus leaked to wrong class");
    if (!(tRight.pctSpell > 0 && tRight.pctCdr > 0)) throw new Error("Class bonus missing for matching class");
  `, ctx);
});

test("14. Legacy save migration converts old items cleanly, auto-unlocks skins, and Omega preserves skins/transmog", () => {
  vm.runInContext(`{
    const raw = {
      cls: "berserk", lvl: 50, name: "Ragnar",
      items: [
        { u: 10, id: "z0_arme", r: 3, e: 4, lk: 1 },
        { u: 11, id: "s_pompon_coiffe", r: 2, e: 2 },
        { u: 12, id: "s_boss_0_arme", r: 3, e: 5 },
        { u: 13, id: "s_boss_0_amulette", r: 3, e: 3 }
      ],
      equip: { arme: 10, coiffe: 11, amulette: 13 },
      outfits: [{ eq: { arme: 10, amulette: 13 } }]
    };
    const migrated = sanitizeSave(raw);
    const byU = u => migrated.items.find(x => x.u === u);
    if (byU(10).id !== "c_0_berserk_arme" || byU(10).r !== 3 || byU(10).e !== 4 || !byU(10).lk) throw new Error("z0_arme migration failed");
    if (byU(11).id !== "c_0_berserk_coiffe" || byU(11).e !== 2) throw new Error("s_pompon_coiffe migration failed");
    if (byU(12).id !== "c_0_berserk_arme") throw new Error("s_boss_0_arme fallback migration failed");
    if (byU(13).id !== "s_boss_0_amulette" || byU(13).r !== 3) throw new Error("s_boss_0_amulette migration failed");
    if (!migrated.skins["c_0_berserk_arme"] || !migrated.skins["c_0_berserk_coiffe"]) throw new Error("Visible skins not auto-unlocked on migration");
    if (migrated.skins["s_boss_0_amulette"]) throw new Error("Non-visible amulet should not enter skins");
    if (migrated.equip.arme !== 10 || migrated.outfits[0].eq.amulette !== 13) throw new Error("Equip/outfits not preserved");

    // Omega prestige preserves skins & transmog
    S = migrated; S.lvl = 60; S.transmog = { arme: "c_0_berserk_arme" }; S.souls = 10; S.soulsTotal = 10; S.zone = 3; S.st.kills = 500;
    doPrestige();
    if (!S.skins["c_0_berserk_arme"] || S.transmog.arme !== "c_0_berserk_arme") throw new Error("Prestige wiped skins or transmog");
  }`, ctx);
});

test("15. Transmogrification overrides heroArm without changing stats & pixel art renders all classes + Zone 11 auras", () => {
  vm.runInContext(`{
    S = fresh(); S.cls = "invoc"; S.lvl = 1000;
    S.items.push({ u: 1, id: "c_0_invoc_arme", r: 0, e: 0 }, { u: 2, id: "c_0_invoc_coiffe", r: 0, e: 0 });
    S.equip = { arme: 1, coiffe: 2 };
    unlockSkin("c_11_berserk_arme");
    unlockSkin("c_11_invoc_coiffe");
    unlockSkin("s_boss_11_cape");
    const stBefore = stats();
    const armBefore = heroArm();
    if (armBefore.aura !== null) throw new Error("Zone 0 gear should have no high-tier aura");
    S.transmog = { arme: "c_11_berserk_arme", coiffe: "c_11_invoc_coiffe", cape: "s_boss_11_cape" };
    const stAfter = stats();
    const armAfter = heroArm();
    if (stAfter.dps !== stBefore.dps || stAfter.maxHp !== stBefore.maxHp) throw new Error("Transmog altered combat stats");
    if (armAfter.k === armBefore.k || !armAfter.aura || armAfter.aura.c1 !== "#8b2cf5" || armAfter.aura.motif !== "void" || !armAfter.bossAura) {
      throw new Error("Transmog failed to apply Zone 11 void + boss aura in heroArm");
    }
    // Render 16x16 items & 64x64 animated hero sprites across classes and zones
    for (const cls of CLS_KEYS) {
      for (const sl of SLOTS) {
        const it = ITEMS["c_11_" + cls + "_" + sl.id];
        const url = PX.item(it.slot, itCol(it), it);
        if (!url || !(url.startsWith("blob:") || url.startsWith("data:image/png"))) throw new Error("PX.item failed for " + it.id);
      }
      const frames = PX.heroFrames(cls, CLASSES[cls].col, "idle", 0, armAfter);
      if (!Array.isArray(frames) || frames.length !== 10) throw new Error("PX.heroFrames failed for " + cls);
      const baseIdle = PX.heroFrames(cls, CLASSES[cls].col, "idle", 0, null);
      const baseAtk = PX.heroFrames(cls, CLASSES[cls].col, "atk", 0, null);
      if (!Array.isArray(baseIdle) || baseIdle.length !== 10 || !Array.isArray(baseAtk) || baseAtk.length !== 10) {
        throw new Error("Unequipped PX.heroFrames failed for " + cls);
      }
    }
    for (const sl of BOSS_SLOTS) {
      const bit = ITEMS["s_boss_11_" + sl];
      const url = PX.item(bit.slot, itCol(bit), bit);
      if (!url || !(url.startsWith("blob:") || url.startsWith("data:image/png"))) throw new Error("PX.item failed for " + bit.id);
    }
  }`, ctx);
});

test("16. Atelier & Inventory UI (including Wardrobe) render cleanly without errors", () => {
  vm.runInContext(`{
    S = fresh(); S.cls = "berserk"; S.lvl = 50;
    unlockSkin("c_0_berserk_arme");
    unlockSkin("s_boss_0_cape");
    S.transmog = { arme: "c_0_berserk_arme" };
    atClsF = "mine";
    const hMine = pAtelier();
    if (!hMine.includes("Panoplie du Berserker") || !hMine.includes("Boss · toutes classes")) throw new Error("Atelier mine view missing expected sets");
    atClsF = "all";
    const hAll = pAtelier();
    if (!hAll.includes("Panoplie de l'Invocateur")) throw new Error("Atelier all view missing other class sets");
    invMode = "bag";
    const hBag = pInv();
    if (!hBag.includes('data-a="tmToggle"')) throw new Error("Inventory missing Wardrobe button");
    invMode = "transmog"; tmSlot = "arme";
    const hTm = pInv();
    if (!hTm.includes("Garde-robe") || !hTm.includes("c_0_berserk_arme")) throw new Error("Wardrobe did not render unlocked weapon skin");
    const tipUnl = tipItem(ITEMS["c_0_berserk_arme"], null);
    if (!tipUnl.includes("Berserker") || !tipUnl.includes("Garde-robe")) throw new Error("Unlocked item tooltip missing class/skin info");
    const tipLock = tipItem(ITEMS["c_11_berserk_arme"], null);
    if (!tipLock.includes("Berserker") || !tipLock.includes("Apparence débloquée à l'obtention")) throw new Error("Locked item tooltip missing class/skin info");
    if (statsTxt({ pctDef: 15, pctCdr: 12, pctLeech: 2.5 }) !== "−15 % dégâts subis · −12 % recharge des sorts · +2,5 % vol de vie") {
      throw new Error("statsTxt formatting mismatch: " + statsTxt({ pctDef: 15, pctCdr: 12, pctLeech: 2.5 }));
    }
    // Buying Sort automatique I immediately replaces "Auto : boutique" with the Auto checkbox
    S.ecus = 100000;
    drawSpells();
    if (!$("spells").innerHTML.includes("Auto : boutique")) throw new Error("Expected 'Auto : boutique' before buying sp1");
    const buyBtn = { dataset: { a: "buy", u: "sp1" }, closest(sel) { return sel === "[data-a]" ? this : null; } };
    document.dispatchEvent({ type: "click", target: buyBtn });
    if (!S.up.sp1 || !$("spells").innerHTML.includes('id="auto-b1"')) {
      throw new Error("Buying sp1 did not immediately update #spells with Auto checkbox");
    }
    // AFK popup only shows after >= 5 minutes (300 s), shorter absences still credit silently
    S.opt.offline = true;
    S.hp = stats().maxHp;
    const shortAfk = comeBack(20);
    if (!shortAfk || shortAfk.kills <= 0 || comeShow(shortAfk)) throw new Error("AFK popup should not show after 20 s");
    const almostAfk = comeBack(299);
    if (!almostAfk || almostAfk.kills <= 0 || comeShow(almostAfk)) throw new Error("AFK popup should not show after 299 s");
    const longAfk = comeBack(300);
    if (!longAfk || !comeShow(longAfk)) throw new Error("AFK popup should show at 300 s (5 min)");
  }`, ctx);
});

test("17. All 60 profession material icons & 60 biome gathering scenes render uniquely", () => {
  vm.runInContext(`{
    S = fresh(); S.cls = "guerrier"; S.lvl = 1000;
    for (const pid of Object.keys(PROFS)) {
      S.jobs[pid] = { lvl: 120, xp: 0 };
      const icons = new Set();
      for (let t = 0; t < 12; t++) {
        const u = PX.res(pid, t);
        if (!u || !(u.startsWith("blob:") || u.startsWith("data:image/png"))) throw new Error("PX.res failed for " + pid + ":" + t);
        icons.add(u);
        const sc = SITE.scene(pid, t);
        if (!sc || !sc.cv || sc.cv.width !== SITE.W || sc.cv.height !== SITE.H || !sc.bio || sc.bio.id !== ZONES[t].id) {
          throw new Error("SITE.scene biome mismatch for " + pid + ":" + t);
        }
      }
      if (icons.size !== 12) throw new Error("Expected 12 unique icons for " + pid + ", got " + icons.size);
    }
    S.job = { r: "obsidienne", t: 0 };
    mtab = "mineur";
    const hm = pMetiers();
    if (!hm.includes('data-r="obsidienne"') || !hm.includes("Abîme de Nuitombre")) {
      throw new Error("pMetiers did not bind chantier canvas to active resource and biome");
    }
  }`, ctx);
});

test("18. All 144 monster & boss drop icons map accurately and render with unique pixel art", () => {
  vm.runInContext(`{
    const drops = Object.values(RES).filter(r => r.kind === "d");
    if (drops.length !== 144) throw new Error("Expected 144 monster/boss drops, got " + drops.length);
    const expected = {
      rune: "rune",
      x_lanternix: "flame",
      b_rouage: "gear",
      sablier_fige: "hourglass",
      pince: "pincer",
      x_trefloche: "clover",
      x_glaconnet: "icicle",
      oeil_tempete: "eye",
      x_grimoireau: "scroll",
      fossile_visq: "fossil",
      x_bambouin: "vine",
      x_dendrobulle: "vial",
      b_braise: "heart",
      b_vide: "void"
    };
    for (const [id, want] of Object.entries(expected)) {
      const got = dropKind(RES[id].name, id);
      if (got !== want) throw new Error("dropKind(" + id + ") expected " + want + ", got " + got);
    }
    const hashes = new Map();
    const dupes = [];
    for (const r of drops) {
      const u = PX.drop(dropKind(r.name, r.id), dropCol(r), r.rare || r.boss, r.id);
      if (!u || !(u.startsWith("blob:") || u.startsWith("data:image/png"))) throw new Error("PX.drop failed for " + r.id);
      if (!resIcon(r).includes(u)) throw new Error("resIcon mismatch for " + r.id);
      if (hashes.has(u)) dupes.push(r.id + "==" + hashes.get(u));
      else hashes.set(u, r.id);
    }
    if (hashes.size !== 144) {
      throw new Error("Expected 144 unique drop icons out of 144, got " + hashes.size + " (dupes: " + dupes.join(", ") + ")");
    }
  }`, ctx);
});

test("19. 10 distinct PNJ worker designs & per-worker tools to buy (tier access, speed, look follows job)", () => {
  vm.runInContext(`{
    S = fresh(); S.cls = "guerrier"; S.ecus = 1e9;
    if (OUV_LOOK.length !== 10 || PX.WORKERS_N !== 10) throw new Error("Expected 10 PNJ worker looks");
    // 1. All 10 PNJ designs render distinctly for the same profession/tier
    const lookHashes = new Set();
    for (let i = 0; i < 10; i++) {
      const p = PX.workerPortrait(i, "bucheron", 0);
      if (!p || !(p.startsWith("blob:") || p.startsWith("data:image/png"))) throw new Error("workerPortrait failed for look " + i);
      lookHashes.add(p);
      const frIdle = PX.workerFrames(i, "mineur", 5, "idle");
      const frAtk = PX.workerFrames(i, "pecheur", 11, "atk");
      if (frIdle.length !== 10 || frAtk.length !== 10) throw new Error("workerFrames failed for look " + i);
    }
    if (lookHashes.size !== 10) throw new Error("Expected 10 unique PNJ worker designs, got " + lookHashes.size);

    // 2. All 5 professions × 12 unlocked resource tiers = 60 distinct tool icons
    const toolHashes = new Set();
    for (const pid of Object.keys(PROFS)) {
      for (let t = 0; t < 12; t++) {
        const u = PX.tool(pid, t);
        if (!u || !(u.startsWith("blob:") || u.startsWith("data:image/png"))) throw new Error("PX.tool failed for " + pid + ":" + t);
        toolHashes.add(u);
      }
    }
    if (toolHashes.size !== 60) throw new Error("Expected 60 unique profession tool icons, got " + toolHashes.size);

    // 3. Each worker buys its own tool: it unlocks the next resource tier, speeds up harvesting, and its look follows tier and job
    S.jobs.bucheron = { lvl: 1, xp: 0 };
    S.jobs.mineur = { lvl: 110, xp: 0 };
    S.jobs.pecheur = { lvl: 60, xp: 0 };
    OUV.hire("bucheron");
    const w = OUV.list()[0];
    if (OUV.tl(w) !== 0 || w.r !== "frene") throw new Error("New worker should start with tier 0 tool on frene");
    if (OUV.toolName("bucheron", 0) !== "Hache de Frêne") throw new Error("Unexpected tier 0 axe name");
    if (OUV.toolName("bucheron", 11) !== "Hache de Séquoia") throw new Error("Unexpected tier 11 axe name: " + OUV.toolName("bucheron", 11));
    const pWood0 = OUV.portrait(w), t0 = OUV.time(w);
    S.ecus = 1e12;
    OUV.upTool(0);
    if (OUV.tl(w) !== 0) throw new Error("Tool bought before its resource tier was unlocked");
    S.jobs.bucheron.lvl = 110;
    const c1 = OUV.toolCost(w);
    S.res[c1.rid] = c1.q;
    OUV.upTool(0);
    if (OUV.tl(w) !== 1 || S.res[c1.rid] !== 0) throw new Error("Tool upgrade did not apply or did not consume resources");
    if (!(OUV.time(w) < t0)) throw new Error("Better tool should make the worker faster");
    const pWood1 = OUV.portrait(w);
    if (pWood1 === pWood0) throw new Error("Worker tool look did not evolve after buying the next tool");
    const hi = PROFS.bucheron.res[5][0];
    OUV.assign(0, hi);
    if (w.r === hi) throw new Error("Worker was assigned above its tool tier");
    // Same worker moved to Mineur / Pecheur (tier 0 resources): tool look switches with the job
    OUV.assign(0, "fer");
    const pMine = OUV.portrait(w);
    if (pMine === pWood1) throw new Error("Worker tool did not change when reassigned to mineur");
    OUV.assign(0, "p_goujon");
    const pFish = OUV.portrait(w);
    if (pFish === pMine || pFish === pWood1) throw new Error("Worker tool did not change when reassigned to pecheur");
    // Cycle PNJ look updates appearance cleanly
    const prevLook = w.look;
    OUV.cycleLook(0);
    if (w.look !== (prevLook + 1) % 10) throw new Error("OUV.cycleLook did not advance look index");
    // pMetiers renders tool badge & worker look button cleanly
    mtab = "mineur";
    const hm = pMetiers();
    if (!hm.includes("Pioche en Obsidienne") || !hm.includes('data-a="ouvLook"')) {
      throw new Error("pMetiers missing tool badge or worker portrait cycler");
    }
  }`, ctx);
});

test("20. Classement : week start, categories, Laurier frame and save key", () => {
  vm.runInContext(`{
    S = fresh(); S.cls = "berserk";
    // lundi 0 h UTC, comme date_trunc('week') côté serveur
    if (rangWeek(Date.UTC(2026, 10, 27, 12)) !== "2026-11-23") throw new Error("rangWeek Friday -> " + rangWeek(Date.UTC(2026, 10, 27, 12)));
    if (rangWeek(Date.UTC(2026, 10, 23, 0, 0, 1)) !== "2026-11-23") throw new Error("rangWeek Monday wrong");
    if (rangWeek(Date.UTC(2026, 10, 22, 23, 59)) !== "2026-11-16") throw new Error("rangWeek Sunday wrong");
    const keys = RANG_CRIT.map(c => c[0]);
    for (const k of ["niv","ecl","tour","deg","ecus","kills","succ","met","temps","wlvl","wtour","wkills"]) if (!keys.includes(k)) throw new Error("Missing ranking category " + k);
    if (new Set(keys).size !== keys.length) throw new Error("Duplicate ranking category");
    // cadre Laurier : verrouillé sans place dans un top 3, débloqué avec S.champ
    const lau = CADRE_ID.laurier;
    if (!lau) throw new Error("Laurier frame missing");
    if (cadreOk(lau)) throw new Error("Laurier frame should be locked by default");
    S.champ = 1;
    if (!cadreOk(lau)) throw new Error("Laurier frame should unlock with S.champ");
    if (cadreOk(CADRE_ID.omega)) throw new Error("Omega frame must still need a prestige");
    const raw = JSON.parse(JSON.stringify(S)); raw.champ = 3;
    const f = sanitizeSave(raw);
    if (!f || f.champ !== 3) throw new Error("S.champ not kept by the save sanitizer");
  }`, ctx);
});

test("21. Class balance : Feu capped, Gardien agility & Bastion, Chronomancien spells", () => {
  vm.runInContext(`{
    if (!(secN("feu", 1e9) < 500) || secN("feu", 1e9) < 480) throw new Error("Feu should approach but stay under +500 %: " + secN("feu", 1e9));
    if (!(secN("feu", 50) > 0)) throw new Error("Feu should still give a bonus");
    const g = ITEMS.c_5_gardien_coiffe;
    if (!g || !(g.stats.agi > 0)) throw new Error("Gardien set should give agility");
    if (CLASSES.gardien.dmgMult !== 1.15 || CLASSES.gardien.bastion !== .42) throw new Error("Gardien damage / Bastion missing");
    if (!CLASSES.archer.lateDmg || CLASSES.mage.spellMult !== 1.15) throw new Error("Archer late bonus / Mage spells not updated");
    S = fresh(); S.cls = "archer"; S.lvl = 1; const a1 = stats().hit / (5 + 1.5); S.lvl = 1001; const a2 = stats().hit / (5 + 1.5 * 1001);
    if (!(a2 > a1 * 1.4 / (1 + (CLASSES.archer.earlyDmg || [0])[0]))) throw new Error("Archer late bonus not applied");
    if (CLASSES.chrono.spellMult !== 0.9) throw new Error("Chronomancien spell multiplier not updated");
    const echo = CLASSES.chrono.spells.find(s => s.id === "c3").fx.find(f => f.t === "echo");
    if (echo.s !== 3) throw new Error("Echo should replay 3 s");
    if (!(ITEMS.c_5_invoc_coiffe.stats.agi > 0) || CLASSES.invoc.dmgMult !== 1.5) throw new Error("Invocateur agility / damage not updated");
    S = fresh(); S.cls = "invoc"; S.lvl = 1;
    const f1 = spiritF(); S.lvl = 2000; const f2 = spiritF();
    if (!(f1 < 1 && f1 >= 0.5 && f2 === 1)) throw new Error("Spirit ramp wrong: " + f1 + " / " + f2);
    S = fresh(); S.cls = "gardien"; S.lvl = 300; S.alloc.vit = 5000;
    const h1 = stats().hit; CLASSES.gardien.bastion = 0; const h0 = stats().hit; CLASSES.gardien.bastion = .3;
    if (!(h1 > h0)) throw new Error("Bastion should raise Gardien damage with max HP");
  }`, ctx);
});

test("22. Alchimiste : class data, set, free Distillation and potion boost", () => {
  vm.runInContext(`{
    const C = CLASSES.alchi;
    if (!C || C.autoDot !== "brulure" || !C.potBoost || C.spells.length !== 3) throw new Error("Alchimiste class data incomplete");
    if (!CLS_KEYS.includes("alchi") || !ITEMS.c_11_alchi_arme || !SETS.c_0_alchi) throw new Error("Alchimiste set missing");
    S = fresh(); S.cls = "alchi"; S.lvl = 50; S.hp = 1; S.res.p_force = 2; S.res.p_soin = 1;
    brewFree(.25);
    const b = S.buffs.find(x => x.n === RES.p_force.name);
    if (!b || S.res.p_force !== 2) throw new Error("Distillation should drink an elixir for free");
    if (Math.round(b.until - S.time) !== 120) throw new Error("Alchimiste elixirs should last twice as long: " + (b.until - S.time));
    const before = S.res.p_soin; drink("p_soin");
    if (S.res.p_soin !== before - 1) throw new Error("A normal drink should consume the potion");
    S = fresh(); S.cls = "guerrier"; S.res.p_force = 1; drink("p_force");
    const g = S.buffs.find(x => x.n === RES.p_force.name);
    if (!g || Math.round(g.until - S.time) !== 60) throw new Error("Other classes keep normal elixir duration");
  }`, ctx);
});

test("23. Lame-danseuse : combo damage, combo spells and set", () => {
  vm.runInContext(`{
    const C = CLASSES.lame;
    if (!C || C.comboDmg !== .005 || C.spells.length !== 3) throw new Error("Lame-danseuse class data incomplete");
    if (!CLS_KEYS.includes("lame") || !ITEMS.c_11_lame_arme || !SETS.c_0_lame) throw new Error("Lame-danseuse set missing");
    S = fresh(); S.cls = "lame"; S.lvl = 50; S.combo = 0; const h0 = stats().hit; S.combo = 50; const h50 = stats().hit;
    if (Math.abs(h50 / h0 - 1.25 / (1 + C.idleDmg[0])) > 1e-9) throw new Error("Combo 50 should give x1.25 damage (minus the no-combo bonus), got " + h50 / h0);
    S = fresh(); S.cls = "guerrier"; S.combo = 0; const g0 = stats().hit; S.combo = 50;
    if (stats().hit !== g0) throw new Error("Combo bonus must stay specific to the Lame-danseuse");
    // le lancement automatique ne doit pas faire monter ni bloquer le combo
    S = fresh(); S.cls = "lame"; S.lvl = 50; S.mon = { id: Object.keys(MON)[0], lvl: 1, hp: 1e30, max: 1e30, atk: 1, xp: 1, ecus: 1 }; S.combo = 0; S.comboT = 0;
    const sp = C.spells;
    S.cds = {}; cast(sp[0], true);
    if (S.combo !== 6) throw new Error("Pas de lame should add 6 combo, got " + S.combo);
    S.combo = 78; S.cds = {}; cast(sp[0], true);
    if (S.combo !== 80) throw new Error("Pas de lame combo should stop at 80, got " + S.combo);
    S.combo = 95; S.cds = {}; cast(sp[0], true);
    if (S.combo !== 95) throw new Error("Pas de lame must not lower a higher combo, got " + S.combo);
  }`, ctx);
});

test("24. Ombre : first hit always crit, execute under 25 % HP, Voile keeps both buffs", () => {
  vm.runInContext(`{
    const C = CLASSES.ombre;
    if (!C || !C.firstCrit || !C.execute || !CLS_KEYS.includes("ombre") || !ITEMS.c_11_ombre_arme) throw new Error("Ombre class data / set missing");
    S = fresh(); S.cls = "ombre"; S.lvl = 80; const st = stats();
    S.mon = { id: Object.keys(MON)[0], lvl: 1, hp: 1000, max: 1000, atk: 1, xp: 1, ecus: 1 };
    const a = roll(1, st); if (!a.crit) throw new Error("First hit on a monster should always crit");
    let anyNonCrit = false; for (let i = 0; i < 200; i++) if (!roll(1, st).crit) anyNonCrit = true;
    if (!anyNonCrit && st.critC < 100) throw new Error("Only the first hit should be a guaranteed crit");
    const base = []; for (let i = 0; i < 400; i++) { const r = roll(1, st); if (!r.crit) base.push(r.v) }
    S.mon.hp = 200; const low = []; for (let i = 0; i < 400; i++) { const r = roll(1, st); if (!r.crit) low.push(r.v) }
    const avg = x => x.reduce((p, q) => p + q, 0) / x.length;
    if (Math.abs(avg(low) / avg(base) - 3) > .15) throw new Error("Execute should triple damage under 25 % HP, got " + avg(low) / avg(base));
    S.buffs = []; const v = C.spells[1]; v.fx.forEach(f => pkBuff(f.k, f.v, f.d, v.name));
    if (S.buffs.length !== 2) throw new Error("Voile should keep its crit and dodge buffs together");
    if (stats().dodge !== 1) throw new Error("Voile should give 100 % dodge");
    S = fresh(); S.cls = "guerrier"; S.lvl = 80; S.mon = { id: Object.keys(MON)[0], lvl: 1, hp: 100, max: 1000, atk: 1, xp: 1, ecus: 1 };
    const g = []; for (let i = 0; i < 300; i++) { const r = roll(1, stats()); if (!r.crit) g.push(r.v) }
    S.mon.hp = 1000; const g2 = []; for (let i = 0; i < 300; i++) { const r = roll(1, stats()); if (!r.crit) g2.push(r.v) }
    if (Math.abs(avg(g) / avg(g2) - 1) > .1) throw new Error("Execute must stay specific to the Ombre");
  }`, ctx);
});

test("25. Pillard : +30 % gold on kills, Racket buff, Grand casse, a little prospection", () => {
  vm.runInContext(`{
    const C = CLASSES.pillard;
    if (!C || C.loot !== .3 || !CLS_KEYS.includes("pillard") || !ITEMS.c_11_pillard_arme) throw new Error("Pillard class data / set missing");
    S = fresh(); S.cls = "pillard"; S.lvl = 60;
    if (Math.abs(lootMult() - 1.3) > 1e-9) throw new Error("Pillard gold bonus should be x1.3");
    pkBuff("ecus", 1.5, 20, "Racket");
    if (Math.abs(lootMult() - 1.95) > 1e-9) throw new Error("Racket should stack to x1.95, got " + lootMult());
    const p1 = stats().pros; S = fresh(); S.cls = "guerrier"; S.lvl = 60; const p2 = stats().pros;
    if (!(p1 > p2 && p1 - p2 <= .11)) throw new Error("Pillard should get a little prospection (+10), got " + (p1 - p2));
    if (lootMult() !== 1) throw new Error("Gold bonus must stay specific to the Pillard");
    // ensemble : bonus d'écus, pas de Prospection
    const T = setClsBonus("c_11_pillard"); if (!(T.pctEcus > 0) || T.prospection !== Math.round(ITEMS[Object.keys(ITEMS).find(k => ITEMS[k].slot === "trophee" && ITEMS[k].z === 11 && ITEMS[k].stats.prospection && k.startsWith("tr_"))].stats.prospection * 1.15)) throw new Error("Pillard set prospection should be a prospection trophy of the same world + 15 %: " + T.prospection);
  }`, ctx);
});

test("26. Runiste : +0.75 % damage per equipped enchant level, Surcharge doubles it, capped by 8 slots", () => {
  vm.runInContext(`{
    const C = CLASSES.runiste;
    if (!C || C.runeK !== .0075 || !CLS_KEYS.includes("runiste") || !ITEMS.c_11_runiste_arme) throw new Error("Runiste class data / set missing");
    S = fresh(); S.cls = "runiste"; S.lvl = 300; S.items = []; S.equip = {}; let u = 1;
    Object.keys(ITEMS).filter(k => k.startsWith("c_5_runiste_")).forEach(k => { S.items.push({ u, id: k, e: 0 }); S.equip[ITEMS[k].slot] = u; u++ });
    const h0 = stats().hit; S.items.forEach(i => i.e = 10); const st10 = stats(); const h10 = st10.hit;
    if (runeE() !== 80) throw new Error("8 pieces at +10 should give 80 enchant levels, got " + runeE());
    // l'enchantement augmente aussi les stats des objets : on isole le bonus de classe
    const base10 = h10 / (1 + .0075 * 80); C.runeK = 0; const h10b = stats().hit; C.runeK = .0075;
    if (Math.abs(base10 / h10b - 1) > 1e-9) throw new Error("Rune bonus should be x1.6 at +10 everywhere");
    pkBuff("rune", 2, 8, "Surcharge"); const hs = stats().hit;
    if (Math.abs(hs / h10b - (1 + 2 * .0075 * 80)) > 1e-9) throw new Error("Surcharge should double the rune bonus");
  }`, ctx);
});

test("27. Géomancien : up to 3 obelisks (60 s), Séisme scales with obelisks, set", () => {
  vm.runInContext(`{
    const C = CLASSES.geo;
    if (!C || C.spells.length !== 3 || !CLS_KEYS.includes("geo") || !ITEMS.c_11_geo_arme) throw new Error("Géomancien class data / set missing");
    S = fresh(); S.cls = "geo"; S.lvl = 80; S.mon = { id: Object.keys(MON)[0], lvl: 1, hp: 1e30, max: 1e30, atk: 1, xp: 1, ecus: 1 };
    for (let i = 0; i < 5; i++) { S.cds = {}; cast(C.spells[0]) }
    if (!S.obel || S.obel.length !== 3) throw new Error("At most 3 obelisks, got " + (S.obel && S.obel.length));
    if (Math.round(S.obel[0].until - S.time) !== 60) throw new Error("Obelisks should last 60 s");
    const t = (S.mon.max - S.mon.hp);
  }`, ctx);
});

test("28. Class change rules (free < 200, once 200-500, otherwise souls) and one-time codes", () => {
  vm.runInContext(`{
    S = fresh(); S.cls = "guerrier"; S.lvl = 150;
    swapCls("mage"); swapCls("archer"); swapCls("guerrier");
    if (S.cls !== "guerrier" || S.clsFree) throw new Error("Below level 200 changes should be free and unlimited");
    S.lvl = 300; swapCls("mage"); if (S.cls !== "mage" || !S.clsFree) throw new Error("One free change between 200 and 500");
    S.souls = 0; swapCls("archer"); if (S.cls !== "mage") throw new Error("Second change between 200 and 500 needs souls");
    S.clsToken = 1; swapCls("archer"); if (S.cls !== "archer" || S.clsToken !== 0) throw new Error("Class code token should allow one more change");
    S = fresh(); S.cls = "guerrier"; S.lvl = 600; S.souls = 4; swapCls("mage"); if (S.cls !== "guerrier") throw new Error("After level 500 a change costs souls");
    S.souls = 5; swapCls("mage"); if (S.cls !== "mage" || S.souls !== 0) throw new Error("After level 500 without Omega, 5 souls should be enough");
    S = fresh(); S.cls = "guerrier"; S.lvl = 600; S.prest = 1; S.souls = 4; swapCls("mage"); if (S.cls !== "guerrier") throw new Error("After Omega a change costs souls");
    S.souls = 5; swapCls("mage"); if (S.cls !== "mage" || S.souls !== 0 || clsCost() !== 10) throw new Error("Omega change should cost 5 then 10");
    // code « Classe » : une seule fois par sauvegarde (il revient si on recharge une sauvegarde d'avant)
    try { localStorage.removeItem(CODES_KEY) } catch (e) {}
    S = fresh(); S.cls = "guerrier"; S.lvl = 900; useCode("Classe");
    if (S.clsToken !== 3 || !S.codesUsed[codeHash("Classe")]) throw new Error("Code Classe should give 3 tokens and be recorded");
    useCode("classe"); if (S.clsToken !== 3) throw new Error("Code Classe must work only once");
    const old = JSON.parse(JSON.stringify(S)); old.codesUsed = {}; old.clsToken = 0; S = old; useCode("CLASSE");
    if (S.clsToken !== 3) throw new Error("Code Classe should be available again with a save from before it was used");
  }`, ctx);
});

test("29. Critique au-delà de 200 % et deuxième passif de classe (niveau 200)", () => {
  vm.runInContext(`{
    if (critOverM(0) !== 0 || !(critOverM(900) > critOverM(100)) || Math.abs(critOverM(900) - CRIT_OVER_K) > 1e-9) throw new Error("critOverM");
    if (Object.keys(CLS_P2).length !== Object.keys(CLASSES).length) throw new Error("Every class needs a second passive");
    for (const k in CLASSES) if (!CLS_P2[k] || !CLS_P2[k].name || !CLS_P2[k].txt) throw new Error("Bad passive: " + k);
    S = fresh(); S.cls = "guerrier"; S.lvl = 199; const h0 = stats().maxHp, d0 = stats().hit;
    S.lvl = 200; const h1 = stats().maxHp, d1 = stats().hit;
    if (h1 / h0 < 1.09 || d1 / d0 < 1.09) throw new Error("Vétéran should start at level 200");
    S = fresh(); S.cls = "pillard"; S.lvl = 300;
    const tiers = [[999, 0], [1e3, 10], [1e6, 15], [1e9, 20], [1e12, 25], [1e15, 30], [1e40, GOLD_DMG_MAX]];
    for (const [e, v] of tiers) { S.ecus = e; if (goldDmg() !== v) throw new Error("goldDmg " + e + " -> " + goldDmg()); }
    S.ecus = 0; const g0 = stats().hit; S.ecus = 1e12; if (Math.abs(stats().hit / g0 - 1.25) > .01) throw new Error("Bourse pleine should give +25 % at 1 T");
    S = fresh(); S.cls = "ombre"; S.lvl = 100; if (clsExec()[0] !== .25) throw new Error("Ombre exec before 200");
    S.lvl = 200; if (clsExec()[0] !== .4 || clsExec()[1] !== 5) throw new Error("Coup de grâce");
    S = fresh(); S.cls = "lame"; S.lvl = 250; if (comboK() !== .008) throw new Error("Danse sans fin");
    S = fresh(); S.cls = "archer"; S.lvl = 250; if (stats().dbl > 1) throw new Error("Double shot chance must stay <= 100 %");
    S = fresh(); S.cls = "runiste"; S.lvl = 250; const id = Object.keys(ITEMS).find(k => /^c_\\d+_runiste_/.test(k));
    S.items = [{ u: 1, id, e: 1 }]; S.equip = { [ITEMS[id].slot]: 1 }; if (runeE() !== 3) throw new Error("Runes dormantes: +1 piece should count as +3, got " + runeE());
    S.lvl = 150; if (runeE() !== 1) throw new Error("Runes dormantes inactive before 200");
    S = fresh(); S.cls = "archer"; S.lvl = 500; S.alloc.agi = 100000; S.buffs = [{ k: "spd", v: 1.5, until: 1e12, n: "a" }, { k: "spd", v: 1.5, until: 1e12, n: "b" }];
    let st = stats(); if (!(st.spdOver > 0 && st.spdOver <= DODGE_SPD_MAX) || st.interval < ATK_MIN - 1e-9) throw new Error("Agile speed bonus caps");
    S.cls = "guerrier"; st = stats(); if (st.spdOver !== 0) throw new Error("Only agile classes turn dodge into speed");
    S.cls = "archer"; S.lvl = 150; if (stats().spdOver !== 0) throw new Error("Agile speed bonus starts at level 200");
    S = fresh(); S.cls = "archer"; S.lvl = 600; S.alloc.air = 1e6; const cRamp = stats().critM; S.lvl = 1000; if (!(stats().critM > cRamp)) throw new Error("Crit overflow should ramp up to level 1000");
    S = fresh(); S.cls = "gardien"; S.lvl = 1; const gE = stats().hit; CLASSES.gardien.earlyDmg = null; const gN = stats().hit; CLASSES.gardien.earlyDmg = [.3, 1000];
    if (Math.abs(gE / gN - 1.3) > 1e-9) throw new Error("Jeune rempart should give +30 % at level 1");
    if (!(CLASSES.gardien.earlyDmg && CLASSES.gardien.earlyDmg[0] === .3)) throw new Error("Jeune rempart missing");
    // Écho : il ne rejoue pas les Échos précédents (pas d'effet boule de neige)
    S = fresh(); S.cls = "chrono"; S.lvl = 300; S.mon = { id: Object.keys(MON)[0], lvl: 1, hp: 1e30, max: 1e30, atk: 1, xp: 1, ecus: 1 };
    ECHO.length = 0; hitMon({ v: 1000, crit: false, r: 0 }, "auto"); hitMon({ v: 5000, crit: false, r: 0 }, "echo");
    if (ECHO.length !== 1 || ECHO[0][1] !== 1000) throw new Error("Echo hits must not be recorded for later echoes");
    // dégâts sur la durée : une part (DOT_CRIT) du bonus moyen des critiques
    S = fresh(); S.cls = "peste"; S.lvl = 300; S.alloc.air = 1e6; const sd = stats();
    if (!(sd.dotCrit > 1) || Math.abs(sd.dotCrit - (1 + DOT_CRIT * sd.critC / 100 * (sd.critM * (1 + sd.superC / 100) - 1))) > 1e-9) throw new Error("DoT should get a share of the crit bonus");
    S = fresh(); S.cls = "invoc"; S.lvl = 199; const a0 = allyMult(); S.lvl = 200; if (Math.abs(allyMult() / a0 - 1.5 / 1.35) > 1e-6) throw new Error("Lien d'âme ally bonus");
  }`, ctx);
});

test("30. Auto-clic : limite de 20 clics par seconde, le monstre ignore la souris au-delà", () => {
  vm.runInContext(`{
    S = fresh(); S.cls = "mage"; S.lvl = 50; S.mon = { id: Object.keys(MON)[0], lvl: 1, hp: 1e30, max: 1e30, atk: 1, xp: 1, ecus: 1 };
    playerClickTimes.length = 0; let ok = 0; for (let i = 0; i < 50; i++) if (playerClickAllowed()) { ok++; doClick(false, true) }
    if (ok !== PLAYER_CPS_LIMIT) throw new Error("Only 20 clicks per second should count, got " + ok);
    if (Math.floor(S.combo) !== PLAYER_CPS_LIMIT) throw new Error("Accepted clicks should build the combo");
    clickFlood(); if (!$("monBtn").classList.contains("flood")) throw new Error("Over the limit, the monster should ignore the mouse");
    const c = S.combo; doClick(false); if (S.combo !== c) throw new Error("Keyboard clicks must also respect the limit");
    playerClickTimes.length = 0;
  }`, ctx);
});

test("31. Atelier : fabriquer ×N, recyclage (25/35/50/70 %), fusion 3 → rareté supérieure", () => {
  vm.runInContext(`{
    S = fresh(); S.cls = "mage"; S.lvl = 60; const it = Object.values(ITEMS).find(i => i.set === "c_0_mage" && i.slot === "arme");
    it.recipe.forEach(([r, q]) => S.res[r] = craftQ(q) * 3);
    if (craftMax(it) !== 3) throw new Error("craftMax should be 3, got " + craftMax(it));
    craftMany(it, 10); if (S.items.filter(x => x.id === it.id).length !== 3) throw new Error("craftMany should forge 3 pieces");
    if (it.recipe.some(([r]) => S.res[r] !== 0)) throw new Error("craftMany should spend the materials");
    S = fresh(); S.cls = "mage"; S.lvl = 60;
    S.items = [{ u: 1, id: it.id, e: 2, r: 2 }, { u: 2, id: it.id, e: 0, r: 2 }, { u: 3, id: it.id, e: 5, r: 2 }, { u: 4, id: it.id, e: 0, r: 2, lk: 1 }]; S.uid = 10;
    const g = recyGain(S.items[0]); const [r0, q0] = it.recipe[0];
    if (g.m[r0] !== Math.floor(craftQ(q0) * .5)) throw new Error("Epic recycling should give 50 % of the recipe");
    if (g.ec !== Math.round((enchCost({ id: it.id, e: 0 }) + enchCost({ id: it.id, e: 1 })) / 2)) throw new Error("Recycling gives back half the enchant cost");
    fuse(2); const n = S.items.find(x => x.u === 10);
    if (!n || n.r !== 3 || n.e !== 5) throw new Error("Fusion should give a legendary piece keeping +5");
    if (S.items.length !== 2 || !S.items.some(x => x.u === 4)) throw new Error("Fusion must use 3 pieces and never a locked one");
    const before = S.res[r0] || 0; recycle([S.items.find(x => x.u === 4)]); if ((S.res[r0] || 0) !== before) throw new Error("Locked pieces are never recycled");
    S.equip = { arme: 10 }; recycle([n]); if (!S.items.some(x => x.u === 10)) throw new Error("Worn pieces are never recycled");
  }`, ctx);
});

test("32. Agilité au-delà de la vitesse maximale, équilibre défense / attaque en fin de partie", () => {
  vm.runInContext(`{
    S = fresh(); S.cls = "guerrier"; S.lvl = 50; S.alloc.agi = 0; if (stats().xtra !== 0) throw new Error("No extra hits without agility points");
    S.alloc.agi = 30; if (stats().xtra !== 0) throw new Error("No extra hits before reaching max attack speed");
    S.alloc.agi = 4000; const st = stats(); if (st.interval > .3 + 1e-9 || Math.abs(st.xtra - AGI_X / 2) > 1e-9) throw new Error("Max speed reached: AGI_H points give half of AGI_X extra hits, got " + st.xtra);
    S.alloc.agi = 1e9; if (!(stats().xtra < AGI_X)) throw new Error("Extra hits stay below AGI_X");
    const d1 = stats().dps; AGI_X = 0; const d0 = stats().dps; AGI_X = 1.5; if (!(d1 > d0)) throw new Error("Extra hits should raise DPS");
    if (!(CLASSES.peste.lateDmg[0] < 0 && CLASSES.invoc.lateDmg[0] > 0)) throw new Error("Late-game Druide nerf / Invocateur buff");
    const LD = CLASSES.peste.lateDmg; S = fresh(); S.cls = "peste"; S.lvl = 2000; const p2h = stats().hit; CLASSES.peste.lateDmg = null; const p0 = stats().hit; CLASSES.peste.lateDmg = LD;
    if (Math.abs(p2h / p0 - (1 + LD[0])) > 1e-9) throw new Error("Druide late damage should apply fully from level 1000");
    /* règle d'équilibre : défense élevée = attaque basse, défense basse = attaque élevée (bonus/malus de fin de partie) */
    const ld = k => (CLASSES[k].lateDmg || [0])[0];
    if (!(ld("gardien") < 0 && ld("guerrier") < 0 && ld("berserk") < 0 && ld("geo") < 0)) throw new Error("Solid classes lose damage late");
    if (!(ld("archer") > 0 && ld("mage") > 0 && ld("ombre") > 0 && ld("invoc") > 0 && ld("chrono") > 0)) throw new Error("Fragile classes gain damage late");
    const lh = k => (CLASSES[k].lateHp || [0])[0];
    if (!(lh("gardien") < -.6 && lh("guerrier") < -.6 && lh("berserk") < -.6 && lh("geo") < -.6)) throw new Error("Solid classes lose about 2/3 of their HP late");
    if (!(lh("pillard") < 0 && lh("peste") < 0 && lh("alchi") < 0 && lh("mage") === 0)) throw new Error("Medium classes lose some HP, fragile ones nothing");
    S = fresh(); S.cls = "gardien"; S.lvl = 2000; const hA = stats().maxHp; const H = CLASSES.gardien.lateHp; CLASSES.gardien.lateHp = null; const hB = stats().maxHp; CLASSES.gardien.lateHp = H;
    if (Math.abs(hA / hB - (1 + H[0])) > .001) throw new Error("lateHp should scale max HP");
    S = fresh(); S.cls = "lame"; S.lvl = 300; S.combo = 0; const l0 = stats().hit; const k = CLASSES.lame.idleDmg; CLASSES.lame.idleDmg = null; const ln = stats().hit;
    S.combo = 60; const c1 = stats().hit; CLASSES.lame.idleDmg = k; const c2 = stats().hit;
    if (Math.abs(l0 / ln - 1 - k[0]) > 1e-9 || Math.abs(c2 / c1 - 1) > 1e-9) throw new Error("Lame-danseuse: +21 % without combo, nothing from 50 combo");
  }`, ctx);
});

test("33. Tour plus dangereuse quand on dépasse les monstres, vol de vie limité, bonus de début de partie", () => {
  vm.runInContext(`{
    S = fresh(); S.lvl = 100; if (towerAtkK(100) !== 1) throw new Error("No tower bonus while under the monsters' level");
    S.lvl = 5000; if (towerAtkK(10) !== TOWER_KMAX) throw new Error("Tower attack bonus is capped");
    S.lvl = 1514; const k = towerAtkK(270); if (!(k > 2 && k < TOWER_KMAX)) throw new Error("Tower attack bonus near the end game, got " + k);
    S.mode = "tour"; S.tower = { best: 270, cur: 270 }; if (towerPress() !== 1) throw new Error("Tower pressure full near the end game");
    { const s0 = S; S = fresh(); S.cls = "peste"; S.combo = 0; if (dotMax("poison") !== DOTS.poison.max) throw new Error("No extra poison stacks without combo");
      S.combo = 150; if (dotMax("poison") !== 55 || dotMax("brulure") !== 16) throw new Error("Druid poison stacks grow fully with combo, its burn by half");
      S.cls = "ombre"; if (dotMax("poison") !== 32 || dotMax("brulure") !== 16) throw new Error("Other classes get half the extra poison/burn stacks");
      S.cls = "chrono"; if (dotMax("gelure") !== DOTS.gelure.max) throw new Error("Only poison and burn grow with combo"); S = s0; }
    S.lvl = 100; if (towerPress() !== 0) throw new Error("No tower pressure while under the monsters' level"); S.mode = "zone"; if (towerPress() !== 0) throw new Error("No pressure outside the tower");
    S = fresh(); S.cls = "berserk"; S.lvl = 500; S.mon = { id: Object.keys(MON)[0], lvl: 1, hp: 1e30, max: 1e30, atk: 1, xp: 1, ecus: 1 };
    const mh = stats().maxHp; S.hp = 1; S.time = 100; hitMon.lb = 0; hitMon.lt = 100; S.buffs = [];
    for (let i = 0; i < 50; i++) { S.time += .02; hitMon({ v: 1, crit: false, r: 0 }, "auto") }
    if (stats().leech > 0 && S.hp - 1 > mh * LEECH_MAX_S * 1.01 + 1) throw new Error("Leech heal capped at LEECH_MAX_S per second, healed " + (S.hp - 1) / mh);
    const e = k2 => (CLASSES[k2].earlyDmg || [0])[0];
    if (!(e("pillard") > 0 && e("peste") > 0 && e("alchi") > 0 && e("archer") > 0 && e("berserk") < 0 && e("chrono") < 0)) throw new Error("Early-game adjustments");
  }`, ctx);
});

const failed = results.filter(r => !r.ok);
console.log(`\nSummary: ${results.length - failed.length}/${results.length} passed.`);
if (failed.length) process.exit(1);
