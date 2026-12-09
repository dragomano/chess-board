import { copyFile, cp, mkdir, rm } from 'node:fs/promises';

const dist = new URL('../dist/', import.meta.url);
const site = new URL('../site/', import.meta.url);

await rm(site, { recursive: true, force: true });
await mkdir(site, { recursive: true });
await cp(dist, new URL('dist/', site), { recursive: true });
await copyFile(new URL('index.html', import.meta.url), new URL('index.html', site));
await copyFile(new URL('favicon.ico', import.meta.url), new URL('favicon.ico', site));
