<p align="center">
  <img src="./docs/logo.png" width="120" alt="ha_ps5_cards" />
</p>
<h1 align="center">ha_ps5_cards</h1>

<p align="center"><b>Dashboard cards for a jailbroken PS5 in Home Assistant.</b><br>
For the entities of <a href="https://github.com/corgan2222/ps5-ha">ps5-ha</a>, over MQTT or the
<a href="https://github.com/corgan2222/ha_ps5">ha_ps5</a> integration. One file, no build step, no other card needed.</p>

<p align="center">
  <img src="https://img.shields.io/badge/Home%20Assistant-dashboard%20cards-18bcf2?logo=homeassistant&logoColor=white" alt="Home Assistant dashboard cards" />
  <img src="https://img.shields.io/badge/HACS-custom%20repository-41bdf5" alt="HACS" />
  <img src="https://img.shields.io/badge/license-GPL--3.0-8b5cf6" alt="GPL-3.0" />
</p>

<p align="center">
  <img src="./docs/screenshots/cards.png" width="900" alt="The cards" />
</p>

## 🃏 The cards

| Card | Shows |
|---|---|
| `custom:ps5-dashboard-card` | The whole page in one card: header, now playing, live values, temperatures, storage, games with trophies. For a view of type `panel`. |
| `custom:ps5-compact-card` | The running game in one row with four gauges: frame rate, GPU power, CPU load, total power. |
| `custom:ps5-compact-plus-card` | The compact row, and below it the temperatures and the drives as slim bars. |
| `custom:ps5-now-playing-card` | The running game with its art, play time, trophy progress, latest trophy and frame rate. The last game while none runs. |
| `custom:ps5-header-card` | The console with uptime and address, and the PlayStation Network account. |
| `custom:ps5-live-card`, `ps5-temperatures-card`, `ps5-cpu-card`, `ps5-storage-card` | One box of the dashboard each. |
| `custom:ps5-play-time-card`, `ps5-trophies-card`, `ps5-games-card` | The games: play time, trophy progress, the trophy list of a game on a click. |
| `custom:ps5-trophy-history-card` | The latest trophies with icons, also while the console is off. |

<p align="center">
  <img src="./docs/screenshots/compact-plus.png" width="520" alt="Compact plus" /><br>
  <img src="./docs/screenshots/now-playing.png" width="520" alt="Now playing" />
</p>

<details>
<summary><b>📜 The whole dashboard card</b></summary>
<p align="center"><img src="./docs/screenshots/dashboard.png" width="900" alt="The dashboard card" /></p>
</details>

<details>
<summary><b>📱 The games on a narrow screen</b></summary>
<p align="center"><img src="./docs/screenshots/games-narrow.png" width="420" alt="Games, narrow" /></p>
</details>

## 📥 Installing

**With the ha_ps5 integration: nothing to do.** It brings the cards along and loads them on every dashboard.

**With MQTT only:**

1. In HACS add `https://github.com/corgan2222/ha_ps5_cards` as a custom repository (category Dashboard) and download
   it. Or copy `ps5-cards.js` to `config/www/` and add `/local/ps5-cards.js?v=0.9.2` under *Settings → Dashboards →
   Resources* as a JavaScript module; raise the `v` after copying a newer file.
2. Open a dashboard, **Add card**, search for "PS5".

## ⚙️ Options

Every card has a visual editor.

- **`device`** picks the console. Without it `prefix` (default `ps5`), the start of the entity IDs, applies; the
  ha_ps5 integration's entities start with `ha_ps5`.
- **Lists** (boxes, columns, games, platforms, parts) each have a mode: *show only the ticked ones* or *show all
  except the ticked ones*.
- **`off`** says what a card does while the console is off: keep the last values, hide, or shrink to one line.
- The cards speak English and German, as Home Assistant's language is set. Dates follow your profile.

`examples/dashboard.json` is a ready dashboard with three views: the dashboard card, the same data with built-in
cards only, and the single cards. Paste it into a dashboard's raw configuration editor.

## 🧰 For developers

```sh
node tests/test-cards.mjs          # time and date formatting, without a browser
node tests/test_cards_listed.js    # the only/except rule of the lists
node tools/card-shots.mjs http://<console-ip>:9161 docs/screenshots   # these screenshots, without Home Assistant
```

The screenshot tool makes the entities from what ps5-ha answers and draws the cards in headless Chrome; the
console's address never shows.

## 🧩 The family

| Project | What it is |
|---|---|
| [ps5-ha](https://github.com/corgan2222/ps5-ha) | The payload on the console, with its web page |
| [ha_ps5](https://github.com/corgan2222/ha_ps5) | The Home Assistant integration; brings these cards along |
| **ha_ps5_cards** (this one) | The dashboard cards |

## 📄 Licence

GPL-3.0-or-later. See [LICENSE](LICENSE).
