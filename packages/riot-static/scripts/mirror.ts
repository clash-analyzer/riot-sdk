// Usage: node --experimental-strip-types scripts/mirror.ts <outDir> [version]
// Downloads champion squares and data tables for one patch so assets can be served from our own storage.
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { StaticClient } from '../src/client.ts';
import { championSquareUrl, itemIconUrl, mapImageUrl } from '../src/urls.ts';

const [outDir, versionArg] = process.argv.slice(2);
if (!outDir) {
  console.error('usage: mirror.ts <outDir> [version]');
  process.exit(1);
}

const client = new StaticClient();
const version = versionArg ?? (await client.latestVersion());

async function save(url: string, rel: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  const file = join(outDir, version, rel);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, Buffer.from(await res.arrayBuffer()));
}

async function pool<T>(items: T[], n: number, fn: (x: T) => Promise<void>) {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: n }, async () => {
      for (let x = queue.shift(); x !== undefined; x = queue.shift()) await fn(x);
    }),
  );
}

const champions = Object.values(await client.champions(version));
const items = Object.keys(await client.items(version));
await pool(champions, 8, (c) => save(championSquareUrl(version, c.id), `img/champion/${c.id}.png`));
await pool(items, 8, (id) => save(itemIconUrl(version, id), `img/item/${id}.png`));
await save(mapImageUrl(version, 11), 'img/map/map11.png');
console.log(
  `Mirrored ${champions.length} champions and ${items.length} items for ${version} into ${join(outDir, version)}`,
);
