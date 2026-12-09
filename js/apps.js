'use strict';

/* ============================================================
   APP SCREENS — every dock icon / tile opens a working screen.
   ============================================================ */

state.appScreen = null;
state.photos = [];
state.browserPage = 'home';
state.browserUrl = 'horizon';
state.browserSub = null;
state.galleryIndex = -1;
state.filesPath = [];
state.storeInstalled = {};
state.peopleIndex = 0;
state.calling = null;
state.tvChannel = 0;
state.tvPlaying = true;
state.worldIndex = -1;
state.worldVisiting = false;
state.worldsFav = {};
state.alarmOn = false;
state.privacy = { activity: true, location: false, ads: true };
state.accountOut = false;
state.castSearching = false;
state.castDevice = null;
state.castConnected = false;
state.fileSelected = null;

const APP_META = {
  explore: { name: 'Обзор', icon: 'compass', color: '#3b82f6' },
  store: { name: 'Магазин', icon: 'bag', color: '#2563eb' },
  browser: { name: 'Браузер', icon: 'globe', color: '#8b5cf6' },
  gallery: { name: 'Галерея', icon: 'photo', color: '#f472b6' },
  people: { name: 'Люди', icon: 'users', color: '#34d399' },
  files: { name: 'Файлы', icon: 'folder', color: '#f59e0b' },
  tv: { name: 'ТВ', icon: 'tv', color: '#ef4444' },
  worlds: { name: 'Worlds', icon: 'planet', color: '#a78bfa' },
  settings: { name: 'Настройки', icon: 'gear', color: '#64748b' },
  clock: { name: 'Часы', icon: 'clock', color: '#0f172a' },
  camera: { name: 'Камера', icon: 'camera', color: '#14b8a6' },
  more: { name: 'Ещё', icon: 'dots', color: '#27272a' },
  privacy: { name: 'Конфиденциальность', icon: 'users', color: '#4f8dff' },
  account: { name: 'Аккаунт', icon: 'heart', color: '#e2607a' },
  cast: { name: 'Трансляция', icon: 'tv', color: '#5aa0e8' },
  about: { name: 'О системе', icon: 'planet', color: '#4f9de0' }
};

/* ---------------- small helpers ---------------- */

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function chip(c, x, y, s, color, iconName, iconSize) {
  const g = c.createLinearGradient(x, y, x + s, y + s);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(255,255,255,0.10)');
  rr(c, x, y, s, s, s * 0.28);
  c.fillStyle = g;
  c.fill();
  drawIcon(c, iconName, x + s / 2, y + s / 2, iconSize || s * 0.48, 'rgba(255,255,255,0.96)', 1.7);
}

function panelCard(c, x, y, w, h, r) {
  rr(c, x, y, w, h, r || 26);
  c.fillStyle = 'rgba(255,255,255,0.045)';
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.07)';
  c.lineWidth = 1.5;
  c.stroke();
}

function pillButton(c, regions, id, x, y, w, h, label, action, accent) {
  rr(c, x, y, w, h, h / 2);
  if (accent) {
    const g = c.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, accent);
    g.addColorStop(1, 'rgba(255,255,255,0.16)');
    c.fillStyle = g;
  } else {
    c.fillStyle = 'rgba(255,255,255,0.09)';
  }
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.12)';
  c.lineWidth = 1.5;
  c.stroke();
  txt(c, label, x + w / 2, y + h / 2 + 1, '500 21px ' + FONT, 'rgba(255,255,255,0.92)', 'center', 'middle');
  if (regions) {
    regions.push({ id, x, y, w, h, kind: 'rect', r: h / 2, interactive: true, action });
  }
}

function backPill(c, regions, id, label, action, y) {
  const x = 64, h = 56, w = 150;
  const yy = y === undefined ? 182 : y;
  rr(c, x, yy, w, h, h / 2);
  c.fillStyle = 'rgba(255,255,255,0.07)';
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.09)';
  c.lineWidth = 1.5;
  c.stroke();
  txt(c, '←', x + 34, yy + h / 2 + 1, '500 24px ' + FONT, 'rgba(255,255,255,0.85)', 'center', 'middle');
  txt(c, label, x + 60, yy + h / 2 + 1, '500 20px ' + FONT, 'rgba(255,255,255,0.82)', 'left', 'middle');
  regions.push({ id, x, y: yy, w, h, kind: 'rect', r: h / 2, interactive: true, action });
}

function wrap(c, text, x, y, maxW, font, color, lh) {
  if (typeof t === 'function') text = t(text);
  const words = String(text).split(' ');
  let line = '', yy = y;
  words.forEach((w) => {
    const test = line ? line + ' ' + w : w;
    if (measure(c, test, font) > maxW && line) {
      txt(c, line, x, yy, font, color);
      line = w;
      yy += lh;
    } else {
      line = test;
    }
  });
  if (line) txt(c, line, x, yy, font, color);
  return yy + lh;
}

function drawPhoto(c, x, y, w, h, seed, radius) {
  const r = radius === undefined ? 24 : radius;
  const rnd = mulberry32(seed * 7919 + 13);
  const hue = Math.floor(rnd() * 360);
  c.save();
  rr(c, x, y, w, h, r);
  c.clip();
  const sky = c.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, 'hsl(' + hue + ',58%,76%)');
  sky.addColorStop(0.55, 'hsl(' + ((hue + 26) % 360) + ',62%,60%)');
  sky.addColorStop(1, 'hsl(' + ((hue + 60) % 360) + ',48%,32%)');
  c.fillStyle = sky;
  c.fillRect(x, y, w, h);

  c.globalAlpha = 0.72;
  c.fillStyle = '#fffdf5';
  c.beginPath();
  c.arc(x + w * (0.18 + rnd() * 0.64), y + h * (0.18 + rnd() * 0.22), h * 0.09, 0, Math.PI * 2);
  c.fill();
  c.globalAlpha = 1;

  for (let i = 0; i < 4; i++) {
    const base = y + h * (0.62 + i * 0.1 + rnd() * 0.05);
    c.fillStyle = 'hsla(' + ((hue + 150 + i * 12) % 360) + ',34%,' + (24 + i * 5) + '%,0.5)';
    c.beginPath();
    c.moveTo(x - 20, base);
    c.bezierCurveTo(x + w * 0.3, base - h * (0.18 + rnd() * 0.2), x + w * 0.62, base + h * 0.1, x + w + 20, base - h * 0.05);
    c.lineTo(x + w + 20, y + h);
    c.lineTo(x - 20, y + h);
    c.closePath();
    c.fill();
  }
  c.restore();
}

/* ---------------- header / frame ---------------- */

function drawAppHeader(c, meta, regions) {
  chip(c, 56, 62, 92, meta.color, meta.icon, 44);
  txt(c, meta.name, 176, 96, '600 46px ' + FONT, '#ffffff', 'left', 'middle');
  txt(c, 'Meta Quest 3 · демонстрация', 178, 138, '400 20px ' + FONT, 'rgba(255,255,255,0.42)', 'left', 'middle');

  const cx = 1688, cy = 101;
  rr(c, cx - 44, cy - 44, 88, 88, 44);
  c.fillStyle = 'rgba(255,255,255,0.06)';
  c.fill();
  drawIcon(c, 'close', cx, cy, 26, 'rgba(255,255,255,0.75)', 1.9);
  regions.push({
    id: 'app-close', x: cx - 46, y: cy - 46, w: 92, h: 92, kind: 'circle',
    interactive: true, tooltip: 'Закрыть', action: () => closeApp()
  });
}

function drawApp() {
  const p = panels.app;
  const c = p.ctx, W = p.pxW, H = p.pxH;
  const key = state.appScreen || 'explore';
  const meta = APP_META[key] || APP_META.explore;
  const regions = [];
  paintGlass(c, W, H, 44);
  drawAppHeader(c, meta, regions);

  const ctx = { c, W, H, regions };
  switch (key) {
    case 'explore': screenExplore(ctx); break;
    case 'store': screenStore(ctx); break;
    case 'browser': screenBrowser(ctx); break;
    case 'gallery': screenGallery(ctx); break;
    case 'camera': screenCamera(ctx); break;
    case 'people': screenPeople(ctx); break;
    case 'files': screenFiles(ctx); break;
    case 'tv': screenTV(ctx); break;
    case 'clock': screenClock(ctx); break;
    case 'worlds': screenWorlds(ctx); break;
    case 'more': screenMore(ctx); break;
    case 'privacy': screenPrivacy(ctx); break;
    case 'account': screenAccount(ctx); break;
    case 'cast': screenCast(ctx); break;
    case 'about': screenAbout(ctx); break;
    default: screenExplore(ctx);
  }

  p.regions = regions;
  p.texture.needsUpdate = true;
}

/* ---------------- Обзор ---------------- */

function screenExplore(ctx) {
  const { c, regions } = ctx;

  rr(c, 64, 206, 1672, 300, 30);
  const g = c.createLinearGradient(64, 206, 1200, 500);
  g.addColorStop(0, 'rgba(64,110,220,0.55)');
  g.addColorStop(0.55, 'rgba(120,70,200,0.32)');
  g.addColorStop(1, 'rgba(255,255,255,0.04)');
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.09)';
  c.lineWidth = 1.5;
  c.stroke();

  txt(c, 'Horizon Home', 112, 286, '600 48px ' + FONT, '#ffffff', 'left', 'middle');
  wrap(c, 'Ваш виртуальный дом. Библиотека, магазин и настройки всегда под рукой — двигайте руку мышью и щёлкайте щипком.', 112, 344, 900, '400 24px ' + FONT, 'rgba(255,255,255,0.62)', 34);
  pillButton(c, regions, 'explore-library', 112, 418, 320, 64, 'Открыть библиотеку', () => openLibrary(), '#4d8dff');

  txt(c, 'Рекомендуем', 64, 566, '600 26px ' + FONT, 'rgba(255,255,255,0.7)', 'left', 'middle');
  const recs = ['store', 'browser', 'gallery', 'worlds'];
  recs.forEach((key, i) => {
    const x = 64 + i * 425, y = 604;
    panelCard(c, x, y, 397, 300, 28);
    chip(c, x + 32, y + 32, 84, APP_META[key].color, APP_META[key].icon, 40);
    txt(c, APP_META[key].name, x + 32, y + 158, '500 30px ' + FONT, '#ffffff', 'left', 'middle');
    txt(c, 'Открыть приложение', x + 32, y + 200, '400 20px ' + FONT, 'rgba(255,255,255,0.45)', 'left', 'middle');
    txt(c, '→', x + 352, y + 158, '400 28px ' + FONT, 'rgba(255,255,255,0.5)', 'center', 'middle');
    regions.push({ id: 'explore-' + key, x, y, w: 397, h: 300, kind: 'rect', r: 28, interactive: true, action: () => goApp(key) });
  });
}

/* ---------------- Магазин ---------------- */

const STORE_ITEMS = ['worlds', 'tv', 'camera', 'browser', 'gallery', 'clock'];

function screenStore(ctx) {
  const { c, regions } = ctx;
  txt(c, 'Приложения и игры', 64, 196, '500 26px ' + FONT, 'rgba(255,255,255,0.55)', 'left', 'middle');

  STORE_ITEMS.forEach((key, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 64 + col * 566, y = 240 + row * 356;
    const installed = !!state.storeInstalled[key];
    panelCard(c, x, y, 540, 300, 28);
    chip(c, x + 32, y + 32, 92, APP_META[key].color, APP_META[key].icon, 44);
    txt(c, APP_META[key].name, x + 148, y + 62, '500 32px ' + FONT, '#ffffff', 'left', 'middle');
    txt(c, installed ? 'Установлено на устройстве' : 'Бесплатно · 240 МБ', x + 148, y + 102,
      '400 20px ' + FONT, installed ? 'rgba(126,231,164,0.9)' : 'rgba(255,255,255,0.45)', 'left', 'middle');
    wrap(c, installed ? 'Приложение готово к запуску в демо-интерфейсе.' : 'Нажмите, чтобы установить и открыть приложение.', x + 32, y + 168, 470, '400 21px ' + FONT, 'rgba(255,255,255,0.5)', 30);

    rr(c, x + 32, y + 232, 200, 56, 28);
    c.fillStyle = installed ? 'rgba(110,220,160,0.22)' : 'rgba(255,255,255,0.12)';
    c.fill();
    txt(c, installed ? 'Открыть' : 'Установить', x + 132, y + 261, '500 20px ' + FONT, 'rgba(255,255,255,0.92)', 'center', 'middle');

    regions.push({
      id: 'store-' + key, x, y, w: 540, h: 300, kind: 'rect', r: 28, interactive: true,
      action: () => {
        if (!installed) {
          state.storeInstalled[key] = true;
          playClick(880);
          toast('«' + APP_META[key].name + '» установлено (демо)', 1600);
          drawApp();
        } else {
          goApp(key);
        }
      }
    });
  });
}

/* ---------------- Браузер ---------------- */

const BROWSER_PAGES = {
  horizon: {
    title: 'Meta Horizon',
    url: 'meta.com/horizon',
    text: 'Добро пожаловать в Horizon — социальное пространство Meta. Здесь можно собрать друзей в виртуальной комнате, посмотреть вместе видео и обсудить планы.',
    links: ['Поиск', 'Профиль', 'Настройки']
  },
  wiki: {
    title: 'Википедия',
    url: 'ru.wikipedia.org',
    text: 'Свободная энциклопедия, которую может редактировать каждый. Более двух миллионов статей на русском языке — от истории и науки до техники и искусства.',
    links: ['Статья дня', 'Случайная', 'Порталы']
  },
  weather: {
    title: 'Погода',
    url: 'weather.example',
    text: 'Сегодня +18 °C, переменная облачность, ветер 3 м/с. Завтра ожидается небольшой дождь и до +15 °C. В выходные потеплеет до +21 °C.',
    links: ['На 5 дней', 'Осадки', 'Карта']
  },
  video: {
    title: 'Видео',
    url: 'video.example',
    text: 'Подборка демонстрационных роликов о виртуальной реальности: обзоры устройств, интерфейсы и короткие документальные фильмы.',
    links: ['Популярное', 'Новинки', 'Подписки']
  }
};

const BROWSER_LINKS = {
  horizon: {
    'Поиск': {
      title: 'Поиск в Horizon',
      text: 'Найдите друзей, миры и события. В демо-поиске уже есть несколько подборок, чтобы показать, как работает переход между страницами.',
      rows: [['Люди', '24 онлайн'], ['Миры', '18 доступно'], ['События', '3 сегодня']]
    },
    'Профиль': {
      title: 'Профиль Horizon',
      text: 'Личная страница пользователя: аватар, статус, друзья и любимые миры. Здесь же можно изменить видимость профиля.',
      rows: [['Имя', 'Иван Петров'], ['Друзья', '24'], ['Статус', 'В сети']]
    },
    'Настройки': {
      title: 'Настройки Horizon',
      text: 'Параметры социального пространства: приватность, уведомления, микрофон и отображение активности друзьям.',
      rows: [['Приватность', 'Только друзья'], ['Уведомления', 'Включены'], ['Микрофон', 'Выключен']]
    }
  },
  wiki: {
    'Статья дня': {
      title: 'История виртуальной реальности',
      text: 'Первые VR-устройства появились задолго до современных шлемов. Сегодня виртуальная реальность используется в играх, обучении, медицине и проектировании.',
      rows: [['Раздел', 'История'], ['Время чтения', '6 минут'], ['Язык', 'Русский']]
    },
    'Случайная': {
      title: 'Случайная статья: космос',
      text: 'Космос остаётся одной из самых изучаемых и одновременно загадочных тем. Телескопы помогают наблюдать далёкие галактики и изучать состав звёзд.',
      rows: [['Раздел', 'Астрономия'], ['Источников', '42'], ['Статус', 'Демо']]
    },
    'Порталы': {
      title: 'Порталы Википедии',
      text: 'Тематические порталы собирают статьи по направлениям: наука, техника, искусство, история и культура.',
      rows: [['Наука', '12 400 статей'], ['Техника', '8 900 статей'], ['Искусство', '6 300 статей']]
    }
  },
  weather: {
    'На 5 дней': {
      title: 'Прогноз на 5 дней',
      text: 'Переменная облачность сменится небольшим дождём, а к выходным потеплеет. Данные демонстрационные и не обновляются из интернета.',
      rows: [['Сегодня', '+18 °C'], ['Завтра', '+15 °C, дождь'], ['Воскресенье', '+21 °C']]
    },
    'Осадки': {
      title: 'Осадки и ветер',
      text: 'Вероятность дождя остается умеренной. Ветер слабый, порывы до 5 м/с. Ночью возможна небольшая облачность.',
      rows: [['Дождь', '40%'], ['Снег', '0%'], ['Ветер', '3 м/с']]
    },
    'Карта': {
      title: 'Карта погоды',
      text: 'Демонстрационная карта региона показывает текущую температуру и облачность. Переключение слоёв доступно кнопками ниже.',
      rows: [['Регион', 'Москва'], ['Температура', '+18 °C'], ['Облачность', 'Переменная']]
    }
  },
  video: {
    'Популярное': {
      title: 'Популярные видео',
      text: 'Подборка роликов о виртуальной реальности: обзоры шлемов, демонстрации интерфейсов и короткие документальные фильмы.',
      rows: [['Обзоры', '12 видео'], ['Документальное', '8 видео'], ['Интерфейсы', '5 видео']]
    },
    'Новинки': {
      title: 'Новые видео',
      text: 'Свежие демонстрационные ролики за последнюю неделю. Видеопоток в демо не воспроизводится, но карточки и переходы работают.',
      rows: [['Сегодня', '3 видео'], ['На этой неделе', '11 видео'], ['Подписки', '7 видео']]
    },
    'Подписки': {
      title: 'Мои подписки',
      text: 'Каналы, на которые оформлена подписка. Новые выпуски появляются в ленте и на главной странице браузера.',
      rows: [['Каналы', '6'], ['Новые выпуски', '4'], ['Уведомления', 'Включены']]
    }
  }
};

function drawBrowserGlyph(c, name, x, y, size, color) {
  c.save();
  c.translate(x, y);
  c.scale(size / 24, size / 24);
  c.translate(-12, -12);
  c.strokeStyle = color;
  c.lineWidth = 2.2;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  if (name === 'back') {
    c.beginPath(); c.moveTo(15, 5.5); c.lineTo(8, 12); c.lineTo(15, 18.5); c.stroke();
  } else if (name === 'home') {
    c.beginPath(); c.moveTo(3.8, 11.2); c.lineTo(12, 4); c.lineTo(20.2, 11.2); c.stroke();
    c.beginPath(); c.moveTo(6.2, 10.2); c.lineTo(6.2, 20); c.lineTo(17.8, 20); c.lineTo(17.8, 10.2); c.stroke();
  } else {
    c.beginPath(); c.arc(12, 12, 7, -0.7, 4.6); c.stroke();
    c.beginPath(); c.moveTo(18.4, 5.2); c.lineTo(19, 10.6); c.lineTo(13.8, 9.2); c.stroke();
  }
  c.restore();
}

function browserHome() {
  state.browserPage = 'home';
  state.browserSub = null;
  playClick(700);
  drawApp();
}

function browserBack() {
  if (state.browserPage === 'sub') {
    state.browserPage = 'page';
    state.browserSub = null;
  } else if (state.browserPage === 'page') {
    state.browserPage = 'home';
    state.browserSub = null;
  } else {
    toast('Вы уже на главной странице браузера', 1300);
    return;
  }
  playClick(620);
  drawApp();
}

function browserRefresh() {
  playClick(770);
  drawApp();
  toast('Страница обновлена', 900);
}

function openBrowserPage(key) {
  state.browserUrl = key;
  state.browserPage = 'page';
  state.browserSub = null;
  playClick(760);
  drawApp();
}

function openBrowserLink(index) {
  const page = BROWSER_PAGES[state.browserUrl];
  const link = page.links[index];
  const info = (BROWSER_LINKS[state.browserUrl] || {})[link];
  if (!info) {
    toast('Ссылка «' + link + '» пока недоступна', 1400);
    return;
  }
  state.browserSub = info;
  state.browserPage = 'sub';
  playClick(790);
  drawApp();
}

function drawBrowserToolbar(c, regions) {
  rr(c, 64, 190, 1672, 66, 24);
  c.fillStyle = 'rgba(255,255,255,0.06)';
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.09)';
  c.lineWidth = 1.5;
  c.stroke();

  const nav = [
    { id: 'browser-nav-back', icon: 'back', x: 102, tooltip: 'Назад', action: browserBack },
    { id: 'browser-nav-home', icon: 'home', x: 158, tooltip: 'На главную', action: browserHome },
    { id: 'browser-nav-refresh', icon: 'refresh', x: 214, tooltip: 'Обновить', action: browserRefresh }
  ];
  nav.forEach((b) => {
    c.beginPath();
    c.arc(b.x, 223, 21, 0, Math.PI * 2);
    c.fillStyle = 'rgba(255,255,255,0.075)';
    c.fill();
    drawBrowserGlyph(c, b.icon, b.x, 223, 19, 'rgba(255,255,255,0.82)');
    regions.push({
      id: b.id, x: b.x - 24, y: 199, w: 48, h: 48, kind: 'circle', interactive: true,
      tooltip: b.tooltip, action: b.action
    });
  });

  c.strokeStyle = 'rgba(255,255,255,0.09)';
  c.lineWidth = 1.4;
  c.beginPath();
  c.moveTo(248, 204);
  c.lineTo(248, 242);
  c.stroke();

  drawIcon(c, 'globe', 276, 223, 24, 'rgba(255,255,255,0.55)', 1.7);
  let shown = 'meta.com';
  if (state.browserPage === 'page') shown = BROWSER_PAGES[state.browserUrl].url;
  if (state.browserPage === 'sub' && state.browserSub) {
    shown = BROWSER_PAGES[state.browserUrl].url + ' / ' + state.browserSub.title;
  }
  txt(c, shown, 306, 224, '400 22px ' + FONT, 'rgba(255,255,255,0.75)', 'left', 'middle');
  txt(c, 'Демо-браузер', 1712, 224, '400 18px ' + FONT, 'rgba(255,255,255,0.26)', 'right', 'middle');
}

function screenBrowserSub(ctx, page) {
  const { c, regions } = ctx;
  const sub = state.browserSub;

  backPill(c, regions, 'browser-sub-back', 'Назад', browserBack);
  chip(c, 64, 260, 76, '#4d8dff', 'globe', 36);
  txt(c, sub.title, 162, 292, '600 42px ' + FONT, '#ffffff', 'left', 'middle');
  txt(c, page.url + ' / ' + sub.title, 164, 330, '400 20px ' + FONT, 'rgba(255,255,255,0.38)', 'left', 'middle');

  wrap(c, sub.text, 64, 404, 1180, '400 25px ' + FONT, 'rgba(255,255,255,0.66)', 38);
  txt(c, 'Демонстрационная страница · интернет не используется', 64, 690, '400 20px ' + FONT, 'rgba(255,255,255,0.3)', 'left', 'middle');

  txt(c, 'Сведения', 1320, 300, '600 24px ' + FONT, 'rgba(255,255,255,0.7)', 'left', 'middle');
  (sub.rows || []).forEach((row, i) => {
    const y = 340 + i * 82;
    panelCard(c, 1320, y, 416, 68, 18);
    txt(c, row[0], 1352, y + 34, '400 20px ' + FONT, 'rgba(255,255,255,0.5)', 'left', 'middle');
    txt(c, row[1], 1702, y + 34, '500 20px ' + FONT, 'rgba(255,255,255,0.9)', 'right', 'middle');
  });

  pillButton(c, regions, 'browser-sub-home', 64, 790, 230, 64, 'На главную', browserHome, '#4d8dff');
  pillButton(c, regions, 'browser-sub-refresh', 314, 790, 200, 64, 'Обновить', browserRefresh);
}

function screenBrowser(ctx) {
  const { c, regions } = ctx;
  drawBrowserToolbar(c, regions);

  if (state.browserPage === 'home') {
    txt(c, 'Быстрый доступ', 64, 316, '600 27px ' + FONT, 'rgba(255,255,255,0.72)', 'left', 'middle');
    const keys = ['horizon', 'wiki', 'weather', 'video'];
    keys.forEach((key, i) => {
      const x = 64 + i * 425, y = 356;
      const page = BROWSER_PAGES[key];
      panelCard(c, x, y, 397, 230, 26);
      chip(c, x + 28, y + 28, 72, i % 2 ? '#3f7ef0' : '#6d5cf0', i % 2 ? 'globe' : 'compass', 34);
      txt(c, page.title, x + 28, y + 140, '500 28px ' + FONT, '#ffffff', 'left', 'middle');
      txt(c, page.url, x + 28, y + 176, '400 18px ' + FONT, 'rgba(255,255,255,0.4)', 'left', 'middle');
      regions.push({
        id: 'browser-open-' + key, x, y, w: 397, h: 230, kind: 'rect', r: 26, interactive: true,
        action: () => openBrowserPage(key)
      });
    });
    txt(c, 'Демо-страницы открываются без интернета', 64, 660, '400 20px ' + FONT, 'rgba(255,255,255,0.32)', 'left', 'middle');
    return;
  }

  const page = BROWSER_PAGES[state.browserUrl];
  if (state.browserPage === 'sub' && state.browserSub) {
    screenBrowserSub(ctx, page);
    return;
  }

  backPill(c, regions, 'browser-page-back', 'К началу', browserBack);
  txt(c, page.title, 64, 300, '600 52px ' + FONT, '#ffffff', 'left', 'middle');
  txt(c, page.url, 64, 348, '400 21px ' + FONT, 'rgba(255,255,255,0.36)', 'left', 'middle');
  let yy = wrap(c, page.text, 64, 404, 1180, '400 25px ' + FONT, 'rgba(255,255,255,0.66)', 38);
  wrap(c, 'Демо-страница: ссылки открывают локальные подстраницы, интернет не используется.', 64, yy + 20, 1180, '400 22px ' + FONT, 'rgba(255,255,255,0.34)', 32);

  txt(c, 'Ссылки', 1320, 300, '600 24px ' + FONT, 'rgba(255,255,255,0.7)', 'left', 'middle');
  page.links.forEach((link, i) => {
    const y = 340 + i * 76;
    panelCard(c, 1320, y, 416, 62, 18);
    drawIcon(c, 'globe', 1352, y + 31, 20, 'rgba(255,255,255,0.5)', 1.7);
    txt(c, link, 1384, y + 32, '400 20px ' + FONT, 'rgba(255,255,255,0.7)', 'left', 'middle');
    txt(c, '›', 1700, y + 32, '400 26px ' + FONT, 'rgba(255,255,255,0.35)', 'center', 'middle');
    regions.push({
      id: 'browser-link-' + i, x: 1320, y, w: 416, h: 62, kind: 'rect', r: 18, interactive: true,
      action: () => openBrowserLink(i)
    });
  });
}

/* ---------------- Галерея ---------------- */

function photoSeedAt(i) {
  if (i < 8) return 3000 + i * 317;
  return state.photos[i - 8] || 4242;
}

function photoCount() {
  return 8 + state.photos.length;
}

function screenGallery(ctx) {
  const { c, regions } = ctx;

  if (state.galleryIndex >= 0 && state.galleryIndex < photoCount()) {
    const i = state.galleryIndex;
    drawPhoto(c, 64, 190, 1200, 720, photoSeedAt(i), 28);
    panelCard(c, 1296, 190, 440, 720, 28);
    txt(c, 'Снимок ' + (i + 1) + ' из ' + photoCount(), 1328, 240, '500 26px ' + FONT, '#ffffff', 'left', 'middle');
    txt(c, 'Panorama · 4096×2048', 1328, 282, '400 20px ' + FONT, 'rgba(255,255,255,0.45)', 'left', 'middle');
    txt(c, 'Демо-изображение, сгенерировано процедурно.', 1328, 340, '400 19px ' + FONT, 'rgba(255,255,255,0.32)', 'left', 'middle');
    pillButton(c, regions, 'gallery-prev', 1328, 420, 180, 60, '← Назад', () => {
      state.galleryIndex = (i - 1 + photoCount()) % photoCount(); drawApp();
    });
    pillButton(c, regions, 'gallery-next', 1524, 420, 180, 60, 'Вперёд →', () => {
      state.galleryIndex = (i + 1) % photoCount(); drawApp();
    });
    pillButton(c, regions, 'gallery-index', 1328, 504, 376, 60, 'Все снимки', () => {
      state.galleryIndex = -1; drawApp();
    });
    backButtonGallery(c, regions);
    return;
  }

  const gridCount = Math.min(photoCount(), 16);
  txt(c, photoCount() + ' снимков' + (photoCount() > 16 ? ' · показаны первые 16' : ''),
    64, 190, '400 21px ' + FONT, 'rgba(255,255,255,0.4)', 'left', 'middle');
  for (let i = 0; i < gridCount; i++) {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 64 + col * 423, y = 226 + row * 262;
    drawPhoto(c, x, y, 397, 232, photoSeedAt(i), 22);
    regions.push({
      id: 'gallery-photo-' + i, x, y, w: 397, h: 232, kind: 'rect', r: 22, interactive: true,
      action: () => { state.galleryIndex = i; drawApp(); }
    });
  }
  pillButton(c, regions, 'gallery-camera', 64, 900, 280, 66, 'Открыть камеру', () => goApp('camera'), '#2fb6a4');
}

function backButtonGallery(c, regions) {
  backPill(c, regions, 'gallery-back', 'К сетке', () => { state.galleryIndex = -1; drawApp(); }, 930);
}

/* ---------------- Камера ---------------- */

function screenCamera(ctx) {
  const { c, regions } = ctx;
  const x = 64, y = 190, w = 1150, h = 660;

  c.save();
  rr(c, x, y, w, h, 28);
  c.clip();
  const sky = c.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#8fb6cf');
  sky.addColorStop(0.5, '#d7c3a2');
  sky.addColorStop(1, '#6b5a45');
  c.fillStyle = sky;
  c.fillRect(x, y, w, h);
  c.fillStyle = 'rgba(255,255,255,0.35)';
  c.beginPath(); c.arc(x + w * 0.68, y + h * 0.3, 58, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(60,74,58,0.45)';
  c.beginPath();
  c.moveTo(x, y + h * 0.66);
  c.bezierCurveTo(x + w * 0.25, y + h * 0.55, x + w * 0.5, y + h * 0.72, x + w, y + h * 0.6);
  c.lineTo(x + w, y + h);
  c.lineTo(x, y + h);
  c.closePath();
  c.fill();
  c.fillStyle = 'rgba(38,30,24,0.55)';
  c.beginPath();
  c.moveTo(x, y + h * 0.8);
  c.bezierCurveTo(x + w * 0.3, y + h * 0.72, x + w * 0.7, y + h * 0.86, x + w, y + h * 0.78);
  c.lineTo(x + w, y + h);
  c.lineTo(x, y + h);
  c.closePath();
  c.fill();

  c.strokeStyle = 'rgba(255,255,255,0.28)';
  c.lineWidth = 2;
  [1 / 3, 2 / 3].forEach((f) => {
    c.beginPath(); c.moveTo(x + w * f, y); c.lineTo(x + w * f, y + h); c.stroke();
    c.beginPath(); c.moveTo(x, y + h * f); c.lineTo(x + w, y + h * f); c.stroke();
  });
  c.strokeStyle = 'rgba(255,255,255,0.75)';
  c.lineWidth = 4;
  [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]].forEach((p) => {
    c.beginPath();
    c.moveTo(p[0] + p[2] * 46, p[1]);
    c.lineTo(p[0], p[1]);
    c.lineTo(p[0], p[1] + p[3] * 46);
    c.stroke();
  });
  c.strokeStyle = 'rgba(255,255,255,0.5)';
  c.lineWidth = 2;
  c.beginPath(); c.arc(x + w / 2, y + h / 2, 26, 0, Math.PI * 2); c.stroke();
  c.restore();
  regions.push({
    id: 'camera-preview', x, y, w, h, kind: 'rect', r: 28, interactive: true,
    action: () => capturePhoto()
  });

  panelCard(c, 1250, 190, 486, 660, 28);
  txt(c, 'Камера', 1282, 236, '600 30px ' + FONT, '#ffffff', 'left', 'middle');
  txt(c, 'Снимков: ' + state.photos.length, 1282, 278, '400 21px ' + FONT, 'rgba(255,255,255,0.45)', 'left', 'middle');

  const bx = 1330, by = 340;
  c.beginPath(); c.arc(bx + 110, by + 110, 96, 0, Math.PI * 2);
  c.fillStyle = 'rgba(255,255,255,0.10)';
  c.fill();
  c.beginPath(); c.arc(bx + 110, by + 110, 74, 0, Math.PI * 2);
  c.fillStyle = 'rgba(255,255,255,0.9)';
  c.fill();
  txt(c, 'Снять', bx + 110, by + 240, '500 22px ' + FONT, 'rgba(255,255,255,0.75)', 'center', 'middle');
  regions.push({
    id: 'camera-shutter', x: bx, y: by, w: 220, h: 220, kind: 'circle', interactive: true,
    tooltip: 'Сделать снимок', action: () => capturePhoto()
  });

  if (state.photos.length) {
    drawPhoto(c, 1282, 620, 150, 90, state.photos[state.photos.length - 1], 12);
    txt(c, 'Последний снимок', 1448, 650, '400 18px ' + FONT, 'rgba(255,255,255,0.45)', 'left', 'middle');
  }
  pillButton(c, regions, 'camera-gallery', 1282, 740, 422, 66, 'Открыть галерею', () => goApp('gallery'), '#e0679a');
}

function capturePhoto() {
  const seed = 5000 + Math.floor(Math.random() * 90000);
  state.photos.push(seed);
  playClick(980);
  toast('Снимок сохранён в «Галерею»', 1600);
  drawApp();
}

/* ---------------- Люди ---------------- */

const PEOPLE = [
  { name: 'Аня Соколова', status: 'В сети · Horizon Home', color: '#e2607a' },
  { name: 'Максим Волков', status: 'В сети · Worlds', color: '#4f8dff' },
  { name: 'Ирина Лебедева', status: 'Была 2 часа назад', color: '#33a795' },
  { name: 'Дмитрий Орлов', status: 'Не беспокоить', color: '#e8a13c' },
  { name: 'Ольга Миронова', status: 'Была вчера', color: '#7b6cf0' }
];

function screenPeople(ctx) {
  const { c, regions } = ctx;

  PEOPLE.forEach((p, i) => {
    const y = 200 + i * 100;
    panelCard(c, 64, y, 620, 86, 22);
    c.beginPath();
    c.arc(120, y + 43, 30, 0, Math.PI * 2);
    c.fillStyle = p.color;
    c.fill();
    txt(c, p.name.charAt(0), 120, y + 44, '600 24px ' + FONT, '#ffffff', 'center', 'middle');
    txt(c, p.name, 168, y + 32, '500 24px ' + FONT, 'rgba(255,255,255,0.92)', 'left', 'middle');
    txt(c, p.status, 168, y + 60, '400 18px ' + FONT, 'rgba(255,255,255,0.4)', 'left', 'middle');
    if (state.peopleIndex === i) {
      rr(c, 64, y, 620, 86, 22);
      c.strokeStyle = 'rgba(140,195,255,0.7)';
      c.lineWidth = 2;
      c.stroke();
    }
    regions.push({
      id: 'people-' + i, x: 64, y, w: 620, h: 86, kind: 'rect', r: 22, interactive: true,
      action: () => { state.peopleIndex = i; state.calling = null; drawApp(); }
    });
  });

  const sel = PEOPLE[state.peopleIndex];
  panelCard(c, 720, 200, 1016, 700, 28);
  c.beginPath();
  c.arc(830, 320, 62, 0, Math.PI * 2);
  c.fillStyle = sel.color;
  c.fill();
  txt(c, sel.name.charAt(0), 830, 322, '600 46px ' + FONT, '#ffffff', 'center', 'middle');
  txt(c, sel.name, 920, 300, '600 40px ' + FONT, '#ffffff', 'left', 'middle');
  txt(c, sel.status, 922, 346, '400 22px ' + FONT, 'rgba(255,255,255,0.5)', 'left', 'middle');

  txt(c, 'Профиль', 760, 440, '500 22px ' + FONT, 'rgba(255,255,255,0.42)', 'left', 'middle');
  txt(c, 'Друзья в Horizon: 24', 760, 482, '400 21px ' + FONT, 'rgba(255,255,255,0.7)', 'left', 'middle');
  txt(c, 'Любимое приложение: Worlds', 760, 520, '400 21px ' + FONT, 'rgba(255,255,255,0.7)', 'left', 'middle');

  if (state.calling) {
    txt(c, 'Идёт вызов…', 760, 600, '500 26px ' + FONT, 'rgba(140,235,180,0.9)', 'left', 'middle');
    pillButton(c, regions, 'people-call', 760, 630, 300, 68, 'Завершить', () => {
      state.calling = null; toast('Вызов завершён', 1400); drawApp();
    });
  } else {
    pillButton(c, regions, 'people-call', 760, 630, 300, 68, 'Позвонить', () => {
      state.calling = sel.name;
      playClick(700);
      toast('Вызов: ' + sel.name, 2000);
      drawApp();
    }, '#38b98a');
  }
}

/* ---------------- Файлы ---------------- */

const FILES_TREE = {
  '': [
    { name: 'Документы', type: 'folder', size: '—', date: '08.12.2026' },
    { name: 'Изображения', type: 'folder', size: '—', date: '07.12.2026' },
    { name: 'Загрузки', type: 'folder', size: '—', date: '05.12.2026' },
    { name: 'Скриншот_2026-12-08.png', type: 'image', size: '2,4 МБ', date: '08.12.2026' },
    { name: 'заметки.txt', type: 'text', size: '12 КБ', date: '03.12.2026' }
  ],
  'Документы': [
    { name: 'Отчёт.pdf', type: 'text', size: '840 КБ', date: '01.12.2026' },
    { name: 'Смета.xlsx', type: 'text', size: '96 КБ', date: '28.11.2026' }
  ],
  'Изображения': [
    { name: 'Панорама_01.jpg', type: 'image', size: '6,1 МБ', date: '07.12.2026' },
    { name: 'Панорама_02.jpg', type: 'image', size: '5,7 МБ', date: '07.12.2026' }
  ],
  'Загрузки': [
    { name: 'обновление.apk', type: 'text', size: '48 МБ', date: '05.12.2026' }
  ]
};

const FILE_ICONS = { folder: 'folder', image: 'photo', text: 'folder' };

function screenFiles(ctx) {
  const { c, regions } = ctx;
  const path = state.filesPath;
  const key = path.length ? path[path.length - 1] : '';

  backPill(c, regions, 'files-up', 'Вверх', () => {
    if (path.length) { state.filesPath.pop(); drawApp(); }
    else toast('Это корневая папка', 1200);
  });
  txt(c, 'Мои файлы' + (path.length ? ' / ' + path.join(' / ') : ''), 240, 210, '500 24px ' + FONT, 'rgba(255,255,255,0.7)', 'left', 'middle');

  const items = FILES_TREE[key] || [];
  items.forEach((it, i) => {
    const y = 260 + i * 96;
    panelCard(c, 64, y, 1100, 84, 20);
    chip(c, 88, y + 18, 48, it.type === 'folder' ? '#c98b2e' : it.type === 'image' ? '#c05f8f' : '#5f7fb0', FILE_ICONS[it.type], 24);
    txt(c, it.name, 156, y + 33, '500 22px ' + FONT, 'rgba(255,255,255,0.9)', 'left', 'middle');
    txt(c, it.size, 156, y + 60, '400 17px ' + FONT, 'rgba(255,255,255,0.38)', 'left', 'middle');
    txt(c, it.date, 1132, y + 42, '400 18px ' + FONT, 'rgba(255,255,255,0.4)', 'right', 'middle');
    if (it.type === 'folder') {
      txt(c, '›', 1140, y + 42, '500 30px ' + FONT, 'rgba(255,255,255,0.4)', 'center', 'middle');
    }
    regions.push({
      id: 'files-' + i, x: 64, y, w: 1100, h: 84, kind: 'rect', r: 20, interactive: true,
      action: () => {
        if (it.type === 'folder') {
          state.filesPath.push(it.name);
          drawApp();
        } else {
          state.fileSelected = it.name;
          toast('Файл: ' + it.name + ' · ' + it.size, 2000);
          drawApp();
        }
      }
    });
  });

  panelCard(c, 1200, 260, 536, 700, 28);
  txt(c, 'Сведения', 1232, 306, '500 24px ' + FONT, 'rgba(255,255,255,0.86)', 'left', 'middle');
  if (state.fileSelected) {
    txt(c, state.fileSelected, 1232, 356, '500 22px ' + FONT, 'rgba(255,255,255,0.8)', 'left', 'middle');
    txt(c, 'Тип: файл', 1232, 394, '400 19px ' + FONT, 'rgba(255,255,255,0.42)', 'left', 'middle');
    txt(c, 'Расположение: ' + (path.join(' / ') || 'Мои файлы'), 1232, 428, '400 18px ' + FONT, 'rgba(255,255,255,0.42)', 'left', 'middle');
  } else {
    wrap(c, 'Выберите файл или папку слева, чтобы посмотреть сведения.', 1232, 356, 460, '400 20px ' + FONT, 'rgba(255,255,255,0.42)', 30);
  }
  txt(c, 'Защищено · 18 ГБ занято', 1232, 900, '400 18px ' + FONT, 'rgba(255,255,255,0.3)', 'left', 'middle');
}

/* ---------------- ТВ ---------------- */

const CHANNELS = [
  { name: 'Первый', program: 'Новости' },
  { name: 'Кино', program: 'Художественный фильм' },
  { name: 'Музыка', program: 'Концерт' },
  { name: 'Спорт', program: 'Матч дня' },
  { name: 'Детский', program: 'Мультфильмы' }
];

function screenTV(ctx) {
  const { c, regions } = ctx;

  CHANNELS.forEach((ch, i) => {
    const y = 200 + i * 100;
    const active = state.tvChannel === i;
    rr(c, 64, y, 420, 86, 22);
    c.fillStyle = active ? 'rgba(120,170,255,0.16)' : 'rgba(255,255,255,0.045)';
    c.fill();
    c.strokeStyle = active ? 'rgba(140,195,255,0.6)' : 'rgba(255,255,255,0.07)';
    c.lineWidth = active ? 2 : 1.5;
    c.stroke();
    txt(c, String(i + 1), 104, y + 44, '600 22px ' + FONT, active ? '#ffffff' : 'rgba(255,255,255,0.4)', 'center', 'middle');
    txt(c, ch.name, 140, y + 34, '500 23px ' + FONT, active ? '#ffffff' : 'rgba(255,255,255,0.7)', 'left', 'middle');
    txt(c, ch.program, 140, y + 61, '400 17px ' + FONT, 'rgba(255,255,255,0.36)', 'left', 'middle');
    regions.push({
      id: 'tv-ch ' + i, x: 64, y, w: 420, h: 86, kind: 'rect', r: 22, interactive: true,
      action: () => { state.tvChannel = i; state.tvPlaying = true; drawApp(); }
    });
  });

  const ch = CHANNELS[state.tvChannel];
  rr(c, 520, 200, 1216, 560, 28);
  c.save();
  rr(c, 520, 200, 1216, 560, 28);
  c.clip();
  const g = c.createLinearGradient(520, 200, 1600, 760);
  g.addColorStop(0, state.tvPlaying ? 'rgba(40,84,160,0.85)' : 'rgba(30,36,48,0.9)');
  g.addColorStop(1, state.tvPlaying ? 'rgba(120,60,140,0.7)' : 'rgba(20,24,32,0.9)');
  c.fillStyle = g;
  c.fillRect(520, 200, 1216, 560);
  c.fillStyle = 'rgba(255,255,255,0.08)';
  c.beginPath(); c.arc(1400, 340, 180, 0, Math.PI * 2); c.fill();
  c.restore();

  txt(c, 'КАНАЛ ' + (state.tvChannel + 1), 560, 260, '600 20px ' + FONT, 'rgba(255,255,255,0.55)', 'left', 'middle');
  txt(c, ch.name, 560, 330, '600 56px ' + FONT, '#ffffff', 'left', 'middle');
  txt(c, ch.program, 560, 386, '400 26px ' + FONT, 'rgba(255,255,255,0.7)', 'left', 'middle');
  txt(c, state.tvPlaying ? 'В эфире' : 'Пауза', 560, 430, '500 22px ' + FONT,
    state.tvPlaying ? 'rgba(140,235,180,0.9)' : 'rgba(255,200,120,0.9)', 'left', 'middle');

  const bx = 560, by = 630;
  c.beginPath(); c.arc(bx + 40, by + 40, 40, 0, Math.PI * 2);
  c.fillStyle = 'rgba(255,255,255,0.16)';
  c.fill();
  c.fillStyle = 'rgba(255,255,255,0.9)';
  if (state.tvPlaying) {
    c.fillRect(bx + 28, by + 24, 10, 32);
    c.fillRect(bx + 44, by + 24, 10, 32);
  } else {
    c.beginPath();
    c.moveTo(bx + 30, by + 22);
    c.lineTo(bx + 56, by + 40);
    c.lineTo(bx + 30, by + 58);
    c.closePath();
    c.fill();
  }
  regions.push({
    id: 'tv-play', x: bx, y: by, w: 80, h: 80, kind: 'circle', interactive: true,
    tooltip: state.tvPlaying ? 'Пауза' : 'Смотреть', action: () => { state.tvPlaying = !state.tvPlaying; drawApp(); }
  });
  txt(c, state.tvPlaying ? 'Пауза' : 'Смотреть', bx + 56, by + 96, '400 19px ' + FONT, 'rgba(255,255,255,0.5)', 'center', 'middle');
  txt(c, 'Демонстрационный эфир · без видеопотока', 1660, 700, '400 18px ' + FONT, 'rgba(255,255,255,0.32)', 'right', 'middle');

  pillButton(c, regions, 'tv-next', 1500, 620, 200, 60, 'Следующий', () => {
    state.tvChannel = (state.tvChannel + 1) % CHANNELS.length;
    state.tvPlaying = true;
    drawApp();
  });
}

/* ---------------- Часы ---------------- */

const WORLD_CLOCKS = [
  { city: 'Москва', tz: 'Europe/Moscow' },
  { city: 'Лондон', tz: 'Europe/London' },
  { city: 'Нью-Йорк', tz: 'America/New_York' },
  { city: 'Токио', tz: 'Asia/Tokyo' }
];

function tzTime(tz) {
  try {
    return new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit', timeZone: tz }).format(new Date());
  } catch (e) {
    return '--:--';
  }
}

function screenClock(ctx) {
  const { c, regions } = ctx;
  txt(c, fmtTime(), 64, 320, '600 150px ' + FONT, '#ffffff', 'left', 'middle');
  txt(c, fmtDate(), 70, 420, '400 28px ' + FONT, 'rgba(255,255,255,0.55)', 'left', 'middle');

  txt(c, 'Мировые часы', 64, 520, '600 26px ' + FONT, 'rgba(255,255,255,0.65)', 'left', 'middle');
  WORLD_CLOCKS.forEach((w, i) => {
    const x = 64 + i * 423, y = 560;
    panelCard(c, x, y, 397, 210, 26);
    txt(c, w.city, x + 30, y + 46, '400 22px ' + FONT, 'rgba(255,255,255,0.55)', 'left', 'middle');
    txt(c, tzTime(w.tz), x + 30, y + 126, '600 52px ' + FONT, '#ffffff', 'left', 'middle');
    txt(c, i === 0 ? 'Ваш часовой пояс' : 'UTC' + (i === 1 ? '+0' : i === 2 ? '−5' : '+9'), x + 30, y + 176, '400 17px ' + FONT, 'rgba(255,255,255,0.32)', 'left', 'middle');
  });

  panelCard(c, 64, 806, 1672, 140, 26);
  drawIcon(c, 'moon', 116, 876, 34, 'rgba(255,255,255,0.75)', 1.7);
  txt(c, 'Будильник 07:00', 180, 852, '500 26px ' + FONT, 'rgba(255,255,255,0.9)', 'left', 'middle');
  txt(c, state.alarmOn ? 'Включён · будни' : 'Выключен', 180, 890, '400 19px ' + FONT, 'rgba(255,255,255,0.4)', 'left', 'middle');
  drawSwitch(c, 1620, 850, 80, 44, state.alarmOn);
  regions.push({
    id: 'clock-alarm', x: 1580, y: 836, w: 300, h: 72, kind: 'rect', r: 36, interactive: true,
    action: () => {
      state.alarmOn = !state.alarmOn;
      playClick(state.alarmOn ? 880 : 620);
      toast(state.alarmOn ? 'Будильник включён на 07:00' : 'Будильник выключен', 1500);
      drawApp();
    }
  });
}

/* ---------------- Worlds ---------------- */

const WORLDS = [
  { name: 'Horizon Home', desc: 'Уютная гостиная с окном, диваном и видом на лес. Здесь начинается знакомство с интерфейсом.', colors: ['#3d6fb5', '#7e5fb0'] },
  { name: 'Studio', desc: 'Тихая мастерская для творчества: свет, мольберты и большие окна.', colors: ['#b07b4a', '#6d4f8f'] },
  { name: 'Blue Cave', desc: 'Подводная пещера с мягким свечением и медленными частицами.', colors: ['#1d5f8a', '#2ba7b0'] },
  { name: 'Sunset Deck', desc: 'Открытая терраса над облаками. Идеально для спокойного просмотра.', colors: ['#c2643d', '#6d3f7a'] }
];

function toggleWorldFav(w) {
  state.worldsFav[w.name] = !state.worldsFav[w.name];
  playClick(state.worldsFav[w.name] ? 880 : 620);
  toast(state.worldsFav[w.name] ? '«' + w.name + '» в избранном' : 'Удалено из избранного', 1500);
  if (state.worldActive >= 0) drawWorldHud();
  else drawApp();
}

function enterWorld(w) {
  const idx = state.worldIndex;
  state.worldVisiting = true;
  panels.app.open = false;
  panels.library.open = false;
  panels.settings.open = false;
  panels.quick.open = false;
  state.searchFocus = false;
  playOpen();
  if (typeof activateWorld === 'function') activateWorld(idx);
  toast('Мир «' + w.name + '» · Esc или «Выйти» — вернуться', 2400);
}

function screenWorlds(ctx) {
  const { c, regions } = ctx;

  if (state.worldIndex >= 0) {
    const w = WORLDS[state.worldIndex];
    rr(c, 64, 200, 1150, 560, 28);
    c.save();
    rr(c, 64, 200, 1150, 560, 28);
    c.clip();
    const g = c.createLinearGradient(64, 200, 1214, 760);
    g.addColorStop(0, w.colors[0]);
    g.addColorStop(1, w.colors[1]);
    c.fillStyle = g;
    c.fillRect(64, 200, 1150, 560);
    c.fillStyle = 'rgba(0,0,0,0.18)';
    c.fillRect(64, 560, 1150, 200);
    c.restore();

    txt(c, w.name, 64, 820, '600 44px ' + FONT, '#ffffff', 'left', 'middle');
    wrap(c, w.desc, 64, 862, 1100, '400 21px ' + FONT, 'rgba(255,255,255,0.55)', 30);

    backPill(c, regions, 'worlds-back', 'К мирам', () => {
      state.worldVisiting = false;
      state.worldIndex = -1;
      drawApp();
    }, 930);
    pillButton(c, regions, 'worlds-fav', 1240, 260, 480, 70,
      state.worldsFav[w.name] ? '★ В избранном' : '☆ В избранное',
      () => toggleWorldFav(w),
      state.worldsFav[w.name] ? '#c99a2e' : null);
    pillButton(c, regions, 'worlds-visit', 1240, 350, 480, 70, 'Посетить',
      () => enterWorld(w), '#6b5cf0');

    txt(c, 'Демонстрационный мир · вход без интернета', 1240, 470, '400 18px ' + FONT, 'rgba(255,255,255,0.32)', 'left', 'middle');
    return;
  }

  WORLDS.forEach((w, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 64 + col * 856, y = 200 + row * 366;
    panelCard(c, x, y, 816, 336, 28);
    c.save();
    rr(c, x + 16, y + 16, 784, 200, 22);
    c.clip();
    const g = c.createLinearGradient(x, y, x + 816, y + 216);
    g.addColorStop(0, w.colors[0]);
    g.addColorStop(1, w.colors[1]);
    c.fillStyle = g;
    c.fillRect(x + 16, y + 16, 784, 200);
    c.restore();
    txt(c, w.name, x + 28, y + 266, '500 28px ' + FONT, '#ffffff', 'left', 'middle');
    txt(c, state.worldsFav[w.name] ? '★ В избранном · Открыть' : 'Открыть описание', x + 28, y + 302, '400 19px ' + FONT, 'rgba(255,255,255,0.45)', 'left', 'middle');
    regions.push({
      id: 'worlds-' + i, x, y, w: 816, h: 336, kind: 'rect', r: 28, interactive: true,
      action: () => {
        state.worldVisiting = false;
        state.worldIndex = i;
        drawApp();
      }
    });
  });
}

/* ---------------- Ещё ---------------- */

const MORE_KEYS = ['explore', 'store', 'browser', 'gallery', 'camera', 'people', 'files', 'tv', 'worlds', 'clock', 'settings', 'more'];

function screenMore(ctx) {
  const { c, regions } = ctx;
  MORE_KEYS.forEach((key, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 64 + col * 423, y = 196 + row * 268;
    panelCard(c, x, y, 397, 240, 26);
    chip(c, x + 28, y + 28, 76, APP_META[key].color, APP_META[key].icon, 36);
    txt(c, APP_META[key].name, x + 28, y + 156, '500 26px ' + FONT, '#ffffff', 'left', 'middle');
    txt(c, 'Открыть', x + 28, y + 196, '400 18px ' + FONT, 'rgba(255,255,255,0.4)', 'left', 'middle');
    regions.push({
      id: 'more-' + key, x, y, w: 397, h: 240, kind: 'rect', r: 26, interactive: true,
      action: () => {
        if (key === 'settings') openSettings();
        else if (key === 'more') toast('Вы уже в разделе «Ещё»', 1300);
        else goApp(key);
      }
    });
  });
}

/* ---------------- Конфиденциальность ---------------- */

function screenPrivacy(ctx) {
  const { c, regions } = ctx;
  backPill(c, regions, 'privacy-back', 'К настройкам', () => openSettings());

  txt(c, 'Конфиденциальность', 64, 300, '600 46px ' + FONT, '#ffffff', 'left', 'middle');
  txt(c, 'Что можно менять в демо', 64, 340, '400 21px ' + FONT, 'rgba(255,255,255,0.42)', 'left', 'middle');

  const rows = [
    { id: 'activity', title: 'Делиться активностью', sub: 'Друзья видят, какие приложения открыты' },
    { id: 'location', title: 'История местоположений', sub: 'Хранить историю перемещений в приложениях' },
    { id: 'ads', title: 'Персонализация рекламы', sub: 'Использовать интересы для рекомендаций' }
  ];
  rows.forEach((row, i) => {
    const y = 400 + i * 120;
    panelCard(c, 64, y, 1672, 100, 24);
    txt(c, row.title, 100, y + 36, '500 26px ' + FONT, 'rgba(255,255,255,0.9)', 'left', 'middle');
    txt(c, row.sub, 100, y + 66, '400 18px ' + FONT, 'rgba(255,255,255,0.38)', 'left', 'middle');
    drawSwitch(c, 1604, y + 28, 80, 44, !!state.privacy[row.id]);
    regions.push({
      id: 'privacy-' + row.id, x: 64, y, w: 1672, h: 100, kind: 'rect', r: 24, interactive: true,
      action: () => {
        state.privacy[row.id] = !state.privacy[row.id];
        playClick(state.privacy[row.id] ? 880 : 620);
        drawApp();
      }
    });
  });

  txt(c, 'Настройки сохраняются только до перезагрузки страницы', 64, 800, '400 18px ' + FONT, 'rgba(255,255,255,0.28)', 'left', 'middle');
}

/* ---------------- Аккаунт ---------------- */

function screenAccount(ctx) {
  const { c, regions } = ctx;
  backPill(c, regions, 'account-back', 'К настройкам', () => openSettings());

  panelCard(c, 64, 300, 900, 460, 28);
  c.beginPath();
  c.arc(166, 400, 56, 0, Math.PI * 2);
  c.fillStyle = '#3f7ef0';
  c.fill();
  txt(c, 'И', 166, 402, '600 42px ' + FONT, '#ffffff', 'center', 'middle');

  if (state.accountOut) {
    txt(c, 'Вы вышли из аккаунта', 260, 386, '600 34px ' + FONT, '#ffffff', 'left', 'middle');
    txt(c, 'Войдите, чтобы продолжить', 260, 428, '400 21px ' + FONT, 'rgba(255,255,255,0.45)', 'left', 'middle');
    pillButton(c, regions, 'account-toggle', 260, 500, 320, 68, 'Войти', () => {
      state.accountOut = false;
      playClick(880);
      toast('С возвращением, Иван', 1600);
      drawApp();
    }, '#3f7ef0');
  } else {
    txt(c, 'Иван Петров', 260, 372, '600 40px ' + FONT, '#ffffff', 'left', 'middle');
    txt(c, 'ivan.petrov@example.com', 260, 414, '400 21px ' + FONT, 'rgba(255,255,255,0.5)', 'left', 'middle');
    txt(c, 'Устройство: Meta Quest 3 · 128 ГБ', 260, 452, '400 20px ' + FONT, 'rgba(255,255,255,0.36)', 'left', 'middle');
    pillButton(c, regions, 'account-toggle', 260, 520, 320, 68, 'Выйти', () => {
      state.accountOut = true;
      playClick(620);
      toast('Вы вышли из аккаунта', 1600);
      drawApp();
    });
  }

  panelCard(c, 1000, 300, 736, 460, 28);
  txt(c, 'Подписка', 1032, 348, '500 24px ' + FONT, 'rgba(255,255,255,0.85)', 'left', 'middle');
  txt(c, 'Meta Quest+ · активна', 1032, 394, '400 21px ' + FONT, 'rgba(255,255,255,0.5)', 'left', 'middle');
  txt(c, 'Оплата: 09.01.2027', 1032, 432, '400 20px ' + FONT, 'rgba(255,255,255,0.36)', 'left', 'middle');
  txt(c, 'Друзья: 24', 1032, 500, '400 20px ' + FONT, 'rgba(255,255,255,0.4)', 'left', 'middle');
  txt(c, 'Библиотека: 12 приложений', 1032, 536, '400 20px ' + FONT, 'rgba(255,255,255,0.4)', 'left', 'middle');
}

/* ---------------- Трансляция ---------------- */

function screenCast(ctx) {
  const { c, regions } = ctx;
  backPill(c, regions, 'cast-back', 'К быстрым настройкам', () => openQuickSettings());

  txt(c, 'Трансляция на устройство', 64, 300, '600 44px ' + FONT, '#ffffff', 'left', 'middle');
  txt(c, 'Покажите происходящее на телевизоре или в браузере', 64, 342, '400 21px ' + FONT, 'rgba(255,255,255,0.42)', 'left', 'middle');

  if (state.castDevice) {
    panelCard(c, 64, 410, 1672, 140, 26);
    chip(c, 100, 444, 72, '#3f7ef0', 'tv', 34);
    txt(c, state.castDevice, 200, 466, '500 28px ' + FONT, '#ffffff', 'left', 'middle');
    txt(c, 'Готово к подключению', 200, 502, '400 19px ' + FONT, 'rgba(255,255,255,0.4)', 'left', 'middle');
    pillButton(c, regions, 'cast-toggle', 1460, 446, 240, 64,
      state.castConnected ? 'Отключить' : 'Подключить', () => {
        state.castConnected = !state.castConnected;
        playClick(state.castConnected ? 880 : 620);
        toast(state.castConnected ? 'Трансляция началась: ' + state.castDevice : 'Трансляция остановлена', 1800);
        drawApp();
      }, state.castConnected ? '#38b98a' : '#3f7ef0');
    if (state.castConnected) {
      txt(c, '● Идёт трансляция', 64, 620, '500 22px ' + FONT, 'rgba(140,235,180,0.9)', 'left', 'middle');
    }
  } else if (state.castSearching) {
    txt(c, 'Поиск устройств…', 64, 430, '400 26px ' + FONT, 'rgba(255,255,255,0.6)', 'left', 'middle');
    txt(c, 'Это займёт пару секунд', 64, 470, '400 19px ' + FONT, 'rgba(255,255,255,0.32)', 'left', 'middle');
  } else {
    txt(c, 'Устройства не найдены', 64, 430, '400 26px ' + FONT, 'rgba(255,255,255,0.6)', 'left', 'middle');
    txt(c, 'Проверьте, что телевизор в той же сети', 64, 470, '400 19px ' + FONT, 'rgba(255,255,255,0.32)', 'left', 'middle');
    pillButton(c, regions, 'cast-search', 64, 520, 260, 66, 'Искать', () => {
      state.castSearching = true;
      drawApp();
      setTimeout(() => {
        state.castSearching = false;
        state.castDevice = 'Телевизор в гостиной';
        if (state.appScreen === 'cast' && panels.app.open) drawApp();
        toast('Найдено устройство: Телевизор в гостиной', 2000);
      }, 1400);
    }, '#3f7ef0');
  }

  txt(c, 'Демонстрация: реальные устройства не ищутся', 64, 940, '400 18px ' + FONT, 'rgba(255,255,255,0.26)', 'left', 'middle');
}

/* ---------------- О системе / язык ---------------- */

function screenAbout(ctx) {
  const { c, regions } = ctx;

  backPill(c, regions, 'about-back', 'К настройкам', () => openSettings());

  panelCard(c, 64, 250, 820, 420, 28);
  chip(c, 104, 290, 96, '#4f9de0', 'planet', 46);
  txt(c, 'Meta Quest 3', 228, 330, '600 38px ' + FONT, '#ffffff', 'left', 'middle');
  txt(c, 'Устройство · Quest 3', 230, 372, '400 21px ' + FONT, 'rgba(255,255,255,0.46)', 'left', 'middle');

  const rows = [
    ['Модель', 'Quest 3'],
    ['Версия ПО', '68.0'],
    ['Сборка', '4012'],
    ['Хранилище', '110 ГБ свободно из 128 ГБ'],
    ['Устройство', 'Meta Quest 3 · 128 ГБ']
  ];
  rows.forEach((r, i) => {
    const y = 440 + i * 44;
    txt(c, r[0], 104, y, '400 20px ' + FONT, 'rgba(255,255,255,0.45)', 'left', 'middle');
    txt(c, r[1], 844, y, '500 20px ' + FONT, 'rgba(255,255,255,0.88)', 'right', 'middle');
  });

  panelCard(c, 924, 250, 812, 420, 28);
  drawIcon(c, 'globe', 972, 312, 34, 'rgba(255,255,255,0.8)', 1.7);
  txt(c, 'Язык интерфейса', 1022, 314, '600 30px ' + FONT, '#ffffff', 'left', 'middle');
  wrap(c, 'Применяется сразу ко всем экранам демо.', 964, 366, 736, '400 20px ' + FONT, 'rgba(255,255,255,0.45)', 28);

  pillButton(c, regions, 'about-lang-ru', 964, 436, 340, 70, 'Русский',
    () => setLanguage('ru'), state.lang === 'ru' ? '#4d8dff' : null);
  pillButton(c, regions, 'about-lang-en', 1332, 436, 340, 70, 'English',
    () => setLanguage('en'), state.lang === 'en' ? '#4d8dff' : null);

  txt(c, state.lang === 'en' ? 'Текущий язык: английский' : 'Текущий язык: русский',
    964, 552, '400 20px ' + FONT, 'rgba(255,255,255,0.42)', 'left', 'middle');
  txt(c, 'Язык сохраняется в браузере', 964, 610, '400 18px ' + FONT, 'rgba(255,255,255,0.3)', 'left', 'middle');

  panelCard(c, 64, 700, 1672, 230, 28);
  txt(c, 'Meta Quest 3 · демонстрация', 104, 746, '500 24px ' + FONT, 'rgba(255,255,255,0.85)', 'left', 'middle');
  wrap(c, 'Неофициальная демонстрация для знакомства с интерфейсом. Meta Quest — продукт Meta Platforms, Inc.',
    104, 790, 1500, '400 20px ' + FONT, 'rgba(255,255,255,0.42)', 30);
}

/* ---------------- navigation ---------------- */

function goApp(key) {
  if (key === 'settings') { openSettings(); return; }
  panels.app.open = true;
  panels.library.open = false;
  panels.settings.open = false;
  panels.quick.open = false;
  state.searchFocus = false;
  state.appScreen = key;
  state.galleryIndex = -1;
  state.worldIndex = -1;
  state.worldVisiting = false;
  drawApp();
}
