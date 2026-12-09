import express from 'express';
import cookieParser from 'cookie-parser';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { initDb } from './db.js';
import { api } from './api.js';

const here = dirname(fileURLToPath(import.meta.url));
const distDir = resolve(here, '..', 'dist');
const PORT = Number(process.env.PORT) || 3000;

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; font-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
    );
    next();
  });

  app.use(express.json({ limit: '64kb' }));
  app.use(cookieParser());

  // Protection CSRF simple : refuse une mutation d'origine étrangère.
  app.use('/api', (req, res, next) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
    const origin = req.get('origin');
    if (!origin) return next(); // clients non navigateur (tests, outils)
    let host;
    try {
      host = new URL(origin).host;
    } catch {
      return res.status(403).json({ error: 'Origine invalide.' });
    }
    if (host !== req.get('host')) {
      return res.status(403).json({ error: 'Origine non autorisée.' });
    }
    next();
  });

  app.use('/api', api);

  if (existsSync(distDir)) {
    app.use(
      express.static(distDir, {
        index: false,
        setHeaders: (res, path) => {
          if (path.includes('/assets/')) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      }),
    );
    app.use((req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') return next();
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(join(distDir, 'index.html'));
    });
  } else {
    app.get('/', (_req, res) => {
      res
        .status(200)
        .type('html')
        .send(
          '<!doctype html><meta charset="utf-8"><title>NOX ACADEMY</title><p>Client non compilé. Lancez <code>npm run build</code>.</p>',
        );
    });
  }

  app.use((err, _req, res, _next) => {
    console.error('[nox] erreur serveur', err);
    res.status(500).json({ error: 'Erreur interne du serveur.' });
  });

  return app;
}

export async function startServer() {
  await initDb({ path: process.env.NOX_DB_PATH });
  const app = createApp();
  return new Promise((resolvePromise) => {
    const server = app.listen(PORT, '0.0.0.0', () => {
      const { port } = server.address();
      console.log(`NOX ACADEMY prêt sur http://0.0.0.0:${port}`);
      resolvePromise(server);
    });
  });
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  startServer().catch((error) => {
    console.error('Impossible de démarrer NOX ACADEMY', error);
    process.exit(1);
  });
}
