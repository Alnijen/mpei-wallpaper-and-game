'use strict';

/**
 * Копирует методы и геттеры/сеттеры из вспомогательного класса в основной прототип.
 * Работает напрямую при открытии index.html, в Electron, Capacitor, PWA и Wallpaper Engine.
 */
function extendClass(TargetClass, MixinClass) {
  const descriptors = Object.getOwnPropertyDescriptors(MixinClass.prototype);
  delete descriptors.constructor;
  Object.defineProperties(TargetClass.prototype, descriptors);
}

/* =====================================================================
   1. КОНСТАНТЫ ШИРОКОФОРМАТНОЙ ПАНОРАМЫ 640x360 (16:9, СТРОГАЯ СИММЕТРИЯ)
   ===================================================================== */
const W = 640;
const H = 360;
const ASPECT_MODES = [
  { id: '16x9',   w: 712, h: 400, panelH: 0,   label: 'ЭКРАН: 16:9' },
  { id: '16x10',  w: 640, h: 400, panelH: 0,   label: 'ЭКРАН: 16:10' },
  { id: '21x9',   w: 956, h: 400, panelH: 0,   label: 'ЭКРАН: 21:9' },
  { id: '4x3',    w: 640, h: 480, panelH: 0,   label: 'ЭКРАН: 4:3' },
  { id: '9x19_5', w: 306, h: 663, panelH: 175, label: 'ЭКРАН: 9:19.5 ТЕЛ' },
  { id: '9x20',   w: 306, h: 680, panelH: 184, label: 'ЭКРАН: 9:20 ТЕЛ' }
];
const SETTINGS_KEY = 'mpei_wallpaper_pc_16x9_prefs_v5';

// Центральный ризалит с 6 парными колоннами (x = 212..428, ось симметрии = 320)
const PORTICO_X1 = 212;
const PORTICO_X2 = 428;
const RISALIT_X1 = 190;
const RISALIT_X2 = 450;
const COLUMN_XS = [225, 263, 301, 339, 377, 415];
const COLUMN_TOP_Y = 110;
const COLUMN_BOT_Y = 206;
const TERRACE_TOP_Y = 206;

// Угловые трёхпролётные павильоны с колоннами (46..100 слева и 540..594 справа)
const LEFT_PAV_X1 = 46;
const LEFT_PAV_X2 = 100;
const RIGHT_PAV_X1 = 540;
const RIGHT_PAV_X2 = 594;

// Скрытая кнопка на часах террасы МЭИ
const CLOCK_HITBOX = { x1: 296, x2: 344, y1: 202, y2: 224 };

const SEASONS = [
  { id: 'summer', label: 'СЕЗОН: ЛЕТО' },
  { id: 'autumn', label: 'СЕЗОН: ОСЕНЬ' },
  { id: 'winter', label: 'СЕЗОН: ЗИМА' },
  { id: 'spring', label: 'СЕЗОН: ВЕСНА' }
];

// 3 верхних этажа окон + широкий первый этаж
const WIN_H = 20;
const FLOOR_YS = [117, 146, 175];

// 5 входных арок центрального цоколя и зимние световые деревья на простенках
const ARCH_XS = [236, 278, 320, 362, 404];
const ARCH_EXIT_Y = 264;
const WINTER_TREE_XS = [257, 299, 341, 383];
const WINTER_TREE_BASE_Y = 288;

// Строго вертикальные оси второстепенных улиц и внешние газоны за ними
const LEFT_SIDE_ROAD_CX = 23;
const RIGHT_SIDE_ROAD_CX = 617;
const OUTER_LEFT_LAWN_X2 = 11;
const OUTER_RIGHT_LAWN_X1 = 629;

// Внутренние газоны до середины первых окон боковых крыльев (320 - 142 = 178 и 320 + 142 = 462)
const LEFT_LAWN_X1 = 36;
const LEFT_LAWN_X2 = 178;
const RIGHT_LAWN_X1 = 462;
const RIGHT_LAWN_X2 = 604;

// variant: 0 = клён, 1 = берёза, 2 = липа, 3 = рябина
const LAWN_TREES = [
  { x: 54,  y: 281, scale: 0.95, warmAccent: true,  variant: 0 },
  { x: 100, y: 283, scale: 1.00, warmAccent: false, variant: 1 },
  { x: 126, y: 279, scale: 0.94, warmAccent: false, variant: 2 },
  { x: 144, y: 284, scale: 0.90, warmAccent: false, variant: 3 },
  { x: 496, y: 284, scale: 0.92, warmAccent: false, variant: 3 },
  { x: 514, y: 279, scale: 1.00, warmAccent: false, variant: 1 },
  { x: 540, y: 283, scale: 0.96, warmAccent: true,  variant: 0 },
  { x: 564, y: 280, scale: 0.96, warmAccent: false, variant: 2 }
];

const BLUE_SPRUCES = [
  { x: 76,  y: 283, h: 46 },
  { x: 161, y: 282, h: 48 },
  { x: 479, y: 282, h: 48 },
  { x: 584, y: 283, h: 46 }
];

const STREETLAMPS_X = [40, 116, 155, 485, 524, 600];

// Дополнительные деревья, ели и фонари по краям для режима 3440×1440
const ULTRAWIDE_TREES = [
  { x: -146, y: 281, scale: 0.98, warmAccent: true  },
  { x: -118, y: 283, scale: 0.94, warmAccent: false },
  { x: -92,  y: 282, scale: 0.96, warmAccent: false },
  { x: -58,  y: 279, scale: 1.02, warmAccent: false },
  { x: -16,  y: 283, scale: 0.92, warmAccent: true  },
  { x: 656,  y: 283, scale: 0.92, warmAccent: false },
  { x: 698,  y: 279, scale: 1.02, warmAccent: false },
  { x: 732,  y: 282, scale: 0.96, warmAccent: true  },
  { x: 758,  y: 283, scale: 0.94, warmAccent: false },
  { x: 786,  y: 281, scale: 0.98, warmAccent: false }
];
const ULTRAWIDE_SPRUCES = [
  { x: -134, y: 283, h: 46 },
  { x: -38,  y: 282, h: 48 },
  { x: 678,  y: 282, h: 48 },
  { x: 774,  y: 283, h: 46 }
];
const ULTRAWIDE_LAMPS_X = [-126, -64, -12, 652, 704, 766];

const SIDEWALK_MIN_Y = 272;
const SIDEWALK_MAX_Y = 289;
const NARROW_FRONT_WALK_Y = 290.6;

const UPPER_LANE_YS = [302, 311];
const TRAM_UPPER_Y  = 323;
const TRAM_LOWER_Y  = 338;
const LOWER_LANE_YS = [349, 358];

// Зебра и светофор внутри правого края симметричной площади (как в вертикальной версии)
const TRAM_MID_STOP_X = 308;
const CROSSWALK_X1 = 400;
const CROSSWALK_X2 = 422;
const TRAFFIC_LIGHT_X = 429;
const TRAFFIC_LIGHT_BASE_Y = 292;

/* =====================================================================
   2. ШРИФТ ФРИЗА И ЧАСТИЦЫ ДЫМКА СИГАРЕТ
   ===================================================================== */
const FONT_FRIEZE = {
  ' ': ['000','000','000','000','000'],
  'М': ['10001','11011','10101','10001','10001'],
  'О': ['0110','1001','1001','1001','0110'],
  'С': ['0111','1000','1000','1000','0111'],
  'К': ['1001','1010','1100','1010','1001'],
  'В': ['1110','1001','1110','1001','1110'],
  'И': ['1001','1001','1011','1101','1001'],
  'Й': ['0110','1001','1011','1101','1001'],
  'Э': ['1110','0001','0111','0001','1110'],
  'Н': ['1001','1001','1111','1001','1001'],
  'Е': ['1111','1000','1110','1000','1111'],
  'Р': ['1110','1001','1110','1000','1000'],
  'Г': ['1111','1000','1000','1000','1000'],
  'Т': ['11111','00100','00100','00100','00100'],
  'Ч': ['1001','1001','0111','0001','0001'],
  'У': ['1001','1001','0111','0001','1110']
};

function drawFriezeText(ctx, text, centerX, y, color) {
  const str = String(text).toUpperCase();
  let totalW = 0;
  for (let i = 0; i < str.length; i++) {
    const g = FONT_FRIEZE[str[i]] || FONT_FRIEZE[' '];
    totalW += g[0].length + (i < str.length - 1 ? 1 : 0);
  }
  let cx = Math.round(centerX - totalW / 2);
  const sy = Math.round(y);
  ctx.fillStyle = color;
  for (let i = 0; i < str.length; i++) {
    const g = FONT_FRIEZE[str[i]] || FONT_FRIEZE[' '];
    const gw = g[0].length;
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < gw; c++) {
        if (g[r][c] === '1') ctx.fillRect(cx + c, sy + r, 1, 1);
      }
    }
    cx += gw + 1;
  }
}

class DustPuff {
  constructor(x, y, vx, vy, size, life, color = '#b8c2cc') {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.size = size;
    this.life = life;
    this.maxLife = life;
    this.color = color;
  }
  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.life -= dt;
  }
  draw(ctx) {
    const r = this.life / this.maxLife;
    if (r <= 0) return;
    const s = Math.max(1, Math.round(this.size + (1 - r) * 3));
    const ix = Math.round(this.x - s / 2);
    const iy = Math.round(this.y - s / 2);
    ctx.fillStyle = this.color;
    for (let py = 0; py < s; py++) {
      for (let px = 0; px < s; px++) {
        if (r < 0.45 && ((px + py) & 1)) continue;
        if (s > 2 && (px === 0 || px === s - 1) && (py === 0 || py === s - 1)) continue;
        ctx.fillRect(ix + px, iy + py, 1, 1);
      }
    }
  }
}


const BUILDER_FEET_Y = COLUMN_BOT_Y;
const GAME_PREFS_KEY = 'mpei_unified_game_prefs_v1';

const DIFFICULTY_PRESETS = [
  { id: 'intern',  label: 'ДОЛЖНОСТЬ: СТАЖЁР',             cols: 4, stepSec: 7.5, rockfall: false, allow: 5, bonusFreq: 5 },
  { id: 'eng',     label: 'ДОЛЖНОСТЬ: ИНЖЕНЕР',            cols: 6, stepSec: 6.0, rockfall: false, allow: 3, bonusFreq: 5 },
  { id: 'chief',   label: 'ДОЛЖНОСТЬ: ГЛАВНЫЙ ИНЖЕНЕР',    cols: 6, stepSec: 6.0, rockfall: true,  allow: 0, bonusFreq: 5 },
  { id: 'boss',    label: 'САМ СЕБЕ НАЧАЛЬНИК',            cols: 6, stepSec: 6.0, rockfall: true,  allow: 3, bonusFreq: 5 }
];

const TRACK_TITLES = [
  'ТРЕК 1: АВРАЛ',
  'ТРЕК 2: СМЕНА',
  'ТРЕК 3: СЕССИЯ',
  'ТРЕК 4: ЛАБА',
  'ТРЕК 5: КУРСОВАЯ',
  'ТРЕК 6: ДИПЛОМ',
  'ТРЕК 7: DELETE IT',
  'ТРЕК 8: ЧУГУН',
  'ТРЕК 9: МАЛЕНЬКИЙ',
  'ТРЕК 10: СОЛНЦЕ',
  'ТРЕК 11: ГОРОД',
  'ТРЕК 12: ПОЛЬКА',
  'ТРЕК 13: ОПАСНОСТЬ',
  'ТРЕК 14: ИНТЕРНЫ'
];

const FONT_5X6 = {
  ' ': ['00000','00000','00000','00000','00000','00000'],
  '0': ['01110','10011','10101','11001','10001','01110'],
  '1': ['00100','01100','00100','00100','00100','01110'],
  '2': ['01110','10001','00010','00100','01000','11111'],
  '3': ['11110','00001','01110','00001','00001','11110'],
  '4': ['10010','10010','11111','00010','00010','00010'],
  '5': ['11111','10000','11110','00001','00001','01110'],
  '6': ['01110','10000','11110','10001','10001','01110'],
  '7': ['11111','00001','00010','00100','01000','01000'],
  '8': ['01110','10001','01110','10001','10001','01110'],
  '9': ['01110','10001','01111','00001','00010','01100'],
  ':': ['00000','00100','00100','00000','00100','00100'],
  '+': ['00000','00100','01110','00100','00000','00000'],
  '-': ['00000','00000','01110','00000','00000','00000'],
  '/': ['00001','00010','00100','01000','10000','00000'],
  '.': ['00000','00000','00000','00000','00000','00100'],
  '!': ['00100','00100','00100','00100','00000','00100'],
  'А': ['01110','10001','10001','11111','10001','10001'],
  'Б': ['11110','10000','11110','10001','10001','11110'],
  'В': ['11110','10001','11110','10001','10001','11110'],
  'Г': ['11111','10000','10000','10000','10000','10000'],
  'Д': ['00110','01010','01010','01010','11111','10001'],
  'Е': ['11111','10000','11110','10000','10000','11111'],
  'Ж': ['10101','10101','01110','10101','10101','10101'],
  'З': ['01110','10001','00110','00001','10001','01110'],
  'И': ['10001','10011','10101','11001','10001','10001'],
  'Й': ['10101','10011','10101','11001','10001','10001'],
  'К': ['10001','10010','11100','10010','10001','10001'],
  'Л': ['00111','01001','01001','01001','01001','10001'],
  'М': ['10001','11011','10101','10001','10001','10001'],
  'Н': ['10001','10001','11111','10001','10001','10001'],
  'О': ['01110','10001','10001','10001','10001','01110'],
  'П': ['11111','10001','10001','10001','10001','10001'],
  'Р': ['11110','10001','10001','11110','10000','10000'],
  'С': ['01110','10001','10000','10000','10001','01110'],
  'Т': ['11111','00100','00100','00100','00100','00100'],
  'У': ['10001','10001','01111','00001','00010','01100'],
  'Ф': ['00100','01110','10101','10101','01110','00100'],
  'Х': ['10001','10001','01010','00100','01010','10001'],
  'Ц': ['10010','10010','10010','10010','11111','00001'],
  'Ч': ['10001','10001','10001','01111','00001','00001'],
  'Ш': ['10101','10101','10101','10101','10101','11111'],
  'Щ': ['10101','10101','10101','10101','11111','00001'],
  'Ъ': ['11100','00100','00110','00101','00101','00110'],
  'Ы': ['10001','10001','11101','10011','10011','11101'],
  'Ь': ['10000','10000','11110','10001','10001','11110'],
  'Э': ['01110','10001','00111','00001','10001','01110'],
  'Ю': ['10010','10101','11101','10101','10101','10010'],
  'Я': ['01111','10001','10001','01111','00101','01001']
};

function drawPixelText(ctx, text, x, y, color, scale = 1, align = 'left', outline = null) {
  const str = String(text).toUpperCase().replace(/Ё/g, 'Е');
  const step = 6 * scale;
  const totalW = Math.max(0, str.length * step - scale);
  let sx = Math.round(x);
  if (align === 'center') sx = Math.round(x - totalW / 2);
  else if (align === 'right') sx = Math.round(x - totalW);
  const sy = Math.round(y);

  const paint = (ox, oy, col) => {
    ctx.fillStyle = col;
    let cx = sx + ox;
    for (let i = 0; i < str.length; i++) {
      const g = FONT_5X6[str[i]] || FONT_5X6[' '];
      for (let r = 0; r < 6; r++) {
        const row = g[r];
        for (let c = 0; c < 5; c++) {
          if (row[c] === '1') {
            ctx.fillRect(cx + c * scale, sy + oy + r * scale, scale, scale);
          }
        }
      }
      cx += step;
    }
  };

  if (outline) {
    paint(-1, 0, outline);
    paint(1, 0, outline);
    paint(0, -1, outline);
    paint(0, 1, outline);
    paint(1, 1, outline);
  }
  paint(0, 0, color);
}

function formatTimerMMSS(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
}

class RubbleParticle {
  constructor(x, y, vx, vy, color, size, life, floorY = 285) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.color = color;
    this.size = size;
    this.life = life;
    this.floorY = floorY;
    this.gravity = 260 + Math.random() * 110;
  }
  update(dt) {
    this.vy += this.gravity * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.y > this.floorY) {
      this.y = this.floorY;
      this.vy = -Math.abs(this.vy) * 0.32;
      this.vx *= 0.68;
    }
    this.life -= dt;
  }
  draw(ctx) {
    if (this.life <= 0) return;
    ctx.fillStyle = this.color;
    ctx.fillRect(Math.round(this.x), Math.round(this.y), this.size, this.size);
  }
}

class FloatingLabel {
  constructor(x, y, text, color) {
    this.x = x;
    this.y = y;
    this.text = text;
    this.color = color;
    this.life = 1.1;
  }
  update(dt) {
    this.y -= 18 * dt;
    this.life -= dt;
  }
  draw(ctx) {
    if (this.life <= 0) return;
    if (this.life < 0.22 && Math.floor(this.life * 32) % 2 === 0) return;
    drawPixelText(ctx, this.text, this.x, this.y, this.color, 1, 'center', '#101521');
  }
}
