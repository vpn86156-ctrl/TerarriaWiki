import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';

const root = process.cwd();
const docs = join(root, 'docs');
const template = await readFile(join(root, 'public', 'sw.js'), 'utf8');

async function collect(directory) {
  const items = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(items.map(async (item) => {
    const path = join(directory, item.name);
    if (item.isDirectory()) return collect(path);
    return [path];
  }));
  return files.flat();
}

const files = (await collect(docs)).filter((file) => {
  const name = relative(docs, file);
  return name !== 'sw.js' && name !== '.nojekyll';
});
const hash = createHash('sha256').update(template);
for (const file of files) {
  hash.update(relative(docs, file));
  hash.update(await readFile(file));
}

const assets = [
  '/TerarriaWiki/',
  ...files.map((file) => `/TerarriaWiki/${relative(docs, file).replaceAll('\\', '/')}`),
];
const serviceWorker = template
  .replace('__CACHE_VERSION__', hash.digest('hex').slice(0, 12))
  .replace('__PRECACHE_ASSETS__', JSON.stringify(assets, null, 2));

await writeFile(join(docs, 'sw.js'), serviceWorker);
console.log(`Service worker: ${assets.length} files precached for offline use`);
