import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const directory = resolve(import.meta.dirname, '../dist');
const read = file => readFileSync(resolve(directory, file.replace(/^\//, '')));
const html = read('index.html').toString()
  .replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/, (_, file) =>
    '<script type="module">' + read(file).toString().replace(/<\/script/gi, '<\\/script') + '</script>')
  .replace(/<link rel="stylesheet" crossorigin href="([^"]+)">/, (_, file) => {
    const css = read(file).toString().replace(/url\((\/assets\/[^)]+\.woff2)\)/g, (_, font) =>
      'url(data:font/woff2;base64,' + read(font).toString('base64') + ')');
    return '<style>' + css + '</style>';
  });
writeFileSync(process.argv[2] || resolve(directory, 'ChatDeaf.html'), html);
