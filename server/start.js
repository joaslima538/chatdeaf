import { timingSafeEqual } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { basename, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chatMiddleware } from './chat.js';

const { OPENAI_API_KEY, OPENAI_MODEL, DEMO_ACCESS_CODE, PORT = '10000' } = process.env;
if (!OPENAI_API_KEY || !DEMO_ACCESS_CODE) {
  console.error('Configure OPENAI_API_KEY e DEMO_ACCESS_CODE antes de iniciar.');
  process.exit(1);
}

const root = fileURLToPath(new URL('../dist/', import.meta.url));
await stat(join(root, 'index.html'));
const chat = chatMiddleware({ apiKey: OPENAI_API_KEY, model: OPENAI_MODEL || 'gpt-4.1-mini' });
const credentials = Buffer.from('Basic ' + Buffer.from('demo:' + DEMO_ACCESS_CODE).toString('base64'));
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2'
};

const server = createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.url === '/healthz' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('OK');
  }

  const supplied = Buffer.from(req.headers.authorization || '');
  if (supplied.length !== credentials.length || !timingSafeEqual(supplied, credentials)) {
    if (req.url !== '/api/chat') res.setHeader('WWW-Authenticate', 'Basic realm="ChatDeaf.ia"');
    res.writeHead(401, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify({ error: 'Acesso à demonstração necessário.' }));
  }

  if (req.url === '/api/chat') return chat(req, res, () => {});

  const pathname = req.url.split('?')[0];
  const name = pathname === '/' ? 'index.html' : basename(pathname);
  const asset = /^\/assets\/[\w.-]+\.(?:js|css|woff2)$/.test(pathname);
  if (['GET', 'HEAD'].includes(req.method) && (pathname === '/' || asset)) {
    const file = join(root, asset ? 'assets' : '', name);
    const info = await stat(file).catch(() => null);
    if (info?.isFile()) {
      res.writeHead(200, {
        'Content-Type': mime[extname(name)],
        'Content-Length': info.size,
        'Cache-Control': asset ? 'public, max-age=31536000, immutable' : 'no-store'
      });
      if (req.method === 'HEAD') return res.end();
      const stream = createReadStream(file);
      stream.on('error', error => res.destroy(error));
      return stream.pipe(res);
    }
  }
  res.writeHead(404);
  return res.end();
});

server.listen(Number(PORT), '0.0.0.0', () => console.log('ChatDeaf.ia na porta ' + PORT));
