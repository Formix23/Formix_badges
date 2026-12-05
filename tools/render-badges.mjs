#!/usr/bin/env node
// Reprodukovatelný export: design/badge-system.mjs → design/svg/*.svg → Badges/v2/*.png + náhledy.
// Renderer: @resvg/resvg-js (přesná verze v package.json), písmo jen z design/fonts (systémová písma vypnuta).
import { Resvg } from '@resvg/resvg-js';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BADGES, FONT_FAMILY, H, MAX_ASPECT, badgeSvg } from '../design/badge-system.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FONT_FILES = ['BarlowSemiCondensed-SemiBold.ttf', 'BarlowSemiCondensed-Bold.ttf', 'BarlowSemiCondensed-ExtraBold.ttf']
  .map((f) => join(ROOT, 'design/fonts', f));
const FONT = { fontFiles: FONT_FILES, loadSystemFonts: false, defaultFontFamily: FONT_FAMILY };

for (const d of ['design/svg', 'design/preview', 'Badges/v2']) mkdirSync(join(ROOT, d), { recursive: true });

function measureText(text, fontSize, letterSpacing) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="200"><text x="0" y="120" font-family="${FONT_FAMILY}" font-weight="800" font-size="${fontSize}" letter-spacing="${letterSpacing}" fill="#000">${text}</text></svg>`;
  const bbox = new Resvg(svg, { font: FONT }).getBBox();
  if (!bbox) throw new Error(`Text "${text}" se nevykreslil – chybí písmo?`);
  return bbox.x + bbox.width;
}

function pngInfo(buf) {
  // IHDR: šířka, výška, bitová hloubka, typ barev
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20), bitDepth: buf[24], colorType: buf[25] };
}

const manifest = [];
const rendered = {};
for (const spec of BADGES) {
  const fontSize = 76 * (spec.textScale ?? 1);
  const textW = measureText(spec.text, fontSize, spec.letterSpacing ?? 0.5);
  const svg = badgeSvg(spec, textW);
  writeFileSync(join(ROOT, 'design/svg', `${spec.key}.svg`), svg);
  const r = new Resvg(svg, { font: FONT, fitTo: { mode: 'original' } }).render();
  const png = r.asPng();
  const info = pngInfo(png);
  // průhlednost: rohy musí být zcela průhledné
  const px = r.pixels; // RGBA
  const alphaAt = (x, y) => px[(y * r.width + x) * 4 + 3];
  const corners = [alphaAt(0, 0), alphaAt(r.width - 1, 0), alphaAt(0, r.height - 1), alphaAt(r.width - 1, r.height - 1)];
  if (corners.some((a) => a !== 0)) throw new Error(`${spec.key}: rohy nejsou průhledné`);
  if (info.height !== H || info.colorType !== 6) throw new Error(`${spec.key}: neočekávaný formát PNG ${JSON.stringify(info)}`);
  if (info.width / info.height > MAX_ASPECT) throw new Error(`${spec.key}: příliš široký`);
  writeFileSync(join(ROOT, 'Badges/v2', `${spec.key}.png`), png);
  rendered[spec.key] = { png, width: info.width, height: info.height };
  manifest.push({
    file: `Badges/v2/${spec.key}.png`, text: spec.text, width: info.width, height: info.height,
    aspect: +(info.width / info.height).toFixed(3), bytes: png.length,
    sha256: createHash('sha256').update(png).digest('hex'),
  });
}

// ------------------------------------------------------------------ náhledy
const b64 = (buf) => buf.toString('base64');
function sheet({ title, bg, fg, scaleHeights, cols }) {
  const pad = 28, gapX = 22, gapY = 18, titleH = 46;
  let y = pad + titleH;
  let body = '';
  let maxW = 0;
  for (const h of scaleHeights) {
    const label = h.label;
    body += `<text x="${pad}" y="${y + 18}" font-family="${FONT_FAMILY}" font-weight="600" font-size="18" fill="${fg}" opacity="0.75">${label}</text>`;
    y += 30;
    let x = pad, rowH = 0, col = 0;
    for (const spec of BADGES) {
      const r = rendered[spec.key];
      const w = (r.width * h.px) / r.height;
      if (col === cols) { x = pad; y += rowH + gapY; rowH = 0; col = 0; }
      body += `<image x="${x.toFixed(2)}" y="${y}" width="${w.toFixed(2)}" height="${h.px}" href="data:image/png;base64,${b64(r.png)}"/>`;
      x += w + gapX; rowH = Math.max(rowH, h.px); col++;
      maxW = Math.max(maxW, x);
    }
    y += rowH + gapY * 2;
  }
  const W = Math.ceil(maxW + pad), Ht = Math.ceil(y + pad);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}">
    <rect width="100%" height="100%" fill="${bg}"/>
    <text x="${pad}" y="${pad + 26}" font-family="${FONT_FAMILY}" font-weight="800" font-size="28" fill="${fg}">${title}</text>
    ${body}</svg>`;
  return new Resvg(svg, { font: FONT, fitTo: { mode: 'original' } }).render().asPng();
}

writeFileSync(join(ROOT, 'design/preview/contact-sheet-dark.png'), sheet({
  title: 'FORMIX Badges 2.0 – Cinema Premium · 23 štítků · 1:1 export (výška 120 px)', bg: '#0C0816', fg: '#F1EBF0',
  scaleHeights: [{ px: 120, label: 'Export 120 px (zdroj pro Nuvio)' }], cols: 4,
}));
writeFileSync(join(ROOT, 'design/preview/contact-sheet-light.png'), sheet({
  title: 'FORMIX Badges 2.0 – světlé pozadí · 1:2', bg: '#F3F2F6', fg: '#1B102A',
  scaleHeights: [{ px: 60, label: 'Poloviční velikost (60 px)' }], cols: 6,
}));
for (const [name, bg, fg] of [['dark', '#0C0816', '#F1EBF0'], ['light', '#F3F2F6', '#1B102A']]) {
  writeFileSync(join(ROOT, `design/preview/small-scale-${name}.png`), sheet({
    title: `Skutečná malá velikost v Nuvio (${name === 'dark' ? 'tmavé' : 'světlé'} pozadí)`, bg, fg,
    scaleHeights: [
      { px: 16, label: '16 px = 16 dp při mdpi (nejhorší případ)' },
      { px: 20, label: '20 px = výška čipu 20 dp při mdpi' },
      { px: 32, label: '32 px = 16 dp při xhdpi (typická Android TV)' },
      { px: 40, label: '40 px = 20 dp při xhdpi' },
    ], cols: 23,
  }));
}

const total = manifest.reduce((s, m) => s + m.bytes, 0);
writeFileSync(join(ROOT, 'design/preview/manifest.json'), JSON.stringify({
  renderer: '@resvg/resvg-js ' + JSON.parse(readFileSync(join(ROOT, 'node_modules/@resvg/resvg-js/package.json'), 'utf8')).version,
  font: 'Barlow Semi Condensed (SIL OFL 1.1) – design/fonts', height: H, count: manifest.length, totalBytes: total, badges: manifest,
}, null, 2) + '\n');
console.log(`Vykresleno ${manifest.length} štítků, celkem ${(total / 1024).toFixed(1)} KiB (${(total / 1048576).toFixed(3)} MiB)`);
for (const m of manifest) console.log(`  ${m.file.padEnd(32)} ${String(m.width).padStart(4)}×${m.height}  ${(m.bytes / 1024).toFixed(1).padStart(6)} KiB  poměr ${m.aspect}`);
