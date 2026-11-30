'use strict';

/* Игровой движок «Спаси здание: МЭИ», мраморный пульт и HUD */
extendClass(MpeiDesktopWallpaper, class {
/* ===================================================================
     ИГРОВОЙ ДВИЖОК «СПАСИ ЗДАНИЕ: МЭИ» + РЕЖИМ ЖИВЫХ ОБОЕВ
     =================================================================== */
  _initGameEngine() {
    this.audio = new MegaDriveFMAudio();
    this.wpMusicActive = false;

    this.startOverlay = document.getElementById('startOverlay');
    this.pauseOverlay = document.getElementById('pauseOverlay');
    this.gameOverOverlay = document.getElementById('gameOverOverlay');

    this.startBtn = document.getElementById('startBtn');
    this.startStamp = document.getElementById('startStamp');
    this.appealBtn = document.getElementById('appealBtn');
    this.appealStamp = document.getElementById('appealStamp');

    this.summonsReason = document.getElementById('summonsReason');
    this.summonsScore = document.getElementById('summonsScore');
    this.summonsTime = document.getElementById('summonsTime');
    this.summonsBest = document.getElementById('summonsBest');
    this.newRecordTag = document.getElementById('newRecordTag');

    this.startDiffName = document.getElementById('startDiffName');
    this.diffChips = Array.from(document.querySelectorAll('.diff-chip'));
    this.customDiffPanel = document.getElementById('customDiffPanel');

    this.rockfallToggleBtn = document.getElementById('rockfallToggleBtn');
    this.rockfallDescLabel = document.getElementById('rockfallDescLabel');
    this.rockfallStateLabel = document.getElementById('rockfallStateLabel');

    this.custColBtns = Array.from(document.querySelectorAll('[data-custcols]'));
    this.custStepRange = document.getElementById('custStepRange');
    this.custStepInput = document.getElementById('custStepInput');
    this.custAllowRange = document.getElementById('custAllowRange');
    this.custAllowInput = document.getElementById('custAllowInput');
    this.custBonusRange = document.getElementById('custBonusRange');
    this.custBonusInput = document.getElementById('custBonusInput');
    this.helmetStunBtn = document.getElementById('helmetStunBtn');
    this.helmetStunState = document.getElementById('helmetStunState');

    this.settingsSfxToggle = document.getElementById('settingsSfxToggle');
    this.settingsSfxState = document.getElementById('settingsSfxState');
    this.unifiedMusicLabel = document.getElementById('unifiedMusicLabel');
    this.musicOffChip = document.getElementById('musicOffChip');
    this.unifiedMusicBtns = Array.from(document.querySelectorAll('[data-umusic]'));

    this.switchToGameBtn = document.getElementById('switchToGameBtn');
    this.closeSettingsBtn = document.getElementById('closeSettingsBtn');

    this.appMode = 'game'; // 'game' | 'wallpaper'
    this.state = 'title';  // 'title' | 'playing' | 'paused' | 'collapsing' | 'gameover'
    this.stampingLock = false;

    this.difficultyIdx = 1; // 0: Стажёр, 1: Инженер, 2: Гл. инженер, 3: Своя
    this.activeColsMode = 6;
    this.diffStepSec = 6.0;
    this.rockfallEnabled = false;
    this.maxIncidents = 3;
    this.bonusFreq = 5;
    this.helmetStunEnabled = false;

    this.customCfg = {
      cols: 6,
      stepSec: 6.0,
      allow: 3,
      bonusFreq: 5,
      helmetStun: false
    };

    this.bestScores = { 0: 0, 1: 0, 2: 0, 3: 0 };
    this._loadGamePrefs();

    this.score = 0;
    this.runTime = 0;
    this.incidents = 0;
    this.difficultyLevel = 0;
    this.diffTimer = 0;
    this.nextCrackTimer = 1.1;
    this.slowTimer = 0;

    this.activeBonus = null;
    this.bonusSpawnTimer = 30.0;

    this.rocks = [];
    this.nextRockTimer = 4.5;

    this.shakeTime = 0;
    this.shakeAmp = 0;
    this.collapseReason = 'roof';
    this.stuccoFailX = 320;
    this.collapse = {
      elapsed: 0, fatalCol: 0, roofY: 0, roofVy: 0, roofAngle: 0, roofVAngle: 0, hitGround: false
    };

    this.columns = this._createGameColumns();
    this.builder = {
      x: COLUMN_XS[2],
      targetCol: 2,
      pendingActionCol: null,
      facing: 1,
      swingTimer: 0,
      walkPhase: 0,
      stepSoundTimer: 0,
      jumpY: 0,
      jumpVy: 0,
      ducking: false,
      stunTimer: 0
    };

    this.pointerGesture = {
      active: false, pointerId: null, startX: 0, startY: 0, swiped: false
    };

    this.particles = [];
    this.labels = [];

    this._bindGameControls();
    this._syncGameUI();

    if (this.appMode === 'wallpaper') {
      this._enterWallpaperMode(false);
    } else {
      this._enterGameTitleMode(false);
    }
  }

  _loadGamePrefs() {
    try {
      const raw = localStorage.getItem(GAME_PREFS_KEY);
      if (!raw) {
        this._applyPresetValues(this.difficultyIdx);
        return;
      }
      const p = JSON.parse(raw);
      if (p.appMode === 'wallpaper' || p.appMode === 'game') this.appMode = p.appMode;
      if (Number.isInteger(p.difficultyIdx) && p.difficultyIdx >= 0 && p.difficultyIdx < 4) {
        this.difficultyIdx = p.difficultyIdx;
      }
      if (Number.isInteger(p.trackIndex) && p.trackIndex >= 0 && p.trackIndex < TRACK_TITLES.length) {
        this.audio.trackIndex = p.trackIndex;
      }
      if (typeof p.musicEnabled === 'boolean') this.audio.musicEnabled = p.musicEnabled;
      if (typeof p.sfxEnabled === 'boolean') this.audio.sfxEnabled = p.sfxEnabled;

      if (p.bestScores && typeof p.bestScores === 'object') {
        for (const k of [0, 1, 2, 3]) {
          if (Number.isFinite(p.bestScores[k]) && p.bestScores[k] > 0) {
            this.bestScores[k] = Math.round(p.bestScores[k]);
          }
        }
      }
      if (p.customCfg && typeof p.customCfg === 'object') {
        if (p.customCfg.cols === 4 || p.customCfg.cols === 6) this.customCfg.cols = p.customCfg.cols;
        if (Number.isFinite(p.customCfg.stepSec)) this.customCfg.stepSec = Math.max(3, Math.min(15, p.customCfg.stepSec));
        if (Number.isFinite(p.customCfg.allow)) this.customCfg.allow = Math.max(0, Math.min(10, Math.round(p.customCfg.allow)));
        if (Number.isFinite(p.customCfg.bonusFreq)) this.customCfg.bonusFreq = Math.max(0, Math.min(10, Math.round(p.customCfg.bonusFreq)));
        if (typeof p.customCfg.helmetStun === 'boolean') this.customCfg.helmetStun = p.customCfg.helmetStun;
      }
      this._applyPresetValues(this.difficultyIdx);
      if (typeof p.rockfallEnabled === 'boolean') {
        this.rockfallEnabled = p.rockfallEnabled;
      }
      if (!this.rockfallEnabled) {
        this.customCfg.helmetStun = false;
        this.helmetStunEnabled = false;
      }
    } catch (e) {
      this._applyPresetValues(this.difficultyIdx);
    }
  }

  _saveGamePrefs() {
    try {
      localStorage.setItem(GAME_PREFS_KEY, JSON.stringify({
        appMode: this.appMode,
        difficultyIdx: this.difficultyIdx,
        rockfallEnabled: this.rockfallEnabled,
        trackIndex: this.audio.trackIndex,
        musicEnabled: this.audio.musicEnabled,
        sfxEnabled: this.audio.sfxEnabled,
        customCfg: this.customCfg,
        bestScores: this.bestScores
      }));
    } catch (e) {}
  }

  get bestScore() {
    return this.bestScores[this.difficultyIdx] || 0;
  }

  set bestScore(val) {
    this.bestScores[this.difficultyIdx] = val;
  }

  _applyPresetValues(idx) {
    this.difficultyIdx = Math.max(0, Math.min(3, idx));
    if (this.difficultyIdx < 3) {
      const pr = DIFFICULTY_PRESETS[this.difficultyIdx];
      this.activeColsMode = pr.cols;
      this.diffStepSec = pr.stepSec;
      this.rockfallEnabled = pr.rockfall;
      this.maxIncidents = pr.allow;
      this.bonusFreq = pr.bonusFreq;
      this.helmetStunEnabled = false;
    } else {
      this.activeColsMode = this.customCfg.cols;
      this.diffStepSec = this.customCfg.stepSec;
      this.maxIncidents = this.customCfg.allow;
      this.bonusFreq = this.customCfg.bonusFreq;
      if (!this.rockfallEnabled) {
        this.customCfg.helmetStun = false;
      }
      this.helmetStunEnabled = this.rockfallEnabled && this.customCfg.helmetStun;
    }
    if (this.columns) this.columns = this._createGameColumns();
  }

  _createGameColumns() {
    return COLUMN_XS.map((x, idx) => {
      const permShield = (this.activeColsMode === 4 && (idx === 0 || idx === 5));
      return {
        id: idx,
        x,
        permanentShield: permShield,
        cracking: false,
        damage: 0,
        rate: 0.16,
        protectedTimer: 0,
        repairFlash: 0,
        tapHighlight: 0,
        tickTimer: 0,
        crumbTimer: 0,
        shattered: false,
        buckled: false,
        crackSeed: (idx + 1) * 139
      };
    });
  }

  // В режиме 4 колонн 1-я (индекс 0) и 6-я (индекс 5) колонны полностью недоступны
  _isColPlayable(idx) {
    if (idx < 0 || idx >= COLUMN_XS.length) return false;
    if (this.activeColsMode === 4) return idx >= 1 && idx <= 4;
    return true;
  }

  _cleanupCrowdPanicAndStun() {
    this.runawayCart = null;
    this.droppedVehicles = [];
    if (this.pinkGirl) {
      this.pinkGirl.jumpY = 0;
      this.pinkGirl.jumpVy = 0;
      this.pinkGirl.squeakTimer = 0;
      this.pinkGirl.fleeing = false;
      if (!this.pinkGirl.joinedCart) {
        this.pinkGirl.x = 199;
        this.pinkGirl.y = 272;
      } else if (!this.cartGroup) {
        this.pinkGirl.visible = false;
      }
    }
    this.people = this.people.filter(
      p => p.kind !== 'panic' && !p.isLabMember && p.mode !== 'fleeing' && p.mode !== 'panicRun' && p.mode !== 'panicRide'
    );
    for (const p of this.people) {
      if (p.kind === 'stunned') {
        p.kind = p._savedKind || 'ped';
      }
      p.dazeTimer = 0;
      p.stunTimer = 0;
    }
  }

  _enterWallpaperMode(save = true) {
    this.appMode = 'wallpaper';
this._applyAspectGeometry();
    this.skyOverscan = this._getSkyCanvas();
    this.state = 'title';
    if (!this.wpMusicActive) this.audio.stopMusic();
    this._cleanupCrowdPanicAndStun();
    this.startOverlay.classList.add('is-hidden');
    this.pauseOverlay.classList.add('is-hidden');
    this.gameOverOverlay.classList.add('is-hidden');
    this.settingsOverlay.classList.add('is-hidden');
    this.switchToGameBtn.style.display = 'block';
    this.settingsSfxToggle.style.display = 'none';
    this.closeSettingsBtn.textContent = 'СКРЫТЬ';
    this.particles = [];
    this.labels = [];
    this.rocks = [];
    this.shakeTime = 0;
    this._syncGameUI();
    if (save) this._saveGamePrefs();
  }

  _enterGameTitleMode(save = true) {
    this.appMode = 'game';
this._applyAspectGeometry();
    this.skyOverscan = this._getSkyCanvas();
    this.state = 'title';
    this.wpMusicActive = false;
    this.audio.stopMusic();
    this._cleanupCrowdPanicAndStun();
    if (this.people.filter(p => p.kind === 'ped').length < 8) {
      this._seedInitialCrowd();
    }

    this.columns = this._createGameColumns();
    this.activeBonus = null;
    this.rocks = [];
    this.particles = [];
    this.labels = [];
    this.shakeTime = 0;
    this.collapse.roofY = 0;
    this.collapse.roofAngle = 0;
    this.collapse.hitGround = false;
    this.builder.ducking = false;
    this.builder.stunTimer = 0;
    this.builder.jumpY = 0;
    this.builder.targetCol = 2;
    this.builder.x = COLUMN_XS[2];

    this.settingsOverlay.classList.add('is-hidden');
    this.pauseOverlay.classList.add('is-hidden');
    this.gameOverOverlay.classList.add('is-hidden');
    this.startOverlay.classList.remove('is-hidden');
    this._syncGameUI();
    if (save) this._saveGamePrefs();
  }

  _openAtmosFromGame() {
    this.switchToGameBtn.style.display = 'none';
    this.settingsSfxToggle.style.display = 'flex';
    this.closeSettingsBtn.textContent = 'НАЗАД';
    this._syncGameUI();
    this.toggleSettings(true, true);
  }

  _syncGameUI() {
    const pr = DIFFICULTY_PRESETS[this.difficultyIdx];
    this.startDiffName.textContent = pr.label;
    this.diffChips.forEach((b) => {
      b.classList.toggle('is-active', parseInt(b.getAttribute('data-diff'), 10) === this.difficultyIdx);
    });

    this.customDiffPanel.classList.toggle('is-hidden', this.difficultyIdx !== 3);

    // Блокируем оглушение каской, если камнепад выключен
    if (!this.rockfallEnabled) {
      this.customCfg.helmetStun = false;
      this.helmetStunEnabled = false;
    } else if (this.difficultyIdx === 3) {
      this.helmetStunEnabled = this.customCfg.helmetStun;
    }

    this.rockfallDescLabel.textContent = 'Камнепад (допуск ЧП: ' + this.maxIncidents + '):';
    this.rockfallStateLabel.textContent = this.rockfallEnabled ? 'ВКЛ' : 'ВЫКЛ';
    this.rockfallStateLabel.style.color = this.rockfallEnabled ? '#8f1414' : '#1c1e22';

    this.custColBtns.forEach((b) => {
      b.classList.toggle('is-active', parseInt(b.getAttribute('data-custcols'), 10) === this.customCfg.cols);
    });
    this.custStepRange.value = String(this.customCfg.stepSec);
    this.custStepInput.value = String(this.customCfg.stepSec);
    this.custAllowRange.value = String(this.customCfg.allow);
    this.custAllowInput.value = String(this.customCfg.allow);
    this.custBonusRange.value = String(this.customCfg.bonusFreq);
    this.custBonusInput.value = String(this.customCfg.bonusFreq);

    this.helmetStunBtn.disabled = !this.rockfallEnabled;
    this.helmetStunBtn.classList.toggle('is-disabled', !this.rockfallEnabled);
    this.helmetStunState.textContent = (this.rockfallEnabled && this.customCfg.helmetStun) ? 'ВКЛ' : 'ВЫКЛ';

    // Синхронизация звука и единой панели FM-треков в Настройках и Паузе
    const musicOn = this.appMode === 'wallpaper'
      ? (this.wpMusicActive && this.audio.musicEnabled)
      : this.audio.musicEnabled;

    this.unifiedMusicLabel.textContent = musicOn ? TRACK_TITLES[this.audio.trackIndex] : 'МУЗЫКА: ВЫКЛ';
    this.musicOffChip.classList.toggle('is-active', !musicOn);
    this.unifiedMusicBtns.forEach((b) => {
      const idx = parseInt(b.getAttribute('data-umusic'), 10);
      b.classList.toggle('is-active', musicOn && idx === this.audio.trackIndex);
    });

    this.settingsSfxState.textContent = this.audio.sfxEnabled ? 'ВКЛ' : 'ВЫКЛ';
  }

  _bindGameControls() {
    this.startBtn.addEventListener('click', () => {
      if (this.stampingLock) return;
      this.stampingLock = true;
      this.audio.unlock();
      this.audio.playStampThud();
      this.startStamp.classList.remove('is-stamped');
      void this.startStamp.offsetWidth;
      this.startStamp.classList.add('is-stamped');
      setTimeout(() => {
        this.stampingLock = false;
        this.startStamp.classList.remove('is-stamped');
        this.startNewGame();
      }, 400);
    });

    this.appealBtn.addEventListener('click', () => {
      if (this.stampingLock) return;
      this.stampingLock = true;
      this.audio.unlock();
      this.audio.playStampThud();
      this.appealStamp.classList.remove('is-stamped');
      void this.appealStamp.offsetWidth;
      this.appealStamp.classList.add('is-stamped');
      setTimeout(() => {
        this.stampingLock = false;
        this.appealStamp.classList.remove('is-stamped');
        this.startNewGame();
      }, 520);
    });

    document.getElementById('summonsToMenuBtn').addEventListener('click', () => {
      this.audio.playUiClick();
      this._enterGameTitleMode();
    });

    document.getElementById('enterWallpaperBtn').addEventListener('click', () => {
      this.audio.playUiClick();
      this._enterWallpaperMode();
    });

    this.switchToGameBtn.addEventListener('click', () => {
      this.audio.playUiClick();
      this._enterGameTitleMode();
    });

    document.getElementById('openAtmosFromStartBtn').addEventListener('click', () => {
      this.audio.playUiClick();
      this._openAtmosFromGame();
    });
    document.getElementById('openAtmosFromPauseBtn').addEventListener('click', () => {
      this.audio.playUiClick();
      this._openAtmosFromGame();
    });

    // Единая панель выбора треков в «Настройках»
    this.musicOffChip.addEventListener('click', () => {
      this.audio.playUiClick();
      if (this.appMode === 'wallpaper') {
        this.wpMusicActive = false;
        this.audio.stopMusic();
      } else {
        this.audio.setMusicEnabled(false);
        if (this.state === 'title') this.audio.stopMusic();
      }
      this._syncGameUI();
      this._saveGamePrefs();
    });

    this.unifiedMusicBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-umusic'), 10) || 0;
        this.audio.playUiClick();
        this.audio.setMusicEnabled(true);
        if (this.appMode === 'wallpaper') {
          this.wpMusicActive = true;
          this.audio.setTrack(idx, true);
          this.audio.startMusic();
        } else {
          const preview = (this.state === 'title');
          this.audio.setTrack(idx, preview);
          if (this.state === 'paused' && !this.audio.isPlaying) {
            this.audio.startMusic();
            this.audio.setPaused(true);
          }
        }
        this._syncGameUI();
        this._saveGamePrefs();
      });
    });

    this.settingsSfxToggle.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.setSfxEnabled(!this.audio.sfxEnabled);
      this._syncGameUI();
      this._saveGamePrefs();
    });

    this.diffChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const idx = parseInt(chip.getAttribute('data-diff'), 10) || 0;
        this.audio.playUiClick();
        this._applyPresetValues(idx);
        this._syncGameUI();
        this._saveGamePrefs();
      });
    });

    this.rockfallToggleBtn.addEventListener('click', () => {
      this.audio.playUiClick();
      this.rockfallEnabled = !this.rockfallEnabled;
      if (!this.rockfallEnabled) {
        this.customCfg.helmetStun = false;
        this.helmetStunEnabled = false;
      }
      this._syncGameUI();
      this._saveGamePrefs();
    });

    this.custColBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.playUiClick();
        this.customCfg.cols = parseInt(btn.getAttribute('data-custcols'), 10) === 4 ? 4 : 6;
        this._applyPresetValues(3);
        this._syncGameUI();
        this._saveGamePrefs();
      });
    });

    const bindFloatPair = (rEl, nEl, min, max, cb) => {
      const apply = (raw, syncNum) => {
        let v = parseFloat(raw);
        if (!Number.isFinite(v)) return;
        v = Math.max(min, Math.min(max, v));
        rEl.value = String(v);
        if (syncNum) nEl.value = String(v);
        cb(v);
        this._applyPresetValues(3);
        this._syncGameUI();
        this._saveGamePrefs();
      };
      rEl.addEventListener('input', () => apply(rEl.value, true));
      nEl.addEventListener('input', () => apply(nEl.value, false));
      nEl.addEventListener('change', () => apply(nEl.value || min, true));
    };

    bindFloatPair(this.custStepRange, this.custStepInput, 3, 15, (v) => { this.customCfg.stepSec = v; });
    bindFloatPair(this.custAllowRange, this.custAllowInput, 0, 10, (v) => { this.customCfg.allow = Math.round(v); });
    bindFloatPair(this.custBonusRange, this.custBonusInput, 0, 10, (v) => { this.customCfg.bonusFreq = Math.round(v); });

    this.helmetStunBtn.addEventListener('click', () => {
      if (!this.rockfallEnabled) return;
      this.audio.playUiClick();
      this.customCfg.helmetStun = !this.customCfg.helmetStun;
      this._applyPresetValues(3);
      this._syncGameUI();
      this._saveGamePrefs();
    });

    document.getElementById('resumeBtn').addEventListener('click', () => this.togglePause(false));
    document.getElementById('toMenuBtn').addEventListener('click', () => this._enterGameTitleMode());

    // Если открыты «Настройки» поверх паузы — Escape сначала закрывает только их
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && !this.settingsOverlay.classList.contains('is-hidden')) {
        e.stopImmediatePropagation();
        this.toggleSettings(false);
      }
    }, true);

    window.addEventListener('keydown', (e) => {
      if (e.target && e.target.tagName === 'INPUT') return;
      if (e.repeat || this.appMode !== 'game') return;

      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (this.state === 'playing' || this.state === 'paused') {
          e.preventDefault();
          this.togglePause();
        }
        return;
      }

      if (this.state !== 'playing') return;

      if (e.code === 'ArrowLeft') {
        e.preventDefault();
        this.stepBuilderAdjacent(-1);
        return;
      }
      if (e.code === 'ArrowRight') {
        e.preventDefault();
        this.stepBuilderAdjacent(1);
        return;
      }

      // Идентичная раскладка клавиш 1–6 (A S D F G H) для 4 и 6 колонн; в 4 кол. 1-я и 6-я недоступны
      const keyOrder = {
        Digit1: 0, Numpad1: 0, KeyA: 0,
        Digit2: 1, Numpad2: 1, KeyS: 1,
        Digit3: 2, Numpad3: 2, KeyD: 2,
        Digit4: 3, Numpad4: 3, KeyF: 3,
        Digit5: 4, Numpad5: 4, KeyG: 4,
        Digit6: 5, Numpad6: 5, KeyH: 5
      };
      const k = keyOrder[e.code];
      if (k !== undefined) {
        e.preventDefault();
        if (this._isColPlayable(k)) {
          this.commandBuilderToColumn(k);
        }
      }
    });

    const getRawAndScene = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const rawX = ((e.clientX - rect.left) / rect.width) * this.viewW;
      const rawY = ((e.clientY - rect.top) / rect.height) * this.viewH;
      return { rawX, rawY, px: rawX - this.padX, py: rawY - this.padY };
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.appMode !== 'game' || this.state !== 'playing') return;
      e.preventDefault();
      this.audio.unlock();

      const { rawX, rawY, px, py } = getRawAndScene(e);
      if (rawX >= this.viewW - 26 && rawY <= 26) {
        this.pointerGesture.active = false;
        this.audio.appMode = this.appMode;
        this.audio.playUiClick();
        this.togglePause(true);
        return;
      }

      if (this.padBot > 0 && rawY >= this.viewH - this.padBot) {
        const { rects } = this._getMarbleDeckButtons();
        for (const r of rects) {
          if (rawX >= r.x - 2 && rawX <= r.x + r.w + 2 && rawY >= r.y - 4 && rawY <= r.y + r.h + 4) {
            if (this._isColPlayable(r.colIdx)) {
              this.commandBuilderToColumn(r.colIdx);
            }
            break;
          }
        }
        this.pointerGesture.active = false;
        return;
      }

      this.pointerGesture.active = true;
      this.pointerGesture.pointerId = e.pointerId;
      this.pointerGesture.startX = px;
      this.pointerGesture.startY = py;
      this.pointerGesture.swiped = false;
      try { this.canvas.setPointerCapture(e.pointerId); } catch (err) {}
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (this.appMode === 'game' && this.state === 'playing') {
        this.canvas.style.cursor = 'pointer';
      }
      if (!this.pointerGesture.active || e.pointerId !== this.pointerGesture.pointerId) return;
      if (this.state !== 'playing' || this.pointerGesture.swiped) return;

      const { px, py } = getRawAndScene(e);
      const dx = px - this.pointerGesture.startX;
      const dy = py - this.pointerGesture.startY;
      if (Math.abs(dx) >= 18 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        this.pointerGesture.swiped = true;
        this.stepBuilderAdjacent(dx > 0 ? 1 : -1);
      }
    });

    const finishPointer = (e) => {
      if (!this.pointerGesture.active || e.pointerId !== this.pointerGesture.pointerId) return;
      const wasSwiped = this.pointerGesture.swiped;
      const startX = this.pointerGesture.startX;
      this.pointerGesture.active = false;
      this.pointerGesture.pointerId = null;

      if (this.state !== 'playing' || wasSwiped) return;

      let bestCol = -1;
      let bestDist = Infinity;
      for (let i = 0; i < COLUMN_XS.length; i++) {
        const d = Math.abs(startX - COLUMN_XS[i]);
        if (d < bestDist) {
          bestDist = d;
          bestCol = i;
        }
      }
      if (bestCol !== -1 && this._isColPlayable(bestCol)) {
        this.commandBuilderToColumn(bestCol);
      }
    };

    this.canvas.addEventListener('pointerup', finishPointer);
    this.canvas.addEventListener('pointercancel', () => {
      this.pointerGesture.active = false;
      this.pointerGesture.pointerId = null;
    });
  }

  startNewGame() {
    this.appMode = 'game';
    this.state = 'playing';
    this.score = 0;
    this.runTime = 0;
    this.incidents = 0;
    this.difficultyLevel = 0;
    this.diffTimer = 0;
    this.nextCrackTimer = 1.05;
    this.slowTimer = 0;

    this.activeBonus = null;
    this.bonusSpawnTimer = this.bonusFreq > 0 ? (30 * (5 / this.bonusFreq)) : 999999;

    this.rocks = [];
    this.nextRockTimer = 4.2;

    this.shakeTime = 0;
    this.shakeAmp = 0;
    this.collapseReason = 'roof';
    this.collapse = {
      elapsed: 0, fatalCol: 0, roofY: 0, roofVy: 0, roofAngle: 0, roofVAngle: 0, hitGround: false
    };

    this._cleanupCrowdPanicAndStun();
    if (this.people.filter(p => p.kind === 'ped').length < Math.min(this.maxPeds, 10)) {
      this._seedInitialCrowd();
    }

    this.columns = this._createGameColumns();
    this.builder = {
      x: COLUMN_XS[2],
      targetCol: 2,
      pendingActionCol: null,
      facing: 1,
      swingTimer: 0,
      walkPhase: 0,
      stepSoundTimer: 0,
      jumpY: 0,
      jumpVy: 0,
      ducking: false,
      stunTimer: 0
    };

    this.particles = [];
    this.labels = [];

    this.startOverlay.classList.add('is-hidden');
    this.pauseOverlay.classList.add('is-hidden');
    this.gameOverOverlay.classList.add('is-hidden');
    this.settingsOverlay.classList.add('is-hidden');
    this.newRecordTag.classList.add('is-hidden');

    this._saveGamePrefs();
    this.audio.startMusic();
  }

  togglePause(force = null) {
    const wantPause = force !== null ? force : (this.state === 'playing');
    if (wantPause && this.state === 'playing') {
      this.state = 'paused';
      this.audio.setPaused(true);
      this._syncGameUI();
      this.pauseOverlay.classList.remove('is-hidden');
    } else if (!wantPause && this.state === 'paused') {
      this.state = 'playing';
      this.audio.setPaused(false);
      this.settingsOverlay.classList.add('is-hidden');
      this.pauseOverlay.classList.add('is-hidden');
    }
  }

  stepBuilderAdjacent(stepDir) {
    const nextCol = this.builder.targetCol + stepDir;
    if (this._isColPlayable(nextCol)) {
      this.commandBuilderToColumn(nextCol);
    }
  }

  commandBuilderToColumn(colIdx) {
    if (!this._isColPlayable(colIdx)) return;
    const col = this.columns[colIdx];
    if (!col || col.shattered) return;

    col.tapHighlight = 0.28;
    const targetX = col.x;
    if (targetX > this.builder.x + 2) this.builder.facing = 1;
    else if (targetX < this.builder.x - 2) this.builder.facing = -1;

    this.builder.targetCol = colIdx;
    this.builder.pendingActionCol = colIdx;

    if (this.builder.stunTimer <= 0 && Math.abs(targetX - this.builder.x) <= 4) {
      this.builder.x = targetX;
      this._executeColumnArrivalAction(colIdx);
    }
  }

  _executeColumnArrivalAction(colIdx) {
    this.builder.pendingActionCol = null;
    const col = this.columns[colIdx];
    if (!col || col.shattered) return;

    this.builder.swingTimer = 0.24;

    let pickedBonus = false;
    if (this.activeBonus && this.activeBonus.colIdx === colIdx) {
      this._collectBonus(this.activeBonus);
      this.activeBonus = null;
      pickedBonus = true;
    }

    if (!col.permanentShield && (col.cracking || col.damage > 0)) {
      col.cracking = false;
      col.damage = 0;
      col.repairFlash = 1.0;

      this.score += 1;
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        this._saveGamePrefs();
      }

      this.audio.playHammerRepair();

      const sparkCols = ['#ffffff', '#fef08a', '#bae6fd', '#86efac'];
      for (let i = 0; i < 12; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 24 + Math.random() * 64;
        this.particles.push(new RubbleParticle(
          col.x + (Math.random() - 0.5) * 14,
          164 + (Math.random() - 0.5) * 28,
          Math.cos(a) * sp,
          Math.sin(a) * sp - 34,
          sparkCols[i % sparkCols.length],
          2,
          0.35 + Math.random() * 0.22,
          BUILDER_FEET_Y
        ));
      }
      if (!pickedBonus) {
        this.labels.push(new FloatingLabel(col.x, 166, '+1', '#fef08a'));
      }
    } else if (!pickedBonus) {
      this.audio.playTapIntact();
    }
  }

  _collectBonus(bonus) {
    this.audio.playBonusPickup();
    const col = this.columns[bonus.colIdx];

    if (bonus.type === 'shield') {
      col.protectedTimer = 12.0;
      col.cracking = false;
      col.damage = 0;
      col.repairFlash = 1.0;
      this.labels.push(new FloatingLabel(col.x, 152, 'ОПОРА!', '#7dd3fc'));
    } else if (bonus.type === 'cement') {
      for (const c of this.columns) {
        if (!c.permanentShield && (c.cracking || c.damage > 0)) {
          c.cracking = false;
          c.damage = 0;
          c.repairFlash = 1.0;
          for (let k = 0; k < 6; k++) {
            this.puffs.push(new DustPuff(
              c.x + (Math.random() - 0.5) * 14,
              155 + Math.random() * 30,
              (Math.random() - 0.5) * 16,
              -16 - Math.random() * 14,
              3, 0.55, '#dcfce7'
            ));
          }
        }
      }
      this.score += 3;
      this.labels.push(new FloatingLabel(col.x, 152, 'ЦЕМЕНТ +3', '#86efac'));
    } else {
      this.slowTimer = 10.0;
      this.labels.push(new FloatingLabel(col.x, 152, 'СТРАХОВКА!', '#fde047'));
    }

    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      this._saveGamePrefs();
    }
  }

  _spawnBonus() {
    const r = Math.random();
    const type = r < 0.48 ? 'shield' : (r < 0.76 ? 'cement' : 'slow');
    const pool = this.columns.filter(c => !c.permanentShield && c.protectedTimer <= 0);
    const chosen = pool.length > 0
      ? pool[Math.floor(Math.random() * pool.length)]
      : this.columns[2];

    this.activeBonus = {
      colIdx: chosen.id,
      x: chosen.x,
      y: 168,
      type,
      life: 9.0
    };
  }

  _crackRandomColumn() {
    const free = this.columns.filter(c => !c.permanentShield && !c.cracking && c.protectedTimer <= 0);
    if (free.length === 0) return;

    const baseMax = this.activeColsMode === 6 ? 3 : 2;
    const maxActive = Math.min(this.activeColsMode, baseMax + Math.floor(this.difficultyLevel / 3));
    if (this.columns.filter(c => c.cracking).length >= maxActive) return;

    const col = free[Math.floor(Math.random() * free.length)];
    col.cracking = true;
    col.damage = 0.06;
    const failSec = Math.max(2.0, 6.2 * Math.pow(0.928, this.difficultyLevel));
    col.rate = 1 / failSec;
    col.tickTimer = 0.45;
    col.crumbTimer = 0.25;
    col.crackSeed = Math.floor(Math.random() * 9999);
    this.audio.playCrackWarn(false);
  }

  _nextCrackDelay() {
    const base = Math.max(0.58, 2.4 * Math.pow(0.915, this.difficultyLevel));
    return base * (0.82 + Math.random() * 0.38);
  }

  _spawnRockfall() {
    const maxSimultaneous = this.difficultyLevel >= 5 ? 2 : 1;
    if (this.rocks.length >= maxSimultaneous) return;

    const candidates = [0, 1, 2, 3, 4, 5].filter(
      i => this._isColPlayable(i) && !this.rocks.some(r => r.colIdx === i)
    );
    if (candidates.length === 0) return;

    const colIdx = candidates[Math.floor(Math.random() * candidates.length)];
    this.rocks.push({
      colIdx,
      x: COLUMN_XS[colIdx],
      y: 112,
      vy: 34,
      phase: 'warn',
      warnTimer: 0.95
    });
    this.audio.playCrackWarn(false);
  }

  _stunPerson(p, duration) {
    if (p.kind === 'panic') return;
    if (p.kind !== 'stunned') {
      p._savedKind = p.kind;
      p.kind = 'stunned';
    }
    p.dazeTimer = duration;
  }

  _makePersonFleeAway(p) {
    p.dazeTimer = 0;
    p.stunTimer = 0;
    const fanBias = Math.max(-1.4, Math.min(1.4, (p.x - 320) / 130));

    if (p.isRider) {
      if (Math.random() < 0.5) {
        // Половина бросает велосипед/самокат на тротуаре и убегает пешком
        if (!this.droppedVehicles) this.droppedVehicles = [];
        this.droppedVehicles.push({
          x: p.x,
          y: p.y + 0.4,
          dir: p.dir || 1,
          rideType: p.rideType,
          vehicleCol: p.vehicleCol
        });
        p.isRider = false;
        p.fleeingOnRide = false;
      } else {
        // Вторая половина уезжает на самокате/велосипеде от здания вниз в кадр
        p.fleeingOnRide = true;
        p.kind = 'panic';
        p.mode = 'panicRide';
        const sideSign = Math.abs(fanBias) > 0.15 ? Math.sign(fanBias) : (Math.random() < 0.5 ? -1 : 1);
        p.fleeVx = sideSign * (54 + Math.random() * 44) + (Math.random() - 0.5) * 20;
        p.fleeVy = 64 + Math.random() * 38;
        p.dir = p.fleeVx >= 0 ? 1 : -1;
        return;
      }
    }

    p.kind = 'panic';
    p.mode = 'panicRun';
    p.fleeVx = fanBias * (40 + Math.random() * 38) + (Math.random() - 0.5) * 30;
    p.fleeVy = 50 + Math.random() * 38;
    p.dir = p.fleeVx >= 0 ? 1 : -1;
  }

  _spawnArchPanicStudents() {
    const coats = ['#334155', '#1e3a8a', '#991b1b', '#166534', '#6b21a8', '#92400e', '#0f766e'];
    for (let i = 0; i < 12; i++) {
      const ax = ARCH_XS[i % ARCH_XS.length] + (Math.random() - 0.5) * 10;
      const st = {
        kind: 'panic',
        mode: 'panicRun',
        x: ax,
        y: ARCH_EXIT_Y + Math.random() * 6,
        coat: coats[i % coats.length],
        hat: Math.random() < 0.65 ? '#1f2937' : '#d97706',
        dir: ax < 320 ? -1 : 1,
        phase: Math.random() * 6,
        fleeVx: 0,
        fleeVy: 0
      };
      this._makePersonFleeAway(st);
      this.people.push(st);
    }
  }

  triggerCollapse(fatalCol) {
    fatalCol.shattered = true;
    this.collapseReason = 'roof';
    this.state = 'collapsing';
    this.activeBonus = null;
    this.rocks = [];

    for (const car of this.cars) car.speed = 0;
    if (this.tram) this.tram.speed = 0;

    for (const c of this.columns) {
      if (c.id !== fatalCol.id && Math.abs(c.id - fatalCol.id) === 1) {
        c.buckled = true;
      }
    }

    this.collapse = {
      elapsed: 0,
      fatalCol: fatalCol.id,
      roofY: 0,
      roofVy: 0,
      roofAngle: 0,
      roofVAngle: (fatalCol.x < 320 ? -1 : 1) * (0.20 + Math.random() * 0.08),
      hitGround: false
    };

    this.shakeTime = 2.2;
    this.shakeAmp = 5;

    const minCol = this.activeColsMode === 4 ? 1 : 0;
    const maxCol = this.activeColsMode === 4 ? 4 : 5;
    this.builder.stunTimer = 0;
    this.builder.ducking = true;
    this.builder.jumpVy = -96;
    this.builder.pendingActionCol = null;
    this.builder.targetCol = fatalCol.x < 320 ? maxCol : minCol;

this._scatterCartGroupOnPanic();
    this._fleePinkGirl();

    for (const p of this.people) this._makePersonFleeAway(p);
    this._spawnArchPanicStudents();

    const stoneCols = ['#f8fafc', '#e2e8f0', '#cbd5e1', '#94a3b8', '#d6cec0'];
    for (let i = 0; i < 55; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 24 + Math.random() * 115;
      this.particles.push(new RubbleParticle(
        fatalCol.x + (Math.random() - 0.5) * 18,
        COLUMN_TOP_Y + Math.random() * (COLUMN_BOT_Y - COLUMN_TOP_Y),
        Math.cos(a) * sp,
        Math.sin(a) * sp - 42,
        stoneCols[i % stoneCols.length],
        2 + (i % 3),
        1.6 + Math.random() * 1.1,
        284 + Math.random() * 6
      ));
    }
    this.audio.playRoofCollapse();
  }

  triggerStuccoFailure(rockX) {
    this.collapseReason = 'stucco';
    this.stuccoFailX = rockX;
    this.state = 'collapsing';
    this.activeBonus = null;
    this.rocks = [];

    for (const car of this.cars) car.speed = 0;
    if (this.tram) this.tram.speed = 0;

    this.collapse.elapsed = 0;
    this.shakeTime = 1.1;
    this.shakeAmp = 4;

this._scatterCartGroupOnPanic();
    this._fleePinkGirl();

    for (const p of this.people) {
      if (Math.abs(p.x - rockX) <= 30 && p.y < 292) {
        this._stunPerson(p, 4.0);
      } else {
        this._makePersonFleeAway(p);
      }
    }

    for (let i = 0; i < 24; i++) {
      this.puffs.push(new DustPuff(
        rockX + (Math.random() - 0.5) * 32,
        277 + (Math.random() - 0.5) * 6,
        (Math.random() - 0.5) * 38,
        -12 - Math.random() * 24,
        5 + Math.floor(Math.random() * 4),
        1.2 + Math.random() * 0.6,
        '#e6dfd0'
      ));
    }

    this.audio.playRoofCollapse();
  }

  _showSummonsOverlay() {
    this.state = 'gameover';
    let isNew = false;
    if (this.score > 0 && this.score >= this.bestScore) {
      this.bestScore = this.score;
      this._saveGamePrefs();
      isNew = true;
    }

    this.summonsReason.textContent = this.collapseReason === 'stucco'
      ? ' Падение лепнины фасада.'
      : ' Обрушение фасадной колонны и крыши здания.';

    this.summonsScore.textContent = String(this.score);
    this.summonsTime.textContent = formatTimerMMSS(this.runTime);
    this.summonsBest.textContent = String(this.bestScore);
    this.newRecordTag.classList.toggle('is-hidden', !isNew);
    this.gameOverOverlay.classList.remove('is-hidden');
  }

  _updateGameLogic(dt) {
    if (this.appMode !== 'game') return;

    if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);

    // Движение паникующих людей и таймер оглушённых прохожих
    // Движение паникующих людей, уезжающих райдеров и сбегающей сама по себе тележки
    for (let i = this.people.length - 1; i >= 0; i--) {
      const p = this.people[i];
      if (p.kind === 'panic') {
        p.phase += dt * (p.fleeingOnRide ? 24 : 18);
        p.x += p.fleeVx * dt;
        p.y += p.fleeVy * dt;
        if (p.y > H + 28 || p.x < -this.padX - 40 || p.x > W + this.padX + 40) {
          this.people.splice(i, 1);
        }
      } else if (p.kind === 'stunned') {
        p.dazeTimer -= dt;
        if (p.dazeTimer <= 0) {
          p.dazeTimer = 0;
          p.kind = p._savedKind || 'ped';
        }
      }
    }

    if (this.runawayCart) {
      const rc = this.runawayCart;
      if (rc.hopY < 0 || rc.hopVy < 0) {
        rc.hopVy += 260 * dt;
        rc.hopY += rc.hopVy * dt;
        if (rc.hopY >= 0) {
          rc.hopY = 0;
          rc.hopVy = 0;
        }
      }
      const swerve = Math.sin(this.time * 11) * 16;
      rc.x += (rc.vx + swerve) * dt;
      rc.y += rc.vy * dt;
      rc.dir = (rc.vx + swerve) >= 0 ? 1 : -1;

      rc.puffTimer -= dt;
      if (rc.puffTimer <= 0) {
        rc.puffTimer = 0.11;
        this.puffs.push(new DustPuff(
          rc.x - rc.dir * 6, rc.y - 1,
          -rc.dir * (8 + Math.random() * 8), -6 - Math.random() * 6,
          2, 0.35, '#cbd5e1'
        ));
      }

      if (rc.y > H + 32 || rc.x < -this.padX - 50 || rc.x > W + this.padX + 50) {
        this.runawayCart = null;
      }
    }

    if (this.builder.stunTimer > 0) {
      this.builder.stunTimer = Math.max(0, this.builder.stunTimer - dt);
      if (this.builder.stunTimer <= 0 && this.state === 'playing') {
        this.builder.ducking = false;
      }
    }

    const targetX = COLUMN_XS[this.builder.targetCol];
    const dx = targetX - this.builder.x;
    if (this.builder.stunTimer <= 0) {
      if (Math.abs(dx) > 2.5) {
        const runSpeed = this.state === 'collapsing' ? 150 : 350;
        const step = Math.sign(dx) * Math.min(Math.abs(dx), runSpeed * dt);
        this.builder.x += step;
        this.builder.facing = Math.sign(dx);
        this.builder.walkPhase += dt * 26;

        this.builder.stepSoundTimer -= dt;
        if (this.builder.stepSoundTimer <= 0 && this.state === 'playing') {
          this.builder.stepSoundTimer = 0.085;
          this.audio.playFootstep();
          this.puffs.push(new DustPuff(
            this.builder.x - this.builder.facing * 5,
            BUILDER_FEET_Y - 1,
            -this.builder.facing * 10,
            -8 - Math.random() * 6,
            2, 0.25, '#e2e8f0'
          ));
        }
      } else {
        this.builder.x = targetX;
        if (this.state === 'playing' && this.builder.pendingActionCol === this.builder.targetCol) {
          this._executeColumnArrivalAction(this.builder.targetCol);
        }
      }
    }

    if (this.builder.swingTimer > 0) {
      this.builder.swingTimer = Math.max(0, this.builder.swingTimer - dt);
    }

    if (this.builder.jumpY < 0 || this.builder.jumpVy < 0) {
      this.builder.jumpVy += 310 * dt;
      this.builder.jumpY += this.builder.jumpVy * dt;
      if (this.builder.jumpY > 0) {
        this.builder.jumpY = 0;
        this.builder.jumpVy = 0;
      }
    }

    if (this.state === 'playing') {
      this.runTime += dt;

      this.diffTimer += dt;
      if (this.diffTimer >= this.diffStepSec) {
        this.diffTimer -= this.diffStepSec;
        this.difficultyLevel += 1;
      }

      if (this.slowTimer > 0) this.slowTimer = Math.max(0, this.slowTimer - dt);

      if (this.bonusFreq > 0) {
        if (!this.activeBonus) {
          this.bonusSpawnTimer -= dt;
          if (this.bonusSpawnTimer <= 0) {
            this._spawnBonus();
            const freqScale = 5 / this.bonusFreq;
            this.bonusSpawnTimer = (14 + Math.random() * 8) * freqScale;
          }
        } else {
          this.activeBonus.life -= dt;
          if (this.activeBonus.life <= 0) this.activeBonus = null;
        }
      }

      this.nextCrackTimer -= dt;
      if (this.nextCrackTimer <= 0) {
        this._crackRandomColumn();
        this.nextCrackTimer = this._nextCrackDelay();
      }

      if (this.rockfallEnabled) {
        this.nextRockTimer -= dt;
        if (this.nextRockTimer <= 0) {
          this._spawnRockfall();
          const baseR = Math.max(1.8, 5.0 * Math.pow(0.94, this.difficultyLevel));
          this.nextRockTimer = baseR * (0.8 + Math.random() * 0.45);
        }
      }

      for (let ri = this.rocks.length - 1; ri >= 0; ri--) {
        const rk = this.rocks[ri];
        if (rk.phase === 'warn') {
          rk.warnTimer -= dt;
          if (Math.random() < dt * 10) {
            this.particles.push(new RubbleParticle(
              rk.x + (Math.random() - 0.5) * 8, 112,
              (Math.random() - 0.5) * 14, 5, '#e5dfd2', 1, 0.4, BUILDER_FEET_Y
            ));
          }
          if (rk.warnTimer <= 0) rk.phase = 'fall';
        } else {
          rk.vy += 210 * dt;
          rk.y += rk.vy * dt;

          if (rk.y >= 178 && rk.y <= 204 && Math.abs(this.builder.x - rk.x) <= 14) {
            this.audio.playHelmetDeflect();
            this.score += 1;
            if (this.score > this.bestScore) {
              this.bestScore = this.score;
              this._saveGamePrefs();
            }
            this.labels.push(new FloatingLabel(rk.x, 162, '+1', '#fde047'));

            for (let k = 0; k < 10; k++) {
              const a = -Math.PI * Math.random();
              const sp = 35 + Math.random() * 55;
              this.particles.push(new RubbleParticle(
                rk.x, rk.y, Math.cos(a) * sp, Math.sin(a) * sp - 20,
                k % 2 === 0 ? '#fef08a' : '#e5dfd2', 2, 0.45, BUILDER_FEET_Y
              ));
            }

            if (this.helmetStunEnabled) {
              this.builder.stunTimer = 0.5;
              this.builder.ducking = true;
            }

            this.rocks.splice(ri, 1);
            continue;
          }

          if (rk.y >= 276) {
            this.audio.playRockThud();
            this.shakeTime = Math.max(this.shakeTime, 0.24);
            this.shakeAmp = 2;

            for (let k = 0; k < 12; k++) {
              this.particles.push(new RubbleParticle(
                rk.x + (Math.random() - 0.5) * 8, 275,
                (Math.random() - 0.5) * 65, -25 - Math.random() * 45,
                k % 2 === 0 ? '#f5f1e8' : '#b8b0a2', 2, 0.75, 285
              ));
            }
            this.puffs.push(new DustPuff(rk.x, 275, 0, -14, 5, 0.7, '#e6dfd0'));

            for (const p of this.people) {
              if (p.kind !== 'panic' && Math.abs(p.x - rk.x) <= 28 && p.y < 292) {
                this._stunPerson(p, 3.0);
              }
            }

            this.incidents += 1;
            this.rocks.splice(ri, 1);

            const leftAllow = this.maxIncidents - this.incidents;
            if (leftAllow >= 0) {
              this.labels.push(new FloatingLabel(rk.x, 254, 'ЧП! ДОПУСК: ' + leftAllow, '#fca5a5'));
            } else {
              this.labels.push(new FloatingLabel(rk.x, 254, 'ЧП! В СУД!', '#ef4444'));
              this.triggerStuccoFailure(rk.x);
              break;
            }
          }
        }
      }

      if (this.state === 'playing') {
        const slowMult = this.slowTimer > 0 ? 0.5 : 1.0;
        for (const col of this.columns) {
          if (col.repairFlash > 0) col.repairFlash = Math.max(0, col.repairFlash - dt * 3.5);
          if (col.tapHighlight > 0) col.tapHighlight = Math.max(0, col.tapHighlight - dt);

          if (col.permanentShield) continue;
          if (col.protectedTimer > 0) {
            col.protectedTimer = Math.max(0, col.protectedTimer - dt);
            col.cracking = false;
            col.damage = 0;
            continue;
          }
          if (!col.cracking) continue;

          col.damage += col.rate * slowMult * dt;

          if (col.damage > 0.35) {
            col.crumbTimer -= dt;
            if (col.crumbTimer <= 0) {
              col.crumbTimer = col.damage > 0.7 ? 0.08 : 0.22;
              this.particles.push(new RubbleParticle(
                col.x + (Math.random() - 0.5) * 16,
                125 + Math.random() * 66,
                (Math.random() - 0.5) * 20,
                -10,
                col.damage > 0.72 ? '#fca5a5' : '#e2e8f0',
                col.damage > 0.72 ? 2 : 1,
                0.55,
                BUILDER_FEET_Y
              ));
            }
          }

          if (col.damage > 0.68) {
            col.tickTimer -= dt;
            if (col.tickTimer <= 0) {
              col.tickTimer = Math.max(0.16, 0.42 - (col.damage - 0.68) * 0.75);
              this.audio.playCrackWarn(true);
            }
          }

          if (col.damage >= 1.0) {
            col.damage = 1.0;
            this.triggerCollapse(col);
            break;
          }
        }
      }
    } else if (this.state === 'collapsing') {
      this.collapse.elapsed += dt;

      if (this.collapseReason === 'roof') {
        if (this.collapse.elapsed > 0.22 && !this.collapse.hitGround) {
          this.collapse.roofVy += 310 * dt;
          this.collapse.roofY += this.collapse.roofVy * dt;
          this.collapse.roofAngle += this.collapse.roofVAngle * dt;

          if (this.collapse.roofY >= 174) {
            this.collapse.roofY = 174;
            this.collapse.roofVy = 0;
            this.collapse.roofVAngle = 0;
            this.collapse.hitGround = true;
            this.shakeTime = 0.95;
            this.shakeAmp = 6;

            const stoneCols = ['#f5f1e8', '#dfd8ca', '#b8b0a2', '#8f8779', '#cbd5e1'];
            for (let i = 0; i < 50; i++) {
              this.particles.push(new RubbleParticle(
                214 + Math.random() * 212,
                276 + (Math.random() - 0.5) * 8,
                (Math.random() - 0.5) * 95,
                -35 - Math.random() * 75,
                stoneCols[i % stoneCols.length],
                2 + (i % 3),
                1.6 + Math.random() * 1.0,
                284 + (Math.random() - 0.5) * 4
              ));
            }
            for (let i = 0; i < 36; i++) {
              this.puffs.push(new DustPuff(
                212 + Math.random() * 216,
                278 + (Math.random() - 0.5) * 10,
                (Math.random() - 0.5) * 60,
                -14 - Math.random() * 32,
                6 + Math.floor(Math.random() * 5),
                1.3 + Math.random() * 0.8,
                i % 2 === 0 ? '#e6dfd0' : '#b8b0a2'
              ));
            }
          }
        }
        if (this.collapse.elapsed >= 2.6) {
          this._showSummonsOverlay();
        }
      } else {
        if (this.collapse.elapsed >= 2.0) {
          this._showSummonsOverlay();
        }
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.update(dt);
      if (pt.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.labels.length - 1; i >= 0; i--) {
      this.labels[i].update(dt);
      if (this.labels[i].life <= 0) this.labels.splice(i, 1);
    }
  }

  _drawExposedRoofCavity(ctx) {
    const isNight = this.isNight;
    const peakX = 320, peakY = 55, baseY = 95, halfW = 106;
    for (let y = peakY; y <= baseY; y++) {
      const t = (y - peakY) / (baseY - peakY);
      const span = Math.round(halfW * t);
      ctx.fillStyle = isNight ? '#6e695e' : '#b8b0a0';
      ctx.fillRect(peakX - span, y, span * 2, 1);
    }
    ctx.fillStyle = isNight ? '#5c574e' : '#9c9384';
    ctx.fillRect(214, 95, 212, 15);
    ctx.fillStyle = '#7e7568';
    for (let bx = 220; bx < 420; bx += 18) {
      ctx.fillRect(bx, 98, 10, 4);
      ctx.fillRect(bx + 7, 104, 9, 4);
    }
  }

  _drawGameColumnPair(ctx, col) {
    if (col.shattered) {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(col.x - 11, COLUMN_BOT_Y - 7, 22, 7);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(col.x - 9, COLUMN_BOT_Y - 10, 6, 3);
      ctx.fillRect(col.x + 2, COLUMN_BOT_Y - 11, 7, 4);
      return;
    }

    if (col.tapHighlight > 0) {
      ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
      ctx.fillRect(col.x - 13, COLUMN_BOT_Y - 4, 26, 8);
    }

    let jx = 0;
    if (col.cracking && col.damage > 0.7) {
      jx = Math.round((Math.random() - 0.5) * 4);
    } else if (col.cracking && col.damage > 0.4) {
      jx = Math.floor(this.time * 18) % 2 === 0 ? 0 : (Math.random() < 0.25 ? 1 : 0);
    }
    const cx = col.x + jx;

    if (col.cracking && col.damage > 0.72 && Math.floor(this.time * 14) % 2 === 0) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.34)';
      ctx.fillRect(cx - 13, COLUMN_TOP_Y, 26, COLUMN_BOT_Y - COLUMN_TOP_Y);
    }

    ctx.fillStyle = 'rgba(28, 34, 48, 0.22)';
    ctx.fillRect(cx + 9, COLUMN_TOP_Y + 2, 4, COLUMN_BOT_Y - COLUMN_TOP_Y - 2);

    const isFlashing = col.repairFlash > 0.2;
    const isDanger = col.cracking && col.damage > 0.72;
    const isSlowed = col.cracking && this.slowTimer > 0;

    for (const ox of [-8, 1]) {
      const sx = cx + ox;
      ctx.fillStyle = '#5b6370';
      ctx.fillRect(sx - 1, COLUMN_TOP_Y + 6, 9, COLUMN_BOT_Y - COLUMN_TOP_Y - 12);
      ctx.fillStyle = isFlashing ? '#dcfce7' : (isDanger ? '#fee2e2' : '#f4f5f7');
      ctx.fillRect(sx, COLUMN_TOP_Y + 6, 7, COLUMN_BOT_Y - COLUMN_TOP_Y - 12);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx + 1, COLUMN_TOP_Y + 6, 2, COLUMN_BOT_Y - COLUMN_TOP_Y - 12);
      ctx.fillStyle = isDanger ? '#fca5a5' : '#cfd6df';
      ctx.fillRect(sx + 5, COLUMN_TOP_Y + 6, 2, COLUMN_BOT_Y - COLUMN_TOP_Y - 12);
      ctx.fillStyle = '#b4bcc8';
      ctx.fillRect(sx + 3, COLUMN_TOP_Y + 8, 1, COLUMN_BOT_Y - COLUMN_TOP_Y - 16);

      ctx.fillStyle = '#6b7280';
      ctx.fillRect(sx - 2, COLUMN_TOP_Y, 11, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx - 1, COLUMN_TOP_Y + 1, 9, 2);
      ctx.fillStyle = '#dfe4ec';
      ctx.fillRect(sx, COLUMN_TOP_Y + 3, 7, 2);

      ctx.fillStyle = '#6b7280';
      ctx.fillRect(sx - 2, COLUMN_BOT_Y - 5, 11, 5);
      ctx.fillStyle = '#e5e9f0';
      ctx.fillRect(sx - 1, COLUMN_BOT_Y - 4, 9, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx - 1, COLUMN_BOT_Y - 4, 9, 1);
    }

    ctx.fillStyle = '#aeb6c2';
    ctx.fillRect(cx - 10, COLUMN_BOT_Y - 2, 20, 2);

    if ((col.cracking && col.damage > 0.04) || col.buckled) {
      const dmg = col.buckled ? 0.85 : col.damage;
      const dark = dmg > 0.72 ? '#7f1d1d' : '#1f2937';
      const hi = isSlowed ? '#38bdf8' : (dmg > 0.72 ? '#ef4444' : '#64748b');
      const t = dmg > 0.42 ? 2 : 1;
      const s = (col.crackSeed % 7) - 3;

      this._drawPixelLine(ctx, cx - 8, 152 + s, cx - 3, 161 + s, dark, t);
      this._drawPixelLine(ctx, cx - 3, 161 + s, cx - 7, 171 + s, dark, t);
      this._drawPixelLine(ctx, cx + 2, 155 - s, cx + 8, 164 - s, dark, t);
      if (dmg > 0.38) {
        this._drawPixelLine(ctx, cx - 3, 161 + s, cx - 1, 183, dark, t);
        this._drawPixelLine(ctx, cx + 2, 155 - s, cx + 7, 134, dark, t);
        this._drawPixelLine(ctx, cx + 6, 164, cx + 2, 186, dark, t);
      }
      if (dmg > 0.7) {
        this._drawPixelLine(ctx, cx - 7, 124, cx - 2, 148, hi, 2);
        this._drawPixelLine(ctx, cx + 8, 178, cx + 2, 196, hi, 2);
      }
    }

    const hasShield = col.permanentShield || col.protectedTimer > 0;
    if (hasShield) {
      const blinkEnd = !col.permanentShield && col.protectedTimer < 2.2 && Math.floor(this.time * 14) % 2 === 0;
      if (!blinkEnd) {
        ctx.fillStyle = '#1e3a8a';
        ctx.fillRect(cx - 12, COLUMN_TOP_Y + 12, 24, 4);
        ctx.fillRect(cx - 12, COLUMN_BOT_Y - 20, 24, 4);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(cx - 11, COLUMN_TOP_Y + 13, 22, 2);
        ctx.fillRect(cx - 11, COLUMN_BOT_Y - 19, 22, 2);
        this._drawPixelLine(ctx, cx - 10, COLUMN_TOP_Y + 16, cx + 10, COLUMN_BOT_Y - 20, '#0284c7', 2);
        this._drawPixelLine(ctx, cx + 10, COLUMN_TOP_Y + 16, cx - 10, COLUMN_BOT_Y - 20, '#0284c7', 2);
        this._drawPixelLine(ctx, cx - 10, COLUMN_TOP_Y + 16, cx + 10, COLUMN_BOT_Y - 20, '#bae6fd', 1);
      }
    }
  }

  _drawBuilder(ctx) {
    const b = this.builder;
    const x = Math.round(b.x);
    const feetY = Math.round(BUILDER_FEET_Y + b.jumpY);
    const isRunning = b.stunTimer <= 0 && Math.abs(COLUMN_XS[b.targetCol] - b.x) > 2.5;
    const stride = isRunning ? Math.round(Math.sin(b.walkPhase) * 3) : 0;
    const bob = isRunning ? (Math.abs(stride) > 1 ? -1 : 0) : (Math.sin(this.time * 4.5) > 0.5 ? 1 : 0);
    const duck = b.ducking ? 4 : 0;

    ctx.fillStyle = 'rgba(15, 20, 32, 0.42)';
    ctx.fillRect(x - 7, BUILDER_FEET_Y, 14, 2);

    const bodyY = feetY - 16 + bob + duck;

    ctx.fillStyle = '#111827';
    ctx.fillRect(x - 5 + stride, feetY - 6, 4, 6);
    ctx.fillRect(x + 1 - stride, feetY - 6, 4, 6);
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(x - 4 + stride, feetY - 8, 3, 5);
    ctx.fillRect(x + 1 - stride, feetY - 8, 3, 5);

    ctx.fillStyle = '#111827';
    ctx.fillRect(x - 6, bodyY - 1, 12, 11);
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(x - 5, bodyY, 10, 9);
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(x - 2, bodyY + 1, 4, 8);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(x - 5, bodyY + 6, 10, 1);

    const headY = bodyY - 6;
    ctx.fillStyle = '#111827';
    ctx.fillRect(x - 4, headY, 8, 6);
    ctx.fillRect(x - 3, headY + 1, 6, 4);
    const ex = b.facing > 0 ? 1 : -1;
    ctx.fillStyle = '#fcd3a1';
    ctx.fillRect(x - 3, headY + 1, 6, 4);
    ctx.fillStyle = '#111827';
    ctx.fillRect(x - 2 + ex, headY + 2, 1, 1);
    ctx.fillRect(x + 1 + ex, headY + 2, 1, 1);

    const hatY = headY - 4;
    const visorShift = b.facing > 0 ? 1 : -1;
    ctx.fillStyle = '#422006';
    ctx.fillRect(x - 2, hatY - 1, 4, 1);
    ctx.fillRect(x - 4, hatY, 8, 1);
    ctx.fillRect(x - 5, hatY + 1, 10, 3);
    ctx.fillRect(x - 5 + (visorShift < 0 ? -1 : 0), hatY + 4, 11, 1);

    ctx.fillStyle = '#fef08a';
    ctx.fillRect(x - 2, hatY, 4, 1);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(x - 4, hatY + 1, 8, 3);
    ctx.fillStyle = '#eab308';
    ctx.fillRect(x - 4 + (visorShift < 0 ? -1 : 0), hatY + 4, 9, 1);

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x - 2, hatY + 1, 2, 1);
    ctx.fillRect(x - 1, hatY + 2, 2, 2);

    if (b.stunTimer > 0) {
      for (let k = 0; k < 3; k++) {
        const ang = this.time * 11 + k * 2.09;
        const sx = x + Math.round(Math.cos(ang) * 6);
        const sy = hatY - 3 + Math.round(Math.sin(ang) * 2);
        ctx.fillStyle = k === 0 ? '#ffffff' : '#fde047';
        ctx.fillRect(sx, sy, 2, 2);
      }
    }

    const swing = b.swingTimer > 0 ? Math.sin((b.swingTimer / 0.24) * Math.PI) : 0;
    const dir = b.facing;
    const handX = x + dir * (6 + Math.round(swing * 3));
    const handY = bodyY + 2 - Math.round(swing * 6);

    ctx.fillStyle = '#f97316';
    ctx.fillRect(Math.min(x + dir * 4, handX), Math.min(bodyY + 2, handY), 4, 3);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(handX, handY - 4, 2, 6);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(handX - 1 + dir, handY - 6, 5, 3);
    ctx.fillStyle = '#475569';
    ctx.fillRect(handX - 1 + dir, handY - 4, 5, 1);
  }

  _drawRockfalls(ctx) {
    for (const rk of this.rocks) {
      const rx = Math.round(rk.x);
      if (rk.phase === 'warn') {
        if (Math.floor(this.time * 16) % 2 === 0) {
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(rx - 5, 111, 11, 2);
          ctx.fillStyle = '#fde047';
          ctx.fillRect(rx - 2, 113, 5, 5);
          ctx.fillStyle = '#991b1b';
          ctx.fillRect(rx, 114, 1, 3);
        }
        this._drawPixelLine(ctx, rx - 4, 108, rx + 2, 113, '#451a1a', 1);
      } else {
        const ry = Math.round(rk.y);
        ctx.fillStyle = '#334155';
        ctx.fillRect(rx - 4, ry - 4, 9, 8);
        ctx.fillStyle = '#e5dfd2';
        ctx.fillRect(rx - 3, ry - 3, 7, 6);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(rx - 2, ry - 3, 4, 2);
        ctx.fillStyle = '#b8b0a2';
        ctx.fillRect(rx - 3, ry + 1, 6, 2);
      }
    }
  }

  _drawBonusItem(ctx, b) {
    if (b.life < 2.2 && Math.floor(this.time * 16) % 2 === 0) return;
    const x = Math.round(b.x);
    const y = Math.round(b.y + Math.sin(this.time * 6) * 3);

    const aura = b.type === 'shield' ? '#38bdf8' : (b.type === 'cement' ? '#4ade80' : '#facc15');
    const pulse = Math.floor(this.time * 8) % 2 === 0 ? 10 : 9;
    ctx.fillStyle = aura;
    ctx.fillRect(x - pulse, y - 1, 2, 2);
    ctx.fillRect(x + pulse - 2, y - 1, 2, 2);
    ctx.fillRect(x - 1, y - pulse, 2, 2);
    ctx.fillRect(x - 1, y + pulse - 2, 2, 2);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x - 8, y - 8, 16, 16);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x - 7, y - 7, 14, 14);
    ctx.fillStyle = aura;
    ctx.fillRect(x - 7, y - 7, 14, 1);
    ctx.fillRect(x - 7, y + 6, 14, 1);
    ctx.fillRect(x - 7, y - 7, 1, 14);
    ctx.fillRect(x + 6, y - 7, 1, 14);

    if (b.type === 'shield') {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(x - 4, y - 4, 8, 6);
      ctx.fillRect(x - 3, y + 2, 6, 2);
      ctx.fillRect(x - 1, y + 4, 2, 1);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(x - 3, y - 3, 2, 5);
    } else if (b.type === 'cement') {
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(x - 4, y - 3, 8, 8);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(x - 4, y, 8, 2);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(x - 2, y - 5, 4, 2);
    } else {
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(x - 4, y - 5, 8, 2);
      ctx.fillRect(x - 4, y + 3, 8, 2);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x - 3, y - 3, 6, 2);
      ctx.fillRect(x - 1, y - 1, 2, 2);
      ctx.fillRect(x - 3, y + 1, 6, 2);
    }
  }

  _drawBrokenRoofOnSidewalk(ctx) {
    const baseY = 283;
    ctx.fillStyle = 'rgba(22, 28, 38, 0.36)';
    ctx.fillRect(212, baseY - 2, 216, 7);
    ctx.fillStyle = '#b4aca0';
    ctx.fillRect(216, baseY - 6, 208, 9);

    for (let i = 0; i < 14; i++) {
      const w = 74 - i * 4;
      ctx.fillStyle = i < 2 ? '#f8fbff' : (i % 4 === 0 ? '#cfc7b8' : '#e6e0d4');
      ctx.fillRect(218 + i * 2, baseY - 4 - i, w, 2);
      ctx.fillRect(342 + i, baseY - 3 - i, w, 2);
    }

    ctx.fillStyle = '#dfd8ca';
    ctx.fillRect(286, baseY - 15, 68, 14);
    ctx.fillStyle = '#ece6dc';
    ctx.fillRect(311, baseY - 20, 18, 11);
    this._drawPixelLine(ctx, 308, baseY - 15, 316, baseY - 2, '#696257', 2);
  }

  _drawFallenStuccoChunk(ctx, cx) {
    const baseY = 279;
    ctx.fillStyle = 'rgba(22, 28, 38, 0.38)';
    ctx.fillRect(cx - 14, baseY - 1, 28, 4);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(cx - 11, baseY - 7, 22, 8);
    ctx.fillStyle = '#e8e2d5';
    ctx.fillRect(cx - 10, baseY - 6, 20, 6);
    ctx.fillStyle = '#faf7f0';
    ctx.fillRect(cx - 8, baseY - 6, 12, 2);
    this._drawPixelLine(ctx, cx - 3, baseY - 6, cx + 2, baseY - 1, '#575247', 1);
  }

_getMarbleDeckButtons() {
    const deckY = this.viewH - this.padBot;
    const padSide = 12;
    const gap = 5;
    const totalBtnW = this.viewW - padSide * 2;
    const btnW = Math.floor((totalBtnW - gap * 5) / 6);
    const startX = Math.round((this.viewW - (btnW * 6 + gap * 5)) / 2);
    const btnY = deckY + 34;
    const btnH = Math.min(92, Math.max(54, this.padBot - 58));

    const rects = [];
    for (let i = 0; i < 6; i++) {
      rects.push({
        colIdx: i,
        x: startX + i * (btnW + gap),
        y: btnY,
        w: btnW,
        h: btnH
      });
    }
    return { deckY, rects };
  }

  _drawMarbleControlDeck(ctx) {
    const vw = this.viewW;
    const h = this.padBot;
    const { deckY, rects } = this._getMarbleDeckButtons();

    // 1. Верхний профилированный карниз белого мрамора с тенью над дорогой
    ctx.fillStyle = 'rgba(8, 12, 20, 0.55)';
    ctx.fillRect(0, deckY - 2, vw, 2);
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, deckY, vw, 1);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, deckY + 1, vw, 2);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, deckY + 3, vw, 2);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(0, deckY + 5, vw, 1);

    // 2. Плита белого полированного мрамора
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(0, deckY + 6, vw, h - 6);

    // Мягкие диагональные мраморные прожилки (фиксированный паттерн без ряби)
    const veins = [
      [8, 14, 54, 48],   [46, 44, 92, 98],  [88, 12, 148, 62],
      [138, 58, 198, 126], [176, 16, 242, 74], [228, 68, 294, 142],
      [24, 96, 86, 158], [116, 108, 174, 166], [252, 18, 298, 56]
    ];
    for (const [x0, y0, x1, y1] of veins) {
      if (deckY + y0 >= this.viewH) continue;
      this._drawPixelLine(ctx, x0, deckY + y0, x1, Math.min(this.viewH - 3, deckY + y1), '#e2e8f0', 2);
      this._drawPixelLine(ctx, x0 + 2, deckY + y0, x1 + 2, Math.min(this.viewH - 3, deckY + y1), '#cbd5e1', 1);
    }

    // Внутренняя классическая филёнка плиты с латунными заклёпками по углам
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(5, deckY + 10, vw - 10, 1);
    ctx.fillRect(5, deckY + 10, 1, h - 15);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(5, this.viewH - 5, vw - 10, 1);
    ctx.fillRect(vw - 6, deckY + 10, 1, h - 15);

    for (const [rx, ry] of [[9, deckY + 14], [vw - 12, deckY + 14], [9, this.viewH - 10], [vw - 12, this.viewH - 10]]) {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(rx, ry, 3, 3);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(rx, ry, 2, 2);
    }

    // Выгравированная шапка пульта
    drawPixelText(ctx, 'ПУЛЬТ СТРОЙНАДЗОРА', vw / 2, deckY + 16, '#475569', 1, 'center', '#ffffff');

    // 3. 6 статичных клавиш белого мрамора (не меняются от состояния трещин)
    for (const r of rects) {
      const playable = this._isColPlayable(r.colIdx);
      const pressed = playable && this.columns[r.colIdx] && this.columns[r.colIdx].tapHighlight > 0.14;
      const py = pressed ? 2 : 0;

      // Углублённое гнездо в плите
      ctx.fillStyle = '#475569';
      ctx.fillRect(r.x - 1, r.y - 1, r.w + 2, r.h + 3);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(r.x, r.y + r.h - 2, r.w, 3);

      // Боковой 3D-цоколь клавиши
      ctx.fillStyle = playable ? '#94a3b8' : '#cbd5e1';
      ctx.fillRect(r.x, r.y + py, r.w, r.h - py);

      // Лицевая мраморная грань клавиши
      const faceH = r.h - 4 - py;
      ctx.fillStyle = playable ? '#f8fafc' : '#e2e8f0';
      ctx.fillRect(r.x, r.y + py, r.w, faceH);

      // Светлый скос сверху-слева и тень снизу-справа
      ctx.fillStyle = playable ? '#ffffff' : '#f1f5f9';
      ctx.fillRect(r.x, r.y + py, r.w, 2);
      ctx.fillRect(r.x, r.y + py, 2, faceH);
      ctx.fillStyle = playable ? '#cbd5e1' : '#cbd5e1';
      ctx.fillRect(r.x + r.w - 2, r.y + py + 2, 2, faceH - 2);
      ctx.fillRect(r.x, r.y + py + faceH - 2, r.w, 2);

      // Тонкая декоративная прожилка на самой клавише
      this._drawPixelLine(
        ctx,
        r.x + 4, r.y + py + 8,
        r.x + r.w - 5, r.y + py + Math.min(faceH - 6, 24),
        playable ? '#e2e8f0' : '#d8e0ea', 1
      );

      // Каннелюры мини-колонны и номер 1..6 на клавише
      const cx = Math.round(r.x + r.w / 2);
      const numCol = playable ? '#334155' : '#94a3b8';
      drawPixelText(ctx, String(r.colIdx + 1), cx, r.y + py + Math.round(faceH / 2) - 6, numCol, 2, 'center', playable ? '#ffffff' : null);

      ctx.fillStyle = playable ? '#cbd5e1' : '#d8e0ea';
      ctx.fillRect(r.x + 5, r.y + py + faceH - 9, r.w - 10, 2);
    }

    // Нижняя подпись плиты
    if (h >= 165) {
      drawPixelText(ctx, 'КОЛОННЫ ПОРТИКА МЭИ', vw / 2, this.viewH - 16, '#64748b', 1, 'center', '#ffffff');
    }
  }

  // HUD: слева счёт и рекорд, по центру только таймер, справа допуск и пауза ||
  _drawSkyHUD(ctx) {
    const vw = this.viewW;

    // 1. СЛЕВА: текущий счёт + рекорд
    drawPixelText(ctx, String(this.score), 7, 7, '#ffffff', 2, 'left', '#143359');

    ctx.fillStyle = '#143359';
    ctx.fillRect(7, 22, 7, 7);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(8, 24, 1, 4);
    ctx.fillRect(10, 23, 1, 5);
    ctx.fillRect(12, 24, 1, 4);
    ctx.fillRect(8, 26, 5, 2);
    drawPixelText(ctx, String(this.bestScore), 17, 23, '#fef08a', 1, 'left', '#143359');

    if (this.slowTimer > 0 && this.state === 'playing') {
      drawPixelText(ctx, 'СТРАХОВКА', 7, 32, '#fde047', 1, 'left', '#143359');
    }

    // 2. ПО ЦЕНТРУ: только таймер ММ:СС
    drawPixelText(ctx, formatTimerMMSS(this.runTime), vw / 2, 7, '#ffffff', 2, 'center', '#143359');

    // 3. СПРАВА: допуск ЧП + значок паузы ||
    if (this.rockfallEnabled) {
      const rem = Math.max(0, this.maxIncidents - this.incidents);
      const remStr = String(rem);
      const allowCol = rem === 0 ? '#fca5a5' : '#fde047';
      const numRightX = vw - 18;
      drawPixelText(ctx, remStr, numRightX, 7, allowCol, 2, 'right', '#143359');

      const numW = remStr.length * 12 - 2;
      drawPixelText(ctx, 'ДОПУСК:', numRightX - numW - 3, 10, '#ffffff', 1, 'right', '#143359');
    }

    const px = vw - 13;
    const py = 8;
    ctx.fillStyle = '#143359';
    ctx.fillRect(px - 1, py - 1, 5, 11);
    ctx.fillRect(px + 5, py - 1, 5, 11);
    ctx.fillStyle = '#e2f1ff';
    ctx.fillRect(px, py, 3, 9);
    ctx.fillRect(px + 6, py, 3, 9);
  }
});
