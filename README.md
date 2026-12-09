# Quest 3 UI — fan-made Horizon OS simulator

A browser-based interactive mock-up of the Meta Quest 3 / Horizon OS interface.
It runs fully offline in a single page: a 3D room, a tracked virtual hand, panels,
app screens, a demo browser and four explorable 3D worlds. No game engine, no server,
no build step — just three.js and vanilla JavaScript.

> **Disclaimer.** This is an unofficial fan project made for UI exploration and
> education. It is not affiliated with, endorsed by or connected to Meta Platforms, Inc.
> “Meta Quest” and “Horizon OS” are trademarks of Meta Platforms, Inc. No proprietary
> assets, firmware, games or private keys are included.

## Features

- **Horizon Home room** — a cozy 3D living room with procedural materials, lighting,
  furniture and particles.
- **Virtual hand** — follows the mouse, pinches on click, points with the index finger
  and casts a visible ray at the aimed panel.
- **Dock + app library** — app grid, categories, search, sorting and storage overview.
- **Quick settings** — Wi-Fi / Bluetooth / Do Not Disturb toggles, brightness and volume
  sliders, language switch, casting entry point.
- **Settings panel** — device cards, display/sound/notification controls, privacy and
  account screens, plus **About → System** with device info and the RU / EN language switch.
- **Working app screens** — Explore, Store, Browser, Gallery, Camera, People, Files, TV,
  Clock, Worlds, More, Privacy, Account, Casting, About.
- **Demo browser** — local pages with working links, subpages, Back / Home / Refresh and
  an address bar; no network requests.
- **Worlds in real 3D** — entering a world hides the room and builds a full environment
  around you: Horizon Home cabin, Studio, Blue Cave and Sunset Deck, each with animation.
  An in-world HUD allows favorites, switching worlds and exiting (Esc also works).
- **RU / EN interface** — every panel, app name, notification, world description and the
  intro/help overlays are translated. The choice is stored in `localStorage`.
- **Offline** — three.js is vendored locally; the project works from `file://`.

## Controls

| Action | Control |
| --- | --- |
| Move the virtual hand | Mouse |
| Pinch / click a button | Left mouse button |
| Rotate the camera | Arrow keys |
| App library | `L` |
| Quick settings | `Q` |
| Close the current panel / leave a world | `Esc` |
| Show or hide the controls overlay | `H` |
| Enter the interface | `Enter` or the start button |

## Running

1. Open `index.html` in a modern desktop browser (Chrome, Edge, Firefox).
2. Press **Enter the interface**.

The demo also works from a local server if you prefer:

```powershell
python -m http.server 8123
# then open http://127.0.0.1:8123/
```

No installation, package manager or internet connection is required. Keep the
`vendor/three.min.js` file next to `index.html`.

## Language

The UI starts in Russian or English depending on the browser language
(`navigator.language`), and remembers the last choice. Switch it at any time:

- **Quick settings → RU / EN** button;
- **Settings → About → System → Interface language** (Русский / English buttons).

## Project structure

```text
Quest3UI/
├── index.html          page shell, intro and help overlays
├── js/
│   ├── core.js         helpers, icons, state, scene, Horizon Home room
│   ├── i18n.js         RU/EN dictionary and translation helpers
│   ├── apps.js         all app screens, demo browser, Worlds UI
│   ├── ui.js           canvas panels: dock, library, settings, quick, tooltip
│   ├── worlds3d.js     procedurally built 3D worlds and in-world HUD
│   └── app.js          hand, raycasting, camera, input, render loop
├── vendor/three.min.js three.js r158 (UMD)
└── README.md
```

## Notes

- Rendering is done with canvas textures on 3D planes; no external images or fonts.
- All demo data (messages, weather, articles, files, devices) is fictional.
- The project does not access the camera, microphone, network or personal data.
- Settings are not persisted except the interface language.

---

# Quest 3 UI — фанатский симулятор Horizon OS

Интерактивный макет интерфейса Meta Quest 3 / Horizon OS, работающий в браузере.
Один HTML-проект без сборки и сервера: 3D-комната, виртуальная рука, панели, экраны
приложений, демо-браузер и четыре полноценных 3D-мира. Всё офлайн, на three.js и чистом
JavaScript.

> **Отказ от ответственности.** Это неофициальный фанатский проект для знакомства
> с интерфейсом. Он не связан с Meta Platforms, Inc., не одобрен и не поддерживается ею.
> «Meta Quest» и «Horizon OS» — товарные знаки Meta Platforms, Inc. В проекте нет
> проприетарных ресурсов, прошивок, игр или приватных ключей.

## Возможности

- **Комната Horizon Home** — уютная 3D-гостиная с процедурными материалами, светом,
  мебелью и частицами.
- **Виртуальная рука** — следует за мышью, сжимается по клику, указывает пальцем и
  рисует луч к выбранной панели.
- **Док и библиотека** — сетка приложений, категории, поиск, сортировка и сведения
  о хранилище.
- **Быстрые настройки** — переключатели Wi-Fi / Bluetooth / «Не беспокоить», ползунки
  яркости и громкости, смена языка и вход в трансляцию.
- **Панель настроек** — карточки устройства, дисплей, звук, уведомления, приватность,
  аккаунт, а также **«О системе»** со сведениями об устройстве и переключателем RU / EN.
- **Рабочие экраны приложений** — Обзор, Магазин, Браузер, Галерея, Камера, Люди, Файлы,
  ТВ, Часы, Worlds, Ещё, Конфиденциальность, Аккаунт, Трансляция, О системе.
- **Демо-браузер** — локальные страницы с работающими ссылками, подстраницами,
  кнопками «Назад», «На главную» и «Обновить»; сеть не используется.
- **Миры в настоящем 3D** — при входе комната скрывается и вокруг вас строится мир:
  домик Horizon Home, Studio, Blue Cave и Sunset Deck — каждый с анимацией. HUD мира
  позволяет добавить его в избранное, сменить мир или выйти (Esc тоже работает).
- **Интерфейс RU / EN** — переводятся все панели, названия приложений, уведомления,
  описания миров, стартовый экран и подсказки. Выбор сохраняется в `localStorage`.
- **Офлайн** — three.js лежит локально, проект открывается даже через `file://`.

## Управление

| Действие | Управление |
| --- | --- |
| Двигать виртуальную руку | Мышь |
| Щипок / нажать кнопку | Левая кнопка мыши |
| Повернуть камеру | Стрелки |
| Библиотека приложений | `L` |
| Быстрые настройки | `Q` |
| Закрыть панель / выйти из мира | `Esc` |
| Показать или скрыть подсказку | `H` |
| Войти в интерфейс | `Enter` или кнопка запуска |

## Запуск

1. Откройте `index.html` в современном браузере (Chrome, Edge, Firefox).
2. Нажмите **«Войти в интерфейс»**.

При желании можно запустить локальный сервер:

```powershell
python -m http.server 8123
# затем откройте http://127.0.0.1:8123/
```

Установка, менеджер пакетов и интернет не нужны. Файл `vendor/three.min.js` должен
лежать рядом с `index.html`.

## Язык

Интерфейс запускается на русском или английском в зависимости от языка браузера
(`navigator.language`) и запоминает последний выбор. Переключить язык можно:

- в **быстрых настройках** кнопкой **RU / EN**;
- в **Настройки → О системе → Язык интерфейса** кнопками «Русский» / «English».

## Структура проекта

```text
Quest3UI/
├── index.html          страница, стартовый экран и подсказки
├── js/
│   ├── core.js         хелперы, иконки, состояние, сцена, комната Horizon Home
│   ├── i18n.js         словарь RU/EN и функции перевода
│   ├── apps.js         экраны приложений, демо-браузер, интерфейс Worlds
│   ├── ui.js           canvas-панели: док, библиотека, настройки, быстрые, тултипы
│   ├── worlds3d.js     процедурные 3D-миры и HUD мира
│   └── app.js          рука, рейкаст, камера, ввод, цикл рендера
├── vendor/three.min.js three.js r158 (UMD)
└── README.md
```

## Примечания

- Всё рисуется canvas-текстурами на 3D-плоскостях; внешних изображений и шрифтов нет.
- Все демонстрационные данные (сообщения, погода, статьи, файлы, устройства) вымышлены.
- Проект не обращается к камере, микрофону, сети или личным данным.
- Из настроек сохраняется только язык интерфейса.

---

*Сделано с помощью DeepSeek · Built with DeepSeek V4.1 Flash 1017.*
