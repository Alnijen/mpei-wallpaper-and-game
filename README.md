# MPEI — Live Wallpaper & Arcade Game | МЭИ — Живые обои и аркадная игра

![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla_ES6+-f7df1e?logo=javascript&logoColor=black)
![Audio](https://img.shields.io/badge/Audio-YM2612_%2B_SN76489-8f1414)
![Platforms](https://img.shields.io/badge/Platforms-Windows_%7C_Android_%7C_Web_%7C_Wallpaper_Engine-236bc0)
![License](https://img.shields.io/badge/License-CC_BY--NC--SA_4.0-2b2720)
![AI Assisted](https://img.shields.io/badge/AI-Assisted_Code-575247)

**[🇷🇺 Русский](#russian) · [🇬🇧 English](#english)**

---

<a id="russian"></a>

## 🇷🇺 Русский

Интерактивная пиксельная панорама главного учебного корпуса **НИУ «МЭИ»** и динамичная аркада, в которой нужно перебегать между колоннами портика, заделывать молотком ползущие трещины и отбивать каской падающую лепнину, чтобы крыша не рухнула — иначе придёт судебная повестка.

Весь визуал и звук создаются **на 100% процедурно в коде** — в проекте нет ни одного стороннего аудиофайла, текстуры или спрайт-листа. Графика отрисовывается попиксельно на HTML5 Canvas, а вся музыка и звуковые эффекты синтезируются в реальном времени через эмуляцию двух звуковых чипов приставки **Sega Mega Drive (Genesis)**.

### Два режима в одном приложении

#### 1. Режим живых обоев
Самодостаточная живая панорама главного корпуса (открывается кликом по красным электронным часам над входом):
- **Времена года, погода и сутки:** лето, золотая осень с ковром листвы, зима со светящимися гирляндами на деревьях и цветущая весна; дождь, снегопад, дневные тени и ночная архитектурная подсветка фасада.
- **Реалистичная синхронизация:** автоматическое переключение сезона и времени суток по календарю и часам устройства, а также реальное время `ЧЧ:ММ:СС` на табло МЭИ.
- **Городской трафик:** двухполосное движение в обе стороны, работающий пешеходный светофор и силуэты в окнах аудиторий.
- **Гибкая плотность и экран:** ползунки количества прохожих, курящих компаний, автопотока, велосипедистов и самокатчиков + адаптивное разрешение **`АВТО`** (от смартфонов `9:20` до ультрашироких мониторов `21:9`) и фильтр **CRT-сканлайнов**.
- **Секреты и пасхалки:** скрытые интерактивные детали и сценки кампуса, которые можно обнаружить прямо на площади.

#### 2. Аркада «Наряд-допуск № 16-МЭИ: Спаси здание»
Вы — дежурный подрядчик **ООО «Покажи Им Крышу»**. Ваша задача — удержать главный портик института до конца смены:
- **Ремонт на скорость:** перебегайте между парными колоннами и заделывайте растущие трещины молотком до обрушения.
- **Камнепад и каска:** отбивайте строительной каской падающую сверху фасадную лепнину, пока не исчерпан допуск ЧП.
- **Бонусы Стройнадзора:** стальные стяжки *«Опора»*, мгновенный ремонт всех колонн *«Цемент +3»* и замедление трещин *«Страховка»*.
- **Уровни сложности:** *Стажёр* (4 рабочие колонны), *Инженер*, *Главный инженер* (без права на ошибку) и настраиваемый режим *«Сам себе начальник»*.
- **Бюрократический интерфейс:** меню на состаренной бумаге (*«Наряд-допуск»*, *«Обед на объекте»*, *«Судебная повестка Арбитражного суда г. Москвы»*) с анимацией удара мокрой печатью.
- **Мраморный пульт:** на вертикальных экранах телефонов снизу автоматически появляется тактильная плита с 6 мраморными клавишами колонн.

### Звуковая архитектура Sega Mega Drive

Весь звук в проекте генерируется движком `MegaDriveFMAudio` на базе Web Audio API по схеме классической 16-битной консоли:
- **Yamaha YM2612 (OPN2):** синусоидальные FM-операторы с каскадными алгоритмами, множителями `MUL`, расстройкой `DT1`, нелинейной ступенькой 9-битного ЦАП (*ladder effect*), НЧ-фильтром ~13.5 кГц и монофоническим **Каналом 6 (8-bit PCM DAC, 16 кГц)** с вытеснением семплов для ударных, шагов, падения глыб и удара штампа.
- **Texas Instruments SN76489 (PSG):** 3 канала меандра 50% (`square`) с дискретной 4-битной огибающей громкости (шаги по `-2 дБ`) для арпеджио и аккордов, плюс 16-битный сдвиговый регистр шума (**LFSR**) в режимах белого и периодического шума для хэтов, искр молотка и каменного грохота.

### Управление

| Действие | В игре | В режиме обоев |
| :--- | :--- | :--- |
| **Перемещение / ремонт колонн** | `1`–`6`, `A` `S` `D` `F` `G` `H`, `←` / `→`, тап или свайп | — |
| **Пауза («Обед на объекте»)** | `Esc`, `P` или кнопка `\|\|` в углу | — |
| **Открыть настройки атмосферы** | Кнопка «Настройки» в меню | Клик по красным часам МЭИ |
| **Смена сезона / суток / погоды** | Горячие клавиши `T` / `N` / `R` | Горячие клавиши `T` / `N` / `R` |
| **CRT-фильтр / формат экрана** | `C` / `F` (вне смены) | `C` / `F` |
| **Полный экран (в ПК-версии)** | `F11` | `F11` |

### Архитектура проекта

Код написан на чистом JavaScript без внешних библиотек и ES-сборщиков, поэтому папка `www/` одинаково работает при открытии `www/index.html` двойным кликом, в Wallpaper Engine, Electron и Capacitor:

```text
mpei-wallpaper-and-game/
├── www/
│   ├── index.html              # Разметка холста и бумажных документов
│   ├── manifest.webmanifest    # Манифест веб-приложения (iOS / Android PWA)
│   ├── sw.js                   # Service Worker для работы без интернета
│   ├── project.json            # Описание проекта для импорта в Wallpaper Engine
│   ├── css/style.css           # Стили состаренной бумаги, штампов и CRT
│   ├── icons/                  # Пиксельные иконки корпуса МЭИ (.ico / .png)
│   └── js/
│       ├── constants.js        # Координаты фасада, пиксельные шрифты и частицы
│       ├── audio-engine.js     # Синтезатор YM2612 + SN76489 и звуковые эффекты
│       ├── tracks.js           # 14 музыкальных треков (по 256 шагов)
│       ├── scene-core.js       # Состояние мира, адаптивный экран, трафик и свет
│       ├── scene-render.js     # Отрисовка архитектуры МЭИ, погоды и транспорта
│       ├── scene-crowd.js      # Прохожие, райдеры и компания с тележкой
│       ├── game-engine.js      # Механика ремонта колонн, обрушения, пульт и HUD
│       └── main.js             # Игровой цикл и интеграция с Android / PWA
├── electron-main.js            # Главное окно приложения для ПК (Electron)
├── capacitor.config.json       # Конфигурация сборки под Android (Capacitor)
├── scripts/build-single.js     # Скрипт склейки всех модулей в один .html-файл
└── package.json
```

### Запуск и сборка под разные платформы

- **Быстрый запуск на ПК и телефонах Android / iOS (без установки):** скачайте `mpei-single.html` в разделе **Releases** (или откройте `www/index.html`) в любом браузере на компьютере или смартфоне. При открытии по веб-ссылке приложение можно установить иконкой на главный экран Android через меню браузера *«Добавить на гл. экран»* (работает офлайн в полноэкранном режиме). Импорт живых обоев на рабочий стол ПК (и передача в мобильное приложение **Wallpaper Engine** на Android) доступен через файл `www/project.json`.
- **Установка пакетов для сборки** (требуется [Node.js LTS](https://nodejs.org/)):
  ```bash
  npm install
  ```
- **Приложение для Windows (Electron):**
  ```bash
  npm start            # Тестовый запуск в отдельном десктопном окне
  npm run build:win    # Сборка MPEI-Portable.exe и MPEI-Setup.exe в папку dist/
  ```
  *(При первой сборке на Windows запустите терминал от имени администратора или включите «Режим разработчика» в параметрах системы для распаковки кэша `electron-builder`).*
- **Приложение для Android (Capacitor + Android Studio):**
  ```bash
  npm run cap:add:android
  npm run cap:sync
  npm run cap:open:android
  ```
- **Склейка в единый автономный HTML-файл:**
  ```bash
  npm run bundle:single   # Результат: dist/mpei-single.html
  ```

### Автор, использование ИИ и лицензия

> *Проект создан представителем третьего поколения семьи выпускников МЭИ как признание в любви и благодарность родному институту. Отдельное спасибо близким за идеи и помощь в тестировании.*

Идея, геймдизайн, режиссура сцен и отбор материалов — **Alnijen**.  
Разработано с применением ИИ (написание кода, процедурная отрисовка пиксель-арта и синтез звука YM2612/SN76489).

© 2026 **Alnijen**. Распространяется по лицензии **[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.ru)** — разрешено бесплатное скачивание, распространение и создание некоммерческих модов при условии указания автора оригинала, описания внесённых изменений и сохранения этой же лицензии.

---

<a id="english"></a>

## 🇬🇧 English

An interactive pixel-art panorama of the Main Academic Building of **National Research University "MPEI"** and a fast-paced arcade game where you sprint between portico columns, hammer away spreading cracks, and deflect falling stucco with your hard hat to keep the roof from collapsing — or face a court summons.

Every visual and sound in the project is **100% procedurally generated in code** — there are zero external audio files, textures, or sprite sheets. Graphics are rendered pixel-by-pixel on an HTML5 Canvas, while all music and sound effects are synthesized in real time through an emulation of the two sound chips from the **Sega Mega Drive (Genesis)**.

### Two Modes in One Application

#### 1. Live Wallpaper Mode
A self-contained, living panorama of the main building (opened by clicking the red digital clock above the entrance):
- **Seasons, Weather & Time of Day:** summer, golden autumn with leaf-strewn lawns, winter with glowing fairy-light trees, and blooming spring; rain, snowfall, daytime shadows, and nighttime architectural facade illumination.
- **Realistic Synchronization:** automatic switching of seasons and time of day based on your device's calendar and clock, plus real-time `HH:MM:SS` on the MPEI digital display.
- **Urban Traffic:** two-way multi-lane traffic, a working pedestrian crosswalk signal, and silhouettes in auditorium windows.
- **Flexible Density & Display:** sliders for pedestrians, smoking groups, car traffic, cyclists, and e-scooters + adaptive **`AUTO`** resolution (from `9:20` smartphones to `21:9` ultrawide monitors) and a **CRT scanlines** filter.
- **Secrets & Easter Eggs:** hidden interactive details and campus scenes waiting to be discovered right on the plaza.

#### 2. Arcade Mode — "Work Permit No. 16-MPEI: Save the Building"
You are the on-duty contractor for **LLC "Show Them the Roof"**. Your goal is to keep the institute's main portico standing until the end of your shift:
- **High-Speed Repairs:** sprint between the paired columns and hammer away growing cracks before a collapse occurs.
- **Falling Stucco & Hard Hat:** deflect falling facade stucco from above with your hard hat before your incident allowance runs out.
- **Site Supervision Bonuses:** steel braces (*"Support"*), instant repair of all columns (*"Cement +3"*), and crack slowdown (*"Insurance"*).
- **Difficulty Levels:** *Intern* (4 active columns), *Engineer*, *Chief Engineer* (no margin for error), and a customizable *"Be Your Own Boss"* mode.
- **Bureaucratic Interface:** menus styled as aged paper documents (*"Work Permit"*, *"Lunch on Site"*, *"Commercial Court of Moscow Summons"*) with an animated wet-ink stamp slam.
- **Marble Control Deck:** on vertical phone screens, a tactile slab with 6 marble column keys automatically appears at the bottom.

### Sega Mega Drive Audio Architecture

All audio in the project is generated by the `MegaDriveFMAudio` engine via the Web Audio API, following the classic 16-bit console layout:
- **Yamaha YM2612 (OPN2):** sine-wave FM operators with cascade algorithms, `MUL` multipliers, `DT1` detuning, non-linear 9-bit DAC quantization (*ladder effect*), a ~13.5 kHz low-pass filter, and monophonic **Channel 6 (8-bit PCM DAC, 16 kHz)** with sample preemption for drums, footsteps, falling rubble, and stamp slams.
- **Texas Instruments SN76489 (PSG):** 3× 50% duty-cycle square-wave channels (`square`) with discrete 4-bit volume envelopes (`-2 dB` steps) for arpeggios and chords, plus a 16-bit Linear Feedback Shift Register (**LFSR**) in white and periodic noise modes for hi-hats, hammer sparks, and stone rumbles.

### Controls

| Action | In Game | In Wallpaper Mode |
| :--- | :--- | :--- |
| **Move / Repair Columns** | `1`–`6`, `A` `S` `D` `F` `G` `H`, `←` / `→`, tap, or swipe | — |
| **Pause ("Lunch on Site")** | `Esc`, `P`, or corner `\|\|` button | — |
| **Open Atmosphere Settings** | "Settings" button in menu | Click the red MPEI clock |
| **Cycle Season / Time / Weather** | Hotkeys `T` / `N` / `R` | Hotkeys `T` / `N` / `R` |
| **CRT Filter / Aspect Ratio** | `C` / `F` (outside shift) | `C` / `F` |
| **Fullscreen (Desktop Version)** | `F11` | `F11` |

### Project Structure

The code is written in pure Vanilla JavaScript without external libraries or ES bundlers, so the `www/` folder works identically when opening `www/index.html` by double-clicking, or inside Wallpaper Engine, Electron, and Capacitor:

```text
mpei-wallpaper-and-game/
├── www/
│   ├── index.html              # Canvas stage & paper-document markup
│   ├── manifest.webmanifest    # Web App Manifest (iOS / Android PWA)
│   ├── sw.js                   # Service Worker for offline mode
│   ├── project.json            # Project config for Wallpaper Engine import
│   ├── css/style.css           # Aged-paper styles, stamps & CRT scanlines
│   ├── icons/                  # Pixel-art MPEI building icons (.ico / .png)
│   └── js/
│       ├── constants.js        # Facade coordinates, pixel fonts & particles
│       ├── audio-engine.js     # YM2612 + SN76489 synthesizer & sound effects
│       ├── tracks.js           # 14 music tracks (256 steps each)
│       ├── scene-core.js       # World state, adaptive screen, traffic & lights
│       ├── scene-render.js     # MPEI architecture, weather & vehicle rendering
│       ├── scene-crowd.js      # Pedestrians, riders & the cart crew
│       ├── game-engine.js      # Column repair mechanics, collapse, deck & HUD
│       └── main.js             # Game loop & Android / PWA integration
├── electron-main.js            # Desktop application main window (Electron)
├── capacitor.config.json       # Android build configuration (Capacitor)
├── scripts/build-single.js     # Script to bundle all modules into a single .html
└── package.json
```

### Running & Building for Platforms

- **Quick Start on PC & Android / iOS Phones (No Installation):** download `mpei-single.html` from **Releases** (or open `www/index.html`) in any desktop or mobile browser. When opened via web link, you can install it as an offline fullscreen app icon on Android via the browser menu (*"Add to Home screen"*). For desktop live wallpapers (and syncing to the **Wallpaper Engine** Android companion app), import `www/project.json` into Wallpaper Engine.
- **Install Build Packages** (requires [Node.js LTS](https://nodejs.org/)):
  ```bash
  npm install
  ```
- **Windows Application (Electron):**
  ```bash
  npm start            # Test run in a standalone desktop window
  npm run build:win    # Build MPEI-Portable.exe and MPEI-Setup.exe into dist/
  ```
  *(On your first build on Windows, run the terminal as Administrator or enable "Developer Mode" in system settings so `electron-builder` can extract its cache).*
- **Android Application (Capacitor + Android Studio):**
  ```bash
  npm run cap:add:android
  npm run cap:sync
  npm run cap:open:android
  ```
- **Bundle into a Standalone HTML File:**
  ```bash
  npm run bundle:single   # Output: dist/mpei-single.html
  ```

### Author, AI Disclosure & License

> *This project was created by a third-generation member of a family of MPEI graduates as an expression of love and gratitude to the institute. Special thanks to those closest to me for their ideas and help with testing.*

Concept, game design, scene direction, and curation by **Alnijen**.  
Developed with AI assistance (code implementation, procedural pixel-art rendering, and YM2612/SN76489 audio synthesis).

© 2026 **Alnijen**. Distributed under the **[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)** license — free to download, share, and create non-commercial mods, provided you credit the original author, document your changes, and keep the same license.
