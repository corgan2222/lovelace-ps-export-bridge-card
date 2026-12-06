<p align="center">
  <img src="./docs/logo.png" width="120" alt="ha_ps5_cards" />
</p>
<h1 align="center">ha_ps5_cards</h1>

<p align="center"><b>Dashboard cards for a PS5 in Home Assistant.</b><br>
For the entities of <a href="https://github.com/corgan2222/ps5-ha">ps5-ha</a>, over MQTT or the
<a href="https://github.com/corgan2222/ha_ps5">ha_ps5</a> integration. One file, no build step, no other card needed.</p>

<p align="center">
  <img src="https://img.shields.io/badge/Home%20Assistant-dashboard%20cards-18bcf2?logo=homeassistant&logoColor=white" alt="Home Assistant dashboard cards" />
  <img src="https://img.shields.io/badge/HACS-custom%20repository-41bdf5" alt="HACS" />
  <img src="https://img.shields.io/badge/license-GPL--3.0-8b5cf6" alt="GPL-3.0" />
</p>

<p align="center">
  <img src="./docs/screenshots/dashboard-top.png" width="900" alt="The dashboard card with a running game" />
</p>

## 🃏 The cards

Thirteen cards, from one row to a whole page. Each takes the running game's art as its background.

### Compact

`custom:ps5-compact-card`: the running game in one row with four gauges: frame rate, GPU power, CPU load and
total power.

<p align="center"><img src="./docs/screenshots/compact-hogwarts-legacy.png" width="640" alt="Compact card" /></p>

### Compact plus

`custom:ps5-compact-plus-card`: the compact row, and below it the temperatures and the drives as slim bars. Either
block can be turned off.

<p align="center"><img src="./docs/screenshots/compact-plus-saros.png" width="640" alt="Compact plus card" /></p>

### Now playing

`custom:ps5-now-playing-card`: the running game with play time, trophy progress, the latest trophy and the frame
rate with its curve. Every part can be turned off. While no game runs it shows the last one, or hides.

<table>
  <tr>
    <td><img src="./docs/screenshots/card-now-playing.png" alt="Now playing, Grand Theft Auto VI" /></td>
    <td><img src="./docs/screenshots/now-playing-god-of-war-ragnarok.png" alt="Now playing, God of War Ragnarök" /></td>
  </tr>
  <tr>
    <td><img src="./docs/screenshots/now-playing-hogwarts-legacy.png" alt="Now playing, Hogwarts Legacy" /></td>
    <td><img src="./docs/screenshots/now-playing-saros.png" alt="Now playing, Saros" /></td>
  </tr>
</table>

### Header

`custom:ps5-header-card`: the console with model, firmware, uptime and address, and the PlayStation Network account
with level and trophies.

<p align="center"><img src="./docs/screenshots/card-header.png" width="800" alt="Header card" /></p>

### Live, temperatures, storage

`custom:ps5-live-card`, `custom:ps5-temperatures-card`, `custom:ps5-storage-card`: one box of the page each, with
the last three hours as a curve. `custom:ps5-cpu-card` adds the CPU cores and power rails once "Extended values" is
on in ps5-ha.

<table>
  <tr>
    <td><img src="./docs/screenshots/card-live.png" alt="Live card" /></td>
    <td><img src="./docs/screenshots/card-temperatures.png" alt="Temperatures card" /></td>
    <td><img src="./docs/screenshots/card-storage.png" alt="Storage card" /></td>
  </tr>
  <tr>
    <td align="center">Live</td>
    <td align="center">Temperatures</td>
    <td align="center">Storage</td>
  </tr>
</table>

### Games table

`custom:ps5-play-time-card` and `custom:ps5-trophies-card`: every game with platform, trophy progress, trophies by
grade, the latest trophy, play time, sessions and when it was last played. Filters for the platform and the
progress sit on top; a click on a column sorts.

<p align="center"><img src="./docs/screenshots/card-play-time.png" width="900" alt="Games table" /></p>

A click on a game opens its trophies, with the date each was earned and how many players have it.

<p align="center"><img src="./docs/screenshots/card-trophy-list.png" width="900" alt="The trophies of a game" /></p>

<details>
<summary><b>📱 The same table on a narrow screen</b></summary>
<p align="center"><img src="./docs/screenshots/card-play-time-narrow.png" width="420" alt="Games table, narrow" /></p>
</details>

### Games

`custom:ps5-games-card`: a short list of games with play time and trophy progress, sorted by last played, progress
or play time.

<p align="center"><img src="./docs/screenshots/card-games.png" width="480" alt="Games card" /></p>

### Trophy history

`custom:ps5-trophy-history-card`: the latest trophies with their icons, also while the console is off.

<p align="center"><img src="./docs/screenshots/card-trophy-history.png" width="480" alt="Trophy history card" /></p>

### Dashboard

`custom:ps5-dashboard-card`: all of it as one page, for a view of type `panel`. Every box can be turned off.

<details>
<summary><b>📜 The whole dashboard card</b></summary>
<p align="center"><img src="./docs/screenshots/dashboard.png" width="900" alt="The dashboard card" /></p>
</details>

## 📥 Installing

**With the ha_ps5 integration: nothing to do.** It brings the cards along and loads them on every dashboard.

**With MQTT only:**

1. In HACS add `https://github.com/corgan2222/ha_ps5_cards` as a custom repository (category Dashboard) and download
   it. Or copy `ps5-cards.js` to `config/www/` and add `/local/ps5-cards.js?v=0.9.2` under *Settings → Dashboards →
   Resources* as a JavaScript module; raise the `v` after copying a newer file.
2. Open a dashboard, **Add card**, search for "PS5".

## ⚙️ Options

Every card has a visual editor, so none of this has to be typed. The same options in YAML:

<table>
  <tr>
    <td><img src="./docs/screenshots/editor-compact-plus.jpg" alt="The editor of the compact plus card" /></td>
    <td><img src="./docs/screenshots/editor-dashboard.jpg" alt="The editor of the dashboard card" /></td>
  </tr>
  <tr>
    <td align="center">Compact plus: the device, what happens while the console is off, the blocks</td>
    <td align="center">Dashboard: the account, the boxes, columns, games and platforms</td>
  </tr>
</table>

| Option | Values | What it does | Cards |
|---|---|---|---|
| `device` | a device | The PS5. Offers the ps5-ha device from MQTT and from ha_ps5. | all |
| `prefix` | text, default `ps5` | The start of the entity IDs, used when no `device` is set. `ha_ps5` for the integration. | all |
| `off` | `keep`, `hide`, `shrink` | While the console is off: show the last values, hide the card, or shrink it to one line. | `keep` and `shrink` for the dashboard and its boxes (live, temperatures, CPU, storage); compact, compact plus and now playing only offer `hide` |
| `idle` | `last`, `hide` | While no game runs: show the last game, or hide the box. | now playing, dashboard |
| `fps_minutes` | `10`, `30`, `60`, `180` | How much time the frame rate curve covers. | now playing, dashboard |
| `parts` | `id`, `run`, `today`, `total`, `trophies`, `latest`, `fps`, `curve` | The parts of the card. | now playing |
| `blocks` | `temps`, `storage` | The blocks below the row. | compact plus |
| `sections` | `now`, `live`, `temps`, `cpu`, `storage`, `games`, `history` | The boxes of the page. | dashboard |
| `columns` | `platform`, `trophies`, `grades`, `last`, `played`, `sessions`, `lastp` | The columns of the games table. | play time, trophies, dashboard |
| `games` | game entities (`image.…_game_…`) | The games in the table. | play time, trophies, dashboard |
| `platforms` | `PS5`, `PS4`, `PS3` | The platforms shown. | play time, trophies, games, trophy history, dashboard |
| `trophy_sort` | `progress`, `recent`, `name` | The order the table starts in. | trophies, dashboard |
| `sort` | `recent`, `progress`, `played` | The order of the list. | games |
| `count` | a number | How many entries: up to 50 games, up to 10 trophies. | games, trophy history |
| `title` | text | Another heading. | games, trophy history |
| `account` | `mqtt`, `integration`, `none` | Where the account in the header comes from: ps5-ha, Home Assistant's PlayStation Network integration, or not shown. | header, dashboard |
| `psn_device` | a device | The device of the PlayStation Network integration, for `account: integration`. | header, dashboard |

**Every list has a mode.** `parts`, `blocks`, `sections`, `columns`, `games` and `platforms` each come with
`<list>_mode`: `only` shows the listed entries, `except` shows all but them. An empty list shows everything.

```yaml
type: custom:ps5-now-playing-card
device: 0123456789abcdef0123456789abcdef
idle: hide
parts_mode: except
parts: [id, curve]
```

```yaml
type: custom:ps5-trophies-card
prefix: ha_ps5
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

```sh
node tests/test-cards.mjs          # time and date formatting, without a browser
node tests/test_cards_listed.js    # the only/except rule of the lists
node tools/card-shots.mjs http://<console-ip>:9161 docs/screenshots   # these screenshots, without Home Assistant
```

The screenshot tool makes the entities from what ps5-ha answers and draws the cards in headless Chrome; the
console's address never shows. A third argument `variety` draws the cards with other games.

## 🧩 The family

| Project | What it is |
|---|---|
| [ps5-ha](https://github.com/corgan2222/ps5-ha) | The payload on the console, with its web page |
| [ha_ps5](https://github.com/corgan2222/ha_ps5) | The Home Assistant integration; brings these cards along |
| **ha_ps5_cards** (this one) | The dashboard cards |

## 📄 Licence

GPL-3.0-or-later. See [LICENSE](LICENSE).
