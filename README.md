<p align="center">
  <img src="https://raw.githubusercontent.com/corgan2222/lovelace-ps-export-bridge-card/main/docs/logo.png?v=0.10.0-20261207" width="120" alt="PS Export Bridge cards" />
</p>
<h1 align="center">PS Export Bridge cards</h1>

<p align="center"><b>Dashboard cards for a PS5 in Home Assistant.</b><br>
For the entities of <a href="https://github.com/corgan2222/ps-export-bridge">PS Export Bridge</a>, over MQTT or the
<a href="https://github.com/corgan2222/ha-ps-export-bridge">PS Export Bridge integration</a>. One file, no build step, no other card needed.<br>
The integration also takes <b>GTA VI from a PC</b>, without a PS5: <a href="#-gta-vi-from-a-pc">see below</a>.</p>

<p align="center">
  <img src="https://img.shields.io/badge/Home%20Assistant-dashboard%20cards-18bcf2?logo=homeassistant&logoColor=white" alt="Home Assistant dashboard cards" />
  <img src="https://img.shields.io/badge/HACS-custom%20repository-41bdf5" alt="HACS" />
  <img src="https://img.shields.io/badge/license-GPL--3.0-8b5cf6" alt="GPL-3.0" />
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/corgan2222/lovelace-ps-export-bridge-card/main/docs/screenshots/dashboard-top.png?v=0.10.0-20261207" width="900" alt="The dashboard card with a running game" />
</p>

## 🃏 The cards

Thirteen cards, from one row to a whole page. Each takes the running game's art as its background.

### Compact

`custom:ps-export-bridge-compact-card`: the running game in one row with four gauges: frame rate, GPU power, CPU load and
total power.

<p align="center"><img src="https://raw.githubusercontent.com/corgan2222/lovelace-ps-export-bridge-card/main/docs/screenshots/compact-hogwarts-legacy.png?v=0.10.0-20261207" width="640" alt="Compact card" /></p>

### Compact plus

`custom:ps-export-bridge-compact-plus-card`: the compact row, and below it the temperatures and the drives as slim bars. Either
block can be turned off.

<p align="center"><img src="https://raw.githubusercontent.com/corgan2222/lovelace-ps-export-bridge-card/main/docs/screenshots/compact-plus-saros.png?v=0.10.0-20261207" width="640" alt="Compact plus card" /></p>

### Now playing

`custom:ps-export-bridge-now-playing-card`: the running game with play time, trophy progress, the latest trophy and the frame
rate with its curve. Every part can be turned off. While no game runs it shows the last one, or hides.

<table>
  <tr>
    <td><img src="https://raw.githubusercontent.com/corgan2222/lovelace-ps-export-bridge-card/main/docs/screenshots/card-now-playing.png?v=0.10.0-20261207" alt="Now playing, Grand Theft Auto VI" /></td>
    <td><img src="https://raw.githubusercontent.com/corgan2222/lovelace-ps-export-bridge-card/main/docs/screenshots/now-playing-god-of-war-ragnarok.png?v=0.10.0-20261207" alt="Now playing, God of War Ragnarök" /></td>
  </tr>
  <tr>
    <td><img src="https://raw.githubusercontent.com/corgan2222/lovelace-ps-export-bridge-card/main/docs/screenshots/now-playing-hogwarts-legacy.png?v=0.10.0-20261207" alt="Now playing, Hogwarts Legacy" /></td>
    <td><img src="https://raw.githubusercontent.com/corgan2222/lovelace-ps-export-bridge-card/main/docs/screenshots/now-playing-saros.png?v=0.10.0-20261207" alt="Now playing, Saros" /></td>
  </tr>
</table>

### Header

`custom:ps-export-bridge-header-card`: the PS5 with model, firmware, uptime and address, and the PlayStation Network account
with level and trophies.

<p align="center"><img src="https://raw.githubusercontent.com/corgan2222/lovelace-ps-export-bridge-card/main/docs/screenshots/card-header.png?v=0.10.0-20261207" width="800" alt="Header card" /></p>

### Live, temperatures, storage

`custom:ps-export-bridge-live-card`, `custom:ps-export-bridge-temperatures-card`, `custom:ps-export-bridge-storage-card`: one box of the page each, with
the last three hours as a curve. `custom:ps-export-bridge-cpu-card` adds the CPU cores and power rails once "Extended values" is
on in PS Export Bridge.

<table>
  <tr>
    <td><img src="https://raw.githubusercontent.com/corgan2222/lovelace-ps-export-bridge-card/main/docs/screenshots/card-live.png?v=0.10.0-20261207" alt="Live card" /></td>
    <td><img src="https://raw.githubusercontent.com/corgan2222/lovelace-ps-export-bridge-card/main/docs/screenshots/card-temperatures.png?v=0.10.0-20261207" alt="Temperatures card" /></td>
    <td><img src="https://raw.githubusercontent.com/corgan2222/lovelace-ps-export-bridge-card/main/docs/screenshots/card-storage.png?v=0.10.0-20261207" alt="Storage card" /></td>
  </tr>
  <tr>
    <td align="center">Live</td>
    <td align="center">Temperatures</td>
    <td align="center">Storage</td>
  </tr>
</table>

### Games table

`custom:ps-export-bridge-play-time-card` and `custom:ps-export-bridge-trophies-card`: every game with platform, trophy progress, trophies by
grade, the latest trophy, play time, sessions and when it was last played. Filters for the platform and the
progress sit on top; a click on a column sorts.

<p align="center"><img src="https://raw.githubusercontent.com/corgan2222/lovelace-ps-export-bridge-card/main/docs/screenshots/card-play-time.png?v=0.10.0-20261207" width="900" alt="Games table" /></p>

A click on a game opens its trophies, with the date each was earned and how many players have it.

<p align="center"><img src="https://raw.githubusercontent.com/corgan2222/lovelace-ps-export-bridge-card/main/docs/screenshots/card-trophy-list.png?v=0.10.0-20261207" width="900" alt="The trophies of a game" /></p>

<details>
<summary><b>📱 The same table on a narrow screen</b></summary>
<p align="center"><img src="https://raw.githubusercontent.com/corgan2222/lovelace-ps-export-bridge-card/main/docs/screenshots/card-play-time-narrow.png?v=0.10.0-20261207" width="420" alt="Games table, narrow" /></p>
</details>

### Games

`custom:ps-export-bridge-games-card`: a short list of games with play time and trophy progress, sorted by last played, progress
or play time.

<p align="center"><img src="https://raw.githubusercontent.com/corgan2222/lovelace-ps-export-bridge-card/main/docs/screenshots/card-games.png?v=0.10.0-20261207" width="480" alt="Games card" /></p>

### Trophy history

`custom:ps-export-bridge-trophy-history-card`: the latest trophies with their icons, also while the PS5 is off.

<p align="center"><img src="https://raw.githubusercontent.com/corgan2222/lovelace-ps-export-bridge-card/main/docs/screenshots/card-trophy-history.png?v=0.10.0-20261207" width="480" alt="Trophy history card" /></p>

### Dashboard

`custom:ps-export-bridge-dashboard-card`: all of it as one page, for a view of type `panel`. Every box can be turned off.

<details>
<summary><b>📜 The whole dashboard card</b></summary>
<p align="center"><img src="https://raw.githubusercontent.com/corgan2222/lovelace-ps-export-bridge-card/main/docs/screenshots/dashboard.png?v=0.10.0-20261207" width="900" alt="The dashboard card" /></p>
</details>

## 🖥️ GTA VI from a PC

The [integration](https://github.com/corgan2222/ha-ps-export-bridge#from-a-pc) also works for a PC: the mod
[Vice Lights](https://github.com/corgan2222/vice-lights) sends your way to 100 % and what happens in the game right now,
to a device of its own, "GTA VI". The cards above are for the PS5. For GTA VI, take Home Assistant's own tile cards:

<table>
  <tr>
    <td><img src="https://raw.githubusercontent.com/corgan2222/ha-ps-export-bridge/main/docs/screenshots/gta6-pc-live.png?v=0.10.0-20261223" width="420" alt="GTA VI right now on a dashboard: PC, Lucia, health, engine, wanted level, speed, cash" /></td>
    <td><img src="https://raw.githubusercontent.com/corgan2222/ha-ps-export-bridge/main/docs/screenshots/gta6-pc-progress.png?v=0.10.0-20261223" width="420" alt="The 100 % checklist on a dashboard: overall, story, activities, discovery and the counters" /></td>
  </tr>
  <tr>
    <td align="center">What happens right now</td>
    <td align="center">The way to 100 %</td>
  </tr>
</table>

```yaml
type: tile
entity: sensor.ps_export_bridge_gta6_overall
name: Overall
color: pink
features:
  - type: bar-gauge
```

## 📥 Installing

**With the PS Export Bridge integration: nothing to do.** It brings the cards along and loads them on every dashboard.

**With MQTT only:**

1. In HACS add `https://github.com/corgan2222/lovelace-ps-export-bridge-card` as a custom repository (category Dashboard) and download
   it. Or copy `ps-export-bridge-card.js` to `config/www/` and add `/local/ps-export-bridge-card.js?v=0.10.1` under *Settings → Dashboards →
   Resources* as a JavaScript module; raise the `v` after copying a newer file.
2. Open a dashboard, **Add card**, search for "PS Export Bridge".

## ⚙️ Options

Every card has a visual editor, so none of this has to be typed. The same options in YAML:

<table>
  <tr>
    <td><img src="https://raw.githubusercontent.com/corgan2222/lovelace-ps-export-bridge-card/main/docs/screenshots/editor-compact-plus.jpg?v=0.10.0-20261207" alt="The editor of the compact plus card" /></td>
    <td><img src="https://raw.githubusercontent.com/corgan2222/lovelace-ps-export-bridge-card/main/docs/screenshots/editor-dashboard.jpg?v=0.10.0-20261207" alt="The editor of the dashboard card" /></td>
  </tr>
  <tr>
    <td align="center">Compact plus: the device, what happens while the PS5 is off, the blocks</td>
    <td align="center">Dashboard: the account, the boxes, columns, games and platforms</td>
  </tr>
</table>

| Option | Values | What it does | Cards |
|---|---|---|---|
| `device` | a device | The PS5. Offers the PS Export Bridge device from MQTT and from the integration. | all |
| `prefix` | text, default `ps5` | The start of the entity IDs, used when no `device` is set. `ps_export_bridge` for the integration. | all |
| `off` | `keep`, `hide`, `shrink` | While the PS5 is off: show the last values, hide the card, or shrink it to one line. | `keep` and `shrink` for the dashboard and its boxes (live, temperatures, CPU, storage); compact, compact plus and now playing only offer `hide` |
| `idle` | `last`, `hide` | While no game runs: show the last game, or hide the box. | now playing, dashboard |
| `fps_minutes` | `10`, `30`, `60`, `180` | How much time the frame rate curve covers. | now playing, dashboard |
| `parts` | `id`, `run`, `today`, `total`, `trophies`, `latest`, `fps`, `curve` | The parts of the card. | now playing |
| `blocks` | `temps`, `storage` | The blocks below the row. | compact plus |
| `sections` | `now`, `live`, `temps`, `cpu`, `storage`, `games`, `history` | The boxes of the page. | dashboard |
| `columns` | `platform`, `trophies`, `grades`, `last`, `played`, `sessions`, `lastp` | The columns of the games table. | play time, trophies, dashboard |
| `games` | game entities (`image.…_game_…`) | The games in the table. | play time, trophies, dashboard |
| `platforms` | `PS5`, `PS4`, `PS3` | The platforms shown. | play time, trophies, games, trophy history, dashboard |
| `trophy_sort` | `progress`, `recent`, `name` | The order the table starts in. | play time, trophies, dashboard |
| `sort` | `recent`, `progress`, `played` | The order of the list. | games |
| `count` | a number | How many entries: up to 50 games, up to 10 trophies. | games, trophy history |
| `title` | text | Another heading. | games, trophy history |
| `account` | `mqtt`, `integration`, `none` | Where the account in the header comes from: PS Export Bridge, Home Assistant's PlayStation Network integration, or not shown. | header, dashboard |
| `psn_device` | a device | The device of the PlayStation Network integration, for `account: integration`. | header, dashboard |

**Every list has a mode.** `parts`, `blocks`, `sections`, `columns`, `games` and `platforms` each come with
`<list>_mode`: `only` shows the listed entries, `except` shows all but them. An empty list shows everything.

```yaml
type: custom:ps-export-bridge-now-playing-card
device: 0123456789abcdef0123456789abcdef
idle: hide
parts_mode: except
parts: [id, curve]
```

```yaml
type: custom:ps-export-bridge-trophies-card
prefix: ps_export_bridge
platforms_mode: only
platforms: [PS5]
columns_mode: except
columns: [sessions, lastp]
trophy_sort: recent
```

The cards speak English and German, as Home Assistant's language is set. Dates follow your profile.

`examples/dashboard.json` is a ready dashboard with three views: the dashboard card, the same data with built-in
cards only, and the single cards. Paste it into a dashboard's raw configuration editor.

## 🧰 For developers

`npm install && npm run lint && npm test` runs ESLint and the tests, as the CI does.

```sh
node tests/test-cards.mjs          # formatting, the only/except rule of the lists, the texts in both languages, the version; no browser
node tools/card-shots.mjs http://<ps5-ip>:9161 docs/screenshots   # these screenshots, without Home Assistant
```

The screenshot tool makes the entities from what PS Export Bridge answers and draws the cards in headless Chrome; the
PS5's address never shows. A third argument `variety` draws the cards with other games.

## 🧩 The family

| Project | What it is |
|---|---|
| [ps-export-bridge](https://github.com/corgan2222/ps-export-bridge) | The payload on the PS5, with its web page |
| [ha-ps-export-bridge](https://github.com/corgan2222/ha-ps-export-bridge) | The Home Assistant integration, for a PS5 and for GTA VI on a PC; brings these cards along |
| **lovelace-ps-export-bridge-card** (this one) | The dashboard cards for the PS5 |
| [vice-lights](https://github.com/corgan2222/vice-lights) | The mod for GTA VI on a PC: sends the game's values, and lights up PC and room |

## 📄 Licence

GPL-3.0-or-later. See [LICENSE](https://github.com/corgan2222/lovelace-ps-export-bridge-card/blob/main/LICENSE).
