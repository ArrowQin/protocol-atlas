/* 网络协议全景图 — 后台服务
 * 无外部依赖，Node 原生 http。启动：node server.js
 * 端口：4173（可用 PORT 环境变量覆盖）
 *
 * 路由：
 *   /                      全景图首页
 *   /protocols/<file>.html 协议详情页
 *   /api/protocols         已有详情页的协议注册表
 *   /api/detail/<abbr>     按协议缩写返回详情元信息（含跳转路径）
 *   /api/health            健康检查
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 4173;
const HOST = process.env.HOST || '0.0.0.0';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

// 注册表每次请求都重新读取，改 JSON 无需重启服务
function readRegistry() {
  try {
    const raw = fs.readFileSync(path.join(ROOT, 'protocols', 'registry.json'), 'utf8');
    return JSON.parse(raw).pages || [];
  } catch (e) {
    console.error('[registry] 读取失败:', e.message);
    return [];
  }
}

function sendJSON(res, code, data) {
  const body = JSON.stringify(data);
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function serveFile(res, filePath) {
  fs.stat(filePath, (err, st) => {
    if (err || !st.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Content-Length': st.size,
      'Cache-Control': 'no-cache'
    });
    fs.createReadStream(filePath).pipe(res);
  });
}

const server = http.createServer((req, res) => {
  // 只支持 GET / HEAD
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return sendJSON(res, 405, { error: 'Method Not Allowed' });
  }

  let url;
  try {
    url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  } catch {
    return sendJSON(res, 400, { error: 'Bad Request' });
  }
  const pathname = decodeURIComponent(url.pathname);

  /* ---- API ---- */
  if (pathname === '/api/health') {
    return sendJSON(res, 200, { ok: true, uptime: process.uptime(), pages: readRegistry().length });
  }

  if (pathname === '/api/protocols') {
    const pages = readRegistry().map(p => ({
      abbr: p.abbr,
      title: p.title,
      url: `/protocols/${p.file}`,
      family: p.family,
      layer: p.layer,
      related: p.related || [],
      aliases: p.aliases || []
    }));
    return sendJSON(res, 200, { pages });
  }

  if (pathname.startsWith('/api/detail/')) {
    const abbr = pathname.slice('/api/detail/'.length);
    const pages = readRegistry();
    const found = pages.find(p =>
      p.abbr.toLowerCase() === abbr.toLowerCase() ||
      (p.aliases || []).some(a => a.toLowerCase() === abbr.toLowerCase())
    );
    if (!found) return sendJSON(res, 404, { error: 'No detail page', abbr });
    return sendJSON(res, 200, {
      abbr: found.abbr,
      title: found.title,
      url: `/protocols/${found.file}`
    });
  }

  /* ---- 静态资源 ---- */
  // 规范化后必须仍在 ROOT 内，防目录穿越
  const rel = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const filePath = path.resolve(ROOT, rel);
  if (filePath !== ROOT && !filePath.startsWith(ROOT + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('403 Forbidden');
  }
  // 禁止直接暴露注册表源文件与服务端代码
  if (rel === 'server.js' || rel.endsWith('registry.json')) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('404 Not Found');
  }
  if (req.method === 'HEAD') {
    return fs.stat(filePath, (err, st) => {
      res.writeHead(err || !st.isFile() ? 404 : 200);
      res.end();
    });
  }
  serveFile(res, filePath);
});

server.listen(PORT, HOST, () => {
  console.log(`协议全景图服务已启动 → http://localhost:${PORT}`);
  console.log(`已注册详情页 ${readRegistry().length} 个`);
});
