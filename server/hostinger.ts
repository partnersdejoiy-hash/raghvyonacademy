// Hostinger entry: one Node process serves the built site from dist/ and the API from api/[...path].ts on MySQL.
import express from 'express';
import path from 'node:path';
import { GET as handle } from '../api/[...path].js';
import { q, d1 } from '../api/_lib.js';
import schema from '../db/mysql.sql';
import seed from '../db/seed.sql';

const TABLES = ['users', 'courses', 'enrollments', 'demo_bookings', 'google_tokens', 'parent_links', 'attendance', 'leaves', 'role_permissions'];

async function prepareDb() {
  for (const stmt of schema.split(/;\s*$/m).map((s) => s.trim()).filter((s) => s && !/^--[^\n]*$/.test(s))) await q(stmt);

  const [{ n }] = await q<{ n: number }>('SELECT COUNT(*) AS n FROM users');
  if (n === 0 && process.env.CF_API_TOKEN && process.env.CF_D1_DATABASE_ID) {
    // One-time copy from Cloudflare D1. Runs only while MySQL has no users, so a restart never duplicates rows.
    for (const t of TABLES) {
      const rows = await d1(`SELECT * FROM ${t}`).catch((e) => (console.warn(`import ${t}: ${e.message}`), []));
      const known = new Set((await q<{ Field: string }>(`SHOW COLUMNS FROM ${t}`)).map((c) => c.Field));
      for (const r of rows) {
        const cols = Object.keys(r).filter((c) => known.has(c)); // D1 may carry columns this schema dropped
        await q(`INSERT IGNORE INTO ${t} (${cols.map((c) => `\`${c}\``).join(',')}) VALUES (${cols.map(() => '?').join(',')})`, cols.map((c) => r[c]));
      }
      console.log(`import ${t}: ${rows.length} rows`);
    }
  }
  // Course catalogue on a fresh database (no-op when rows exist).
  await q(seed.replace(/INSERT OR IGNORE/g, 'INSERT IGNORE').trim().replace(/;$/, ''));
}

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', true);

app.all('/api/*', (req, res) => {
  const chunks: Buffer[] = [];
  req.on('data', (c) => chunks.push(c)).on('end', async () => {
    try {
      const body = chunks.length && !['GET', 'HEAD'].includes(req.method) ? Buffer.concat(chunks) : undefined;
      const headers = new Headers();
      for (const [k, v] of Object.entries(req.headers)) if (v) headers.set(k, Array.isArray(v) ? v.join(', ') : v);
      const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost';
      const out = await handle(new Request(`https://${host}${req.originalUrl}`, { method: req.method, headers, body }));
      res.status(out.status);
      out.headers.forEach((v, k) => k !== 'set-cookie' && res.setHeader(k, v));
      const cookies = out.headers.getSetCookie();
      if (cookies.length) res.setHeader('set-cookie', cookies);
      res.send(Buffer.from(await out.arrayBuffer()));
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Something went wrong. Please try again.' });
    }
  });
});

const dist = path.resolve(process.cwd(), 'dist');
app.use('/assets', express.static(path.join(dist, 'assets'), { immutable: true, maxAge: '1y' }));
app.use(express.static(dist, { index: false, maxAge: '1h' }));
app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));

// Listen first so the host sees a live port quickly; the schema is ready before the first real request in practice.
const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`raghvyon on :${port}`));
prepareDb().then(() => console.log('db ready'), (e) => console.error('db setup failed:', e));
