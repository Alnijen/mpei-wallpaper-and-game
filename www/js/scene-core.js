'use strict';

/* =====================================================================
   3. ОСНОВНОЙ ДВИЖОК ПАНОРАМЫ МЭИ 16:9
   ===================================================================== */
class MpeiDesktopWallpaper {
  constructor() {
    this.canvas = document.getElementById('sceneCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;

    this.crtOverlay = document.getElementById('crtOverlay');
    this.settingsOverlay = document.getElementById('settingsOverlay');
    this.settingsSheet = document.getElementById('settingsSheet');

    this.seasonNameLabel = document.getElementById('seasonNameLabel');
    this.dayTimeNameLabel = document.getElementById('dayTimeNameLabel');
    this.weatherNameLabel = document.getElementById('weatherNameLabel');
    this.precipBtnLabel = document.getElementById('precipBtnLabel');
    this.crtStateLabel = document.getElementById('crtStateLabel');

this.realisticModeBtn = document.getElementById('realisticModeBtn');
    this.realisticStateLabel = document.getElementById('realisticStateLabel');

this.pedRange = document.getElementById('pedRange');
    this.pedInput = document.getElementById('pedInput');
    this.smokerRange = document.getElementById('smokerRange');
    this.smokerInput = document.getElementById('smokerInput');
    this.carRange = document.getElementById('carRange');
    this.carInput = document.getElementById('carInput');
    this.riderSliderBar = document.getElementById('riderSliderBar');
    this.riderRange = document.getElementById('riderRange');
    this.riderInput = document.getElementById('riderInput');

    this.maxPeds = 26;
    this.smokerCount = 13;
    this.maxCarsPerDir = 10;
    this.maxRiders = 4;

    this.screenFrame = document.querySelector('.screen-frame');
    this.aspectNameLabel = document.getElementById('aspectNameLabel');
    this.aspectBtns = Array.from(document.querySelectorAll('[data-aspect]'));

    this.seasonBtns = Array.from(document.querySelectorAll('[data-season]'));
    this.nightBtns  = Array.from(document.querySelectorAll('[data-night]'));
    this.precipBtns = Array.from(document.querySelectorAll('[data-precip]'));

    this.aspectIdx = 0; // 0 = 16:9, 1 = 16:10, 2 = 3440x1440
    this.autoAspect = true;
    this.viewW = W;
    this.viewH = H;
    this.padX = 0;
    this.padY = 0;
this.padBot = 0;

    this.seasonIdx = 2; // Зима по умолчанию
  this.isNight = false;
  this.timeMode = 'manual'; // 'manual' | 'auto' | 'realistic'
  this.realClockCheckTimer = 0;
  this.isPrecip = false;
  this.crtEnabled = true;

  this.pinkGirl = { x: 199, y: 272, jumpY: 0, jumpVy: 0, squeakTimer: 0, heartY: 0, joinedCart: false };
  this.cartGroup = null;
  this.runawayCart = null;
  this.droppedVehicles = [];
  this.nextCartTimer = 60 + Math.random() * 60;
  this.nextCartDir = 1;

  this._loadPrefs();
  this._updateAutoTimeAndSeason(false);
  this._applyAspectGeometry();

    this.weatherDrops = Array.from({ length: 180 }, () => ({
      x: Math.random() * 960,
      y: Math.random() * 690,
      speed: 16 + Math.random() * 16,
      phase: Math.random() * 6.28
    }));

    this.time = 0;
    this.clouds = this._createClouds();

    this.porticoWindows = this._createPorticoWindows();
    this.wingWindows = this._createWingWindows();
    this.auditoriumRows = this._createAuditoriumRows();
this.distantWhiteWindows = this._createDistantWhiteWindows();
    this.distantWinTimer = 4 + Math.random() * 6;
    this.distantWhiteWindows = this._createDistantWhiteWindows();

    this.edgeLightTimer = 10 + Math.random() * 12;
    this.auditoriumTimer = 14 + Math.random() * 16;
    this.distantWinTimer = 4 + Math.random() * 6;

    this.silhouettes = [];
    this.nextSilhouetteTimer = 2.0 + Math.random() * 2.5;

    this.pedLightGreen = false;
    this.pedLightTimer = 8.0;

    this.cars = [];
    this.carSpawnUpperTimer = 0.9;
    this.carSpawnLowerTimer = 1.4;
    this.tram = null;
    this.tramSpawnTimer = 3.2;
    this.nextTramDir = 1;

    this.people = [];
    this.nextPedTimer = 0.45;
    this.nextSmokeEventTimer = 18 + Math.random() * 16;
    this.puffs = [];

    this._seedInitialCrowd();
    this._seedInitialTraffic();

    this.skyCaches = {};
    this.skyOverscan = this._getSkyCanvas();

    this._bindControls();
    this._syncEnvUI();
    this._initGameEngine();
  }

  _loadPrefs() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return;
      const p = JSON.parse(raw);
      if (Number.isInteger(p.aspectIdx) && p.aspectIdx >= 0 && p.aspectIdx < ASPECT_MODES.length) {
        this.aspectIdx = p.aspectIdx;
      }
if (typeof p.autoAspect === 'boolean') {
        this.autoAspect = p.autoAspect;
      }
      if (Number.isInteger(p.seasonIdx) && p.seasonIdx >= 0 && p.seasonIdx < SEASONS.length) {
        this.seasonIdx = p.seasonIdx;
      }
      if (typeof p.isNight === 'boolean') this.isNight = p.isNight;
      if (p.timeMode === 'manual' || p.timeMode === 'auto' || p.timeMode === 'realistic') {
        this.timeMode = p.timeMode;
      }
      if (typeof p.isPrecip === 'boolean') this.isPrecip = p.isPrecip;
      if (typeof p.crtEnabled === 'boolean') this.crtEnabled = p.crtEnabled;
      if (Number.isFinite(p.maxPeds)) this.maxPeds = Math.max(0, Math.min(60, Math.round(p.maxPeds)));
      if (Number.isFinite(p.smokerCount)) this.smokerCount = Math.max(0, Math.min(30, Math.round(p.smokerCount)));
      if (Number.isFinite(p.maxCarsPerDir)) this.maxCarsPerDir = Math.max(0, Math.min(20, Math.round(p.maxCarsPerDir)));
      if (Number.isFinite(p.maxRiders)) this.maxRiders = Math.max(0, Math.min(15, Math.round(p.maxRiders)));
    } catch (e) {}
  }

  _savePrefs() {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify({
        aspectIdx: this.aspectIdx,
        autoAspect: this.autoAspect,
        seasonIdx: this.seasonIdx,
        isNight: this.isNight,
        timeMode: this.timeMode,
        isPrecip: this.isPrecip,
        crtEnabled: this.crtEnabled,
        maxPeds: this.maxPeds,
        smokerCount: this.smokerCount,
        maxCarsPerDir: this.maxCarsPerDir,
        maxRiders: this.maxRiders
      }));
    } catch (e) {}
  }

  _computeCalendarSeasonIdx(date) {
    const m = date.getMonth(); // 0 = янв .. 11 = дек
    if (m === 11 || m === 0 || m === 1) return 2; // Зима
    if (m >= 2 && m <= 4) return 3;               // Весна
    if (m >= 5 && m <= 7) return 0;               // Лето
    return 1;                                     // Осень
  }

  _computeAutoNight(date, seasonId) {
    const mins = date.getHours() * 60 + date.getMinutes();
    if (seasonId === 'summer') {
      return mins >= 21 * 60 + 30 || mins < 3 * 60 + 30; // 21:30 – 03:30
    }
    if (seasonId === 'spring') {
      return mins >= 20 * 60 || mins < 5 * 60 + 30;      // 20:00 – 05:30
    }
    if (seasonId === 'autumn') {
      return mins >= 18 * 60 + 30 || mins < 7 * 60;      // 18:30 – 07:00
    }
    return mins >= 16 * 60 + 30 || mins < 8 * 60 + 30;   // Зима: 16:30 – 08:30
  }

  _updateAutoTimeAndSeason(refreshSky = true) {
    if (this.timeMode === 'manual') return false;
    const now = new Date();
    let changed = false;

    if (this.timeMode === 'realistic') {
      const calSeason = this._computeCalendarSeasonIdx(now);
      if (this.seasonIdx !== calSeason) {
        this.seasonIdx = calSeason;
        if (this.season === 'winter' && this.people) {
          this.people = this.people.filter(p => !p.isRider);
        }
        changed = true;
      }
    }

    const wantNight = this._computeAutoNight(now, SEASONS[this.seasonIdx].id);
    if (this.isNight !== wantNight) {
      this.isNight = wantNight;
      changed = true;
    }

    if (changed && refreshSky && this.skyCaches) {
      this.skyOverscan = this._getSkyCanvas();
      this._syncEnvUI();
    }
    return changed;
  }

  _computeAdaptiveMode() {
    const winW = Math.max(240, window.innerWidth || 712);
    const winH = Math.max(240, window.innerHeight || 400);
    const r = winW / winH;

    let w, h, panelH = 0;

    if (r >= 1.6) {
      // Широкоформатные и ультраширокие экраны (16:10, 16:9, 21:9+)
      h = 400;
      w = Math.round((400 * r) / 2) * 2;
      if (w > 960) {
        w = 960;
        h = Math.max(360, Math.round(960 / r));
      }
    } else if (r >= 1.15) {
      // Классические мониторы и окна (4:3, 5:4) — полный фасад + высокое небо
      w = 640;
      h = Math.max(400, Math.round(640 / r));
    } else if (r > 0.66) {
      // Узкие окна и вертикальные планшеты
      w = Math.max(306, Math.min(640, Math.round((556 * r) / 2) * 2));
      h = Math.max(400, Math.round(w / r));
    } else {
      // Вертикальные экраны смартфонов (9:16, 9:19.5, 9:20 и др.)
      w = 306;
      h = Math.min(780, Math.max(480, Math.round(306 / r)));
      panelH = Math.max(114, Math.min(190, Math.round((h - 360) * 0.58)));
    }

    return { id: `auto_${w}x${h}`, w, h, panelH, label: 'ЭКРАН: АВТО' };
  }

  _applyAspectGeometry() {
    const prevW = this.viewW;
    const prevPadY = this.padY;

    const mode = this.autoAspect
      ? this._computeAdaptiveMode()
      : (ASPECT_MODES[this.aspectIdx] || ASPECT_MODES[0]);

    this.viewW = mode.w;
    this.viewH = mode.h;
    const wantPanel = (this.appMode !== 'wallpaper') && (mode.panelH > 0);
    this.padBot = wantPanel ? mode.panelH : 0;
    this.padX = Math.round((this.viewW - W) / 2);
    this.padY = this.viewH - H - this.padBot;

    this.canvas.width = this.viewW;
    this.canvas.height = this.viewH;
    this.ctx.imageSmoothingEnabled = false;

    if (this.screenFrame) {
      const ratio = this.viewW / this.viewH;
      const winRatio = (window.innerWidth || this.viewW) / (window.innerHeight || this.viewH);
      if (this.autoAspect && Math.abs(winRatio - ratio) < 0.03) {
        this.screenFrame.style.width = '100vw';
        this.screenFrame.style.height = '100vh';
        this.screenFrame.style.maxHeight = '100vh';
        this.screenFrame.style.maxWidth = '100vw';
      } else {
        this.screenFrame.style.width = '100vw';
        this.screenFrame.style.height = (100 / ratio).toFixed(4) + 'vw';
        this.screenFrame.style.maxHeight = '100vh';
        this.screenFrame.style.maxWidth = (100 * ratio).toFixed(4) + 'vh';
      }
    }

    if (this.clouds && (prevW !== this.viewW || prevPadY !== this.padY)) {
      this.clouds = this._createClouds();
    }
  }

  setAspect(idx) {
    if (idx < 0) {
      this.autoAspect = true;
    } else {
      this.autoAspect = false;
      this.aspectIdx = ((idx % ASPECT_MODES.length) + ASPECT_MODES.length) % ASPECT_MODES.length;
    }
    this._applyAspectGeometry();
    this.skyOverscan = this._getSkyCanvas();
    this._syncEnvUI();
    this._savePrefs();
  }

  get season() {
    return SEASONS[this.seasonIdx].id;
  }

  _getSkyCanvas() {
    const modeId = this.autoAspect
      ? `auto_${this.viewW}x${this.viewH}`
      : ASPECT_MODES[this.aspectIdx].id;
    const key = `${modeId}_p${this.padY}_${this.season}_${this.isNight ? 'night' : 'day'}_${this.isPrecip ? 'precip' : 'clear'}`;
    if (!this.skyCaches[key]) {
      if (this.autoAspect) {
        const autoKeys = Object.keys(this.skyCaches).filter(k => k.startsWith('auto_'));
        if (autoKeys.length >= 4) {
          delete this.skyCaches[autoKeys[0]];
        }
      }
      this.skyCaches[key] = this._createSkyBackdrop(this.season, this.isNight, this.isPrecip);
    }
    return this.skyCaches[key];
  }

  setSeason(idx) {
    if (this.timeMode === 'realistic') {
      this.timeMode = 'auto';
    }
    this.seasonIdx = ((idx % SEASONS.length) + SEASONS.length) % SEASONS.length;
    if (this.season === 'winter') {
      this.people = this.people.filter(p => !p.isRider);
    }
    if (this.timeMode === 'auto') {
      this._updateAutoTimeAndSeason(false);
    }
    this.skyOverscan = this._getSkyCanvas();
    this._syncEnvUI();
    this._savePrefs();
  }

  setNight(flag) {
    this.timeMode = 'manual';
    this.isNight = Boolean(flag);
    this.skyOverscan = this._getSkyCanvas();
    this._syncEnvUI();
    this._savePrefs();
  }

  setTimeMode(mode) {
    this.timeMode = mode;
    this._updateAutoTimeAndSeason(false);
    this.skyOverscan = this._getSkyCanvas();
    this._syncEnvUI();
    this._savePrefs();
  }

  setPrecip(flag) {
    this.isPrecip = Boolean(flag);
    this.skyOverscan = this._getSkyCanvas();
    this._syncEnvUI();
    this._savePrefs();
  }

  setCrt(flag) {
    this.crtEnabled = Boolean(flag);
    this._syncEnvUI();
    this._savePrefs();
  }

  toggleSettings(force = null, fromGameMenu = false) {
    if (this.appMode === 'game' && force === true && !fromGameMenu) return;
    const isHidden = this.settingsOverlay.classList.contains('is-hidden');
    const show = force !== null ? force : isHidden;
    this.settingsOverlay.classList.toggle('is-hidden', !show);
  }

  _syncEnvUI() {
    const isWinter = this.season === 'winter';
    const precipWord = isWinter ? 'СНЕГ' : 'ДОЖДЬ';
    const isReal = this.timeMode === 'realistic';
    const isAuto = this.timeMode === 'auto';

    this.seasonNameLabel.textContent = SEASONS[this.seasonIdx].label + (isReal ? ' (РЕАЛ)' : '');
    if (isReal || isAuto) {
      this.dayTimeNameLabel.textContent = 'СУТКИ: АВТО (' + (this.isNight ? 'НОЧЬ' : 'ДЕНЬ') + ')';
    } else {
      this.dayTimeNameLabel.textContent = this.isNight ? 'СУТКИ: НОЧЬ' : 'СУТКИ: ДЕНЬ';
    }
    this.weatherNameLabel.textContent = 'ПОГОДА: ' + (this.isPrecip ? precipWord : 'ЯСНО');
    this.precipBtnLabel.textContent = precipWord;

    if (this.realisticStateLabel) {
      this.realisticStateLabel.textContent = isReal ? 'ВКЛ' : 'ВЫКЛ';
      this.realisticStateLabel.style.color = isReal ? '#8f1414' : '#1c1e22';
    }

    this.crtOverlay.classList.toggle('is-off', !this.crtEnabled);
    this.crtStateLabel.textContent = this.crtEnabled ? 'ВКЛ' : 'ВЫКЛ';

    this.seasonBtns.forEach((b) => {
      b.classList.toggle('is-active', parseInt(b.getAttribute('data-season'), 10) === this.seasonIdx);
    });
    this.nightBtns.forEach((b) => {
      const v = parseInt(b.getAttribute('data-night'), 10);
      const active = (isAuto || isReal) ? (v === 2) : ((v === 1) === this.isNight && v !== 2);
      b.classList.toggle('is-active', active);
    });
    this.precipBtns.forEach((b) => {
      b.classList.toggle('is-active', Boolean(parseInt(b.getAttribute('data-precip'), 10)) === this.isPrecip);
    });

    if (this.pedRange) this.pedRange.value = String(this.maxPeds);
    if (this.pedInput) this.pedInput.value = String(this.maxPeds);
    if (this.smokerRange) this.smokerRange.value = String(this.smokerCount);
    if (this.smokerInput) this.smokerInput.value = String(this.smokerCount);
    if (this.carRange) this.carRange.value = String(this.maxCarsPerDir);
    if (this.carInput) this.carInput.value = String(this.maxCarsPerDir);
    if (this.riderRange) this.riderRange.value = String(this.maxRiders);
    if (this.riderInput) this.riderInput.value = String(this.maxRiders);
    if (this.riderSliderBar) {
      this.riderSliderBar.style.opacity = isWinter ? '0.42' : '1';
      this.riderSliderBar.style.pointerEvents = isWinter ? 'none' : 'auto';
    }

    if (this.aspectNameLabel) {
      this.aspectNameLabel.textContent = this.autoAspect
        ? 'ЭКРАН: АВТО'
        : ASPECT_MODES[this.aspectIdx].label;
    }
    this.aspectBtns.forEach((b) => {
      const v = parseInt(b.getAttribute('data-aspect'), 10);
      const active = this.autoAspect ? (v === -1) : (v === this.aspectIdx);
      b.classList.toggle('is-active', active);
    });
  }

  _bindControls() {
    const toCanvasCoords = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      return {
        px: ((e.clientX - rect.left) / rect.width) * this.viewW - this.padX,
        py: ((e.clientY - rect.top) / rect.height) * this.viewH - this.padY
      };
    };

    const isInsideClock = (px, py) => (
      px >= CLOCK_HITBOX.x1 && px <= CLOCK_HITBOX.x2 &&
      py >= CLOCK_HITBOX.y1 && py <= CLOCK_HITBOX.y2
    );

    const isInsidePinkGirl = (px, py) => (
      this.pinkGirl.visible &&
      !this.pinkGirl.fleeing &&
      px >= this.pinkGirl.x - 7 && px <= this.pinkGirl.x + 7 &&
      py >= this.pinkGirl.y - 16 && py <= this.pinkGirl.y + 3
    );

    this.canvas.addEventListener('pointerdown', (e) => {
      const coords = toCanvasCoords(e);
      if (isInsidePinkGirl(coords.px, coords.py)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        this.pinkGirl.jumpVy = -46;
        this.pinkGirl.squeakTimer = 0.75;
        this.pinkGirl.heartY = this.pinkGirl.y - 14;
        if (this.audio) {
          this.audio.appMode = this.appMode;
          this.audio.playCuteSqueak();
        }
        return;
      }
      if (this._isInsideCartGroup(coords.px, coords.py)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        this._triggerCartDance();
        return;
      }
      if (isInsideClock(coords.px, coords.py)) {
        e.preventDefault();
        if (this.appMode === 'wallpaper' && this.audio) {
          this.audio.appMode = this.appMode;
          this.audio.playUiClick();
        }
        this.toggleSettings(true);
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const coords = toCanvasCoords(e);
      const hoverSpecial = isInsidePinkGirl(coords.px, coords.py) ||
        this._isInsideCartGroup(coords.px, coords.py) ||
        (this.appMode === 'wallpaper' && isInsideClock(coords.px, coords.py));
      if (hoverSpecial) {
        this.canvas.style.cursor = 'pointer';
      } else if (!(this.appMode === 'game' && this.state === 'playing')) {
        this.canvas.style.cursor = 'default';
      }
    });

    // Единый звук взаимодействия для всех кнопок интерфейса (кроме штампов, у которых свой удар)
    document.addEventListener('click', (e) => {
      const btn = e.target && e.target.closest ? e.target.closest('button') : null;
      if (!btn || btn.disabled || btn.classList.contains('stamp-zone-btn')) return;
      if (this.audio) {
        this.audio.appMode = this.appMode;
        this.audio.playUiClick();
      }
    });

    document.getElementById('closeSettingsBtn').addEventListener('click', () => {
      this.toggleSettings(false);
    });
    this.settingsOverlay.addEventListener('pointerdown', (e) => {
      if (!this.settingsSheet.contains(e.target)) {
        if (this.audio) {
          this.audio.appMode = this.appMode;
          this.audio.playUiClick();
        }
        this.toggleSettings(false);
      }
    });

    this.aspectBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const v = parseInt(btn.getAttribute('data-aspect'), 10);
      this.setAspect(Number.isNaN(v) ? -1 : v);
    });
  });

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    if (!this.autoAspect) return;
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const prevW = this.viewW;
      const prevH = this.viewH;
      this._applyAspectGeometry();
      if (this.viewW !== prevW || this.viewH !== prevH) {
        this.skyOverscan = this._getSkyCanvas();
        this._syncEnvUI();
      }
    }, 90);
  });
    this.seasonBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setSeason(parseInt(btn.getAttribute('data-season'), 10) || 0);
      });
    });
    this.nightBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const v = parseInt(btn.getAttribute('data-night'), 10);
        if (v === 2) {
          this.setTimeMode('auto');
        } else {
          this.setNight(v === 1);
        }
      });
    });
    if (this.realisticModeBtn) {
      this.realisticModeBtn.addEventListener('click', () => {
        this.setTimeMode(this.timeMode === 'realistic' ? 'manual' : 'realistic');
      });
    }
    this.precipBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setPrecip(parseInt(btn.getAttribute('data-precip'), 10) === 1);
      });
    });
    document.getElementById('crtToggleBtn').addEventListener('click', () => {
      this.setCrt(!this.crtEnabled);
    });

    const bindNumberPair = (rangeEl, numEl, min, max, applyFn) => {
      const commit = (raw, syncBoth) => {
        let val = parseInt(raw, 10);
        if (!Number.isFinite(val)) return;
        val = Math.max(min, Math.min(max, val));
        rangeEl.value = String(val);
        if (syncBoth) numEl.value = String(val);
        applyFn(val);
        this._savePrefs();
      };
      rangeEl.addEventListener('input', () => commit(rangeEl.value, true));
      numEl.addEventListener('input', () => commit(numEl.value, false));
      numEl.addEventListener('change', () => commit(numEl.value || min, true));
    };

    bindNumberPair(this.pedRange, this.pedInput, 0, 60, (v) => {
      this.maxPeds = v;
      let peds = this.people.filter(p => p.kind === 'ped');
      while (peds.length > v) {
        const victim = peds.pop();
        const idx = this.people.indexOf(victim);
        if (idx !== -1) this.people.splice(idx, 1);
      }
    });

    bindNumberPair(this.smokerRange, this.smokerInput, 0, 30, (v) => {
      this.smokerCount = v;
      const smokers = this.people.filter(p => p.kind === 'smoker');
      if (v === 0) {
        this.people = this.people.filter(p => p.kind !== 'smoker');
      } else if (smokers.length > v) {
        for (let k = smokers.length - 1; k >= v; k--) {
          const idx = this.people.indexOf(smokers[k]);
          if (idx !== -1) this.people.splice(idx, 1);
        }
      } else if (smokers.length > 0 && smokers.length < v) {
        this._spawnSmokingCrowd(v - smokers.length);
      }
    });

    bindNumberPair(this.carRange, this.carInput, 0, 20, (v) => {
      this.maxCarsPerDir = v;
      for (const d of [-1, 1]) {
        const laneCars = this.cars.filter(c => c.dir === d);
        while (laneCars.length > v) {
          const victim = laneCars.pop();
          const idx = this.cars.indexOf(victim);
          if (idx !== -1) this.cars.splice(idx, 1);
        }
      }
    });

    bindNumberPair(this.riderRange, this.riderInput, 0, 15, (v) => {
      this.maxRiders = v;
      const riders = this.people.filter(p => p.isRider);
      while (riders.length > v) {
        const victim = riders.pop();
        const idx = this.people.indexOf(victim);
        if (idx !== -1) this.people.splice(idx, 1);
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.target && e.target.tagName === 'INPUT') return;
      if (e.repeat) return;
      if (e.code === 'Escape') { this.toggleSettings(false); return; }
      if (e.code === 'KeyT') { this.setSeason(this.seasonIdx + 1); return; }
      if (e.code === 'KeyN') { this.setNight(!this.isNight); return; }
      if (e.code === 'KeyR') { this.setPrecip(!this.isPrecip); return; }
      if (e.code === 'KeyC') { this.setCrt(!this.crtEnabled); }
      if (e.code === 'KeyF' && !(this.appMode === 'game' && this.state === 'playing')) {
      if (this.autoAspect) this.setAspect(0);
      else if (this.aspectIdx >= ASPECT_MODES.length - 1) this.setAspect(-1);
      else this.setAspect(this.aspectIdx + 1);
      return;
    }
    });
  }

  _createClouds() {
    const leftX = -this.padX - 60;
    const spanW = this.viewW + 85;
    const topY = -this.padY + 6;
    const horizonY = 130; // Нижний край облаков ~145 (как у звёзд, не до конца неба 248)
    const bandH = Math.max(60, horizonY - topY);
    const count = Math.max(6, Math.round((spanW * bandH) / 9200));

    const list = [];
    const slotH = bandH / count;
    for (let i = 0; i < count; i++) {
      const layer = (i % 2 === 0) ? 0 : 1;
      const w = (layer === 1 ? 58 : 48) + Math.floor(Math.random() * 18);
      const h = layer === 1 ? (14 + Math.floor(Math.random() * 3)) : (12 + Math.floor(Math.random() * 3));
      const y = Math.round(topY + i * slotH + Math.random() * Math.max(2, slotH - 6));
      const x = Math.round(leftX + Math.random() * spanW);
      const speed = layer === 1 ? (4.6 + Math.random() * 1.4) : (2.6 + Math.random() * 0.9);
      list.push({ x, y: Math.min(horizonY, y), w, h, speed, layer });
    }

    list.sort((a, b) => a.layer - b.layer);
    return list;
  }

  _createPorticoWindows() {
    const wins = [];
    const xs = [237, 275, 313, 351, 389];
    for (let fi = 0; fi < FLOOR_YS.length; fi++) {
      for (const x of xs) {
        wins.push({ x, y: FLOOR_YS[fi], w: 15, h: WIN_H, floor: fi, lit: true });
      }
    }
    return wins;
  }

  _createWingWindows() {
    this.sideRisalitLit = [true, true, true, false];
    const wins = [];
    const leftXs  = [105, 127, 149, 171];
    const rightXs = [454, 476, 498, 520];
    const allXs = leftXs.concat(rightXs);
    const wingFloors = [
      { y: FLOOR_YS[0], h: WIN_H, isPair: true },
      { y: FLOOR_YS[1], h: WIN_H, isPair: true },
      { y: FLOOR_YS[2], h: WIN_H, isPair: true },
      { y: 228,         h: 18,    isPair: false }
    ];

    for (const x of allXs) {
      for (const fl of wingFloors) {
        wins.push({
          x,
          y: fl.y,
          w: 15,
          h: fl.h,
          isPair: fl.isPair,
          lit: Math.random() < 0.78,
          pendingOff: false,
          offDelay: 0,
          guest: null,
          nextGuestTimer: 14 + Math.random() * 45
        });
      }
    }
    return wins;
  }

  // Большие угловые аудитории: по 3 окна в ряд между колоннами и пилонами (загораются и гаснут синхронно)
  _createAuditoriumRows() {
    const rows = [];
    const pavSides = [
      [52, 69, 86],
      [546, 563, 580]
    ];
    const levels = [
      { y: FLOOR_YS[0], w: 8, h: WIN_H, isLoggia: true },
      { y: FLOOR_YS[1], w: 8, h: WIN_H, isLoggia: true },
      { y: FLOOR_YS[2], w: 8, h: WIN_H, isLoggia: true },
      { y: 228,         w: 9, h: 18,    isLoggia: false }
    ];

    for (const xs of pavSides) {
      for (let li = 0; li < levels.length; li++) {
        const lv = levels[li];
        rows.push({
          xs,
          y: lv.y,
          w: lv.w,
          h: lv.h,
          isLoggia: lv.isLoggia,
          lit: li !== 1
        });
      }
    }
    return rows;
  }

  // Окна длинных белых зданий в тупиках обеих второстепенных улиц (без силуэтов)
_createDistantWhiteWindows() {
    const wins = [];
    const allXs = [];
    for (let x = -151; x <= 38; x += 7) allXs.push(x);
    for (let x = 598; x <= 787; x += 7) allXs.push(x);
    for (const x of allXs) {
      for (const y of [225, 234]) {
        wins.push({ x, y, w: 4, h: 6, lit: Math.random() < 0.75 });
      }
    }
    return wins;
  }

  _createSkyBackdrop(season, isNight, isPrecip) {
    const c = document.createElement('canvas');
    c.width = this.viewW;
    c.height = 248 + this.padY;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;

    let bands;
    if (isNight) {
      bands = isPrecip
        ? ['#0c101b', '#131929', '#1b2438', '#232f47', '#2c3a56', '#364666']
        : ['#080d1a', '#0f172a', '#16223b', '#1e2e4f', '#273b63', '#314978'];
    } else if (isPrecip) {
      bands = season === 'winter'
        ? ['#4b6584', '#597494', '#6884a4', '#7895b5', '#8aa7c7', '#9ebbd9']
        : ['#384c63', '#445b75', '#526b87', '#617b99', '#738dab', '#86a0bd'];
    } else if (season === 'summer') {
      bands = ['#1b62b8', '#2774ce', '#3787e0', '#4d9bed', '#68b0f6', '#88c6fb'];
    } else if (season === 'spring') {
      bands = ['#226ec4', '#3080d6', '#4292e6', '#58a4f2', '#74b7fa', '#94ccff'];
    } else if (season === 'autumn') {
      bands = ['#285ea8', '#356eba', '#4580cc', '#5993dc', '#72a8ea', '#8ebdf4'];
    } else {
      bands = ['#236bc0', '#2b77cc', '#3584d7', '#4294e2', '#52a3ec', '#6db8f4'];
    }

    const gradSpan = Math.max(1, c.height - 16);
    for (let y = 0; y < c.height; y++) {
      const t = Math.min(1, y / gradSpan);
      const sc = t * (bands.length - 1);
      const idx = Math.min(bands.length - 2, Math.floor(sc));
      const frac = sc - idx;
      for (let x = 0; x < c.width; x++) {
        const useNext = frac > 0.78 || (frac > 0.42 && ((x + y) & 1) === 0);
        g.fillStyle = useNext ? bands[idx + 1] : bands[idx];
        g.fillRect(x, y, 1, 1);
      }
    }

    if (isNight && !isPrecip) {
      const starH = 145 + this.padY;
      const starCount = Math.round((c.width * starH) / 1500);
      for (let i = 1; i <= starCount; i++) {
        let hx = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b);
        hx = Math.imul(hx ^ (hx >>> 13), 0xc2b2ae35);
        hx = (hx ^ (hx >>> 16)) >>> 0;

        let hy = Math.imul(i ^ 0x7f4a7c15, 0x27d4eb2d);
        hy = Math.imul(hy ^ (hy >>> 15), 0x165667b1);
        hy = (hy ^ (hy >>> 13)) >>> 0;

        g.fillStyle = (i % 5 === 0) ? '#f8fafc' : (i % 2 === 0 ? '#cbd5e1' : '#94a3b8');
        g.fillRect(hx % c.width, hy % starH, 1, 1);
      }
    }
    return c;
  }

  _seedInitialCrowd() {
    this.tramSpawnTimer = 1.4;
    const coats = ['#b91c1c', '#1e3a8a', '#166534', '#7c2d12', '#334155', '#6b21a8', '#0f766e', '#9a3412'];
    const startCount = Math.min(this.maxPeds, 20);
    const topWaiters = Math.min(3, Math.floor(startCount * 0.18));
    const botWaiters = Math.min(3, Math.floor(startCount * 0.18));

    for (let i = 0; i < startCount; i++) {
      if (i < topWaiters) {
        const spot = this._pickStopWaitSpot('top');
        this.people.push({
          kind: 'ped',
          mode: 'waitTransit',
          x: spot.stopX,
          y: spot.stopY,
          walkY: SIDEWALK_MAX_Y - 1,
          stopX: spot.stopX,
          stopY: spot.stopY,
          transitTarget: spot.transitTarget,
          waitTime: Math.random() * 4,
          enterArch: false,
          dir: Math.random() < 0.8 ? 1 : -1,
          speed: 19 + Math.random() * 10,
          coat: coats[i % coats.length],
          hat: Math.random() < 0.65 ? '#1f2937' : '#d97706',
          phase: Math.random() * 6
        });
        continue;
      }
      if (i < topWaiters + botWaiters) {
        const spot = this._pickStopWaitSpot('bot');
        this.people.push({
          kind: 'ped',
          mode: 'waitTransitBot',
          x: spot.stopX,
          y: spot.stopY,
          walkY: SIDEWALK_MAX_Y - 1,
          stopX: spot.stopX,
          stopY: spot.stopY,
          transitTarget: spot.transitTarget,
          waitTime: Math.random() * 4,
          enterArch: false,
          dir: Math.random() < 0.8 ? -1 : 1,
          speed: 19 + Math.random() * 10,
          coat: coats[i % coats.length],
          hat: Math.random() < 0.65 ? '#1f2937' : '#d97706',
          phase: Math.random() * 6
        });
        continue;
      }

      const onPlaza = i < 13;
      const x = onPlaza
        ? (212 + Math.random() * 214)
        : (Math.random() < 0.5 ? 42 + Math.random() * 150 : 446 + Math.random() * 150);
      const walkY = SIDEWALK_MIN_Y + Math.floor(Math.random() * (SIDEWALK_MAX_Y - SIDEWALK_MIN_Y));
      const y = onPlaza ? walkY : NARROW_FRONT_WALK_Y;

      const willCross = i % 5 === 0;
      const enterArch = !willCross && Math.random() < 0.45;
      const exitDir = (!willCross && !enterArch) ? (Math.random() < 0.5 ? -1 : 1) : 0;
      const targetX = willCross
        ? (CROSSWALK_X1 + 3 + Math.random() * (CROSSWALK_X2 - CROSSWALK_X1 - 6))
        : (enterArch ? ARCH_XS[Math.floor(Math.random() * ARCH_XS.length)] : (exitDir < 0 ? -this.padX - 24 : W + this.padX + 24));
      this.people.push({
        kind: 'ped',
        mode: willCross ? 'toCrossTop' : 'walk',
        x, y, walkY, targetX, enterArch, exitDir,
        dir: targetX >= x ? 1 : -1,
        speed: 18 + Math.random() * 13,
        coat: coats[i % coats.length],
        hat: Math.random() < 0.65 ? '#1f2937' : '#d97706',
        phase: Math.random() * 6
      });
    }
  }

  _seedInitialTraffic() {
    this.cars = [
      this._makeCar(-1, 515, 0, true), // Большой электробус на верхней крайней полосе
      this._makeCar(-1, 150, 0),
      this._makeCar(-1, 370, 1),
      this._makeCar(1,  95,  0),
      this._makeCar(1,  280, 1),
      this._makeCar(1,  490, 0)
    ];
if (this.maxCarsPerDir < 3) {
      this.cars = this.cars.filter(c => c.dir === -1).slice(0, this.maxCarsPerDir)
        .concat(this.cars.filter(c => c.dir === 1).slice(0, this.maxCarsPerDir));
    }
  }

  _makeCar(dir, startX = null, lane = null, forceBus = false) {
    if (forceBus) {
      const busLane = dir === -1 ? 0 : 1; // Самая верхняя (0) и самая нижняя (1) полосы
      const w = 76; // Односекционный кузов, увеличенный пропорционально высоте трамвая
      const x = startX !== null ? startX : (dir === 1 ? -this.padX - w / 2 - 30 : W + this.padX + w / 2 + 30);
      return {
        dir,
        lane: busLane,
        x,
        y: dir === -1 ? UPPER_LANE_YS[busLane] : LOWER_LANE_YS[busLane],
        w,
        h: 21,
        maxSpeed: 46 + Math.random() * 5,
        speed: 46,
        hasStoppedMid: startX !== null && ((TRAM_MID_STOP_X - x) * dir < 18),
        doorsOpen: false,
        stopTimer: 0,
        pal: { body: '#0284c7', roof: '#38bdf8', dark: '#0369a1', isBus: true }
      };
    }

    const palettes = [
      { body: '#dc2626', roof: '#f87171', dark: '#7f1d1d' }, // Красный
      { body: '#881337', roof: '#be123c', dark: '#4c0519' }, // Вишнёвый
      { body: '#2563eb', roof: '#60a5fa', dark: '#1e3a8a' }, // Синий
      { body: '#0284c7', roof: '#7dd3fc', dark: '#075985' }, // Голубой
      { body: '#eab308', roof: '#fde047', dark: '#854d0e', isTaxi: true }, // Такси
      { body: '#e2e8f0', roof: '#ffffff', dark: '#64748b' }, // Белый
      { body: '#94a3b8', roof: '#cbd5e1', dark: '#475569' }, // Серебристый
      { body: '#334155', roof: '#64748b', dark: '#0f172a' }, // Графитовый
      { body: '#0f766e', roof: '#2dd4bf', dark: '#115e59' }, // Бирюзовый
      { body: '#15803d', roof: '#4ade80', dark: '#14532d' }, // Изумрудный
      { body: '#4d7c0f', roof: '#a3e635', dark: '#365314' }, // Оливковый
      { body: '#ea580c', roof: '#fb923c', dark: '#9a3412' }, // Оранжевый
      { body: '#6d28d9', roof: '#a78bfa', dark: '#4c1d95' }, // Фиолетовый
      { body: '#78350f', roof: '#b45309', dark: '#451a03' }, // Бронзово-коричневый
      { body: '#d6c7b2', roof: '#f5efe6', dark: '#8c7a65' }  // Бежевый металлик
    ];

    const matizPalettes = [
      { body: '#facc15', roof: '#fef08a', dark: '#a16207' }, // Лимонно-жёлтый Матиз
      { body: '#be185d', roof: '#f472b6', dark: '#831843' }, // Вишнёво-малиновый Матиз
      { body: '#65a30d', roof: '#a3e635', dark: '#3f6212' }, // Салатовый Матиз
      { body: '#0284c7', roof: '#7dd3fc', dark: '#075985' }, // Васильковый Матиз
      { body: '#ea580c', roof: '#fdba74', dark: '#9a3412' }, // Рыжий Матиз
      { body: '#94a3b8', roof: '#e2e8f0', dark: '#475569' }  // Серебристый Матиз
    ];

    const roll = Math.random();
    let pal, w, h = 16;

    if (roll < 0.04) {
      // Скорая помощь — 4%
      pal = { body: '#f8fafc', roof: '#ffffff', dark: '#cbd5e1', isAmbulance: true };
      w = 44;
    } else if (roll < 0.06) {
      // Чёрный седан СК РФ — 2% (суммарно СК = 4%, как у Скорой)
      pal = { body: '#111827', roof: '#334155', dark: '#090d16', isSkSedan: true };
      w = 42;
    } else if (roll < 0.08) {
      // Тёмно-синий микроавтобус СК РФ — 2%
      pal = { body: '#172554', roof: '#1e3a8a', dark: '#1e293b', isSkVan: true };
      w = 45;
    } else if (roll < 0.21) {
      // Daewoo Matiz — компактный каплевидный хэтчбек
      const mp = matizPalettes[Math.floor(Math.random() * matizPalettes.length)];
      pal = { body: mp.body, roof: mp.roof, dark: mp.dark, bodyType: 'matiz' };
      w = 30;
      h = 15;
    } else {
      const base = palettes[Math.floor(Math.random() * palettes.length)];
      const types = base.isTaxi
        ? ['sedan', 'sedan', 'wagon']
        : ['sedan', 'hatchback', 'wagon', 'suv', 'coupe'];
      const bodyType = types[Math.floor(Math.random() * types.length)];
      pal = { body: base.body, roof: base.roof, dark: base.dark, isTaxi: !!base.isTaxi, bodyType };

      if (bodyType === 'hatchback') w = 36;
      else if (bodyType === 'wagon') w = 44;
      else if (bodyType === 'suv') { w = 45; h = 17; }
      else if (bodyType === 'coupe') w = 41;
      else w = 41 + (Math.random() < 0.5 ? 1 : 0);
    }

    const chosenLane = lane !== null ? lane : (Math.random() < 0.5 ? 0 : 1);
    const isSpecial = pal.isAmbulance || pal.isSkSedan || pal.isSkVan;
    return {
      dir,
      lane: chosenLane,
      x: startX !== null ? startX : (dir === 1 ? -this.padX - w - 24 : W + this.padX + w + 24),
      y: dir === -1 ? UPPER_LANE_YS[chosenLane] : LOWER_LANE_YS[chosenLane],
      w,
      h,
      maxSpeed: (isSpecial ? 62 : (pal.bodyType === 'matiz' ? 48 : 52)) + Math.random() * 18,
      speed: 50,
      pal
    };
  }

  _makeTram(dir) {
    const w = 136;
    return {
      dir,
      x: dir === 1 ? -this.padX - w / 2 - 30 : W + this.padX + w / 2 + 30,
      y: dir === -1 ? TRAM_UPPER_Y : TRAM_LOWER_Y,
      w,
      h: 20,
      maxSpeed: 52,
      speed: 50,
      hasStoppedMid: false,
      doorsOpen: false,
      stopTimer: 0
    };
  }

  /* ===================================================================
     ДВИЖЕНИЕ ДВУХПОЛОСНОГО ПОТОКА, ТРАМВАЯ И ПЕШЕХОДОВ
     =================================================================== */
  _hasPedestrianOnCrosswalkRoad() {
    for (const p of this.people) {
      if ((p.mode === 'crossingDown' || p.mode === 'crossingUp') && p.y >= 291 && p.y <= 359) {
        return true;
      }
    }
    return false;
  }

  // Зебра безопасна для входа, только если на ней нет движущихся машин/автобуса/трамвая
  _isVehicleOnCrosswalkSpan(v) {
    const left = v.x - v.w / 2 - (v.dir === -1 && v.speed > 1.5 ? 12 : 2);
    const right = v.x + v.w / 2 + (v.dir === 1 && v.speed > 1.5 ? 12 : 2);
    return right >= CROSSWALK_X1 - 2 && left <= CROSSWALK_X2 + 2;
  }

  _isVehicleMovingAcrossCrosswalk() {
    for (const c of this.cars) {
      if (this._isVehicleOnCrosswalkSpan(c)) return true;
    }
    if (this.tram && this._isVehicleOnCrosswalkSpan(this.tram)) {
      return true;
    }
    return false;
  }

  _isLaneOccupiedOnCrosswalk(px, curY, nextY) {
    const hitsHoriz = (v) => {
      if ((v.x + v.w / 2) < CROSSWALK_X1 - 10 || (v.x - v.w / 2) > CROSSWALK_X2 + 10) return false;
      const l = v.x - v.w / 2 - (v.dir === -1 && v.speed > 1.5 ? 14 : 5);
      const r = v.x + v.w / 2 + (v.dir === 1 && v.speed > 1.5 ? 14 : 5);
      return px >= l && px <= r;
    };

    const goingDown = nextY > curY;

    // 1. Трамвай (верхний 323 и нижний 338) — держим людей до рельсов сверху и ниже габарита головы снизу
    if (this.tram && hitsHoriz(this.tram)) {
      const tr = this.tram;
      if (goingDown) {
        if (curY <= 315.5 && nextY > 313.2) return true;
      } else {
        const safeBelowTram = tr.y + 11; // 349 для нижнего вагона, 334 для верхнего
        if (curY >= safeBelowTram - 2.5 && nextY < safeBelowTram) return true;
      }
    }

    // 2. Легковые машины и высокие электробусы на верхней и нижней дорогах
    for (const c of this.cars) {
      if (!hitsHoriz(c)) continue;
      if (c.dir === -1) {
        // Верхняя двухполосная дорога (302, 311)
        if (goingDown) {
          if (curY <= 293.5 && nextY > 291.2) return true;
        } else {
          const safeBelowUpper = c.y + 11; // 313 или 322
          if (curY >= safeBelowUpper - 2.5 && nextY < safeBelowUpper) return true;
        }
      } else {
        // Нижняя двухполосная дорога (349, 358)
        if (goingDown) {
          const safeAboveLower = c.y - 8; // 341 или 350
          if (curY <= safeAboveLower + 2.5 && nextY > safeAboveLower) return true;
        } else {
          if (curY >= 357.0 && nextY < 359.0) return true;
        }
      }
    }
    return false;
  }

  _pickStopWaitSpot(side = 'top') {
    const zones = side === 'bot'
      ? [[265, 293], [304, 334], [341, 349]]
      : [[271, 292], [306, 334], [346, 353]];
    const waitModes = side === 'bot'
      ? ['waitTransitBot', 'toTransitStopBot', 'approachStopBot']
      : ['waitTransit', 'toTransitStop'];

    let bestX = 280;
    for (let attempt = 0; attempt < 8; attempt++) {
      const zn = zones[Math.floor(Math.random() * zones.length)];
      const candX = zn[0] + Math.random() * (zn[1] - zn[0]);
      const crowded = this.people.some(
        p => waitModes.includes(p.mode) && Math.abs((p.stopX || p.x) - candX) < 5
      );
      bestX = candX;
      if (!crowded) break;
    }
    const r = Math.random();
    const transitTarget = r < 0.42 ? 'tram' : (r < 0.80 ? 'bus' : 'any');
    return {
      stopX: bestX,
      stopY: side === 'bot' ? (359.2 + Math.random() * 0.6) : (289.8 + Math.random() * 1.1),
      transitTarget
    };
  }

  _hasVehicleBoarders(veh) {
    for (const p of this.people) {
      if ((p.mode === 'boardBus' || p.mode === 'boardTram' || p.mode === 'boardTramBot') && p.boardVehicle === veh) {
        return true;
      }
    }
    return false;
  }

  _hasTramPassengerOnUpperRoad() {
    for (const p of this.people) {
      if ((p.mode === 'tramExitUp' || p.mode === 'boardTram') && p.y >= 289 && p.y <= 324) {
        return true;
      }
    }
    return false;
  }

  _hasTramPassengerOnLowerRoad() {
    for (const p of this.people) {
      if ((p.mode === 'tramExitDown' || p.mode === 'boardTramBot') && p.y >= 335 && p.y <= 362) {
        return true;
      }
    }
    return false;
  }

  _hasTramPassengerOnTracks() {
    for (const p of this.people) {
      if ((p.mode === 'tramExitUp' || p.mode === 'tramExitDown' || p.mode === 'boardTram' || p.mode === 'boardTramBot') && p.y >= 290 && p.y <= 359) {
        return true;
      }
    }
    return false;
  }

  _updateTrafficAndLight(dt) {
    if (this.appMode === 'game' && (this.state === 'collapsing' || this.state === 'gameover')) {
      for (const c of this.cars) c.speed = 0;
      if (this.tram) this.tram.speed = 0;
      return;
    }
    this.pedLightTimer -= dt;
    if (this.pedLightTimer <= 0) {
      this.pedLightGreen = !this.pedLightGreen;
      this.pedLightTimer = this.pedLightGreen ? 6.0 : 9.5;
    }

    const crosswalkBlocks = this.pedLightGreen || this._hasPedestrianOnCrosswalkRoad();
    const tramStoppingUpper = this.tram && this.tram.dir === -1 && (
      this.tram.doorsOpen || (!this.tram.hasStoppedMid && (this.tram.x - TRAM_MID_STOP_X) < 52)
    );
    const tramStoppingLower = this.tram && this.tram.dir === 1 && (
      this.tram.doorsOpen || (!this.tram.hasStoppedMid && (TRAM_MID_STOP_X - this.tram.x) < 52)
    );

    const upperDisembarkBlocks = tramStoppingUpper || this._hasTramPassengerOnUpperRoad();
    const lowerDisembarkBlocks = tramStoppingLower || this._hasTramPassengerOnLowerRoad();

    this.carSpawnUpperTimer -= dt;
    if (this.carSpawnUpperTimer <= 0) {
      const upperCars = this.cars.filter(c => c.dir === -1);
      if (upperCars.length < this.maxCarsPerDir) {
        const freeLanes = [0, 1].filter(ln => {
          const rightmost = upperCars
            .filter(c => c.lane === ln)
            .reduce((mx, c) => Math.max(mx, c.x + c.w / 2), -999);
          return rightmost < W + this.padX - 28;
        });
        if (freeLanes.length > 0) {
          const canSpawnBus = freeLanes.includes(0) && !upperCars.some(c => c.pal.isBus) && Math.random() < 0.32;
          if (canSpawnBus) {
            this.cars.push(this._makeCar(-1, null, 0, true));
          } else {
            const ln = freeLanes[Math.floor(Math.random() * freeLanes.length)];
            this.cars.push(this._makeCar(-1, null, ln));
          }
        }
      }
      this.carSpawnUpperTimer = Math.max(0.45, (1.3 + Math.random() * 1.8) * (10 / Math.max(3, this.maxCarsPerDir)));
    }

    this.carSpawnLowerTimer -= dt;
    if (this.carSpawnLowerTimer <= 0) {
      const lowerCars = this.cars.filter(c => c.dir === 1);
      if (lowerCars.length < this.maxCarsPerDir) {
        const freeLanes = [0, 1].filter(ln => {
          const leftmost = lowerCars
            .filter(c => c.lane === ln)
            .reduce((mn, c) => Math.min(mn, c.x - c.w / 2), 999);
          return leftmost > -this.padX + 28;
        });
        if (freeLanes.length > 0) {
          const canSpawnBus = freeLanes.includes(1) && !lowerCars.some(c => c.pal.isBus) && Math.random() < 0.32;
          if (canSpawnBus) {
            this.cars.push(this._makeCar(1, null, 1, true));
          } else {
            const ln = freeLanes[Math.floor(Math.random() * freeLanes.length)];
            this.cars.push(this._makeCar(1, null, ln));
          }
        }
      }
      this.carSpawnLowerTimer = Math.max(0.45, (1.4 + Math.random() * 1.9) * (10 / Math.max(3, this.maxCarsPerDir)));
    }

    const tramRightGuard = TRAM_MID_STOP_X + 68;
    const tramLeftGuard  = TRAM_MID_STOP_X - 68;

    for (let i = this.cars.length - 1; i >= 0; i--) {
      const car = this.cars[i];
      let mustStop = false;

      if (car.dir === -1) {
        const frontX = car.x - car.w / 2;
        if (crosswalkBlocks && frontX >= CROSSWALK_X2 + 4 && frontX <= CROSSWALK_X2 + 26) {
          mustStop = true;
          if (frontX <= CROSSWALK_X2 + 9) car.speed = 0;
        }
        if (upperDisembarkBlocks) {
          if (frontX >= tramRightGuard - 14 && frontX <= tramRightGuard + 22) {
            mustStop = true;
            if (frontX <= tramRightGuard - 2) car.speed = 0;
          } else if (frontX < tramRightGuard - 14) {
            for (const p of this.people) {
              if ((p.mode === 'tramExitUp' || p.mode === 'boardTram') && p.y >= 289 && p.y <= 325 && p.x <= frontX + 2 && frontX - p.x < 26) {
                mustStop = true;
                if (frontX - p.x < 12) car.speed = 0;
                break;
              }
            }
          }
        }
        for (const other of this.cars) {
          if (other === car || other.dir !== -1 || other.lane !== car.lane || other.x >= car.x) continue;
          const gap = frontX - (other.x + other.w / 2);
          if (gap < 24) {
            mustStop = true;
            if (gap < 12) car.speed = 0;
            break;
          }
        }
      } else {
        const frontX = car.x + car.w / 2;
        if (crosswalkBlocks && frontX <= CROSSWALK_X1 - 4 && frontX >= CROSSWALK_X1 - 26) {
          mustStop = true;
          if (frontX >= CROSSWALK_X1 - 9) car.speed = 0;
        }
        if (lowerDisembarkBlocks) {
          if (frontX >= tramLeftGuard - 22 && frontX <= tramLeftGuard + 14) {
            mustStop = true;
            if (frontX >= tramLeftGuard + 2) car.speed = 0;
          } else if (frontX > tramLeftGuard + 14) {
            for (const p of this.people) {
              if ((p.mode === 'tramExitDown' || p.mode === 'boardTramBot') && p.y >= 335 && p.y <= 362 && p.x >= frontX - 2 && p.x - frontX < 26) {
                mustStop = true;
                if (p.x - frontX < 12) car.speed = 0;
                break;
              }
            }
          }
        }
        for (const other of this.cars) {
          if (other === car || other.dir !== 1 || other.lane !== car.lane || other.x <= car.x) continue;
          const gap = (other.x - other.w / 2) - frontX;
          if (gap < 24) {
            mustStop = true;
            if (gap < 12) car.speed = 0;
            break;
          }
        }
      }

      if (car.pal.isBus) {
        if (!car.hasStoppedMid) {
          const distToStop = (TRAM_MID_STOP_X - car.x) * car.dir;
          if (distToStop <= 2.5 && distToStop >= -8) {
            car.x = TRAM_MID_STOP_X;
            car.speed = 0;
            car.hasStoppedMid = true;
            car.doorsOpen = true;
            car.stopTimer = 3.2;
            this._spawnBusPassengers(car);
          } else if (distToStop > 2.5 && distToStop < 44 && !mustStop) {
            const approachSp = Math.max(14, (distToStop / 44) * car.maxSpeed);
            car.speed = Math.min(car.speed, approachSp);
          }
        }
        if (car.doorsOpen) {
          car.stopTimer -= dt;
          mustStop = true;
          if (car.stopTimer <= 0 && !this._hasVehicleBoarders(car)) car.doorsOpen = false;
        }
      }

      if (mustStop) {
        car.speed = Math.max(0, car.speed - 190 * dt);
      } else {
        car.speed = Math.min(car.maxSpeed, car.speed + 110 * dt);
      }

      car.x += car.dir * car.speed * dt;

      if ((car.dir === -1 && car.x + car.w / 2 < -this.padX - 80) || (car.dir === 1 && car.x - car.w / 2 > W + this.padX + 80)) {
        this.cars.splice(i, 1);
      }
    }

    if (!this.tram) {
      this.tramSpawnTimer -= dt;
      if (this.tramSpawnTimer <= 0) {
        this.tram = this._makeTram(this.nextTramDir);
        this.nextTramDir *= -1;
      }
    } else {
      const tr = this.tram;
      let tramHold = false;

      if (tr.dir === 1) {
        const frontX = tr.x + tr.w / 2;
        if (crosswalkBlocks && frontX <= CROSSWALK_X1 - 4 && frontX >= CROSSWALK_X1 - 28) {
          tramHold = true;
        }
      } else {
        const frontX = tr.x - tr.w / 2;
        if (crosswalkBlocks && frontX >= CROSSWALK_X2 + 4 && frontX <= CROSSWALK_X2 + 28) {
          tramHold = true;
        }
      }

      if (!tr.hasStoppedMid) {
        const distToMid = (TRAM_MID_STOP_X - tr.x) * tr.dir;
        if (distToMid <= 2.5) {
          tr.x = TRAM_MID_STOP_X;
          tr.speed = 0;
          tr.hasStoppedMid = true;
          tr.doorsOpen = true;
          tr.stopTimer = 3.4;
          this._spawnTramPassengers(tr);
        } else if (distToMid < 46 && !tramHold) {
          const approachSp = Math.max(14, (distToMid / 46) * tr.maxSpeed);
          tr.speed = Math.min(tr.speed, approachSp);
        }
      }

      if (tr.doorsOpen) {
        tr.stopTimer -= dt;
        tramHold = true;
        if (tr.stopTimer <= 0 && !this._hasTramPassengerOnTracks() && !this._hasVehicleBoarders(tr)) {
          tr.doorsOpen = false;
        }
      }

      if (tramHold) {
        tr.speed = Math.max(0, tr.speed - 160 * dt);
      } else {
        tr.speed = Math.min(tr.maxSpeed, tr.speed + 82 * dt);
      }

      tr.x += tr.dir * tr.speed * dt;

      if ((tr.dir === 1 && tr.x - tr.w / 2 > W + this.padX + 40) || (tr.dir === -1 && tr.x + tr.w / 2 < -this.padX - 40)) {
        this.tram = null;
        this.tramSpawnTimer = 2.8 + Math.random() * 2.6;
      }
    }
  }

  _spawnTramPassengers(tr) {
    if (this.appMode === 'game' && (this.state === 'collapsing' || this.state === 'gameover')) return;
    const coats = ['#b91c1c', '#1e3a8a', '#166534', '#7c2d12', '#334155', '#6b21a8', '#0f766e', '#9a3412'];
    const doorOffsets = [-44, 0, 44];
    const count = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < count; i++) {
      const doorX = tr.x + doorOffsets[i % doorOffsets.length] + (Math.random() - 0.5) * 6;
      const coat = coats[Math.floor(Math.random() * coats.length)];
      const hat = Math.random() < 0.65 ? '#1f2937' : '#d97706';

      if (tr.dir === 1) {
        this.people.push({
          kind: 'ped',
          mode: 'tramExitDown',
          x: doorX,
          y: TRAM_LOWER_Y + 1,
          dir: 1,
          speed: 22 + Math.random() * 8,
          coat, hat,
          phase: Math.random() * 6
        });
      } else {
        const walkY = SIDEWALK_MIN_Y + 2 + Math.floor(Math.random() * (SIDEWALK_MAX_Y - SIDEWALK_MIN_Y - 3));
        const enterArch = Math.random() < 0.65;
        const exitDir = enterArch ? 0 : (Math.random() < 0.5 ? -1 : 1);
        const targetX = enterArch
          ? ARCH_XS[Math.floor(Math.random() * ARCH_XS.length)]
          : (exitDir < 0 ? -this.padX - 24 : W + this.padX + 24);
        this.people.push({
          kind: 'ped',
          mode: 'tramExitUp',
          x: doorX,
          y: TRAM_UPPER_Y - 10,
          walkY,
          targetX,
          enterArch,
          exitDir,
          dir: targetX >= doorX ? 1 : -1,
          speed: 22 + Math.random() * 8,
          coat, hat,
          phase: Math.random() * 6
        });
      }
    }
  }

  _spawnBusPassengers(bus) {
    if (this.appMode === 'game' && (this.state === 'collapsing' || this.state === 'gameover')) return;
    const coats = ['#b91c1c', '#1e3a8a', '#166534', '#7c2d12', '#334155', '#6b21a8', '#0f766e', '#9a3412'];
    const doorOffsets = bus.dir === 1 ? [-32, -4, 25] : [-25, 4, 32];
    const count = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < count; i++) {
      const doorX = bus.x + doorOffsets[i % doorOffsets.length] + (Math.random() - 0.5) * 4;
      const coat = coats[Math.floor(Math.random() * coats.length)];
      const hat = Math.random() < 0.65 ? '#1f2937' : '#d97706';

      if (bus.dir === 1) {
        this.people.push({
          kind: 'ped',
          mode: 'tramExitDown',
          x: doorX,
          y: bus.y + 1,
          dir: 1,
          speed: 21 + Math.random() * 7,
          coat, hat,
          phase: Math.random() * 6
        });
      } else {
        const walkY = SIDEWALK_MIN_Y + 2 + Math.floor(Math.random() * (SIDEWALK_MAX_Y - SIDEWALK_MIN_Y - 3));
        const enterArch = Math.random() < 0.65;
        const exitDir = enterArch ? 0 : (Math.random() < 0.5 ? -1 : 1);
        const targetX = enterArch
          ? ARCH_XS[Math.floor(Math.random() * ARCH_XS.length)]
          : (exitDir < 0 ? -this.padX - 24 : W + this.padX + 24);
        this.people.push({
          kind: 'ped',
          mode: 'tramExitUp',
          x: doorX,
          y: 291,
          walkY,
          targetX,
          enterArch,
          exitDir,
          dir: targetX >= doorX ? 1 : -1,
          speed: 21 + Math.random() * 7,
          coat, hat,
          phase: Math.random() * 6
        });
      }
    }
  }

  update(dt) {
if (this.appMode === 'game' && this.state === 'paused') return;
    this.time += dt;

this.realClockCheckTimer -= dt;
    if (this.realClockCheckTimer <= 0) {
      this.realClockCheckTimer = 1.0;
      this._updateAutoTimeAndSeason(true);
    }
    this._updatePinkGirl(dt);
    this._updateCartGroup(dt);

    // 1. Облака
    for (const cl of this.clouds) {
      cl.x += cl.speed * dt;
      if (cl.x > W + this.padX + 30) cl.x = -this.padX - cl.w - 20 - Math.random() * 40;
    }

    // 2а. Переключение света и силуэты в окнах боковых крыльев МЭИ
    this.edgeLightTimer -= dt;
    if (this.edgeLightTimer <= 0) {
      const candidates = this.wingWindows.filter(w => !w.pendingOff);
      if (candidates.length > 0) {
        const pick = candidates[Math.floor(Math.random() * candidates.length)];
        const offCount = this.wingWindows.filter(w => !w.lit || w.pendingOff).length;

        if (offCount >= 12 && pick.lit) {
          const anOff = this.wingWindows.find(w => !w.lit);
          if (anOff) {
            anOff.lit = true;
            anOff.pendingOff = false;
            anOff.nextGuestTimer = 15 + Math.random() * 25;
          }
        } else if (pick.lit) {
          pick.pendingOff = true;
          pick.offDelay = 0.25;
          if (pick.guest && pick.guest.state !== 'leaving') {
            pick.guest.state = 'leaving';
          }
        } else {
          pick.lit = true;
          pick.pendingOff = false;
          pick.nextGuestTimer = 15 + Math.random() * 25;
        }
      }
      this.edgeLightTimer = 8 + Math.random() * 12;
    }

    // 2б. Синхронное переключение по 3 окна в ряд в угловых больших аудиториях
    this.auditoriumTimer -= dt;
    if (this.auditoriumTimer <= 0) {
      const offAud = this.auditoriumRows.filter(r => !r.lit);
      const onAud  = this.auditoriumRows.filter(r => r.lit);
      if (offAud.length >= 4 && Math.random() < 0.7) {
        const row = offAud[Math.floor(Math.random() * offAud.length)];
        row.lit = true;
      } else if (onAud.length <= 3) {
        const row = offAud[Math.floor(Math.random() * offAud.length)];
        if (row) row.lit = true;
      } else {
        const row = this.auditoriumRows[Math.floor(Math.random() * this.auditoriumRows.length)];
        row.lit = !row.lit;
      }
      this.auditoriumTimer = 16 + Math.random() * 20;
    }

    // 2в. Переключение окон в дальних белых корпусах в тупиках улиц (без силуэтов)
this.distantWinTimer -= dt;
    if (this.distantWinTimer <= 0) {
      const litWins = this.distantWhiteWindows.filter(w => w.lit);
      const offWins = this.distantWhiteWindows.filter(w => !w.lit);
      if (offWins.length >= Math.floor(this.distantWhiteWindows.length * 0.35)) {
        offWins[Math.floor(Math.random() * offWins.length)].lit = true;
      } else if (litWins.length >= Math.floor(this.distantWhiteWindows.length * 0.82)) {
        litWins[Math.floor(Math.random() * litWins.length)].lit = false;
      } else {
        const w = this.distantWhiteWindows[Math.floor(Math.random() * this.distantWhiteWindows.length)];
        w.lit = !w.lit;
      }
      this.distantWinTimer = 4.5 + Math.random() * 6.5;
    }

    for (const win of this.wingWindows) {
      const isLeft = win.x < W / 2;
      const doorX = isLeft ? (win.x + win.w + 3) : (win.x - 3);
      const standX = win.isPair ? (isLeft ? win.x + 11 : win.x + 3) : (win.x + 7);

      if (win.guest) {
        const g = win.guest;
        if (win.pendingOff && g.state !== 'leaving') {
          g.state = 'leaving';
        }

        if (g.state === 'entering') {
          g.phase += dt * 7;
          const dx = standX - g.x;
          if (Math.abs(dx) <= 0.5) {
            g.x = standX;
            g.state = 'standing';
          } else {
            g.x += Math.sign(dx) * g.speed * dt;
          }
        } else if (g.state === 'standing') {
          g.stayTimer -= dt;
          if (g.stayTimer <= 0) g.state = 'leaving';
        } else if (g.state === 'leaving') {
          g.phase += dt * 7;
          const dx = doorX - g.x;
          if (Math.abs(dx) <= 0.5) {
            win.guest = null;
            win.nextGuestTimer = 30 + Math.random() * 45;
          } else {
            g.x += Math.sign(dx) * (g.speed * 1.15) * dt;
          }
        }
      } else {
        if (win.pendingOff) {
          win.offDelay -= dt;
          if (win.offDelay <= 0) {
            win.lit = false;
            win.pendingOff = false;
          }
        } else if (win.lit) {
          win.nextGuestTimer -= dt;
          const activeGuests = this.wingWindows.filter(w => w.guest !== null).length;
          if (win.nextGuestTimer <= 0 && activeGuests < 3) {
            win.guest = {
              x: doorX,
              state: 'entering',
              speed: 11 + Math.random() * 4,
              stayTimer: 6 + Math.random() * 10,
              phase: Math.random() * 6
            };
          } else if (win.nextGuestTimer <= 0) {
            win.nextGuestTimer = 14 + Math.random() * 20;
          }
        }
      }
    }

    // 3. Силуэты, проходящие сквозь центральный портик
    this.nextSilhouetteTimer -= dt;
    if (this.nextSilhouetteTimer <= 0 && this.silhouettes.length < 3) {
      const dir = Math.random() < 0.5 ? 1 : -1;
      this.silhouettes.push({
        x: dir === 1 ? 231 : 409,
        dir,
        floor: Math.floor(Math.random() * 3),
        speed: 14 + Math.random() * 7,
        phase: Math.random() * 6
      });
      this.nextSilhouetteTimer = 3.5 + Math.random() * 4.5;
    }
    for (let i = this.silhouettes.length - 1; i >= 0; i--) {
      const s = this.silhouettes[i];
      s.x += s.dir * s.speed * dt;
      s.phase += dt * 7;
      if ((s.dir === 1 && s.x > 413) || (s.dir === -1 && s.x < 227)) {
        this.silhouettes.splice(i, 1);
      }
    }

    // 4. Транспорт и светофор
    this._updateTrafficAndLight(dt);

    // 5. Пешеходы, перекуры и вело/самокаты на площади (не спавним при обрушении и проигрыше)
    const isGameOverState = (this.appMode === 'game' && (this.state === 'collapsing' || this.state === 'gameover'));
    if (!isGameOverState) {
      this.nextPedTimer -= dt;
      const pedCount = this.people.filter(p => p.kind === 'ped').length;
      if (this.nextPedTimer <= 0 && pedCount < this.maxPeds) {
        this._spawnPasserby();
        const densityBoost = 26 / Math.max(6, this.maxPeds);
        this.nextPedTimer = (pedCount < this.maxPeds * 0.6 ? 0.38 : 0.85) * densityBoost;
      }

      this.nextSmokeEventTimer -= dt;
      const smokersCount = this.people.filter(p => p.kind === 'smoker').length;
      if (this.nextSmokeEventTimer <= 0 && smokersCount === 0 && this.smokerCount > 0) {
        this._spawnSmokingCrowd();
        this.nextSmokeEventTimer = 22 + Math.random() * 18;
      }

      if (this.season !== 'winter' && this.maxRiders > 0) {
        this.nextRiderTimer = (this.nextRiderTimer ?? 1.2) - dt;
        const riderCount = this.people.filter(p => p.isRider).length;
        if (this.nextRiderTimer <= 0 && riderCount < this.maxRiders) {
          this._spawnSidewalkRider();
          const riderDensity = 4 / Math.max(1, this.maxRiders);
          this.nextRiderTimer = Math.max(0.55, (2.4 + Math.random() * 3.2) * riderDensity);
        }
      }
    }

    for (let i = this.people.length - 1; i >= 0; i--) {
      const p = this.people[i];

      if (p.mode === 'fleeing') {
        p.phase += dt * 18;
        p.x += p.fleeVx * dt;
        p.y += p.fleeVy * dt;
        if (p.y > H + 28 || p.x < -this.padX - 30 || p.x > W + this.padX + 30) {
          this.people.splice(i, 1);
        }
        continue;
      }
      if (p.stunTimer && p.stunTimer > 0) {
        p.stunTimer = Math.max(0, p.stunTimer - dt);
        continue;
      }

      if (p.kind === 'rider') {
        p.phase += dt * (p.rideType === 'bike' ? 14 : 6);
        p.x += p.dir * p.speed * dt;
        const cullL = Math.min(-45, -this.padX - 45);
        const cullR = Math.max(W + 45, W + this.padX + 45);
        if ((p.dir > 0 && p.x > cullR) || (p.dir < 0 && p.x < cullL)) {
          this.people.splice(i, 1);
        }
        continue;
      }

      if (p.kind === 'ped') {
        p.crossPaused = false;
        const isBoardHold = (p.mode === 'boardBus' || p.mode === 'boardTram' || p.mode === 'boardTramBot') && p.boardDelay > 0;
        const isWaiting = p.mode === 'waitCrossTop' || p.mode === 'waitCrossBot' || p.mode === 'waitTransit' || p.mode === 'waitTransitBot' || isBoardHold;
        if (!isWaiting) p.phase += dt * 8.5;

        if (p.mode === 'exitArch') {
          p.y += 22 * dt;
          if (p.y >= p.walkY) {
            p.y = p.walkY;
            p.mode = p.goTransitStop ? 'toTransitStop' : (p.goCrosswalk ? 'toCrossTop' : 'walk');
          }
        } else if (p.mode === 'toTransitStop') {
          if (p.x < 185) {
            p.dir = 1;
            p.x += p.speed * dt;
            p.y = NARROW_FRONT_WALK_Y;
          } else if (p.x > 455) {
            p.dir = -1;
            p.x -= p.speed * dt;
            p.y = NARROW_FRONT_WALK_Y;
          } else {
            const dx = p.stopX - p.x;
            const dy = p.stopY - p.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 2.0) {
              p.x = p.stopX;
              p.y = p.stopY;
              p.mode = 'waitTransit';
              p.waitTime = 0;
              p.dir = Math.random() < 0.8 ? 1 : -1;
            } else {
              p.dir = dx >= 0 ? 1 : -1;
              p.x += (dx / dist) * p.speed * dt;
              p.y += (dy / dist) * p.speed * dt;
            }
          }
        } else if (p.mode === 'waitTransit') {
          p.waitTime = (p.waitTime || 0) + dt;
          if (p.waitTime > 8) p.transitTarget = 'any';

          if (!isGameOverState && (p.transitTarget === 'bus' || p.transitTarget === 'any')) {
            const bus = this.cars.find(c => c.pal.isBus && c.dir === -1 && c.doorsOpen && c.stopTimer > 0.15);
            if (bus) {
              const doors = [bus.x - 25, bus.x + 4, bus.x + 32];
              let bestDoor = doors[0];
              for (const dx of doors) {
                if (Math.abs(dx - p.x) < Math.abs(bestDoor - p.x)) bestDoor = dx;
              }
              p.boardVehicle = bus;
              p.boardX = bestDoor + (Math.random() - 0.5) * 3;
              p.boardY = bus.y - 5;
              p.boardDelay = 0.1 + Math.random() * 0.35;
              p.mode = 'boardBus';
            }
          }

          if (!isGameOverState && p.mode === 'waitTransit' && (p.transitTarget === 'tram' || p.transitTarget === 'any')) {
            const tr = this.tram;
            if (tr && tr.dir === -1 && tr.doorsOpen && tr.stopTimer > 0.15) {
              const doors = [tr.x - 44, tr.x, tr.x + 44];
              let bestDoor = doors[0];
              for (const dx of doors) {
                if (Math.abs(dx - p.x) < Math.abs(bestDoor - p.x)) bestDoor = dx;
              }
              p.boardVehicle = tr;
              p.boardX = bestDoor + (Math.random() - 0.5) * 4;
              p.boardY = TRAM_UPPER_Y - 8;
              p.boardDelay = 0.1 + Math.random() * 0.35;
              p.mode = 'boardTram';
            }
          }
        } else if (p.mode === 'approachStopBot') {
          if (p.y > p.stopY) {
            p.y = Math.max(p.stopY, p.y - p.speed * dt);
          } else {
            p.y = p.stopY;
            p.mode = 'waitTransitBot';
            p.waitTime = 0;
            p.dir = Math.random() < 0.8 ? -1 : 1;
          }
        } else if (p.mode === 'toTransitStopBot') {
          const dx = p.stopX - p.x;
          if (Math.abs(dx) < 2.0) {
            p.x = p.stopX;
            p.y = p.stopY;
            p.mode = 'waitTransitBot';
            p.waitTime = 0;
            p.dir = Math.random() < 0.8 ? -1 : 1;
          } else {
            p.dir = dx >= 0 ? 1 : -1;
            p.x += p.dir * p.speed * dt;
            p.y = p.stopY;
          }
        } else if (p.mode === 'waitTransitBot') {
          p.waitTime = (p.waitTime || 0) + dt;
          if (p.waitTime > 8) p.transitTarget = 'any';

          if (!isGameOverState && (p.transitTarget === 'bus' || p.transitTarget === 'any')) {
            const bus = this.cars.find(c => c.pal.isBus && c.dir === 1 && c.doorsOpen && c.stopTimer > 0.15);
            if (bus) {
              const doors = [bus.x - 32, bus.x - 4, bus.x + 25];
              let bestDoor = doors[0];
              for (const dx of doors) {
                if (Math.abs(dx - p.x) < Math.abs(bestDoor - p.x)) bestDoor = dx;
              }
              p.boardVehicle = bus;
              p.boardX = bestDoor + (Math.random() - 0.5) * 3;
              p.boardY = bus.y - 3;
              p.boardDelay = 0.1 + Math.random() * 0.3;
              p.mode = 'boardBus';
            }
          }

          if (!isGameOverState && p.mode === 'waitTransitBot' && (p.transitTarget === 'tram' || p.transitTarget === 'any')) {
            const tr = this.tram;
            if (tr && tr.dir === 1 && tr.doorsOpen && tr.stopTimer > 0.15) {
              const doors = [tr.x - 44, tr.x, tr.x + 44];
              let bestDoor = doors[0];
              for (const dx of doors) {
                if (Math.abs(dx - p.x) < Math.abs(bestDoor - p.x)) bestDoor = dx;
              }
              p.boardVehicle = tr;
              p.boardX = bestDoor + (Math.random() - 0.5) * 4;
              p.boardY = TRAM_LOWER_Y - 2;
              p.boardDelay = 0.1 + Math.random() * 0.35;
              p.mode = 'boardTramBot';
            }
          }
        } else if (p.mode === 'boardBus') {
          if (!p.boardVehicle || !this.cars.includes(p.boardVehicle)) {
            p.mode = p.y > 330 ? 'toTransitStopBot' : 'toTransitStop';
          } else if (p.boardDelay > 0) {
            p.boardDelay -= dt;
          } else {
            const dx = p.boardX - p.x;
            const dy = p.boardY - p.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 2.2) {
              this.people.splice(i, 1);
              continue;
            }
            if (Math.abs(dx) > 0.5) p.dir = dx >= 0 ? 1 : -1;
            const sp = p.speed + 5;
            p.x += (dx / dist) * sp * dt;
            p.y += (dy / dist) * sp * dt;
          }
        } else if (p.mode === 'boardTram') {
          if (!p.boardVehicle || this.tram !== p.boardVehicle) {
            p.walkY = SIDEWALK_MAX_Y - 2;
            p.enterArch = true;
            p.targetX = ARCH_XS[2];
            p.mode = 'tramExitUp';
          } else if (p.boardDelay > 0) {
            p.boardDelay -= dt;
          } else {
            const dx = p.boardX - p.x;
            const dy = p.boardY - p.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 2.2) {
              this.people.splice(i, 1);
              continue;
            }
            if (Math.abs(dx) > 0.5) p.dir = dx >= 0 ? 1 : -1;
            const sp = p.speed + 6;
            p.x += (dx / dist) * sp * dt;
            p.y += (dy / dist) * sp * dt;
          }
        } else if (p.mode === 'boardTramBot') {
          if (!p.boardVehicle || this.tram !== p.boardVehicle) {
            p.mode = 'tramExitDown';
          } else if (p.boardDelay > 0) {
            p.boardDelay -= dt;
          } else {
            const dx = p.boardX - p.x;
            const dy = p.boardY - p.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 2.2) {
              this.people.splice(i, 1);
              continue;
            }
            if (Math.abs(dx) > 0.5) p.dir = dx >= 0 ? 1 : -1;
            const sp = p.speed + 6;
            p.x += (dx / dist) * sp * dt;
            p.y += (dy / dist) * sp * dt;
          }
        } else if (p.mode === 'walk') {
          if (!p.enterArch && p.exitDir) {
            p.targetX = p.exitDir < 0 ? (-this.padX - 24) : (W + this.padX + 24);
          }
          const dx = p.targetX - p.x;
          if (Math.abs(dx) < 2) {
            if (p.enterArch) p.mode = 'enterArch';
            else {
              this.people.splice(i, 1);
              continue;
            }
          } else {
            p.dir = Math.sign(dx);
            const sideY = 290.5 + ((p.speed * 7) % 0.35);
            const approachingLeftLawn  = (p.dir < 0 && p.targetX < 184 && p.x <= 190);
            const approachingRightLawn = (p.dir > 0 && p.targetX > 456 && p.x >= 450);
            const onSideStrip          = (p.x < 185 || p.x > 455);

            if ((approachingLeftLawn || approachingRightLawn) && p.y < sideY - 0.25) {
              p.y = Math.min(sideY, p.y + p.speed * dt);
              if ((approachingLeftLawn && p.x > 185) || (approachingRightLawn && p.x < 455)) {
                p.x += p.dir * p.speed * 0.35 * dt;
              }
            } else {
              p.x += p.dir * p.speed * dt;
              if (onSideStrip || approachingLeftLawn || approachingRightLawn) {
                p.y = sideY;
              } else if (Math.abs(p.y - p.walkY) > 0.4) {
                const dy = p.walkY - p.y;
                p.y += Math.sign(dy) * Math.min(Math.abs(dy), p.speed * 0.65 * dt);
              }
            }
          }
        } else if (p.mode === 'toCrossTop') {
          if (p.x < 185) {
            p.dir = 1;
            p.x += p.speed * dt;
            p.y = NARROW_FRONT_WALK_Y;
          } else if (p.x > 455) {
            p.dir = -1;
            p.x -= p.speed * dt;
            p.y = NARROW_FRONT_WALK_Y;
          } else {
            const dx = p.targetX - p.x;
            const dy = 290 - p.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 2.2) {
              p.x = p.targetX;
              p.y = 290;
              p.mode = (this.pedLightGreen && !this._isVehicleMovingAcrossCrosswalk()) ? 'crossingDown' : 'waitCrossTop';
            } else {
              p.dir = dx >= 0 ? 1 : -1;
              p.x += (dx / dist) * p.speed * dt;
              p.y += (dy / dist) * p.speed * dt;
            }
          }
        } else if (p.mode === 'waitCrossTop') {
          if (this.pedLightGreen && !this._isVehicleMovingAcrossCrosswalk()) {
            p.mode = 'crossingDown';
          }
        } else if (p.mode === 'crossingDown') {
          const nextY = p.y + (p.speed + 5) * dt;
          if (this._isLaneOccupiedOnCrosswalk(p.x, p.y, nextY)) {
            p.crossPaused = true;
          } else {
            p.y = nextY;
            if (p.goBotStop && p.y >= p.stopY) {
              p.y = p.stopY;
              p.mode = 'toTransitStopBot';
            } else if (p.y > H + 20) {
              this.people.splice(i, 1);
              continue;
            }
          }
        } else if (p.mode === 'waitCrossBot') {
          if (p.y > 359) {
            p.y = Math.max(359, p.y - p.speed * dt);
          } else if (this.pedLightGreen && !this._isVehicleMovingAcrossCrosswalk()) {
            p.mode = 'crossingUp';
          }
        } else if (p.mode === 'crossingUp') {
          if (!p.enterArch && p.exitDir) {
            p.targetX = p.exitDir < 0 ? (-this.padX - 24) : (W + this.padX + 24);
          }
          const destY = (!p.enterArch && p.targetX > 456) ? NARROW_FRONT_WALK_Y : p.walkY;
          const nextY = p.y - (p.speed + 5) * dt;
          if (this._isLaneOccupiedOnCrosswalk(p.x, p.y, nextY)) {
            p.crossPaused = true;
          } else {
            p.y = nextY;
            if (p.y <= destY) {
              p.y = destY;
              p.mode = p.goTransitStop ? 'toTransitStop' : 'walk';
            }
          }
        } else if (p.mode === 'tramExitDown') {
          p.y += (p.speed + 4) * dt;
          if (p.y > H + 20) {
            this.people.splice(i, 1);
            continue;
          }
        } else if (p.mode === 'tramExitUp') {
          const destY = (p.x < 185 || p.x > 455) ? NARROW_FRONT_WALK_Y : p.walkY;
          p.y -= (p.speed + 4) * dt;
          if (p.y <= destY) {
            p.y = destY;
            p.mode = 'walk';
          }
        } else if (p.mode === 'enterArch') {
          p.y -= 21 * dt;
          if (p.y <= ARCH_EXIT_Y - 9) {
            this.people.splice(i, 1);
            continue;
          }
        }

        const cullL = Math.min(-40, -this.padX - 40);
        const cullR = Math.max(W + 40, W + this.padX + 40);
        if (p.x < cullL || p.x > cullR || p.y > H + 28) {
          this.people.splice(i, 1);
        }
      } else if (p.kind === 'smoker') {
        p.phase += dt * (p.mode === 'smoking' ? 2.6 : 13.5);
        if (p.mode === 'exitArchSmoke') {
          p.y += 30 * dt;
          if (p.y >= 267) {
            p.y = 267;
            p.mode = 'runningOut';
          }
        } else if (p.mode === 'runningOut') {
          const dx = p.spotX - p.x;
          const dy = p.spotY - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 2.2) {
            p.x = p.spotX;
            p.y = p.spotY;
            p.mode = 'smoking';
            p.dir = p.faceDir !== undefined ? p.faceDir : (p.groupCenterX >= p.x ? 1 : -1);
          } else {
            const sp = 50 + p.speedOffset;
            p.x += (dx / dist) * sp * dt;
            p.y += (dy / dist) * sp * dt;
            p.dir = dx >= 0 ? 1 : -1;
          }
        } else if (p.mode === 'smoking') {
          p.smokeTime -= dt;
          p.puffTimer -= dt;
          if (p.puffTimer <= 0) {
            p.puffTimer = 0.75 + Math.random() * 1.15;
            p.puffGlow = 0.28;
            this.puffs.push(new DustPuff(
              p.x + p.dir * 3, p.y + (p.cigOffsetY || -8),
              3.2 + Math.random() * 3.5, -9 - Math.random() * 5,
              2, 1.0 + Math.random() * 0.45, '#b8c2cc'
            ));
          }
          if (p.puffGlow > 0) p.puffGlow = Math.max(0, p.puffGlow - dt);
          if (p.smokeTime <= 0) p.mode = 'returning';
        } else if (p.mode === 'returning') {
          const dx = p.archX - p.x;
          const dy = 267 - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 2.5) {
            p.x = p.archX;
            p.y = 267;
            p.mode = 'enterArchSmoke';
          } else {
            const sp = 52 + p.speedOffset;
            p.x += (dx / dist) * sp * dt;
            p.y += (dy / dist) * sp * dt;
            p.dir = dx >= 0 ? 1 : -1;
          }
        } else if (p.mode === 'enterArchSmoke') {
          p.y -= 30 * dt;
          if (p.y <= 258) {
            this.people.splice(i, 1);
          }
        }
      }
    }

    for (let i = this.puffs.length - 1; i >= 0; i--) {
      const pf = this.puffs[i];
      pf.update(dt);
      if (pf.life <= 0 || pf.x < -200 || pf.x > W + 200 || pf.y < -24 || pf.y > H + 24) {
        this.puffs.splice(i, 1);
      }
    }
    this._updateGameLogic(dt);
  }

  _spawnPasserby() {
    const coats = ['#b91c1c', '#1e3a8a', '#166534', '#7c2d12', '#334155', '#6b21a8', '#0f766e', '#9a3412'];
    const walkY = SIDEWALK_MIN_Y + Math.floor(Math.random() * (SIDEWALK_MAX_Y - SIDEWALK_MIN_Y));
    const coat = coats[Math.floor(Math.random() * coats.length)];
    const hat = Math.random() < 0.65 ? '#1f2937' : '#d97706';

    const topWaiters = this.people.filter(p => p.mode === 'toTransitStop' || p.mode === 'waitTransit').length;
    const botWaiters = this.people.filter(p => p.mode === 'toTransitStopBot' || p.mode === 'waitTransitBot' || p.mode === 'approachStopBot').length;
    const desiredPerSide = Math.min(5, Math.ceil(this.maxPeds * 0.16));
    const wantTopStop = topWaiters < desiredPerSide && Math.random() < 0.45;
    const wantBotStop = botWaiters < desiredPerSide && Math.random() < 0.55;
    const roll = Math.random();

    // 1. Подход снизу прямо к нижней остановке (ждут трамвай и электробус направо)
    if (roll < 0.16 && wantBotStop) {
      const spot = this._pickStopWaitSpot('bot');
      this.people.push({
        kind: 'ped',
        mode: 'approachStopBot',
        stopX: spot.stopX,
        stopY: spot.stopY,
        transitTarget: spot.transitTarget,
        x: spot.stopX,
        y: H + 8,
        walkY,
        targetX: spot.stopX,
        enterArch: false,
        exitDir: 0,
        dir: Math.random() < 0.8 ? -1 : 1,
        speed: 19 + Math.random() * 9,
        coat, hat,
        phase: Math.random() * 6
      });
    } else if (roll < 0.34) {
      const crossX = CROSSWALK_X1 + 3 + Math.random() * (CROSSWALK_X2 - CROSSWALK_X1 - 6);
      const goTransitStop = wantTopStop && Math.random() < 0.5;
      const spot = goTransitStop ? this._pickStopWaitSpot('top') : null;
      const enterArch = !goTransitStop && Math.random() < 0.6;
      const exitDir = (!goTransitStop && !enterArch) ? (Math.random() < 0.65 ? -1 : 1) : 0;
      const targetX = goTransitStop
        ? spot.stopX
        : (enterArch ? ARCH_XS[Math.floor(Math.random() * ARCH_XS.length)] : (exitDir < 0 ? -this.padX - 24 : W + this.padX + 24));
      this.people.push({
        kind: 'ped',
        mode: 'waitCrossBot',
        goTransitStop,
        stopX: spot ? spot.stopX : 0,
        stopY: spot ? spot.stopY : 0,
        transitTarget: spot ? spot.transitTarget : 'any',
        x: crossX,
        y: H + 8,
        walkY,
        targetX,
        enterArch,
        exitDir,
        dir: targetX >= crossX ? 1 : -1,
        speed: 19 + Math.random() * 11,
        coat, hat,
        phase: Math.random() * 6
      });
    } else if (roll < 0.70) {
      const ax = ARCH_XS[Math.floor(Math.random() * ARCH_XS.length)];
      const goTransitStop = wantTopStop;
      const topSpot = goTransitStop ? this._pickStopWaitSpot('top') : null;
      const goCrosswalk = !goTransitStop && Math.random() < 0.38;
      const goBotStop = goCrosswalk && wantBotStop && Math.random() < 0.55;
      const botSpot = goBotStop ? this._pickStopWaitSpot('bot') : null;
      const goArch = !goTransitStop && !goCrosswalk && Math.random() < 0.26;
      const exitDir = (!goTransitStop && !goCrosswalk && !goArch) ? (Math.random() < 0.5 ? -1 : 1) : 0;
      const targetX = goTransitStop
        ? topSpot.stopX
        : (goCrosswalk
          ? (CROSSWALK_X1 + 3 + Math.random() * (CROSSWALK_X2 - CROSSWALK_X1 - 6))
          : (goArch ? ARCH_XS.filter(v => v !== ax)[Math.floor(Math.random() * 4)] : (exitDir < 0 ? -this.padX - 24 : W + this.padX + 24)));
      this.people.push({
        kind: 'ped',
        mode: 'exitArch',
        goTransitStop,
        goBotStop,
        stopX: topSpot ? topSpot.stopX : (botSpot ? botSpot.stopX : 0),
        stopY: topSpot ? topSpot.stopY : (botSpot ? botSpot.stopY : 0),
        transitTarget: topSpot ? topSpot.transitTarget : (botSpot ? botSpot.transitTarget : 'any'),
        goCrosswalk,
        x: ax + (Math.random() - 0.5) * 6,
        y: 259,
        walkY,
        targetX,
        enterArch: goArch,
        exitDir,
        dir: targetX >= ax ? 1 : -1,
        speed: 18 + Math.random() * 12,
        coat, hat,
        phase: Math.random() * 6
      });
    } else {
      const fromLeft = Math.random() < 0.52;
      const goTransitStop = wantTopStop;
      const topSpot = goTransitStop ? this._pickStopWaitSpot('top') : null;
      const goCrosswalk = !goTransitStop && Math.random() < 0.32;
      const goBotStop = goCrosswalk && wantBotStop && Math.random() < 0.5;
      const botSpot = goBotStop ? this._pickStopWaitSpot('bot') : null;
      const enterArch = !goTransitStop && !goCrosswalk && Math.random() < 0.45;
      const exitDir = (!goTransitStop && !goCrosswalk && !enterArch) ? (fromLeft ? 1 : -1) : 0;
      const targetX = goTransitStop
        ? topSpot.stopX
        : (goCrosswalk
          ? (CROSSWALK_X1 + 3 + Math.random() * (CROSSWALK_X2 - CROSSWALK_X1 - 6))
          : (enterArch ? ARCH_XS[Math.floor(Math.random() * ARCH_XS.length)] : (exitDir < 0 ? -this.padX - 24 : W + this.padX + 24)));
      this.people.push({
        kind: 'ped',
        mode: goTransitStop ? 'toTransitStop' : (goCrosswalk ? 'toCrossTop' : 'walk'),
        goTransitStop,
        goBotStop,
        stopX: topSpot ? topSpot.stopX : (botSpot ? botSpot.stopX : 0),
        stopY: topSpot ? topSpot.stopY : (botSpot ? botSpot.stopY : 0),
        transitTarget: topSpot ? topSpot.transitTarget : (botSpot ? botSpot.transitTarget : 'any'),
        x: fromLeft ? -this.padX - 18 : W + this.padX + 18,
        y: NARROW_FRONT_WALK_Y,
        walkY,
        targetX,
        enterArch,
        exitDir,
        dir: fromLeft ? 1 : -1,
        speed: 18 + Math.random() * 13,
        coat, hat,
        phase: Math.random() * 6
      });
    }
  }

  _spawnSmokingCrowd(customCount = null) {
    const count = customCount !== null ? customCount : this.smokerCount;
    if (count <= 0) return;
    const coats = ['#334155', '#1e3a8a', '#7f1d1d', '#3f6212', '#4c1d95', '#78350f', '#0f766e', '#9a3412'];

    const largePools = [
      { cx: 236, cy: 279, rx: 9, ry: 3.5 },
      { cx: 278, cy: 280, rx: 9, ry: 3.5 },
      { cx: 320, cy: 279, rx: 10, ry: 3.5 },
      { cx: 362, cy: 280, rx: 9, ry: 3.5 },
      { cx: 416, cy: 279, rx: 9, ry: 3.5 }
    ];
    const smallPools = [
      { cx: 192, cy: 283, rx: 4, ry: 2.5 }, // у левых лавочек
      { cx: 448, cy: 283, rx: 4, ry: 2.5 }, // у правых лавочек
      { cx: 194, cy: 276, rx: 3.5, ry: 2 }, // верхняя левая лавочка
      { cx: 446, cy: 276, rx: 3.5, ry: 2 }, // верхняя правая лавочка
      { cx: 256, cy: 276, rx: 4.5, ry: 2 },
      { cx: 388, cy: 277, rx: 4.5, ry: 2 }
    ];
    const soloPools = [
      { x: 187, y: 287, dir: 1 },
      { x: 453, y: 287, dir: -1 },
      { x: 214, y: 273, dir: 1 },
      { x: 432, y: 273, dir: -1 },
      { x: 308, y: 273, dir: -1 },
      { x: 348, y: 273, dir: 1 }
    ];

    const shuffle = (arr) => {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
      }
      return a;
    };

    const freeLarge = shuffle(largePools);
    const freeSmall = shuffle(smallPools);
    const freeSolo  = shuffle(soloPools);

    const placements = [];
    let rem = count;

    // 1. Отдельно стоящие курильщики (1–5 одиночек)
    const soloTarget = rem === 1 ? 1 : Math.min(freeSolo.length, Math.max(1, Math.round(rem * 0.18)));
    for (let s = 0; s < soloTarget && rem > 0 && freeSolo.length > 0; s++) {
      const sp = freeSolo.pop();
      placements.push({ spotX: sp.x, spotY: sp.y, centerX: sp.x + sp.dir * 4, faceDir: sp.dir });
      rem--;
    }

    // 2. Смесь больших компаний (5–9 чел.) и малых групп (2–3 чел., в т.ч. у лавочек)
    while (rem > 0) {
      const makeLarge = rem >= 5 && freeLarge.length > 0 && (freeSmall.length === 0 || Math.random() < 0.52);
      const gSize = makeLarge
        ? Math.min(rem, 5 + Math.floor(Math.random() * 5))
        : Math.min(rem, 2 + Math.floor(Math.random() * 2));

      const hub = (makeLarge ? freeLarge.pop() : (freeSmall.pop() || freeLarge.pop())) ||
        { cx: 245 + Math.random() * 150, cy: 279, rx: 6, ry: 3 };

      for (let k = 0; k < gSize; k++) {
        const ang = (k / Math.max(1, gSize)) * Math.PI * 2 + Math.random() * 0.45;
        const rScale = gSize <= 3 ? (0.55 + Math.random() * 0.35) : (0.65 + Math.random() * 0.45);
        let sx = hub.cx + Math.cos(ang) * hub.rx * rScale;
        let sy = hub.cy + Math.sin(ang) * hub.ry * rScale;
        sx = Math.max(185, Math.min(455, sx));
        sy = Math.max(SIDEWALK_MIN_Y + 2, Math.min(286, sy));

        for (const tx of WINTER_TREE_XS) {
          if (Math.abs(sx - tx) < 9 && sy > 281) sy = 280;
        }
        if (Math.abs(sx - 199) < 6 && Math.abs(sy - 272) < 4) sy = 277;

        placements.push({
          spotX: sx,
          spotY: sy,
          centerX: hub.cx,
          faceDir: hub.cx >= sx ? 1 : -1
        });
      }
      rem -= gSize;
    }

    for (let i = 0; i < placements.length; i++) {
      const pl = placements[i];
      let bestArch = ARCH_XS[0];
      for (const ax of ARCH_XS) {
        if (Math.abs(ax - pl.spotX) < Math.abs(bestArch - pl.spotX)) bestArch = ax;
      }
      this.people.push({
        kind: 'smoker',
        mode: 'exitArchSmoke',
        x: bestArch + (Math.random() - 0.5) * 3,
        y: 259,
        archX: bestArch,
        spotX: pl.spotX,
        spotY: pl.spotY,
        groupCenterX: pl.centerX,
        faceDir: pl.faceDir,
        smokeTime: 9.0 + Math.random() * 3.0,
        puffTimer: 0.25 + Math.random() * 0.9,
        puffGlow: 0,
        coat: coats[i % coats.length],
        hat: Math.random() < 0.7 ? '#1f2937' : '#b45309',
        dir: pl.faceDir,
        speedOffset: (Math.random() - 0.5) * 12,
        phase: Math.random() * 6
      });
    }
  }
}
