// Screenshots of the cards without Home Assistant: the entities are made from what ps5-ha answers on its web API,
// as the ha_ps5 integration makes them, and the cards are drawn in headless Chrome.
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

// ---- the entities, as ha_ps5 makes them from ps5-ha's answers ----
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
if (account.ok) put(`sensor.${P}_psn_account`, account.level, account);
const device = { name: "PS5", model: (state.console || {}).model, sw_version: (state.console || {}).firmware };

// ---- the page ----
const work = join(tmpdir(), "ps5-card-shots-" + process.pid);
mkdirSync(work, { recursive: true });
mkdirSync(outDir, { recursive: true });
copyFileSync(join(root, "ps5-cards.js"), join(work, "ps5-cards.js"));
writeFileSync(join(work, "fixture.js"), `window.FIXTURE = ${JSON.stringify({ states, device })};`);
writeFileSync(join(work, "index.html"), `<!DOCTYPE html><meta charset="utf-8"><title>cards</title>
<style>html,body{margin:0;background:#070a14}#stage{padding:24px;display:inline-block}</style>
<div id="stage"></div>
<script>customElements.define("ha-card", class extends HTMLElement { connectedCallback() { this.style.display = "block"; } });</script>
<script src="fixture.js"></script><script src="ps5-cards.js"></script>
<script>
const F = window.FIXTURE;
// Curves: a calm random walk around each sensor's value, so the charts are drawn.
const walk = (v) => { const out = []; let x = v; for (let i = 0; i < 120; i++) { x += (Math.random() - 0.5) * Math.max(1, Math.abs(v) * 0.04); out.push({ s: String(Math.max(0, x)) }); } out.push({ s: String(v) }); return out; };
const hass = { states: F.states, entities: {}, devices: { ps5: F.device }, locale: { language: "en" }, language: "en", config: { time_zone: "Europe/Berlin" },
  callWS: async (m) => { const out = {}; if (m.type === "history/history_during_period") for (const id of m.entity_ids) { const v = parseFloat((F.states[id] || {}).state); if (isFinite(v)) out[id] = walk(v); } return out; } };
window.show = (items, columns, width) => {
  const stage = document.getElementById("stage");
  stage.innerHTML = "";
  stage.style.cssText = "padding:24px;display:grid;gap:18px;align-items:start;grid-template-columns:repeat(" + columns + "," + width + "px)";
  for (const [tag, config, span] of items) {
    const el = document.createElement(tag);
    if (span) el.style.gridColumn = "span " + span;
    el.setConfig(Object.assign({ device: "ps5", prefix: "ps5" }, config || {}));
    el.hass = hass;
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
const send = (method, params = {}) => { const n = ++id; ws.send(JSON.stringify({ id: n, method, params })); return new Promise((resolve, reject) => pending.set(n, { resolve, reject })); };
const evaluate = async (expr) => { const out = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }); return out.result && out.result.value; };

try {
  let target;
  for (let i = 0; i < 50 && !target; i++) {
    await sleep(200);
    try { target = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === "page"); } catch {}
  }
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((done) => (ws.onopen = done));
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { m.error ? pending.get(m.id).reject(new Error(m.error.message)) : pending.get(m.id).resolve(m.result); pending.delete(m.id); } };
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Page.navigate", { url: pathToFileURL(join(work, "index.html")).href });
  await sleep(1500);

  // name, cards [tag, config, column span], columns, column width, scale, the most pixels of height
  const SHOTS = [
    ["dashboard", [["ps5-dashboard-card", {}]], 1, 1500, 1, 4200],
    ["cards", [["ps5-compact-plus-card", {}], ["ps5-now-playing-card", {}], ["ps5-live-card", {}], ["ps5-header-card", {}],
      ["ps5-temperatures-card", {}], ["ps5-storage-card", {}], ["ps5-compact-card", {}], ["ps5-trophy-history-card", { count: 5 }]], 2, 620, 1, 2600],
    ["compact-plus", [["ps5-compact-plus-card", {}]], 1, 620, 2, 2000],
    ["compact", [["ps5-compact-card", {}]], 1, 620, 2, 2000],
    ["now-playing", [["ps5-now-playing-card", {}]], 1, 620, 2, 2000],
    ["header", [["ps5-header-card", {}]], 1, 760, 2, 2000],
    ["games-narrow", [["ps5-play-time-card", {}]], 1, 420, 2, 1500],
    ["games-wide", [["ps5-play-time-card", {}]], 1, 1300, 1, 1100],
    ["trophy-history", [["ps5-trophy-history-card", { count: 6 }]], 1, 460, 2, 2000],
  ];
  for (const [name, items, columns, width, scale, maxHeight] of SHOTS) {
    await send("Emulation.setDeviceMetricsOverride", { width: columns * width + (columns - 1) * 18 + 48, height: 1000, deviceScaleFactor: scale, mobile: false });
    await evaluate(`show(${JSON.stringify(items)}, ${columns}, ${width}); true`);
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
  try { ws && ws.close(); } catch {}
  chrome.kill();
  await sleep(500);
  for (const dir of [profile, work]) try { rmSync(dir, { recursive: true, force: true }); } catch {}
}
