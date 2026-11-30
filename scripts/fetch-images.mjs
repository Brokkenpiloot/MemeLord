// Resolves each meme's Know Your Meme page image (og:image) once, ahead of time,
// so the browser never needs a third-party lookup API. Output: lib/images.json
// Usage: npm run fetch-images
import { readFileSync, writeFileSync } from 'node:fs';
import ts from 'typescript';

// Re-use the deck's own slug logic by transpiling lib/deck.ts on the fly.
const source = readFileSync(new URL('../lib/deck.ts', import.meta.url), 'utf8');
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 } }).outputText;
const { DECK } = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

const og = (html) => {
  const m =
    html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);
  return m?.[1].replace(/&amp;/g, '&');
};

async function resolve(card) {
  try {
    const res = await fetch(card.kymUrl, { headers: { 'User-Agent': UA, Accept: 'text/html' }, redirect: 'follow' });
    if (!res.ok) return { error: res.status };
    const url = og(await res.text());
    return url && /^https:\/\//.test(url) ? { url } : { error: 'no og:image' };
  } catch (e) {
    return { error: String(e.message || e) };
  }
}

const out = {};
let failed = 0;
const queue = [...DECK];
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (queue.length) {
      const card = queue.shift();
      const r = await resolve(card);
      if (r.url) out[card.id] = r.url;
      else {
        failed++;
        console.warn(`✗ ${card.name} (${card.kymUrl}): ${r.error}`);
      }
      await new Promise((r) => setTimeout(r, 400));
    }
  }),
);

writeFileSync(new URL('../lib/images.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
console.log(`Resolved ${Object.keys(out).length}/${DECK.length} images (${failed} failed)`);
