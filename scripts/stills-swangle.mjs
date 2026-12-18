// node scripts/stills-swangle.mjs <comp> <outPrefix> <f1,f2,...> [scale]  — bundle uma vez, GPU por software (swangle)
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';
const [comp, prefix, frames, scale = '0.4'] = process.argv.slice(2);
const chromiumOptions = { gl: 'swangle' };
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public') });
const composition = await selectComposition({ serveUrl, id: comp, chromiumOptions, timeoutInMilliseconds: 400000 });
const onBrowserLog = (l) => { if (l.type === 'error') console.log('[err]', l.text.slice(0, 300)); };
for (const f of frames.split(',').map(Number)) {
  const t0 = Date.now();
  await renderStill({ composition, serveUrl, frame: f, output: prefix + String(f).padStart(4, '0') + '.jpg', imageFormat: 'jpeg', jpegQuality: 85, scale: Number(scale), chromiumOptions, timeoutInMilliseconds: 400000, onBrowserLog });
  console.log('still', f, ((Date.now() - t0) / 1000).toFixed(1) + 's');
}
