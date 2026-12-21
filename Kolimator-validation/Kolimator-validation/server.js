// Учебный сервер без сторонних пакетов. Запуск из папки проекта: node server.js
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const validateField = require('./js/validation.js');

const origin = 'http://127.0.0.1:3000';
const types = {
  html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8',
  css: 'text/css', jpg: 'image/jpeg', webp: 'image/webp', avif: 'image/avif', mp4: 'video/mp4'
};

// Раздаём только страницы и их ресурсы. Файл заявок через сайт недоступен.
const files = new Set(['index.html', 'catalog.html']);
for (const folder of ['js', 'css', 'images', 'video']) {
  for (const file of fs.readdirSync(path.join(__dirname, folder))) {
    if (types[path.extname(file).slice(1)]) files.add(folder + '/' + file);
  }
}

async function saveRequest(req, res) {
  if (req.headers.origin !== origin || req.headers['content-type'] !== 'application/json') {
    return res.writeHead(403).end();
  }
  let body = '';
  req.setEncoding('utf8');
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 8192) return res.writeHead(413).end();
  }

  let data;
  try {
    data = JSON.parse(body);
  } catch {
    return res.writeHead(400).end();
  }

  const entry = { created: new Date().toISOString() };
  for (const field of ['fullName', 'phone', 'question']) {
    if (validateField(field, data?.[field])) return res.writeHead(422).end();
    entry[field] = data[field].trim();
  }

  // Сохраняем локально вне папки сайта, чтобы заявки не попали в GitHub.
  const file = path.join(require('node:os').homedir(), 'kolimator-requests.jsonl');
  await fs.promises.appendFile(file, JSON.stringify(entry) + '\n', { mode: 0o600 });
  res.writeHead(201, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ saved: true }));
}

http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/api/requests') {
    saveRequest(req, res).catch(() => res.writeHead(500).end());
    return;
  }
  const file = req.url.split('?')[0].slice(1) || 'index.html';
  if (req.method !== 'GET' || !files.has(file)) return res.writeHead(404).end();
  const stream = fs.createReadStream(path.join(__dirname, file));
  stream.on('error', () => res.destroy());
  res.setHeader('Content-Type', types[path.extname(file).slice(1)]);
  stream.pipe(res);
}).listen(3000, '127.0.0.1', () => console.log('Откройте ' + origin));
