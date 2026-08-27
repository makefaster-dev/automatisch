// Generates .br and .gz siblings for compressible files in the build output,
// so the server can serve precompressed responses without paying CPU per request.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const brotli = promisify(zlib.brotliCompress);
const gzip = promisify(zlib.gzip);

const buildDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../build'
);

const COMPRESSIBLE = new Set([
  '.js',
  '.mjs',
  '.css',
  '.html',
  '.svg',
  '.json',
  '.txt',
  '.xml',
  '.webmanifest',
  '.ttf',
  '.otf',
]);

async function* walk(dir) {
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      yield* walk(fullPath);
    } else {
      yield fullPath;
    }
  }
}

let count = 0;
for await (const file of walk(buildDir)) {
  const ext = path.extname(file);
  if (!COMPRESSIBLE.has(ext)) continue;

  const source = await fs.readFile(file);
  // Tiny files gain nothing and cost a stat on every request.
  if (source.length < 1024) continue;

  const [br, gz] = await Promise.all([
    brotli(source, {
      params: {
        [zlib.constants.BROTLI_PARAM_QUALITY]: 11,
        [zlib.constants.BROTLI_PARAM_SIZE_HINT]: source.length,
      },
    }),
    gzip(source, { level: 9 }),
  ]);

  await Promise.all([
    fs.writeFile(`${file}.br`, br),
    fs.writeFile(`${file}.gz`, gz),
  ]);
  count += 1;
}

console.log(`precompressed ${count} files in ${buildDir}`);
