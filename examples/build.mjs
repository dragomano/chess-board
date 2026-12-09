import { copyFile, cp, mkdir } from 'node:fs/promises';

const dist = new URL('../dist/', import.meta.url);
const site = new URL('../site/', import.meta.url);

await mkdir(new URL('dist/', site), { recursive: true });
await copyFile(new URL('index.html', import.meta.url), new URL('index.html', site));
await copyFile(new URL('index.js', dist), new URL('dist/index.js', site));
await copyFile(new URL('index.css', dist), new URL('dist/index.css', site));
await cp(new URL('assets/', dist), new URL('dist/assets/', site), { recursive: true });
