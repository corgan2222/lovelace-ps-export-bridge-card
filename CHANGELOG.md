# Changelog

## 0.10.1

Texts say PS5 instead of console.

## 0.10.0

The project is now called PS Export Bridge.

- The file is `ps-export-bridge-card.js` (was `ps5-cards.js`). A manual install changes the resource URL to
  `/local/ps-export-bridge-card.js?v=0.10.0`.
- All 13 card types are renamed: `custom:ps5-<x>-card` becomes `custom:ps-export-bridge-<x>-card`. Change the `type`
  of every card in your dashboards. The card picker lists them as "PS Export Bridge <x>".
- The device picker offers the devices of the `ps_export_bridge` integration (was `ha_ps5`). The MQTT filter is
  unchanged, and so is the default prefix `ps5`.
- Repository: `corgan2222/lovelace-ps-export-bridge-card`.
- Development: ESLint, a CI workflow (lint, tests, HACS validation, actionlint), a release drafter and Dependabot.

## 0.9.3

- `setConfig` rejects list options that are no list, the picker finds the console's prefix, more-info needs an entity
  and the CPU card says what it needs.
- `ago` shows no "60 min" or "24 h", and yesterday is the calendar day. `fmtDate` returns blank for an invalid date.
- Duplicate and unused text keys, the unused icon and the `show_fps` option are removed. The offline bar says the PS5 is off.
- The device prefix is cached per registry object and the date formatter per locale and time zone.
- The dashboard resets sort, filters and opened games when `trophy_sort` changes.
- The tests check text key parity, the version in the README and the list rule in one file.
