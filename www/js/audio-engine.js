'use strict';

/* Звуковой синтезатор Sega Mega Drive: Yamaha YM2612 + TI SN76489 */
class MegaDriveFMAudio {
  constructor() {
    this.ctx = null;
    this.musicGain = null;
    this.sfxGain = null;

    this.musicEnabled = true;
    this.sfxEnabled = true;
    this.isPlaying = false;
    this.isPaused = false;

    this.trackIndex = 0;
    this.step = 0;
    this.nextTime = 0;
    this.timerId = null;

    this.tracks = [
      this._buildTrack1Avral(),
      this._buildTrack2NightShift(),
      this._buildTrack3Session(),
      this._buildTrack4Laba(),
      this._buildTrack5Kursovaya(),
      this._buildTrack6Diplom(),
      this._buildTrack7DeleteItAll(),
      this._buildTrack8Chugun(),
      this._buildTrack9Malenkiy(),
      this._buildTrack10Solntse(),
      this._buildTrack11Gorod(),
      this._buildTrack12Polka(),
      this._buildTrack13Opasnost(),
      this._buildTrack14Interny()     
    ];
  }

  _m2f(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

// Кривая 9-битного ЦАП YM2612 с характерной ступенькой у нуля («ladder effect»)
  _makeYm2612DacCurve() {
    const n = 1024;
    const curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / (n - 1) - 1;
      const q = Math.round(x * 256) / 256;
      const crossover = q === 0 ? 0 : (q > 0 ? q + 0.014 : q - 0.014);
      curve[i] = Math.max(-1, Math.min(1, crossover));
    }
    return curve;
  }

  // Офлайн-генерация 8-битных PCM-семплов (~16 кГц, выборка с удержанием) для Канала 6 ЦАП YM2612
  _makeYm2612PcmDrum(type) {
    const sr = this.ctx.sampleRate;
    const dacRate = 16000;
    const dur = type === 'gabberkick' ? 0.21 : (type === 'hardkick' ? 0.165 : (type === 'kick' ? 0.125 : 0.105));
    const len = Math.floor(sr * dur);
    const buf = this.ctx.createBuffer(1, len, sr);
    const out = buf.getChannelData(0);

    let phase = 0;
    let heldSample = 0;
    let holdAcc = 0;
    let lfsr = 0x53a9;

    for (let i = 0; i < len; i++) {
      holdAcc += dacRate / sr;
      if (i === 0 || holdAcc >= 1) {
        if (holdAcc >= 1) holdAcc -= 1;
        const t = i / sr;
        let raw = 0;

        if (type === 'gabberkick') {
          const freq = 52 + 460 * Math.exp(-t / 0.014) + 64 * Math.exp(-t / 0.085);
          phase += (2 * Math.PI * freq) / dacRate;
          const env = t < 0.15 ? 1.0 : Math.exp(-(t - 0.15) / 0.035);
          raw = Math.tanh(Math.sin(phase) * 4.4) * env;
        } else if (type === 'hardkick') {
          const freq = 48 + 275 * Math.exp(-t / 0.017) + 46 * Math.exp(-t / 0.065);
          phase += (2 * Math.PI * freq) / dacRate;
          const env = Math.exp(-t / 0.125);
          raw = Math.tanh(Math.sin(phase) * 2.55) * env;
        } else if (type === 'kick') {
          const freq = 42 + 130 * Math.exp(-t / 0.022);
          phase += (2 * Math.PI * freq) / dacRate;
          raw = Math.tanh(Math.sin(phase) * 1.45) * Math.exp(-t / 0.078);
        } else {
          const freq = 145 + 150 * Math.exp(-t / 0.018);
          phase += (2 * Math.PI * freq) / dacRate;
          const fb = ((lfsr & 1) ^ ((lfsr >> 1) & 1));
          lfsr = (lfsr >> 1) | (fb << 14);
          const nz = (lfsr & 1) ? 1 : -1;
          raw = (Math.sin(phase) * 0.68 * Math.exp(-t / 0.042)) + (nz * 0.52 * Math.exp(-t / 0.068));
          raw = Math.max(-1, Math.min(1, raw));
        }

        const u8 = Math.max(0, Math.min(255, Math.round((raw * 0.5 + 0.5) * 255)));
        heldSample = (u8 / 127.5) - 1.0;
      }
      out[i] = heldSample;
    }
    return buf;
  }

  // Истинный 16-битный LFSR-генератор шума Sega SN76489
  _makeSn76489LfsrBuffer(periodic = false) {
    const sr = this.ctx.sampleRate;
    const len = Math.floor(sr * 0.6);
    const buf = this.ctx.createBuffer(1, len, sr);
    const out = buf.getChannelData(0);

    let lfsr = 0x8000;
    const shiftClock = periodic ? 5800 : 13980;
    let acc = 0;
    let bitOut = 1;

    for (let i = 0; i < len; i++) {
      acc += shiftClock / sr;
      while (acc >= 1) {
        acc -= 1;
        const fb = periodic
          ? (lfsr & 1)
          : ((lfsr & 1) ^ ((lfsr >> 3) & 1));
        lfsr = ((lfsr >> 1) | (fb << 15)) & 0xffff;
        if (lfsr === 0) lfsr = 0x8000;
        bitOut = (lfsr & 1) ? 1 : -1;
      }
      out[i] = bitOut;
    }
    return buf;
  }

  unlock() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -16;
        comp.ratio.value = 4;
        comp.connect(this.ctx.destination);

        const ymCurve = this._makeYm2612DacCurve();

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = this.musicEnabled ? 0.22 : 0.0001;
        this.musicGain.connect(comp);

        this.ymBus = this.ctx.createGain();
        this.ymBus.gain.value = 0.95;
        const ymDac = this.ctx.createWaveShaper();
        ymDac.curve = ymCurve;
        const ymLpf = this.ctx.createBiquadFilter();
        ymLpf.type = 'lowpass';
        ymLpf.frequency.value = 13500;
        ymLpf.Q.value = 0.6;
        this.ymBus.connect(ymDac).connect(ymLpf).connect(this.musicGain);

        this.psgBus = this.ctx.createGain();
        this.psgBus.gain.value = 0.85;
        const psgLpf = this.ctx.createBiquadFilter();
        psgLpf.type = 'lowpass';
        psgLpf.frequency.value = 11500;
        this.psgBus.connect(psgLpf).connect(this.musicGain);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = this.sfxEnabled ? 0.56 : 0.0001;
        this.sfxGain.connect(comp);

        this.sfxYmBus = this.ctx.createGain();
        this.sfxYmBus.gain.value = 0.95;
        const sfxYmDac = this.ctx.createWaveShaper();
        sfxYmDac.curve = ymCurve;
        const sfxYmLpf = this.ctx.createBiquadFilter();
        sfxYmLpf.type = 'lowpass';
        sfxYmLpf.frequency.value = 13500;
        sfxYmLpf.Q.value = 0.6;
        this.sfxYmBus.connect(sfxYmDac).connect(sfxYmLpf).connect(this.sfxGain);

        this.sfxPsgBus = this.ctx.createGain();
        this.sfxPsgBus.gain.value = 0.85;
        const sfxPsgLpf = this.ctx.createBiquadFilter();
        sfxPsgLpf.type = 'lowpass';
        sfxPsgLpf.frequency.value = 11500;
        this.sfxPsgBus.connect(sfxPsgLpf).connect(this.sfxGain);

        this.pcmKickBuf = this._makeYm2612PcmDrum('kick');
        this.pcmHardKickBuf = this._makeYm2612PcmDrum('hardkick');
        this.pcmGabberKickBuf = this._makeYm2612PcmDrum('gabberkick');
        this.pcmSnareBuf = this._makeYm2612PcmDrum('snare');
        this.lfsrWhiteBuf = this._makeSn76489LfsrBuffer(false);
        this.lfsrPeriodicBuf = this._makeSn76489LfsrBuffer(true);

        this.lastDacGain = null;
        this.lastPsgNoiseGain = null;
        this.lastSfxDacGain = null;
        this.lastSfxNoiseGain = null;
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    } catch (e) {}
  }

  _prepareSfx(isEasterEgg = false) {
    if (isEasterEgg && this.appMode === 'wallpaper') {
      this.unlock();
      if (!this.ctx || !this.sfxYmBus || !this.sfxPsgBus) return false;
      this.sfxGain.gain.setValueAtTime(0.56, this.ctx.currentTime);
      return true;
    }
    if (!this.sfxEnabled) return false;
    this.unlock();
    if (!this.ctx || !this.sfxYmBus || !this.sfxPsgBus) return false;
    this.sfxGain.gain.setValueAtTime(0.56, this.ctx.currentTime);
    return true;
  }

  setTrack(idx, previewIfStopped = false) {
    this.trackIndex = Math.max(0, Math.min(this.tracks.length - 1, idx));
    this.step = 0;
    this.unlock();
    if (this.ctx) this.nextTime = this.ctx.currentTime + 0.03;
    if (previewIfStopped && this.musicEnabled) this.startMusic();
  }

  setMusicEnabled(v) {
    this.musicEnabled = Boolean(v);
    if (this.ctx && this.musicGain) {
      this.musicGain.gain.setTargetAtTime(
        (this.musicEnabled && !this.isPaused) ? 0.22 : 0.0001,
        this.ctx.currentTime, 0.04
      );
    }
  }

  setSfxEnabled(v) {
    this.sfxEnabled = Boolean(v);
    if (this.ctx && this.sfxGain) {
      this.sfxGain.gain.setTargetAtTime(
        this.sfxEnabled ? 0.56 : 0.0001,
        this.ctx.currentTime, 0.02
      );
    }
  }

  setPaused(p) {
    this.isPaused = Boolean(p);
    if (this.ctx && this.musicGain) {
      this.musicGain.gain.setTargetAtTime(
        (this.musicEnabled && !this.isPaused) ? 0.22 : 0.0001,
        this.ctx.currentTime, 0.05
      );
    }
  }

  startMusic() {
    this.unlock();
    if (!this.ctx) return;
    if (this.isPlaying) {
      this.setPaused(false);
      return;
    }
    this.isPlaying = true;
    this.isPaused = false;
    this.step = 0;
    this.nextTime = this.ctx.currentTime + 0.05;
    this.setMusicEnabled(this.musicEnabled);
    if (this.timerId) clearInterval(this.timerId);
    this.timerId = setInterval(() => this._tick(), 22);
  }

  stopMusic() {
    this.isPlaying = false;
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  _tick() {
    if (!this.ctx || !this.isPlaying) return;
    const tr = this.tracks[this.trackIndex];
    const stepDur = 60 / tr.bpm / 4;
    const totalSteps = tr.steps || 256;
    while (this.nextTime < this.ctx.currentTime + 0.11) {
      if (!this.isPaused && this.musicEnabled) {
        this._playStep(tr, this.step % totalSteps, this.nextTime, stepDur);
      }
      this.nextTime += stepDur;
      this.step = (this.step + 1) % totalSteps;
    }
  }

  _ym2612Mul(r) {
    if (!r || r < 0.75) return 0.5;
    return Math.min(15, Math.max(1, Math.round(r)));
  }

  _applyPsg4BitEnvelope(gainParam, time, dur, peakVol) {
    const steps = [0, 1, 2, 4, 7, 11, 15];
    const dt = Math.max(0.010, dur / (steps.length - 1));
    for (let i = 0; i < steps.length; i++) {
      const att = steps[i];
      const level = att >= 15 ? 0.0001 : peakVol * Math.pow(10, -(att * 2) / 20);
      gainParam.setValueAtTime(level, time + i * dt);
    }
  }

  _fm(time, freq, dur, cfg, note = null, destBus = null) {
    const outBus = destBus || this.ymBus;
    if (!this.ctx || !outBus) return;
    try {
      const mul1 = this._ym2612Mul((note && note.ratio !== undefined) ? note.ratio : (cfg.ratio || 2));
      const idx = (note && note.idx !== undefined) ? note.idx : (cfg.idx || 2.0);
      const dt1 = (note && note.dt1 !== undefined) ? note.dt1 : (cfg.dt1 || 0);
      const slide = (note && note.slide) ? note.slide : 0;
      const slideDur = (note && note.slideDur) ? note.slideDur : Math.min(0.06, dur * 0.65);
      const startFreq = slide ? freq * slide : freq;

      const useCascade = (note && note.alg === 'cascade') || cfg.alg === 'cascade' || cfg.cType === 'sawtooth';
      const mul2 = this._ym2612Mul(
        (note && note.ratio2 !== undefined) ? note.ratio2 : (cfg.ratio2 || (cfg.cType === 'sawtooth' ? 1 : mul1 * 2))
      );

      const car = this.ctx.createOscillator();
      const mod1 = this.ctx.createOscillator();
      const mGain1 = this.ctx.createGain();
      const amp = this.ctx.createGain();

      car.type = 'sine';
      mod1.type = 'sine';

      car.frequency.setValueAtTime(startFreq, time);
      mod1.frequency.setValueAtTime(startFreq * mul1, time);
      if (slide) {
        const sEnd = time + slideDur;
        car.frequency.exponentialRampToValueAtTime(freq, sEnd);
        mod1.frequency.exponentialRampToValueAtTime(freq * mul1, sEnd);
      }

      mGain1.gain.setValueAtTime(freq * idx, time);
      mGain1.gain.exponentialRampToValueAtTime(
        Math.max(1, freq * (cfg.idxSus || 0.3)),
        time + (cfg.idxDec || 0.09)
      );

      let mod2 = null;
      if (useCascade) {
        mod2 = this.ctx.createOscillator();
        const mGain2 = this.ctx.createGain();
        mod2.type = 'sine';
        mod2.frequency.setValueAtTime(startFreq * mul2, time);
        if (slide) {
          mod2.frequency.exponentialRampToValueAtTime(freq * mul2, time + slideDur);
        }
        mGain2.gain.setValueAtTime(freq * idx * 0.85, time);
        mGain2.gain.exponentialRampToValueAtTime(Math.max(1, freq * 0.25), time + (cfg.idxDec || 0.08));
        mod2.connect(mGain2).connect(mod1.frequency);
      }

      let car2 = null;
      if (dt1 > 0) {
        car.detune.setValueAtTime(-dt1, time);
        car2 = this.ctx.createOscillator();
        car2.type = 'sine';
        car2.frequency.setValueAtTime(startFreq, time);
        if (slide) {
          car2.frequency.exponentialRampToValueAtTime(freq, time + slideDur);
        }
        car2.detune.setValueAtTime(dt1, time);
        mod1.connect(mGain1);
        mGain1.connect(car.frequency);
        mGain1.connect(car2.frequency);
        car.connect(amp);
        car2.connect(amp);
      } else {
        mod1.connect(mGain1).connect(car.frequency);
        car.connect(amp);
      }

      const v = (cfg.vol || 0.14) * (car2 ? 0.62 : 1.0);
      amp.gain.setValueAtTime(0.0001, time);
      amp.gain.linearRampToValueAtTime(v, time + 0.004);
      amp.gain.exponentialRampToValueAtTime(v * 0.52, time + Math.min(dur * 0.5, 0.10));
      amp.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.025);

      amp.connect(outBus);

      const stopAt = time + dur + 0.04;
      car.start(time);
      mod1.start(time);
      car.stop(stopAt);
      mod1.stop(stopAt);
      if (mod2) { mod2.start(time); mod2.stop(stopAt); }
      if (car2) { car2.start(time); car2.stop(stopAt); }
    } catch (e) {}
  }

  _psgTone(time, freq, dur, vol = 0.055, destBus = null, endFreq = null) {
    const outBus = destBus || this.psgBus;
    if (!this.ctx || !outBus || freq < 110) return;
    try {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, time);

      if (endFreq && endFreq >= 110) {
        const vblankSteps = Math.max(2, Math.round(dur * 60));
        for (let s = 1; s <= vblankSteps; s++) {
          const k = s / vblankSteps;
          const fStep = freq * Math.pow(endFreq / freq, k);
          osc.frequency.setValueAtTime(fStep, time + (s / vblankSteps) * dur);
        }
      }

      this._applyPsg4BitEnvelope(g.gain, time, dur, vol);
      osc.connect(g).connect(outBus);
      osc.start(time);
      osc.stop(time + dur + 0.02);
    } catch (e) {}
  }

  _playYm2612DacPcm(buffer, time, vol, destBus = null, rate = 1.0, maxDur = null) {
    const outBus = destBus || this.ymBus;
    const isSfx = (outBus === this.sfxYmBus);
    if (!this.ctx || !outBus || !buffer) return;
    try {
      const prev = isSfx ? this.lastSfxDacGain : this.lastDacGain;
      if (prev) prev.gain.setValueAtTime(0.0001, time);

      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      src.playbackRate.setValueAtTime(rate, time);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol, time);
      if (maxDur) {
        g.gain.setValueAtTime(0.0001, time + maxDur);
      }
      src.connect(g).connect(outBus);
      src.start(time);
      if (maxDur) src.stop(time + maxDur + 0.01);

      if (isSfx) this.lastSfxDacGain = g;
      else this.lastDacGain = g;
    } catch (e) {}
  }

  _playPsgNoise(periodic, time, dur, vol, rate = 1.0, destBus = null) {
    const outBus = destBus || this.psgBus;
    const isSfx = (outBus === this.sfxPsgBus);
    if (!this.ctx || !outBus) return;
    const buf = periodic ? this.lfsrPeriodicBuf : this.lfsrWhiteBuf;
    if (!buf) return;
    try {
      const prev = isSfx ? this.lastSfxNoiseGain : this.lastPsgNoiseGain;
      if (prev) prev.gain.setValueAtTime(0.0001, time);

      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.playbackRate.setValueAtTime(rate, time);
      const g = this.ctx.createGain();
      this._applyPsg4BitEnvelope(g.gain, time, dur, vol);
      src.connect(g).connect(outBus);
      src.start(time);
      src.stop(time + dur + 0.02);

      if (isSfx) this.lastSfxNoiseGain = g;
      else this.lastPsgNoiseGain = g;
    } catch (e) {}
  }

  _drum(type, time, rate = 1.0) {
    if (!this.ctx || !this.musicGain) return;
    if (type === 'gabberkick') {
      this._playYm2612DacPcm(this.pcmGabberKickBuf, time, 0.37, null, rate);
    } else if (type === 'hardkick') {
      this._playYm2612DacPcm(this.pcmHardKickBuf, time, 0.34);
    } else if (type === 'kick') {
      this._playYm2612DacPcm(this.pcmKickBuf, time, 0.33);
    } else if (type === 'snare') {
      this._playYm2612DacPcm(this.pcmSnareBuf, time, 0.25);
      this._playPsgNoise(false, time, 0.085, 0.085, 0.95);
    } else if (type === 'openhat') {
      this._playPsgNoise(false, time, 0.08, 0.068, 1.35);
    } else if (type === 'hat') {
      this._playPsgNoise(false, time, 0.028, 0.048, 1.5);
    } else if (type === 'psgbuzz') {
      this._playPsgNoise(true, time, 0.075, 0.062, 0.85);
    }
  }

  _playStep(tr, step, time, stepDur) {
    const s16 = step % 16;
    const b = tr.bass[step];
    if (b) this._fm(time, this._m2f(b.n), b.d * stepDur * 0.88, tr.bassCfg, b);

    const l = tr.lead[step];
    if (l) this._fm(time, this._m2f(l.n), l.d * stepDur * 0.92, tr.leadCfg, l);

    if (tr.psgChords && tr.psgChords[step]) {
      const pc = tr.psgChords[step];
      const cVol = pc.vol || 0.042;
      for (let i = 0; i < Math.min(3, pc.notes.length); i++) {
        this._psgTone(time, this._m2f(pc.notes[i]), pc.d * stepDur, cVol);
      }
    } else {
      const a = tr.arp[step];
      if (a) {
        const arpFreq = this._m2f(a.n);
        const arpDur = a.d * stepDur;
        this._psgTone(time, arpFreq, arpDur, tr.psgArpOnly ? 0.064 : 0.036);
        if (!tr.psgArpOnly && tr.arpCfg) {
          this._fm(time, arpFreq, arpDur, tr.arpCfg, a);
        }
      }
    }

    const dr = tr.drums(s16, step);
    if (dr.gabberkick) this._drum('gabberkick', time, typeof dr.gabberkick === 'number' ? dr.gabberkick : 1.0);
    if (dr.hardkick) this._drum('hardkick', time);
    if (dr.kick) this._drum('kick', time);
    if (dr.snare) this._drum('snare', time);
    if (dr.psgbuzz) this._drum('psgbuzz', time);
    if (dr.openhat) this._drum('openhat', time);
    if (dr.hat) this._drum('hat', time);
  }

  /* ===================================================================
     ВСЕ ЗВУКОВЫЕ ЭФФЕКТЫ (SFX) ЧЕРЕЗ СВЯЗКУ YM2612 + SN76489
     =================================================================== */
  playUiClick() {
    const nowMs = performance.now();
    if (this._lastUiClickMs && nowMs - this._lastUiClickMs < 35) return;
    this._lastUiClickMs = nowMs;
    if (!this._prepareSfx(true)) return;
    const now = this.ctx.currentTime;
    this._psgTone(now, 760, 0.035, 0.11, this.sfxPsgBus, 510);
    this._playPsgNoise(false, now, 0.016, 0.045, 1.6, this.sfxPsgBus);
  }

  playCuteSqueak() {
    if (!this._prepareSfx(true)) return;
    const now = this.ctx.currentTime;
    const sqCfg = { ratio: 2, idx: 1.5, idxSus: 0.22, idxDec: 0.065, vol: 0.24 };
    this._fm(now,         1580, 0.065, sqCfg, { slide: 0.62, slideDur: 0.058 }, this.sfxYmBus);
    this._fm(now + 0.075, 1940, 0.080, sqCfg, { slide: 0.64, slideDur: 0.068 }, this.sfxYmBus);
    this._psgTone(now + 0.08, 1940, 0.065, 0.055, this.sfxPsgBus);
  }

  playCartCheer() {
    if (!this._prepareSfx(true)) return;
    const now = this.ctx.currentTime;
    this._playYm2612DacPcm(this.pcmKickBuf, now, 0.28, this.sfxYmBus, 1.05);
    this._playYm2612DacPcm(this.pcmSnareBuf, now + 0.22, 0.22, this.sfxYmBus, 1.1);

    const notes = [523.25, 659.25, 783.99, 880.0, 1046.5];
    const psgHarm = [392.0, 523.25, 659.25, 659.25, 783.99];
    const brassCfg = { ratio: 2, ratio2: 1, alg: 'cascade', dt1: 8, idx: 2.5, idxSus: 0.45, idxDec: 0.09, vol: 0.17 };

    notes.forEach((f, i) => {
      const t = now + i * 0.078;
      const d = i === notes.length - 1 ? 0.18 : 0.072;
      this._fm(t, f, d, brassCfg, null, this.sfxYmBus);
      this._psgTone(t, psgHarm[i], d, 0.065, this.sfxPsgBus);
    });
  }

  playFootstep() {
    if (!this.sfxEnabled || !this.ctx || !this.sfxYmBus || !this.sfxPsgBus) return;
    const now = this.ctx.currentTime;
    this._playYm2612DacPcm(this.pcmKickBuf, now, 0.13, this.sfxYmBus, 1.45 + Math.random() * 0.28, 0.032);
    this._playPsgNoise(false, now, 0.022, 0.032, 1.55, this.sfxPsgBus);
  }

  playCrackWarn(urgent = false) {
    if (!this._prepareSfx(false)) return;
    const now = this.ctx.currentTime;
    this._playPsgNoise(false, now, 0.065, urgent ? 0.15 : 0.10, urgent ? 1.35 : 0.82, this.sfxPsgBus);
    this._fm(
      now, urgent ? 410 : 235, 0.05,
      { ratio: 7, idx: 4.4, idxSus: 0.2, idxDec: 0.04, vol: urgent ? 0.15 : 0.10 },
      null, this.sfxYmBus
    );
    if (urgent) {
      this._psgTone(now, 920, 0.035, 0.095, this.sfxPsgBus);
      this._psgTone(now + 0.036, 660, 0.045, 0.095, this.sfxPsgBus);
    }
  }

  playHammerRepair() {
    if (!this._prepareSfx(false)) return;
    const now = this.ctx.currentTime;
    this._fm(
      now, 430, 0.045,
      { ratio: 7, ratio2: 11, alg: 'cascade', idx: 5.2, idxSus: 0.15, idxDec: 0.035, vol: 0.22 },
      null, this.sfxYmBus
    );
    this._playPsgNoise(false, now, 0.03, 0.075, 1.6, this.sfxPsgBus);

    [587.33, 880].forEach((f, i) => {
      const t = now + 0.022 + i * 0.046;
      this._fm(t, f, 0.11, { ratio: 2, idx: 2.1, idxSus: 0.35, idxDec: 0.08, vol: 0.24 }, null, this.sfxYmBus);
      this._psgTone(t, f, 0.09, 0.055, this.sfxPsgBus);
    });
  }

  playHelmetDeflect() {
    if (!this._prepareSfx(false)) return;
    const now = this.ctx.currentTime;
    [1318.5, 1975.5].forEach((f, i) => {
      const t = now + i * 0.032;
      this._fm(
        t, f * 0.78, 0.10,
        { ratio: 4, ratio2: 9, alg: 'cascade', idx: 3.8, idxSus: 0.25, idxDec: 0.06, vol: 0.26 },
        { slide: 1.28, slideDur: 0.08 },
        this.sfxYmBus
      );
      this._psgTone(t, f, 0.075, 0.06, this.sfxPsgBus, f * 0.76);
    });
  }

  playRockThud() {
    if (!this._prepareSfx(false)) return;
    const now = this.ctx.currentTime;
    this._playYm2612DacPcm(this.pcmHardKickBuf, now, 0.38, this.sfxYmBus, 0.74);
    this._fm(
      now, 46, 0.19,
      { ratio: 2, ratio2: 3, alg: 'cascade', idx: 5.0, idxSus: 0.4, idxDec: 0.12, vol: 0.30 },
      { slide: 2.8, slideDur: 0.15 },
      this.sfxYmBus
    );
    this._playPsgNoise(true, now, 0.13, 0.09, 0.55, this.sfxPsgBus);
  }

  playTapIntact() {
    if (!this._prepareSfx(false)) return;
    const now = this.ctx.currentTime;
    this._fm(
      now, 170, 0.048,
      { ratio: 3, idx: 2.2, idxSus: 0.15, idxDec: 0.035, vol: 0.15 },
      { slide: 1.65, slideDur: 0.04 },
      this.sfxYmBus
    );
  }

  playBonusPickup() {
    if (!this._prepareSfx(false)) return;
    const now = this.ctx.currentTime;
    const bonusCfg = { ratio: 2, dt1: 9, idx: 2.6, idxSus: 0.4, idxDec: 0.09, vol: 0.18 };
    [587.33, 739.99, 880, 1174.66, 1479.98].forEach((f, i) => {
      const t = now + i * 0.046;
      this._fm(t, f, 0.12, bonusCfg, null, this.sfxYmBus);
      this._psgTone(t, f, 0.10, 0.075, this.sfxPsgBus);
    });
  }

  playStampThud() {
    if (!this._prepareSfx(false)) return;
    const now = this.ctx.currentTime;
    this._playYm2612DacPcm(this.pcmHardKickBuf, now, 0.46, this.sfxYmBus, 0.86);
    this._fm(
      now, 44, 0.14,
      { ratio: 1, idx: 3.2, idxSus: 0.25, idxDec: 0.09, vol: 0.36 },
      { slide: 3.8, slideDur: 0.11 },
      this.sfxYmBus
    );
    this._playPsgNoise(false, now, 0.045, 0.09, 1.15, this.sfxPsgBus);
  }

  playRoofCollapse() {
    this.stopMusic();
    if (!this._prepareSfx(false)) return;
    const now = this.ctx.currentTime;

    const hits = [
      [0.02, 0.95, 0.42], [0.15, 0.80, 0.45], [0.31, 0.68, 0.46],
      [0.52, 0.58, 0.42], [0.78, 0.48, 0.36]
    ];
    for (const [off, rate, vol] of hits) {
      this._playYm2612DacPcm(this.pcmHardKickBuf, now + off, vol, this.sfxYmBus, rate);
    }

    this._playPsgNoise(false, now + 0.04, 1.05, 0.19, 0.65, this.sfxPsgBus);
    this._playPsgNoise(true,  now + 1.08, 0.95, 0.14, 0.45, this.sfxPsgBus);
    this._fm(
      now + 0.05, 48, 1.15,
      { ratio: 1, ratio2: 3, alg: 'cascade', idx: 5.2, idxSus: 0.6, idxDec: 0.7, vol: 0.28 },
      { slide: 1.9, slideDur: 0.85 },
      this.sfxYmBus
    );

    const failBrass = { ratio: 1, ratio2: 2, alg: 'cascade', dt1: 10, idx: 3.4, idxSus: 0.75, idxDec: 0.24, vol: 0.20 };
    [293.66, 261.63, 233.08, 220.0].forEach((f, i) => {
      const t = now + 1.1 + i * 0.17;
      const d = i === 3 ? 0.46 : 0.34;
      this._fm(t, f, d, failBrass, null, this.sfxYmBus);
      this._psgTone(t, f, d * 0.85, 0.055, this.sfxPsgBus);
    });
  }
}
