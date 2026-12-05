# Poki submission notes for Biscuit Cosmos

This folder is an HTML5 build intended for the Poki Inspector.

## What is included
- `index.html` entry point
- Local CSS, JavaScript, and PNG assets
- `poki-bridge.js` loading the official Poki HTML5 SDK and wiring lifecycle events
- English, Russian, and German localization

## Poki SDK behavior
- `gameLoadingFinished()` is called after initial rendering and image loading.
- `gameplayStart()` is called on the first meaningful gameplay action (cookie click, valid building/upgrade purchase, or Sugar Star pickup).
- `gameplayStop()` is called when a settings/prestige modal opens, the page is hidden, or the page exits.
- `commercialBreak()` is called when returning from a pause, before gameplay resumes.
- If the Poki SDK cannot load outside Poki, the game continues locally without platform events.
- Sound is suspended during an ad; the idle tick is paused during the ad.

## Next steps
1. Open the Poki Inspector: https://inspector.poki.dev/
2. Drag the `Biscuit-Cosmos-Poki-Build` folder (the folder containing `index.html`) into the Inspector.
3. Review all QA modules, the SDK Event Log, warnings, and scaling tests.
4. Test desktop, mobile, and tablet using the Inspector's device modes and a real phone.
5. Do not request a playtest until the Inspector issues have been addressed.

Poki for Developers upload is a testing stage, not automatic publication. Poki decides whether to run playtests and whether a later partnership is offered.
