import { chromium } from 'playwright';
import fs from 'node:fs/promises';

const OUT = 'screenshots';
const KEY = 'biscuit-cosmos-save-v1';
const BUILD_URL = 'http://127.0.0.1:4173/';

const cases = [
  {
    file: 'biscuit-01-early.png',
    name: 'Early game',
    save: {
      cookies: 42, totalBaked: 105, runBaked: 105, manualBaked: 105, clicks: 105,
      buildings: { crumbSprites: 1 },
      upgrades: ['brassThimble'],
      achievements: ['firstCrumb', 'helpingHands', 'hundredBaked', 'fiftyClicks', 'upgradeOne'],
      sugarStars: 0, starDust: 0, prestigeCount: 0, playSeconds: 95, bestCps: 0.1
    }
  },
  {
    file: 'biscuit-02-mid.png',
    name: 'Mid game',
    save: {
      cookies: 14500, totalBaked: 45000, runBaked: 45000, manualBaked: 550, clicks: 550,
      buildings: { crumbSprites: 12, hearthOvens: 8, sprinkleCarts: 3, cookieOrchards: 1 },
      upgrades: ['brassThimble', 'cinnamonStatic', 'doubleKnead', 'sugarCompass', 'spriteAprons'],
      achievements: ['firstCrumb', 'helpingHands', 'warmWelcome', 'hundredBaked', 'thousandBaked', 'fiftyClicks', 'fiveHundredClicks', 'tenOfOne', 'allRounder', 'sugarCatch', 'upgradeOne', 'tenThousandBaked'],
      sugarStars: 1, starDust: 0, prestigeCount: 0, playSeconds: 1450, bestCps: 72
    }
  },
  {
    file: 'biscuit-03-late.png',
    name: 'Late game',
    save: {
      cookies: 2250000000, totalBaked: 3100000000, runBaked: 3100000000, manualBaked: 36000, clicks: 18000,
      buildings: {
        crumbSprites: 100, hearthOvens: 80, sprinkleCarts: 60, cookieOrchards: 50,
        cocoaQuarries: 40, caramelLabs: 30, moonBakeries: 20, nebulaMills: 10
      },
      upgrades: [
        'brassThimble', 'cinnamonStatic', 'doubleKnead', 'sugarCompass',
        'spriteAprons', 'ovenWindows', 'cartSprings', 'orchardBees',
        'deepCocoa', 'labCoats', 'moonBoots', 'nebulaSifters',
        'pocketRecipe', 'butterOrbit', 'ovenChorus'
      ],
      achievements: [
        'firstCrumb', 'helpingHands', 'warmWelcome', 'hundredBaked', 'thousandBaked',
        'millionBaked', 'billionBaked', 'fiftyClicks', 'fiveHundredClicks',
        'tenOfOne', 'allRounder', 'sugarCatch', 'upgradeOne', 'upgradeTen', 'oneHour', 'tenThousandBaked',
        'oneHundredBuildings', 'firstMillionPerSecond'
      ],
      sugarStars: 12, starDust: 0, prestigeCount: 0, playSeconds: 12600, bestCps: 12500000
    }
  }
];

const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
await fs.mkdir(OUT, { recursive: true });

try {
  for (const item of cases) {
    const context = await browser.newContext({
      viewport: { width: 1600, height: 900 },
      deviceScaleFactor: 1,
      colorScheme: 'light'
    });

    const page = await context.newPage();
    const save = {
      version: 1,
      ...item.save,
      lastSeen: Date.now() + 60_000,
      settings: {
        sound: false,
        reducedMotion: true,
        fullNumbers: false,
        autosave: false,
        language: 'en'
      },
      secrets: {
        sealTaps: 0,
        thirteen: false,
        tinySpoon: false,
        quietMinute: false,
        nightOwl: false
      },
      clickTimes: []
    };

    await page.addInitScript(({ key, value }) => {
      localStorage.setItem(key, JSON.stringify(value));
    }, { key: KEY, value: save });

    // The Poki SDK is not needed to render authentic gameplay screenshots.
    await page.route('https://game-cdn.poki.com/**', route => route.abort());

    await page.goto(BUILD_URL, { waitUntil: 'networkidle', timeout: 60000 });
    await page.locator('#bigCookie').waitFor({ state: 'visible', timeout: 30000 });
    await page.locator('#buildingList').waitFor({ state: 'visible', timeout: 30000 });
    await page.evaluate(() => document.fonts?.ready);
    await page.waitForTimeout(3200);

    // Dismiss only transient toast notifications so the actual game UI is unobstructed.
    await page.locator('#toastStack').evaluate(node => node.replaceChildren());

    // Keep the original game UI untouched; capture the full 16:9 game viewport.
    await page.screenshot({
      path: `${OUT}/${item.file}`,
      type: 'png',
      fullPage: false,
      animations: 'disabled'
    });

    console.log(`Captured ${item.name}: ${item.file}`);
    await context.close();
  }
} finally {
  await browser.close();
}
