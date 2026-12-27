import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist', import.meta.url));
const share = join(dist, 'share');
const expectedPages = 137;
const pages = files(share, 'index.html');
const images = files(share, 'og.png');

assert(pages.length === expectedPages, `共有ページ数: ${pages.length} / ${expectedPages}`);
assert(images.length === expectedPages, `OGP画像数: ${images.length} / ${expectedPages}`);
assert(existsSync(join(dist, 'og-image.png')), '共通OGP画像がありません');

const sample = readFileSync(join(share, 's2', '4', 'index.html'), 'utf8');
assert(sample.includes('content="https://hideokamoto.github.io/learn-rdf/share/s2/4/og.png"'), '共有OGP画像URLがありません');
assert(sample.includes('予想的中 4/6 | ステージ2'), '共有タイトルがありません');
console.log(`share assets ok: ${pages.length} pages / ${images.length} images`);

function files(directory, name) {
  return existsSync(directory) ? walk(directory).filter((file) => file.endsWith(`/${name}`)) : [];
}

function walk(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}
