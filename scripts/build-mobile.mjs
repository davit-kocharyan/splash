import { build } from 'vite';
import { cp, copyFile, mkdir, readdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'mobile-dist');
await build({ root, build: { outDir: output, copyPublicDir: false } });

// PNG and WAV masters are kept alongside the optimized artwork and audio.
for (const file of await readdir(join(root, 'public'))) {
  if (['.png', '.wav'].includes(extname(file))) continue;
  await cp(join(root, 'public', file), join(output, file), { recursive: true });
}
await mkdir(join(output, 'licenses'), { recursive: true });
for (const file of (await readdir(root)).filter(name => name.endsWith('-OFL.txt'))) {
  await copyFile(join(root, file), join(output, 'licenses', file));
}
