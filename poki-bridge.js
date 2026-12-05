/* Poki HTML5 SDK bridge.
 * Works with Poki's SDK when hosted on Poki and falls back gracefully in local builds.
 */
(() => {
  'use strict';

  const SDK_URL = 'https://game-cdn.poki.com/scripts/v2/poki-sdk.js';
  let sdkLoadPromise = null;
  let sdkInitPromise = null;
  let loadingFinished = false;
  let gameplayIntent = false;
  let gameplayStartedOnce = false;
  let gameplayActive = false;
  let paused = false;
  let adActive = false;
  let resumePromise = null;

  function loadSdkScript() {
    if (window.PokiSDK) return Promise.resolve(true);
    if (sdkLoadPromise) return sdkLoadPromise;

    sdkLoadPromise = new Promise(resolve => {
      let settled = false;
      const finish = value => {
        if (settled) return;
        settled = true;
        resolve(Boolean(value || window.PokiSDK));
      };

      const script = document.createElement('script');
      script.src = SDK_URL;
      script.async = true;
      script.onload = () => finish(true);
      script.onerror = () => finish(false);
      document.head.appendChild(script);
      window.setTimeout(() => finish(false), 5000);
    });

    return sdkLoadPromise;
  }

  function getSdk() {
    return window.PokiSDK || null;
  }

  function callSdk(method, ...args) {
    const sdk = getSdk();
    if (!sdk || typeof sdk[method] !== 'function') return undefined;
    try {
      return sdk[method](...args);
    } catch (error) {
      console.warn(`Poki SDK ${method} failed; continuing without platform integration.`, error);
      return undefined;
    }
  }

  function initializeSdk() {
    if (sdkInitPromise) return sdkInitPromise;
    sdkInitPromise = loadSdkScript().then(async () => {
      const sdk = getSdk();
      if (sdk && typeof sdk.init === 'function') {
        try {
          await sdk.init();
        } catch (error) {
          console.warn('Poki SDK initialization failed; the game will continue.', error);
        }
      }
      return Boolean(getSdk());
    }).catch(() => false);
    return sdkInitPromise;
  }

  function waitForInitialAssets() {
    const images = Array.from(document.images);
    return Promise.all(images.map(image => {
      if (image.complete) return Promise.resolve();
      return new Promise(resolve => {
        const done = () => resolve();
        image.addEventListener('load', done, { once: true });
        image.addEventListener('error', done, { once: true });
        window.setTimeout(done, 4000);
      });
    }));
  }

  async function gameReady() {
    if (loadingFinished) return;
    await initializeSdk();
    await waitForInitialAssets();
    if (!loadingFinished) {
      callSdk('gameLoadingFinished');
      loadingFinished = true;
    }
  }

  function setAdState(active) {
    adActive = Boolean(active);
    window.dispatchEvent(new CustomEvent('poki:ad-state', {
      detail: { active: adActive }
    }));
  }

  function startNow() {
    if (gameplayActive || paused || document.hidden) return;
    callSdk('gameplayStart');
    gameplayActive = true;
    gameplayStartedOnce = true;
  }

  async function start() {
    if (gameplayActive || paused || document.hidden) return;
    gameplayIntent = true;
    await gameReady();
    if (!gameplayActive && !paused && !document.hidden) startNow();
  }

  function pause() {
    paused = true;
    if (gameplayActive) {
      callSdk('gameplayStop');
      gameplayActive = false;
    }
  }

  async function resume() {
    if (!gameplayIntent) return;
    if (document.hidden) return;
    if (document.querySelector('dialog[open]')) return;
    if (gameplayActive) return;
    if (resumePromise) return resumePromise;

    paused = false;
    resumePromise = (async () => {
      await gameReady();
      if (document.hidden || document.querySelector('dialog[open]')) return;
      if (!gameplayStartedOnce) {
        startNow();
        return;
      }

      // A commercial break is only signalled when returning from a real pause.
      const sdk = getSdk();
      if (sdk && typeof sdk.commercialBreak === 'function') {
        setAdState(true);
        try {
          await Promise.resolve(sdk.commercialBreak());
        } catch (error) {
          console.warn('Poki commercial break failed; resuming gameplay.', error);
        } finally {
          setAdState(false);
        }
      }

      if (!document.hidden && !document.querySelector('dialog[open]')) {
        startNow();
      }
    })().finally(() => {
      resumePromise = null;
    });

    return resumePromise;
  }

  function stopForPageExit() {
    pause();
  }

  window.addEventListener('pagehide', stopForPageExit);
  window.addEventListener('beforeunload', stopForPageExit);

  window.PokiBridge = Object.freeze({
    gameReady,
    start,
    pause,
    resume,
    isAdActive: () => adActive,
    sdkAvailable: () => Boolean(getSdk())
  });

  // Initialize SDK early, but never block the game if the SDK cannot load.
  initializeSdk();
})();
