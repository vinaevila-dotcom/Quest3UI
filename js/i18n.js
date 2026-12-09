'use strict';

/* ============================================================
   i18n — RU / EN interface language.
   Source strings in the project are Russian; t() maps them to
   English when the language is set to EN. Text is translated
   inside txt(), wrap(), measure(), toast() and tooltips, so all
   canvas panels and DOM overlays follow the switch.
   ============================================================ */

const EN = {
  /* ---- dynamic fragments (composed messages) ---- */
  ' · показаны первые 16': ' · showing the first 16',
  ' из ': ' of ',
  ' приложений · 110 ГБ свободно': ' apps · 110 GB free',
  ' снимков': ' photos',
  '» — раздел в демо недоступен': '” is unavailable in this demo',
  '» · Esc или «Выйти» — вернуться': '” · Esc or “Exit” to return',
  '» в избранном': '” added to favorites',
  '» пока недоступна': '” is not available yet',
  '» установлено (демо)': '” installed (demo)',
  '← Назад': '← Back',
  '☆ В избранное': '☆ Add to favorites',
  '★ В избранном': '★ In favorites',
  '★ В избранном · Открыть': '★ In favorites · Open',
  '● Идёт трансляция': '● Casting',
  'Esc — выйти из мира': 'Esc — leave the world',

  /* ---- numbers, units, data ---- */
  '11 видео': '11 videos',
  '110 ГБ свободно': '110 GB free',
  '110 ГБ свободно из 128 ГБ': '110 GB free of 128 GB',
  '12 400 статей': '12,400 articles',
  '12 видео': '12 videos',
  '12 КБ': '12 KB',
  '128 ГБ всего': '128 GB total',
  '18 ГБ занято': '18 GB used',
  '18 доступно': '18 available',
  '2,4 МБ': '2.4 MB',
  '24 онлайн': '24 online',
  '3 видео': '3 videos',
  '3 м/с': '3 m/s',
  '3 сегодня': '3 today',
  '48 МБ': '48 MB',
  '5 видео': '5 videos',
  '5,7 МБ': '5.7 MB',
  '6 300 статей': '6,300 articles',
  '6 минут': '6 minutes',
  '6,1 МБ': '6.1 MB',
  '7 видео': '7 videos',
  '8 900 статей': '8,900 articles',
  '8 видео': '8 videos',
  '840 КБ': '840 KB',
  '96 КБ': '96 KB',
  '+15 °C, дождь': '+15 °C, rain',
  'Home_5G · подключено': 'Home_5G · connected',
  'Meta Quest 3 · версия ПО 68.0 · сборка 4012': 'Meta Quest 3 · software version 68.0 · build 4012',
  'Meta Quest 3 · демонстрация': 'Meta Quest 3 · demo',
  'Meta Quest+ · активна': 'Meta Quest+ · active',

  /* ---- app names / categories ---- */
  'Аккаунт': 'Account',
  'Библиотека': 'Library',
  'Браузер': 'Browser',
  'В мире': 'In world',
  'Галерея': 'Gallery',
  'Ещё': 'More',
  'Избранное': 'Favorites',
  'Камера': 'Camera',
  'Конфиденциальность': 'Privacy',
  'Люди': 'People',
  'Магазин': 'Store',
  'Медиа': 'Media',
  'Миры': 'Worlds',
  'Настройки': 'Settings',
  'Недавние': 'Recent',
  'Обзор': 'Explore',
  'Обновления': 'Updates',
  'О системе': 'About',
  'Приватность': 'Privacy',
  'ТВ': 'TV',
  'Трансляция': 'Casting',
  'Установленные': 'Installed',
  'Файлы': 'Files',
  'Часы': 'Clock',
  'Все приложения': 'All apps',
  'Быстрые настройки': 'Quick settings',
  'Быстрый доступ': 'Quick access',

  /* ---- people / places ---- */
  'Аня Соколова': 'Anya Sokolova',
  'Дмитрий Орлов': 'Dmitry Orlov',
  'Иван Петров': 'Ivan Petrov',
  'И': 'I',
  'Мир «': 'World “',
  'Подборка демонстрационных роликов о виртуальной реальности: обзоры устройств, интерфейсы и короткие документальные фильмы.': 'A collection of demo videos about virtual reality: device reviews, interfaces and short documentaries.',
  'Ирина Лебедева': 'Irina Lebedeva',
  'Максим Волков': 'Maxim Volkov',
  'Ольга Миронова': 'Olga Mironova',
  'Лондон': 'London',
  'Москва': 'Moscow',
  'Нью-Йорк': 'New York',
  'Токио': 'Tokyo',

  /* ---- statuses ---- */
  'Была 2 часа назад': 'Last seen 2 hours ago',
  'Была вчера': 'Last seen yesterday',
  'В сети': 'Online',
  'В сети · Horizon Home': 'Online · Horizon Home',
  'В сети · Worlds': 'Online · Worlds',
  'В эфире': 'Live',
  'Включён · будни': 'On · weekdays',
  'Включено': 'On',
  'Включены': 'On',
  'Выключен': 'Off',
  'Выключено': 'Off',
  'Демо': 'Demo',
  'Не беспокоить включено': 'Do not disturb on',
  'Не беспокоить выкл.': 'Do not disturb off',
  'Не беспокоить': 'Do not disturb',
  'Наушники подключены': 'Headphones connected',
  'Готово к подключению': 'Ready to connect',
  'Permenная': 'Variable',
  'Переменная': 'Variable',

  /* ---- buttons / navigation ---- */
  '←': '←',
  'Вверх': 'Up',
  'Выйти': 'Exit',
  'Войти': 'Sign in',
  'Вперёд →': 'Forward →',
  'Готово': 'Done',
  'Завершить': 'End',
  'Закрыть': 'Close',
  'Искать': 'Search',
  'К быстрым настройкам': 'To quick settings',
  'К мирам': 'To worlds',
  'К настройкам': 'To settings',
  'К началу': 'Home',
  'К сетке': 'To grid',
  'На главную': 'Home',
  'Назад': 'Back',
  'Обновить': 'Refresh',
  'Отключить': 'Disconnect',
  'Открыть': 'Open',
  'Открыть библиотеку': 'Open library',
  'Открыть галерею': 'Open gallery',
  'Открыть камеру': 'Open camera',
  'Открыть описание': 'Open description',
  'Открыть приложение': 'Open app',
  'Очистить': 'Clear',
  'Пауза': 'Pause',
  'Подключить': 'Connect',
  'Позвонить': 'Call',
  'Посетить': 'Visit',
  'Приложения и игры': 'Apps and games',
  'Сделать снимок': 'Take a photo',
  'Следующий': 'Next',
  'Сменить мир': 'Switch world',
  'Смотреть': 'Watch',
  'Снять': 'Capture',
  'Установить': 'Install',
  'Язык': 'Language',

  /* ---- screens: library / settings / quick ---- */
  'Библиотека: 12 приложений': 'Library: 12 apps',
  'Все приложения обновлены': 'All apps are up to date',
  'Обновлений нет': 'No updates',
  'Ничего не найдено': 'Nothing found',
  'Попробуйте изменить запрос или категорию': 'Try changing the query or category',
  'Поиск приложений': 'Search apps',
  'По алфавиту': 'Alphabetical',
  'По недавним': 'Recent',
  'КАТЕГОРИИ': 'CATEGORIES',
  'Хранилище': 'Storage',
  '18 ГБ занято': '18 GB used',
  '128 ГБ всего': '128 GB total',
  'Устройство · Quest 3': 'Device · Quest 3',
  'Нажмите Esc, чтобы закрыть': 'Press Esc to close',
  'Версия ПО 68.0': 'Software version 68.0',
  'Версия ПО 68.0 · Quest 3': 'Software version 68.0 · Quest 3',
  'Версия ПО 68.0 · сборка 4012': 'Software version 68.0 · build 4012',
  'Разрешения и данные': 'Permissions and data',
  'Профиль и подписки': 'Profile and subscriptions',
  'Дисплей': 'Display',
  'Звук': 'Sound',
  'Уведомления': 'Notifications',
  'Яркость': 'Brightness',
  'Яркость ': 'Brightness ',
  'Яркость: ': 'Brightness: ',
  'Громкость': 'Volume',
  'Громкость ': 'Volume ',
  'Громкость: ': 'Volume: ',
  'Язык интерфейса': 'Interface language',
  'Применяется сразу ко всем экранам демо.': 'Applied immediately across the demo.',
  'Язык сохраняется в браузере': 'The language is saved in the browser',
  'Текущий язык: русский': 'Current language: Russian',
  'Текущий язык: английский': 'Current language: English',
  'Русский': 'Russian',
  'Система': 'System',
  'Модель': 'Model',
  'Сборка': 'Build',
  'Версия ПО': 'Software version',
  'Устройство': 'Device',
  'Хранилище и память': 'Storage and memory',
  'Параметры устройства и версия системы': 'Device details and system version',
  'Настройки сохраняются только до перезагрузки страницы': 'Settings are kept only until the page reloads',

  /* ---- intro / help / DOM ---- */
  'Интерактивный макет интерфейса': 'Interactive interface mock-up',
  'двигать виртуальную руку': 'move the virtual hand',
  'щипок и нажатие': 'pinch and click',
  'поворот камеры': 'rotate the camera',
  'библиотека приложений': 'app library',
  'быстрые настройки': 'quick settings',
  'Войти в интерфейс': 'Enter the interface',
  'Неофициальная демонстрация для знакомства с интерфейсом. Meta Quest — продукт Meta Platforms, Inc.': 'Unofficial demo for exploring the interface. Meta Quest is a product of Meta Platforms, Inc.',
  'Управление': 'Controls',
  'Двигать руку': 'Move the hand',
  'Щипок / нажать': 'Pinch / click',
  'Повернуть камеру': 'Rotate the camera',
  'Библиотека': 'Library',
  'Быстрые настройки': 'Quick settings',
  'Закрыть панель': 'Close a panel',
  'Мышь': 'Mouse',
  'ЛКМ': 'LMB',
  'Стрелки': 'Arrows',
  'Наведите руку на элемент и щёлкните. Закройте это окно клавишей H.': 'Point the hand at an item and click. Press H to close this window.',
  'H — управление': 'H — controls',
  'Загрузка интерфейса': 'Loading interface',
  'Наведите руку на элемент и щёлкните — это щипок': 'Point your hand at an item and click — that is a pinch',
  'Мир': 'World',

  /* ---- explore / store ---- */
  'Ваш виртуальный дом. Библиотека, магазин и настройки всегда под рукой — двигайте руку мышью и щёлкайте щипком.': 'Your virtual home. Library, store and settings are always at hand — move your hand with the mouse and click to pinch.',
  'Рекомендуем': 'Recommended',
  'Бесплатно · 240 МБ': 'Free · 240 MB',
  'Установлено на устройстве': 'Installed on device',
  'Приложение готово к запуску в демо-интерфейсе.': 'The app is ready to launch in the demo interface.',
  'Нажмите, чтобы установить и открыть приложение.': 'Click to install and open the app.',

  /* ---- browser ---- */
  'Демо-браузер': 'Demo browser',
  'Демонстрационная страница · интернет не используется': 'Demo page · no internet used',
  'Демо-страница: ссылки открывают локальные подстраницы, интернет не используется.': 'Demo page: links open local subpages, no internet is used.',
  'Демо-страницы открываются без интернета': 'Demo pages open without internet',
  'Ссылки': 'Links',
  'Сведения': 'Details',
  'Страница обновлена': 'Page refreshed',
  'Вы уже на главной странице браузера': 'You are already on the browser home page',
  'Ссылка «': 'Link “',
  'Погода': 'Weather',
  'Википедия': 'Wikipedia',
  'Видео': 'Video',
  'Поиск': 'Search',
  'Профиль': 'Profile',
  'Настройки Horizon': 'Horizon settings',
  'Поиск в Horizon': 'Search in Horizon',
  'Профиль Horizon': 'Horizon profile',
  'История виртуальной реальности': 'History of virtual reality',
  'Случайная статья: космос': 'Random article: space',
  'Порталы Википедии': 'Wikipedia portals',
  'Прогноз на 5 дней': '5-day forecast',
  'Осадки и ветер': 'Precipitation and wind',
  'Карта погоды': 'Weather map',
  'Популярные видео': 'Popular videos',
  'Новые видео': 'New videos',
  'Мои подписки': 'My subscriptions',
  'Статья дня': 'Article of the day',
  'Случайная': 'Random',
  'Порталы': 'Portals',
  'На 5 дней': '5-day forecast',
  'Осадки': 'Precipitation',
  'Карта': 'Map',
  'Популярное': 'Popular',
  'Новинки': 'New',
  'Подписки': 'Subscriptions',
  'Поиск в Horizon': 'Search in Horizon',

  /* ---- browser page bodies ---- */
  'Найдите друзей, миры и события. В демо-поиске уже есть несколько подборок, чтобы показать, как работает переход между страницами.': 'Find friends, worlds and events. The demo search already has a few collections to show how page transitions work.',
  'Личная страница пользователя: аватар, статус, друзья и любимые миры. Здесь же можно изменить видимость профиля.': 'Personal user page: avatar, status, friends and favorite worlds. Profile visibility can be changed here too.',
  'Параметры социального пространства: приватность, уведомления, микрофон и отображение активности друзьям.': 'Social space options: privacy, notifications, microphone and sharing activity with friends.',
  'Первые VR-устройства появились задолго до современных шлемов. Сегодня виртуальная реальность используется в играх, обучении, медицине и проектировании.': 'The first VR devices appeared long before modern headsets. Today virtual reality is used in games, education, medicine and design.',
  'Космос остаётся одной из самых изучаемых и одновременно загадочных тем. Телескопы помогают наблюдать далёкие галактики и изучать состав звёзд.': 'Space remains one of the most studied and at the same time mysterious topics. Telescopes help observe distant galaxies and study the composition of stars.',
  'Тематические порталы собирают статьи по направлениям: наука, техника, искусство, история и культура.': 'Themed portals collect articles by area: science, technology, art, history and culture.',
  'Переменная облачность сменится небольшим дождём, а к выходным потеплеет. Данные демонстрационные и не обновляются из интернета.': 'Variable cloud will turn into light rain, and it will get warmer by the weekend. The data is demonstrational and is not updated from the internet.',
  'Вероятность дождя остается умеренной. Ветер слабый, порывы до 5 м/с. Ночью возможна небольшая облачность.': 'Rain probability stays moderate. Light wind, gusts up to 5 m/s. Some cloud at night.',
  'Демонстрационная карта региона показывает текущую температуру и облачность. Переключение слоёв доступно кнопками ниже.': 'The demo weather map shows current temperature and cloud cover. Use the buttons below to switch layers.',
  'Подборка роликов о виртуальной реальности: обзоры шлемов, демонстрации интерфейсов и короткие документальные фильмы.': 'A collection of videos about virtual reality: headset reviews, interface demos and short documentaries.',
  'Свежие демонстрационные ролики за последнюю неделю. Видеопоток в демо не воспроизводится, но карточки и переходы работают.': 'Fresh demo videos from the last week. Video playback is not included in the demo, but cards and transitions work.',
  'Каналы, на которые оформлена подписка. Новые выпуски появляются в ленте и на главной странице браузера.': 'Channels you subscribed to. New releases appear in your feed and on the browser home page.',
  'Сегодня +18 °C, переменная облачность, ветер 3 м/с. Завтра ожидается небольшой дождь и до +15 °C. В выходные потеплеет до +21 °C.': 'Today +18 °C, partly cloudy, wind 3 m/s. Tomorrow light rain and up to +15 °C. Warmer by the weekend, up to +21 °C.',
  'Свободная энциклопедия, которую может редактировать каждый. Более двух миллионов статей на русском языке — от истории и науки до техники и искусства.': 'A free encyclopedia that anyone can edit. More than two million articles in Russian — from history and science to technology and art.',

  /* ---- worlds ---- */
  'Уютная гостиная с окном, диваном и видом на лес. Здесь начинается знакомство с интерфейсом.': 'A cozy living room with a window, sofa and forest view. This is where the interface tour begins.',
  'Тихая мастерская для творчества: свет, мольберты и большие окна.': 'A quiet studio for creativity: light, easels and large windows.',
  'Подводная пещера с мягким свечением и медленными частицами.': 'An underwater cave with soft glow and slow particles.',
  'Открытая терраса над облаками. Идеально для спокойного просмотра.': 'An open deck above the clouds. Perfect for a calm view.',
  'Демонстрационный мир · вход без интернета': 'Demo world · no internet required',
  'В мире · демонстрация без сети': 'In world · offline demo',
  'Удалено из избранного': 'Removed from favorites',
  'Вы вышли из мира': 'You left the world',
  'Вы вышли из мира «': 'You left the world “',

  /* ---- gallery / camera ---- */
  'Все снимки': 'All photos',
  'Демо-изображение, сгенерировано процедурно.': 'Demo image, generated procedurally.',
  'Снимок сохранён в «Галерею»': 'Photo saved to Gallery',
  'Последний снимок': 'Latest photo',
  'Снимок ': 'Photo ',
  'Снимков: ': 'Photos: ',

  /* ---- people ---- */
  'Друзья': 'Friends',
  'Друзья в Horizon: 24': 'Friends in Horizon: 24',
  'Друзья: 24': 'Friends: 24',
  'Друзья видят, какие приложения открыты': 'Friends can see which apps are open',
  'Любимое приложение: Worlds': 'Favorite app: Worlds',
  'Идёт вызов…': 'Calling…',
  'Вызов завершён': 'Call ended',
  'Вызов: ': 'Calling: ',
  'Имя': 'Name',
  'Статус': 'Status',

  /* ---- files ---- */
  'Мои файлы': 'My files',
  'Выберите файл или папку слева, чтобы посмотреть сведения.': 'Select a file or folder on the left to see details.',
  'Тип: файл': 'Type: file',
  'Расположение: ': 'Location: ',
  'Защищено · 18 ГБ занято': 'Protected · 18 GB used',
  'Документы': 'Documents',
  'Изображения': 'Images',
  'Загрузки': 'Downloads',
  'Файл: ': 'File: ',
  'Это корневая папка': 'This is the root folder',
  'заметки.txt': 'notes.txt',
  'Отчёт.pdf': 'Report.pdf',
  'Смета.xlsx': 'Budget.xlsx',
  'Скриншот_2026-12-08.png': 'Screenshot_2026-12-08.png',
  'обновление.apk': 'update.apk',
  'Панорама_01.jpg': 'Panorama_01.jpg',
  'Панорама_02.jpg': 'Panorama_02.jpg',

  /* ---- TV / clock ---- */
  'Первый': 'Channel One',
  'Кино': 'Movies',
  'Музыка': 'Music',
  'Спорт': 'Sports',
  'Детский': 'Kids',
  'Новости': 'News',
  'Художественный фильм': 'Feature film',
  'Концерт': 'Concert',
  'Матч дня': 'Match of the day',
  'Мультфильмы': 'Cartoons',
  'КАНАЛ ': 'CHANNEL ',
  'Демонстрационный эфир · без видеопотока': 'Demo broadcast · no video stream',
  'Мировые часы': 'World clocks',
  'Ваш часовой пояс': 'Your time zone',
  'Будильник 07:00': 'Alarm 07:00',
  'Будильник включён на 07:00': 'Alarm set for 07:00',
  'Будильник выключен': 'Alarm off',

  /* ---- account / privacy / cast ---- */
  'С возвращением, Иван': 'Welcome back, Ivan',
  'Вы вышли из аккаунта': 'You signed out',
  'Войдите, чтобы продолжить': 'Sign in to continue',
  'Устройство: Meta Quest 3 · 128 ГБ': 'Device: Meta Quest 3 · 128 GB',
  'Подписка': 'Subscription',
  'Оплата: 09.01.2027': 'Payment: 09.01.2027',
  'Библиотека: 12 приложений': 'Library: 12 apps',
  'Что можно менять в демо': 'What you can change in the demo',
  'Делиться активностью': 'Share activity',
  'История местоположений': 'Location history',
  'Персонализация рекламы': 'Ad personalization',
  'Использовать интересы для рекомендаций': 'Use interests for recommendations',
  'Хранить историю перемещений в приложениях': 'Keep app movement history',
  'Микрофон': 'Microphone',
  'Только друзья': 'Friends only',
  'Трансляция на устройство': 'Cast to device',
  'Покажите происходящее на телевизоре или в браузере': 'Show what is happening on a TV or in a browser',
  'Поиск устройств…': 'Searching for devices…',
  'Это займёт пару секунд': 'This will take a few seconds',
  'Устройства не найдены': 'No devices found',
  'Проверьте, что телевизор в той же сети': 'Make sure the TV is on the same network',
  'Найдено устройство: Телевизор в гостиной': 'Device found: Living room TV',
  'Телевизор в гостиной': 'Living room TV',
  'Трансляция началась: ': 'Casting started: ',
  'Трансляция остановлена': 'Casting stopped',
  'Демонстрация: реальные устройства не ищутся': 'Demo: real devices are not scanned',

  /* ---- browser quick links rows ---- */
  'Раздел': 'Section',
  'Время чтения': 'Reading time',
  'Источников': 'Sources',
  'История': 'History',
  'Астрономия': 'Astronomy',
  'Наука': 'Science',
  'Техника': 'Technology',
  'Искусство': 'Art',
  'Регион': 'Region',
  'Температура': 'Temperature',
  'Облачность': 'Cloud cover',
  'Дождь': 'Rain',
  'Снег': 'Snow',
  'Ветер': 'Wind',
  'Обзоры': 'Reviews',
  'Документальное': 'Documentary',
  'Интерфейсы': 'Interfaces',
  'Каналы': 'Channels',
  'Новые выпуски': 'New releases',
  'Сегодня': 'Today',
  'Завтра': 'Tomorrow',
  'Воскресенье': 'Sunday',
  'На этой неделе': 'This week',
  'Сегодня': 'Today',
  'Друзья': 'Friends',
  'События': 'Events',
  'Миры': 'Worlds',
  'Люди': 'People',

  /* ---- misc ---- */
  'В мире': 'In world',
  'Добро пожаловать в Horizon — социальное пространство Meta. Здесь можно собрать друзей в виртуальной комнате, посмотреть вместе видео и обсудить планы.': 'Welcome to Horizon — the Meta social space. Gather friends in a virtual room, watch videos together and make plans.',
  'Вы уже в разделе «Ещё»': 'You are already in “More”',
  'Настройки сохраняются только до перезагрузки страницы': 'Settings are kept only until the page reloads'
};

/* Clean up accidental duplicate keys (later duplicates win in JS). */
delete EN['Permenная'];

const TRANSLATE_RULES = [
  [/^«(.+)» в избранном$/, (m) => '“' + tr(m[1]) + '” added to favorites'],
  [/^«(.+)» — раздел в демо недоступен$/, (m) => '“' + tr(m[1]) + '” is unavailable in this demo'],
  [/^«(.+)» установлено \(демо\)$/, (m) => '“' + tr(m[1]) + '” installed (demo)'],
  [/^Ссылка «(.+)» пока недоступна$/, (m) => 'Link “' + tr(m[1]) + '” is not available yet'],
  [/^Мир «(.+)» · Esc или «Выйти» — вернуться$/, (m) => 'World “' + tr(m[1]) + '” · Esc or “Exit” to return'],
  [/^Вы вышли из мира(?: «(.+)»)?$/, (m) => 'You left the world' + (m[1] ? ' “' + tr(m[1]) + '”' : '')],
  [/^Вызов: (.+)$/, (m) => 'Calling: ' + tr(m[1])],
  [/^Файл: (.+) · (.+)$/, (m) => 'File: ' + tr(m[1]) + ' · ' + tr(m[2])],
  [/^Снимок (\d+) из (\d+)$/, (m) => 'Photo ' + m[1] + ' of ' + m[2]],
  [/^(\d+) снимков( · показаны первые 16)?$/, (m) => m[1] + ' photos' + (m[2] ? ' · showing the first 16' : '')],
  [/^Снимков: (\d+)$/, (m) => 'Photos: ' + m[1]],
  [/^Мои файлы( \/ .+)?$/, (m) => 'My files' + (m[1] ? m[1].split(' / ').map((p) => p ? tr(p) : p).join(' / ') : '')],
  [/^Расположение: (.+)$/, (m) => 'Location: ' + m[1].split(' / ').map(tr).join(' / ')],
  [/^КАНАЛ (\d+)$/, (m) => 'CHANNEL ' + m[1]],
  [/^(.+) — (включено|выключено)$/, (m) => tr(m[1]) + ' — ' + tr(m[2])],
  [/^Яркость: (\d+)%$/, (m) => 'Brightness: ' + m[1] + '%'],
  [/^Громкость: (\d+)%$/, (m) => 'Volume: ' + m[1] + '%'],
  [/^Яркость (\d+)%$/, (m) => 'Brightness ' + m[1] + '%'],
  [/^Громкость (\d+)%$/, (m) => 'Volume ' + m[1] + '%'],
  [/^Трансляция началась: (.+)$/, (m) => 'Casting started: ' + tr(m[1])],
  [/^(\d+) приложений · 110 ГБ свободно$/, (m) => m[1] + ' apps · 110 GB free'],
  [/^Найдено устройство: (.+)$/, (m) => 'Device found: ' + tr(m[1])],
  [/^(.+?) \/ (.+)$/, (m) => tr(m[1]) + ' / ' + tr(m[2])]
];

function tr(s) {
  if (typeof s !== 'string') return s;
  if (Object.prototype.hasOwnProperty.call(EN, s)) return EN[s];
  for (let i = 0; i < TRANSLATE_RULES.length; i++) {
    const rule = TRANSLATE_RULES[i];
    const m = s.match(rule[0]);
    if (m) return rule[1](m);
  }
  return s;
}

function t(s) {
  if (state.lang !== 'en') return s;
  return tr(s);
}

/* ---------------- language state ---------------- */

(function detectLanguage() {
  let saved = null;
  try { saved = localStorage.getItem('quest3ui.lang'); } catch (e) { saved = null; }
  const nav = String(navigator.language || 'ru').toLowerCase();
  if (saved === 'en' || saved === 'ru') state.lang = saved;
  else state.lang = nav.indexOf('en') === 0 ? 'en' : 'ru';
})();

function applyDomLanguage() {
  const en = state.lang === 'en';
  document.documentElement.lang = en ? 'en' : 'ru';
  document.title = en ? 'Meta Quest 3 — interface (demo)' : 'Meta Quest 3 — интерфейс (демо)';

  const set = (id, ru, eng) => {
    const el = document.getElementById(id);
    if (el) el.textContent = en ? eng : ru;
  };

  set('loaderLabel', 'Загрузка интерфейса', 'Loading interface');
  set('introLead', 'Интерактивный макет интерфейса', 'Interactive interface mock-up');
  set('kbdMouse', 'Мышь', 'Mouse');
  set('ctrlMouse', 'двигать виртуальную руку', 'move the virtual hand');
  set('kbdClick', 'ЛКМ', 'LMB');
  set('ctrlClick', 'щипок и нажатие', 'pinch and click');
  set('kbdArrows', '← ↑ ↓ →', 'Arrows');
  set('ctrlArrows', 'поворот камеры', 'rotate the camera');
  set('kbdLibrary', 'L', 'L');
  set('ctrlLibrary', 'библиотека приложений', 'app library');
  set('kbdQuick', 'Q', 'Q');
  set('ctrlQuick', 'быстрые настройки', 'quick settings');
  set('startBtn', 'Войти в интерфейс', 'Enter the interface');
  set('introFine', 'Неофициальная демонстрация для знакомства с интерфейсом. Meta Quest — продукт Meta Platforms, Inc.',
    'Unofficial demo for exploring the interface. Meta Quest is a product of Meta Platforms, Inc.');

  set('helpTitle', 'Управление', 'Controls');
  set('helpMove', 'Двигать руку', 'Move the hand');
  set('helpMouse', 'Мышь', 'Mouse');
  set('helpPinch', 'Щипок / нажать', 'Pinch / click');
  set('helpLmb', 'ЛКМ', 'LMB');
  set('helpCamera', 'Повернуть камеру', 'Rotate the camera');
  set('helpArrows', 'Стрелки', 'Arrows');
  set('helpLibrary', 'Библиотека', 'Library');
  set('helpQuick', 'Быстрые настройки', 'Quick settings');
  set('helpClose', 'Закрыть панель', 'Close a panel');
  set('helpNote', 'Наведите руку на элемент и щёлкните. Закройте это окно клавишей H.',
    'Point the hand at an item and click. Press H to close this window.');
  set('hint', 'H — управление', 'H — controls');
}

function setLanguage(lang) {
  if (lang !== 'ru' && lang !== 'en') return;
  state.lang = lang;
  try { localStorage.setItem('quest3ui.lang', lang); } catch (e) { /* ignore */ }

  applyDomLanguage();

  if (typeof resetTooltip === 'function') resetTooltip();
  if (typeof drawDock === 'function') drawDock();
  if (typeof drawLibrary === 'function') drawLibrary();
  if (typeof drawSettings === 'function') drawSettings();
  if (typeof drawQuick === 'function') drawQuick();
  if (typeof drawApp === 'function' && panels.app && panels.app.open) drawApp();
  if (state.worldActive >= 0 && typeof drawWorldHud === 'function') drawWorldHud();

  if (typeof playClick === 'function') playClick(760);
  if (typeof toast === 'function') {
    toast(lang === 'en' ? 'Language: English' : 'Язык: русский', 1500);
  }
}

function toggleLanguage() {
  setLanguage(state.lang === 'en' ? 'ru' : 'en');
}

applyDomLanguage();

/* English-only strings used when the interface is already EN. */
EN['Language: English'] = 'Language: English';
EN['Язык: русский'] = 'Language: Russian';
