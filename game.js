(() => {
  'use strict';

  const SAVE_KEY = 'biscuit-cosmos-save-v1';
  const OLD_SAVE_KEY = 'biscuit-cosmos-save';
  const MAX_OFFLINE_SECONDS = 8 * 60 * 60;
  const PRESTIGE_THRESHOLD = 1_000_000_000;

  const BUILDINGS = [
    { id: 'crumbSprites', name: 'Crumb Sprites', desc: 'Tiny helpers with tiny aprons.', icon: '✣', baseCost: 15, cps: 0.1, flavor: 'They sweep crumbs into neat little piles.' },
    { id: 'hearthOvens', name: 'Hearth Ovens', desc: 'Warm, reliable and a little chatty.', icon: '♨', baseCost: 100, cps: 0.8, flavor: 'The ovens hum in a very satisfying key.' },
    { id: 'sprinkleCarts', name: 'Sprinkle Carts', desc: 'A rolling cloud of tiny joy.', icon: '✺', baseCost: 1100, cps: 8, flavor: 'A little sugar makes the whole street smile.' },
    { id: 'cookieOrchards', name: 'Cookie Orchards', desc: 'Biscuit trees, carefully pruned.', icon: '♧', baseCost: 12_000, cps: 47, flavor: 'The chocolate chips are always in season.' },
    { id: 'cocoaQuarries', name: 'Cocoa Quarries', desc: 'Mining the good, dark stuff.', icon: '◆', baseCost: 130_000, cps: 260, flavor: 'Geologists call it a delicious deposit.' },
    { id: 'caramelLabs', name: 'Caramel Labs', desc: 'Science has never smelled so sweet.', icon: '⚗', baseCost: 1_400_000, cps: 1400, flavor: 'Please do not lick the beakers.' },
    { id: 'moonBakeries', name: 'Moon Bakeries', desc: 'Low gravity. Extra fluffy dough.', icon: '☾', baseCost: 20_000_000, cps: 7800, flavor: 'The moon has excellent oven space.' },
    { id: 'nebulaMills', name: 'Nebula Mills', desc: 'Grinding stardust into powdered sugar.', icon: '✧', baseCost: 330_000_000, cps: 44_000, flavor: 'Some of that sparkle is probably edible.' },
    { id: 'dreamConveyors', name: 'Dream Conveyors', desc: 'They deliver before you even wish.', icon: '⇢', baseCost: 5_100_000_000, cps: 260_000, flavor: 'Packages arrive in the shape of your dreams.' },
    { id: 'starFoundries', name: 'Star Foundries', desc: 'Forging whole constellations of biscuits.', icon: '✹', baseCost: 75_000_000_000, cps: 1_600_000, flavor: 'The universe runs on a surprisingly old recipe.' }
  ];

  const UPGRADES = [
    { id: 'brassThimble', name: 'Brass Baker’s Thimble', desc: 'Your clicks feel twice as confident.', icon: '♢', cost: 50, type: 'click', value: 2, unlock: s => s.totalBaked >= 20 },
    { id: 'cinnamonStatic', name: 'Cinnamon Static', desc: 'A cozy hum boosts every helper by 15%.', icon: '〰', cost: 250, type: 'global', value: 1.15, unlock: s => s.totalBaked >= 100 },
    { id: 'doubleKnead', name: 'The Double Knead', desc: 'Two hands, twice the cookie.', icon: 'Ⅱ', cost: 900, type: 'click', value: 2, unlock: s => s.clicks >= 30 },
    { id: 'sugarCompass', name: 'Sugar Compass', desc: 'Points every baker toward better batches.', icon: '✥', cost: 4500, type: 'global', value: 1.2, unlock: s => s.totalBaked >= 2500 },
    { id: 'spriteAprons', name: 'Pocket-Sized Aprons', desc: 'Crumb Sprites work twice as neatly.', icon: '⌑', cost: 1200, type: 'building', building: 'crumbSprites', value: 2, unlock: s => s.buildings.crumbSprites >= 10 },
    { id: 'ovenWindows', name: 'Oven Windows', desc: 'Hearth Ovens bake twice as brightly.', icon: '▣', cost: 8500, type: 'building', building: 'hearthOvens', value: 2, unlock: s => s.buildings.hearthOvens >= 10 },
    { id: 'cartSprings', name: 'Bouncy Cart Wheels', desc: 'Sprinkle Carts make twice the rounds.', icon: '◉', cost: 28_000, type: 'building', building: 'sprinkleCarts', value: 2, unlock: s => s.buildings.sprinkleCarts >= 10 },
    { id: 'orchardBees', name: 'Chocolate Bees', desc: 'Cookie Orchards produce twice as much.', icon: '⋆', cost: 120_000, type: 'building', building: 'cookieOrchards', value: 2, unlock: s => s.buildings.cookieOrchards >= 10 },
    { id: 'deepCocoa', name: 'Deep Cocoa Drills', desc: 'Cocoa Quarries double their yield.', icon: '⌁', cost: 700_000, type: 'building', building: 'cocoaQuarries', value: 2, unlock: s => s.buildings.cocoaQuarries >= 10 },
    { id: 'labCoats', name: 'Extra-Long Lab Coats', desc: 'Caramel Labs work twice as fast.', icon: '⚗', cost: 6_000_000, type: 'building', building: 'caramelLabs', value: 2, unlock: s => s.buildings.caramelLabs >= 10 },
    { id: 'moonBoots', name: 'Moon Boots', desc: 'Moon Bakeries bounce twice as high.', icon: '☾', cost: 70_000_000, type: 'building', building: 'moonBakeries', value: 2, unlock: s => s.buildings.moonBakeries >= 10 },
    { id: 'nebulaSifters', name: 'Nebula Sifters', desc: 'Nebula Mills double the stardust flour.', icon: '✧', cost: 1_000_000_000, type: 'building', building: 'nebulaMills', value: 2, unlock: s => s.buildings.nebulaMills >= 10 },
    { id: 'dreamReceipts', name: 'Dream Receipts', desc: 'Dream Conveyors never lose a parcel.', icon: '≋', cost: 14_000_000_000, type: 'building', building: 'dreamConveyors', value: 2, unlock: s => s.buildings.dreamConveyors >= 10 },
    { id: 'starAnvils', name: 'Starlight Anvils', desc: 'Star Foundries double their output.', icon: '✹', cost: 180_000_000_000, type: 'building', building: 'starFoundries', value: 2, unlock: s => s.buildings.starFoundries >= 10 },
    { id: 'pocketRecipe', name: 'Recipe in Your Pocket', desc: 'A permanent 25% boost to all baking.', icon: '▤', cost: 75_000, type: 'global', value: 1.25, unlock: s => s.totalBaked >= 50_000 },
    { id: 'butterOrbit', name: 'Butter Orbit', desc: 'Your clicks gather a soft cosmic glow.', icon: '◌', cost: 900_000, type: 'click', value: 2, unlock: s => s.clicks >= 500 },
    { id: 'ovenChorus', name: 'The Oven Chorus', desc: 'All production rises by 35%.', icon: '♫', cost: 12_000_000, type: 'global', value: 1.35, unlock: s => s.totalBaked >= 8_000_000 },
    { id: 'secretSpoon', name: 'The Very Small Spoon', desc: 'A secret recipe for patient bakers.', icon: '🥄', cost: 13, type: 'global', value: 1.13, unlock: s => s.secrets.tinySpoon === true, hidden: true }
  ];

  const ACHIEVEMENTS = [
    { id: 'firstCrumb', name: 'First Crumb', icon: '✦', desc: 'Bake your first cookie.', test: s => s.totalBaked >= 1 },
    { id: 'helpingHands', name: 'Helping Hands', icon: '✣', desc: 'Hire your first Crumb Sprite.', test: s => s.buildings.crumbSprites >= 1 },
    { id: 'warmWelcome', name: 'Warm Welcome', icon: '♨', desc: 'Light your first Hearth Oven.', test: s => s.buildings.hearthOvens >= 1 },
    { id: 'hundredBaked', name: 'A Hundred Hugs', icon: '♡', desc: 'Bake 100 cookies.', test: s => s.totalBaked >= 100 },
    { id: 'thousandBaked', name: 'A Thousand Smiles', icon: '☼', desc: 'Bake 1,000 cookies.', test: s => s.totalBaked >= 1000 },
    { id: 'millionBaked', name: 'Millionaire Dough', icon: 'M', desc: 'Bake one million cookies.', test: s => s.totalBaked >= 1e6 },
    { id: 'billionBaked', name: 'Cosmic Crumbs', icon: '✧', desc: 'Bake one billion cookies.', test: s => s.totalBaked >= 1e9 },
    { id: 'fiftyClicks', name: 'Happy Tapping', icon: '⌁', desc: 'Click the biscuit 50 times.', test: s => s.clicks >= 50 },
    { id: 'fiveHundredClicks', name: 'Busy Fingers', icon: '✋', desc: 'Click the biscuit 500 times.', test: s => s.clicks >= 500 },
    { id: 'tenOfOne', name: 'A Full Little Team', icon: '10', desc: 'Own 10 of any helper.', test: s => BUILDINGS.some(b => s.buildings[b.id] >= 10) },
    { id: 'allRounder', name: 'A Bit of Everything', icon: '◎', desc: 'Own at least one of five kinds.', test: s => BUILDINGS.filter(b => s.buildings[b.id] > 0).length >= 5 },
    { id: 'sugarCatch', name: 'Sugar Catcher', icon: '✦', desc: 'Catch a Sugar Star.', test: s => s.sugarStars >= 1 },
    { id: 'upgradeOne', name: 'Good Ideas', icon: '♢', desc: 'Buy your first upgrade.', test: s => s.upgrades.length >= 1 },
    { id: 'upgradeTen', name: 'Recipe Collector', icon: '▤', desc: 'Collect 10 upgrades.', test: s => s.upgrades.length >= 10 },
    { id: 'oneHour', name: 'The Long Bake', icon: '◷', desc: 'Spend one hour with your bakery.', test: s => s.playSeconds >= 3600 },
    { id: 'starOven', name: 'A New Constellation', icon: '✹', desc: 'Open the Star Oven.', test: s => s.prestigeCount >= 1 },
    { id: 'secretSeven', name: 'Seven Little Winks', icon: '7', desc: 'Tap the bakery seal seven times.', test: s => s.secrets.sealTaps >= 7, secret: true },
    { id: 'secretThirteen', name: 'Thirteen in a Row', icon: '13', desc: 'Make 13 quick clicks.', test: s => s.secrets.thirteen === true, secret: true },
    { id: 'secretSpoon', name: 'Spoonful of Mystery', icon: '🥄', desc: 'Find the tiny spoon in the recipe book.', test: s => s.secrets.tinySpoon === true, secret: true },
    { id: 'secretQuiet', name: 'A Quiet Minute', icon: '☾', desc: 'Let the bakery work for a whole minute.', test: s => s.secrets.quietMinute === true, secret: true },
    { id: 'tenThousandBaked', name: 'Ten Thousand Treats', icon: '✺', desc: 'Bake 10,000 cookies.', test: s => s.totalBaked >= 10_000 },
    { id: 'oneHundredBuildings', name: 'Busy Little Bakery', icon: '♜', desc: 'Own 100 helpers in total.', test: s => totalBuildings(s) >= 100 },
    { id: 'firstMillionPerSecond', name: 'A Rather Large Oven', icon: '↗', desc: 'Reach 1 million cookies per second.', test: s => calculateCps() >= 1e6 },
    { id: 'nightOwl', name: 'Moonlight Baker', icon: '☾', desc: 'Open the bakery between 2 and 4 a.m.', test: s => s.secrets.nightOwl === true, secret: true }
  ];

  const FLAVOUR_LINES = [
    '“A warm cookie is a tiny hug with chocolate chips.”',
    '“The secret ingredient is giving the dough a compliment.”',
    '“Somewhere, a tiny oven is cheering for you.”',
    '“The stars are just sprinkles that got ambitious.”',
    '“Measure with your heart. Then check the recipe.”',
    '“A little crumb can start a very big story.”',
    '“The universe is expanding. So is this bakery.”',
    '“Please thank your local Crumb Sprite.”',
    '“The moon called. It would like a biscuit.”',
    '“Today’s forecast: partly cloudy, mostly cookie.”'
  ];

  const LOCALES = {
    ru: {
      ui: {
        languageLabel: 'ЯЗЫК', brandTagline: 'САМАЯ СТРАННАЯ МАЛЕНЬКАЯ ПЕКАРНЯ В КОСМОСЕ', recipesTop: 'РЕЦЕПТЫ', badgesTop: 'НАГРАДЫ',
        tickerLabel: 'НОВОСТИ ПЕКАРНИ', bakeryKicker: 'ТВОЯ МАЛЕНЬКАЯ ПЕКАРНЯ', perClickLabel: 'ЗА КЛИК', allTimeLabel: 'ВСЕГО ИСПЕЧЕНО', manualLabel: 'ИСПЕЧЕНО ВРУЧНУЮ', quickClicksLabel: 'БЫСТРЫЕ КЛИКИ',
        floorKicker: 'ПЕКАРНЫЙ ЦЕХ', floorTitle: 'Производство', floorDescription: 'Твои помощники усердно работают.', workshopNote: 'Каждый помощник печёт печенье, пока ты мечтаешь.',
        storeOverline: 'ПЕКАРНЯ', storeTitle: 'МАГАЗИН', buyLabel: 'КУПИТЬ', quantityMax: 'МАКС.', storeTab: 'МАГАЗИН', recipesTabLabel: 'РЕЦЕПТЫ', badgesTabLabel: 'НАГРАДЫ', statsTab: 'СТАТИСТИКА',
        storeSubhead: 'Здания и помощники', storeSubdesc: 'Больше покупок — больше печенья.', upgradeSubhead: 'Свежие идеи', upgradeSubdesc: 'Пусть каждая партия будет лучше.', achievementSubhead: 'Маленькие достижения', achievementSubdesc: 'Секреты прячутся на виду.', statsSubhead: 'История твоей пекарни', statsSubdesc: 'Каждая крошка имеет значение.',
        exportSave: 'ЭКСПОРТ СОХРАНЕНИЯ', importSave: 'ИМПОРТ СОХРАНЕНИЯ', resetSave: 'НАЧАТЬ НОВУЮ ПАРТИЮ', footerBaked: 'ИСПЕЧЕНО С ЛЮБОПЫТСТВОМ', footerNote: 'МАЛЕНЬКАЯ ИГРА ОЧЕНЬ БОЛЬШИХ ЧИСЕЛ.',
        settingsKicker: 'НЕБОЛЬШАЯ НАСТРОЙКА', settingsTitle: 'Настройки пекарни', settingsDesc: 'Устраивайся поудобнее.', motionTitle: 'Плавные эффекты', motionDesc: 'Уменьшить подпрыгивания и блёстки.', numberTitle: 'Формат чисел', numberDesc: 'Показывать полные числа вместо сокращений.', autosaveTitle: 'Автосохранение', autosaveDesc: 'Сохранять пекарню каждые несколько секунд.', settingsDone: 'ГОТОВО',
        prestigeKicker: 'У ВСЕЛЕННОЙ ЕСТЬ НОВАЯ ИДЕЯ', prestigeTitle: 'Открыть Звёздную печь?', confirmPrestige: 'НАЧАТЬ НОВУЮ ПАРТИЮ', prestigeText: 'ЗВЁЗДНАЯ ПЕЧЬ', prestigeLockText: 'ЗАКРЫТО', prestigeDescription: 'Начни новую партию и преврати часть всей своей выпечки в постоянную Звёздную пыль. Здания и обычное печенье обнулятся, а Звёздная пыль, памятные вещи и открытия останутся.', sugarStarLabel: 'САХАРНАЯ<br>ЗВЕЗДА!'
      },
      buildings: {
        crumbSprites: { name: 'Эльфы-крошки', desc: 'Крошечные помощники в крошечных фартуках.', flavor: 'Они аккуратно подметают крошки.' },
        hearthOvens: { name: 'Домашние печи', desc: 'Тёплые, надёжные и немного болтливые.', flavor: 'Печи гудят на очень приятной ноте.' },
        sprinkleCarts: { name: 'Тележки с посыпкой', desc: 'Катящееся облако маленькой радости.', flavor: 'Щепотка сахара заставляет улыбаться всю улицу.' },
        cookieOrchards: { name: 'Бисквитные сады', desc: 'Деревья с печеньем — за ними ухаживают.', flavor: 'Шоколадные капли здесь круглый год.' },
        cocoaQuarries: { name: 'Какао-карьеры', desc: 'Добыча самого вкусного тёмного золота.', flavor: 'Геологи называют это сладким месторождением.' },
        caramelLabs: { name: 'Карамельные лаборатории', desc: 'Наука ещё никогда так вкусно не пахла.', flavor: 'Не облизывай колбы.' },
        moonBakeries: { name: 'Лунные пекарни', desc: 'Слабая гравитация. Особенно пышное тесто.', flavor: 'На Луне отличное место для печей.' },
        nebulaMills: { name: 'Туманностные мельницы', desc: 'Перемалывают звёздную пыль в сахарную пудру.', flavor: 'Возможно, эти искры съедобны.' },
        dreamConveyors: { name: 'Конвейеры снов', desc: 'Доставляют заказ ещё до того, как ты загадал желание.', flavor: 'Посылки прибывают в форме твоих снов.' },
        starFoundries: { name: 'Звёздные литейни', desc: 'Создают целые созвездия из печенья.', flavor: 'Вселенная работает по удивительно старому рецепту.' }
      },
      upgrades: {
        brassThimble: { name: 'Латунный напёрсток пекаря', desc: 'Твои клики становятся вдвое увереннее.' }, cinnamonStatic: { name: 'Корица и статика', desc: 'Уютное гудение усиливает всех помощников на 15%.' }, doubleKnead: { name: 'Двойной замес', desc: 'Две руки — вдвое больше печенья.' }, sugarCompass: { name: 'Сахарный компас', desc: 'Направляет каждого пекаря к лучшим партиям.' }, spriteAprons: { name: 'Крошечные фартуки', desc: 'Эльфы-крошки работают вдвое аккуратнее.' }, ovenWindows: { name: 'Окошки для печей', desc: 'Домашние печи пекут вдвое ярче.' }, cartSprings: { name: 'Пружинные колёса', desc: 'Тележки с посыпкой совершают вдвое больше рейсов.' }, orchardBees: { name: 'Шоколадные пчёлы', desc: 'Бисквитные сады производят вдвое больше.' }, deepCocoa: { name: 'Глубинные какао-буры', desc: 'Какао-карьеры удваивают добычу.' }, labCoats: { name: 'Очень длинные халаты', desc: 'Карамельные лаборатории работают вдвое быстрее.' }, moonBoots: { name: 'Лунные ботинки', desc: 'Лунные пекарни подпрыгивают вдвое выше.' }, nebulaSifters: { name: 'Туманностные сита', desc: 'Туманностные мельницы удваивают звёздную муку.' }, dreamReceipts: { name: 'Сновидческие квитанции', desc: 'Конвейеры снов больше не теряют посылки.' }, starAnvils: { name: 'Звёздные наковальни', desc: 'Звёздные литейни удваивают выпуск.' }, pocketRecipe: { name: 'Рецепт в кармане', desc: 'Постоянный бонус 25% ко всей выпечке.' }, butterOrbit: { name: 'Масляная орбита', desc: 'Твои клики собирают мягкое космическое сияние.' }, ovenChorus: { name: 'Хор печей', desc: 'Всё производство увеличивается на 35%.' }, secretSpoon: { name: 'Очень маленькая ложка', desc: 'Секретный рецепт для терпеливых пекарей.' }
      },
      achievements: {
        firstCrumb: { name: 'Первая крошка', desc: 'Испеки своё первое печенье.' }, helpingHands: { name: 'Помощь рядом', desc: 'Найми первого эльфа-крошку.' }, warmWelcome: { name: 'Тёплый приём', desc: 'Зажги первую домашнюю печь.' }, hundredBaked: { name: 'Сто объятий', desc: 'Испеки 100 печений.' }, thousandBaked: { name: 'Тысяча улыбок', desc: 'Испеки 1 000 печений.' }, millionBaked: { name: 'Миллионное тесто', desc: 'Испеки миллион печений.' }, billionBaked: { name: 'Космические крошки', desc: 'Испеки миллиард печений.' }, fiftyClicks: { name: 'Весёлое постукивание', desc: 'Нажми на печенье 50 раз.' }, fiveHundredClicks: { name: 'Шустрые пальцы', desc: 'Нажми на печенье 500 раз.' }, tenOfOne: { name: 'Маленькая команда', desc: 'Имей 10 помощников одного типа.' }, allRounder: { name: 'Всего понемногу', desc: 'Имей хотя бы по одному помощнику пяти типов.' }, sugarCatch: { name: 'Ловец сахара', desc: 'Поймай Сахарную звёздочку.' }, upgradeOne: { name: 'Хорошие идеи', desc: 'Купи первое улучшение.' }, upgradeTen: { name: 'Коллекционер рецептов', desc: 'Собери 10 улучшений.' }, oneHour: { name: 'Долгая выпечка', desc: 'Проведи с пекарней один час.' }, starOven: { name: 'Новое созвездие', desc: 'Открой Звёздную печь.' }, secretSeven: { name: 'Семь подмигиваний', desc: 'Нажми на печать пекарни семь раз.' }, secretThirteen: { name: 'Тринадцать подряд', desc: 'Сделай 13 быстрых кликов.' }, secretSpoon: { name: 'Тайна ложечки', desc: 'Найди маленькую ложку в книге рецептов.' }, secretQuiet: { name: 'Тихая минутка', desc: 'Позволь пекарне работать целую минуту.' }, tenThousandBaked: { name: 'Десять тысяч вкусняшек', desc: 'Испеки 10 000 печений.' }, oneHundredBuildings: { name: 'Большая маленькая пекарня', desc: 'Имей всего 100 помощников.' }, firstMillionPerSecond: { name: 'Огромная печь', desc: 'Достигни 1 миллиона печений в секунду.' }, nightOwl: { name: 'Ночной пекарь', desc: 'Загляни в пекарню между 2 и 4 часами ночи.' }
      },
      strings: {
        cookies: 'печений', cookie: 'печенье', perSecond: 'в секунду', owned: 'шт.', buy: 'КУПИТЬ', waiting: 'ЖДЁТ ПОМОЩНИКОВ', locked: 'ЗАКРЫТО', secret: 'СЕКРЕТ', unlocked: 'ОТКРЫТО', alreadyOwned: 'КУПЛЕНО', lucky: 'удачных', quickClicks: 'быстрых кликов',
        saved: 'ВСЁ СОХРАНЕНО', storageFull: 'НЕТ МЕСТА В ХРАНИЛИЩЕ', sugarRushActive: 'Сахарный разгон', secondsLeft: 'сек. осталось', stardust: 'Звёздная пыль', production: 'производство',
        welcomeBack: 'С возвращением, пекарь!', offlineMade: 'Пока тебя не было, помощники испекли {n} печений.', notEnoughCookies: 'Для {name} нужно {cost} печений.', littleShort: 'Не хватает ещё {n} печений.', newHelpers: 'НОВЫЕ ПОМОЩНИКИ!', helpersJoined: '{n} × «{name}» присоединились к пекарне.', notEnoughUpgrade: 'На этот рецепт нужно {n} печений.', recipeFound: 'НАЙДЕН НОВЫЙ РЕЦЕПТ', upgradeBought: '{name}: {desc}', achievementUnlocked: 'ДОСТИЖЕНИЕ ОТКРЫТО',
        sugarRushTitle: 'САХАРНЫЙ РАЗГОН!', sugarRushText: 'Производство удвоено на 22 секунды.', crumbsTitle: 'ПОЛНАЯ ГОРСТЬ КРОШЕК!', crumbsText: 'Ты нашёл запас печенья за 12 минут производства.', butterTitle: 'СЛАДКАЯ УДАЧА!', butterText: 'Следующие 12 кликов дадут в пять раз больше печенья.',
        sparkly: 'ЧТО-ТО БЛЕСТИТ!', starArrived: 'В пекарню залетела Сахарная звёздочка. Поймай её!', freshUniverse: 'НОВАЯ МАЛЕНЬКАЯ ВСЕЛЕННАЯ', prestigeDone: 'Ты сохранил(а) {n} звёздной пыли. Следующая партия будет ярче.',
        clickHint: 'НАЖМИ НА ПЕЧЕНЬЕ', clickSuccess: 'ВОТ ЭТО ВКУСНОТА! ✧', recipeSuggestion: 'Рецепт — всего лишь совет от Вселенной.', sugarRushHint: 'Сахарный разгон активен',
        recipeCopied: 'КНИГА РЕЦЕПТОВ СКОПИРОВАНА', saveReady: 'Файл сохранения готов. Положи его в надёжное место.', badRecipe: 'РЕЦЕПТ РАЗМАЗАЛСЯ', invalidSave: 'Это не файл сохранения Biscuit Cosmos.', resetConfirm: 'Начать совершенно новую пекарню? Сохранение на этом устройстве будет удалено. Сначала экспортируй его, если хочешь оставить копию.', sugarSettled: 'САХАРНЫЙ РАЗГОН ЗАКОНЧИЛСЯ', backToNormal: 'Возвращаемся к обычной, прекрасной выпечке.',
        sealWink: 'ПЕЧАТЬ ТЕБЕ ПОДМИГНУЛА?', spoonFound: 'В книге рецептов появилась крошечная ложка.', helpersKept: 'ПОМОЩНИКИ НЕ ПРЕКРАЩАЛИ ПЕЧЬ', helpersOffline: 'Пока тебя не было, они испекли {n} печений.',
        buildingStat: '{n} · {cps}/с', clickStat: '{n} · за клик', fullNumber: 'Показывать полные числа',
        statBatch: 'Печенья в этой партии', statEver: 'Всего испечено печений', statHand: 'Испечено вручную', statClicks: 'Всего кликов', statNow: 'Текущее производство', statBest: 'Лучшее производство', statHelpers: 'Нанято помощников', statRecipes: 'Собрано рецептов', statBadges: 'Получено наград', statStars: 'Поймано Сахарных звёзд', statDust: 'Сохранено звёздной пыли', statTime: 'Время в пекарне',
        emptyUpgrade: 'Следующая блестящая идея ещё прогревается. Продолжай печь!', productionEmpty: 'В цехе пока тихо...', productionEmptyHint: 'Купи первого помощника в магазине.', buyAria: 'Купить {n} шт. «{name}» за {cost} печений', prestigeLocked: 'ЗАКРЫТО',
        secretDesc: 'Секретное достижение. Продолжай исследовать!', close: 'Закрыть', soundOn: 'Выключить звук', soundOff: 'Включить звук', clickCookieAria: 'Испечь одно печенье', catchStarAria: 'Поймать Сахарную звёздочку',
        durationHours: '{h} ч {m} мин', durationMinutes: '{m} мин {s} сек', durationSeconds: '{s} сек'
      },
      flavours: [
        '«Тёплое печенье — маленькое объятие с шоколадной крошкой».', '«Секретный ингредиент — похвалить тесто».', '«Где-то крошечная печь сейчас болеет за тебя».', '«Звёзды — это посыпка, которая возомнила о себе слишком много».', '«Мерь сердцем. А потом всё-таки проверь рецепт».', '«Одна крошка может начать большую историю».', '«Вселенная расширяется. Как и эта пекарня».', '«Передай привет своему Эльфу-крошке».', '«Луна звонила. Ей нужно печенье».', '«Прогноз на сегодня: переменная облачность и сплошное печенье».'
      ]
    },
    de: {
      ui: {
        languageLabel: 'SPRACHE', brandTagline: 'DIE SELTSAMSTE KLEINE BÄCKEREI IM ALL', recipesTop: 'REZEPTE', badgesTop: 'ABZEICHEN',
        tickerLabel: 'BÄCKEREI-NEWS', bakeryKicker: 'DEINE KLEINE BÄCKEREI', perClickLabel: 'PRO KLICK', allTimeLabel: 'INSGESAMT GEBACKEN', manualLabel: 'VON HAND GEBACKEN', quickClicksLabel: 'SCHNELLE KLICKS',
        floorKicker: 'DIE BACKSTUBE', floorTitle: 'Produktion', floorDescription: 'Deine Helfer arbeiten fleißig.', workshopNote: 'Jeder Helfer backt Kekse, während du träumst.',
        storeOverline: 'DIE BÄCKEREI', storeTitle: 'LADEN', buyLabel: 'KAUFEN', quantityMax: 'MAX.', storeTab: 'LADEN', recipesTabLabel: 'REZEPTE', badgesTabLabel: 'ABZEICHEN', statsTab: 'STATISTIK',
        storeSubhead: 'Gebäude & Helfer', storeSubdesc: 'Mehr kaufen, mehr backen.', upgradeSubhead: 'Frische Ideen', upgradeSubdesc: 'Jede Ladung ein bisschen besser.', achievementSubhead: 'Kleine Meilensteine', achievementSubdesc: 'Geheimnisse liegen direkt vor deiner Nase.', statsSubhead: 'Die Geschichte deiner Bäckerei', statsSubdesc: 'Jede Krume zählt.',
        exportSave: 'SPIELSTAND EXPORTIEREN', importSave: 'SPIELSTAND IMPORTIEREN', resetSave: 'NEUE LADUNG STARTEN', footerBaked: 'MIT NEUGIER GEBACKEN', footerNote: 'EIN KLEINES SPIEL MIT SEHR GROSSEN ZAHLEN.',
        settingsKicker: 'EINE KLEINE AUFRÄUMAKTION', settingsTitle: 'Bäckerei-Einstellungen', settingsDesc: 'Mach es dir gemütlich.', motionTitle: 'Sanfte Bewegung', motionDesc: 'Weniger Hüpfen und Glitzereffekte.', numberTitle: 'Zahlenformat', numberDesc: 'Ganze Zahlen statt Kurzformen anzeigen.', autosaveTitle: 'Automatisch speichern', autosaveDesc: 'Deine Bäckerei alle paar Sekunden sichern.', settingsDone: 'FERTIG',
        prestigeKicker: 'DAS UNIVERSUM HAT EINE NEUE IDEE', prestigeTitle: 'Sternenofen öffnen?', confirmPrestige: 'EINE NEUE LADUNG STARTEN', prestigeText: 'STERNENOFEN', prestigeLockText: 'GESPERRT', prestigeDescription: 'Starte eine neue Ladung und verwandle einen Teil deiner gesamten Backleistung in dauerhaften Sternenstaub. Gebäude und normale Kekse werden zurückgesetzt; Sternenstaub, Erinnerungsstücke und Entdeckungen bleiben erhalten.', sugarStarLabel: 'ZUCKER-<br>STERN!'
      },
      buildings: {
        crumbSprites: { name: 'Krümelgeister', desc: 'Winzige Helfer mit winzigen Schürzen.', flavor: 'Sie fegen Krümel zu ordentlichen Häufchen.' },
        hearthOvens: { name: 'Kaminöfen', desc: 'Warm, zuverlässig und ein wenig gesprächig.', flavor: 'Die Öfen summen in einem herrlich gemütlichen Ton.' },
        sprinkleCarts: { name: 'Streuselwagen', desc: 'Eine rollende Wolke voller kleiner Freude.', flavor: 'Ein wenig Zucker bringt die ganze Straße zum Lächeln.' },
        cookieOrchards: { name: 'Keksplantagen', desc: 'Keksbäume, sorgfältig zurückgeschnitten.', flavor: 'Schokostückchen haben hier immer Saison.' },
        cocoaQuarries: { name: 'Kakaosteinbrüche', desc: 'Hier wird das gute dunkle Zeug abgebaut.', flavor: 'Geologen nennen es ein köstliches Vorkommen.' },
        caramelLabs: { name: 'Karamelllabore', desc: 'Wissenschaft hat noch nie so süß gerochen.', flavor: 'Bitte nicht an den Bechern lecken.' },
        moonBakeries: { name: 'Mondbäckereien', desc: 'Wenig Schwerkraft. Besonders fluffiger Teig.', flavor: 'Der Mond hat hervorragende Ofenplätze.' },
        nebulaMills: { name: 'Nebelmühlen', desc: 'Mahlen Sternenstaub zu Puderzucker.', flavor: 'Ein Teil dieses Funkelns ist bestimmt essbar.' },
        dreamConveyors: { name: 'Traumförderbänder', desc: 'Sie liefern, bevor du überhaupt gewünscht hast.', flavor: 'Pakete kommen in Form deiner Träume an.' },
        starFoundries: { name: 'Sternengießereien', desc: 'Sie schmieden ganze Keks-Sternbilder.', flavor: 'Das Universum folgt einem erstaunlich alten Rezept.' }
      },
      upgrades: {
        brassThimble: { name: 'Fingerhut aus Messing', desc: 'Deine Klicks werden doppelt so selbstbewusst.' }, cinnamonStatic: { name: 'Zimt-Statik', desc: 'Ein gemütliches Summen steigert alle Helfer um 15%.' }, doubleKnead: { name: 'Doppelt geknetet', desc: 'Zwei Hände, doppelt so viele Kekse.' }, sugarCompass: { name: 'Zuckerkompass', desc: 'Zeigt jedem Bäcker den Weg zu besseren Chargen.' }, spriteAprons: { name: 'Winzige Schürzen', desc: 'Krümelgeister arbeiten doppelt so ordentlich.' }, ovenWindows: { name: 'Ofenfenster', desc: 'Kaminöfen backen doppelt so hell.' }, cartSprings: { name: 'Sprungfedern für Wagen', desc: 'Streuselwagen schaffen doppelt so viele Runden.' }, orchardBees: { name: 'Schokoladenbienen', desc: 'Keksplantagen produzieren doppelt so viel.' }, deepCocoa: { name: 'Tiefenkakao-Bohrer', desc: 'Kakaosteinbrüche verdoppeln ihre Ausbeute.' }, labCoats: { name: 'Extralange Laborkittel', desc: 'Karamelllabore arbeiten doppelt so schnell.' }, moonBoots: { name: 'Mondstiefel', desc: 'Mondbäckereien hüpfen doppelt so hoch.' }, nebulaSifters: { name: 'Nebelsiebe', desc: 'Nebelmühlen verdoppeln das Sternenmehl.' }, dreamReceipts: { name: 'Traumquittungen', desc: 'Traumförderbänder verlieren nie wieder ein Paket.' }, starAnvils: { name: 'Sternenambosse', desc: 'Sternengießereien verdoppeln ihre Produktion.' }, pocketRecipe: { name: 'Rezept in der Tasche', desc: 'Dauerhafter Bonus von 25% auf alles Backen.' }, butterOrbit: { name: 'Butter-Orbit', desc: 'Deine Klicks sammeln einen sanften kosmischen Glanz.' }, ovenChorus: { name: 'Der Ofenchor', desc: 'Die gesamte Produktion steigt um 35%.' }, secretSpoon: { name: 'Der winzig kleine Löffel', desc: 'Ein Geheimrezept für geduldige Bäcker.' }
      },
      achievements: {
        firstCrumb: { name: 'Erste Krume', desc: 'Backe deinen ersten Keks.' }, helpingHands: { name: 'Helfende Hände', desc: 'Stelle deinen ersten Krümelgeist ein.' }, warmWelcome: { name: 'Warmer Empfang', desc: 'Entzünde deinen ersten Kaminofen.' }, hundredBaked: { name: 'Hundert Umarmungen', desc: 'Backe 100 Kekse.' }, thousandBaked: { name: 'Tausend Lächeln', desc: 'Backe 1.000 Kekse.' }, millionBaked: { name: 'Millionenteig', desc: 'Backe eine Million Kekse.' }, billionBaked: { name: 'Kosmische Krümel', desc: 'Backe eine Milliarde Kekse.' }, fiftyClicks: { name: 'Fröhliches Tippen', desc: 'Klicke 50-mal auf den Keks.' }, fiveHundredClicks: { name: 'Fleißige Finger', desc: 'Klicke 500-mal auf den Keks.' }, tenOfOne: { name: 'Ein kleines Team', desc: 'Besitze 10 Helfer derselben Sorte.' }, allRounder: { name: 'Von allem etwas', desc: 'Besitze mindestens je einen von fünf Typen.' }, sugarCatch: { name: 'Zuckerfänger', desc: 'Fange einen Zuckerstern.' }, upgradeOne: { name: 'Gute Ideen', desc: 'Kaufe dein erstes Upgrade.' }, upgradeTen: { name: 'Rezeptsammler', desc: 'Sammle 10 Upgrades.' }, oneHour: { name: 'Der lange Backtag', desc: 'Verbringe eine Stunde in deiner Bäckerei.' }, starOven: { name: 'Ein neues Sternbild', desc: 'Öffne den Sternenofen.' }, secretSeven: { name: 'Sieben kleine Zwinkerer', desc: 'Tippe siebenmal auf das Bäckerei-Siegel.' }, secretThirteen: { name: 'Dreizehn in Folge', desc: 'Schaffe 13 schnelle Klicks.' }, secretSpoon: { name: 'Das Löffelgeheimnis', desc: 'Finde den winzigen Löffel im Rezeptbuch.' }, secretQuiet: { name: 'Eine ruhige Minute', desc: 'Lass die Bäckerei eine ganze Minute arbeiten.' }, tenThousandBaked: { name: 'Zehntausend Leckereien', desc: 'Backe 10.000 Kekse.' }, oneHundredBuildings: { name: 'Eine geschäftige Bäckerei', desc: 'Besitze insgesamt 100 Helfer.' }, firstMillionPerSecond: { name: 'Ein ziemlich großer Ofen', desc: 'Erreiche eine Million Kekse pro Sekunde.' }, nightOwl: { name: 'Nachtbäcker', desc: 'Öffne die Bäckerei zwischen 2 und 4 Uhr.' }
      },
      strings: {
        cookies: 'Kekse', cookie: 'Keks', perSecond: 'pro Sekunde', owned: 'im Besitz', buy: 'KAUFEN', waiting: 'WARTET AUF HELFER', locked: 'GESPERRT', secret: 'GEHEIM', unlocked: 'FREIGESCHALTET', alreadyOwned: 'GEKAUFT', lucky: 'Glückstreffer', quickClicks: 'schnelle Klicks',
        saved: 'ALLE KRÜMEL GESPEICHERT', storageFull: 'SPEICHER VOLL', sugarRushActive: 'Zuckerrausch aktiv', secondsLeft: 'Sek. übrig', stardust: 'Sternenstaub', production: 'Produktion',
        welcomeBack: 'WILLKOMMEN ZURÜCK, BÄCKER!', offlineMade: 'Deine Helfer haben {n} Kekse gebacken, während du weg warst.', notEnoughCookies: 'Für {name} brauchst du {cost} Kekse.', littleShort: 'Es fehlen noch {n} Kekse.', newHelpers: 'NEUE HELFER!', helpersJoined: '{n} × {name} sind deiner Bäckerei beigetreten.', notEnoughUpgrade: 'Dieses Rezept kostet {n} Kekse.', recipeFound: 'NEUES REZEPT ENTDECKT', upgradeBought: '{name}: {desc}', achievementUnlocked: 'ERFOLG FREIGESCHALTET',
        sugarRushTitle: 'ZUCKERRAUSCH!', sugarRushText: 'Die Produktion ist 22 Sekunden lang doppelt so hoch.', crumbsTitle: 'EINE HANDVOLL KRÜMEL!', crumbsText: 'Du hast 12 Minuten deiner aktuellen Produktion gefunden.', butterTitle: 'BUTTERGLÜCK!', butterText: 'Deine nächsten 12 Klicks bringen fünfmal so viele Kekse.',
        sparkly: 'ETWAS GLITZERT!', starArrived: 'Ein Zuckerstern ist in die Bäckerei geschwebt. Fang ihn!', freshUniverse: 'EIN FRISCHES KLEINES UNIVERSUM', prestigeDone: 'Du behältst {n} Sternenstaub. Die nächste Ladung beginnt heller.',
        clickHint: 'KLICK AUF DEN KEKS', clickSuccess: 'JA, DAS IST LECKER! ✧', recipeSuggestion: 'Ein Rezept ist nur ein Vorschlag des Universums.', sugarRushHint: 'Zuckerrausch aktiv',
        recipeCopied: 'REZEPTBUCH KOPIERT', saveReady: 'Deine Speicherdatei ist fertig. Bewahre sie gut auf.', badRecipe: 'DAS REZEPT IST VERWISCHT', invalidSave: 'Diese Datei ist kein gültiger Biscuit-Cosmos-Spielstand.', resetConfirm: 'Eine ganz neue Bäckerei starten? Der Spielstand auf diesem Gerät wird gelöscht. Exportiere ihn zuerst, wenn du ihn behalten möchtest.', sugarSettled: 'DER ZUCKERRAUSCH IST VORBEI', backToNormal: 'Weiter geht es mit ganz normalem, wunderbarem Backen.',
        sealWink: 'HAT DAS SIEGEL GERADE GEZWINKERT?', spoonFound: 'Ein winziger Löffel ist im Rezeptbuch aufgetaucht.', helpersKept: 'DEINE HELFER HABEN WEITERGEBACKEN', helpersOffline: 'Während du weg warst, haben sie {n} Kekse gebacken.',
        buildingStat: '{n} · {cps}/s', clickStat: '{n} · pro Klick', fullNumber: 'Ganze Zahlen anzeigen',
        statBatch: 'Kekse in dieser Ladung', statEver: 'Insgesamt gebackene Kekse', statHand: 'Von Hand gebackene Kekse', statClicks: 'Klicks insgesamt', statNow: 'Aktuelle Produktion', statBest: 'Beste Produktion', statHelpers: 'Eingestellte Helfer', statRecipes: 'Gesammelte Rezepte', statBadges: 'Erhaltene Abzeichen', statStars: 'Gefangene Zuckersterne', statDust: 'Behaltener Sternenstaub', statTime: 'Zeit in der Bäckerei',
        emptyUpgrade: 'Deine nächste gute Idee wärmt sich noch auf. Back weiter!', productionEmpty: 'In der Backstube ist es noch still ...', productionEmptyHint: 'Kaufe deinen ersten Helfer im Laden.', buyAria: '{n} × {name} für {cost} Kekse kaufen', prestigeLocked: 'GESPERRT',
        secretDesc: 'Ein geheimes Abzeichen. Erkunde weiter!', close: 'Schließen', soundOn: 'Ton ausschalten', soundOff: 'Ton einschalten', clickCookieAria: 'Einen Keks backen', catchStarAria: 'Zuckerstern fangen',
        durationHours: '{h} Std. {m} Min.', durationMinutes: '{m} Min. {s} Sek.', durationSeconds: '{s} Sek.'
      },
      flavours: [
        '„Ein warmer Keks ist eine kleine Umarmung mit Schokostückchen.“', '„Die geheime Zutat ist ein Kompliment an den Teig.“', '„Irgendwo feuert ein winziger Ofen dich gerade an.“', '„Die Sterne sind Streusel, die etwas zu ehrgeizig wurden.“', '„Miss mit dem Herzen. Prüfe danach trotzdem das Rezept.“', '„Eine kleine Krume kann eine große Geschichte beginnen.“', '„Das Universum dehnt sich aus. Diese Bäckerei auch.“', '„Grüße deinen örtlichen Krümelgeist.“', '„Der Mond hat angerufen. Er möchte einen Keks.“', '„Wetter heute: teilweise bewölkt, überwiegend Keks.“'
      ]
    }
  };

  function currentLanguage() {
    return state?.settings?.language === 'ru' || state?.settings?.language === 'de' ? state.settings.language : 'en';
  }

  function tr(group, key, fallback = key, vars = {}) {
    const lang = currentLanguage();
    const template = LOCALES[lang]?.[group]?.[key] ?? fallback;
    return String(template).replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? `{${name}}`);
  }

  function localized(group, id, field, fallback) {
    return LOCALES[currentLanguage()]?.[group]?.[id]?.[field] ?? fallback;
  }

  function cookieWord(value) {
    if (currentLanguage() === 'de') return value === 1 ? 'Keks' : 'Kekse';
    if (currentLanguage() === 'ru') {
      const n = Math.floor(Math.abs(value)) % 100;
      const last = n % 10;
      if (n > 10 && n < 20) return 'печений';
      if (last === 1) return 'печенье';
      if (last >= 2 && last <= 4) return 'печенья';
      return 'печений';
    }
    return value === 1 ? 'cookie' : 'cookies';
  }

  function applyLanguage() {
    const lang = currentLanguage();
    document.documentElement.lang = lang;
    document.title = lang === 'ru' ? 'Biscuit Cosmos — Космическая пекарня' : lang === 'de' ? 'Biscuit Cosmos — Kosmische Bäckerei' : 'Biscuit Cosmos — Cosmic Bakery';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) metaDescription.content = lang === 'ru' ? 'Построй странную маленькую пекарню, выпекай печенье и открывай космические рецепты.' : lang === 'de' ? 'Baue eine seltsame kleine Bäckerei, backe Kekse und entdecke kosmische Rezepte.' : 'Build a strange little bakery, bake biscuits, and discover cosmic recipes.';
    const selector = $('languageSelect');
    if (selector) selector.value = lang;
    const locale = LOCALES[lang];
    if (locale?.ui) {
      for (const [id, value] of Object.entries(locale.ui)) {
        const node = $(id);
        if (node) node.textContent = value;
      }
    } else {
      document.querySelectorAll('[data-i18n]').forEach(node => {
        if (ORIGINAL_UI_TEXT.has(node.id)) node.textContent = ORIGINAL_UI_TEXT.get(node.id);
      });
    }
    const label = $('languageLabel');
    if (label) label.textContent = lang === 'ru' ? 'ЯЗЫК' : lang === 'de' ? 'SPRACHE' : 'LANG';
    const quantityMax = $('quantityMax');
    if (quantityMax) quantityMax.textContent = lang === 'ru' ? 'МАКС.' : 'MAX';
    const prestigeText = $('prestigeText');
    if (prestigeText) prestigeText.textContent = locale?.ui?.prestigeText || 'STAR OVEN';
    const prestigeLockText = $('prestigeLockText');
    if (prestigeLockText) prestigeLockText.textContent = tr('strings', 'prestigeLocked', 'LOCKED');
    const prestigeDescription = $('prestigeDescription');
    if (prestigeDescription) prestigeDescription.textContent = locale?.ui?.prestigeDescription || 'Start a new batch and turn a little of your lifetime baking into permanent Stardust. Your buildings and ordinary cookies will reset; your Stardust, keepsakes and discoveries will stay.';
    const sugarLabel = $('sugarStarLabel');
    if (sugarLabel) sugarLabel.innerHTML = locale?.ui?.sugarStarLabel || 'SUGAR<br>STAR!';
    if ($('clickHint')) $('clickHint').innerHTML = `${tr('strings', 'clickHint', 'CLICK THE BISCUIT')} <span>✧</span>`;
    const saveLabel = $('saveStatusLabel');
    if (saveLabel) saveLabel.textContent = tr('strings', 'saved', 'ALL CRUMBS SAVED');
    $('bigCookie')?.setAttribute('aria-label', tr('strings', 'clickCookieAria', 'Bake one cookie'));
    $('sugarStar')?.setAttribute('aria-label', tr('strings', 'catchStarAria', 'Catch the sugar star'));
    $('soundToggle')?.setAttribute('title', state.settings.sound ? tr('strings', 'soundOn', 'Turn sound off') : tr('strings', 'soundOff', 'Turn sound on'));
    $('settingsOpen')?.setAttribute('title', lang === 'ru' ? 'Настройки' : lang === 'de' ? 'Einstellungen' : 'Options');
    document.querySelectorAll('.modal-close').forEach(button => button.setAttribute('aria-label', lang === 'ru' ? 'Закрыть' : lang === 'de' ? 'Schließen' : 'Close'));
    $('buyQuantity')?.setAttribute('aria-label', lang === 'ru' ? 'Количество покупаемых зданий' : lang === 'de' ? 'Anzahl der zu kaufenden Gebäude' : 'Building purchase quantity');
    $('tabRow')?.setAttribute('aria-label', lang === 'ru' ? 'Вкладки магазина' : lang === 'de' ? 'Shop-Reiter' : 'Store tabs');
    $('brandMark')?.setAttribute('aria-label', lang === 'ru' ? 'На главную Biscuit Cosmos' : lang === 'de' ? 'Biscuit Cosmos Startseite' : 'Biscuit Cosmos home');
    $('prestigeButton')?.setAttribute('title', lang === 'ru' ? 'Испеки миллиард печений за всё время, чтобы открыть Звёздную печь' : lang === 'de' ? 'Backe insgesamt eine Milliarde Kekse, um den Sternenofen zu öffnen' : 'Reach 1 billion lifetime cookies to open the Star Oven');
    fullNumberFormatter = new Intl.NumberFormat(lang === 'ru' ? 'ru-RU' : lang === 'de' ? 'de-DE' : 'en-US', { maximumFractionDigits: 1 });
    renderAll();
  }

  const $ = id => document.getElementById(id);
  const ORIGINAL_UI_TEXT = new Map([...document.querySelectorAll('[data-i18n]')].map(node => [node.id, node.textContent]));
  const now = () => Date.now();
  const freshState = () => ({
    version: 1,
    cookies: 0,
    totalBaked: 0,
    runBaked: 0,
    manualBaked: 0,
    clicks: 0,
    buildings: Object.fromEntries(BUILDINGS.map(b => [b.id, 0])),
    upgrades: [],
    achievements: [],
    sugarStars: 0,
    starDust: 0,
    prestigeCount: 0,
    playSeconds: 0,
    lastSeen: now(),
    settings: { sound: false, reducedMotion: false, fullNumbers: false, autosave: true, language: ['ru', 'de'].includes((navigator.language || 'en').slice(0, 2).toLowerCase()) ? (navigator.language || 'en').slice(0, 2).toLowerCase() : 'en' },
    secrets: { sealTaps: 0, thirteen: false, tinySpoon: false, quietMinute: false, nightOwl: false },
    clickTimes: [],
    bestCps: 0
  });

  let state = loadState();
  let lastTick = performance.now();
  let lastSave = now();
  let currentTab = 'store';
  let activeBoostUntil = 0;
  let activeBoostMultiplier = 1;
  let starTimer = null;
  let flavourTimer = null;
  let audioContext = null;
  let toastId = 0;
  let lastInteractionAt = now();
  let lastCookieClickAt = 0;
  let quietMinuteTimer = 0;
  let isRunning = true;
  let fullNumberFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });

  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY) || localStorage.getItem(OLD_SAVE_KEY);
      if (!raw) return freshState();
      const saved = JSON.parse(raw);
      const base = freshState();
      const loaded = { ...base, ...saved };
      loaded.buildings = { ...base.buildings, ...(saved.buildings || {}) };
      loaded.settings = { ...base.settings, ...(saved.settings || {}) };
      if (!['en', 'ru', 'de'].includes(loaded.settings.language)) loaded.settings.language = 'en';
      loaded.secrets = { ...base.secrets, ...(saved.secrets || {}) };
      loaded.upgrades = Array.isArray(saved.upgrades) ? saved.upgrades.filter(id => UPGRADES.some(u => u.id === id)) : [];
      loaded.achievements = Array.isArray(saved.achievements) ? saved.achievements.filter(id => ACHIEVEMENTS.some(a => a.id === id)) : [];
      loaded.cookies = Math.max(0, Number(loaded.cookies) || 0);
      loaded.totalBaked = Math.max(0, Number(loaded.totalBaked) || 0);
      loaded.runBaked = Math.max(0, Number(loaded.runBaked) || 0);
      loaded.manualBaked = Math.max(0, Number(loaded.manualBaked) || 0);
      loaded.clicks = Math.max(0, Number(loaded.clicks) || 0);
      loaded.starDust = Math.max(0, Number(loaded.starDust) || 0);
      loaded.prestigeCount = Math.max(0, Number(loaded.prestigeCount) || 0);
      loaded.playSeconds = Math.max(0, Number(loaded.playSeconds) || 0);
      loaded.sugarStars = Math.max(0, Number(loaded.sugarStars) || 0);
      loaded.lastSeen = Number(loaded.lastSeen) || now();
      loaded.clickTimes = []; // A tap streak is a momentary bonus, not saved progress.
      return loaded;
    } catch (error) {
      console.warn('Save could not be read; starting a fresh batch.', error);
      return freshState();
    }
  }

  function saveState() {
    if (!state.settings.autosave) return;
    try {
      state.lastSeen = now();
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
      $('saveStatusLabel').textContent = tr('strings', 'saved', 'ALL CRUMBS SAVED');
      lastSave = now();
    } catch (error) {
      $('saveStatusLabel').textContent = tr('strings', 'storageFull', 'STORAGE FULL');
      console.warn('Could not save bakery:', error);
    }
  }

  function applyOfflineEarnings() {
    const elapsed = Math.max(0, Math.min(MAX_OFFLINE_SECONDS, (now() - state.lastSeen) / 1000));
    const cps = calculateCps();
    const earned = cps * elapsed;
    if (earned > 0.5) {
      state.cookies += earned;
      state.totalBaked += earned;
      state.runBaked += earned;
      toast(tr('strings', 'welcomeBack', 'WELCOME BACK, BAKER!'), tr('strings', 'offlineMade', 'Your helpers made {n} cookies while you were away.', { n: formatNumber(earned) }));
      checkProgress();
    }
  }

  function formatNumber(value, full = state.settings.fullNumbers) {
    const n = Math.max(0, Number(value) || 0);
    if (full || n < 1000) return fullNumberFormatter.format(n);
    const units = currentLanguage() === 'ru' ? [
      [1e33, ' Дц'], [1e30, ' Но'], [1e27, ' Ок'], [1e24, ' Сп'],
      [1e21, ' Скс'], [1e18, ' Кв'], [1e15, ' Кд'], [1e12, ' трлн'],
      [1e9, ' млрд'], [1e6, ' млн'], [1e3, ' тыс.']
    ] : currentLanguage() === 'de' ? [
      [1e33, ' Dc'], [1e30, ' No'], [1e27, ' Oc'], [1e24, ' Sp'],
      [1e21, ' Sx'], [1e18, ' Qi'], [1e15, ' Qa'], [1e12, ' Bio.'],
      [1e9, ' Mrd.'], [1e6, ' Mio.'], [1e3, ' Tsd.']
    ] : [
      [1e33, ' Dc'], [1e30, ' No'], [1e27, ' Oc'], [1e24, ' Sp'],
      [1e21, ' Sx'], [1e18, ' Qi'], [1e15, ' Qa'], [1e12, ' T'],
      [1e9, ' B'], [1e6, ' M'], [1e3, ' K']
    ];
    for (const [threshold, suffix] of units) {
      if (n >= threshold) return `${(n / threshold).toFixed(n >= threshold * 100 ? 0 : 1)}${suffix}`;
    }
    return String(Math.floor(n));
  }

  function totalBuildings(s = state) {
    return BUILDINGS.reduce((sum, b) => sum + (Number(s.buildings[b.id]) || 0), 0);
  }

  function globalMultiplier() {
    let mult = 1 + state.starDust * 0.1;
    for (const id of state.upgrades) {
      const item = UPGRADES.find(u => u.id === id);
      if (item?.type === 'global') mult *= item.value;
    }
    if (performance.now() < activeBoostUntil) mult *= activeBoostMultiplier;
    return mult;
  }

  function buildingMultiplier(id) {
    let mult = 1;
    for (const upgradeId of state.upgrades) {
      const item = UPGRADES.find(u => u.id === upgradeId);
      if (item?.type === 'building' && item.building === id) mult *= item.value;
    }
    return mult;
  }

  function clickMultiplier() {
    let mult = 1 + state.starDust * 0.02;
    for (const id of state.upgrades) {
      const item = UPGRADES.find(u => u.id === id);
      if (item?.type === 'click') mult *= item.value;
    }
    return mult;
  }

  function calculateCps() {
    let total = 0;
    for (const building of BUILDINGS) {
      total += (state.buildings[building.id] || 0) * building.cps * buildingMultiplier(building.id);
    }
    return total * globalMultiplier();
  }

  function cookiesPerClick() {
    return Math.max(1, (1 + Math.floor(calculateCps() * 0.025)) * clickMultiplier());
  }

  function buildingPrice(building, owned = state.buildings[building.id]) {
    return Math.ceil(building.baseCost * Math.pow(1.15, owned));
  }

  function costForQuantity(building, quantity, owned = state.buildings[building.id]) {
    if (quantity <= 0) return 0;
    let total = 0;
    for (let i = 0; i < quantity; i++) total += buildingPrice(building, owned + i);
    return total;
  }

  function affordableQuantity(building) {
    let owned = state.buildings[building.id];
    let remaining = state.cookies;
    let quantity = 0;
    let price = buildingPrice(building, owned);
    while (quantity < 10000 && remaining >= price) {
      remaining -= price;
      quantity++;
      owned++;
      price = buildingPrice(building, owned);
    }
    return quantity;
  }

  function buyBuilding(id) {
    if (window.PokiBridge?.isAdActive()) return;
    const building = BUILDINGS.find(b => b.id === id);
    if (!building) return;
    const selector = $('buyQuantity').value;
    const quantity = selector === 'max' ? affordableQuantity(building) : Number(selector);
    if (!quantity || quantity < 1) {
      toast(tr('strings', 'notEnoughCookies', 'Need {cost} cookies for one {name}.', { name: localized('buildings', building.id, 'name', building.name), cost: formatNumber(buildingPrice(building)) }), '');
      return;
    }
    const cost = costForQuantity(building, quantity);
    if (cost > state.cookies + 0.000001) {
      toast(tr('strings', 'littleShort', 'You need {n} more cookies.', { n: formatNumber(cost - state.cookies) }), '');
      return;
    }
    window.PokiBridge?.start();
    state.cookies -= cost;
    state.buildings[id] += quantity;
    sound('buy');
    toast(tr('strings', 'newHelpers', 'NEW HELPERS!'), tr('strings', 'helpersJoined', '{n} {name} joined your bakery.', { n: quantity, name: localized('buildings', building.id, 'name', building.name) }));
    checkProgress();
    renderAll();
    saveState();
  }

  function upgradeCost(upgrade) {
    return upgrade.cost;
  }

  function isUpgradeUnlocked(upgrade) {
    return typeof upgrade.unlock === 'function' ? upgrade.unlock(state) : true;
  }

  function buyUpgrade(id) {
    if (window.PokiBridge?.isAdActive()) return;
    const upgrade = UPGRADES.find(u => u.id === id);
    if (!upgrade || state.upgrades.includes(id) || !isUpgradeUnlocked(upgrade)) return;
    if (state.cookies < upgrade.cost) {
      toast(tr('strings', 'notEnoughUpgrade', 'This recipe needs {n} cookies.', { n: formatNumber(upgrade.cost) }), '');
      return;
    }
    window.PokiBridge?.start();
    state.cookies -= upgrade.cost;
    state.upgrades.push(id);
    sound('upgrade');
    toast(tr('strings', 'recipeFound', 'NEW RECIPE DISCOVERED'), `${localized('upgrades', upgrade.id, 'name', upgrade.name)}: ${localized('upgrades', upgrade.id, 'desc', upgrade.desc)}`);
    checkProgress();
    renderAll();
    saveState();
  }

  function addCookies(amount, kind = 'other') {
    if (!Number.isFinite(amount) || amount <= 0) return;
    state.cookies += amount;
    state.totalBaked += amount;
    state.runBaked += amount;
    if (kind === 'manual') state.manualBaked += amount;
    state.bestCps = Math.max(state.bestCps, calculateCps());
    checkProgress();
  }

  function cookieClick(event) {
    if (!isRunning || window.PokiBridge?.isAdActive()) return;
    window.PokiBridge?.start();
    const lucky = Math.max(0, Number(state.secrets.luckyClicks) || 0) > 0;
    const amount = cookiesPerClick() * (lucky ? 5 : 1);
    if (lucky) state.secrets.luckyClicks--;
    addCookies(amount, 'manual');
    state.clicks++;
    const t = now();
    state.clickTimes.push(t);
    state.clickTimes = state.clickTimes.filter(v => t - v <= 1800);
    if (state.clickTimes.length >= 13) {
      state.secrets.thirteen = true;
    }
    lastCookieClickAt = t;
    lastInteractionAt = t;
    $('bigCookie').classList.add('pressed');
    setTimeout(() => $('bigCookie')?.classList.remove('pressed'), 95);
    $('clickHint').textContent = tr('strings', 'clickSuccess', 'YES. THAT IS THE GOOD STUFF. ✧');
    setTimeout(() => { if ($('clickHint')) $('clickHint').innerHTML = `${tr('strings', 'clickHint', 'CLICK THE BISCUIT')} <span>✧</span>`; }, 950);
    spawnClickEffects(event, amount);
    sound('click');
    checkProgress();
    renderEconomy();
  }

  function spawnClickEffects(event, amount) {
    const stage = $('cookieStage');
    const rect = stage.getBoundingClientRect();
    let x = rect.width * 0.5;
    let y = rect.height * 0.48;
    if (event && Number.isFinite(event.clientX)) {
      x = event.clientX - rect.left;
      y = event.clientY - rect.top;
    }
    const number = document.createElement('span');
    number.className = 'click-number';
    number.textContent = `+${formatNumber(amount)}`;
    number.style.left = `${x}px`;
    number.style.top = `${y}px`;
    stage.appendChild(number);
    setTimeout(() => number.remove(), 950);
    if (state.settings.reducedMotion) return;
    const container = $('crumbParticles');
    for (let i = 0; i < 6; i++) {
      const crumb = document.createElement('i');
      crumb.className = 'crumb';
      crumb.style.left = `${x + (Math.random() * 20 - 10)}px`;
      crumb.style.top = `${y + (Math.random() * 20 - 10)}px`;
      crumb.style.setProperty('--dx', `${Math.random() * 100 - 50}px`);
      crumb.style.setProperty('--dy', `${-25 - Math.random() * 60}px`);
      container.appendChild(crumb);
      setTimeout(() => crumb.remove(), 800);
    }
  }

  function checkProgress() {
    let changed = false;
    for (const achievement of ACHIEVEMENTS) {
      if (!state.achievements.includes(achievement.id) && achievement.test(state)) {
        state.achievements.push(achievement.id);
        toast(tr('strings', 'achievementUnlocked', 'ACHIEVEMENT UNLOCKED'), localized('achievements', achievement.id, 'name', achievement.name));
        sound('achievement');
        changed = true;
      }
    }
    if (changed) renderAchievementBadge();
    const nextStars = Math.floor(Math.sqrt(Math.max(0, state.runBaked / PRESTIGE_THRESHOLD)));
    $('prestigeButton').disabled = nextStars <= 0;
    $('prestigeLockText').textContent = nextStars > 0 ? `+${nextStars} ${tr('strings', 'stardust', 'STARDUST').toUpperCase()}` : tr('strings', 'prestigeLocked', 'LOCKED');
  }

  function catchSugarStar() {
    if (window.PokiBridge?.isAdActive()) return;
    window.PokiBridge?.start();
    $('sugarStar').hidden = true;
    state.sugarStars++;
    const effects = [
      { title: tr('strings', 'sugarRushTitle', 'SUGAR RUSH!'), text: tr('strings', 'sugarRushText', 'Production doubled for 22 seconds.'), run: () => { activeBoostMultiplier = 2; activeBoostUntil = performance.now() + 22000; } },
      { title: tr('strings', 'crumbsTitle', 'A POCKETFUL OF CRUMBS!'), text: tr('strings', 'crumbsText', 'You found 12 minutes of current production.'), run: () => addCookies(Math.max(40, calculateCps() * 720), 'bonus') },
      { title: tr('strings', 'butterTitle', 'BUTTERED LUCK!'), text: tr('strings', 'butterText', 'Your next 12 clicks are worth five times as much.'), run: () => { state.secrets.luckyClicks = 12; } }
    ];
    const effect = effects[Math.floor(Math.random() * effects.length)];
    effect.run();
    toast(effect.title, effect.text);
    sound('star');
    checkProgress();
    renderAll();
    saveState();
    scheduleSugarStar();
  }

  function scheduleSugarStar() {
    clearTimeout(starTimer);
    const delay = 42000 + Math.random() * 48000;
    starTimer = setTimeout(() => {
      if (document.hidden || !isRunning) { scheduleSugarStar(); return; }
      const star = $('sugarStar');
      const stageRect = $('cookieStage').getBoundingClientRect();
      const x = stageRect.left + stageRect.width * (0.08 + Math.random() * 0.72);
      const y = stageRect.top + stageRect.height * (0.08 + Math.random() * 0.72);
      star.style.left = `${Math.max(8, Math.min(window.innerWidth - 70, x))}px`;
      star.style.top = `${Math.max(70, Math.min(window.innerHeight - 80, y))}px`;
      star.hidden = false;
      toast(tr('strings', 'sparkly', 'SOMETHING SPARKLY!'), tr('strings', 'starArrived', 'A Sugar Star drifted into the bakery. Catch it!'));
      setTimeout(() => {
        if (!star.hidden) {
          star.hidden = true;
          scheduleSugarStar();
        }
      }, 11000);
    }, delay);
  }

  function openPrestige() {
    const gain = Math.floor(Math.sqrt(Math.max(0, state.runBaked / PRESTIGE_THRESHOLD)));
    if (gain <= 0) return;
    $('prestigeReward').textContent = `+${gain} ${tr('strings', 'stardust', 'Stardust')}`;
    window.PokiBridge?.pause();
    $('prestigeModal').showModal();
  }

  function confirmPrestige() {
    const gain = Math.floor(Math.sqrt(Math.max(0, state.runBaked / PRESTIGE_THRESHOLD)));
    if (gain <= 0) return;
    state.starDust += gain;
    state.prestigeCount++;
    state.cookies = 0;
    state.runBaked = 0;
    state.manualBaked = 0;
    state.buildings = Object.fromEntries(BUILDINGS.map(b => [b.id, 0]));
    state.upgrades = state.upgrades.filter(id => id === 'secretSpoon');
    $('prestigeModal').close();
    toast(tr('strings', 'freshUniverse', 'A FRESH LITTLE UNIVERSE'), tr('strings', 'prestigeDone', 'You kept {n} Stardust. The next batch starts brighter.', { n: gain }));
    checkProgress();
    renderAll();
    saveState();
  }

  function renderEconomy() {
    const cps = calculateCps();
    $('cookieCount').textContent = `${formatNumber(state.cookies)} ${cookieWord(state.cookies)}`;
    $('cpsCount').textContent = `${formatNumber(cps)} ${tr('strings', 'perSecond', 'per second')}`;
    const luckyClicks = Math.max(0, Number(state.secrets.luckyClicks) || 0);
    const clickValue = cookiesPerClick() * (luckyClicks > 0 ? 5 : 1);
    $('clickCount').textContent = `${formatNumber(clickValue)} ${cookieWord(clickValue)}${luckyClicks > 0 ? ` · ${luckyClicks} ${tr('strings', 'lucky', 'lucky')}` : ''}`;
    $('lifetimeCount').textContent = `${formatNumber(state.totalBaked)} ${cookieWord(state.totalBaked)}`;
    $('manualCount').textContent = `${formatNumber(state.manualBaked)} ${cookieWord(state.manualBaked)}`;
    $('streakCount').textContent = `${state.clickTimes.length} ${tr('strings', 'quickClicks', 'quick clicks')}`;
    $('buildingOwned').textContent = `${formatNumber(totalBuildings())} ${tr('strings', 'owned', 'OWNED')}`;
    $('upgradeBadge').textContent = `${state.upgrades.length}`;
    $('achievementBadge').textContent = `${state.achievements.length}`;
    const remaining = Math.max(0, activeBoostUntil - performance.now());
    if (remaining > 0) {
      $('recipeHint').textContent = `${tr('strings', 'sugarRushHint', 'Sugar Rush active')} · ${Math.ceil(remaining / 1000)} ${tr('strings', 'secondsLeft', 's left')}`;
    } else {
      $('recipeHint').textContent = state.starDust > 0 ? `${formatNumber(state.starDust)} ${tr('strings', 'stardust', 'Stardust')} · +${state.starDust * 10}% ${tr('strings', 'production', 'production')}` : tr('strings', 'recipeSuggestion', 'A recipe is just a suggestion from the universe.');
    }
  }

  function buildingArt(id) {
    const files = {
      crumbSprites: 'crumb-sprite',
      hearthOvens: 'hearth-oven',
      sprinkleCarts: 'sprinkle-cart',
      cookieOrchards: 'cookie-orchard',
      cocoaQuarries: 'cocoa-quarry',
      caramelLabs: 'caramel-lab',
      moonBakeries: 'moon-bakery',
      nebulaMills: 'nebula-mill',
      dreamConveyors: 'dream-conveyor',
      starFoundries: 'star-foundry'
    };
    const file = files[id];
    if (!file) return '<span class="building-art-fallback" aria-hidden="true">✦</span>';
    return `<img src="assets/buildings/${file}.png" alt="" draggable="false" decoding="async">`;
  }

  function renderBuildings() {
    const list = $('buildingList');
    const buyMode = $('buyQuantity').value;
    list.innerHTML = BUILDINGS.map(building => {
      const owned = state.buildings[building.id] || 0;
      const name = localized('buildings', building.id, 'name', building.name);
      const desc = localized('buildings', building.id, 'desc', building.desc);
      const quantity = buyMode === 'max' ? affordableQuantity(building) : Number(buyMode);
      const cost = quantity > 0 ? costForQuantity(building, quantity) : buildingPrice(building);
      const canBuy = quantity > 0 && state.cookies >= cost;
      const unitCps = building.cps * buildingMultiplier(building.id) * globalMultiplier();
      const totalCps = unitCps * owned;
      const count = quantity > 1 ? `×${quantity}` : tr('strings', 'buy', 'BUY');
      const aria = tr('strings', 'buyAria', 'Buy {n} {name} for {cost} cookies', { n: quantity, name, cost: formatNumber(cost) });
      return `<div class="building-row${canBuy ? ' affordable' : ''}" data-building="${building.id}">
        <div class="building-art" aria-hidden="true">${buildingArt(building.id)}</div>
        <div class="building-main"><div class="building-name">${name}</div><div class="building-description">${desc}</div><div class="building-meta">${formatNumber(owned)} ${tr('strings', 'owned', 'OWNED')} · ${formatNumber(totalCps)}/s</div></div>
        <button class="building-buy${canBuy ? ' can-buy' : ''}" data-buy-building="${building.id}" ${canBuy ? '' : 'disabled'} aria-label="${aria}"><small>${count}</small><strong>${formatNumber(cost)}</strong></button>
      </div>`;
    }).join('');
  }

  function renderUpgrades() {
    const visible = UPGRADES.filter(u => !u.hidden || isUpgradeUnlocked(u)).filter(isUpgradeUnlocked);
    const available = visible.filter(u => !state.upgrades.includes(u.id));
    const owned = visible.filter(u => state.upgrades.includes(u.id));
    const ordered = [...available, ...owned];
    if (!ordered.length) {
      $('upgradeList').innerHTML = `<div class="empty-state">${tr('strings', 'emptyUpgrade', 'Your next bright idea is still warming up. Keep baking!')}</div>`;
      return;
    }
    $('upgradeList').innerHTML = ordered.map(upgrade => {
      const bought = state.upgrades.includes(upgrade.id);
      const canBuy = !bought && state.cookies >= upgrade.cost;
      const name = localized('upgrades', upgrade.id, 'name', upgrade.name);
      const desc = localized('upgrades', upgrade.id, 'desc', upgrade.desc);
      return `<div class="upgrade-row"><div class="upgrade-icon" aria-hidden="true">${upgrade.icon}</div><div class="upgrade-copy"><div class="upgrade-name">${name}${bought ? ' ✓' : ''}</div><div class="upgrade-desc">${desc}</div></div><button class="upgrade-price${canBuy ? ' can-buy' : ''}" data-buy-upgrade="${upgrade.id}" ${bought || !canBuy ? 'disabled' : ''}>${bought ? tr('strings', 'alreadyOwned', 'OWNED') : formatNumber(upgrade.cost)}</button></div>`;
    }).join('');
  }

  function renderAchievements() {
    $('achievementList').innerHTML = ACHIEVEMENTS.map(item => {
      const unlocked = state.achievements.includes(item.id);
      const hidden = item.secret && !unlocked;
      const name = localized('achievements', item.id, 'name', item.name);
      const desc = localized('achievements', item.id, 'desc', item.desc);
      const status = unlocked ? tr('strings', 'unlocked', 'UNLOCKED') : hidden ? tr('strings', 'secret', 'SECRET') : tr('strings', 'locked', 'LOCKED');
      const title = hidden ? tr('strings', 'secretDesc', 'A secret achievement. Keep exploring.') : `${name}: ${desc}`;
      return `<div class="achievement-item${unlocked ? ' unlocked' : ''}" title="${title}"><span class="achievement-icon">${hidden ? '？' : item.icon}</span><strong>${hidden ? '???' : name}</strong><small>${status}</small></div>`;
    }).join('');
  }

  function renderStats() {
    const stats = [
      [tr('strings', 'statBatch', 'Cookies in this batch'), formatNumber(state.runBaked)],
      [tr('strings', 'statEver', 'Cookies baked ever'), formatNumber(state.totalBaked)],
      [tr('strings', 'statHand', 'Cookies made by hand'), formatNumber(state.manualBaked)],
      [tr('strings', 'statClicks', 'Total clicks'), formatNumber(state.clicks)],
      [tr('strings', 'statNow', 'Production right now'), `${formatNumber(calculateCps())}/s`],
      [tr('strings', 'statBest', 'Best production'), `${formatNumber(state.bestCps)}/s`],
      [tr('strings', 'statHelpers', 'Helpers hired'), formatNumber(totalBuildings())],
      [tr('strings', 'statRecipes', 'Recipes collected'), `${state.upgrades.length}/${UPGRADES.length}`],
      [tr('strings', 'statBadges', 'Little badges'), `${state.achievements.length}/${ACHIEVEMENTS.length}`],
      [tr('strings', 'statStars', 'Sugar Stars caught'), formatNumber(state.sugarStars)],
      [tr('strings', 'statDust', 'Stardust kept'), formatNumber(state.starDust)],
      [tr('strings', 'statTime', 'Time in the bakery'), formatDuration(state.playSeconds)]
    ];
    $('statsList').innerHTML = stats.map(([label, value]) => `<div class="stats-row"><span>${label}</span><strong>${value}</strong></div>`).join('');
  }

  function formatDuration(seconds) {
    const total = Math.floor(seconds);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const sec = total % 60;
    if (currentLanguage() === 'ru') {
      if (h) return `${h} ч ${m} мин`;
      if (m) return `${m} мин ${sec} сек`;
      return `${sec} сек`;
    }
    if (currentLanguage() === 'de') {
      if (h) return `${h} Std. ${m} Min.`;
      if (m) return `${m} Min. ${sec} Sek.`;
      return `${sec} Sek.`;
    }
    return h ? `${h}h ${m}m` : m ? `${m}m ${sec}s` : `${sec}s`;
  }

  function renderAll() {
    renderEconomy();
    renderBuildings();
    renderProductionFloor();
    renderUpgrades();
    renderAchievements();
    renderStats();
    checkProgress();
  }

  function renderProductionFloor() {
    const host = $('productionRows');
    host.innerHTML = BUILDINGS.map((building, index) => {
      const owned = state.buildings[building.id] || 0;
      const visibleCount = owned > 0 ? Math.min(owned, 10) : 1;
      const sprites = Array.from({ length: visibleCount }, (_, i) =>
        `<span class="production-sprite${owned === 0 ? ' dormant' : ''}" style="--n:${i}" aria-hidden="true">${buildingArt(building.id)}</span>`
      ).join('');
      const extra = owned > visibleCount ? `<span class="lane-extra">+${formatNumber(owned - visibleCount)}</span>` : '';
      const production = owned * building.cps * buildingMultiplier(building.id) * globalMultiplier();
      const name = localized('buildings', building.id, 'name', building.name);
      const status = owned > 0 ? `${formatNumber(owned)} ${tr('strings', 'owned', 'OWNED')} · ${formatNumber(production)}/s` : tr('strings', 'waiting', 'WAITING FOR HELPERS');
      return `<div class="production-lane${owned === 0 ? ' dormant-lane' : ''}" data-lane="${building.id}" style="--lane-index:${index}">
        <div class="lane-head"><strong>${name}</strong><small>${status}</small></div>
        <div class="lane-sprites">${sprites}${extra}</div>
      </div>`;
    }).join('');
  }

  function renderAchievementBadge() {
    $('achievementBadge').textContent = state.achievements.length;
  }

  function switchTab(tab) {
    currentTab = tab;
    document.querySelectorAll('.tab-btn').forEach(button => {
      const active = button.dataset.tab === tab;
      button.classList.toggle('active', active);
      button.setAttribute('aria-selected', String(active));
    });
    $('storeView').hidden = tab !== 'store';
    $('upgradeView').hidden = tab !== 'upgrades';
    $('achievementView').hidden = tab !== 'achievements';
    $('statsView').hidden = tab !== 'stats';
    if (tab === 'store') renderBuildings();
    if (tab === 'upgrades') renderUpgrades();
    if (tab === 'achievements') renderAchievements();
    if (tab === 'stats') renderStats();
  }

  function toast(title, message) {
    const stack = $('toastStack');
    const id = ++toastId;
    const element = document.createElement('div');
    element.className = 'toast';
    element.dataset.toast = String(id);
    const strong = document.createElement('strong');
    const span = document.createElement('span');
    strong.textContent = title;
    span.textContent = message;
    element.append(strong, span);
    stack.appendChild(element);
    while (stack.children.length > 3) stack.firstElementChild?.remove();
    setTimeout(() => element.remove(), 2800);
  }

  function sound(type) {
    if (!state.settings.sound || window.PokiBridge?.isAdActive()) return;
    try {
      audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
      if (audioContext.state === 'suspended') audioContext.resume();
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const frequencies = { click: 510, buy: 620, upgrade: 740, achievement: 880, star: 1050 };
      osc.type = type === 'click' ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(frequencies[type] || 440, audioContext.currentTime);
      osc.frequency.exponentialRampToValueAtTime((frequencies[type] || 440) * 1.35, audioContext.currentTime + 0.065);
      gain.gain.setValueAtTime(0.055, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.11);
      osc.connect(gain); gain.connect(audioContext.destination);
      osc.start(); osc.stop(audioContext.currentTime + 0.12);
    } catch (_) { /* Audio is optional. */ }
  }

  function setSound(enabled) {
    state.settings.sound = enabled;
    $('soundToggle').classList.toggle('sound-on', enabled);
    $('soundToggle').textContent = enabled ? '♫' : '♪';
    $('soundToggle').setAttribute('title', enabled ? tr('strings', 'soundOn', 'Turn sound off') : tr('strings', 'soundOff', 'Turn sound on'));
    saveState();
  }

  function exportSave() {
    const data = JSON.stringify({ ...state, lastSeen: now() });
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `biscuit-cosmos-save-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast(tr('strings', 'recipeCopied', 'RECIPE BOOK COPIED'), tr('strings', 'saveReady', 'Your save file is ready. Keep it somewhere cozy.'));
  }

  function importSaveFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed !== 'object' || !parsed.buildings || typeof parsed.cookies !== 'number') throw new Error('Invalid save');
        localStorage.setItem(SAVE_KEY, JSON.stringify(parsed));
        location.reload();
      } catch (_) {
        toast(tr('strings', 'badRecipe', 'THAT RECIPE LOOKS SMUDGED'), tr('strings', 'invalidSave', 'This file is not a valid Biscuit Cosmos save.'));
      }
    };
    reader.readAsText(file);
  }

  function resetSave() {
    window.PokiBridge?.pause();
    if (!confirm(tr('strings', 'resetConfirm', 'Start a completely fresh bakery? This removes the save on this device. Export first if you want to keep it.'))) {
      window.PokiBridge?.resume();
      return;
    }
    try {
      localStorage.removeItem(SAVE_KEY);
      localStorage.removeItem(OLD_SAVE_KEY);
    } catch (error) {
      console.warn('Browser storage is unavailable; the current save could not be removed.', error);
    }
    location.reload();
  }

  function tick() {
    if (!isRunning) return;
    const time = performance.now();
    const delta = Math.min(1, Math.max(0, (time - lastTick) / 1000));
    lastTick = time;
    if (delta <= 0) return;
    const cps = calculateCps();
    if (cps > 0) {
      const earned = cps * delta;
      state.cookies += earned;
      state.totalBaked += earned;
      state.runBaked += earned;
      state.bestCps = Math.max(state.bestCps, cps);
    }
    state.playSeconds += delta;
    quietMinuteTimer += delta;
    if (quietMinuteTimer >= 60 && now() - lastInteractionAt >= 60000) state.secrets.quietMinute = true;
    if (activeBoostUntil && time >= activeBoostUntil) {
      activeBoostUntil = 0;
      activeBoostMultiplier = 1;
      toast(tr('strings', 'sugarSettled', 'THE SUGAR RUSH HAS SETTLED'), tr('strings', 'backToNormal', 'Back to ordinary, excellent baking.'));
    }
    if (now() - lastSave >= 5000 && state.settings.autosave) saveState();
    renderEconomy();
    if (Math.floor(time / 1000) !== Math.floor((time - delta * 1000) / 1000)) {
      renderBuildings();
      renderProductionFloor();
      if (currentTab === 'upgrades') renderUpgrades();
      if (currentTab === 'achievements') renderAchievements();
      if (currentTab === 'stats') renderStats();
      checkProgress();
    }
  }

  function changeFlavour() {
    const flavours = LOCALES[currentLanguage()]?.flavours || FLAVOUR_LINES;
    const line = flavours[Math.floor(Math.random() * flavours.length)];
    $('flavourLine').textContent = line;
    const ticker = $('newsLine');
    if (ticker) ticker.textContent = line.replace(/[“”]/g, '');
  }

  function bindEvents() {
    $('bigCookie').addEventListener('pointerdown', event => { event.preventDefault(); cookieClick(event); });
    $('bigCookie').addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); cookieClick(null); }
    });
    $('buildingList').addEventListener('click', event => {
      const button = event.target.closest('[data-buy-building]');
      if (button && !button.disabled) buyBuilding(button.dataset.buyBuilding);
    });
    $('upgradeList').addEventListener('click', event => {
      const button = event.target.closest('[data-buy-upgrade]');
      if (button && !button.disabled) buyUpgrade(button.dataset.buyUpgrade);
    });
    $('buyQuantity').addEventListener('change', renderBuildings);
    $('languageSelect').addEventListener('change', event => {
      state.settings.language = ['en', 'ru', 'de'].includes(event.target.value) ? event.target.value : 'en';
      applyLanguage();
      saveState();
      changeFlavour();
    });
    document.querySelectorAll('[data-tab]').forEach(button => button.addEventListener('click', () => switchTab(button.dataset.tab)));
    $('sugarStar').addEventListener('click', catchSugarStar);
    $('brandMark').addEventListener('click', event => {
      event.preventDefault();
      state.secrets.sealTaps++;
      if (state.secrets.sealTaps === 7) {
        toast(tr('strings', 'sealWink', 'DID THE SEAL JUST WINK?'), tr('strings', 'spoonFound', 'A tiny spoon has appeared in the recipe book.'));
        state.secrets.tinySpoon = true;
        renderUpgrades();
        checkProgress();
      }
      saveState();
    });
    $('soundToggle').addEventListener('click', () => setSound(!state.settings.sound));
    $('settingsOpen').addEventListener('click', () => { window.PokiBridge?.pause(); $('settingsModal').showModal(); });
    document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => $(button.dataset.close).close()));
    document.querySelectorAll('dialog').forEach(dialog => {
      dialog.addEventListener('close', () => window.PokiBridge?.resume());
    });
    window.addEventListener('poki:ad-state', event => {
      const adIsActive = Boolean(event.detail?.active);
      isRunning = !adIsActive && !document.hidden;
      lastTick = performance.now();
      if (audioContext) {
        if (adIsActive && audioContext.state === 'running') audioContext.suspend().catch(() => {});
        if (!adIsActive && state.settings.sound && audioContext.state === 'suspended') audioContext.resume().catch(() => {});
      }
    });
    $('reducedMotion').addEventListener('change', event => { state.settings.reducedMotion = event.target.checked; document.documentElement.classList.toggle('reduced-motion', event.target.checked); saveState(); });
    $('fullNumbers').addEventListener('change', event => { state.settings.fullNumbers = event.target.checked; renderAll(); saveState(); });
    $('autosaveToggle').addEventListener('change', event => { state.settings.autosave = event.target.checked; if (event.target.checked) saveState(); });
    $('exportSave').addEventListener('click', exportSave);
    $('importSave').addEventListener('click', () => $('importFile').click());
    $('importFile').addEventListener('change', event => importSaveFile(event.target.files?.[0]));
    $('resetSave').addEventListener('click', resetSave);
    $('prestigeButton').addEventListener('click', openPrestige);
    $('confirmPrestige').addEventListener('click', confirmPrestige);
    window.addEventListener('beforeunload', () => { saveState(); window.PokiBridge?.pause(); });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        isRunning = false;
        window.PokiBridge?.pause();
        saveState();
      } else {
        const elapsed = Math.max(0, Math.min(MAX_OFFLINE_SECONDS, (now() - state.lastSeen) / 1000));
        const earned = calculateCps() * elapsed;
        if (earned > 0.5) {
          state.cookies += earned;
          state.totalBaked += earned;
          state.runBaked += earned;
          toast(tr('strings', 'helpersKept', 'YOUR HELPERS KEPT BAKING'), tr('strings', 'helpersOffline', 'They made {n} cookies while you were away.', { n: formatNumber(earned) }));
        }
        lastTick = performance.now();
        isRunning = true;
        saveState();
        renderAll();
        window.PokiBridge?.resume();
      }
    });
    window.addEventListener('blur', saveState);
    document.addEventListener('keydown', event => {
      const tag = document.activeElement?.tagName || '';
      const isFormControl = ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag);
      if (!isFormControl && ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
        event.preventDefault();
        if (event.code === 'Space' && tag !== 'BUTTON') cookieClick(null);
      }
    });
    window.addEventListener('wheel', event => {
      if (!event.target.closest('.production-world, .tab-content')) event.preventDefault();
    }, { passive: false });
  }

  function initSettings() {
    $('reducedMotion').checked = state.settings.reducedMotion;
    $('fullNumbers').checked = state.settings.fullNumbers;
    $('autosaveToggle').checked = state.settings.autosave;
    $('languageSelect').value = state.settings.language || 'en';
    $('soundToggle').classList.toggle('sound-on', state.settings.sound);
    $('soundToggle').textContent = state.settings.sound ? '♫' : '♪';
    $('soundToggle').setAttribute('title', state.settings.sound ? tr('strings', 'soundOn', 'Turn sound off') : tr('strings', 'soundOff', 'Turn sound on'));
    if (state.settings.reducedMotion) document.documentElement.classList.add('reduced-motion');
  }

  function init() {
    applyOfflineEarnings();
    const hour = new Date().getHours();
    if (hour >= 2 && hour < 4) state.secrets.nightOwl = true;
    initSettings();
    applyLanguage();
    bindEvents();
    renderAll();
    changeFlavour();
    setInterval(tick, 100);
    flavourTimer = setInterval(changeFlavour, 30000);
    scheduleSugarStar();
    setTimeout(() => { if ($('clickHint')) $('clickHint').style.opacity = '.35'; }, 8000);
    saveState();
    window.PokiBridge?.gameReady();
  }

  init();
})();
