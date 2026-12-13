import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const directory = resolve(import.meta.dirname, '../dist');
const read = file => readFileSync(resolve(directory, file.replace(/^\//, '')));
const isLanding = process.argv.includes('--landing');
const html = read(isLanding ? 'index.html' : 'chat/index.html').toString()
  .replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/, (_, file) =>
    '<script type="module">' + read(file).toString().replace(/<\/script/gi, '<\\/script') + '</script>')
  .replace(/src="(\/assets\/[^"]+\.webp)"/g, (_, file) =>
    'src="data:image/webp;base64,' + read(file).toString('base64') + '"')
  .replace(/<link rel="stylesheet" crossorigin href="([^"]+)">/, (_, file) => {
    const css = read(file).toString().replace(/url\((\/assets\/[^)]+\.woff2)\)/g, (_, font) =>
      'url(data:font/woff2;base64,' + read(font).toString('base64') + ')');
    return '<style>' + css + '</style>';
  });
const output = process.argv.slice(2).find(arg => arg !== '--landing');
const portable = isLanding ? html.replaceAll('href="/chat/', 'href="ChatDeaf.html')
  .replaceAll('href="/"', 'href="#conteudo"') : html;
writeFileSync(output || resolve(directory, isLanding ? 'ChatDeaf-lancamento.html' : 'ChatDeaf.html'), portable);
