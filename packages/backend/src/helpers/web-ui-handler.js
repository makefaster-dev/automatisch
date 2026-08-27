import express from 'express';
import fs from 'fs';
import path, { join } from 'path';
import appConfig from '@/config/app.js';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const CONTENT_TYPES = {
  '.js': 'application/javascript; charset=UTF-8',
  '.mjs': 'application/javascript; charset=UTF-8',
  '.css': 'text/css; charset=UTF-8',
  '.html': 'text/html; charset=UTF-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=UTF-8',
  '.txt': 'text/plain; charset=UTF-8',
  '.xml': 'application/xml; charset=UTF-8',
  '.webmanifest': 'application/manifest+json',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
};

// A short freshness window lets quick repeat visits skip the HTML
// revalidation round trip while still picking up new deployments fast.
const HTML_CACHE_CONTROL = 'public, max-age=60';

// Build outputs under /assets are content-hashed, so they can be cached
// forever; font files are versioned by their family/weight file names and
// get a long but finite lifetime.
const IMMUTABLE_CACHE_CONTROL = 'public, max-age=31536000, immutable';
const FONT_CACHE_CONTROL = 'public, max-age=2592000';

const staticCacheControl = (reqPath) => {
  if (reqPath.startsWith('/assets/')) return IMMUTABLE_CACHE_CONTROL;
  if (reqPath.startsWith('/fonts/')) return FONT_CACHE_CONTROL;
  return null;
};

const pickEncoding = (req) => {
  const accepted = (req.headers['accept-encoding'] || '').toLowerCase();
  if (/\bbr\b/.test(accepted)) return { encoding: 'br', extension: '.br' };
  if (/\bgzip\b/.test(accepted)) return { encoding: 'gzip', extension: '.gz' };
  return null;
};

// Serves the precompressed .br/.gz sibling of a static file when the build
// produced one and the client accepts the encoding.
const servePrecompressed = (webBuildPath) => (req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();

  const reqPath = req.path.endsWith('/') ? `${req.path}index.html` : req.path;

  const contentType = CONTENT_TYPES[path.extname(reqPath)];
  if (!contentType) return next();

  const picked = pickEncoding(req);
  if (!picked) return next();

  const compressedPath = join(webBuildPath, `${reqPath}${picked.extension}`);
  if (!compressedPath.startsWith(webBuildPath)) return next();
  if (!fs.existsSync(compressedPath)) return next();

  res.set('Content-Type', contentType);
  res.set('Content-Encoding', picked.encoding);
  res.set('Vary', 'Accept-Encoding');

  if (contentType.startsWith('text/html')) {
    res.set('Cache-Control', HTML_CACHE_CONTROL);
  }

  const cacheControl = staticCacheControl(reqPath);
  if (cacheControl) {
    res.set('Cache-Control', cacheControl);
  }

  return res.sendFile(compressedPath);
};

const webUIHandler = async (app) => {
  if (appConfig.serveWebAppSeparately) return;

  const webAppPath = join(__dirname, '../../../web/');
  const webBuildPath = join(webAppPath, 'build');
  const indexHtml = join(webAppPath, 'build', 'index.html');
  const indexHtmlBrotli = `${indexHtml}.br`;
  const indexHtmlGzip = `${indexHtml}.gz`;

  app.use(servePrecompressed(webBuildPath));
  app.use(
    express.static(webBuildPath, {
      setHeaders: (res, filePath) => {
        const relativePath = `/${path.relative(webBuildPath, filePath)}`;
        const cacheControl = staticCacheControl(relativePath);

        if (cacheControl) {
          res.set('Cache-Control', cacheControl);
        }
      },
    })
  );

  app.get('*', (req, res) => {
    res.set('Content-Security-Policy', "frame-ancestors 'none';");
    res.set('X-Frame-Options', 'DENY');
    res.set('Cache-Control', HTML_CACHE_CONTROL);

    const picked = pickEncoding(req);

    if (picked) {
      const compressedIndex =
        picked.encoding === 'br' ? indexHtmlBrotli : indexHtmlGzip;

      if (fs.existsSync(compressedIndex)) {
        res.set('Content-Type', 'text/html; charset=UTF-8');
        res.set('Content-Encoding', picked.encoding);
        res.set('Vary', 'Accept-Encoding');

        return res.sendFile(compressedIndex);
      }
    }

    res.sendFile(indexHtml);
  });
};

export default webUIHandler;
