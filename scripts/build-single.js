'use strict';

/**
 * Скрипт обратной склейки всех модулей www/ в единый автономный HTML-файл (dist/mpei-single.html),
 * который можно отправить одним файлом на любое устройство (в том числе iPhone / мессенджеры).
 * Запуск: node scripts/build-single.js
 */
const fs = require('fs');
const path = require('path');

const wwwDir = path.join(__dirname, '..', 'www');
const distDir = path.join(__dirname, '..', 'dist');
fs.mkdirSync(distDir, { recursive: true });

let html = fs.readFileSync(path.join(wwwDir, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(wwwDir, 'css', 'style.css'), 'utf8');

const jsFiles = [
  'constants.js',
  'audio-engine.js',
  'tracks.js',
  'scene-core.js',
  'scene-render.js',
  'scene-crowd.js',
  'game-engine.js',
  'main.js'
];

const combinedJs = jsFiles
  .map((fn) => `/* === ${fn} === */\n` + fs.readFileSync(path.join(wwwDir, 'js', fn), 'utf8').replace(/^'use strict';\s*/, ''))
  .join('\n\n');

// Удаляем ссылки на внешние манифесты/иконки для чистого автономного файла
html = html.replace(/\s*<link rel="manifest"[^>]*>/g, '');
html = html.replace(/\s*<link rel="icon"[^>]*>/g, '');
html = html.replace(/\s*<link rel="apple-touch-icon"[^>]*>/g, '');
html = html.replace(/<link rel="stylesheet" href="css\/style\.css">/, `<style>\n${css}\n  </style>`);

const scriptBlockRegex = /<!-- Модули приложения[\s\S]*?<script src="js\/main\.js"><\/script>/;
html = html.replace(
  scriptBlockRegex,
  `<script>\n(function () {\n'use strict';\n\n${combinedJs}\n})();\n  </script>`
);

const outPath = path.join(distDir, 'mpei-single.html');
fs.writeFileSync(outPath, html, 'utf8');
console.log('Готово! Единый файл собран:', outPath);
