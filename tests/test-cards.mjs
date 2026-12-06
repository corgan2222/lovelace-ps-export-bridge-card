// Checks the time formatting of ps-export-bridge-card.js without a browser: node tests/test-cards.mjs
import { readFileSync } from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const src = readFileSync(new URL("../ps-export-bridge-card.js", import.meta.url), "utf8");
const ctx = { window: {}, console: { info() {} }, HTMLElement: class {}, Event: class {},
  customElements: { get() {}, define() {} } };
vm.runInNewContext(src, ctx);
const { dur, ago, TEXT } = { dur: ctx.dur, ago: ctx.ago, TEXT: vm.runInNewContext("TEXT", ctx) };
// Time is pinned: noon UTC on 6 Dec 2026, with the server time zone UTC, so no run depends on the machine's clock or zone.
const NOW = Date.UTC(2026, 11, 6, 12, 0, 0);
const before = (s) => new Date(NOW - s * 1000).toISOString();
ctx.setLocale({ locale: { language: "en", date_format: "language", time_zone: "server" }, config: { time_zone: "UTC" } });
const en = TEXT.en, de = TEXT.de;

assert.equal(dur(43), "43m");
assert.equal(dur(214.8), "3h 35m");
assert.equal(dur(null), "–");
assert.equal(ago(before(90), en, "en", NOW), "2 min ago");
assert.equal(ago(before(90), de, "de", NOW), "vor 2 Min.");
assert.equal(ago(before(5 * 3600), en, "en", NOW), "5 h ago");
assert.equal(ago(before(3 * 86400), de, "de", NOW), "vor 3 Tagen");
// Just under an hour or a day never rounds up to "60 min" or "24 h".
assert.equal(ago(before(3590), en, "en", NOW), "59 min ago");
assert.equal(ago(before(3600), en, "en", NOW), "1 h ago");
assert.equal(ago(new Date(Date.UTC(2026, 11, 6, 0, 10)).toISOString(), en, "en", Date.UTC(2026, 11, 6, 23, 59)), "23 h ago");
// "yesterday" is the calendar day before today, not 24 to 48 hours back.
assert.equal(ago(new Date(Date.UTC(2026, 11, 5, 23, 0)).toISOString(), en, "en", NOW), "yesterday", "13 h ago, but yesterday");
assert.equal(ago(new Date(Date.UTC(2026, 11, 5, 0, 0)).toISOString(), en, "en", NOW), "yesterday", "36 h ago");
assert.equal(ago(new Date(Date.UTC(2026, 11, 4, 23, 0)).toISOString(), en, "en", NOW), "2 days ago", "37 h ago is the day before yesterday");
assert.equal(ago(before(30 * 3600), en, "en", NOW), "yesterday");
assert.equal(ago(new Date(Date.UTC(2026, 11, 6, 0, 5)).toISOString(), en, "en", Date.UTC(2026, 11, 6, 0, 30)), "25 min ago");
// The console's clock runs ahead: a few seconds in the future still reads as now.
assert.equal(ago(before(-35), en, "en", NOW), "1 min ago");
assert.equal(ago(before(-3600), en, "en", NOW), "");
// From 30 days on a date, not "368 days ago".
assert.match(ago(before(368 * 86400), en, "en", NOW), /\d/);
assert.ok(!ago(before(368 * 86400), en, "en", NOW).includes("ago"));
assert.equal(ago(undefined, en, "en", NOW), "");
assert.equal(ago("garbage", en, "en", NOW), "");
// Dates in the order chosen in the Home Assistant profile, in the server's time zone when that is set.
const day = "2026-12-06T23:30:00Z", hass = (date_format, time_zone) => ({ locale: { language: "en", date_format, time_zone }, config: { time_zone: "Europe/Berlin" } });
ctx.setLocale(hass("DMY", "server"));
assert.equal(ctx.fmtDate(day), "7/12/2026");
ctx.setLocale(hass("YMD", "server"));
assert.equal(ctx.fmtDate(day), "2026/12/7");
ctx.setLocale(hass("language", "server"));
assert.equal(ctx.fmtDate(day), "12/7/2026");
assert.equal(ctx.fmtDate(""), "");
assert.equal(ctx.fmtDate("garbage"), "", "an invalid date is blank, not a RangeError");
// A game only the account has: grades and the latest trophy come from its list of trophies.
const gameRow = ctx.gameRow;
const fromAccount = gameRow({ name: "Old Road", platform: "PS4", trophies: 3, earned: 2, platinum: 0, gold: 0, silver: 0, bronze: 0, account_played_hours: 8.5, account_sessions: 4,
  trophy_list: { icon_base: "https://example.invalid/set/", trophies: [
    { id: 0, grade: "platinum", earned: false, name: "All" },
    { id: 1, grade: "bronze", earned: true, earned_at: "2018-08-27T17:48:54Z", name: "First", icon: "1.png" },
    { id: 2, grade: "bronze", earned: true, earned_at: "2019-01-02T10:00:00Z", name: "Second", icon: "2.png", rate: 12.5 }] } });
assert.deepEqual(JSON.parse(JSON.stringify(fromAccount.grades)), { platinum: [0, 1], gold: [0, 0], silver: [0, 0], bronze: [2, 2] });
assert.equal(fromAccount.lastTrophy.name, "Second");
assert.equal(fromAccount.lastTrophy.icon, "https://example.invalid/set/2.png");
assert.equal(fromAccount.played, 8.5);
assert.equal(fromAccount.sessions, 4);
assert.equal(fromAccount.platform, "PS4");
// A game of the console keeps its own numbers and latest trophy; the list adds that trophy's icon.
const fromConsole = gameRow({ title_id: "PPSA01111", platinum: 1, earned_platinum: 0, gold: 2, earned_gold: 1, silver: 0, bronze: 5, earned_bronze: 3,
  last_trophy: "Mine", last_id: 2, last_earned: "2026-12-04T10:00:00+00:00", last_grade: "gold", played_hours: 14, account_played_hours: 2,
  trophy_list: { icon_base: "b/", trophies: [{ id: 2, grade: "gold", earned: true, icon: "x.png" }] } });
assert.deepEqual(JSON.parse(JSON.stringify(fromConsole.grades.gold)), [1, 2]);
assert.equal(fromConsole.lastTrophy.name, "Mine");
assert.equal(fromConsole.lastTrophy.icon, "b/x.png");
assert.equal(fromConsole.played, 14);
assert.equal(fromConsole.platform, "PS5");
assert.equal(gameRow({ name: "No cups" }).lastTrophy, null);
// The PC version of a PS5 game is no console: it never shows as a platform.
assert.deepEqual(JSON.parse(JSON.stringify(gameRow({ platform: "PS5,PSPC" }).plats)), ["PS5"]);
assert.equal(gameRow({ platform: "PS5,PSPC" }).platform, "PS5");
assert.deepEqual(JSON.parse(JSON.stringify(gameRow({ title_id: "CUSA00001" }).plats)), ["PS4"]);
// Long play times read in weeks and days.
assert.equal(ctx.span(1096 * 60, "en"), "6w 3d");
assert.equal(ctx.span(1096 * 60, "de"), "6W 3T");
assert.equal(ctx.span(90.6 * 60, "en"), "3d 18h");
assert.equal(ctx.span(5.2 * 60, "en"), "5h 12m");
assert.equal(ctx.span(null, "en"), "–");
// Attributes are text from outside: a figure that reaches markup is a number, never the text it came as.
const n0 = vm.runInNewContext("n0", ctx);
assert.equal(n0("<img onerror=x>"), 0);
assert.equal(n0("13.2%"), 13.2);
const hostile = gameRow({ trophies: 3, platinum: "<b>", gold: 1, earned_gold: "<i>", account_sessions: "<u>", played_hours: "<s>" });
assert.deepEqual(JSON.parse(JSON.stringify(hostile.grades.gold)), [0, 1]);
assert.equal(hostile.sessions, 0);
assert.equal(hostile.played, 0);
// A picture address cannot end url('…') or the style attribute.
assert.equal(ctx.cssUrl("a'b\"c(d) e\\f&g"), "a%27b%22c%28d%29%20e%5Cf&amp;g");
// The platforms wish: a game for several consoles counts for each; "PSPC" is no console.
const card = (config) => { const c = new (vm.runInNewContext("Ps5GamesCard", ctx))(); c.setConfig(config); return c; };
const game = (platform, title_id) => ({ attributes: { platform, title_id } });
const only = card({ platforms: ["PS5"] }), except = card({ platforms: ["PS5"], platforms_mode: "except" }), except4 = card({ platforms: ["PS4"], platforms_mode: "except" });
assert.ok(card({})._onPlatform(game("PS4")), "no wish: everything passes");
assert.equal(only._onPlatform(game("PS5,PSPC")), true);
assert.equal(only._onPlatform(game("PS4,PS5")), true);
assert.equal(only._onPlatform(game("PS4")), false);
assert.equal(only._onPlatform(game("", "PPSA01111")), true);
assert.equal(only._onPlatform(game("")), false);
assert.equal(except._onPlatform(game("PS5,PSPC")), false);
assert.equal(except._onPlatform(game("PS4")), true);
assert.equal(except4._onPlatform(game("PS5,PS4")), false);
assert.equal(except4._onPlatform(game("PS5,PSPC")), true);
// The prefix of a device is looked up once per registry object, not on every state update.
const ents = { "binary_sensor.ps_export_bridge_game_running": { device_id: "d1" } };
assert.equal(ctx.devicePrefix({ entities: ents }, { device: "d1" }), "ps_export_bridge");
delete ents["binary_sensor.ps_export_bridge_game_running"];
assert.equal(ctx.devicePrefix({ entities: ents }, { device: "d1" }), "ps_export_bridge", "same registry object: the first answer stands");
assert.equal(ctx.devicePrefix({ entities: { ...ents } }, { device: "d1", prefix: "x" }), "x", "a new registry object is searched again");
assert.equal(ctx.devicePrefix({}, {}), "ps5");
// A list option that is no list is refused when the config is set; the picker offers the first console it finds.
for (const k of ["sections", "columns", "games", "platforms", "parts", "blocks"]) {
  assert.throws(() => card({ [k]: "now" }), /must be a list/, k);
  assert.throws(() => new (vm.runInNewContext("Ps5DashboardCard", ctx))().setConfig({ [k]: {} }), /must be a list/, k);
}
assert.doesNotThrow(() => card({ platforms: [], parts: null }));
const states = { "binary_sensor.ps_export_bridge_game_running": {}, "sensor.x": {} };
assert.equal(ctx.stubPrefix({ states }), "ps_export_bridge");
assert.equal(ctx.stubPrefix({ states: {} }), "ps5");
assert.equal(ctx.stubPrefix(undefined), "ps5");
assert.deepEqual(JSON.parse(JSON.stringify(vm.runInNewContext("Ps5CompactCard", ctx).getStubConfig({ states }))), { prefix: "ps_export_bridge" });
// More-info opens only for an entity that exists: with none, the click does nothing (this stub has no dispatchEvent).
const shown = card({}); shown._hass = { states: {} };
assert.doesNotThrow(() => shown._moreInfo("sensor.ps5_game"));
assert.doesNotThrow(() => shown._moreInfo(""));
// A play time that is no number reads as a dash, not "NaNm".
assert.equal(dur("abc" * 60), "–");
assert.equal(dur("abc"), "–");
assert.equal(ctx.span("abc", "en"), "–");
// The cards' one rule for lists, listed(): only the ticked ones, or all but them.
const listed = ctx.listed;
assert.equal(listed({}, "games", "a"), true, "an empty list lets everything pass");
assert.equal(listed({}, "sections", "history", false), false, "unless the card says otherwise");
assert.equal(listed({ games: ["a"] }, "games", "a"), true, "only: a ticked one passes");
assert.equal(listed({ games: ["a"] }, "games", "b"), false, "only: the rest does not");
assert.equal(listed({ games: ["a"], games_mode: "except" }, "games", "a"), false, "except: a ticked one is left out");
assert.equal(listed({ games: ["a"], games_mode: "except" }, "games", "b"), true, "except: the rest passes");
// English and German have the same keys, nested ones too: a text added to one language is added to the other.
const keys = (o, at = "") => Object.entries(o).flatMap(([k, v]) => (v && typeof v === "object" ? keys(v, at + k + ".") : [at + k])).sort();
assert.deepEqual(keys(de), keys(en), "TEXT.en and TEXT.de differ in their keys");
// The version in the code is the one the README tells to put in the resource URL.
const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
assert.equal(vm.runInNewContext("PS5_VERSION", ctx), readme.match(/ps-export-bridge-card\.js\?v=([\d.]+)/)[1], "PS5_VERSION and the ?v= in README.md differ");
console.log("ps-export-bridge-card: all checks passed");
