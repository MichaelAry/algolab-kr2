import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { experiment } from './algorithms/search.js';

const files = new Map([
  ['/', 'public/index.html'],
  ['/app.js', 'public/app.js'],
  ['/search-comparison.js', 'public/search-comparison.js'],
  ['/trees.js', 'public/trees.js'],
  ['/style.css', 'public/style.css'],
  ['/tree.js', 'algorithms/tree.js'],
  ['/theory.js', 'public/theory.js'],
  ['/search.js', 'algorithms/search.js'],
  ['/theory.html', 'public/theory.html'],
  ['/chart.js', 'node_modules/chart.js/dist/chart.umd.min.js']
]);
// В браузере модули используют те же относительные импорты, что и в Node.js.
for (const path of [
  'shared/observer.js',
  'shared/random-source.js',
  'task-1a/binary-search.js',
  'task-1a/interpolation-search.js',
  'task-1a/uniform-array.js',
  'task-1b/exponential-array.js',
  'task-1b/fibonacci-search.js',
  'task-1b/hybrid-search.js',
  'task-2/balance.js',
  'task-2/build-bst.js',
  'task-2/insert.js',
  'task-2/kth.js',
  'task-2/node-size.js',
  'task-2/rotate-left.js',
  'task-2/rotate-right.js',
  'task-2/traverse.js',
  'task-3/from-levels.js',
  'task-3/lowest-common-ancestor.js'
]) {
  files.set('/' + path, 'algorithms/' + path);
}

const types = { js: 'text/javascript', css: 'text/css', html: 'text/html' };
const validInt = (n, min, max) => Number.isSafeInteger(n) && n >= min && n <= max;

function run(params) {
  const n = Number(params.get('n')), m = Number(params.get('m'));
  const x = Number(params.get('x')), seed = Number(params.get('seed'));
  const exponential = params.get('mode') === 'exp';
  if (!['n', 'm', 'x', 'seed'].every(k => params.get(k)?.trim()) ||
      !validInt(n, 1, 10000) || !validInt(m, 0, 1e9) || !validInt(seed, 0, 2 ** 32 - 1) ||
      !Number.isSafeInteger(x)) return null;
  return experiment({ n, m, x, seed, exponential, batch: exponential });
}

const server = createServer(async (req, res) => {
  const { pathname, searchParams } = new URL(req.url, 'http://localhost');
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (pathname === '/search') {
      const result = run(searchParams);
      res.writeHead(result ? 200 : 400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(result));
    } else if (files.has(pathname)) {
      const path = files.get(pathname);
      const data = await readFile(new URL(path, import.meta.url));
      res.writeHead(200, { 'Content-Type': types[path.split('.').pop()] + '; charset=utf-8' });
      res.end(data);
    } else {
      res.writeHead(404).end();
    }
  } catch (error) {
    console.error(error);
    res.writeHead(500).end();
  }
});

const host = '127.0.0.1';
const port = Number(process.env.PORT ?? 3000);
let canFallback = process.env.PORT === undefined;

server.once('listening', () => {
  console.log(`AlgoLab • http://${host}:${server.address().port}`);
});
server.on('error', error => {
  if (error.code === 'EADDRINUSE' && canFallback) {
    canFallback = false;
    console.warn(`Порт ${port} занят. Запускаю AlgoLab на свободном порту.`);
    server.listen(0, host);
    return;
  }
  console.error(error.code === 'EADDRINUSE'
    ? `Порт ${port} занят. Запустите npm start без PORT или укажите другой порт.`
    : `Не удалось запустить AlgoLab. ${error.message}`);
  process.exitCode = 1;
});

if (validInt(port, 0, 65535)) {
  server.listen(port, host);
} else {
  console.error('Укажите целое значение PORT от 0 до 65535.');
  process.exitCode = 1;
}
