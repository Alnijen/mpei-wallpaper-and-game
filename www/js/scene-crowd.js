'use strict';

/* Прохожие, велосипедисты/самокатчики, девушка в розовом и компания с тележкой */
extendClass(MpeiDesktopWallpaper, class {
_ensurePersonTraits(p) {
    if (p.traitsReady) return;
    p.traitsReady = true;
    p.isFemale = Math.random() < 0.48;

    const femH = [-1, 0, 0, 1];
    const maleH = [0, 0, 1, 1, 2];
    p.tall = p.isFemale
      ? femH[Math.floor(Math.random() * femH.length)]
      : maleH[Math.floor(Math.random() * maleH.length)];

    const hairCols = ['#241a14', '#4a3222', '#78350f', '#b45309', '#d97706', '#eab308'];
    p.hairCol = hairCols[Math.floor(Math.random() * hairCols.length)];
    p.hairStyle = p.isFemale ? Math.floor(Math.random() * 4) : Math.floor(Math.random() * 3);
    p.hatRoll = Math.random();
    p.springSkirtRoll = Math.random();
    p.summerSkirtRoll = Math.random();

    const springTops = ['#38bdf8', '#60a5fa', '#34d399', '#a78bfa', '#fb923c', '#d6c7b2', '#94a3b8', '#2dd4bf', '#818cf8', '#f472b6'];
    const summerTops = ['#f8fafc', '#bae6fd', '#a7f3d0', '#fef08a', '#fbcfe8', '#ddd6fe', '#fed7aa', '#93c5fd', '#bbf7d0', '#fca5a5', '#e2e8f0'];

    if (p.isFemale) {
      const femWarm = p.kind === 'smoker'
        ? ['#881337', '#581c87', '#9a5b32', '#115e59', '#1e3a8a', '#7f1d1d']
        : ['#be185d', '#e11d48', '#7e22ce', '#0284c7', '#c28e5c', '#0d9488', '#4f46e5', '#b49b82'];
      p.warmCoat = Math.random() < 0.78 ? femWarm[Math.floor(Math.random() * femWarm.length)] : p.coat;
      p.springCoat = springTops[Math.floor(Math.random() * springTops.length)];
      p.summerTop = summerTops[Math.floor(Math.random() * summerTops.length)];

      const femHats = ['#f43f5e', '#fef3c7', '#a855f7', '#1f2937', '#d97706'];
      p.hat = femHats[Math.floor(Math.random() * femHats.length)];

      const skirts = ['#1e293b', '#334155', '#4c1d95', '#7f1d1d', '#3f3f46', '#0369a1'];
      const sumSkirts = ['#38bdf8', '#f472b6', '#f8fafc', '#a78bfa', '#334155', '#fb7185'];
      const pants = ['#334155', '#3b4c63', '#475569', '#1e3a5f', '#64748b'];
      const sumPants = ['#60a5fa', '#93c5fd', '#cbd5e1', '#475569', '#d6c7b2'];
      p.skirtCol = skirts[Math.floor(Math.random() * skirts.length)];
      p.summerSkirtCol = sumSkirts[Math.floor(Math.random() * sumSkirts.length)];
      p.pantsCol = pants[Math.floor(Math.random() * pants.length)];
      p.summerPantsCol = sumPants[Math.floor(Math.random() * sumPants.length)];
      p.hasBackpack = Math.random() < 0.25;
    } else {
      const maleWarm = ['#b91c1c', '#1e3a8a', '#166534', '#7c2d12', '#334155', '#0f766e', '#475569', '#8c7a65', '#2563eb'];
      p.warmCoat = Math.random() < 0.5 ? maleWarm[Math.floor(Math.random() * maleWarm.length)] : p.coat;
      p.springCoat = springTops[Math.floor(Math.random() * springTops.length)];
      p.summerTop = summerTops[Math.floor(Math.random() * summerTops.length)];

      const mPants = ['#334155', '#3b4c63', '#1e293b', '#475569'];
      const mSumPants = ['#475569', '#64748b', '#94a3b8', '#3b4c63', '#a8a29e'];
      p.pantsCol = mPants[Math.floor(Math.random() * mPants.length)];
      p.summerPantsCol = mSumPants[Math.floor(Math.random() * mSumPants.length)];
      p.hasBackpack = Math.random() < 0.48;
    }

    const baseLeg = p.tall >= 2 ? 4 : (p.tall <= -1 ? 2 : 3);
    const torsoH = p.tall >= 1 ? 5 : 4;
    p.cigOffsetY = -(baseLeg + torsoH + 1);
  }

  _drawStudentPerson(ctx, p) {
    this._ensurePersonTraits(p);

    const isPanic = p.kind === 'panic' || p.mode === 'fleeing' || p.mode === 'panicRun';
const x = Math.round(p.x + (isPanic ? 0 : (p.danceSwayX || 0)));
const groundY = Math.round(p.y);
const y = Math.round(p.y + (isPanic ? 0 : (p.jumpOffsetY || 0)));
    const dir = p.dir >= 0 ? 1 : -1;
    const sName = this.season;
    const isSummer = sName === 'summer';
    const isSpring = sName === 'spring';
    const isWinter = sName === 'winter';

    const isSmoking = p.mode === 'smoking';
    const isBoardHold = (p.mode === 'boardBus' || p.mode === 'boardTram' || p.mode === 'boardTramBot') && p.boardDelay > 0;
    const isWaiting = p.mode === 'waitCrossTop' || p.mode === 'waitCrossBot' || p.mode === 'waitTransit' || p.mode === 'waitTransitBot' || isBoardHold || p.crossPaused;
    const isFleeing = p.mode === 'fleeing' || p.mode === 'panicRun';
    const isStunned = (p.dazeTimer && p.dazeTimer > 0) || (p.stunTimer && p.stunTimer > 0);
    const s = (isSmoking || isWaiting || isStunned) ? 0 : Math.sin(p.phase);

    const inArchPassage = p.y < 265.5 && p.kind !== 'panic';
    if (inArchPassage) {
      ctx.save();
      ctx.beginPath();
      for (const ax of ARCH_XS) {
        ctx.rect(ax - 8, 231, 16, 34);
      }
      ctx.rect(-500, 265, 2000, 120);
      ctx.clip();
      if (p.y < 261.5) {
        ctx.globalAlpha = Math.max(0.1, (p.y - 257.5) / 4);
      }
    }

    const baseLeg = p.tall >= 2 ? 4 : (p.tall <= -1 ? 2 : 3);
    const torsoH = p.tall >= 1 ? 5 : 4;
    const legTopY = y - baseLeg;
    const torsoTopY = legTopY - torsoH;
    const headY = torsoTopY - 2;
    const crownY = headY - 1;

    // Сезонный выбор одежды: весной и летом девушки ходят и в штанах/джинсах, и в юбках
    const topCol = isSummer ? p.summerTop : (isSpring ? p.springCoat : p.warmCoat);
    const femWearSkirt = p.isFemale && (
      isSummer ? (p.summerSkirtRoll < 0.52) :
      isSpring ? (p.springSkirtRoll < 0.45) :
      (!isWinter && p.springSkirtRoll < 0.30)
    );

    let legCol;
    if (p.isFemale) {
      if (femWearSkirt) {
        legCol = isSummer ? '#e5b88b' : '#27272a';
      } else {
        legCol = isSummer ? p.summerPantsCol : p.pantsCol;
      }
    } else {
      legCol = isSummer ? p.summerPantsCol : p.pantsCol;
    }

    ctx.fillStyle = 'rgba(20, 30, 48, 0.28)';
ctx.fillRect(p.isFemale ? x - 1 : x - 2, groundY, p.isFemale ? 3 : 5, 1);

    let lx = x - 1, lh = baseLeg;
    let rx = x + 1, rh = baseLeg;
    if (s > 0.35) {
      if (!p.isFemale) lx = x - 2;
      rh = Math.max(1, baseLeg - 1);
    } else if (s < -0.35) {
      lh = Math.max(1, baseLeg - 1);
      if (!p.isFemale) rx = x + 2;
    }

    ctx.fillStyle = legCol;
    ctx.fillRect(lx, legTopY, 1, lh);
    ctx.fillRect(rx, legTopY, 1, rh);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(lx, legTopY + lh - 1, 1, 1);
    ctx.fillRect(rx, legTopY + rh - 1, 1, 1);

    if (!isFleeing && p.hasBackpack) {
      ctx.fillStyle = '#1e293b';
      const bpX = p.isFemale ? (dir > 0 ? x - 2 : x + 2) : (dir > 0 ? x - 3 : x + 2);
      ctx.fillRect(bpX, torsoTopY + 1, 1, 3);
    }

    // Корпус одинаковой аккуратной ширины с ногами у девушек (3px) и 5px у мужчин
    if (p.isFemale) {
      if (femWearSkirt) {
        const waistH = Math.max(2, torsoH - 2);
        const skirtH = torsoH - waistH;
        ctx.fillStyle = topCol;
        ctx.fillRect(x - 1, torsoTopY, 3, waistH);
        ctx.fillStyle = isSummer ? p.summerSkirtCol : p.skirtCol;
        ctx.fillRect(x - 1, torsoTopY + waistH, 3, skirtH);
      } else if (isSummer || isSpring) {
        // Короткая весенняя куртка/летняя блузка + верх брюк/джинсов
        const topH = Math.max(2, torsoH - 1);
        ctx.fillStyle = topCol;
        ctx.fillRect(x - 1, torsoTopY, 3, topH);
        ctx.fillStyle = legCol;
        ctx.fillRect(x - 1, torsoTopY + topH, 3, torsoH - topH);
      } else {
        ctx.fillStyle = topCol;
        ctx.fillRect(x - 1, torsoTopY, 3, torsoH);
      }
    } else {
      ctx.fillStyle = topCol;
      ctx.fillRect(x - 2, torsoTopY, 5, torsoH);
    }

    if (isFleeing) {
      const wave = Math.sin(p.phase * 1.4) > 0 ? -1 : 0;
      ctx.fillStyle = topCol;
      const armL = p.isFemale ? x - 2 : x - 3;
      const armR = p.isFemale ? x + 2 : x + 3;
      ctx.fillRect(armL, torsoTopY - 2 + wave, 1, 3);
      ctx.fillRect(armR, torsoTopY - 2 - wave, 1, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x - 1, crownY - 7, 3, 6);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x, crownY - 6, 1, 3);
      ctx.fillRect(x, crownY - 2, 1, 1);
    }

    // Шапка по сезону и разнообразные причёски
    const wearHat = isWinter
      ? (p.hatRoll < 0.90)
      : ((sName === 'autumn' || this.isPrecip) ? (p.hatRoll < 0.62) : (p.hatRoll < 0.14));

    ctx.fillStyle = '#fbd3a8';
    ctx.fillRect(x - 1, headY, 3, 2);

    ctx.fillStyle = wearHat ? p.hat : p.hairCol;
    ctx.fillRect(x - 1, crownY, 3, 1);

    ctx.fillStyle = p.hairCol;
    const backX = dir > 0 ? x - 2 : x + 2;
    const templeX = dir > 0 ? x - 1 : x + 1;

    if (p.isFemale) {
      if (p.hairStyle === 0) {
        // 0: Длинные прямые волосы ниже плеч
        ctx.fillRect(backX, headY, 1, 3);
        if (!wearHat) ctx.fillRect(templeX, headY, 1, 1);
      } else if (p.hairStyle === 1) {
        // 1: Конский хвостик сзади
        if (!wearHat) {
          ctx.fillRect(backX, crownY, 1, 2);
          ctx.fillRect(backX - dir, headY + 1, 1, 2);
        } else {
          ctx.fillRect(backX, headY + 1, 1, 2);
        }
      } else if (p.hairStyle === 2) {
        // 2: Короткое каре до шеи
        ctx.fillRect(backX, headY, 1, 2);
        if (!wearHat) ctx.fillRect(templeX, headY, 1, 2);
      } else {
        // 3: Высокий пучок на макушке
        if (!wearHat) {
          ctx.fillRect(x - dir, crownY - 1, 2, 1);
          ctx.fillRect(templeX, headY, 1, 1);
        } else {
          ctx.fillRect(backX, headY, 1, 2);
        }
      }
    } else if (!wearHat) {
      if (p.hairStyle === 0) {
        // 0: Короткая классика
        ctx.fillRect(templeX, headY, 1, 1);
      } else if (p.hairStyle === 1) {
        // 1: Стрижка с чёлкой вперёд
        ctx.fillRect(x + dir * 2, crownY, 1, 1);
        ctx.fillRect(templeX, headY, 1, 1);
      } else {
        // 2: Объёмная удлинённая стрижка
        ctx.fillRect(x - 1, crownY - 1, 2, 1);
        ctx.fillRect(backX, headY, 1, 2);
      }
    }

    if (isStunned) {
      for (let k = 0; k < 3; k++) {
        const ang = this.time * 7 + k * 2.09;
        const sx = x + Math.round(Math.cos(ang) * 4);
        const sy = crownY - 2 + Math.round(Math.sin(ang) * 1.3);
        ctx.fillStyle = k === 0 ? '#ffffff' : '#fde047';
        ctx.fillRect(sx, sy, 1, 1);
      }
    } else if (isSmoking) {
      const cigY = headY + 1;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x + dir * 2, cigY, 1, 1);
      ctx.fillStyle = p.puffGlow > 0 ? '#fde047' : '#ff5e14';
      ctx.fillRect(x + dir * 3, cigY, 1, 1);
    }

    if (!isFleeing && !isStunned && this.isPrecip && !isWinter) {
      if (p.hasUmbrella === undefined) {
        p.hasUmbrella = Math.random() < 0.78;
        const uCols = ['#1e293b', '#dc2626', '#2563eb', '#6d28d9', '#0f766e', '#be185d', '#334155'];
        p.umbCol = uCols[Math.floor(Math.random() * uCols.length)];
      }
      if (p.hasUmbrella) {
        const stemX = x + (p.isFemale ? 0 : dir);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(stemX, crownY - 1, 1, 4);
        ctx.fillStyle = p.umbCol;
        ctx.fillRect(x - 4, crownY - 1, 9, 1);
        ctx.fillRect(x - 3, crownY - 2, 7, 1);
        ctx.fillRect(x - 1, crownY - 3, 3, 1);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
        ctx.fillRect(x - 2, crownY - 2, 2, 1);
      }
    }

    if (inArchPassage) {
      ctx.restore();
    }
  }

_spawnSidewalkRider() {
    const fromLeft = Math.random() < 0.5;
    const rideType = Math.random() < 0.55 ? 'scooter' : 'bike';
    const coats = ['#2563eb', '#dc2626', '#16a34a', '#7c2d12', '#334155', '#0f766e'];
    const scooterCols = ['#facc15', '#a855f7', '#38bdf8', '#94a3b8']; // жёлтый, фиолетовый, голубой, серебристый
    const bikeCols = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#e2e8f0'];

    this.people.push({
      kind: 'rider',
      isRider: true,
      rideType,
      vehicleCol: rideType === 'scooter'
        ? scooterCols[Math.floor(Math.random() * scooterCols.length)]
        : bikeCols[Math.floor(Math.random() * bikeCols.length)],
      x: fromLeft ? (-this.padX - 22) : (W + this.padX + 22),
      y: 289.9 + Math.random() * 1.1,
      dir: fromLeft ? 1 : -1,
      speed: rideType === 'bike' ? (46 + Math.random() * 12) : (42 + Math.random() * 11),
      coat: coats[Math.floor(Math.random() * coats.length)],
      hat: '#1f2937',
      phase: Math.random() * 6
    });
  }

  _drawRiderPerson(ctx, p) {
    this._ensurePersonTraits(p);

    const x = Math.round(p.x);
    const y = Math.round(p.y);
    const dir = p.dir >= 0 ? 1 : -1;
    const isSummer = this.season === 'summer';
    const isSpring = this.season === 'spring';
    const isStunned = (p.dazeTimer && p.dazeTimer > 0) || (p.stunTimer && p.stunTimer > 0);

    const topCol = isSummer ? p.summerTop : (isSpring ? p.springCoat : p.warmCoat);
    const legCol = isSummer ? p.summerPantsCol : p.pantsCol;

    if (p.rideType === 'scooter') {
      // 1. ЭЛЕКТРОСАМОКАТ (дека, колёса, рулевая стойка с цветным акцентом и фарой)
      ctx.fillStyle = 'rgba(20, 30, 48, 0.30)';
      ctx.fillRect(x - 4, y, 9, 1);

      // Колёса 2x2 и дека
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x - 4, y - 2, 2, 2);
      ctx.fillRect(x + 3, y - 2, 2, 2);
      ctx.fillStyle = '#334155';
      ctx.fillRect(x - 3, y - 2, 6, 1);
      ctx.fillStyle = p.vehicleCol;
      ctx.fillRect(x - 2, y - 2, 4, 1);

      // Рулевая стойка спереди
      const stemX = dir > 0 ? x + 3 : x - 3;
      ctx.fillStyle = '#334155';
      ctx.fillRect(stemX, y - 9, 1, 7);
      ctx.fillStyle = p.vehicleCol;
      ctx.fillRect(stemX, y - 7, 1, 3);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(stemX - 1, y - 9, 2, 1);

      // Фара и задний стоп-сигнал самоката
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(stemX + dir, y - 8, 1, 1);
      if (this.isNight) {
        ctx.fillStyle = 'rgba(254, 240, 138, 0.24)';
        ctx.fillRect(dir > 0 ? stemX + 1 : stemX - 5, y - 8, 5, 2);
      }
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(dir > 0 ? x - 4 : x + 4, y - 2, 1, 1);

      // Всадник стоя на деке
      const standY = y - 2;
      const baseLeg = p.tall >= 2 ? 4 : 3;
      const torsoH = p.tall >= 1 ? 5 : 4;
      const legTopY = standY - baseLeg;
      const torsoTopY = legTopY - torsoH;
      const headY = torsoTopY - 2;
      const crownY = headY - 1;

      ctx.fillStyle = legCol;
      ctx.fillRect(x - 1, legTopY, 2, baseLeg);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x - 1, standY - 1, 2, 1);

      if (p.hasBackpack) {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(dir > 0 ? x - 2 : x + 2, torsoTopY + 1, 1, 3);
      }

      ctx.fillStyle = topCol;
      ctx.fillRect(x - 1, torsoTopY, 3, torsoH);
      // Рука к рулю
      ctx.fillRect(dir > 0 ? x + 2 : x - 2, y - 9, 1, 1);

      ctx.fillStyle = '#fbd3a8';
      ctx.fillRect(x - 1, headY, 3, 2);
      const wearHat = this.isPrecip || p.hatRoll < 0.28;
      ctx.fillStyle = wearHat ? p.hat : p.hairCol;
      ctx.fillRect(x - 1, crownY, 3, 1);
      if (p.isFemale) {
        ctx.fillStyle = p.hairCol;
        ctx.fillRect(dir > 0 ? x - 2 : x + 2, headY, 1, 2);
        ctx.fillRect(dir > 0 ? x - 3 : x + 3, headY + 1, 1, 1);
      }

      if (isStunned) {
        for (let k = 0; k < 3; k++) {
          const ang = this.time * 7 + k * 2.09;
          ctx.fillStyle = k === 0 ? '#ffffff' : '#fde047';
          ctx.fillRect(x + Math.round(Math.cos(ang) * 4), crownY - 2 + Math.round(Math.sin(ang) * 1.3), 1, 1);
        }
      }

if (p.fleeingOnRide || p.kind === 'panic') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x - 1, crownY - 7, 3, 6);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x, crownY - 6, 1, 3);
      ctx.fillRect(x, crownY - 2, 1, 1);
    }

    } else {
      // 2. ВЕЛОСИПЕД (два колеса 4x4 со спицами, цветная рама, седло, руль и педалирование)
      ctx.fillStyle = 'rgba(20, 30, 48, 0.30)';
      ctx.fillRect(x - 6, y, 13, 1);

      for (const wx of [x - 6, x + 3]) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(wx + 1, y - 4, 2, 1);
        ctx.fillRect(wx + 1, y - 1, 2, 1);
        ctx.fillRect(wx, y - 3, 1, 2);
        ctx.fillRect(wx + 3, y - 3, 1, 2);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(wx + 1, y - 3, 2, 2);
      }

      // Рама велосипеда
      const rearHubX = dir > 0 ? x - 4 : x + 4;
      const frontHubX = dir > 0 ? x + 4 : x - 4;
      const seatX = x - dir;
      const headTubeX = x + dir * 3;
      this._drawPixelLine(ctx, rearHubX, y - 2, x, y - 2, p.vehicleCol, 1);
      this._drawPixelLine(ctx, rearHubX, y - 2, seatX, y - 6, p.vehicleCol, 1);
      this._drawPixelLine(ctx, x, y - 2, headTubeX, y - 5, p.vehicleCol, 1);
      this._drawPixelLine(ctx, seatX, y - 5, headTubeX, y - 5, p.vehicleCol, 1);
      this._drawPixelLine(ctx, headTubeX, y - 6, frontHubX, y - 2, '#64748b', 1);

      // Седло, руль и ночной фонарик
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(seatX - 1, y - 6, 2, 1);
      ctx.fillRect(headTubeX - (dir > 0 ? 1 : 0), y - 7, 2, 1);
      if (this.isNight) {
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(headTubeX + dir, y - 6, 1, 1);
      }

      // Велосипедист в седле с анимацией педалей
      const pedal = isStunned ? 0 : Math.round(Math.sin(p.phase));
      ctx.fillStyle = legCol;
      ctx.fillRect(x - 1, y - 5, 2, 3 + (pedal > 0 ? 1 : 0));
      ctx.fillRect(x, y - 5, 1, 3 + (pedal < 0 ? 1 : 0));

      const torsoH = 4;
      const torsoTopY = y - 6 - torsoH;
      const headY = torsoTopY - 2;
      const crownY = headY - 1;

      if (p.hasBackpack) {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(seatX - dir * 2, torsoTopY + 1, 1, 3);
      }

      ctx.fillStyle = topCol;
      ctx.fillRect(seatX - 1, torsoTopY, 3, torsoH);
      this._drawPixelLine(ctx, seatX + dir, torsoTopY + 1, headTubeX, y - 7, topCol, 1);

      ctx.fillStyle = '#fbd3a8';
      ctx.fillRect(seatX - 1 + dir, headY, 3, 2);
      const wearHelmet = p.hatRoll < 0.38 || this.isPrecip;
      ctx.fillStyle = wearHelmet ? p.hat : p.hairCol;
      ctx.fillRect(seatX - 1 + dir, crownY, 3, 1);
      if (p.isFemale) {
        ctx.fillStyle = p.hairCol;
        ctx.fillRect(dir > 0 ? seatX - 1 : seatX + 2, headY, 1, 2);
      }

      if (isStunned) {
        for (let k = 0; k < 3; k++) {
          const ang = this.time * 7 + k * 2.09;
          ctx.fillStyle = k === 0 ? '#ffffff' : '#fde047';
          ctx.fillRect(seatX + Math.round(Math.cos(ang) * 4), crownY - 2 + Math.round(Math.sin(ang) * 1.3), 1, 1);
        }
      }

if (p.fleeingOnRide || p.kind === 'panic') {
      const hx = seatX + dir;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(hx - 1, crownY - 7, 3, 6);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(hx, crownY - 6, 1, 3);
      ctx.fillRect(hx, crownY - 2, 1, 1);
    }

    }
  }

_drawDroppedVehicle(ctx, dv) {
    const x = Math.round(dv.x);
    const y = Math.round(dv.y);
    const dir = dv.dir >= 0 ? 1 : -1;

    if (dv.rideType === 'scooter') {
      // Упавший на бок электросамокат (наклонённая дека и рулевая стойка на земле)
      ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
      ctx.fillRect(x - 5, y - 1, 12, 2);

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x - dir * 4, y - 2, 2, 2);
      ctx.fillRect(x + dir * 2, y - 1, 2, 2);

      this._drawPixelLine(ctx, x - dir * 3, y - 2, x + dir * 2, y - 1, '#334155', 1);
      ctx.fillStyle = dv.vehicleCol;
      ctx.fillRect(Math.min(x - dir * 2, x + dir), y - 2, 3, 1);

      // Поваленная диагонально рулевая стойка и руль на плитке
      this._drawPixelLine(ctx, x + dir * 2, y - 2, x + dir * 7, y, '#475569', 1);
      ctx.fillStyle = dv.vehicleCol;
      ctx.fillRect(x + dir * 4, y - 1, 2, 1);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x + dir * 7, y - 1, 1, 3);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(x + dir * 6, y, 1, 1);
    } else {
      // Брошенный плашмя на бок велосипед (сплюснутые в перспективе колёса и рама)
      ctx.fillStyle = 'rgba(15, 23, 42, 0.26)';
      ctx.fillRect(x - 6, y - 2, 13, 3);

      for (const [wx, wy] of [[x - 6, y - 2], [x + 2, y - 1]]) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(wx, wy, 4, 2);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(wx + 1, wy, 2, 1);
      }

      this._drawPixelLine(ctx, x - 4, y - 1, x - dir, y - 3, dv.vehicleCol, 1);
      this._drawPixelLine(ctx, x - dir, y - 3, x + 3, y - 1, dv.vehicleCol, 1);
      this._drawPixelLine(ctx, x - 4, y - 1, x + 1, y - 1, dv.vehicleCol, 1);

      // Седло и лежащий руль
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x - dir - 1, y - 3, 2, 1);
      ctx.fillStyle = '#475569';
      ctx.fillRect(x + dir * 3, y - 3, 1, 3);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x + dir * 3 - 1, y - 3, 3, 1);
    }
  }

_fleePinkGirl(fromX = null, fromY = null) {
    const g = this.pinkGirl;
    if (g.fleeing) return;
    if (fromX !== null && fromY !== null) {
      g.x = fromX;
      g.y = fromY;
    } else if (g.joinedCart && !g.visible) {
      return; // сейчас внутри корпуса МЭИ или за кадром вместе с компанией
    }
    g.visible = true;
    g.fleeing = true;
    g.squeakTimer = 0;
    g.jumpVy = -38;
    g.fleeVx = -(36 + Math.random() * 24);
    g.fleeVy = 54 + Math.random() * 26;
    g.phase = 0;
  }

  _updatePinkGirl(dt) {
    const g = this.pinkGirl;
    if (g.squeakTimer > 0) {
      g.squeakTimer = Math.max(0, g.squeakTimer - dt);
      g.heartY -= 12 * dt;
    }
    if (g.jumpY < 0 || g.jumpVy < 0) {
      g.jumpVy += 260 * dt;
      g.jumpY += g.jumpVy * dt;
      if (g.jumpY >= 0) {
        g.jumpY = 0;
        g.jumpVy = 0;
      }
    }
    if (g.fleeing) {
      g.phase = (g.phase || 0) + dt * 18;
      g.x += g.fleeVx * dt;
      g.y += g.fleeVy * dt;
    }
  }

  _drawPinkGirl(ctx, customState = null) {
    const g = this.pinkGirl;
    const drawX = customState ? customState.x : g.x;
    const drawY = customState ? customState.y : g.y;
    const isWalking = customState ? Boolean(customState.moving) : false;
    const walkPhase = customState ? (customState.phase || 0) : (g.phase || 0);
    const isDancing = customState ? Boolean(customState.dancing) : false;
    const danceTime = customState ? (customState.danceTime || 0) : 0;
    const danceJump = customState ? (customState.jumpOffsetY || 0) : 0;
    const clipArch  = customState ? (drawY < 265.5) : false;

    if (!customState && g.fleeing && (g.y > H + 28 || g.x < -this.padX - 40 || g.x > W + this.padX + 40)) {
      g.visible = false;
      return;
    }

    g.x = drawX;
    g.y = drawY;
    g.visible = drawY >= 260 && drawX >= -this.padX - 10 && drawX <= W + this.padX + 10;

    if (clipArch) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(ARCH_XS[0] - 8, 231, 16, 34);
      ctx.rect(-500, 265, 2000, 120);
      ctx.clip();
      if (drawY < 261.5) {
        ctx.globalAlpha = Math.max(0.1, (drawY - 257.5) / 4);
      }
    }

    const x = Math.round(drawX);
    const groundY = Math.round(drawY);
    const y = Math.round(drawY + g.jumpY + danceJump);
    const isWinter = this.season === 'winter';
    const isSummer = this.season === 'summer';
    const isFleeing = !customState && Boolean(g.fleeing);
    const happy = !isFleeing && g.squeakTimer > 0;

    // Тень на плитке / дороге
    ctx.fillStyle = 'rgba(20, 30, 48, 0.28)';
    ctx.fillRect(x - 1, groundY, 3, 1);

    // Ножки и обувь (с анимацией шага вместе с ребятами или бега при панике)
    const s = (isFleeing || isWalking) ? Math.sin(walkPhase) : 0;
    const lh = s < -0.35 ? 2 : 3;
    const rh = s > 0.35 ? 2 : 3;

    ctx.fillStyle = isSummer ? '#e5b88b' : '#27272a';
    ctx.fillRect(x - 1, y - 3, 1, lh);
    ctx.fillRect(x + 1, y - 3, 1, rh);
    ctx.fillStyle = '#831843';
    ctx.fillRect(x - 1, y - 4 + lh, 1, 1);
    ctx.fillRect(x + 1, y - 4 + rh, 1, 1);

    // Розовый наряд (пальто зимой, жакет и юбка в тёплые сезоны; девушка в розовом никогда не курит!)
    ctx.fillStyle = '#ec4899';
    ctx.fillRect(x - 1, y - 7, 3, 2);
    ctx.fillStyle = isWinter ? '#ec4899' : '#f472b6';
    ctx.fillRect(x - 1, y - 5, 3, 2);
    ctx.fillStyle = '#fbcfe8';
    ctx.fillRect(x, y - 7, 1, 1);

    if (isFleeing) {
      const wave = Math.sin(walkPhase * 1.4) > 0 ? -1 : 0;
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(x - 2, y - 9 + wave, 1, 3);
      ctx.fillRect(x + 2, y - 9 - wave, 1, 3);
    } else if (isDancing) {
      const pose = Math.floor(danceTime * 6.5 + 2) % 4;
      const lUp = (pose === 0 || pose === 2);
      const rUp = (pose === 1 || pose === 2 || pose === 3);
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(x - 2, lUp ? y - 9 : y - 6, 1, 2);
      ctx.fillRect(x + 2, rUp ? y - 9 : y - 6, 1, 2);
      ctx.fillStyle = '#fbd3a8';
      ctx.fillRect(x - 2, lUp ? y - 10 : y - 4, 1, 1);
      ctx.fillRect(x + 2, rUp ? y - 10 : y - 4, 1, 1);
    } else if (happy) {
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(x - 2, y - 8, 1, 2);
      ctx.fillRect(x + 2, y - 8, 1, 2);
    }

    // Голова, светло-каштановые волосы (шатенка) и розовый бантик/шапочка
    const hairMain = '#8f5d38';
    const hairLight = '#a97148';
    ctx.fillStyle = '#fbd3a8';
    ctx.fillRect(x - 1, y - 9, 3, 2);
    ctx.fillStyle = hairMain;
    ctx.fillRect(x - 2, y - 9, 1, 3);
    ctx.fillRect(x + 2, y - 9, 1, 3);
    ctx.fillStyle = hairLight;
    ctx.fillRect(x - 2, y - 9, 1, 1);
    ctx.fillStyle = isWinter ? '#f9a8d4' : hairLight;
    ctx.fillRect(x - 1, y - 10, 3, 1);
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(x + 1, y - 10, 1, 1);

    if (isFleeing) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x - 1, y - 17, 3, 6);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x, y - 16, 1, 3);
      ctx.fillRect(x, y - 12, 1, 1);
    } else if (!happy && !isDancing && this.isPrecip && !isWinter) {
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(x, y - 11, 1, 4);
      ctx.fillStyle = '#ec4899';
      ctx.fillRect(x - 4, y - 11, 9, 1);
      ctx.fillRect(x - 3, y - 12, 7, 1);
      ctx.fillRect(x - 1, y - 13, 3, 1);
      ctx.fillStyle = '#fbcfe8';
      ctx.fillRect(x - 2, y - 12, 2, 1);
    }

    if (happy) {
      const hx = x - 2;
      const hy = Math.round(g.heartY);
      ctx.fillStyle = '#fb7185';
      ctx.fillRect(hx, hy, 2, 2);
      ctx.fillRect(hx + 3, hy, 2, 2);
      ctx.fillRect(hx + 1, hy + 1, 3, 2);
      ctx.fillRect(hx + 2, hy + 3, 1, 1);
    }

    if (clipArch) {
      ctx.restore();
    }
  }

  /* ===================================================================
     ГРУППА СТУДЕНТОВ С ТЕЛЕЖКОЙ, ДЕВУШКОЙ В РОЗОВОМ И ПЕРЕКУРОМ У ЛАВОЧЕК
     =================================================================== */
  _getCartWaypoints(dir) {
    const offX = Math.min(-48, -this.padX - 48);
    const pts = [
      { x: offX, y: 290.6 },
      { x: 186,  y: 290.6 },
      { x: 236,  y: 276.0 },
      { x: 236,  y: 253.0 }
    ];
    return dir === 1 ? pts : pts.slice().reverse();
  }

  _evalCartPath(pts, s) {
    let rem = s;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const seg = Math.hypot(b.x - a.x, b.y - a.y);
      if (rem <= seg || i === pts.length - 2) {
        const t = seg > 0 ? Math.max(0, Math.min(1, rem / seg)) : 0;
        return {
          x: a.x + (b.x - a.x) * t,
          y: a.y + (b.y - a.y) * t,
          dx: (b.x - a.x) / (seg || 1),
          dy: (b.y - a.y) / (seg || 1)
        };
      }
      rem -= seg;
    }
    const last = pts[pts.length - 1];
    return { x: last.x, y: last.y, dx: 1, dy: 0 };
  }

  _getCartTotalLen(pts) {
    let len = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      len += Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
    }
    return len;
  }

  _getAllCartHumans(cg) {
    const arr = [];
    if (cg.puller) arr.push(cg.puller);
    if (cg.escorts && cg.escorts.length) arr.push(...cg.escorts);
    if (cg.dismountedGirl) arr.push(cg.dismountedGirl);
    if (cg.pinkMember) arr.push(cg.pinkMember);
    return arr;
  }

  _isInsideCartGroup(px, py) {
    if (!this.cartGroup) return false;
    if (this.appMode === 'game' && (this.state === 'collapsing' || this.state === 'gameover' || this.state === 'paused')) {
      return false;
    }
    const cg = this.cartGroup;
    const hitBox = (cx, cy, hw, topH) => (
      cy >= 261 &&
      cx >= -this.padX - 8 && cx <= W + this.padX + 8 &&
      px >= cx - hw && px <= cx + hw &&
      py >= cy - topH && py <= cy + 4
    );

    if (cg.smokeBreak && cg.smokeBreak.active) {
      const pts = this._getCartWaypoints(cg.dir);
      const totalLen = this._getCartTotalLen(pts);
      if (cg.cartDist >= 0 && cg.cartDist <= totalLen) {
        const cPos = this._evalCartPath(pts, cg.cartDist);
        if (hitBox(cPos.x, cPos.y, 10, cg.cargoType === 'desks' ? 20 : 10)) return true;
      }
      for (const m of this._getAllCartHumans(cg)) {
        if (!m.isPink && m.y >= 261 && hitBox(m.x, m.y, 6, m.carriesFlag ? 20 : 14)) return true;
      }
      return false;
    }

    const pts = this._getCartWaypoints(cg.dir);
    const totalLen = this._getCartTotalLen(pts);
    const isVis = (s) => s >= 0 && s <= totalLen;

    if (cg.puller && isVis(cg.dist)) {
      const pPos = this._evalCartPath(pts, cg.dist);
      if (hitBox(pPos.x, pPos.y, 6, 14)) return true;
    }

    if (isVis(cg.cartDist)) {
      const cPos = this._evalCartPath(pts, cg.cartDist);
      if (hitBox(cPos.x, cPos.y, 10, cg.cargoType === 'desks' ? 20 : 13)) return true;
    }

    for (const esc of cg.escorts) {
      const es = cg.dist - esc.lag;
      if (!isVis(es)) continue;
      const ePos = this._evalCartPath(pts, es);
      const archNarrow = Math.max(0, Math.min(1, (ePos.y - 268) / 8));
      if (hitBox(ePos.x, ePos.y + esc.latY * archNarrow, 6, esc.carriesFlag ? 20 : 14)) return true;
    }
    return false;
  }

  _triggerCartDance() {
    if (!this.cartGroup) return;
    const cg = this.cartGroup;
    const alreadyFresh = cg.danceTimer > 1.45;
    cg.danceTimer = 2.0;
    if (cg.danceTime === undefined) cg.danceTime = 0;

    if (!alreadyFresh) {
      this._getAllCartHumans(cg).forEach((m, idx) => {
        m.danceMode = Math.random() < 0.52 ? 'jump' : 'groove';
        m.danceSeed = idx * 1.4 + Math.random() * 1.2;
      });

      if (this.audio) {
        this.audio.appMode = this.appMode;
        this.audio.playCartCheer();
      }
    }
  }

  _makeLabPersonObj(forceBlue = null, idx = 0, dir = 1) {
    const isBlue = forceBlue !== null ? forceBlue : (Math.random() < 0.46);
    const labCol = isBlue
      ? (Math.random() < 0.5 ? '#2563eb' : '#1d4ed8')
      : (Math.random() < 0.5 ? '#f8fafc' : '#e2e8f0');
    const p = {
      kind: 'ped',
      mode: 'walk',
      coat: labCol,
      hat: '#1f2937',
      phase: Math.random() * 6,
      x: 0,
      y: 290,
      walkY: 282,
      exitDir: -1,
      targetX: -this.padX - 24,
      enterArch: false,
      danceMode: idx % 2 === 0 ? 'jump' : 'groove',
      danceSeed: idx * 1.3 + Math.random(),
      jumpOffsetY: 0,
      danceSwayX: 0,
      dir
    };
    this._ensurePersonTraits(p);
    p.warmCoat = labCol;
    p.springCoat = labCol;
    p.summerTop = labCol;
    p.springSkirtRoll = 0.99;
    p.summerSkirtRoll = 0.99;
    p.pantsCol = '#1e293b';
    p.summerPantsCol = '#334155';
    p.hatRoll = 0.99;
    p.hasUmbrella = false;
    return p;
  }

  _spawnCartGroup() {
    const dir = this.nextCartDir; // 1 = слева в арку; -1 = из арки налево
    this.nextCartDir *= -1;

    // В 10% случаев тележка едет вообще без людей (пустая или с конструкцией из парт)
    if (Math.random() < 0.10) {
      const cargoType = Math.random() < 0.48 ? 'desks' : 'empty';
      this.cartGroup = {
        dir,
        soloCart: true,
        dist: 0,
        cartLag: 0,
        cartDist: 0,
        speed: 22 + Math.random() * 5,
        cargoType,
        danceTimer: 0,
        danceTime: 0,
        puller: null,
        girlLabCoat: '#f8fafc',
        dismountedGirl: null,
        pinkMember: null,
        willSmokeAtBenches: false,
        smokeBreak: null,
        maxLag: 4,
        escorts: []
      };
      return;
    }

    const cargoType = Math.random() < 0.48 ? 'desks' : 'girl';
    const cartLag = cargoType === 'desks' ? 12 : 10;
    const hasFlag = Math.random() < 0.55;
    const escortCount = 2 + Math.floor(Math.random() * 4);
    const baseLag = cargoType === 'desks' ? 8 : 5;
    const escorts = [];

    let curLag = baseLag + Math.random() * 3;
    for (let i = 0; i < escortCount; i++) {
      const isLast = (i === escortCount - 1);
      const member = this._makeLabPersonObj(i % 2 === 1 ? true : null, i + 1, dir);
      const latSlots = [-1.9, 0.8, -1.3, 0.5, -1.6];
      escorts.push(Object.assign(member, {
        lag: curLag,
        latY: latSlots[i % latSlots.length] + (Math.random() - 0.5) * 0.4,
        carriesFlag: isLast && hasFlag
      }));
      curLag += 6 + Math.random() * 5;
    }

    let pinkMember = null;
    if (this.pinkGirl.joinedCart && !this.pinkGirl.fleeing) {
      const pinkLag = Math.min(curLag - 2, baseLag + 4);
      pinkMember = {
        isPink: true,
        lag: pinkLag,
        latY: -1.5,
        x: 0,
        y: 290,
        phase: Math.random() * 6,
        moving: true,
        danceMode: 'jump',
        danceSeed: 2.3,
        jumpOffsetY: 0,
        danceSwayX: 0,
        dir
      };
    }

    // Событие перекура у лавочек перед входом — в 25% заходов слева в арку
    const willSmokeAtBenches = (dir === 1) && this.pinkGirl.joinedCart && (Math.random() < 0.25);

    this.cartGroup = {
      dir,
      soloCart: false,
      dist: 0,
      cartLag,
      cartDist: -cartLag,
      speed: cargoType === 'desks' ? (20 + Math.random() * 3) : (22 + Math.random() * 4),
      cargoType,
      danceTimer: 0,
      danceTime: 0,
      puller: this._makeLabPersonObj(Math.random() < 0.4, 0, dir),
      girlLabCoat: Math.random() < 0.38 ? '#2563eb' : '#f8fafc',
      dismountedGirl: null,
      pinkMember,
      willSmokeAtBenches,
      smokeBreak: null,
      maxLag: Math.max(curLag, pinkMember ? pinkMember.lag + 4 : 0),
      escorts
    };
  }

  _startCartSmokeBreak(cg, pts) {
    const benchSpots = [
      { x: 190, y: 274 }, { x: 196, y: 275 },
      { x: 188, y: 279 }, { x: 195, y: 280 },
      { x: 186, y: 284 }, { x: 193, y: 285 },
      { x: 199, y: 282 }, { x: 202, y: 277 }
    ];
    const centerHubX = 194;

    const initPos = (m, lagVal, latVal) => {
      const pos = this._evalCartPath(pts, Math.max(0, cg.dist - lagVal));
      const archNarrow = Math.max(0, Math.min(1, (pos.y - 268) / 8));
      m.x = pos.x;
      m.y = pos.y + latVal * archNarrow;
    };

    if (cg.puller) initPos(cg.puller, 0, 0);
    for (const esc of cg.escorts) initPos(esc, esc.lag, esc.latY);
    if (cg.pinkMember) initPos(cg.pinkMember, cg.pinkMember.lag, cg.pinkMember.latY);

    // Если в тележке ехала каштановая девушка — она спрыгивает постоять с друзьями и 100% НЕ курит!
    if (cg.cargoType === 'girl') {
      const cPos = this._evalCartPath(pts, Math.max(0, cg.cartDist));
      const g = this._makeLabPersonObj(cg.girlLabCoat === '#2563eb', 7, 1);
      g.isFemale = true;
      g.tall = -1;
      g.hairCol = '#6e3f24';
      g.hairStyle = 0;
      g.hasBackpack = false;
      g.x = cPos.x;
      g.y = cPos.y + 1;
      cg.dismountedGirl = g;
      cg.cargoType = 'empty';
    }

    // Сигареты (~50%) только у тянущего и сопровождающих; обе девушки (в розовом и с тележки) — 100% без сигарет
    const canSmokePool = (cg.puller ? [cg.puller] : []).concat(cg.escorts);
    const shuffledIdx = canSmokePool.map((_, idx) => idx);
    for (let i = shuffledIdx.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = shuffledIdx[i]; shuffledIdx[i] = shuffledIdx[j]; shuffledIdx[j] = t;
    }
    const targetSmokers = Math.max(1, Math.round(canSmokePool.length * 0.5));
    const smokerSet = new Set(shuffledIdx.slice(0, targetSmokers));

    const labHumans = canSmokePool.slice();
    if (cg.dismountedGirl) labHumans.push(cg.dismountedGirl);

    labHumans.forEach((m, idx) => {
      const sp = benchSpots[idx % benchSpots.length];
      m.benchX = sp.x + (Math.random() - 0.5) * 2.4;
      m.benchY = sp.y + (Math.random() - 0.5) * 1.4;
      m.benchFaceDir = centerHubX >= m.benchX ? 1 : -1;
      m.subState = 'toBench';
      m.doesSmoke = (m !== cg.dismountedGirl) && smokerSet.has(idx);
      m.puffTimer = 0.35 + Math.random() * 0.9;
      m.puffGlow = 0;
    });

    if (cg.pinkMember) {
      const sp = benchSpots[labHumans.length % benchSpots.length];
      cg.pinkMember.benchX = sp.x + 1;
      cg.pinkMember.benchY = sp.y;
      cg.pinkMember.benchFaceDir = -1;
      cg.pinkMember.subState = 'toBench';
      cg.pinkMember.doesSmoke = false; // 100% без сигареты
    }

    cg.smokeBreak = {
      active: true,
      phase: 'smoking',
      timer: 8.5 + Math.random() * 2.5
    };
  }

  _updateCartGroup(dt) {
    const isGameOverState = (this.appMode === 'game' && (this.state === 'collapsing' || this.state === 'gameover'));
    if (isGameOverState) {
      if (this.cartGroup) this._scatterCartGroupOnPanic();
      return;
    }

    if (!this.cartGroup) {
      this.nextCartTimer -= dt;
      if (this.nextCartTimer <= 0 && this.maxPeds > 0) {
        this._spawnCartGroup();
        this.nextCartTimer = 60 + Math.random() * 60;
      }
      return;
    }

    const cg = this.cartGroup;
    const pts = this._getCartWaypoints(cg.dir);
    const totalLen = this._getCartTotalLen(pts);

    // Пауза на 2 секунды для танца и радостных прыжков при нажатии
    if (cg.danceTimer > 0) {
      cg.danceTimer = Math.max(0, cg.danceTimer - dt);
      cg.danceTime += dt;

      for (const m of this._getAllCartHumans(cg)) {
        m.phase = (m.phase || 0) + dt * 15;
        const seed = m.danceSeed || 0;
        if (m.danceMode === 'jump') {
          m.jumpOffsetY = -Math.round(Math.abs(Math.sin(cg.danceTime * 12 + seed)) * 2.4);
          m.danceSwayX = 0;
        } else {
          m.jumpOffsetY = -Math.round(Math.abs(Math.sin(cg.danceTime * 10 + seed)) * 1.3);
          m.danceSwayX = Math.round(Math.sin(cg.danceTime * 5.5 + seed) * 1.1);
        }
      }

      if (cg.danceTimer <= 0) {
        for (const m of this._getAllCartHumans(cg)) {
          m.jumpOffsetY = 0;
          m.danceSwayX = 0;
        }
      }
      return;
    }

    // При первом появлении именно компании ребят (не одиночной тележки) девушка в розовом уходит с ними
    if (!cg.soloCart && !this.pinkGirl.joinedCart && !this.pinkGirl.fleeing && cg.dir === 1) {
      const pPosNow = this._evalCartPath(pts, cg.dist);
      if (pPosNow.x >= 186) {
        this.pinkGirl.joinedCart = true;
        this.pinkGirl.jumpVy = -36;
        cg.pinkMember = {
          isPink: true,
          joiningRun: true,
          lag: Math.min(cg.maxLag - 1, 13),
          latY: -1.5,
          x: this.pinkGirl.x,
          y: this.pinkGirl.y,
          phase: 0,
          moving: true,
          danceMode: 'jump',
          danceSeed: 2.3,
          jumpOffsetY: 0,
          danceSwayX: 0,
          dir: 1
        };
        cg.maxLag = Math.max(cg.maxLag, cg.pinkMember.lag + 4);
      }
    }

    if (cg.willSmokeAtBenches && !cg.smokeBreak) {
      const pPosNow = this._evalCartPath(pts, cg.dist);
      if (pPosNow.x >= 182) {
        this._startCartSmokeBreak(cg, pts);
      }
    }

    if (cg.smokeBreak && cg.smokeBreak.active) {
      cg.cartDist += (cg.speed + 2) * dt;

      const sb = cg.smokeBreak;
      const allMembers = this._getAllCartHumans(cg);

      if (sb.phase === 'smoking') {
        sb.timer -= dt;
        for (const m of allMembers) {
          if (m.subState === 'toBench') {
            const dx = m.benchX - m.x;
            const dy = m.benchY - m.y;
            const d = Math.hypot(dx, dy);
            if (d < 1.8) {
              m.x = m.benchX;
              m.y = m.benchY;
              m.subState = 'atBench';
              m.dir = m.benchFaceDir;
              m.moving = false;
              if (!m.isPink) m.mode = m.doesSmoke ? 'smoking' : 'waitTransit';
            } else {
              m.x += (dx / d) * 28 * dt;
              m.y += (dy / d) * 28 * dt;
              m.dir = dx >= 0 ? 1 : -1;
              m.phase = (m.phase || 0) + dt * 9.5;
              m.moving = true;
              if (!m.isPink) m.mode = 'walk';
            }
          } else {
            m.moving = false;
            if (!m.isPink && m.doesSmoke) {
              m.mode = 'smoking';
              m.puffTimer -= dt;
              if (m.puffTimer <= 0) {
                m.puffTimer = 0.8 + Math.random() * 1.15;
                m.puffGlow = 0.28;
                this.puffs.push(new DustPuff(
                  m.x + m.dir * 3, m.y + (m.cigOffsetY || -8),
                  3.2 + Math.random() * 3.5, -9 - Math.random() * 5,
                  2, 1.0 + Math.random() * 0.45, '#b8c2cc'
                ));
              }
              if (m.puffGlow > 0) m.puffGlow = Math.max(0, m.puffGlow - dt);
            }
          }
        }

        if (sb.timer <= 0) {
          sb.phase = 'followingCart';
          allMembers.forEach((m, idx) => {
            m.subState = 'toArchDoor';
            m.archDelay = idx * 0.16;
            m.puffGlow = 0;
            if (!m.isPink) m.mode = 'waitTransit';
          });
        }
      } else {
        let everyoneInside = (cg.cartDist > totalLen + 6);
        for (const m of allMembers) {
          if (m.subState === 'done') continue;
          everyoneInside = false;

          if (m.archDelay > 0) {
            m.archDelay -= dt;
            m.moving = false;
            continue;
          }

          m.phase = (m.phase || 0) + dt * 9.5;
          m.moving = true;
          if (!m.isPink) m.mode = 'walk';

          if (m.subState === 'toArchDoor') {
            const targetX = ARCH_XS[0] + ((m.danceSeed || 0) % 2 - 1) * 1.5;
            const targetY = 268.5;
            const dx = targetX - m.x;
            const dy = targetY - m.y;
            const d = Math.hypot(dx, dy);
            if (d < 2.0) {
              m.x = targetX;
              m.y = targetY;
              m.subState = 'intoArch';
            } else {
              m.x += (dx / d) * 27 * dt;
              m.y += (dy / d) * 27 * dt;
              m.dir = dx >= 0 ? 1 : -1;
            }
          } else if (m.subState === 'intoArch') {
            m.y -= 25 * dt;
            if (m.y <= 256) {
              m.subState = 'done';
              if (m.isPink) this.pinkGirl.visible = false;
            }
          }
        }

        if (everyoneInside) {
          this.pinkGirl.visible = false;
          this.cartGroup = null;
        }
      }
      return;
    }

    cg.dist += cg.speed * dt;
    cg.cartDist = cg.dist - cg.cartLag;
    if (cg.puller) cg.puller.phase += dt * 8.5;
    for (const esc of cg.escorts) esc.phase += dt * 8.5;

    if (cg.pinkMember) {
      cg.pinkMember.phase += dt * 9.0;
      if (cg.pinkMember.joiningRun) {
        const targetPos = this._evalCartPath(pts, Math.max(0, cg.dist - cg.pinkMember.lag));
        const archNarrow = Math.max(0, Math.min(1, (targetPos.y - 268) / 8));
        const tx = targetPos.x;
        const ty = targetPos.y + cg.pinkMember.latY * archNarrow;
        const dx = tx - cg.pinkMember.x;
        const dy = ty - cg.pinkMember.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 2.4) {
          cg.pinkMember.joiningRun = false;
        } else {
          const catchSp = cg.speed + 15;
          cg.pinkMember.x += (dx / dist) * catchSp * dt;
          cg.pinkMember.y += (dy / dist) * catchSp * dt;
          cg.pinkMember.moving = true;
        }
      }
    }

    if (cg.dist - (cg.maxLag + 8) > totalLen) {
      if (cg.pinkMember) this.pinkGirl.visible = false;
      this.cartGroup = null;
    }
  }

  _pushCartGroupItems(ctx, items) {
    const cg = this.cartGroup;
    const pts = this._getCartWaypoints(cg.dir);
    const totalLen = this._getCartTotalLen(pts);
    const isVisibleS = (s) => s >= 0 && s <= totalLen;
    const isDancing = cg.danceTimer > 0;

    if (cg.soloCart && this.pinkGirl.joinedCart && !this.pinkGirl.fleeing) {
      this.pinkGirl.visible = false;
    }

    if (cg.smokeBreak && cg.smokeBreak.active) {
      if (isVisibleS(cg.cartDist)) {
        const cPos = this._evalCartPath(pts, cg.cartDist);
        items.push({
          y: cPos.y,
          fn: () => this._drawWoodenCartAndRider(ctx, cPos, cPos, false, cg)
        });
      }

      const labList = (cg.puller ? [cg.puller] : []).concat(cg.escorts);
      if (cg.dismountedGirl) labList.push(cg.dismountedGirl);

      for (const m of labList) {
        if (m.subState === 'done') continue;
        const drawDir = (isDancing && m.danceMode === 'groove' && !m.carriesFlag)
          ? (Math.sin(cg.danceTime * 5.5 + (m.danceSeed || 0)) >= 0 ? 1 : -1)
          : m.dir;
        m.dir = drawDir;
        items.push({
          y: m.y,
          fn: () => this._drawLabCartPerson(ctx, m, Boolean(m.carriesFlag))
        });
      }

      if (cg.pinkMember && cg.pinkMember.subState !== 'done') {
        const pm = cg.pinkMember;
        items.push({
          y: pm.y,
          fn: () => this._drawPinkGirl(ctx, {
            x: pm.x + (isDancing ? (pm.danceSwayX || 0) : 0),
            y: pm.y,
            moving: !isDancing && pm.moving,
            phase: pm.phase,
            dancing: isDancing,
            danceTime: cg.danceTime,
            jumpOffsetY: isDancing ? (pm.jumpOffsetY || 0) : 0
          })
        });
      } else if (cg.pinkMember) {
        this.pinkGirl.visible = false;
      }
      return;
    }

    const pPos = this._evalCartPath(pts, cg.dist);
    const cPos = this._evalCartPath(pts, cg.cartDist);

    if (cg.puller && isVisibleS(cg.dist)) {
      cg.puller.x = pPos.x;
      cg.puller.y = pPos.y;
      const walkDir = Math.abs(pPos.dx) > 0.2 ? (pPos.dx >= 0 ? 1 : -1) : cg.dir;
      cg.puller.dir = (isDancing && cg.puller.danceMode === 'groove')
        ? (Math.sin(cg.danceTime * 5.5 + (cg.puller.danceSeed || 0)) >= 0 ? 1 : -1)
        : walkDir;
      items.push({
        y: pPos.y,
        fn: () => this._drawLabCartPerson(ctx, cg.puller, false)
      });
    }

    if (isVisibleS(cg.cartDist)) {
      items.push({
        y: cPos.y,
        fn: () => this._drawWoodenCartAndRider(ctx, cPos, pPos, Boolean(cg.puller && isVisibleS(cg.dist)), cg)
      });
    }

    for (const esc of cg.escorts) {
      const es = cg.dist - esc.lag;
      if (!isVisibleS(es)) continue;
      const ePos = this._evalCartPath(pts, es);
      const archNarrow = Math.max(0, Math.min(1, (ePos.y - 268) / 8));
      esc.x = ePos.x;
      esc.y = ePos.y + esc.latY * archNarrow;
      const walkDir = Math.abs(ePos.dx) > 0.2 ? (ePos.dx >= 0 ? 1 : -1) : cg.dir;
      esc.dir = (isDancing && esc.danceMode === 'groove' && !esc.carriesFlag)
        ? (Math.sin(cg.danceTime * 5.5 + (esc.danceSeed || 0)) >= 0 ? 1 : -1)
        : walkDir;
      items.push({
        y: esc.y,
        fn: () => this._drawLabCartPerson(ctx, esc, esc.carriesFlag)
      });
    }

    if (cg.pinkMember) {
      const pm = cg.pinkMember;
      if (pm.joiningRun) {
        items.push({
          y: pm.y,
          fn: () => this._drawPinkGirl(ctx, {
            x: pm.x + (isDancing ? (pm.danceSwayX || 0) : 0),
            y: pm.y,
            moving: !isDancing,
            phase: pm.phase,
            dancing: isDancing,
            danceTime: cg.danceTime,
            jumpOffsetY: isDancing ? (pm.jumpOffsetY || 0) : 0
          })
        });
      } else {
        const ps = cg.dist - pm.lag;
        if (isVisibleS(ps)) {
          const gPos = this._evalCartPath(pts, ps);
          const archNarrow = Math.max(0, Math.min(1, (gPos.y - 268) / 8));
          pm.x = gPos.x;
          pm.y = gPos.y + pm.latY * archNarrow;
          items.push({
            y: pm.y,
            fn: () => this._drawPinkGirl(ctx, {
              x: pm.x + (isDancing ? (pm.danceSwayX || 0) : 0),
              y: pm.y,
              moving: !isDancing,
              phase: pm.phase,
              dancing: isDancing,
              danceTime: cg.danceTime,
              jumpOffsetY: isDancing ? (pm.jumpOffsetY || 0) : 0
            })
          });
        } else {
          this.pinkGirl.visible = false;
        }
      }
    }
  }

  _drawLabCartPerson(ctx, p, withFlag = false) {
    this._drawStudentPerson(ctx, p);

    const isPanic = p.kind === 'panic' || p.mode === 'fleeing' || p.mode === 'panicRun';
    const isDancing = Boolean(this.cartGroup && this.cartGroup.danceTimer > 0 && !p.isLabMember && !isPanic);

    const x = Math.round(p.x + (isPanic ? 0 : (p.danceSwayX || 0)));
    const y = Math.round(p.y + (isPanic ? 0 : (p.jumpOffsetY || 0)));
    const dir = p.dir >= 0 ? 1 : -1;
    const clipArch = p.y < 265.5 && !isPanic;

    if (clipArch) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(ARCH_XS[0] - 8, 231, 16, 34);
      ctx.rect(-500, 265, 2000, 120);
      ctx.clip();
      if (p.y < 261.5) {
        ctx.globalAlpha = Math.max(0.1, (p.y - 257.5) / 4);
      }
    }

    const baseLeg = p.tall >= 2 ? 4 : (p.tall <= -1 ? 2 : 3);
    const torsoH = p.tall >= 1 ? 5 : 4;
    const skirtHemY = y - baseLeg;
    const torsoTopY = skirtHemY - torsoH;

    // Полы лабораторного халата и воротничок
    ctx.fillStyle = p.warmCoat;
    ctx.fillRect(p.isFemale ? x - 1 : x - 2, skirtHemY - 1, p.isFemale ? 3 : 5, 2);
    ctx.fillStyle = p.warmCoat === '#f8fafc' || p.warmCoat === '#e2e8f0' ? '#94a3b8' : '#93c5fd';
    ctx.fillRect(x, torsoTopY, 1, 2);

    let flagPump = 0;

    if (isDancing) {
      const dtDance = this.cartGroup.danceTime || 0;
      const pose = Math.floor(dtDance * 6.5 + (p.danceSeed || 0) * 1.9) % 4;
      const armLX = p.isFemale ? x - 2 : x - 3;
      const armRX = p.isFemale ? x + 2 : x + 3;

      const leftUp  = (pose === 0 || pose === 2);
      const rightUp = (pose === 1 || pose === 2 || pose === 3);

      const drawArm = (ax, isUp) => {
        if (isUp) {
          ctx.fillStyle = p.warmCoat;
          ctx.fillRect(ax, torsoTopY - 2, 1, 3);
          ctx.fillStyle = '#fbd3a8';
          ctx.fillRect(ax, torsoTopY - 3, 1, 1);
        } else {
          ctx.fillStyle = p.warmCoat;
          ctx.fillRect(ax, torsoTopY + 1, 1, 2);
          ctx.fillStyle = '#fbd3a8';
          ctx.fillRect(ax, torsoTopY + 3, 1, 1);
        }
      };

      if (withFlag) {
        const freeX = dir > 0 ? armRX : armLX;
        drawArm(freeX, pose === 0 || pose === 2);
        flagPump = (pose === 1 || pose === 2) ? -2 : 0;
      } else {
        drawArm(armLX, leftUp);
        drawArm(armRX, rightUp);
      }
    }

    if (withFlag) {
      const poleX = x - dir * 2;
      const poleBotY = y - baseLeg - 1 + flagPump;
      const poleTopY = poleBotY - 16;

      ctx.fillStyle = p.warmCoat;
      ctx.fillRect(x - dir, poleBotY - 2, 1, 1);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(poleX, poleTopY, 1, 16);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(poleX, poleTopY - 1, 1, 1);

      const waveSpeed = isDancing ? 13.0 : 6.5;
      const wave = Math.round(Math.sin(this.time * waveSpeed) * (isDancing ? 1.1 : 0.8));
      const flagW = 11;
      const flagH = 7;
      const flagLeft = dir > 0 ? (poleX - flagW) : (poleX + 1);
      const fy = poleTopY;

      const nearW = 6;
      const farW = flagW - nearW;
      const nearX = dir > 0 ? (poleX - nearW) : (poleX + 1);
      const farX  = dir > 0 ? flagLeft : (poleX + 1 + nearW);

      ctx.fillStyle = '#334155';
      ctx.fillRect(nearX - 1, fy - 1, nearW + 2, flagH + 2);
      ctx.fillRect(farX - 1, fy - 1 + wave, farW + 2, flagH + 2);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(nearX, fy, nearW, flagH);
      ctx.fillRect(farX, fy + wave, farW, flagH);

      const tx = flagLeft + 1;
      const lShift = dir > 0 ? wave : 0;
      const rShift = dir > 0 ? 0 : wave;
      ctx.fillStyle = '#0f172a';

      const ly = fy + 1 + lShift;
      ctx.fillRect(tx,     ly,     1, 1);
      ctx.fillRect(tx + 1, ly + 1, 1, 1);
      ctx.fillRect(tx + 1, ly + 2, 2, 1);
      ctx.fillRect(tx,     ly + 3, 1, 2);
      ctx.fillRect(tx + 2, ly + 3, 1, 1);
      ctx.fillRect(tx + 3, ly + 4, 1, 1);

      const fx = tx + 6;
      const fTop = fy + 1 + rShift;
      ctx.fillRect(fx,     fTop,     1, 5);
      ctx.fillRect(fx + 1, fTop,     2, 1);
      ctx.fillRect(fx + 1, fTop + 2, 2, 1);
    }

    if (clipArch) {
      ctx.restore();
    }
  }

  _drawWoodenCartAndRider(ctx, cPos, pPos, pullerVisible, cg) {
    const cx = Math.round(cPos.x);
    const groundCy = Math.round(cPos.y);
    const isAutonomous = Boolean(cg.soloCart || (cg.smokeBreak && cg.smokeBreak.active));
    const isDancing = cg.danceTimer > 0;
    const soloHop = (cg.soloCart && isDancing)
      ? -Math.round(Math.abs(Math.sin((cg.danceTime || 0) * 14)) * 2)
      : 0;
    const cy = groundCy + soloHop;
    const clipArch = cPos.y < 266 || (!isAutonomous && pPos.y < 266);

    if (clipArch) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(ARCH_XS[0] - 8, 231, 16, 34);
      ctx.rect(-500, 265, 2000, 120);
      ctx.clip();
      if (cPos.y < 261.5) {
        ctx.globalAlpha = Math.max(0.1, (cPos.y - 257.5) / 4);
      }
    }

    const turningArch = Math.abs(cPos.dy) > Math.abs(cPos.dx);
    const faceSign = Math.abs(cPos.dx) > 0.2 ? (cPos.dx >= 0 ? 1 : -1) : cg.dir;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.30)';
    ctx.fillRect(turningArch ? cx - 5 : cx - 7, groundCy, turningArch ? 10 : 15, 1);

    const wheelOffsets = turningArch ? [-3, -1, 1, 3] : [-5, -2, 2, 5];
    const spin = (isAutonomous && !isDancing) ? (Math.floor(this.time * 16) % 2) : 0;
    for (const wx of wheelOffsets) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(cx + wx, cy - 2, 2, 2);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(cx + wx + spin, cy - 2, 1, 1);
    }

    const boardW = turningArch ? 8 : 13;
    const boardX = cx - Math.floor(boardW / 2);
    ctx.fillStyle = '#784722';
    ctx.fillRect(boardX, cy - 3, boardW, 2);
    ctx.fillStyle = '#c88d52';
    ctx.fillRect(boardX, cy - 4, boardW, 1);

    // Чёрная ручка (у самостоятельной или одиночной тележки приподнята и покачивается сама)
    const attachX = turningArch ? cx : (cx + faceSign * 6);
    const attachY = cy - 3;
    let handX, handY;
    if (!isDancing && !isAutonomous && pullerVisible) {
      handX = Math.round(pPos.x - faceSign * 1);
      handY = Math.round(pPos.y - 5);
    } else if (isAutonomous) {
      const nodSpd = isDancing ? 20 : 10;
      const nod = Math.round(Math.sin(this.time * nodSpd) * (isDancing ? 2 : 1));
      handX = attachX + faceSign * (turningArch ? 1 : 2) + (turningArch ? nod : 0);
      handY = cy - 9 + (!turningArch ? nod : 0);
    } else {
      handX = attachX + faceSign * (turningArch ? 1 : 3);
      handY = cy - 6;
    }
    this._drawPixelLine(ctx, attachX, attachY, handX, handY, '#111827', 1);
    ctx.fillStyle = '#111827';
    ctx.fillRect(handX - 1, handY, 2, 1);

    const deckTopY = cy - 4;

    if (cg.cargoType === 'desks') {
      const wingW = turningArch ? 11 : 17;
      const wingX = cx - Math.floor(wingW / 2);
      const baseW = turningArch ? 9 : 13;
      const baseX = cx - Math.floor(baseW / 2);

      ctx.fillStyle = '#1e293b';
      ctx.fillRect(baseX, deckTopY - 1, baseW, 1);
      ctx.fillStyle = '#b4692c';
      ctx.fillRect(baseX, deckTopY - 6, baseW, 5);
      ctx.fillStyle = '#cc7d38';
      ctx.fillRect(baseX + 1, deckTopY - 6, baseW - 2, 4);
      ctx.fillStyle = '#475569';
      ctx.fillRect(cx - 3, deckTopY - 7, 1, 7);
      ctx.fillRect(cx + 3, deckTopY - 7, 1, 7);

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(wingX + 1, deckTopY - 8, 1, 2);
      ctx.fillRect(wingX + wingW - 2, deckTopY - 8, 1, 2);
      ctx.fillRect(wingX, deckTopY - 9, wingW, 1);
      ctx.fillStyle = '#dfc195';
      ctx.fillRect(wingX, deckTopY - 10, wingW, 1);
      ctx.fillStyle = '#f3dcb8';
      ctx.fillRect(wingX + 1, deckTopY - 10, wingW - 2, 1);

      const topW = turningArch ? 10 : 15;
      const topX = cx - Math.floor(topW / 2);
      ctx.fillStyle = '#475569';
      ctx.fillRect(topX + 1, deckTopY - 14, 1, 4);
      ctx.fillRect(topX + topW - 2, deckTopY - 14, 1, 4);
      if (!turningArch) {
        ctx.fillRect(cx, deckTopY - 14, 1, 4);
      }
      ctx.fillStyle = '#334155';
      ctx.fillRect(topX, deckTopY - 15, topW, 1);
      ctx.fillStyle = '#d6b485';
      ctx.fillRect(topX + 1, deckTopY - 16, topW - 2, 1);
    } else if (cg.cargoType === 'girl') {
      const bob = isDancing
        ? -Math.round(Math.abs(Math.sin((cg.danceTime || 0) * 12 + 0.7)) * 1.4)
        : (Math.sin(this.time * 9) > 0.6 ? -1 : 0);
      const sitX = turningArch ? cx : (cx - faceSign);
      const chestnut = '#6e3f24';
      const chestnutHi = '#8a5232';

      ctx.fillStyle = '#334155';
      if (turningArch) {
        ctx.fillRect(sitX - 1, deckTopY - 1, 2, 1);
      } else {
        ctx.fillRect(faceSign > 0 ? sitX + 1 : sitX - 2, deckTopY - 1, 2, 1);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(faceSign > 0 ? sitX + 3 : sitX - 3, deckTopY - 1, 1, 1);
      }

      ctx.fillStyle = cg.girlLabCoat;
      ctx.fillRect(sitX - 1, deckTopY - 3 + bob, 3, 3);
      ctx.fillStyle = cg.girlLabCoat === '#f8fafc' ? '#cbd5e1' : '#93c5fd';
      ctx.fillRect(sitX, deckTopY - 3 + bob, 1, 2);

      if (isDancing) {
        const gPose = Math.floor((cg.danceTime || 0) * 6.5 + 1) % 3;
        if (gPose === 0 || gPose === 2) {
          ctx.fillStyle = cg.girlLabCoat;
          ctx.fillRect(sitX - 2, deckTopY - 5 + bob, 1, 2);
          ctx.fillStyle = '#fbd3a8';
          ctx.fillRect(sitX - 2, deckTopY - 6 + bob, 1, 1);
        }
        if (gPose === 1 || gPose === 2) {
          ctx.fillStyle = cg.girlLabCoat;
          ctx.fillRect(sitX + 2, deckTopY - 5 + bob, 1, 2);
          ctx.fillStyle = '#fbd3a8';
          ctx.fillRect(sitX + 2, deckTopY - 6 + bob, 1, 1);
        }
      }

      ctx.fillStyle = '#fbd3a8';
      ctx.fillRect(sitX - 1, deckTopY - 5 + bob, 3, 2);
      ctx.fillStyle = chestnutHi;
      ctx.fillRect(sitX - 1, deckTopY - 6 + bob, 3, 1);
      ctx.fillStyle = chestnut;
      const backHairX = turningArch ? (sitX - 2) : (faceSign > 0 ? sitX - 2 : sitX + 2);
      ctx.fillRect(backHairX, deckTopY - 5 + bob, 1, 3);
      if (turningArch) {
        ctx.fillRect(sitX + 2, deckTopY - 5 + bob, 1, 3);
      }
    }

    if (clipArch) {
      ctx.restore();
    }
  }

  _scatterCartGroupOnPanic() {
    if (!this.cartGroup) return;
    const cg = this.cartGroup;
    this.cartGroup = null;

    const pts = this._getCartWaypoints(cg.dir);
    const totalLen = this._getCartTotalLen(pts);
    const isVisibleS = (s) => s >= 0 && s <= totalLen;

    if (cg.smokeBreak && cg.smokeBreak.active) {
      const labList = (cg.puller ? [cg.puller] : []).concat(cg.escorts);
      if (cg.dismountedGirl) labList.push(cg.dismountedGirl);
      for (const m of labList) {
        if (m.subState === 'done' || m.y < 260) continue;
        m.y = Math.max(266, m.y);
        m.isLabMember = true;
        m.carriesFlag = false;
        m.jumpOffsetY = 0;
        m.danceSwayX = 0;
        this.people.push(m);
      }

      if (cg.pinkMember && cg.pinkMember.subState !== 'done' && cg.pinkMember.y >= 260) {
        this._fleePinkGirl(cg.pinkMember.x, Math.max(266, cg.pinkMember.y));
      } else if (cg.pinkMember) {
        this.pinkGirl.visible = false;
      }

      if (isVisibleS(cg.cartDist)) {
        const cPos = this._evalCartPath(pts, cg.cartDist);
        if (cPos.y >= 259) {
          const boltDir = Math.random() < 0.72 ? 1 : -1;
          this.runawayCart = {
            x: cPos.x,
            y: Math.max(266, cPos.y),
            vx: boltDir * (62 + Math.random() * 26),
            vy: 48 + Math.random() * 24,
            dir: boltDir,
            hopY: 0,
            hopVy: -42,
            puffTimer: 0.05,
            cargoType: cg.cargoType === 'desks' ? 'desks' : 'empty'
          };
        }
      }
      return;
    }

    const pPos = this._evalCartPath(pts, cg.dist);
    const cPos = this._evalCartPath(pts, cg.cartDist);

    if (cg.puller && isVisibleS(cg.dist) && pPos.y >= 260) {
      cg.puller.x = pPos.x;
      cg.puller.y = Math.max(266, pPos.y);
      cg.puller.isLabMember = true;
      cg.puller.jumpOffsetY = 0;
      cg.puller.danceSwayX = 0;
      this.people.push(cg.puller);
    }

    for (const esc of cg.escorts) {
      const es = cg.dist - esc.lag;
      if (!isVisibleS(es)) continue;
      const ePos = this._evalCartPath(pts, es);
      if (ePos.y < 260) continue;
      const archNarrow = Math.max(0, Math.min(1, (ePos.y - 268) / 8));
      esc.x = ePos.x;
      esc.y = Math.max(266, ePos.y + esc.latY * archNarrow);
      esc.isLabMember = true;
      esc.carriesFlag = false;
      esc.jumpOffsetY = 0;
      esc.danceSwayX = 0;
      this.people.push(esc);
    }

    if (cg.pinkMember) {
      if (cg.pinkMember.joiningRun && cg.pinkMember.y >= 260) {
        this._fleePinkGirl(cg.pinkMember.x, Math.max(266, cg.pinkMember.y));
      } else {
        const ps = cg.dist - cg.pinkMember.lag;
        if (isVisibleS(ps)) {
          const gPos = this._evalCartPath(pts, ps);
          if (gPos.y >= 260) {
            const archNarrow = Math.max(0, Math.min(1, (gPos.y - 268) / 8));
            this._fleePinkGirl(gPos.x, Math.max(266, gPos.y + cg.pinkMember.latY * archNarrow));
          } else {
            this.pinkGirl.visible = false;
          }
        } else {
          this.pinkGirl.visible = false;
        }
      }
    }

    if (cg.cargoType === 'girl' && isVisibleS(cg.cartDist) && cPos.y >= 260) {
      const girlP = this._makeLabPersonObj(cg.girlLabCoat === '#2563eb', 9, cg.dir);
      girlP.isFemale = true;
      girlP.tall = -1;
      girlP.hairCol = '#6e3f24';
      girlP.hairStyle = 0;
      girlP.hasBackpack = false;
      girlP.x = cPos.x - 2;
      girlP.y = Math.max(266, cPos.y + 1);
      girlP.isLabMember = true;
      this.people.push(girlP);
    }

    if (isVisibleS(cg.cartDist) && cPos.y >= 259) {
      const boltDir = Math.random() < 0.72 ? 1 : -1;
      this.runawayCart = {
        x: cPos.x,
        y: Math.max(266, cPos.y),
        vx: boltDir * (62 + Math.random() * 26),
        vy: 48 + Math.random() * 24,
        dir: boltDir,
        hopY: 0,
        hopVy: -42,
        puffTimer: 0.05,
        cargoType: cg.cargoType === 'desks' ? 'desks' : 'empty'
      };
    }
  }

  _drawRunawayCart(ctx, rc) {
    const cx = Math.round(rc.x);
    const groundY = Math.round(rc.y);
    const rattle = Math.sin(this.time * 26) > 0.3 ? -1 : 0;
    const cy = Math.round(rc.y + rc.hopY + rattle);
    const faceSign = rc.dir >= 0 ? 1 : -1;
    const spin = Math.floor(this.time * 24) % 2;

    // Тень на дороге/плитке
    ctx.fillStyle = 'rgba(15, 23, 42, 0.30)';
    ctx.fillRect(cx - 7, groundY, 15, 1);

    // 4 быстро крутящихся колеса
    for (const wx of [-5, -2, 2, 5]) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(cx + wx, cy - 2, 2, 2);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(cx + wx + spin, cy - 2, 1, 1);
    }

    // Деревянная платформа
    ctx.fillStyle = '#784722';
    ctx.fillRect(cx - 6, cy - 3, 13, 2);
    ctx.fillStyle = '#c88d52';
    ctx.fillRect(cx - 6, cy - 4, 13, 1);

    // Поднятая вверх чёрная ручка, панически виляющая сама по себе, словно живая
    const attachX = cx + faceSign * 6;
    const wobble = Math.round(Math.sin(this.time * 22) * 2);
    const tipX = attachX + faceSign * 2 + wobble;
    const tipY = cy - 11;
    this._drawPixelLine(ctx, attachX, cy - 3, tipX, tipY, '#111827', 1);
    ctx.fillStyle = '#111827';
    ctx.fillRect(tipX - 1, tipY, 3, 1);

    const deckTopY = cy - 4;
    let badgeTopY = deckTopY - 14;

    if (rc.cargoType === 'desks') {
      // Трёхъярусный «самолёт» из парт, уезжающий вместе с обезумевшей тележкой
      const wingW = 17, wingX = cx - 8;
      const baseW = 13, baseX = cx - 6;

      ctx.fillStyle = '#1e293b';
      ctx.fillRect(baseX, deckTopY - 1, baseW, 1);
      ctx.fillStyle = '#b4692c';
      ctx.fillRect(baseX, deckTopY - 6, baseW, 5);
      ctx.fillStyle = '#cc7d38';
      ctx.fillRect(baseX + 1, deckTopY - 6, baseW - 2, 4);
      ctx.fillStyle = '#475569';
      ctx.fillRect(cx - 3, deckTopY - 7, 1, 7);
      ctx.fillRect(cx + 3, deckTopY - 7, 1, 7);

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(wingX + 1, deckTopY - 8, 1, 2);
      ctx.fillRect(wingX + wingW - 2, deckTopY - 8, 1, 2);
      ctx.fillRect(wingX, deckTopY - 9, wingW, 1);
      ctx.fillStyle = '#dfc195';
      ctx.fillRect(wingX, deckTopY - 10, wingW, 1);
      ctx.fillStyle = '#f3dcb8';
      ctx.fillRect(wingX + 1, deckTopY - 10, wingW - 2, 1);

      const topW = 15, topX = cx - 7;
      ctx.fillStyle = '#475569';
      ctx.fillRect(topX + 1, deckTopY - 14, 1, 4);
      ctx.fillRect(topX + topW - 2, deckTopY - 14, 1, 4);
      ctx.fillRect(cx, deckTopY - 14, 1, 4);
      ctx.fillStyle = '#334155';
      ctx.fillRect(topX, deckTopY - 15, topW, 1);
      ctx.fillStyle = '#d6b485';
      ctx.fillRect(topX + 1, deckTopY - 16, topW - 2, 1);

      badgeTopY = deckTopY - 23;
    }

    // Собственный знак паники «!» у убегающей тележки
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 1, badgeTopY, 3, 6);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(cx, badgeTopY + 1, 1, 3);
    ctx.fillRect(cx, badgeTopY + 5, 1, 1);
  }
});
