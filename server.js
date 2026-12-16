// Western Baseball League History — zero-dependency Node.js server
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_FILE = path.join(__dirname, 'data', 'league.json');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon'
};

// Re-read the data file on each request so edits show up without a restart.
function loadData() {
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function sendJSON(res, status, body) {
  res.writeHead(status, { 'Content-Type': MIME['.json'] });
  res.end(JSON.stringify(body, null, 2));
}

function handleApi(req, res, url) {
  let data;
  try {
    data = loadData();
  } catch (err) {
    return sendJSON(res, 500, { error: 'Could not read data/league.json', detail: err.message });
  }

  const parts = url.pathname.replace(/^\/api\/?/, '').split('/').filter(Boolean);
  const [resource, id] = parts;

  switch (resource) {
    case undefined:
      return sendJSON(res, 200, {
        endpoints: ['/api/league', '/api/teams', '/api/teams/:id', '/api/seasons', '/api/seasons/:year', '/api/champions', '/api/awards', '/api/legacy', '/api/all']
      });
    case 'all':
      return sendJSON(res, 200, data);
    case 'league':
      return sendJSON(res, 200, data.league);
    case 'teams': {
      if (!id) return sendJSON(res, 200, data.teams);
      const team = data.teams.find(t => t.id === id);
      if (!team) return sendJSON(res, 404, { error: `No team with id "${id}"` });
      const seasons = data.seasons.filter(s => s.teams.includes(id)).map(s => s.year);
      const titles = data.champions.filter(c => c.winnerId === id).map(c => c.year);
      const finals = data.champions.filter(c => c.loserId === id).map(c => c.year);
      return sendJSON(res, 200, { ...team, seasons, titles, finalsLost: finals });
    }
    case 'seasons': {
      if (!id) return sendJSON(res, 200, data.seasons);
      const year = Number(id);
      const season = data.seasons.find(s => s.year === year);
      if (!season) return sendJSON(res, 404, { error: `No season ${id}` });
      return sendJSON(res, 200, {
        ...season,
        teamDetails: season.teams.map(tid => data.teams.find(t => t.id === tid)),
        champion: data.champions.find(c => c.year === year) || null,
        awards: data.awards.find(a => a.year === year) || null
      });
    }
    case 'champions':
      return sendJSON(res, 200, data.champions);
    case 'awards':
      return sendJSON(res, 200, data.awards);
    case 'legacy':
      return sendJSON(res, 200, data.legacy);
    case 'sources':
      return sendJSON(res, 200, { sources: data.sources, license: data.license });
    default:
      return sendJSON(res, 404, { error: `Unknown endpoint /api/${resource}` });
  }
}

function serveStatic(req, res, url) {
  let filePath = path.normalize(path.join(PUBLIC_DIR, decodeURIComponent(url.pathname)));
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }
  fs.stat(filePath, (err, stat) => {
    if (!err && stat.isDirectory()) filePath = path.join(filePath, 'index.html');
    fs.readFile(filePath, (readErr, content) => {
      if (readErr) {
        // Single-page app: anything unknown falls back to index.html
        return fs.readFile(path.join(PUBLIC_DIR, 'index.html'), (e2, html) => {
          if (e2) { res.writeHead(500); return res.end('index.html missing'); }
          res.writeHead(200, { 'Content-Type': MIME['.html'] });
          res.end(html);
        });
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' });
      res.end(content);
    });
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405);
    return res.end('Method not allowed');
  }
  if (url.pathname.startsWith('/api')) return handleApi(req, res, url);
  return serveStatic(req, res, url);
});

server.listen(PORT, () => {
  console.log(`⚾  Western Baseball League History running at http://localhost:${PORT}`);
});
