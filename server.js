const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const HOST = 'localhost';
const PORT = 5500;
const ROOT = path.join(__dirname, 'hit_gis');

function contentType(p) {
  const ext = path.extname(p).toLowerCase();
  if (ext === '.html') return 'text/html; charset=utf-8';
  if (ext === '.css') return 'text/css; charset=utf-8';
  if (ext === '.js') return 'application/javascript; charset=utf-8';
  if (ext === '.json') return 'application/json; charset=utf-8';
  if (ext === '.png') return 'image/png';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.gif') return 'image/gif';
  if (ext === '.svg') return 'image/svg+xml';
  if (ext === '.ico') return 'image/x-icon';
  return 'application/octet-stream';
}

function safeJoin(root, reqPath) {
  const decoded = decodeURIComponent((reqPath || '/').split('?')[0]);
  const fp = path.normalize(path.join(root, decoded));
  if (!fp.startsWith(root)) return root;
  return fp;
}

function proxyToGeoServer(req, res) {
  const options = {
    hostname: 'localhost',
    port: 8080,
    path: req.url,
    method: req.method,
    headers: Object.assign({}, req.headers, { host: 'localhost:8080' })
  };
  const proxyReq = http.request(options, function (proxyRes) {
    const headers = Object.assign({}, proxyRes.headers);
    res.writeHead(proxyRes.statusCode || 502, headers);
    proxyRes.pipe(res);
  });
  proxyReq.on('error', function () {
    res.statusCode = 502;
    res.end('Proxy error');
  });
  if (req.method === 'GET' || req.method === 'HEAD') {
    proxyReq.end();
  } else {
    req.pipe(proxyReq);
  }
}

const server = http.createServer(function (req, res) {
  const parsed = url.parse(req.url);
  if (parsed.pathname && parsed.pathname.startsWith('/geoserver/')) {
    proxyToGeoServer(req, res);
    return;
  }
  let filePath = safeJoin(ROOT, parsed.pathname || '/');
  fs.stat(filePath, function (err, stat) {
    if (err) {
      const fallback = path.join(ROOT, 'hit_gis.html');
      fs.readFile(fallback, function (e2, data2) {
        if (e2) {
          res.statusCode = 404;
          res.end('Not found');
          return;
        }
        res.setHeader('Content-Type', contentType(fallback));
        res.end(data2);
      });
      return;
    }
    if (stat.isDirectory()) {
      const indexPath = path.join(filePath, 'hit_gis.html');
      fs.readFile(indexPath, function (e3, data3) {
        if (e3) {
          res.statusCode = 404;
          res.end('Not found');
          return;
        }
        res.setHeader('Content-Type', contentType(indexPath));
        res.end(data3);
      });
    } else {
      const stream = fs.createReadStream(filePath);
      stream.on('open', function () {
        res.setHeader('Content-Type', contentType(filePath));
      });
      stream.on('error', function () {
        res.statusCode = 500;
        res.end('Server error');
      });
      stream.pipe(res);
    }
  });
});

server.listen(PORT, HOST, function () {
  console.log('http://' + HOST + ':' + PORT + '/hit_gis.html');
});