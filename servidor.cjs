// Servidor local simples: node servidor.cjs  ->  http://localhost:5196
const http = require('http'), fs = require('fs'), path = require('path');
const tipos = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.md': 'text/plain', '.png': 'image/png' };
http.createServer((q, r) => {
  const f = path.join(__dirname, q.url === '/' ? 'index.html' : path.normalize(decodeURIComponent(q.url.split('?')[0])));
  if (!f.startsWith(__dirname + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': (tipos[path.extname(f)] || 'application/octet-stream') + '; charset=utf-8', 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(r);
}).listen(5196, '127.0.0.1', () => console.log('Cabine em http://localhost:5196'));
