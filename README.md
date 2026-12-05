# Biscuit Cosmos

A standalone HTML5 incremental bakery game. It uses familiar idle-clicker conventions, but its art, interface details, buildings, upgrade names, flavour text, and secrets are original to this project.

## Run

Open `index.html` in a modern browser. No build step, backend, login, or external runtime dependency is required. The main cookie sprite is stored locally at `assets/big-cookie.png`.

## Visual direction

The interface now uses a classic browser-game composition: a large manual-click area on the left, a central production floor with animated rows for the bakery's buildings, and a shop / recipe book on the right. The art direction uses a blue radial stage, dark wood frames, parchment shop rows, thick outlines, and simplified cartoon illustrations. The central cookie and all ten building/helper illustrations are original AI-generated PNG assets with transparent backgrounds, stored locally in `assets/`.

This is an original homage to the incremental-clicker genre, not a feature-for-feature or art/UI copy of Cookie Clicker. It does not use Cookie Clicker's original art, text, music, named characters, or specific Easter eggs.

## Features

- Manual cookie clicking with click feedback, crumb particles, and floating numbers.
- Ten original automatic producers with escalating prices and bulk purchase (×1, ×10, ×100, MAX).
- A central production floor with ten individually coloured rows. Owned producers animate; unowned rows remain as subdued previews.
- Eighteen upgrades including click boosts, global production boosts, and producer-specific bonuses.
- Twenty-four achievements, including hidden discoveries.
- Random Sugar Star event with three possible bonuses.
- Offline production, local autosave, save export/import, and a fresh-batch reset.
- Prestige reset via the Star Oven with permanent Stardust bonuses.
- Sound, reduced-motion, and number-format settings.
- Responsive desktop/mobile layout and pointer/touch controls.

## Building illustrations

The ten building/helper illustrations are transparent PNG files in `assets/buildings/`: `crumb-sprite.png`, `hearth-oven.png`, `sprinkle-cart.png`, `cookie-orchard.png`, `cocoa-quarry.png`, `caramel-lab.png`, `moon-bakery.png`, `nebula-mill.png`, `dream-conveyor.png`, and `star-foundry.png`. The same art is reused in the shop rows and the animated production lanes so each building has a consistent identity.

## Save data

Save data is stored locally in `localStorage` under `biscuit-cosmos-save-v1`. Export a JSON backup from the Stats tab before clearing browser data.

## Verification

The revised building art was exercised in headless Chromium using the actual HTML/CSS/JS with local asset requests served to the test page (the sandbox blocks direct `file://` navigation). Verified: all ten building images load with non-zero natural dimensions, all ten store rows and production lanes render, a purchase increases the building count and activates its production lane, manual clicking registers, the three language modes still translate the store and upgrade names, and there is no horizontal overflow at 390px. No JavaScript page errors were reported.

This is a polished playable prototype, not a final Poki submission. It still needs hands-on testing on real devices, game-economy balancing, accessibility review, and any platform-specific SDK integration required for a later release.


## Languages

The interface supports three languages: English (EN), Russian (RU), and German (DE). Use the language selector in the top bar to switch at any time. The selection is saved with the local game progress and restored on the next visit. On a first launch, the game uses the browser language when it is Russian or German; otherwise it starts in English.

The translations include the shop, production buildings, upgrades, achievements, statistics, settings, news quotes, notifications, prestige flow, and accessibility labels. Number formatting and large-number suffixes follow the selected language.

## Poki build preparation

The project includes `poki-bridge.js`, which loads the official Poki HTML5 SDK and wires `gameLoadingFinished`, first-input `gameplayStart`, pause/visibility `gameplayStop`, and `commercialBreak` when returning from pauses. The game continues to run locally if the SDK is unavailable. Sound and the idle tick are paused during an ad. Desktop layout is constrained to a proportional 16:9 canvas; mobile keeps its responsive portrait layout.

For upload, use the `Biscuit-Cosmos-Poki-Build` folder in the Poki Inspector. The Inspector checks the real SDK, scale behavior, mobile/tablet support, and external-resource warnings. The local mock tests are not a substitute for this platform check.

## Publishing preparation

The `Biscuit-Cosmos-Poki-Build` folder is the clean web build for Poki Inspector. It contains only the game entry point, runtime scripts, stylesheet, and local art assets. The official Poki SDK is loaded from Poki's CDN at runtime; if the SDK is unavailable outside Poki, local gameplay still works.

Before accepting Poki for Developers terms or submitting a build, have a parent/guardian review the agreement and the rights you grant for testing. The terms include warranties that you have permission to distribute all third-party materials in the game. Do not enter inaccurate account details or share account passwords.

Responsive fix: 3-column landscape grid preserved at 836x470 and 640x360; store no longer wraps beneath the other panels.

Responsive v3: desktop and landscape use a single three-column grid; the shop and production lists scroll inside their own panels. At 640x360 the cookie stays centered in the bakery panel. No visual assets or gameplay systems were changed.
