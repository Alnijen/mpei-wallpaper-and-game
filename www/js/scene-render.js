'use strict';

/* Отрисовка панорамы МЭИ, фасада, освещения, погоды, машин и трамваев */
extendClass(MpeiDesktopWallpaper, class {
/* ===================================================================
     ОТРИСОВКА ПАНОРАМЫ 640x360
     =================================================================== */
  render() {
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.viewW, this.viewH);

    ctx.save();
    if (this.shakeTime > 0) {
      const p = Math.ceil(this.shakeAmp * Math.min(1, this.shakeTime * 2));
      ctx.translate(
        Math.round((Math.random() - 0.5) * 2 * p),
        Math.round((Math.random() - 0.5) * 2 * p)
      );
    }

    ctx.drawImage(this.skyOverscan, 0, 0);

    ctx.save();
    ctx.translate(this.padX, this.padY);

    this._drawClouds(ctx);
    this._drawSideStreetsBackdrop(ctx);
    this._drawLongWingsAndPavilions(ctx);
    this._drawMainFacadeAndUpperAttic(ctx);

    const isGame = this.appMode === 'game';
    const roofFallingOrFell = isGame && this.collapseReason === 'roof' && (this.state === 'collapsing' || this.state === 'gameover');
    if (roofFallingOrFell) {
      this._drawExposedRoofCavity(ctx);
    }

    this._drawPorticoWindowsAndSilhouettes(ctx);

    if (isGame && this.columns) {
      for (const col of this.columns) {
        this._drawGameColumnPair(ctx, col);
      }
    } else {
      for (const cx of COLUMN_XS) {
        this._drawColumnPair(ctx, cx);
      }
    }

    this._drawPedestalAndPlaza(ctx);
    this._drawSideStreetsForeground(ctx);

    if (isGame) {
      this._drawBuilder(ctx);
    }

    if (roofFallingOrFell) {
      if (!this.collapse.hitGround) {
        ctx.save();
        ctx.translate(320, 90 + this.collapse.roofY);
        ctx.rotate(this.collapse.roofAngle);
        ctx.translate(-320, -90);
        this._drawPedimentRoofAndFrieze(ctx);
        this._drawPixelLine(ctx, 318, 58, 326, 86, '#70685c', 2);
        this._drawPixelLine(ctx, 326, 86, 316, 108, '#70685c', 2);
        ctx.restore();
      }
    } else {
      this._drawPedimentRoofAndFrieze(ctx);
    }

    this._drawLightFixtures(ctx);
    if (this.isNight) {
      if (roofFallingOrFell) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(-300, 0, 1400, 50);
        ctx.rect(-300, 110, 1400, 300);
        ctx.clip();
        this._drawNightIllumination(ctx);
        ctx.restore();
      } else {
        this._drawNightIllumination(ctx);
      }
    } else {
      this._drawDaytimeFacadeShadows(ctx, roofFallingOrFell);
    }

    if (isGame) {
      this._drawRockfalls(ctx);
      if (this.activeBonus && this.state === 'playing') {
        this._drawBonusItem(ctx, this.activeBonus);
      }
    }

    this._drawPlazaTreesAndPeople(ctx);

    if (isGame && this.particles) {
      for (const pt of this.particles) pt.draw(ctx);
    }
    for (const pf of this.puffs) pf.draw(ctx);
    if (isGame && this.labels) {
      for (const lb of this.labels) lb.draw(ctx);
    }

    ctx.restore();

    if (this.isPrecip) {
      this._drawPrecipitation(ctx);
    }

    if (isGame && this.padBot > 0) {
      this._drawMarbleControlDeck(ctx);
    }

    ctx.restore();

    if (isGame) {
      this._drawSkyHUD(ctx);
    }
  }

  _getSideRoadGeom(y) {
    const t = Math.max(0, Math.min(1, (y - 245) / 43));
    const roadHalf = 4.6 + t * 5.4; // Плавно расширяется с ~9px вдали до 20px у проспекта
    const intH = Math.floor(roadHalf);
    const frac = roadHalf - intH;
    const sw = y < 258 ? 2 : 3;
    return { intH, frac, sw };
  }

  _drawSideStreetsBackdrop(ctx) {
    const isNight = this.isNight;
    const isWinter = this.season === 'winter';
    const isSummer = this.season === 'summer';
    const isSpring = this.season === 'spring';
    const isWet = this.isPrecip && !isWinter;

    let lawnCol;
    if (isWinter) lawnCol = isNight ? '#75869c' : '#eef5fc';
    else if (isSpring) lawnCol = isNight ? '#2e6334' : '#56a84b';
    else if (isSummer) lawnCol = isNight ? '#245229' : '#3f8542';
    else lawnCol = isNight ? '#475227' : '#6e803b';

    const sideWalkCol = isWinter
      ? (isNight ? '#5c6675' : '#cfdbe8')
      : (isWet ? (isNight ? '#3d4450' : '#7c8592') : (isNight ? '#4b525e' : '#949da9'));
    const sideRoadCol = isWet ? '#1b2029' : (isNight ? '#1e2430' : '#2b313d');
    const edgeBlendCol = isWet ? '#2c3340' : (isNight ? '#333b48' : '#586170');
    const curbSideCol = isNight ? '#525c6b' : '#949ca8';

    const extX = Math.max(0, this.padX);
    const drawDistantWhiteBuilding = (bx, bw) => {
      ctx.fillStyle = isWinter ? '#ffffff' : (isNight ? '#64748b' : '#cbd5e1');
      ctx.fillRect(bx, 220, bw, 2);
      ctx.fillStyle = isNight ? '#7c8798' : '#dce3ec';
      ctx.fillRect(bx, 222, bw, 1);

      ctx.fillStyle = isNight ? '#a3aec0' : '#f2f5f9';
      ctx.fillRect(bx, 223, bw, 20);

      ctx.fillStyle = isNight ? '#8592a6' : '#dfe6ef';
      ctx.fillRect(bx, 232, bw, 1);
      ctx.fillStyle = isNight ? '#475569' : '#7c8798';
      ctx.fillRect(bx, 243, bw, 2);
    };

    drawDistantWhiteBuilding(-extX, LEFT_PAV_X1 + extX);
    drawDistantWhiteBuilding(RIGHT_PAV_X2, W + extX - RIGHT_PAV_X2);

    for (const win of this.distantWhiteWindows) {
      if (win.x < -extX + 2 || win.x + win.w > W + extX - 2) continue;
      ctx.fillStyle = '#3b424f';
      ctx.fillRect(win.x, win.y, win.w, win.h);
      if (win.lit) {
        ctx.fillStyle = '#f6cf78';
        ctx.fillRect(win.x + 1, win.y + 1, win.w - 2, win.h - 2);
        ctx.fillStyle = '#fff5c2';
        ctx.fillRect(win.x + 1, win.y + 1, 1, 2);
      } else {
        ctx.fillStyle = '#222d3d';
        ctx.fillRect(win.x + 1, win.y + 1, win.w - 2, win.h - 2);
        ctx.fillStyle = '#33445c';
        ctx.fillRect(win.x + 1, win.y + 1, 1, win.h - 2);
      }
    }

    ctx.fillStyle = lawnCol;
    ctx.fillRect(-extX, 245, LEFT_PAV_X1 + extX, 20);
    ctx.fillRect(RIGHT_PAV_X2, 245, W + extX - RIGHT_PAV_X2, 20);

    for (let y = 245; y < 266; y++) {
      const { intH, frac, sw } = this._getSideRoadGeom(y);
      for (const cx of [LEFT_SIDE_ROAD_CX, RIGHT_SIDE_ROAD_CX]) {
        const x1 = cx - intH;
        const x2 = cx + intH;

        ctx.fillStyle = curbSideCol;
        ctx.fillRect(x1 - sw - 1, y, 1, 1);
        ctx.fillRect(x2 + sw, y, 1, 1);

        ctx.fillStyle = sideWalkCol;
        ctx.fillRect(x1 - sw, y, sw, 1);
        ctx.fillRect(x2, y, sw, 1);

        if (frac > 0.32) {
          ctx.fillStyle = frac > 0.68 ? sideRoadCol : edgeBlendCol;
          ctx.fillRect(x1 - 1, y, 1, 1);
          ctx.fillRect(x2, y, 1, 1);
        }

        ctx.fillStyle = sideRoadCol;
        ctx.fillRect(x1, y, x2 - x1, 1);
      }
    }
  }

  _drawSideStreetsForeground(ctx) {
    const isNight = this.isNight;
    const isWinter = this.season === 'winter';
    const isSummer = this.season === 'summer';
    const isSpring = this.season === 'spring';
    const isWet = this.isPrecip && !isWinter;

    let lawnCol;
    if (isWinter) lawnCol = isNight ? '#75869c' : '#eef5fc';
    else if (isSpring) lawnCol = isNight ? '#2e6334' : '#56a84b';
    else if (isSummer) lawnCol = isNight ? '#245229' : '#3f8542';
    else lawnCol = isNight ? '#475227' : '#6e803b';

    const sideWalkCol = isWinter
      ? (isNight ? '#5c6675' : '#cfdbe8')
      : (isWet ? (isNight ? '#3d4450' : '#7c8592') : (isNight ? '#4b525e' : '#949da9'));
    const sideRoadCol = isWet ? '#1b2029' : (isNight ? '#1e2430' : '#2b313d');
    const edgeBlendCol = isWet ? '#2c3340' : (isNight ? '#333b48' : '#586170');
    const curbSideCol = isNight ? '#525c6b' : '#949ca8';

    for (let y = 265; y <= 293; y++) {
      const { intH, frac, sw } = this._getSideRoadGeom(y);

      // Левый проезд: подтягиваем газоны и серый бордюр вплотную к сужающемуся тротуару
      const lx1 = LEFT_SIDE_ROAD_CX - intH;
      const lx2 = LEFT_SIDE_ROAD_CX + intH;
      if (y < 288) {
        const lOutEnd = lx1 - sw - 1;
        const lInStart = lx2 + sw + 1;
        if (lOutEnd > OUTER_LEFT_LAWN_X2) {
          ctx.fillStyle = lawnCol;
          ctx.fillRect(OUTER_LEFT_LAWN_X2, y, lOutEnd - OUTER_LEFT_LAWN_X2, 1);
        }
        if (lInStart < LEFT_LAWN_X1) {
          ctx.fillStyle = lawnCol;
          ctx.fillRect(lInStart, y, LEFT_LAWN_X1 - lInStart, 1);
        }
        ctx.fillStyle = curbSideCol;
        ctx.fillRect(lOutEnd, y, 1, 1);
        ctx.fillRect(lInStart - 1, y, 1, 1);
      }
      if (y < 290) {
        ctx.fillStyle = sideWalkCol;
        ctx.fillRect(lx1 - sw, y, sw, 1);
        ctx.fillRect(lx2, y, sw, 1);
      }
      if (y < 288 && frac > 0.32) {
        ctx.fillStyle = frac > 0.68 ? sideRoadCol : edgeBlendCol;
        ctx.fillRect(lx1 - 1, y, 1, 1);
        ctx.fillRect(lx2, y, 1, 1);
      }
      ctx.fillStyle = sideRoadCol;
      ctx.fillRect(lx1, y, lx2 - lx1, 1);

      // Правый проезд (симметрично)
      const rx1 = RIGHT_SIDE_ROAD_CX - intH;
      const rx2 = RIGHT_SIDE_ROAD_CX + intH;
      if (y < 288) {
        const rInEnd = rx1 - sw - 1;
        const rOutStart = rx2 + sw + 1;
        if (rInEnd > RIGHT_LAWN_X2) {
          ctx.fillStyle = lawnCol;
          ctx.fillRect(RIGHT_LAWN_X2, y, rInEnd - RIGHT_LAWN_X2, 1);
        }
        if (rOutStart < OUTER_RIGHT_LAWN_X1) {
          ctx.fillStyle = lawnCol;
          ctx.fillRect(rOutStart, y, OUTER_RIGHT_LAWN_X1 - rOutStart, 1);
        }
        ctx.fillStyle = curbSideCol;
        ctx.fillRect(rInEnd, y, 1, 1);
        ctx.fillRect(rOutStart - 1, y, 1, 1);
      }
      if (y < 290) {
        ctx.fillStyle = sideWalkCol;
        ctx.fillRect(rx1 - sw, y, sw, 1);
        ctx.fillRect(rx2, y, sw, 1);
      }
      if (y < 288 && frac > 0.32) {
        ctx.fillStyle = frac > 0.68 ? sideRoadCol : edgeBlendCol;
        ctx.fillRect(rx1 - 1, y, 1, 1);
        ctx.fillRect(rx2, y, 1, 1);
      }
      ctx.fillStyle = sideRoadCol;
      ctx.fillRect(rx1, y, rx2 - rx1, 1);
    }

    // Пешеходные «зебры» через левую и правую второстепенные дороги
    ctx.fillStyle = isNight ? '#cbd5e1' : '#f8fafc';
    for (let zx = 14; zx <= 30; zx += 4) {
      ctx.fillRect(zx, 288, 2, 4);
    }
    for (let zx = 608; zx <= 624; zx += 4) {
      ctx.fillRect(zx, 288, 2, 4);
    }

    const sideItems = [
      // Левый проезд: деревья на газонах + припаркованные машины по оси сужения
      { y: 247, fn: () => this._drawSideLawnTree(ctx, 9,  247, 0.38, false) },
      { y: 247, fn: () => this._drawSideLawnTree(ctx, 36, 247, 0.38, false) },
      { y: 252, fn: () => this._drawFrontParkedCar(ctx, 25, 252, 5, 5, '#475569', '#94a3b8') },
      { y: 256, fn: () => this._drawSideLawnTree(ctx, 8,  256, 0.48, false) },
      { y: 256, fn: () => this._drawSideLawnTree(ctx, 38, 256, 0.48, false) },
      { y: 259, fn: () => this._drawFrontParkedCar(ctx, 20, 259, 6, 6, '#1e293b', '#64748b') },
      { y: 266, fn: () => this._drawSideLawnTree(ctx, 40, 266, 0.58, true)  },
      { y: 267, fn: () => this._drawSideLawnTree(ctx, 6,  267, 0.60, false) },
      { y: 269, fn: () => this._drawFrontParkedCar(ctx, 26, 269, 7, 7, '#334155', '#94a3b8') },
      { y: 279, fn: () => this._drawSideLawnTree(ctx, 5,  279, 0.72, false) },
      { y: 281, fn: () => this._drawFrontParkedCar(ctx, 19, 281, 8, 8, '#e2e8f0', '#ffffff') },

      // Правый проезд: деревья на газонах + припаркованные машины кормой вдаль
      { y: 247, fn: () => this._drawSideLawnTree(ctx, 604, 247, 0.38, false) },
      { y: 247, fn: () => this._drawSideLawnTree(ctx, 631, 247, 0.38, false) },
      { y: 252, fn: () => this._drawRearParkedCar(ctx, 615, 252, 5, 5, '#334155', '#64748b') },
      { y: 256, fn: () => this._drawSideLawnTree(ctx, 602, 256, 0.48, false) },
      { y: 256, fn: () => this._drawSideLawnTree(ctx, 632, 256, 0.48, false) },
      { y: 259, fn: () => this._drawRearParkedCar(ctx, 620, 259, 6, 6, '#94a3b8', '#e2e8f0') },
      { y: 266, fn: () => this._drawSideLawnTree(ctx, 600, 266, 0.58, false) },
      { y: 267, fn: () => this._drawSideLawnTree(ctx, 634, 267, 0.60, false) },
      { y: 269, fn: () => this._drawRearParkedCar(ctx, 614, 269, 7, 7, '#e2e8f0', '#ffffff') },
      { y: 279, fn: () => this._drawSideLawnTree(ctx, 635, 279, 0.72, false) },
      { y: 281, fn: () => this._drawRearParkedCar(ctx, 621, 281, 8, 8, '#2563eb', '#60a5fa') }
    ];

    if (this.padX > 0) {
      sideItems.push(
        { y: 249, fn: () => this._drawSideLawnTree(ctx, -96, 249, 0.42, false) },
        { y: 251, fn: () => this._drawSideLawnTree(ctx, -34, 251, 0.40, false) },
        { y: 258, fn: () => this._drawSideLawnTree(ctx, -68, 258, 0.52, false) },
        { y: 266, fn: () => this._drawSideLawnTree(ctx, -22, 266, 0.58, false) },
        { y: 249, fn: () => this._drawSideLawnTree(ctx, 736, 249, 0.42, false) },
        { y: 251, fn: () => this._drawSideLawnTree(ctx, 674, 251, 0.40, false) },
        { y: 258, fn: () => this._drawSideLawnTree(ctx, 708, 258, 0.52, false) },
        { y: 266, fn: () => this._drawSideLawnTree(ctx, 662, 266, 0.58, false) }
      );
    }

    sideItems.sort((a, b) => a.y - b.y);
    for (const it of sideItems) it.fn();
  }

  _drawFrontParkedCar(ctx, cx, bottomY, w, h, bodyCol, roofCol) {
    const x = Math.round(cx - Math.floor(w / 2));
    const y = Math.round(bottomY - h);
    const bodyTop = y + Math.floor(h * 0.42);
    const bodyH = Math.max(2, bottomY - bodyTop - 1);

    ctx.fillStyle = 'rgba(10, 14, 22, 0.45)';
    ctx.fillRect(x, bottomY - 1, w, 2);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(x, bottomY - 2, 2, 2);
    ctx.fillRect(x + w - 2, bottomY - 2, 2, 2);

    ctx.fillStyle = roofCol;
    ctx.fillRect(x + 1, y, w - 2, Math.max(2, bodyTop - y + 1));
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(x + 1, y + 1, Math.max(2, w - 2), Math.max(1, bodyTop - y - 1));

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x, bodyTop, w, bodyH + 1);
    ctx.fillStyle = bodyCol;
    ctx.fillRect(x + 1, bodyTop, w - 2, bodyH);

    const hlY = bottomY - 3;
    if (w >= 7) {
      ctx.fillStyle = '#334155';
      ctx.fillRect(x + 2, hlY, w - 4, 1);
    }
    ctx.fillStyle = this.isNight ? '#fef08a' : '#ffffff';
    ctx.fillRect(x + 1, hlY, 1, 1);
    ctx.fillRect(x + w - 2, hlY, 1, 1);
  }

  _drawRearParkedCar(ctx, cx, bottomY, w, h, bodyCol, roofCol) {
    const x = Math.round(cx - Math.floor(w / 2));
    const y = Math.round(bottomY - h);
    const bodyTop = y + Math.floor(h * 0.42);
    const bodyH = Math.max(2, bottomY - bodyTop - 1);

    ctx.fillStyle = 'rgba(10, 14, 22, 0.45)';
    ctx.fillRect(x, bottomY - 1, w, 2);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(x, bottomY - 2, 2, 2);
    ctx.fillRect(x + w - 2, bottomY - 2, 2, 2);

    ctx.fillStyle = roofCol;
    ctx.fillRect(x + 1, y, w - 2, Math.max(2, bodyTop - y + 1));
    ctx.fillStyle = '#1e3a5f';
    ctx.fillRect(x + 1, y + 1, Math.max(2, w - 2), Math.max(1, bodyTop - y - 1));

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x, bodyTop, w, bodyH + 1);
    ctx.fillStyle = bodyCol;
    ctx.fillRect(x + 1, bodyTop, w - 2, bodyH);

    const tlY = bottomY - 3;
    ctx.fillStyle = this.isNight ? '#ff3b3b' : '#dc2626';
    ctx.fillRect(x + 1, tlY, 1, 1);
    ctx.fillRect(x + w - 2, tlY, 1, 1);
    if (w >= 7) {
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(x + Math.floor(w / 2) - 1, tlY, 2, 1);
    }
  }

  _drawLongWingsAndPavilions(ctx) {
    const isNight = this.isNight;
    const isWinter = this.season === 'winter';

    const drawWingBody = (x, w) => {
      ctx.fillStyle = isWinter ? '#f4f9ff' : (isNight ? '#475569' : '#9cb2c7');
      ctx.fillRect(x, 94, w, 3);
      ctx.fillStyle = isWinter ? '#dce8f4' : (isNight ? '#334155' : '#859cb3');
      ctx.fillRect(x, 97, w, 5);

      ctx.fillStyle = isWinter ? '#f5f8fc' : (isNight ? '#aba59a' : '#eae4d7');
      ctx.fillRect(x, 102, w, 3);
      ctx.fillStyle = isNight ? '#969084' : '#dfd9cc';
      ctx.fillRect(x, 105, w, 3);
      ctx.fillStyle = isNight ? '#706b62' : '#b5ada0';
      for (let dx = x; dx < x + w; dx += 4) {
        ctx.fillRect(dx, 106, 2, 2);
      }

      ctx.fillStyle = isNight ? '#8f897d' : '#e3ddd0';
      ctx.fillRect(x, 108, w, 98);
      ctx.fillStyle = isNight ? '#757066' : '#c8c0b2';
      ctx.fillRect(x, 108, w, 2);

      ctx.fillStyle = isNight ? '#a39d90' : '#f0ebe0';
      ctx.fillRect(x, 141, w, 3);
      ctx.fillRect(x, 170, w, 3);
      ctx.fillStyle = isNight ? '#757066' : '#c4bcad';
      ctx.fillRect(x, 144, w, 1);
      ctx.fillRect(x, 173, w, 1);

      ctx.fillStyle = isWinter ? '#f5f8fc' : '#dcd6c8';
      ctx.fillRect(x, 206, w, 3);
      ctx.fillStyle = isNight ? '#9e988c' : '#e5dfd2';
      ctx.fillRect(x, 209, w, 8);
      ctx.fillStyle = isNight ? '#706b62' : '#b5ada0';
      ctx.fillRect(x, 217, w, 3);

      ctx.fillStyle = isNight ? '#8f8a7e' : '#dfd9cb';
      ctx.fillRect(x, 220, w, 40);
      ctx.fillStyle = isNight ? '#706c62' : '#bfb8a8';
      for (let row = 0, ry = 225; ry < 260; ry += 6, row++) {
        ctx.fillRect(x, ry, w, 1);
        const shift = (row % 2) * 7;
        for (let rx = x + 4 + shift; rx < x + w; rx += 14) {
          ctx.fillRect(rx, ry - 5, 1, 5);
        }
      }

      ctx.fillStyle = '#4a352d';
      ctx.fillRect(x, 260, w, 4);
      ctx.fillStyle = '#2e1f1a';
      ctx.fillRect(x, 264, w, 2);
    };

    drawWingBody(LEFT_PAV_X2, RISALIT_X1 - LEFT_PAV_X2);
    drawWingBody(RISALIT_X2, RIGHT_PAV_X1 - RISALIT_X2);

    // Три симметричные пилястры на каждом крыле
    for (const px of [122, 144, 166, 471, 493, 515]) {
      ctx.fillStyle = isNight ? '#aba598' : '#ece7dc';
      ctx.fillRect(px, 110, 3, 96);
      ctx.fillStyle = isNight ? '#c4beb2' : '#faf7f2';
      ctx.fillRect(px, 110, 1, 96);
    }

    this._drawCornerPavilionStructure(ctx, LEFT_PAV_X1,  [63, 80],   0);
    this._drawCornerPavilionStructure(ctx, RIGHT_PAV_X1, [557, 574], 4);

    // Тень и водосточные трубы строго на внешнем стыке центрального блока с крыльями
    ctx.fillStyle = 'rgba(20, 26, 38, 0.22)';
    ctx.fillRect(RISALIT_X1 - 4, 108, 4, 157);
    ctx.fillRect(RISALIT_X2, 108, 4, 157);
    for (const dx of [RISALIT_X1 - 1, RISALIT_X2]) {
      ctx.fillStyle = '#525863';
      ctx.fillRect(dx, 104, 1, 161);
    }

    for (const w of this.wingWindows) {
      if (w.isPair) {
        this._drawPairedWingWindow(ctx, w.x, w.y, w.h, w.lit);
      } else {
        this._drawWindow(ctx, w.x, w.y, w.w, w.h, w.lit);
      }

      if (w.lit && w.guest) {
        ctx.save();
        ctx.beginPath();
        if (w.isPair) {
          ctx.rect(w.x + 1, w.y + 1, 5, w.h - 2);
          ctx.rect(w.x + 9, w.y + 1, 5, w.h - 2);
        } else {
          ctx.rect(w.x + 1, w.y + 1, w.w - 2, w.h - 2);
        }
        ctx.clip();

        // Силуэт по пояс в масштабе пешехода (6–7px над подоконником)
        const isMoving = w.guest.state !== 'standing';
        const moveDir = w.guest.state === 'entering'
          ? (w.x < W / 2 ? -1 : 1)
          : (w.guest.state === 'leaving' ? (w.x < W / 2 ? 1 : -1) : 0);
        this._drawWindowSilhouette(ctx, w.guest, w.y + w.h - 1, isMoving, moveDir);
        ctx.restore();

        if (w.isPair) {
          this._drawPairedWingMullions(ctx, w.x, w.y, w.h);
        } else {
          this._drawWindowMullions(ctx, w.x, w.y, w.w, w.h);
        }
      }
    }
  }

  _drawCornerPavilionStructure(ctx, px, colCenters, rowStartIdx) {
    const w = 54;
    const isLeftPav = px < W / 2;
    const isNight = this.isNight;
    const isWinter = this.season === 'winter';
    const overX = isLeftPav ? px - 1 : px;

    ctx.fillStyle = isWinter ? '#dce8f4' : (isNight ? '#2b3340' : '#575e68');
    ctx.fillRect(px + 2, 84, w - 4, 5);
    ctx.fillStyle = isWinter ? '#ffffff' : '#94a3b8';
    ctx.fillRect(overX, 88, w + 1, 2);

    ctx.fillStyle = isNight ? '#9c968a' : '#eae4d7';
    ctx.fillRect(px, 90, w, 18);
    ctx.fillStyle = isNight ? '#757066' : '#bfb8a8';
    ctx.fillRect(px, 95, w, 1);
    ctx.fillRect(overX, 105, w + 1, 3);

    // Затенённая ниша лоджии
    ctx.fillStyle = isNight ? '#69645a' : '#c4bcad';
    ctx.fillRect(px + 4, 108, w - 8, 98);
    ctx.fillStyle = 'rgba(15, 20, 30, 0.22)';
    ctx.fillRect(px + 4, 108, w - 8, 6);

    // Рустованный первый этаж
    ctx.fillStyle = isNight ? '#8f8a7e' : '#dfd9cb';
    ctx.fillRect(px, 220, w, 40);
    ctx.fillStyle = isNight ? '#706c62' : '#bfb8a8';
    for (let row = 0, ry = 225; ry < 260; ry += 6, row++) {
      ctx.fillRect(px, ry, w, 1);
      const shift = (row % 2) * 7;
      for (let rx = px + 3 + shift; rx < px + w; rx += 14) {
        ctx.fillRect(rx, ry - 5, 1, 5);
      }
    }
    ctx.fillStyle = '#4a352d';
    ctx.fillRect(px, 260, w, 4);
    ctx.fillStyle = '#2e1f1a';
    ctx.fillRect(px, 264, w, 2);

    // Светлый каменный парапет под колоннами — в точности как в центре здания
    ctx.fillStyle = isWinter ? '#f5f8fc' : '#dcd6c8';
    ctx.fillRect(px, 206, w, 3);
    ctx.fillStyle = isNight ? '#9e988c' : '#e5dfd2';
    ctx.fillRect(px, 209, w, 8);
    ctx.fillStyle = isNight ? '#706b62' : '#b5ada0';
    ctx.fillRect(px, 217, w, 3);

    for (let k = 0; k < 4; k++) {
      const row = this.auditoriumRows[rowStartIdx + k];
      for (const wx of row.xs) {
        this._drawAuditoriumWindow(ctx, wx, row.y, row.w, row.h, row.lit);
      }
    }

    for (const pierX of [px, px + w - 5]) {
      ctx.fillStyle = isNight ? '#aba598' : '#ece7dc';
      ctx.fillRect(pierX, 108, 5, 98);
      ctx.fillStyle = isNight ? '#c4beb2' : '#faf7f2';
      ctx.fillRect(pierX, 108, 2, 98);
    }

    for (const cx of colCenters) {
      ctx.fillStyle = 'rgba(20, 26, 38, 0.24)';
      ctx.fillRect(cx + 3, 110, 2, 96);

      ctx.fillStyle = '#5b6370';
      ctx.fillRect(cx - 3, 113, 7, 89);
      ctx.fillStyle = '#f4f5f7';
      ctx.fillRect(cx - 2, 113, 5, 89);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 2, 113, 2, 89);
      ctx.fillStyle = '#cfd6df';
      ctx.fillRect(cx + 1, 113, 2, 89);

      ctx.fillStyle = '#6b7280';
      ctx.fillRect(cx - 4, 108, 9, 5);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 3, 109, 7, 3);

      ctx.fillStyle = '#6b7280';
      ctx.fillRect(cx - 4, 202, 9, 4);
      ctx.fillStyle = '#e5e9f0';
      ctx.fillRect(cx - 3, 203, 7, 3);
      ctx.fillStyle = '#aeb6c2';
      ctx.fillRect(cx - 5, 205, 11, 2);
    }
  }

  _drawAuditoriumWindow(ctx, x, y, w, h, lit) {
    const isWinter = this.season === 'winter';
    ctx.fillStyle = '#40362e';
    ctx.fillRect(x, y, w, h);

    if (lit) {
      ctx.fillStyle = '#f6cf78';
      ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
      ctx.fillStyle = '#d99f38';
      ctx.fillRect(x + 1, y + 1, w - 2, 3);
      ctx.fillRect(x + 1, y + h - 4, w - 2, 3);
      ctx.fillStyle = '#fff5c2';
      ctx.fillRect(x + 2, y + 2, 2, 4);
    } else {
      ctx.fillStyle = '#1d2633';
      ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
      ctx.fillStyle = '#314359';
      ctx.fillRect(x + 2, y + 2, 2, h - 4);
    }

    ctx.fillStyle = '#362f29';
    ctx.fillRect(x + Math.floor(w / 2), y + 1, 1, h - 2);
    ctx.fillRect(x + 1, y + 6, w - 2, 1);
    if (h >= 20) {
      ctx.fillRect(x + 1, y + 13, w - 2, 1);
    }

    ctx.fillStyle = isWinter ? '#f4f7fb' : '#cfc8ba';
    ctx.fillRect(x - 1, y + h, w + 2, 2);
  }

  _drawPairedWingWindow(ctx, x, y, h, lit) {
    const isWinter = this.season === 'winter';
    for (const ox of [0, 8]) {
      const nx = x + ox;
      ctx.fillStyle = '#453b32';
      ctx.fillRect(nx, y, 7, h);

      if (lit) {
        ctx.fillStyle = '#f6cf78';
        ctx.fillRect(nx + 1, y + 1, 5, h - 2);
        ctx.fillStyle = '#d99f38';
        ctx.fillRect(nx + 1, y + 1, 5, 3);
        ctx.fillRect(nx + 1, y + h - 4, 5, 3);
        ctx.fillStyle = '#fff5c2';
        ctx.fillRect(nx + 2, y + 2, 2, 4);
      } else {
        ctx.fillStyle = '#1f2937';
        ctx.fillRect(nx + 1, y + 1, 5, h - 2);
        ctx.fillStyle = '#33465e';
        ctx.fillRect(nx + 2, y + 2, 2, h - 4);
      }
    }

    this._drawPairedWingMullions(ctx, x, y, h);

    ctx.fillStyle = isWinter ? '#f4f7fb' : '#dcd5c7';
    ctx.fillRect(x - 1, y + h, 17, 2);
  }

  _drawPairedWingMullions(ctx, x, y, h) {
    ctx.fillStyle = '#38322c';
    for (const ox of [0, 8]) {
      const nx = x + ox;
      ctx.fillRect(nx + 3, y + 1, 1, h - 2);
      ctx.fillRect(nx + 1, y + 6, 5, 1);
      ctx.fillRect(nx + 1, y + 10, 2, 1);
    }
  }

  _drawWindow(ctx, x, y, w, h, lit) {
    const isWinter = this.season === 'winter';
    ctx.fillStyle = '#453b32';
    ctx.fillRect(x, y, w, h);

    if (lit) {
      ctx.fillStyle = '#f6cf78';
      ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
      ctx.fillStyle = '#d99f38';
      ctx.fillRect(x + 1, y + 1, w - 2, 3);
      ctx.fillRect(x + 1, y + h - 4, w - 2, 3);
      ctx.fillStyle = '#fff5c2';
      ctx.fillRect(x + 2, y + 2, 3, 4);
      ctx.fillRect(x + w - 5, y + 2, 3, 4);
    } else {
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
      ctx.fillStyle = '#33465e';
      ctx.fillRect(x + 2, y + 2, 3, h - 4);
      ctx.fillRect(x + w - 5, y + 2, 3, h - 4);
    }

    this._drawWindowMullions(ctx, x, y, w, h);
    ctx.fillStyle = isWinter ? '#f4f7fb' : '#dcd5c7';
    ctx.fillRect(x - 1, y + h, w + 2, 2);
  }

  _drawWindowMullions(ctx, x, y, w, h) {
    ctx.fillStyle = '#38322c';
    ctx.fillRect(x + 5, y + 1, 1, h - 2);
    ctx.fillRect(x + 9, y + 1, 1, h - 2);
    ctx.fillRect(x + 1, y + 6, w - 2, 1);
  }

  _drawMainFacadeAndUpperAttic(ctx) {
    const isNight = this.isNight;
    const isWinter = this.season === 'winter';

    // Центральный шпиль громоотвода
    ctx.fillStyle = isNight ? '#94a3b8' : '#475569';
    ctx.fillRect(320, 12, 1, 30);

    // Две трубы ТЭЦ МЭИ со смотровой площадкой и лестницей
    for (const px of [301, 310]) {
      ctx.fillStyle = '#ef4444'; ctx.fillRect(px, 13, 3, 6);
      ctx.fillStyle = '#dc2626'; ctx.fillRect(px + 2, 13, 1, 6);
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(px, 13, 3, 1);
      ctx.fillRect(px, 16, 3, 1);

      ctx.fillStyle = isNight ? '#cbd5e1' : '#ffffff';
      ctx.fillRect(px, 19, 3, 6);
      ctx.fillStyle = isNight ? '#94a3b8' : '#e2e8f0';
      ctx.fillRect(px + 2, 19, 1, 6);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(px + 1, 20, 1, 1);
      ctx.fillRect(px + 1, 22, 1, 2);

      ctx.fillStyle = '#ef4444'; ctx.fillRect(px, 25, 3, 4);
      ctx.fillStyle = '#dc2626'; ctx.fillRect(px + 2, 25, 1, 4);

      ctx.fillStyle = isNight ? '#94a3b8' : '#f1f5f9';
      ctx.fillRect(px, 29, 3, 6);
      ctx.fillStyle = isNight ? '#64748b' : '#cbd5e1';
      ctx.fillRect(px + 2, 29, 1, 6);

      ctx.fillStyle = '#dc2626'; ctx.fillRect(px, 35, 3, 5);
      ctx.fillStyle = '#991b1b'; ctx.fillRect(px + 2, 35, 1, 5);

      ctx.fillStyle = isNight ? '#94a3b8' : '#e2e8f0';
      ctx.fillRect(px, 40, 3, 3);
    }

    const frameCol = isNight ? '#94a3b8' : '#f8fafc';
    ctx.fillStyle = frameCol;
    ctx.fillRect(299, 29, 1, 13);
    ctx.fillRect(314, 29, 1, 13);
    ctx.fillRect(299, 34, 16, 1);
    ctx.fillRect(299, 39, 16, 1);
    this._drawPixelLine(ctx, 299, 29, 303, 34, frameCol, 1);
    this._drawPixelLine(ctx, 314, 29, 310, 34, frameCol, 1);
    this._drawPixelLine(ctx, 299, 39, 303, 34, frameCol, 1);
    this._drawPixelLine(ctx, 314, 39, 310, 34, frameCol, 1);

    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(304, 29, 1, 13);
    ctx.fillRect(309, 29, 1, 13);
    ctx.fillRect(304, 35, 6, 1);
    this._drawPixelLine(ctx, 305, 29, 308, 35, '#2563eb', 1);
    this._drawPixelLine(ctx, 308, 36, 305, 41, '#2563eb', 1);
    ctx.fillStyle = '#60a5fa';
    for (let sy = 30; sy <= 40; sy += 2) {
      if (sy === 35) continue;
      ctx.fillRect(306, sy, 2, 1);
    }

    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(298, 26, 19, 1);
    ctx.fillStyle = '#2563eb';
    for (const rx of [298, 302, 306, 310, 316]) {
      ctx.fillRect(rx, 26, 1, 2);
    }
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(298, 28, 19, 2);
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(298, 29, 19, 1);

    // БОЛЬШОЙ ПРЯМОУГОЛЬНЫЙ ЦЕНТРАЛЬНЫЙ АТТИК (x = 190..450, внутри него вписан треугольный фронтон)
    const rw = RISALIT_X2 - RISALIT_X1;
    ctx.fillStyle = isNight ? '#969186' : '#eae4d7';
    ctx.fillRect(RISALIT_X1, 45, rw, 65);

    ctx.fillStyle = isWinter ? '#f8fbff' : '#94a3b8';
    ctx.fillRect(RISALIT_X1 - 2, 41, rw + 4, 3);
    ctx.fillStyle = isNight ? '#757066' : '#bfb8a8';
    ctx.fillRect(RISALIT_X1 - 2, 44, rw + 4, 2);
    ctx.fillStyle = isNight ? '#aba59a' : '#f4efe4';
    ctx.fillRect(RISALIT_X1 - 1, 46, rw + 2, 3);

    // Внутренняя рамка прямоугольного аттика
    ctx.fillStyle = isNight ? '#827d73' : '#d5cec0';
    ctx.fillRect(RISALIT_X1, 49, 4, 50);
    ctx.fillRect(RISALIT_X2 - 4, 49, 4, 50);
    ctx.fillRect(RISALIT_X1 + 4, 50, rw - 8, 1);

    // Боковые пилоны («плечи») центрального прямоугольника слева (190..212) и справа (428..450)
    const drawRisalitPylon = (px, pw, winX, lit) => {


      // Карниз с зубчиками на уровне фриза
      ctx.fillStyle = isWinter ? '#ffffff' : (isNight ? '#b5afa2' : '#f0ebe0');
      ctx.fillRect(px - 1, 98, pw + 2, 2);
      ctx.fillStyle = isNight ? '#9e988c' : '#e5dfd2';
      ctx.fillRect(px, 100, pw, 6);
      ctx.fillStyle = isNight ? '#706b62' : '#b5ada0';
      for (let dx = px + 1; dx < px + pw - 1; dx += 4) {
        ctx.fillRect(dx, 102, 2, 2);
      }
      ctx.fillRect(px, 106, pw, 2);

      // Гладкая каменная стена пилона
      ctx.fillStyle = isNight ? '#969084' : '#e8e2d5';
      ctx.fillRect(px, 108, pw, 98);
      ctx.fillStyle = isNight ? '#7c776d' : '#cbc3b4';
      ctx.fillRect(px, 141, pw, 1);
      ctx.fillRect(px, 170, pw, 1);

      // Верхнее боковое окно в классическом обрамлении с треугольным сандриком
      for (let r = 0; r < 6; r++) {
        const sw = 2 + r * 2;
        const sx = winX + 4 - (sw >> 1);
        ctx.fillStyle = r === 0 ? (isWinter ? '#ffffff' : '#f5f1e8') : (isNight ? '#b5afa2' : '#f2ede2');
        ctx.fillRect(sx, 174 + r, sw, 1);
      }
      ctx.fillStyle = isNight ? '#706b62' : '#aba394';
      ctx.fillRect(winX - 3, 180, 14, 2);

      // Боковые колонки наличника и само окно (8x20)
      ctx.fillStyle = isNight ? '#aba598' : '#f2ede2';
      ctx.fillRect(winX - 2, 182, 2, 24);
      ctx.fillRect(winX + 8, 182, 2, 24);
      this._drawAuditoriumWindow(ctx, winX, 182, 8, 20, lit);
    };

    const sLit = this.sideRisalitLit || [true, true, true, false];
    drawRisalitPylon(RISALIT_X1, PORTICO_X1 - RISALIT_X1, 197, sLit[0]);
    drawRisalitPylon(PORTICO_X2, RISALIT_X2 - PORTICO_X2, 435, sLit[1]);

    // Углублённая стена за 6 колоннами центрального портика (212..428)
    ctx.fillStyle = isNight ? '#8f897d' : '#e3ddd0';
    ctx.fillRect(PORTICO_X1, 110, PORTICO_X2 - PORTICO_X1, 98);
    ctx.fillStyle = 'rgba(20, 26, 38, 0.18)';
    ctx.fillRect(PORTICO_X1, 110, 3, 96);
    ctx.fillRect(PORTICO_X2 - 3, 110, 3, 96);

    ctx.fillStyle = isNight ? '#635f56' : '#a8a092';
    ctx.fillRect(PORTICO_X1, 110, PORTICO_X2 - PORTICO_X1, 4);
    ctx.fillStyle = isNight ? '#7a756b' : '#c8c0b2';
    ctx.fillRect(PORTICO_X1, 114, PORTICO_X2 - PORTICO_X1, 2);

    ctx.fillStyle = isNight ? '#a39d90' : '#f0ebe0';
    ctx.fillRect(PORTICO_X1, 141, PORTICO_X2 - PORTICO_X1, 3);
    ctx.fillRect(PORTICO_X1, 170, PORTICO_X2 - PORTICO_X1, 3);
    ctx.fillStyle = isNight ? '#757066' : '#c4bcad';
    ctx.fillRect(PORTICO_X1, 144, PORTICO_X2 - PORTICO_X1, 1);
    ctx.fillRect(PORTICO_X1, 173, PORTICO_X2 - PORTICO_X1, 1);
  }

  _drawPorticoWindowsAndSilhouettes(ctx) {
    for (const win of this.porticoWindows) {
      this._drawPairedWingWindow(ctx, win.x, win.y, win.h, win.lit);

      for (const s of this.silhouettes) {
        if (s.floor !== win.floor) continue;
        if (s.x + 5 < win.x || s.x - 5 > win.x + win.w) continue;

        ctx.save();
        ctx.beginPath();
        ctx.rect(win.x + 1, win.y + 1, 5, win.h - 2);
        ctx.rect(win.x + 9, win.y + 1, 5, win.h - 2);
        ctx.clip();

        this._drawWindowSilhouette(ctx, s, win.y + win.h - 1, true, s.dir);
        ctx.restore();
      }

      this._drawPairedWingMullions(ctx, win.x, win.y, win.h);
    }
  }

_drawWindowSilhouette(ctx, obj, sy, isMoving, dir = 1) {
    if (!obj.silReady) {
      obj.silReady = true;
      obj.isFemale = Math.random() < 0.48;
      // Разный рост: от 6px (невысокие) до 9–10px (высокие) над подоконником
      obj.torsoH = obj.isFemale
        ? (3 + Math.floor(Math.random() * 3))
        : (4 + Math.floor(Math.random() * 3));
    }

    const sx = Math.round(obj.x);
    const bob = (isMoving && Math.sin(obj.phase) > 0.3) ? 1 : 0;
    const tH = obj.torsoH + bob;
    const headTop = sy - tH - 3;

    ctx.fillStyle = '#4c351e';
    ctx.fillRect(sx - 1, headTop, 3, 3);

    if (obj.isFemale) {
      if (dir === 0) {
        ctx.fillRect(sx - 2, headTop + 1, 1, 3);
        ctx.fillRect(sx + 2, headTop + 1, 1, 3);
      } else {
        const backSide = dir > 0 ? -2 : 2;
        ctx.fillRect(sx + backSide, headTop + 1, 1, 3);
      }
      // Ровный стройный силуэт 3px без широких бёдер
      ctx.fillRect(sx - 1, sy - tH, 3, tH);
    } else {
      // Высокие и широкоплечие мужские силуэты (5px плечи)
      if (obj.torsoH >= 6) {
        ctx.fillRect(sx - 1, headTop + 3, 3, 1);
        ctx.fillRect(sx - 2, sy - tH + 1, 5, tH - 1);
      } else {
        ctx.fillRect(sx - 2, sy - tH, 5, tH);
      }
    }
  }

  _drawColumnPair(ctx, cx) {
    ctx.fillStyle = 'rgba(28, 34, 48, 0.22)';
    ctx.fillRect(cx + 9, COLUMN_TOP_Y + 2, 4, COLUMN_BOT_Y - COLUMN_TOP_Y - 2);

    for (const ox of [-8, 1]) {
      const sx = cx + ox;
      ctx.fillStyle = '#5b6370';
      ctx.fillRect(sx - 1, COLUMN_TOP_Y + 6, 9, COLUMN_BOT_Y - COLUMN_TOP_Y - 12);

      ctx.fillStyle = '#f4f5f7';
      ctx.fillRect(sx, COLUMN_TOP_Y + 6, 7, COLUMN_BOT_Y - COLUMN_TOP_Y - 12);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx + 1, COLUMN_TOP_Y + 6, 2, COLUMN_BOT_Y - COLUMN_TOP_Y - 12);
      ctx.fillStyle = '#cfd6df';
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
  }

  _drawPedimentRoofAndFrieze(ctx) {
    const isWinter = this.season === 'winter';
    const isNight = this.isNight;

    // Фриз строго над 6-колонным портиком (212..428), внутри большого прямоугольника (190..450)
    ctx.fillStyle = isNight ? '#c4beb2' : '#eae4d7';
    ctx.fillRect(212, 94, 216, 16);
    ctx.fillStyle = isWinter ? '#ffffff' : '#dfd9cc';
    ctx.fillRect(210, 94, 220, 2);
    ctx.fillStyle = '#b8b0a2';
    ctx.fillRect(211, 96, 218, 2);
    ctx.fillStyle = isNight ? '#d6d0c4' : '#faf7f0';
    ctx.fillRect(212, 107, 216, 2);
    ctx.fillStyle = '#9e9688';
    ctx.fillRect(212, 109, 216, 1);

    ctx.fillStyle = isNight ? '#d8d2c5' : '#f4efe4';
    ctx.fillRect(216, 98, 208, 8);
    ctx.fillStyle = '#bcb4a5';
    ctx.fillRect(216, 98, 208, 1);
    ctx.fillRect(216, 105, 208, 1);

    ctx.fillRect(232, 98, 1, 8);
    ctx.fillRect(407, 98, 1, 8);
    for (const rx of [218, 409]) {
      ctx.fillStyle = '#aba394';
      for (let ox = 0; ox < 13; ox += 4) {
        ctx.fillRect(rx + ox, 100 + ((ox >> 2) % 2), 3, 3);
      }
      ctx.fillStyle = '#faf7f0';
      for (let ox = 1; ox < 12; ox += 4) {
        ctx.fillRect(rx + ox, 100, 2, 2);
      }
    }

    drawFriezeText(ctx, 'МОСКОВСКИЙ ЭНЕРГЕТИЧЕСКИЙ ИНСТИТУТ', 320, 100, '#464038');

    // Треугольный фронтон (212..428, y = 53..94), вписанный внутрь прямоугольного аттика
    const peakX = 320, peakY = 53, baseY = 94, halfW = 108;
    for (let y = peakY; y <= baseY; y++) {
      const t = (y - peakY) / (baseY - peakY);
      const span = Math.round(halfW * t);
      ctx.fillStyle = isWinter ? '#ffffff' : '#94a3b8';
      ctx.fillRect(peakX - span - 1, y - 1, span * 2 + 3, 1);
      ctx.fillStyle = isNight ? '#d8d2c6' : '#f5f1e8';
      ctx.fillRect(peakX - span, y, span * 2 + 1, 1);
      if (span > 3) {
        ctx.fillStyle = isNight ? '#c2bcb0' : '#e8e2d5';
        ctx.fillRect(peakX - span + 3, y, (span - 3) * 2 + 1, 1);
      }
    }

    ctx.fillStyle = isNight ? '#e2dcd0' : '#fbf9f5';
    ctx.fillRect(peakX - halfW, baseY - 2, halfW * 2 + 1, 2);

    const inPeakY = 60, inBaseY = 90, inHalfW = 85;
    for (let y = inPeakY; y <= inBaseY; y++) {
      const t = (y - inPeakY) / (inBaseY - inPeakY);
      const span = Math.round(inHalfW * t);
      ctx.fillStyle = '#aba396';
      ctx.fillRect(peakX - span - 1, y, span * 2 + 3, 1);
      ctx.fillStyle = isNight ? '#b8b1a4' : '#dad3c5';
      ctx.fillRect(peakX - span, y, span * 2 + 1, 1);
    }

    const drawReliefSide = (dir) => {
      const x1 = dir === -1 ? peakX - 46 : peakX + 14;
      const x2 = dir === -1 ? peakX - 33 : peakX + 19;
      const x1In = dir === -1 ? peakX - 43 : peakX + 15;
      const x2In = dir === -1 ? peakX - 31 : peakX + 21;

      ctx.fillStyle = '#a39b8e';
      ctx.fillRect(x1, 77, 32, 10);
      ctx.fillRect(x2, 73, 14, 4);

      ctx.fillStyle = isNight ? '#dfd9cd' : '#f5f0e6';
      ctx.fillRect(x1In, 78, 28, 4);
      ctx.fillRect(x2In, 74, 10, 2);

      ctx.fillStyle = '#948c80';
      for (let k = 0; k < 4; k++) {
        const fx = dir === -1 ? (peakX - 20 - k * 7) : (peakX + 16 + k * 7);
        ctx.fillRect(fx, 81 + (k % 2), 4, 5);
      }
    };
    drawReliefSide(-1);
    drawReliefSide(1);

    const mx = peakX, my = 79;
    ctx.fillStyle = '#9e9689';
    ctx.fillRect(mx - 8, my - 7, 17, 14);
    ctx.fillRect(mx - 9, my - 5, 19, 10);
    ctx.fillStyle = isNight ? '#e5dfd4' : '#faf7f2';
    ctx.fillRect(mx - 7, my - 6, 15, 12);
    ctx.fillRect(mx - 8, my - 4, 17, 8);
    ctx.fillStyle = isNight ? '#c4bdb0' : '#dfd8ca';
    ctx.fillRect(mx - 5, my - 4, 11, 8);

    ctx.fillStyle = '#948c80';
    ctx.fillRect(mx - 2, my - 3, 5, 4);
    ctx.fillRect(mx - 4, my + 2, 9, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(mx - 1, my - 2, 3, 3);

    ctx.fillStyle = '#b5ada0';
    for (let dx = 214; dx < 426; dx += 4) {
      ctx.fillRect(dx, 92, 2, 2);
    }
  }

  // Физические корпуса прожекторов и настенных бра (днём видны выключенными)
  _drawLightFixtures(ctx) {
    // 1. Мини-прожекторы на полке внутри вписанного фронтона
    for (let fx = 240; fx <= 400; fx += 16) {
      ctx.fillStyle = '#334155';
      ctx.fillRect(fx - 1, 91, 3, 2);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(fx, 91, 1, 1);
    }

    // Светодиодные шины вдоль фриза, боковых выступов ризалита, крыльев и павильонов
    ctx.fillStyle = '#525a66';
    ctx.fillRect(211, 93, 218, 1);
    ctx.fillRect(212, 108, 216, 1);
    ctx.fillRect(RISALIT_X1, 99, PORTICO_X1 - RISALIT_X1, 1);
    ctx.fillRect(PORTICO_X2, 99, RISALIT_X2 - PORTICO_X2, 1);
    ctx.fillRect(LEFT_PAV_X1, 89, 54, 1);
    ctx.fillRect(RIGHT_PAV_X1, 89, 54, 1);
    ctx.fillRect(LEFT_PAV_X1, 105, 54, 1);
    ctx.fillRect(RIGHT_PAV_X1, 105, 54, 1);
    ctx.fillRect(LEFT_PAV_X2, 103, RISALIT_X1 - LEFT_PAV_X2, 1);
    ctx.fillRect(RISALIT_X2, 103, RIGHT_PAV_X1 - RISALIT_X2, 1);

    // 2. Прожекторы у баз 6 парных колонн портика
    for (const cx of COLUMN_XS) {
      for (const ox of [-8, 1]) {
        const sx = cx + ox;
        ctx.fillStyle = '#2b3340';
        ctx.fillRect(sx + 2, 204, 3, 2);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(sx + 2, 204, 3, 1);
      }
    }

    // 3. Короткие прожекторы по бокам верхних окон с сандриками на центральном ризалите
    for (const px of [192, 208, 430, 446]) {
      ctx.fillStyle = '#2b3340';
      ctx.fillRect(px, 204, 2, 2);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(px, 204, 2, 1);
    }

    // 4. Прожекторы строго на 3 пилястрах каждого крыла и колоннах угловых павильонов (без стыка!)
    const wingUplightXs = [
      48, 63, 80, 97,
      123, 145, 167,
      472, 494, 516,
      542, 557, 574, 591
    ];
    for (const ux of wingUplightXs) {
      ctx.fillStyle = '#2b3340';
      ctx.fillRect(ux - 1, 204, 3, 2);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(ux, 204, 1, 1);
    }

    // 5. Двусторонние настенные бра 1-го этажа центрального блока (вокруг боковых окон и 5 арок)
    const centralSconceXs = [
      192, 208,
      218,
      253, 260,
      295, 302,
      337, 344,
      379, 386,
      420,
      430, 446
    ];
    for (const sx of centralSconceXs) {
      ctx.fillStyle = '#2b3340';
      ctx.fillRect(sx, 238, 2, 5);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(sx, 238, 2, 1);
      ctx.fillRect(sx, 242, 2, 1);
    }

    // 6. Двусторонние бра на пилястрах 1-го этажа крыльев и угловых павильонов
    const warmSconceXs = [
      48, 64, 81, 97, 122, 144, 166,
      471, 493, 515, 542, 558, 575, 591
    ];
    for (const wx of warmSconceXs) {
      ctx.fillStyle = '#38322c';
      ctx.fillRect(wx, 237, 2, 5);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(wx, 237, 2, 1);
      ctx.fillRect(wx, 241, 2, 1);
    }
  }

  _drawNightIllumination(ctx) {
    // 1. Холодно-белая подсветка вписанного треугольного фронтона и фриза
    const peakX = 320, inPeakY = 60, inBaseY = 91, inHalfW = 85;
    for (let y = inPeakY; y <= inBaseY; y++) {
      const t = (y - inPeakY) / (inBaseY - inPeakY);
      const span = Math.round(inHalfW * t);
      const alpha = (0.14 + 0.36 * t * t).toFixed(2);
      ctx.fillStyle = 'rgba(240, 249, 255, ' + alpha + ')';
      ctx.fillRect(peakX - span, y, span * 2 + 1, 1);
    }

    this._drawPixelLine(ctx, 211, 93, 320, 53, 'rgba(240, 249, 255, 0.68)', 1);
    this._drawPixelLine(ctx, 320, 53, 429, 93, 'rgba(240, 249, 255, 0.68)', 1);

    ctx.fillStyle = 'rgba(186, 230, 253, 0.28)';
    ctx.fillRect(211, 91, 218, 19);
    ctx.fillStyle = '#f0f9ff';
    ctx.fillRect(211, 93, 218, 2);
    ctx.fillRect(212, 107, 216, 2);

    // Подсветка карнизов с зубчиками на боковых выступах ризалита (190..212 и 428..450)
    ctx.fillStyle = 'rgba(186, 230, 253, 0.34)';
    ctx.fillRect(RISALIT_X1, 98, PORTICO_X1 - RISALIT_X1, 8);
    ctx.fillRect(PORTICO_X2, 98, RISALIT_X2 - PORTICO_X2, 8);
    ctx.fillStyle = '#f0f9ff';
    ctx.fillRect(RISALIT_X1, 99, PORTICO_X1 - RISALIT_X1, 2);
    ctx.fillRect(PORTICO_X2, 99, RISALIT_X2 - PORTICO_X2, 2);

    // 2. Светодиодная линия вдоль карниза обоих крыльев и угловых павильонов
    ctx.fillStyle = 'rgba(186, 230, 253, 0.32)';
    ctx.fillRect(LEFT_PAV_X1, 88, 54, 4);
    ctx.fillRect(RIGHT_PAV_X1, 88, 54, 4);
    ctx.fillRect(LEFT_PAV_X1, 102, RISALIT_X1 - LEFT_PAV_X1, 8);
    ctx.fillRect(RISALIT_X2, 102, RIGHT_PAV_X2 - RISALIT_X2, 8);

    ctx.fillStyle = '#f0f9ff';
    ctx.fillRect(LEFT_PAV_X1, 89, 54, 1);
    ctx.fillRect(RIGHT_PAV_X1, 89, 54, 1);
    ctx.fillRect(LEFT_PAV_X1, 105, 54, 2);
    ctx.fillRect(RIGHT_PAV_X1, 105, 54, 2);
    ctx.fillRect(LEFT_PAV_X2, 103, RISALIT_X1 - LEFT_PAV_X2, 2);
    ctx.fillRect(RISALIT_X2, 103, RIGHT_PAV_X1 - RISALIT_X2, 2);

    // 3. Лучи прожекторов на 6 парных колоннах портика
    for (const cx of COLUMN_XS) {
      for (const ox of [-8, 1]) {
        const sx = cx + ox;
        ctx.fillStyle = 'rgba(224, 242, 254, 0.22)';
        ctx.fillRect(sx, 111, 7, 93);
        ctx.fillStyle = 'rgba(240, 249, 255, 0.25)';
        ctx.fillRect(sx, 154, 7, 50);
        ctx.fillStyle = 'rgba(240, 249, 255, 0.38)';
        ctx.fillRect(sx - 1, 184, 9, 20);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.fillRect(sx - 1, 110, 9, 3);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(sx + 1, 203, 5, 2);
      }
    }

    // Аккуратные лучи по бокам верхних окон с сандриками (внутри пилонов 190..212 и 428..450)
    for (const px of [192, 208, 430, 446]) {
      ctx.fillStyle = 'rgba(224, 242, 254, 0.16)';
      ctx.fillRect(px - 1, 146, 4, 58);
      ctx.fillStyle = 'rgba(240, 249, 255, 0.28)';
      ctx.fillRect(px - 1, 174, 4, 30);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.fillRect(px - 1, 192, 4, 12);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px, 203, 2, 2);
    }

    // Лучи на 3 пилястрах каждого крыла и колоннах угловых павильонов
    const wingUplightXs = [
      48, 63, 80, 97,
      123, 145, 167,
      472, 494, 516,
      542, 557, 574, 591
    ];
    for (const ux of wingUplightXs) {
      ctx.fillStyle = 'rgba(224, 242, 254, 0.18)';
      ctx.fillRect(ux - 2, 110, 5, 94);
      ctx.fillStyle = 'rgba(240, 249, 255, 0.26)';
      ctx.fillRect(ux - 2, 162, 5, 42);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.fillRect(ux - 3, 190, 7, 14);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(ux - 1, 203, 3, 2);
    }

    // 4. Холодно-белые лучи вверх-вниз на всём 1-м этаже центрального ризалита (190..450)
    const centralSconceXs = [
      192, 208,
      218,
      253, 260,
      295, 302,
      337, 344,
      379, 386,
      420,
      430, 446
    ];
    for (const sx of centralSconceXs) {
      ctx.fillStyle = 'rgba(224, 242, 254, 0.22)';
      ctx.fillRect(sx - 2, 221, 6, 17);
      ctx.fillRect(sx - 2, 243, 6, 16);
      ctx.fillStyle = 'rgba(240, 249, 255, 0.45)';
      ctx.fillRect(sx - 1, 225, 4, 13);
      ctx.fillRect(sx - 1, 243, 4, 13);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx, 237, 2, 2);
      ctx.fillRect(sx, 242, 2, 2);
    }

    ctx.fillStyle = 'rgba(224, 242, 254, 0.14)';
    ctx.fillRect(RISALIT_X1, 261, RISALIT_X2 - RISALIT_X1, 9);

    // 5. Тёплые золотистые лучи вверх-вниз на 1-м этаже боковых крыльев и павильонов
    const warmSconceXs = [
      48, 64, 81, 97, 122, 144, 166,
      471, 493, 515, 542, 558, 575, 591
    ];
    for (const wx of warmSconceXs) {
      ctx.fillStyle = 'rgba(255, 196, 105, 0.22)';
      ctx.fillRect(wx - 2, 222, 6, 15);
      ctx.fillRect(wx - 2, 242, 6, 16);
      ctx.fillStyle = 'rgba(254, 215, 130, 0.44)';
      ctx.fillRect(wx - 1, 227, 4, 10);
      ctx.fillRect(wx - 1, 242, 4, 11);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(wx, 236, 2, 2);
      ctx.fillRect(wx, 241, 2, 2);
    }

    if (this.isPrecip && this.season !== 'winter') {
      for (const cx of COLUMN_XS) {
        ctx.fillStyle = 'rgba(224, 242, 254, 0.11)';
        ctx.fillRect(cx - 8, 271, 16, 19);
        ctx.fillStyle = 'rgba(224, 242, 254, 0.07)';
        ctx.fillRect(cx - 6, 295, 12, 16);
      }
    }
  }

  _drawPrecipitation(ctx) {
    const vw = this.viewW;
    const vh = this.viewH - (this.appMode === 'game' ? this.padBot : 0);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, vw, vh);
    ctx.clip();

    if (this.season === 'winter') {
      ctx.fillStyle = 'rgba(241, 245, 249, 0.86)';
      for (let i = 0; i < this.weatherDrops.length; i++) {
        const d = this.weatherDrops[i];
        const sy = (d.y + this.time * d.speed) % (vh + 8) - 4;
        const sx = (d.x + Math.sin(this.time * 1.6 + d.phase) * 6 + vw) % vw;
        const sz = (i % 6 === 0) ? 2 : 1;
        ctx.fillRect(Math.round(sx), Math.round(sy), sz, sz);
      }
    } else {
      ctx.fillStyle = this.isNight ? 'rgba(148, 190, 235, 0.45)' : 'rgba(205, 230, 255, 0.58)';
      for (const d of this.weatherDrops) {
        const rainSpd = d.speed * 13;
        const sy = (d.y + this.time * rainSpd) % (vh + 12) - 6;
        const sx = ((d.x - this.time * rainSpd * 0.18) % vw + vw) % vw;
        const ix = Math.round(sx);
        const iy = Math.round(sy);
        ctx.fillRect(ix, iy, 1, 3);
        ctx.fillRect(ix - 1, iy + 3, 1, 3);
      }

      ctx.fillStyle = this.isNight ? 'rgba(186, 220, 255, 0.42)' : 'rgba(235, 246, 255, 0.62)';
      for (let i = 0; i < 44; i++) {
        const prog = (this.time * 2.8 + i * 0.29) % 1;
        if (prog > 0.45) continue;
        const rx = (i * 73 + Math.floor(this.time * 2.8 + i * 0.29) * 41) % (vw - 12) + 6;
        const ry = this.padY + 270 + ((i * 31) % 86);
        if (prog < 0.2) {
          ctx.fillRect(rx, ry, 2, 1);
        } else {
          ctx.fillRect(rx - 1, ry, 1, 1);
          ctx.fillRect(rx + 2, ry, 1, 1);
        }
      }
    }

    ctx.restore();
  }

  _drawClouds(ctx) {
    for (const cl of this.clouds) {
      const x = Math.round(cl.x);
      const y = Math.round(cl.y);
      let mainCol, shadeCol;
      if (this.isNight) {
        mainCol  = this.isPrecip ? '#222b3d' : (cl.layer === 1 ? '#293856' : '#1f2c46');
        shadeCol = '#141c2e';
      } else if (this.isPrecip) {
        mainCol  = cl.layer === 1 ? '#b8c7d9' : '#9fb1c7';
        shadeCol = '#7f93ab';
      } else {
        mainCol  = cl.layer === 1 ? '#ffffff' : '#dceeff';
        shadeCol = cl.layer === 1 ? '#cbe3fa' : '#b2d5f5';
      }

      ctx.fillStyle = shadeCol;
      ctx.fillRect(x + 2, y + cl.h - 4, cl.w - 4, 4);
      ctx.fillRect(x, y + cl.h - 6, cl.w, 3);

      ctx.fillStyle = mainCol;
      ctx.fillRect(x + 2, y + cl.h - 8, cl.w - 4, 5);
      ctx.fillRect(x + 7, y + 2, Math.round(cl.w * 0.34), cl.h - 6);
      ctx.fillRect(x + Math.round(cl.w * 0.28), y, Math.round(cl.w * 0.38), cl.h - 4);
      ctx.fillRect(x + Math.round(cl.w * 0.56), y + 3, Math.round(cl.w * 0.3), cl.h - 7);
    }
  }

  // Перспективный скос краёв центральной площади (расширяется к зрителю: 182->174 слева и 458->466 справа)
  _getInnerLeftLawnX2(y) {
    const t = Math.max(0, Math.min(1, (y - 270) / 19));
    return Math.round(182 - t * 8);
  }

  _getInnerRightLawnX1(y) {
    const t = Math.max(0, Math.min(1, (y - 270) / 19));
    return Math.round(458 + t * 8);
  }

  _drawPedestalAndPlaza(ctx) {
    const isNight = this.isNight;
    const isWinter = this.season === 'winter';
    const isSummer = this.season === 'summer';
    const isSpring = this.season === 'spring';
    const isAutumn = this.season === 'autumn';
    const isWet = this.isPrecip && !isWinter;

    const rw = RISALIT_X2 - RISALIT_X1;
    ctx.fillStyle = isWinter ? '#f5f8fc' : '#dcd6c8';
    ctx.fillRect(RISALIT_X1, TERRACE_TOP_Y, rw, 3);
    ctx.fillStyle = isNight ? '#9e988c' : '#e5dfd2';
    ctx.fillRect(RISALIT_X1, TERRACE_TOP_Y + 3, rw, 8);
    ctx.fillStyle = isNight ? '#706b62' : '#b5ada0';
    ctx.fillRect(RISALIT_X1, TERRACE_TOP_Y + 11, rw, 3);

    // Красное электронное табло МЭИ (ЧЧ:ММ:СС)
    const clkX = 305, clkY = TERRACE_TOP_Y + 3;
    ctx.fillStyle = '#111827';
    ctx.fillRect(clkX, clkY, 30, 7);
    ctx.fillStyle = '#374151';
    ctx.fillRect(clkX, clkY, 30, 1);

    const miniDig = [
      ['111','101','101','101','111'], ['010','110','010','010','111'],
      ['111','001','111','100','111'], ['111','001','111','001','111'],
      ['101','101','111','001','001'], ['111','100','111','001','111'],
      ['111','100','111','101','111'], ['111','001','001','010','010'],
      ['111','101','111','101','111'], ['111','101','111','001','111']
    ];
    const now = new Date();
    const tStr = [
      String(now.getHours()).padStart(2, '0'),
      String(now.getMinutes()).padStart(2, '0'),
      String(now.getSeconds()).padStart(2, '0')
    ].join(':');
    let dcx = clkX + 2;
    ctx.fillStyle = '#ff2e2e';
    for (let i = 0; i < tStr.length; i++) {
      const ch = tStr[i];
      if (ch === ':') {
        ctx.fillRect(dcx, clkY + 2, 1, 1);
        ctx.fillRect(dcx, clkY + 4, 1, 1);
        dcx += 2;
      } else {
        const g = miniDig[ch.charCodeAt(0) - 48];
        for (let r = 0; r < 5; r++) {
          for (let c = 0; c < 3; c++) {
            if (g[r][c] === '1') ctx.fillRect(dcx + c, clkY + 1 + r, 1, 1);
          }
        }
        dcx += 4;
      }
    }

    ctx.fillStyle = isNight ? '#8f8a7e' : '#dfd9cb';
    ctx.fillRect(RISALIT_X1, 220, rw, 40);
    ctx.fillStyle = isNight ? '#706c62' : '#bfb8a8';
    for (let row = 0, ry = 225; ry < 260; ry += 6, row++) {
      ctx.fillRect(RISALIT_X1, ry, rw, 1);
      const shift = (row % 2) * 7;
      for (let rx = RISALIT_X1 + 4 + shift; rx < RISALIT_X2 - 2; rx += 14) {
        ctx.fillRect(rx, ry - 5, 1, 5);
      }
    }

    ctx.fillStyle = '#4a352d';
    ctx.fillRect(RISALIT_X1, 260, rw, 5);

    const sLit = this.sideRisalitLit || [true, true, true, false];
    this._drawAuditoriumWindow(ctx, 197, 228, 8, 18, sLit[2]);
    this._drawAuditoriumWindow(ctx, 435, 228, 8, 18, sLit[3]);

    for (const ax of ARCH_XS) {
      ctx.fillStyle = isNight ? '#a39d90' : '#ebe5d8';
      ctx.fillRect(ax - 12, 227, 24, 5);
      ctx.fillStyle = isNight ? '#757066' : '#b5ada0';
      ctx.fillRect(ax - 7, 227, 1, 4);
      ctx.fillRect(ax, 226, 1, 5);
      ctx.fillRect(ax + 7, 227, 1, 4);

      ctx.fillStyle = '#6e3623';
      ctx.fillRect(ax - 11, 231, 22, 33);
      ctx.fillRect(ax - 9, 229, 18, 3);

      ctx.fillStyle = '#140f0e';
      ctx.fillRect(ax - 9, 232, 18, 32);
      ctx.fillRect(ax - 7, 230, 14, 3);
      ctx.fillStyle = '#241815';
      ctx.fillRect(ax - 9, 233, 2, 31);
      ctx.fillRect(ax + 7, 233, 2, 31);
    }

    const px = Math.max(0, this.padX);
    const totalW = W + px * 2;

    let plazaCol;
    if (isWinter) {
      plazaCol = isNight ? '#5c6675' : '#d5e0ec';
    } else if (isWet) {
      plazaCol = isNight ? '#3e4652' : '#7e8794';
    } else {
      plazaCol = isNight ? '#525863' : '#9da6b2';
    }
    ctx.fillStyle = plazaCol;
    ctx.fillRect(-px, 265, totalW, 28);

    const topLeftLawnX2 = this._getInnerLeftLawnX2(270);
    const topRightLawnX1 = this._getInnerRightLawnX1(270);
    ctx.fillStyle = isWinter
      ? (isNight ? '#687382' : '#dce6f2')
      : (isWet ? (isNight ? '#47505e' : '#737c89') : (isNight ? '#5d6470' : '#919aa6'));
    ctx.fillRect(LEFT_PAV_X1, 265, topLeftLawnX2 - LEFT_PAV_X1, 4);
    ctx.fillRect(topRightLawnX1, 265, RIGHT_PAV_X2 - topRightLawnX1, 4);
    ctx.fillStyle = isWinter
      ? (isNight ? '#5f6b7a' : '#c6d3e1')
      : (isNight ? '#434b57' : '#7b8491');
    ctx.fillRect(LEFT_PAV_X1, 269, topLeftLawnX2 - LEFT_PAV_X1, 1);
    ctx.fillRect(topRightLawnX1, 269, RIGHT_PAV_X2 - topRightLawnX1, 1);

    let lawnCol;
    if (isWinter) lawnCol = isNight ? '#75869c' : '#eef5fc';
    else if (isSpring) lawnCol = isNight ? '#2e6334' : '#56a84b';
    else if (isSummer) lawnCol = isNight ? '#245229' : '#3f8542';
    else lawnCol = isNight ? '#475227' : '#6e803b';

    const curbTopCol  = isNight ? '#64748b' : '#b4bcc8';
    const curbFaceCol = isNight ? '#3f4756' : '#78808c';
    const curbSideCol = isNight ? '#525c6b' : '#949ca8';

    ctx.fillStyle = lawnCol;
    ctx.fillRect(-px, 265, OUTER_LEFT_LAWN_X2 + px, 24);
    ctx.fillRect(OUTER_RIGHT_LAWN_X1, 265, (W + px) - OUTER_RIGHT_LAWN_X1, 24);
    ctx.fillRect(LEFT_LAWN_X1, 265, LEFT_PAV_X1 - LEFT_LAWN_X1, 24);
    ctx.fillRect(RIGHT_PAV_X2, 265, RIGHT_LAWN_X2 - RIGHT_PAV_X2, 24);

    // Внутренние газоны с перспективным диагональным скосом у площади
    for (let y = 270; y < 289; y++) {
      const lx2 = this._getInnerLeftLawnX2(y);
      const rx1 = this._getInnerRightLawnX1(y);
      ctx.fillStyle = lawnCol;
      ctx.fillRect(LEFT_LAWN_X1, y, lx2 - LEFT_LAWN_X1, 1);
      ctx.fillRect(rx1, y, RIGHT_LAWN_X2 - rx1, 1);
    }

    const isPointOnLawn = (lx, ly) => {
      if (ly < 266 || ly > 287) return false;
      if (lx < OUTER_LEFT_LAWN_X2 - 2 || lx > OUTER_RIGHT_LAWN_X1 + 2) return true;
      const inL2 = this._getInnerLeftLawnX2(ly) - 2;
      const inR1 = this._getInnerRightLawnX1(ly) + 2;
      if (lx > LEFT_LAWN_X1 + 2 && lx < inL2 && (ly >= 271 || lx < LEFT_PAV_X1 - 1)) return true;
      if (lx > inR1 && lx < RIGHT_LAWN_X2 - 2 && (ly >= 271 || lx > RIGHT_PAV_X2 + 1)) return true;
      return false;
    };

    // Густой ковёр осенней листвы или весенних полевых цветов (детерминированно без мерцания)
    if (isAutumn) {
      const leafCols = isNight
        ? ['#b45309', '#c2410c', '#991b1b', '#ca8a04']
        : ['#facc15', '#f59e0b', '#ea580c', '#dc2626'];
      const spanW = Math.max(640, totalW);
      const leafCount = Math.round(spanW * 0.28);
      for (let i = 1; i <= leafCount; i++) {
        const h1 = Math.imul(i ^ 0x5bd1e995, 0x27d4eb2d) >>> 0;
        const h2 = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b) >>> 0;
        const lx = (h1 % (spanW - 8)) - px + 4;
        const ly = 266 + (h2 % 22);
        if (!isPointOnLawn(lx, ly)) continue;
        ctx.fillStyle = leafCols[i & 3];
        ctx.fillRect(lx, ly, (i % 3 === 0) ? 2 : 1, 1);
      }
      // Плотное скопление опавших листьев вокруг стволов деревьев
      const treeList = this.padX > 0 ? LAWN_TREES.concat(ULTRAWIDE_TREES) : LAWN_TREES;
      for (let ti = 0; ti < treeList.length; ti++) {
        const tr = treeList[ti];
        for (let k = 0; k < 10; k++) {
          const ox = ((ti * 13 + k * 7) % 19) - 9;
          const oy = ((ti * 5 + k * 3) % 7) - 3;
          const lx = tr.x + ox;
          const ly = Math.min(287, Math.max(271, tr.y + oy));
          if (!isPointOnLawn(lx, ly)) continue;
          ctx.fillStyle = leafCols[(ti + k) & 3];
          ctx.fillRect(lx, ly, (k & 1) === 0 ? 2 : 1, 1);
        }
      }
      // Отдельные сдутые ветром листья вдоль серых бордюров и по краям площади
      for (let i = 0; i < 34; i++) {
        const h = Math.imul((i + 17) ^ 0x7f4a7c15, 0x165667b1) >>> 0;
        const lx = (h % (spanW - 16)) - px + 8;
        const ly = (i % 3 === 0) ? (271 + (h % 17)) : (289 + (i & 1));
        if (ly < 289 && (lx < 176 || lx > 464)) continue;
        if (ly < 289 && lx > 210 && lx < 430) continue;
        ctx.fillStyle = leafCols[(i + 1) & 3];
        ctx.fillRect(lx, ly, 1, 1);
      }
    } else if (isSpring) {
      const flowerCols = ['#facc15', '#fef08a', '#ffffff', '#f472b6', '#fbcfe8', '#c4b5fd'];
      const stemCol = isNight ? '#1e4620' : '#2e7d32';
      const spanW = Math.max(640, totalW);
      const flowerCount = Math.round(spanW * 0.20);
      for (let i = 1; i <= flowerCount; i++) {
        const h1 = Math.imul(i ^ 0x85ebca6b, 0xc2b2ae35) >>> 0;
        const h2 = Math.imul(i ^ 0x27d4eb2d, 0x9e3779b9) >>> 0;
        const fx = (h1 % (spanW - 8)) - px + 4;
        const fy = 267 + (h2 % 20);
        if (!isPointOnLawn(fx, fy)) continue;
        ctx.fillStyle = stemCol;
        ctx.fillRect(fx, fy + 1, 1, 1);
        ctx.fillStyle = flowerCols[i % flowerCols.length];
        ctx.fillRect(fx, fy, (i % 5 === 0) ? 2 : 1, 1);
      }
    }

    // Передняя кромка серых каменных бордюров вдоль главного тротуара (y = 288..289)
    const botLeftX2 = this._getInnerLeftLawnX2(289);
    const botRightX1 = this._getInnerRightLawnX1(289);

    ctx.fillStyle = curbTopCol;
    ctx.fillRect(-px, 288, OUTER_LEFT_LAWN_X2 + px, 1);
    ctx.fillRect(OUTER_RIGHT_LAWN_X1, 288, (W + px) - OUTER_RIGHT_LAWN_X1, 1);
    ctx.fillRect(LEFT_LAWN_X1, 288, botLeftX2 - LEFT_LAWN_X1, 1);
    ctx.fillRect(botRightX1, 288, RIGHT_LAWN_X2 - botRightX1, 1);

    ctx.fillStyle = curbFaceCol;
    ctx.fillRect(-px, 289, OUTER_LEFT_LAWN_X2 + px, 1);
    ctx.fillRect(OUTER_RIGHT_LAWN_X1, 289, (W + px) - OUTER_RIGHT_LAWN_X1, 1);
    ctx.fillRect(LEFT_LAWN_X1, 289, botLeftX2 - LEFT_LAWN_X1, 1);
    ctx.fillRect(botRightX1, 289, RIGHT_LAWN_X2 - botRightX1, 1);

    // Диагональные боковые бордюры центральной площади
    for (let y = 270; y <= 289; y++) {
      const lx2 = this._getInnerLeftLawnX2(y);
      const rx1 = this._getInnerRightLawnX1(y);
      ctx.fillStyle = curbTopCol;
      ctx.fillRect(lx2 - 1, y, 1, 1);
      ctx.fillRect(rx1, y, 1, 1);
      ctx.fillStyle = curbSideCol;
      ctx.fillRect(lx2, y, 1, 1);
      ctx.fillRect(rx1 - 1, y, 1, 1);
    }

    if (isWet) {
      ctx.fillStyle = isNight ? 'rgba(148, 197, 255, 0.12)' : 'rgba(255, 255, 255, 0.16)';
      ctx.fillRect(226, 274, 48, 3);
      ctx.fillRect(306, 281, 58, 3);
      ctx.fillRect(378, 275, 40, 2);
    }

    for (let bx = -px; bx < W + px; bx++) {
      if ((bx >= 13 && bx < 33) || (bx >= 607 && bx < 627)) continue;
      if (bx >= CROSSWALK_X1 - 2 && bx <= CROSSWALK_X2) {
        ctx.fillStyle = '#fde047';
      } else {
        ctx.fillStyle = ((bx >> 3) & 1) === 0 ? '#eab308' : '#334155';
      }
      ctx.fillRect(bx, 292, 1, 2);
    }

    if (isWinter) {
      for (let i = 0; i < WINTER_TREE_XS.length; i++) {
        const tx = WINTER_TREE_XS[i];
        const glowPulse = (isNight ? 0.32 : 0.20) + 0.05 * Math.sin(this.time * 4 + i * 1.4);
        ctx.fillStyle = 'rgba(255, 204, 0, ' + glowPulse.toFixed(2) + ')';
        ctx.fillRect(tx - 16, WINTER_TREE_BASE_Y - 3, 32, 6);
      }
    }

    // 2. Верхняя двухполосная автодорога
    ctx.fillStyle = isWet ? '#1b2029' : (isNight ? '#1e2430' : '#2b313d');
    ctx.fillRect(-px, 294, totalW, 19);
    for (let zx = 263; zx < 353; zx += 10) {
      this._drawPixelLine(ctx, zx, 296, zx + 5, 300, '#ca8a04', 1);
      this._drawPixelLine(ctx, zx + 5, 300, zx + 10, 296, '#ca8a04', 1);
    }
    ctx.fillStyle = '#94a3b8';
    for (let dx = -px + 18; dx < W + px - 18; dx += 20) {
      if ((dx > 4 && dx < 38) || (dx > 598 && dx < 632)) continue;
      if (dx < CROSSWALK_X1 - 12 || dx > CROSSWALK_X2 + 6) {
        ctx.fillRect(dx, 303, 9, 1);
      }
    }
    ctx.fillRect(-px, 313, totalW, 1);

    // 3. Трамвайное полотно и рельсы
    ctx.fillStyle = isWet ? '#3a414e' : (isNight ? '#3d4452' : '#565e6b');
    ctx.fillRect(-px, 314, totalW, 27);
    ctx.fillStyle = isWet ? '#454d5c' : (isNight ? '#495161' : '#646d7c');
    ctx.fillRect(-px, 326, totalW, 2);

    ctx.fillStyle = isNight ? '#2e3440' : '#434a56';
    for (let sx = -180; sx < W + px; sx += 12) {
      if (sx < -px) continue;
      ctx.fillRect(sx, 315, 1, 10);
      ctx.fillRect(sx + 6, 329, 1, 11);
    }

    for (const ry of [317, 322, 331, 337]) {
      ctx.fillStyle = '#1f2430';
      ctx.fillRect(-px, ry + 1, totalW, 1);
      ctx.fillStyle = '#d8e0ea';
      ctx.fillRect(-px, ry, totalW, 1);
    }

    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-px, 341, totalW, 1);

    // 4. Нижняя двухполосная автодорога
    ctx.fillStyle = isWet ? '#171c24' : (isNight ? '#1a202b' : '#272d38');
    ctx.fillRect(-px, 342, totalW, 18);
    for (let zx = 263; zx < 353; zx += 10) {
      this._drawPixelLine(ctx, zx, 358, zx + 5, 354, '#ca8a04', 1);
      this._drawPixelLine(ctx, zx + 5, 354, zx + 10, 358, '#ca8a04', 1);
    }
    ctx.fillStyle = '#94a3b8';
    for (let dx = -px + 14; dx < W + px; dx += 20) {
      if (dx < CROSSWALK_X1 - 12 || dx > CROSSWALK_X2 + 6) {
        ctx.fillRect(dx, 350, 9, 1);
      }
    }

    // 5. Главный пешеходный переход («зебра») и стоп-линии
    const cwWidth = CROSSWALK_X2 - CROSSWALK_X1;
    for (let zy = 296; zy <= 356; zy += 6) {
      const onRails = (zy >= 315 && zy <= 339);
      ctx.fillStyle = onRails ? '#e2e8f0' : '#f8fafc';
      ctx.fillRect(CROSSWALK_X1, zy, cwWidth, 3);
    }

    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(CROSSWALK_X2 + 5, 295, 2, 17);
    ctx.fillRect(CROSSWALK_X1 - 7, 343, 2, 16);

    ctx.fillStyle = 'rgba(203, 213, 225, 0.34)';
    ctx.fillRect(-px, 293, 13 + px, 1);
    ctx.fillRect(33, 293, 574, 1);
    ctx.fillRect(627, 293, (W + px) - 627, 1);
  }

  _drawPlazaTreesAndPeople(ctx) {
    const items = [];
    const isWinter = this.season === 'winter';

    if (this.appMode === 'game' && (this.state === 'collapsing' || this.state === 'gameover')) {
      if (this.collapseReason === 'roof' && this.collapse.hitGround) {
        items.push({ y: 283, fn: () => this._drawBrokenRoofOnSidewalk(ctx) });
      } else if (this.collapseReason === 'stucco') {
        items.push({ y: 279, fn: () => this._drawFallenStuccoChunk(ctx, this.stuccoFailX) });
      }
    }

    for (const sp of BLUE_SPRUCES) {
      items.push({ y: sp.y, fn: () => this._drawBlueSpruce(ctx, sp.x, sp.y, sp.h) });
    }

    for (const tr of LAWN_TREES) {
      items.push({
        y: tr.y,
        fn: () => this._drawSideLawnTree(ctx, tr.x, tr.y, tr.scale || 1, tr.warmAccent, tr.variant)
      });
    }

    // Зеркальные диагональные ряды флагштоков вдоль скошенного края площади
    const leftPoles = [
      { x: 184, y: 272, flag: 'ru' },
      { x: 182, y: 278, flag: '#2563eb' },
      { x: 179, y: 284, flag: '#dc2626' },
      { x: 177, y: 289, flag: '#eab308' }
    ];
    const rightPoles = [
      { x: 456, y: 272, flag: '#f8fafc' },
      { x: 458, y: 278, flag: '#2563eb' },
      { x: 461, y: 284, flag: '#16a34a' },
      { x: 463, y: 289, flag: '#ea580c' }
    ];
    this._pushFlagpolesAndBenches(ctx, items, leftPoles, 1);
    this._pushFlagpolesAndBenches(ctx, items, rightPoles, -1);

    if (isWinter) {
      for (let i = 0; i < WINTER_TREE_XS.length; i++) {
        const tx = WINTER_TREE_XS[i];
        items.push({ y: WINTER_TREE_BASE_Y, fn: () => this._drawYellowGarlandTree(ctx, tx, WINTER_TREE_BASE_Y, i) });
      }
    }

    for (const lx of STREETLAMPS_X) {
      items.push({ y: 291, fn: () => this._drawStreetlamp(ctx, lx, 291) });
    }

    if (this.padX > 0) {
      for (const sp of ULTRAWIDE_SPRUCES) {
        items.push({ y: sp.y, fn: () => this._drawBlueSpruce(ctx, sp.x, sp.y, sp.h) });
      }
      for (let ui = 0; ui < ULTRAWIDE_TREES.length; ui++) {
        const tr = ULTRAWIDE_TREES[ui];
        items.push({
          y: tr.y,
          fn: () => this._drawSideLawnTree(ctx, tr.x, tr.y, tr.scale || 1, tr.warmAccent, ui % 4)
        });
      }
      for (const lx of ULTRAWIDE_LAMPS_X) {
        items.push({ y: 291, fn: () => this._drawStreetlamp(ctx, lx, 291) });
      }
    }

    items.push({ y: TRAFFIC_LIGHT_BASE_Y, fn: () => this._drawTrafficLight(ctx) });
    items.push({ y: 291, fn: () => this._drawTransitStopSign(ctx, 263, 291) });
    items.push({ y: 359, fn: () => this._drawTransitStopSign(ctx, 355, 359) });

    // Девушка в розовом стоит у левого окна до первой встречи с ребятами с тележкой
    if (!this.pinkGirl.joinedCart || this.pinkGirl.fleeing) {
      items.push({ y: this.pinkGirl.y, fn: () => this._drawPinkGirl(ctx) });
    } else if (!this.cartGroup) {
      this.pinkGirl.visible = false;
    }

    // Брошенные при панике велосипеды и электросамокаты
    if (this.droppedVehicles) {
      for (const dv of this.droppedVehicles) {
        items.push({ y: dv.y, fn: () => this._drawDroppedVehicle(ctx, dv) });
      }
    }

    // Группа студентов с деревянной грузовой тележкой (или сбегающая сама по себе тележка)
    if (this.cartGroup) {
      this._pushCartGroupItems(ctx, items);
    }
    if (this.runawayCart) {
      items.push({ y: this.runawayCart.y, fn: () => this._drawRunawayCart(ctx, this.runawayCart) });
    }

    for (const car of this.cars) {
      items.push({ y: car.y, fn: () => this._drawCar(ctx, car) });
    }

    if (this.tram) {
      items.push({ y: this.tram.y, fn: () => this._drawTram(ctx, this.tram) });
    }

    for (const p of this.people) {
      items.push({
        y: p.y,
        fn: () => p.isRider
          ? this._drawRiderPerson(ctx, p)
          : (p.isLabMember
            ? this._drawLabCartPerson(ctx, p, false)
            : this._drawStudentPerson(ctx, p))
      });
    }

    items.sort((a, b) => a.y - b.y);
    for (const it of items) it.fn();
  }

  _pushFlagpolesAndBenches(ctx, items, poles, inwardDir) {
    const sidePhase = inwardDir > 0 ? 0 : 1.1;
    for (let i = 0; i < poles.length; i++) {
      const cur = poles[i];

      if (i < poles.length - 1) {
        const nxt = poles[i + 1];
        items.push({
          y: cur.y + 3,
          fn: () => {
            this._drawPixelLine(ctx, cur.x, cur.y - 1, nxt.x, nxt.y - 1, '#52362b', 2);
            this._drawPixelLine(ctx, cur.x, cur.y - 2, nxt.x, nxt.y - 2, '#b87d46', 2);
            this._drawPixelLine(ctx, cur.x + (inwardDir > 0 ? 1 : 0), cur.y - 2, nxt.x + (inwardDir > 0 ? 1 : 0), nxt.y - 2, '#d9a166', 1);
          }
        });
      }

      items.push({
        y: cur.y,
        fn: () => {
          ctx.fillStyle = '#3b251d';
          ctx.fillRect(cur.x - 1, cur.y - 3, 3, 3);
          ctx.fillStyle = '#634135';
          ctx.fillRect(cur.x - 1, cur.y - 3, 2, 2);

          const poleH = 22;
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(cur.x, cur.y - 3 - poleH, 1, poleH);
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(cur.x, cur.y - 4 - poleH, 1, 1);

          const wave = Math.round(Math.sin(this.time * 4.8 + i * 2.25 + sidePhase) * 1.05);
          const fx = cur.x + 1;
          const fy = cur.y - 3 - poleH;
          if (cur.flag === 'ru') {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(fx, fy, 3, 2);
            ctx.fillRect(fx + 3, fy + wave, 2, 2);
            ctx.fillStyle = '#2563eb';
            ctx.fillRect(fx, fy + 2, 3, 2);
            ctx.fillRect(fx + 3, fy + 2 + wave, 2, 2);
            ctx.fillStyle = '#dc2626';
            ctx.fillRect(fx, fy + 4, 3, 2);
            ctx.fillRect(fx + 3, fy + 4 + wave, 2, 2);
          } else {
            ctx.fillStyle = cur.flag;
            ctx.fillRect(fx, fy, 3, 5);
            ctx.fillRect(fx + 3, fy + wave, 2, 5);
          }
        }
      });
    }
  }

  _drawBlueSpruce(ctx, x, baseY, h) {
    const isNight = this.isNight;
    const isWinter = this.season === 'winter';

ctx.fillStyle = isNight ? 'rgba(8, 12, 20, 0.34)' : 'rgba(15, 23, 42, 0.24)';
    ctx.fillRect(x - 10, baseY - 2, 23, 4);
    ctx.fillRect(x - 7, baseY - 3, 18, 1);

    ctx.fillStyle = '#3e2f23';
    ctx.fillRect(x - 2, baseY - 6, 4, 6);

    const darkNeedle  = isNight ? '#16303d' : '#1f4e5f';
    const mainNeedle  = isNight ? '#214859' : '#2e6f85';
    const lightNeedle = isNight ? '#34687d' : '#5399b0';

    const crownH = h - 8;
    const tiers = 7;
    for (let t = 0; t < tiers; t++) {
      const ty = baseY - 6 - Math.round((t / (tiers - 1)) * (crownH - 6));
      const halfW = Math.max(2, Math.round((1 - t / (tiers + 0.2)) * 12));
      ctx.fillStyle = darkNeedle;
      ctx.fillRect(x - halfW, ty - 3, halfW * 2 + 1, 6);
      ctx.fillStyle = mainNeedle;
      ctx.fillRect(x - halfW + 1, ty - 4, halfW * 2 - 1, 5);
      ctx.fillStyle = lightNeedle;
      ctx.fillRect(x - halfW + 1, ty - 4, Math.max(1, halfW - 1), 2);

      if (isWinter && t > 0) {
        ctx.fillStyle = isNight ? '#cbd5e1' : '#f1f7fd';
        ctx.fillRect(x - halfW + 1, ty - 4, Math.max(2, halfW - 2), 1);
      }
    }

    // Цельная острая верхушка без пропуска пикселей
    const topTierY = baseY - crownH;
    ctx.fillStyle = darkNeedle;
    ctx.fillRect(x - 2, topTierY - 5, 5, 3);
    ctx.fillStyle = mainNeedle;
    ctx.fillRect(x - 1, topTierY - 7, 3, 4);
    ctx.fillRect(x,     topTierY - 9, 1, 3);
    ctx.fillStyle = lightNeedle;
    ctx.fillRect(x - 1, topTierY - 6, 1, 2);
    if (isWinter) {
      ctx.fillStyle = isNight ? '#cbd5e1' : '#f1f7fd';
      ctx.fillRect(x - 1, topTierY - 7, 2, 1);
    }
  }

  _drawSideLawnTree(ctx, x, baseY, scale = 1, warmAccent = false, variant = null) {
    const s = this.season;
    const isNight = this.isNight;
    const v = variant !== null ? variant : (Math.abs(Math.round(x * 7 + baseY * 3)) % 4);
    const isBirch = v === 1;
    const isLinden = v === 2;
    const isRowan = v === 3;

    const shW = Math.max(6, Math.round((s === 'winter' ? 11 : (isBirch ? 16 : 21)) * scale));
    const shH = Math.max(2, Math.round(4 * scale));
    ctx.fillStyle = isNight ? 'rgba(8, 12, 20, 0.30)' : 'rgba(15, 23, 42, 0.22)';
    ctx.fillRect(x - Math.floor(shW * 0.42), baseY - Math.floor(shH / 2), shW, shH);

    // Ствол (у берёзы — светлая береста с тёмными чечевичками)
    const trunkH = Math.max(6, Math.round((isBirch ? 25 : 22) * scale));
    const tw = scale < 0.52 ? 2 : (isBirch ? (scale < 0.85 ? 2 : 3) : (scale < 0.8 ? 3 : 4));
    const tx = x - Math.floor(tw / 2);

    if (isBirch) {
      ctx.fillStyle = isNight ? '#94a3b8' : '#f1f5f9';
      ctx.fillRect(tx, baseY - trunkH, tw, trunkH);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(tx, baseY - Math.max(2, Math.round(3 * scale)), tw, Math.max(2, Math.round(3 * scale)));
      for (let by = baseY - Math.round(5 * scale); by > baseY - trunkH + 2; by -= Math.max(2, Math.round(4 * scale))) {
        ctx.fillRect(tx + (by % 2), by, 1, 1);
      }
    } else {
      ctx.fillStyle = isRowan ? '#4a3228' : '#42362c';
      ctx.fillRect(tx, baseY - trunkH, tw, trunkH);
    }

    if (s === 'winter') {
      const brCol = isBirch
        ? (isNight ? '#64748b' : '#94a3b8')
        : (isNight ? '#332c25' : '#544638');
      const y1 = baseY - Math.round(17 * scale);
      const y2 = baseY - Math.round(21 * scale);
      this._drawPixelLine(ctx, x, y1, x - Math.max(3, Math.round(10 * scale)), baseY - Math.round(30 * scale), brCol, 1);
      this._drawPixelLine(ctx, x, y1, x + Math.max(3, Math.round(10 * scale)), baseY - Math.round(30 * scale), brCol, 1);
      this._drawPixelLine(ctx, x, y2, x - Math.max(2, Math.round(5 * scale)),  baseY - Math.round(39 * scale), brCol, 1);
      this._drawPixelLine(ctx, x, y2, x + Math.max(2, Math.round(5 * scale)),  baseY - Math.round(39 * scale), brCol, 1);
      if (isBirch && scale >= 0.7) {
        // Тонкие плакучие веточки берёзы
        ctx.fillStyle = isNight ? '#475569' : '#64748b';
        ctx.fillRect(x - Math.round(9 * scale), baseY - Math.round(29 * scale), 1, Math.round(5 * scale));
        ctx.fillRect(x + Math.round(9 * scale), baseY - Math.round(29 * scale), 1, Math.round(5 * scale));
      } else if (isRowan && scale >= 0.65) {
        // Зимние гроздья красной рябины на ветках
        ctx.fillStyle = isNight ? '#b91c1c' : '#ef4444';
        for (const [rx, ry] of [[-7, -27], [6, -28], [-3, -34], [4, -35]]) {
          ctx.fillRect(x + Math.round(rx * scale), baseY + Math.round(ry * scale), 2, 2);
        }
      } else if (scale >= 0.65) {
        this._drawPixelLine(ctx, x - Math.round(4 * scale), baseY - Math.round(24 * scale), x - Math.round(11 * scale), baseY - Math.round(33 * scale), brCol, 1);
        this._drawPixelLine(ctx, x + Math.round(4 * scale), baseY - Math.round(24 * scale), x + Math.round(11 * scale), baseY - Math.round(33 * scale), brCol, 1);
      }
      return;
    }

    let darkCol, midCol, hiCol;
    if (s === 'autumn') {
      if (warmAccent) {
        darkCol = isNight ? '#5c1912' : '#991b1b';
        midCol  = isNight ? '#8f2c18' : '#dc2626';
        hiCol   = isNight ? '#c25122' : '#fb923c';
      } else if (isRowan) {
        darkCol = isNight ? '#5c2d10' : '#9a3412';
        midCol  = isNight ? '#92540c' : '#d97706';
        hiCol   = isNight ? '#c27816' : '#fbbf24';
      } else if (isBirch) {
        darkCol = isNight ? '#713f12' : '#b45309';
        midCol  = isNight ? '#a16207' : '#eab308';
        hiCol   = isNight ? '#eab308' : '#fef08a';
      } else if (isLinden) {
        darkCol = isNight ? '#5c2d10' : '#92400e';
        midCol  = isNight ? '#854d0e' : '#ca8a04';
        hiCol   = isNight ? '#ca8a04' : '#fde047';
      } else {
        darkCol = isNight ? '#69230c' : '#9a3412';
        midCol  = isNight ? '#9a5206' : '#d97706';
        hiCol   = isNight ? '#c49a0e' : '#facc15';
      }
    } else if (s === 'summer') {
      if (isBirch) {
        darkCol = isNight ? '#1e4620' : '#2e6f30';
        midCol  = isNight ? '#2d6a32' : '#439445';
        hiCol   = isNight ? '#468c4a' : '#74c465';
      } else if (isLinden) {
        darkCol = isNight ? '#11331a' : '#174a25';
        midCol  = isNight ? '#1a4d26' : '#256b35';
        hiCol   = isNight ? '#296935' : '#3f914c';
      } else {
        darkCol = isNight ? '#153d1f' : '#1e592d';
        midCol  = isNight ? '#1f592b' : '#2f7d3d';
        hiCol   = isNight ? '#2e7538' : '#4da653';
      }
    } else {
      // Весна
      if (isBirch) {
        darkCol = isNight ? '#275927' : '#3f8a36';
        midCol  = isNight ? '#3d7d39' : '#65b849';
        hiCol   = isNight ? '#5da653' : '#a3e635';
      } else {
        darkCol = isNight ? '#1e4f28' : '#2e7d32';
        midCol  = isNight ? '#2e7038' : '#4caf50';
        hiCol   = isNight ? '#4b9452' : '#81c784';
      }
    }

    let blobs;
    if (isBirch) {
      // Стройная высокая ажурная крона берёзы со свисающими боками
      blobs = [[-7, -23, 6], [7, -23, 6], [0, -29, 9], [-5, -35, 7], [5, -35, 7], [0, -43, 6]];
    } else if (isLinden) {
      // Ступенчатый купол липы
      blobs = [[-9, -23, 8], [9, -23, 8], [0, -25, 10], [-6, -33, 8], [6, -33, 8], [0, -42, 7]];
    } else if (isRowan) {
      // Асимметричная кудрявая крона рябины / яблони
      blobs = [[-8, -24, 7], [7, -26, 8], [-2, -29, 9], [-6, -35, 7], [5, -34, 7], [1, -40, 6]];
    } else {
      // Раскидистый шаровидный клён
      blobs = [[0, -29, 11], [-10, -25, 9], [10, -25, 9], [-6, -36, 8], [6, -36, 8], [0, -41, 8]];
    }

    for (const [bx, by, br] of blobs) {
      const ox = Math.round(bx * scale);
      const oy = Math.round(by * scale);
      const r  = Math.max(3, Math.round(br * scale));
      ctx.fillStyle = darkCol;
      ctx.fillRect(x + ox - r, baseY + oy - r + 1, r * 2, Math.max(2, r * 2 - 1));
      ctx.fillStyle = midCol;
      ctx.fillRect(x + ox - r + 1, baseY + oy - r, Math.max(2, r * 2 - 2), Math.max(2, r * 2 - 2));
      ctx.fillStyle = hiCol;
      ctx.fillRect(x + ox - r + 1, baseY + oy - r, Math.max(1, r - 1), Math.max(1, r - 2));
      if (!isNight) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
        ctx.fillRect(x + ox - r + 1, baseY + oy + r - 2, Math.max(2, r * 2 - 2), 2);
      }
    }

    // Детали кроны: пышное цветение весной и гроздья ягод на рябине осенью/летом
    if (s === 'spring' && scale >= 0.55) {
      const blossoms = isRowan
        ? [[-8, -25], [6, -26], [-4, -31], [3, -33], [-6, -36], [5, -35], [0, -40]]
        : [[-7, -27], [4, -30], [-3, -36], [7, -24], [0, -41]];
      for (let i = 0; i < blossoms.length; i++) {
        ctx.fillStyle = isRowan
          ? (i % 2 === 0 ? '#fbcfe8' : '#ffffff')
          : (i % 2 === 0 ? '#ffffff' : '#fef08a');
        const sz = (isRowan && scale >= 0.8) ? 2 : 1;
        ctx.fillRect(
          x + Math.round(blossoms[i][0] * scale),
          baseY + Math.round(blossoms[i][1] * scale),
          sz, sz
        );
      }
    } else if (isRowan && (s === 'autumn' || s === 'summer') && scale >= 0.6) {
      const berryCol = isNight ? '#dc2626' : '#ff2e2e';
      const stemCol  = isNight ? '#1e293b' : '#3f2318';
      for (const [rx, ry] of [[-7, -24], [6, -26], [-4, -34], [4, -33]]) {
        const bx = x + Math.round(rx * scale);
        const by = baseY + Math.round(ry * scale);
        ctx.fillStyle = stemCol;
        ctx.fillRect(bx, by - 1, 2, 1);
        ctx.fillStyle = berryCol;
        ctx.fillRect(bx, by, 2, 2);
      }
    }
  }

  _drawStreetlamp(ctx, x, baseY) {
if (!this.isNight) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
    ctx.fillRect(x, baseY - 1, 12, 2);
  }

    ctx.fillStyle = '#475569';
    ctx.fillRect(x, baseY - 38, 2, 38);
    ctx.fillRect(x, baseY - 39, 6, 2);

    if (this.isNight) {
      ctx.fillStyle = 'rgba(254, 240, 138, 0.24)';
      ctx.fillRect(x + 1, baseY - 41, 10, 8);
      ctx.fillStyle = 'rgba(254, 240, 138, 0.08)';
      ctx.fillRect(x - 8, baseY - 3, 22, 5);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(x + 4, baseY - 38, 3, 2);
    } else {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(x + 4, baseY - 38, 3, 2);
    }
  }

  _drawTrafficLight(ctx) {
    const x = TRAFFIC_LIGHT_X;
    const baseY = TRAFFIC_LIGHT_BASE_Y;

    ctx.fillStyle = '#475569';
    ctx.fillRect(x, baseY - 25, 2, 25);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(x, baseY - 25, 1, 25);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x - 3, baseY - 25, 8, 13);
    ctx.fillStyle = '#334155';
    ctx.fillRect(x - 2, baseY - 24, 6, 11);

    if (!this.pedLightGreen) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.32)';
      ctx.fillRect(x - 5, baseY - 25, 12, 7);
      ctx.fillStyle = '#ff3b3b';
      ctx.fillRect(x - 1, baseY - 23, 4, 4);
      ctx.fillStyle = '#fecaca';
      ctx.fillRect(x, baseY - 22, 2, 2);
    } else {
      ctx.fillStyle = '#451a1a';
      ctx.fillRect(x - 1, baseY - 23, 4, 4);
    }

    if (this.pedLightGreen) {
      ctx.fillStyle = 'rgba(34, 197, 94, 0.34)';
      ctx.fillRect(x - 5, baseY - 19, 12, 7);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(x - 1, baseY - 18, 4, 4);
      ctx.fillStyle = '#bbf7d0';
      ctx.fillRect(x, baseY - 17, 2, 2);
    } else {
      ctx.fillStyle = '#143321';
      ctx.fillRect(x - 1, baseY - 18, 4, 4);
    }
  }

_drawTransitStopSign(ctx, x, baseY) {
    if (!this.isNight && baseY < 300) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.fillRect(x, baseY - 1, 7, 2);
    }

    // Аккуратная невысокая стойка (21px)
    ctx.fillStyle = '#475569';
    ctx.fillRect(x, baseY - 21, 2, 21);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(x, baseY - 21, 1, 21);

    const sx = x - 4;
    const topY = baseY - 21;

    if (this.isNight) {
      ctx.fillStyle = 'rgba(186, 230, 253, 0.16)';
      ctx.fillRect(sx - 1, topY - 1, 12, 14);
    }

    // Компактная табличка 10x12: белая рамка + синее поле со свободным синим низом + 1 белый квадрат
    ctx.fillStyle = 'rgba(30, 41, 59, 0.42)';
    ctx.fillRect(sx, topY, 10, 13);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(sx, topY, 10, 12);

    ctx.fillStyle = '#1884db';
    ctx.fillRect(sx + 1, topY + 1, 8, 10);

    // Белый квадрат (6x5) с тёмным силуэтом транспорта
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(sx + 2, topY + 2, 6, 5);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(sx + 3, topY + 3, 4, 2);
    ctx.fillRect(sx + 3, topY + 5, 1, 1);
    ctx.fillRect(sx + 6, topY + 5, 1, 1);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(sx + 4, topY + 3, 2, 1);
  }

  _drawCar(ctx, car) {
    const x = Math.round(car.x - car.w / 2);
    const y = Math.round(car.y);
    const w = car.w;
    const dir = car.dir;
    const pal = car.pal;
    const beamAlpha = this.isNight ? '0.36' : '0.22';

    ctx.fillStyle = 'rgba(10, 14, 22, 0.48)';
    ctx.fillRect(x + 2, y - 1, w - 4, 3);

    // 1. БОЛЬШОЙ СОЧЛЕНЁННЫЙ ЭЛЕКТРОБУС («гармошка» 126x20 — в размер трамвая)
    // 1. ОДНОСЕКЦИОННЫЙ МОСКОВСКИЙ ЭЛЕКТРОБУС (76x21 — без гармошки, в высоту трамвая)
    if (pal.isBus) {
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(dir === 1 ? x + 36 : x + 14, y - 21, 26, 1);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(dir === 1 ? x + 38 : x + 16, y - 21, 22, 1);

      ctx.fillStyle = '#090d16';
      ctx.fillRect(x, y - 20, w, 18);

      ctx.fillStyle = '#0284c7';
      ctx.fillRect(x + 1, y - 20, w - 2, 4);
      ctx.fillRect(x + 1, y - 6, w - 2, 4);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(x + 2, y - 20, w - 4, 1);
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(x + 1, y - 3, w - 2, 1);

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x + 1, y - 16, w - 2, 10);

      ctx.fillStyle = '#0284c7';
      ctx.fillRect(dir === 1 ? x + w - 4 : x + 1, y - 18, 3, 15);
      ctx.fillRect(dir === 1 ? x + 1 : x + w - 3, y - 18, 2, 15);

      ctx.fillStyle = '#bae6fd';
      for (let ox = 6; ox < w - 8; ox += 6) {
        ctx.fillRect(x + ox, y - 18, 3, 1);
        ctx.fillRect(x + ox + 3, y - 17, 3, 1);
      }

      const cabWinX = dir === 1 ? x + w - 9 : x + 2;
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(cabWinX, y - 15, 7, 8);
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(cabWinX + 1, y - 15, 3, 4);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(dir === 1 ? x + 58 : x + 11, y - 16, 7, 1);

      if (dir === 1) {
        // Окна салона между 3 дверями
        for (const [wx, ww] of [[x + 12, 16], [x + 39, 17]]) {
          ctx.fillStyle = '#fde68a';
          ctx.fillRect(wx, y - 14, ww, 5);
          ctx.fillStyle = '#fef9c3';
          ctx.fillRect(wx + 1, y - 14, ww - 2, 2);
          ctx.fillStyle = '#475569';
          ctx.fillRect(wx + 2, y - 11, 3, 2);
          ctx.fillRect(wx + ww - 5, y - 11, 3, 2);
        }

        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(x + 20, y - 8, 3, 3);
        ctx.fillRect(x + 24, y - 7, 2, 2);
        ctx.fillRect(x + 27, y - 7, 2, 2);
        for (let lx = 39; lx <= 46; lx += 3) {
          ctx.fillRect(x + lx, y - 7, 2, 2);
        }

        // Двери 7x12 точно в стиле трамвая (двустворчатые с голубыми стёклами #93c5fd)
        for (const dx of [x + 3, x + 30, x + 58]) {
          if (car.doorsOpen) {
            ctx.fillStyle = '#fef08a';
            ctx.fillRect(dx, y - 15, 7, 12);
            ctx.fillStyle = '#f59e0b';
            ctx.fillRect(dx, y - 15, 1, 12);
            ctx.fillRect(dx + 6, y - 15, 1, 12);
          } else {
            ctx.fillStyle = '#334155';
            ctx.fillRect(dx, y - 15, 7, 12);
            ctx.fillStyle = '#93c5fd';
            ctx.fillRect(dx + 1, y - 14, 2, 7);
            ctx.fillRect(dx + 4, y - 14, 2, 7);
          }
        }
      } else {
        for (const gx of [11, 23, 35, 47, 59]) {
          ctx.fillStyle = '#fde68a';
          ctx.fillRect(x + gx, y - 14, 10, 5);
          ctx.fillStyle = '#fef9c3';
          ctx.fillRect(x + gx + 1, y - 14, 8, 2);
          ctx.fillStyle = '#475569';
          ctx.fillRect(x + gx + 2, y - 11, 2, 2);
          ctx.fillRect(x + gx + 6, y - 11, 2, 2);
        }

        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(x + 28, y - 8, 3, 3);
        ctx.fillRect(x + 32, y - 7, 2, 2);
        ctx.fillRect(x + 35, y - 7, 2, 2);
        for (let lx = 39; lx <= 51; lx += 4) {
          ctx.fillRect(x + lx, lx === 47 ? y - 8 : y - 7, 3, lx === 47 ? 3 : 2);
        }
        ctx.fillRect(x + 54, y - 6, 1, 1);
      }

      if (dir === 1) {
        ctx.fillStyle = '#fef08a'; ctx.fillRect(x + w - 2, y - 6, 2, 2);
        ctx.fillStyle = '#facc15'; ctx.fillRect(x + w - 3, y - 3, 2, 1);
        ctx.fillStyle = 'rgba(254, 240, 138, ' + beamAlpha + ')';
        ctx.fillRect(x + w, y - 7, 12, 4);
        ctx.fillStyle = car.speed < 5 ? '#ff2a2a' : '#dc2626';
        ctx.fillRect(x, y - 6, 2, 2);
      } else {
        ctx.fillStyle = '#fef08a'; ctx.fillRect(x, y - 6, 2, 2);
        ctx.fillStyle = '#facc15'; ctx.fillRect(x + 1, y - 3, 2, 1);
        ctx.fillStyle = 'rgba(254, 240, 138, ' + beamAlpha + ')';
        ctx.fillRect(x - 12, y - 7, 12, 4);
        ctx.fillStyle = car.speed < 5 ? '#ff2a2a' : '#dc2626';
        ctx.fillRect(x + w - 2, y - 6, 2, 2);
      }

      const wheelXs = dir === 1 ? [x + 11, x + 49] : [x + 19, x + 57];
      for (const wx of wheelXs) {
        ctx.fillStyle = '#090d16';
        ctx.fillRect(wx, y - 6, 8, 7);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(wx + 2, y - 4, 4, 3);
      }
      return;
    }

    // 2. DAEWOO MATIZ (компактный округлый хэтчбек 30x15 с раскосыми фарами и чёрным молдингом)
    if (pal.bodyType === 'matiz') {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x, y - 8, w, 6);
      ctx.fillStyle = pal.body;
      ctx.fillRect(x + 1, y - 8, w - 2, 5);
      ctx.fillStyle = pal.dark;
      ctx.fillRect(x + 1, y - 4, w - 2, 1);

      // Округлая высокая кабина-капля
      const cabX = dir === 1 ? x + 2 : x + 7;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(cabX, y - 14, 21, 6);
      ctx.fillRect(cabX + 3, y - 15, 14, 1);
      ctx.fillStyle = pal.roof;
      ctx.fillRect(cabX + 3, y - 14, 14, 1);
      ctx.fillStyle = pal.body;
      ctx.fillRect(cabX + 1, y - 13, 19, 5);

      // Два окошка с чёрной центральной стойкой
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(cabX + 2, y - 12, 7, 4);
      ctx.fillRect(cabX + 11, y - 12, 7, 4);
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(dir === 1 ? cabX + 13 : cabX + 3, y - 12, 4, 2);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(cabX + 9, y - 12, 2, 4);

      // Чёрный боковой молдинг по дверям
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(x + 8, y - 5, 14, 1);

      if (dir === 1) {
        // Овальная фара на покатом капоте + оранжевый поворотник + высокий задний фонарь
        ctx.fillStyle = '#fef9c3'; ctx.fillRect(x + w - 4, y - 8, 3, 2);
        ctx.fillStyle = '#f59e0b'; ctx.fillRect(x + w - 3, y - 5, 2, 1);
        ctx.fillStyle = 'rgba(254, 240, 138, ' + beamAlpha + ')';
        ctx.fillRect(x + w, y - 8, 8, 4);
        ctx.fillStyle = car.speed < 5 ? '#ff2a2a' : '#dc2626';
        ctx.fillRect(x + 1, y - 12, 2, 4);
      } else {
        ctx.fillStyle = '#fef9c3'; ctx.fillRect(x + 1, y - 8, 3, 2);
        ctx.fillStyle = '#f59e0b'; ctx.fillRect(x + 1, y - 5, 2, 1);
        ctx.fillStyle = 'rgba(254, 240, 138, ' + beamAlpha + ')';
        ctx.fillRect(x - 8, y - 8, 8, 4);
        ctx.fillStyle = car.speed < 5 ? '#ff2a2a' : '#dc2626';
        ctx.fillRect(x + w - 3, y - 12, 2, 4);
      }

      // Маленькие колёса Матиза (5x5)
      for (const wx of [x + 4, x + w - 9]) {
        ctx.fillStyle = '#090d16';
        ctx.fillRect(wx, y - 4, 5, 5);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(wx + 1, y - 3, 3, 3);
        ctx.fillStyle = '#475569';
        ctx.fillRect(wx + 2, y - 2, 1, 1);
      }
      return;
    }

    // 3. СКОРАЯ ПОМОЩЬ И ТЁМНО-СИНИЙ МИКРОАВТОБУС СК РФ
    if (pal.isAmbulance || pal.isSkVan) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x, y - 10, w, 8);
      ctx.fillStyle = pal.body;
      ctx.fillRect(x + 1, y - 10, w - 2, 7);
      ctx.fillStyle = pal.dark;
      ctx.fillRect(x + 1, y - 4, w - 2, 2);

      const vanX = dir === 1 ? x : x + 5;
      const vanW = w - 5;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(vanX, y - 16, vanW, 7);
      ctx.fillStyle = pal.body;
      ctx.fillRect(vanX + 1, y - 15, vanW - 2, 6);
      ctx.fillStyle = pal.roof;
      ctx.fillRect(vanX + 1, y - 15, vanW - 2, 1);

      const winX = dir === 1 ? x + w - 14 : x + 7;
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(winX, y - 14, 7, 4);
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(winX + 1, y - 14, 3, 2);

      if (pal.isSkVan) {
        const sideWinX = dir === 1 ? x + 6 : x + 17;
        ctx.fillStyle = '#090d16';
        ctx.fillRect(sideWinX, y - 14, 22, 4);
        ctx.fillStyle = '#334155';
        ctx.fillRect(sideWinX + 2, y - 13, 6, 2);

        ctx.fillStyle = '#dc2626';
        ctx.fillRect(x + 1, y - 7, w - 2, 2);
        ctx.fillRect(dir === 1 ? x + w - 4 : x + 2, y - 10, 2, 2);

        ctx.fillStyle = '#f8fafc';
        for (let tx = x + 7; tx < x + w - 8; tx += 3) {
          ctx.fillRect(tx, y - 7, 2, 1);
        }
        ctx.fillStyle = '#facc15';
        ctx.fillRect(dir === 1 ? x + 31 : x + 12, y - 8, 2, 3);

        const frontBarX = dir === 1 ? x + 30 : x + 9;
        const rearBeacX = dir === 1 ? x + 3  : x + w - 6;
        const flash = Math.floor(this.time * 10) % 2 === 0;
        ctx.fillStyle = 'rgba(59, 130, 246, 0.34)';
        ctx.fillRect(frontBarX - 2, y - 19, 9, 4);
        ctx.fillStyle = flash ? '#3b82f6' : '#1d4ed8';
        ctx.fillRect(frontBarX, y - 18, 2, 2);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(frontBarX + 2, y - 18, 1, 2);
        ctx.fillStyle = flash ? '#1d4ed8' : '#60a5fa';
        ctx.fillRect(frontBarX + 3, y - 18, 2, 2);
        ctx.fillStyle = flash ? '#60a5fa' : '#2563eb';
        ctx.fillRect(rearBeacX, y - 18, 2, 2);
      } else {
        const medWinX = dir === 1 ? x + 18 : x + 19;
        ctx.fillStyle = '#93c5fd';
        ctx.fillRect(medWinX, y - 14, 7, 4);
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(medWinX + 1, y - 13, 5, 2);

        ctx.fillStyle = '#dc2626';
        ctx.fillRect(x + 1, y - 7, w - 2, 2);
        const crossX = dir === 1 ? x + 11 : x + 33;
        ctx.fillRect(crossX - 1, y - 14, 2, 6);
        ctx.fillRect(crossX - 3, y - 12, 6, 2);

        const beaconX = dir === 1 ? x + 31 : x + 8;
        const flash = Math.floor(this.time * 9) % 2 === 0;
        ctx.fillStyle = flash ? 'rgba(59, 130, 246, 0.34)' : 'rgba(239, 68, 68, 0.3)';
        ctx.fillRect(beaconX - 2, y - 20, 9, 5);
        ctx.fillStyle = flash ? '#2563eb' : '#ef4444';
        ctx.fillRect(beaconX, y - 18, 2, 2);
        ctx.fillStyle = flash ? '#93c5fd' : '#2563eb';
        ctx.fillRect(beaconX + 2, y - 18, 3, 2);
      }
    } else {
      // 4. РАЗНЫЕ КУЗОВА ЛЕГКОВЫХ АВТО (седан, хэтчбек, универсал, кроссовер SUV, купе и СК РФ)
      const bt = pal.bodyType || 'sedan';
      const isSuv = bt === 'suv';
      const isCoupe = bt === 'coupe';
      const isWagon = bt === 'wagon';
      const isHatch = bt === 'hatchback';

      const bodyTop = isSuv ? y - 10 : y - 9;
      const bodyH = isSuv ? 8 : 7;

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x, bodyTop, w, bodyH);
      ctx.fillStyle = pal.body;
      ctx.fillRect(x + 1, bodyTop, w - 2, bodyH - 1);
      ctx.fillStyle = isSuv ? '#1e293b' : pal.dark;
      ctx.fillRect(x + 1, y - 4, w - 2, 2);

      let cabX, cabW, cabTop, cabH;
      if (isWagon || isSuv) {
        cabW = w - 12;
        cabX = dir === 1 ? x + 2 : x + 10;
        cabTop = isSuv ? y - 16 : y - 15;
        cabH = 6;
      } else if (isHatch) {
        cabW = w - 13;
        cabX = dir === 1 ? x + 3 : x + 10;
        cabTop = y - 15;
        cabH = 6;
      } else if (isCoupe) {
        cabW = w - 17;
        cabX = dir === 1 ? x + 8 : x + 9;
        cabTop = y - 14;
        cabH = 5;
      } else {
        cabW = w - 16;
        cabX = dir === 1 ? x + 7 : x + 9;
        cabTop = y - 15;
        cabH = 6;
      }

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(cabX - 1, cabTop, cabW + 2, cabH);
      ctx.fillStyle = pal.roof;
      ctx.fillRect(cabX, cabTop, cabW, isCoupe ? 1 : 2);

      const winTop = cabTop + (isCoupe ? 1 : 2);
      const winH = cabH - (isCoupe ? 1 : 2);
      ctx.fillStyle = pal.isSkSedan ? '#1e293b' : '#38bdf8';
      ctx.fillRect(cabX + 1, winTop, cabW - 2, winH);
      ctx.fillStyle = pal.isSkSedan ? '#38bdf8' : '#bae6fd';
      ctx.fillRect(dir === 1 ? cabX + cabW - 7 : cabX + 2, winTop, 5, Math.min(3, winH));

      // Стойки окон под тип кузова
      ctx.fillStyle = pal.body;
      if (isWagon || isSuv) {
        ctx.fillRect(cabX + Math.floor(cabW * 0.36), winTop, 2, winH);
        ctx.fillRect(cabX + Math.floor(cabW * 0.68), winTop, 2, winH);
        // Рейлинги на крыше универсала и кроссовера
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(cabX + 2, cabTop - 1, cabW - 4, 1);
      } else if (isCoupe) {
        // Стойка двухдверного купе + спорт-спойлер на багажнике
        const coupePillarX = dir === 1 ? cabX + 8 : cabX + cabW - 10;
        ctx.fillRect(coupePillarX, winTop, 2, winH);
        ctx.fillStyle = pal.dark;
        ctx.fillRect(dir === 1 ? x + 1 : x + w - 4, y - 11, 3, 2);
      } else {
        ctx.fillRect(cabX + Math.floor(cabW / 2) - 1, winTop, 2, winH);
      }

      if (pal.isTaxi) {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(cabX + Math.floor(cabW / 2) - 3, cabTop - 2, 6, 2);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(cabX + Math.floor(cabW / 2) - 2, cabTop - 2, 4, 1);
      } else if (pal.isSkSedan) {
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(x + 2, y - 8, w - 4, 2);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(x + 10, y - 8, 5, 1);
        ctx.fillRect(x + 25, y - 8, 5, 1);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(dir === 1 ? x + 22 : x + 18, y - 6, 2, 2);

        const barX = cabX + Math.floor(cabW / 2) - 4;
        const flash = Math.floor(this.time * 10) % 2 === 0;
        ctx.fillStyle = 'rgba(59, 130, 246, 0.32)';
        ctx.fillRect(barX - 1, y - 19, 10, 4);
        ctx.fillStyle = flash ? '#3b82f6' : '#1d4ed8';
        ctx.fillRect(barX, y - 17, 3, 2);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(barX + 3, y - 17, 2, 2);
        ctx.fillStyle = flash ? '#1d4ed8' : '#60a5fa';
        ctx.fillRect(barX + 5, y - 17, 3, 2);
      }
    }

    if (dir === 1) {
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(x + w - 2, y - 8, 2, 3);
      ctx.fillStyle = 'rgba(254, 240, 138, ' + beamAlpha + ')';
      ctx.fillRect(x + w, y - 8, 10, 4);
      ctx.fillStyle = car.speed < 5 ? '#ff2a2a' : '#dc2626';
      ctx.fillRect(x, y - 8, 2, 3);
    } else {
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(x, y - 8, 2, 3);
      ctx.fillStyle = 'rgba(254, 240, 138, ' + beamAlpha + ')';
      ctx.fillRect(x - 10, y - 8, 10, 4);
      ctx.fillStyle = car.speed < 5 ? '#ff2a2a' : '#dc2626';
      ctx.fillRect(x + w - 2, y - 8, 2, 3);
    }

    for (const wx of [x + 6, x + w - 13]) {
      ctx.fillStyle = '#090d16';
      ctx.fillRect(wx, y - 5, 7, 6);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(wx + 2, y - 3, 3, 2);
    }
  }

  _drawTram(ctx, tr) {
    const x = Math.round(tr.x - tr.w / 2);
    const y = Math.round(tr.y);
    const w = tr.w;
    const dir = tr.dir;
    const showOpenDoors = tr.doorsOpen && dir === 1;

    ctx.fillStyle = 'rgba(10, 14, 22, 0.48)';
    ctx.fillRect(x + 4, y - 1, w - 8, 2);
    ctx.fillStyle = '#090d16';
    for (const bogieX of [x + 12, x + 60, x + 108]) {
      ctx.fillRect(bogieX, y - 2, 16, 3);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(bogieX + 2, y - 1, 3, 2);
      ctx.fillRect(bogieX + 11, y - 1, 3, 2);
      ctx.fillStyle = '#090d16';
    }

    const pantX = dir === 1 ? x + w - 26 : x + 26;
    const kneeX = pantX - dir * 5;
    const topX = pantX - dir * 1;
    this._drawPixelLine(ctx, pantX, y - 20, kneeX, y - 26, '#cbd5e1', 1);
    this._drawPixelLine(ctx, kneeX, y - 26, topX, y - 30, '#e2e8f0', 1);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(topX - 3, y - 30, 7, 1);

    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(x + 12, y - 21, 22, 1);
    ctx.fillRect(x + 56, y - 21, 22, 1);
    ctx.fillRect(x + 98, y - 21, 20, 1);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x, y - 20, w, 19);

    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(x + 2, y - 19, w - 4, 13);
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(x + 2, y - 6, w - 4, 4);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(x + 2, y - 7, w - 4, 1);

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x + 5, y - 17, w - 10, 8);

    for (const bx of [x + 43, x + 88]) {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(bx, y - 19, 5, 17);
      ctx.fillStyle = '#475569';
      ctx.fillRect(bx + 1, y - 18, 1, 15);
      ctx.fillRect(bx + 3, y - 18, 1, 15);
    }

    const secStarts = [x + 8, x + 50, x + 95];
    for (let s = 0; s < secStarts.length; s++) {
      const sx = secStarts[s];
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(sx, y - 16, 10, 6);
      ctx.fillRect(sx + 21, y - 16, 10, 6);
      ctx.fillStyle = '#fef9c3';
      ctx.fillRect(sx + 1, y - 16, 8, 2);
      ctx.fillRect(sx + 22, y - 16, 8, 2);

      ctx.fillStyle = '#475569';
      ctx.fillRect(sx + 3, y - 13, 3, 3);
      ctx.fillRect(sx + 24, y - 13, 3, 3);

      const doorX = sx + 12;
      if (dir === 1) {
        if (showOpenDoors) {
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(doorX, y - 16, 7, 13);
          ctx.fillStyle = '#f59e0b';
          ctx.fillRect(doorX, y - 16, 1, 13);
          ctx.fillRect(doorX + 6, y - 16, 1, 13);
        } else {
          ctx.fillStyle = '#334155';
          ctx.fillRect(doorX, y - 16, 7, 13);
          ctx.fillStyle = '#93c5fd';
          ctx.fillRect(doorX + 1, y - 15, 2, 7);
          ctx.fillRect(doorX + 4, y - 15, 2, 7);
        }
      } else {
        ctx.fillStyle = '#fde68a';
        ctx.fillRect(doorX, y - 16, 7, 6);
        ctx.fillStyle = '#fef9c3';
        ctx.fillRect(doorX + 1, y - 16, 5, 2);
        ctx.fillStyle = '#475569';
        ctx.fillRect(doorX + 2, y - 13, 3, 3);
      }
    }

    if (dir === 1) {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(x + w - 6, y - 16, 5, 7);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(x + w - 12, y - 18, 7, 1);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(x + w - 2, y - 5, 2, 2);
      ctx.fillStyle = 'rgba(254, 240, 138, 0.28)';
      ctx.fillRect(x + w, y - 6, 12, 4);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(x, y - 5, 2, 2);
    } else {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(x + 1, y - 16, 5, 7);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(x + 5, y - 18, 7, 1);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(x, y - 5, 2, 2);
      ctx.fillStyle = 'rgba(254, 240, 138, 0.28)';
      ctx.fillRect(x - 12, y - 6, 12, 4);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(x + w - 2, y - 5, 2, 2);
    }
  }

  _drawYellowGarlandTree(ctx, x, baseY, idx) {
ctx.fillStyle = this.isNight ? 'rgba(8, 12, 20, 0.34)' : 'rgba(15, 23, 42, 0.24)';
    ctx.fillRect(x - 7, baseY, 16, 2);

    ctx.fillStyle = '#475569';
    ctx.fillRect(x - 6, baseY - 4, 13, 5);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(x - 5, baseY - 4, 11, 3);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(x - 5, baseY - 4, 11, 1);

    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(x - 2, baseY - 19, 5, 15);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(x - 1, baseY - 19, 3, 15);

    const branches = [
      [0, -15, -15, -28], [0, -15, 15, -28],
      [0, -18, -11, -36], [0, -18, 11, -36],
      [0, -19, -5, -42],  [0, -19, 5, -42],
      [0, -19, 0, -44],
      [-8, -23, -17, -33], [8, -23, 17, -33],
      [-6, -29, -14, -39], [6, -29, 14, -39]
    ];
    for (const [x1, y1, x2, y2] of branches) {
      this._drawPixelLine(ctx, x + x1, baseY + y1, x + x2, baseY + y2, '#d8e0ea', 1);
    }

    const garlandPts = [
      [-2, -5], [2, -6], [-1, -8], [1, -9], [-2, -11], [2, -12], [-1, -14], [1, -16], [0, -18],
      [-16, -28], [-13, -25], [-10, -22], [-7, -19], [-4, -17],
      [16, -28],  [13, -25],  [10, -22],  [7, -19],  [4, -17],
      [-17, -33], [-14, -32], [-11, -29], [-8, -26], [-5, -23], [-2, -21],
      [17, -33],  [14, -32],  [11, -29],  [8, -26],  [5, -23],  [2, -21],
      [-14, -39], [-11, -37], [-8, -34],  [-5, -31], [-2, -28],
      [14, -39],  [11, -37],  [8, -34],   [5, -31],  [2, -28],
      [-10, -41], [-7, -39],  [-4, -36],  [-1, -33], [0, -30],
      [10, -41],  [7, -39],   [4, -36],   [1, -33],
      [-6, -43],  [-3, -42],  [0, -40],   [3, -42],  [6, -43],
      [-2, -45],  [0, -45],   [2, -45],   [0, -37],  [-4, -25], [4, -25]
    ];

    const palette = ['#ffab00', '#ffd600', '#ffe047', '#fff59d'];
    for (let i = 0; i < garlandPts.length; i++) {
      const [ox, oy] = garlandPts[i];
      const phase = Math.sin(this.time * 5.2 + i * 1.15 + idx * 2.1);
      const colIdx = phase > 0.62 ? 3 : (phase > 0.1 ? 2 : (phase > -0.45 ? 1 : 0));
      ctx.fillStyle = palette[colIdx];
      ctx.fillRect(x + ox - 1, baseY + oy - 1, 2, 2);

      if (phase > 0.8) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x + ox, baseY + oy, 1, 1);
      }
    }
  }

_drawDaytimeFacadeShadows(ctx, roofFell) {
    // Глубокие падающие тени под карнизами крыльев, павильонов и балконов/террасы
    ctx.fillStyle = 'rgba(30, 35, 46, 0.20)';
    ctx.fillRect(LEFT_PAV_X1, 90, 54, 2);
    ctx.fillRect(RIGHT_PAV_X1, 90, 54, 2);
    ctx.fillRect(LEFT_PAV_X1, 108, RISALIT_X1 - LEFT_PAV_X1, 4);
    ctx.fillRect(RISALIT_X2, 108, RIGHT_PAV_X2 - RISALIT_X2, 4);

    // Тень под парапетом террасы (y = 220..223) по всей ширине здания
    ctx.fillRect(LEFT_PAV_X1, 220, RIGHT_PAV_X2 - LEFT_PAV_X1, 3);

    // Боковой объём (солнце слева-сверху -> правые откосы и левая глубина портика темнее)
    ctx.fillStyle = 'rgba(30, 35, 46, 0.14)';
    ctx.fillRect(PORTICO_X1, 110, 9, 96);
    ctx.fillRect(RISALIT_X2 - 4, 46, 4, 214);
    ctx.fillRect(LEFT_PAV_X2 - 3, 90, 3, 170);
    ctx.fillRect(RIGHT_PAV_X2 - 3, 90, 3, 170);

    if (!roofFell) {
      // Тень под скатами фронтона и под антаблементом портика
      ctx.fillStyle = 'rgba(30, 35, 46, 0.22)';
      ctx.fillRect(PORTICO_X1, 110, PORTICO_X2 - PORTICO_X1, 5);
      ctx.fillRect(212, 94, 216, 2);
      ctx.fillStyle = 'rgba(30, 35, 46, 0.16)';
      ctx.fillRect(RISALIT_X1, 49, RISALIT_X2 - RISALIT_X1, 2);
    }

    // Чёткие тени под подоконниками окон портика и крыльев
    ctx.fillStyle = 'rgba(30, 35, 46, 0.22)';
    for (const w of this.porticoWindows) {
      ctx.fillRect(w.x - 1, w.y + w.h + 2, 17, 2);
    }
    for (const w of this.wingWindows) {
      ctx.fillRect(w.x - 1, w.y + w.h + 2, w.isPair ? 17 : w.w + 2, 2);
    }
    for (const sx of [197, 435]) {
      ctx.fillRect(sx - 3, 182, 14, 2);
      ctx.fillRect(sx - 1, 204, 10, 2);
      ctx.fillRect(sx - 1, 248, 10, 2);
    }
  }

_drawPixelLine(ctx, x0, y0, x1, y1, color, size = 1) {
    let ix0 = Math.round(x0), iy0 = Math.round(y0);
    const ix1 = Math.round(x1), iy1 = Math.round(y1);
    const dx = Math.abs(ix1 - ix0), sx = ix0 < ix1 ? 1 : -1;
    const dy = -Math.abs(iy1 - iy0), sy = iy0 < iy1 ? 1 : -1;
    let err = dx + dy;
    ctx.fillStyle = color;
    while (true) {
      ctx.fillRect(ix0, iy0, size, size);
      if (ix0 === ix1 && iy0 === iy1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ix0 += sx; }
      if (e2 <= dx) { err += dx; iy0 += sy; }
    }
  }
});
