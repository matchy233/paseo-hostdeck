# Hostdeck Brand & Logo Guide

## Concept

Two stacked rounded host blades mirror **Hostdeck**'s (plugin id `host-monitor`) multi-host sidebar rows. Each blade pairs a circular host identity dot with a capsule utilization meter inside concentric rounded geometry (`rx=21` outer, `10` wall, `rx=11` inner; symmetric `14` inner margins).

## File Manifest

| File | Use |
| --- | --- |
| `assets/icon.png` | Official Paseo plugin store icon (512 × 512 PNG, wired in `paseo-plugin.json`) |
| `assets/icon.svg` | Master full-bleed vector source for `assets/icon.png` |
| `assets/logo/symbol-color.svg` | Standalone color symbol for light surfaces |
| `assets/logo/symbol-color-dark.svg` | Standalone color symbol for dark surfaces |
| `assets/logo/symbol-black.svg` | One-color black mark (`#000000`) |
| `assets/logo/symbol-white.svg` | One-color reversed white mark (`#FFFFFF`, wall thinned from `10` to `9` for irradiation) |
| `assets/logo/symbol-mono-violet.svg` | One-color Matchy Violet mark (`#8739EF`) |
| `assets/logo/symbol-small.svg` | Small-size cut tuned for 16–24 px surfaces |
| `assets/logo/lockup-horizontal-light.svg` | Horizontal symbol + outlined wordmark for light backgrounds |
| `assets/logo/lockup-horizontal-dark.svg` | Horizontal symbol + outlined wordmark for dark backgrounds |
| `assets/logo/lockup-horizontal-black.svg` | One-color black horizontal lockup |
| `assets/logo/lockup-horizontal-white.svg` | One-color white horizontal lockup |
| `assets/logo/lockup-stacked-light.svg` | Stacked lockup for light backgrounds |
| `assets/logo/lockup-stacked-dark.svg` | Stacked lockup for dark backgrounds |
| `assets/logo/wordmark-black.svg` | Standalone custom-path wordmark (light mode) |
| `assets/logo/wordmark-white.svg` | Standalone custom-path wordmark (dark mode) |
| `assets/logo/favicon.ico` | Multi-size browser favicon (16 / 32 / 48 px) |

All SVGs use expanded compound `<path>` geometry with no `<text>` elements and no external font dependencies.

## Color Palette

| Role | Name | HEX | RGB | CMYK (approx.) |
| --- | --- | --- | --- | --- |
| Tile top | Obsidian Plum Top | `#262238` | `38, 34, 56` | `32, 39, 0, 78` |
| Tile bottom | Obsidian Plum Deep | `#151320` | `21, 19, 32` | `34, 41, 0, 87` |
| Tile flat fallback | Canvas Dark | `#1D1929` | `29, 25, 41` | `29, 39, 0, 84` |
| Dark foreground | Blade Frost | `#ECEAF4` | `236, 234, 244` | `3, 4, 0, 4` |
| Light foreground | Deep Plum Ink | `#241523` | `36, 21, 35` | `0, 42, 3, 86` |
| Host 1 (dark) | Matchy Violet | `#A67DF2` | `166, 125, 242` | `31, 48, 0, 5` |
| Host 1 (light) | Matchy Accent | `#8739EF` | `135, 57, 239` | `44, 76, 0, 6` |
| Host 2 (dark) | Telemetry Emerald | `#35C264` | `53, 194, 100` | `73, 0, 48, 24` |
| Host 2 (light) | Telemetry Green | `#299F51` | `41, 159, 81` | `74, 0, 49, 38` |

## Clear Space & Minimum Sizes

- **Clear space:** keep at least `1×` the height of one host blade (`76` units on the 256 grid, ~30% of symbol width) clear on all sides of the standalone symbol or lockup.
- **Minimum sizes:**
  - `assets/icon.png` / `symbol-small.svg`: **16 px**
  - Standard standalone symbol: **24 px**
  - Horizontal lockup: **120 px** wide
  - Stacked lockup: **88 px** wide

## Usage & Don'ts

- Use `assets/icon.png` for Paseo plugin store listings and square avatars (Paseo applies rounded-corner clipping automatically).
- On light backgrounds, prefer `symbol-color.svg` / `lockup-horizontal-light.svg` (which use higher-contrast `#8739EF` and `#299F51`).
- Do not stretch, rotate, add drop shadows or glows, recolor individual letters, or swap the wordmark to an unoutlined system font.
