// Screenshots of the cards without Home Assistant: the entities are made from what PS Export Bridge answers on its web API,
// as the PS Export Bridge integration makes them, and the cards are drawn in headless Chrome.
//
//   node tools/card-shots.mjs http://<console-ip>:9161 docs/screenshots   (CHROME=<path to chrome> if it is elsewhere)
//
// The console's address never shows: the IP sensor reads 192.168.1.50.
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, rmSync, copyFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";

const [base, outDir] = process.argv.slice(2);
if (!base || !outDir) { console.error("usage: card-shots.mjs http://<console-ip>:9161 <folder>"); process.exit(2); }
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const get = async (path) => (await fetch(base + path)).json();
const P = "ps5";

// ---- the entities, as the integration makes them from the payload's answers ----
const [state, extras, games, account] = await Promise.all([get("/api/state"), get("/api/ha/extras"), get("/api/ha/games"),
  get("/api/psn/overview").catch(() => ({}))]);
const now = new Date().toISOString();
const states = {};
const put = (id, value, attributes = {}) => { states[id] = { entity_id: id, state: String(value), attributes, last_updated: now, last_changed: now }; };
const r = state.readings || {};
const TOTALS = { free_space: "size_space", free_ext: "size_ext", free_usb: "size_usb" };
for (const key of ["temperature", "temp_cpu", "temp_soc_max", "temp_soc_avg", "cpu_frequency", "power", "gpu_power", "fan", "cpu_load",
  "gpu_clock", "fps", "play_run", "play_today", "play_total", "uptime", "free_space", "free_ext", "free_usb", "game", "game_id"]) {
  put(`sensor.${P}_${key}`, r[key] == null ? "unknown" : r[key], TOTALS[key] && r[TOTALS[key]] != null ? { total: r[TOTALS[key]] } : {});
}
put(`sensor.${P}_ip_address`, "192.168.1.50");
put(`binary_sensor.${P}_game_running`, r.game_running ? "on" : "off");
put(`image.${P}_game_art`, now, { entity_picture: r.game_running && r.game_id ? `${base}/api/game-art-mqtt/${r.game_id}` : undefined });
const own = (v) => (typeof v === "string" ? v.replace(/^([a-z_]+)\.ps5_/, `$1.${P}_`) : v);
for (const g of games.games || []) {
  const a = Object.fromEntries(Object.entries(g.attributes || {}).map(([k, v]) => [k, own(v)]));
  a.entity_picture = a.icon_url || `${base}/api/game-icon/${(a.title_id || a.set || g.key).toUpperCase()}`;
  put(`image.${P}_game_${g.key}`, now, a);
}
put(`sensor.${P}_trophy_games`, (games.games || []).length, { games: (games.games || []).map((g) => g.attributes) });
const gt = extras.game_trophies || {};
put(`sensor.${P}_trophy_progress`, gt.progress == null ? "unknown" : gt.progress, gt);
const lt = extras.last_trophy || {};
put(`sensor.${P}_last_trophy`, lt.trophy || "unknown", lt);
put(`image.${P}_trophy_icon`, now, Object.assign({}, lt, { entity_picture: `${base}/api/last-trophy/icon` }));
(extras.history || []).forEach((h, i) => put(`image.${P}_trophy_history_${i + 1}`, now, Object.assign({}, h,
  { entity_picture: h.trophy_set && h.trophy_id != null ? `${base}/api/trophy-icon/${h.trophy_set}/${h.trophy_id}` : undefined })));
// The account of the console this ran against is not shown: another online ID, no avatar.
const shown = Object.fromEntries(Object.entries(account).filter(([k]) => !/avatar/i.test(k)));
if (account.ok) put(`sensor.${P}_psn_account`, account.level, Object.assign(shown, { online_id: "player1" }));
const device = { name: "PS5", model: (state.console || {}).model, sw_version: (state.console || {}).firmware };

// ---- the page ----
const work = join(tmpdir(), "ps5-card-shots-" + process.pid);
mkdirSync(work, { recursive: true });
mkdirSync(outDir, { recursive: true });
copyFileSync(join(root, "ps-export-bridge-card.js"), join(work, "ps-export-bridge-card.js"));
writeFileSync(join(work, "fixture.js"), `window.FIXTURE = ${JSON.stringify({ states, device, base })};`);
writeFileSync(join(work, "index.html"), `<!DOCTYPE html><meta charset="utf-8"><title>cards</title>
<style>html,body{margin:0;background:#070a14}#stage{padding:24px;display:inline-block}</style>
<div id="stage"></div>
<script>customElements.define("ha-card", class extends HTMLElement { connectedCallback() { this.style.display = "block"; } });</script>
<script src="fixture.js"></script><script src="ps-export-bridge-card.js"></script>
<script>
const F = window.FIXTURE;
// Curves: a calm random walk around each sensor's value, so the charts are drawn.
const walk = (v) => { const out = []; let x = v; for (let i = 0; i < 120; i++) { x += (Math.random() - 0.5) * Math.max(1, Math.abs(v) * 0.04); out.push({ s: String(Math.max(0, x)) }); } out.push({ s: String(v) }); return out; };
const hass = { states: F.states, entities: {}, devices: { ps5: F.device }, locale: { language: "en" }, language: "en", config: { time_zone: "Europe/Berlin" },
  callWS: async (m) => { const out = {}; if (m.type === "history/history_during_period") for (const id of m.entity_ids) { const v = parseFloat((F.states[id] || {}).state); if (isFinite(v)) out[id] = walk(v); } return out; } };
// Another game as the running one, for a card of its own: its art, its trophies, made-up play time.
const hassFor = (titleId) => {
  if (!titleId) return hass;
  const g = F.states["image.ps5_game_" + titleId.toLowerCase()];
  if (!g) return hass;
  const a = g.attributes, st = Object.assign({}, F.states), set = (id, state, attributes) => { st[id] = Object.assign({}, st[id], { state: String(state) }, attributes ? { attributes } : {}); };
  set("sensor.ps5_game", a.name); set("sensor.ps5_game_id", titleId); set("binary_sensor.ps5_game_running", "on");
  set("image.ps5_game_art", F.states["image.ps5_game_art"].state, { entity_picture: F.base + "/api/game-art-mqtt/" + titleId });
  set("sensor.ps5_play_run", 47); set("sensor.ps5_play_today", 95); set("sensor.ps5_play_total", a.played_hours || 12.5);
  set("sensor.ps5_trophy_progress", a.progress == null ? "unknown" : a.progress, Object.assign({}, a, { game: a.name, trophy_set: a.set, last_trophy_id: a.last_id }));
  return Object.assign({}, hass, { states: st });
};
window.show = (items, columns, width) => {
  const stage = document.getElementById("stage");
  stage.innerHTML = "";
  stage.style.cssText = "padding:24px;display:grid;gap:18px;align-items:start;grid-template-columns:repeat(" + columns + "," + width + "px)";
  for (const [tag, config, span, game] of items) {
    const el = document.createElement(tag);
    if (span) el.style.gridColumn = "span " + span;
    el.setConfig(Object.assign({ device: "ps5", prefix: "ps5" }, config || {}));
    el.hass = hassFor(game);
    stage.appendChild(el);
  }
};
</script>`);

// ---- headless Chrome ----
const PORT = 29232;
const profile = join(tmpdir(), "ps5-card-shots-profile-" + process.pid);
const chrome = spawn(process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe", [
  "--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, "--hide-scrollbars", "--allow-file-access-from-files",
  "--force-color-profile=srgb", "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
let ws, id = 0;
const pending = new Map();
// A call that gets no answer in 30 s fails, and so does every call still open when the socket closes.
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const n = ++id, timer = setTimeout(() => { pending.delete(n); reject(new Error(method + ": no answer in 30 s")); }, 30000);
  pending.set(n, { resolve: (v) => { clearTimeout(timer); resolve(v); }, reject: (e) => { clearTimeout(timer); reject(e); } });
  ws.send(JSON.stringify({ id: n, method, params }));
});
const failPending = (why) => { for (const [n, p] of pending) { pending.delete(n); p.reject(new Error(why)); } };
// Chrome and its temporary profile go with this process, also on Ctrl+C. The port is fixed, so a Chrome left
// behind would answer a later run.
const cleanup = () => {
  try { ws && ws.close(); } catch { /* already gone */ }
  try { chrome.kill(); } catch { /* already gone */ }
  for (const dir of [profile, work]) try { rmSync(dir, { recursive: true, force: true }); } catch { /* already gone */ }
};
process.on("exit", cleanup);
process.on("SIGINT", () => process.exit(130));
process.on("SIGTERM", () => process.exit(143));
const evaluate = async (expr) => { const out = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }); return out.result && out.result.value; };

try {
  let target;
  for (let i = 0; i < 50 && !target; i++) {
    await sleep(200);
    // A Chrome that exited (the port is taken by an older one) must not be mistaken for the one that answers.
    if (chrome.exitCode != null) throw new Error("Chrome exited with code " + chrome.exitCode + ": is another Chrome using port " + PORT + "?");
    try { target = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === "page"); } catch { /* not up yet: the caller retries */ }
  }
  if (!target) throw new Error("Chrome did not open a page in 10 s");
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((done, fail) => { ws.onopen = done; ws.onerror = () => fail(new Error("cannot open the DevTools socket")); });
  ws.onclose = () => failPending("the DevTools socket closed");
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { m.error ? pending.get(m.id).reject(new Error(m.error.message)) : pending.get(m.id).resolve(m.result); pending.delete(m.id); } };
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Page.navigate", { url: pathToFileURL(join(work, "index.html")).href });
  await sleep(1500);

  // name, cards [tag, config, column span, running game], columns, column width, scale, the most pixels of height,
  // and optionally what to do on the page before the picture
  const GAME = process.argv[4] || ""; // a title ID: that game runs on every card
  const one = (tag, config) => [[tag, config || {}, 0, GAME]];
  const openFirst = `(() => { const c = document.querySelector("#stage > *").shadowRoot; const row = c.querySelector("tr[data-g]"); row && row.click(); return true; })()`;
  const SHOTS = process.argv[4] === "candidates" ? [
    ["candidates", ["PPSA38500", "PPSA01603", "PPSA08330", "PPSA12544", "PPSA06465", "PPSA01474", "PPSA08560", "PPSA28180", "PPSA07631", "PPSA01325", "PPSA02177", "PPSA23566"]
      .map((id) => ["ps-export-bridge-now-playing-card", {}, 0, id]), 3, 560, 1, 4000],
  ] : process.argv[4] === "variety" ? [
    // The same cards with other games running, to show how the art carries a card.
    ["now-playing-hogwarts-legacy", [["ps-export-bridge-now-playing-card", {}, 0, "PPSA01603"]], 1, 620, 2, 2000],
    ["now-playing-god-of-war-ragnarok", [["ps-export-bridge-now-playing-card", {}, 0, "PPSA08330"]], 1, 620, 2, 2000],
    ["now-playing-silksong", [["ps-export-bridge-now-playing-card", {}, 0, "PPSA12544"]], 1, 620, 2, 2000],
    ["now-playing-saros", [["ps-export-bridge-now-playing-card", {}, 0, "PPSA07631"]], 1, 620, 2, 2000],
    ["compact-hogwarts-legacy", [["ps-export-bridge-compact-card", {}, 0, "PPSA01603"]], 1, 620, 2, 2000],
    ["compact-plus-saros", [["ps-export-bridge-compact-plus-card", {}, 0, "PPSA07631"]], 1, 620, 2, 2000],
    ["compact-plus-silksong", [["ps-export-bridge-compact-plus-card", {}, 0, "PPSA12544"]], 1, 620, 2, 2000],
    ["dashboard-top-hogwarts-legacy", [["ps-export-bridge-dashboard-card", {}, 0, "PPSA01603"]], 1, 1500, 1, 800],
  ] : [
    ["dashboard", one("ps-export-bridge-dashboard-card"), 1, 1500, 1, 4200],
    ["dashboard-top", one("ps-export-bridge-dashboard-card"), 1, 1500, 1, 800],
    ["card-compact", one("ps-export-bridge-compact-card"), 1, 620, 2, 2000],
    ["card-compact-plus", one("ps-export-bridge-compact-plus-card"), 1, 620, 2, 2000],
    ["card-now-playing", one("ps-export-bridge-now-playing-card"), 1, 620, 2, 2000],
    ["card-header", one("ps-export-bridge-header-card"), 1, 760, 2, 2000],
    ["card-live", one("ps-export-bridge-live-card"), 1, 620, 2, 2000],
    ["card-temperatures", one("ps-export-bridge-temperatures-card"), 1, 620, 2, 2000],
    ["card-storage", one("ps-export-bridge-storage-card"), 1, 620, 2, 2000],
    ["card-trophy-history", one("ps-export-bridge-trophy-history-card", { count: 5 }), 1, 480, 2, 2000],
    ["card-games", one("ps-export-bridge-games-card", { count: 6 }), 1, 480, 2, 2000],
    ["card-play-time", one("ps-export-bridge-play-time-card"), 1, 1300, 1, 620],
    ["card-play-time-narrow", one("ps-export-bridge-play-time-card"), 1, 420, 2, 1250],
    ["card-trophy-list", one("ps-export-bridge-play-time-card"), 1, 1300, 1, 900, openFirst],
  ];
  for (const [name, items, columns, width, scale, maxHeight, before] of SHOTS) {
    await send("Emulation.setDeviceMetricsOverride", { width: columns * width + (columns - 1) * 18 + 48, height: 1000, deviceScaleFactor: scale, mobile: false });
    await evaluate(`show(${JSON.stringify(items)}, ${columns}, ${width}); true`);
    if (before) { await sleep(1500); await evaluate(before); }
    // Pictures further down load lazily and would be missing in a picture of the whole card.
    await evaluate(`(() => { const all = (n) => { n.querySelectorAll("img").forEach((i) => { i.loading = "eager"; }); n.querySelectorAll("*").forEach((e) => e.shadowRoot && all(e.shadowRoot)); }; all(document); return true; })()`);
    await sleep(7000); // pictures and curves
    const size = await evaluate(`(() => { const s = document.getElementById("stage").getBoundingClientRect(); return { w: s.width, h: s.height }; })()`);
    const img = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true,
      clip: { x: 0, y: 0, width: size.w, height: Math.min(size.h, maxHeight), scale: 1 } });
    writeFileSync(join(outDir, name + ".png"), Buffer.from(img.data, "base64"));
    console.log("saved", name, Math.round(size.w), "x", Math.round(Math.min(size.h, maxHeight)));
  }
} finally {
  cleanup();
  await sleep(500); // Chrome still holds its profile for a moment
  for (const dir of [profile, work]) try { rmSync(dir, { recursive: true, force: true }); } catch { /* already gone */ }
}
