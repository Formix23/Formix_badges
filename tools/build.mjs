#!/usr/bin/env node
// Deterministický generátor badges-beta.json z src/*.mjs.
// Použití: node tools/build.mjs [--asset-ref <commit|branch>] [--out badges-beta.json] [--check]
//   --check  pouze ověří, že soubor na disku odpovídá tomu, co by se vygenerovalo.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FILTERS, GROUPS, VIDEO_CHANGES } from '../src/filters.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : def;
};

const release = JSON.parse(readFileSync(join(ROOT, 'release.json'), 'utf8'));
const assetRef = opt('--asset-ref', release.assetRef);
const outFile = join(ROOT, opt('--out', 'badges-beta.json'));
const baseline = JSON.parse(readFileSync(join(ROOT, 'baseline/badges-5390b67.json'), 'utf8'));
const baselineById = Object.fromEntries(baseline.filters.map((f) => [f.id, f]));

const TRANSPARENT = '#00000000';
const errors = [];

// Konstrukce, které se v NOVÝCH jazykových vzorech nesmí objevit (přenositelnost JDK ↔ Android/ICU).
const FORBIDDEN = [
  [/\\b/, '\\b (rozdílná sémantika JDK/ICU u diakritiky)'],
  [/\\w/, '\\w'],
  [/\\p\{/, '\\p{…}'],
  [/\(\?[a-z-]*[uUxdc]/, 'inline příznak jiný než i/s'],
  [/\\R|\\h|\\X/, '\\R/\\h/\\X'],
  [/\(\?<[=!][^)]*[*+][^)]*\)/, 'neomezený lookbehind'],
];

function videoPattern(id) {
  let p = baselineById[id].pattern;
  for (const ch of VIDEO_CHANGES) {
    if (!ch.filters.includes(id)) continue;
    for (const e of ch.edits ?? [{ from: ch.from, to: ch.to }]) {
      const parts = p.split(e.from);
      if (parts.length < 2) errors.push(`Úprava ${ch.id} nenašla výskyt ve filtru ${id}`);
      p = parts.join(e.to);
    }
  }
  return p;
}

const filters = FILTERS.map((f) => {
  const pattern = f.video ? videoPattern(f.id) : f.pattern();
  if (!f.video) {
    // Escapované znaky (\+, \*) nejsou kvantifikátory – kontroluje se vzor bez nich.
    const unescaped = pattern.replace(/\\[^x]/g, '');
    for (const [re, label] of FORBIDDEN) if (re.test(label === "neomezený lookbehind" ? unescaped : pattern)) errors.push(`${f.id}: zakázaná konstrukce ${label}`);
    if (!pattern.includes('|')) errors.push(`${f.id}: vzor bez '|' by v Nuvio získal literalHint`);
  }
  const img = join(ROOT, 'Badges/v2', `${f.image}.png`);
  if (!existsSync(img) && !args.includes('--allow-missing-images')) errors.push(`${f.id}: chybí obrázek Badges/v2/${f.image}.png`);
  return {
    id: f.id,
    groupId: f.groupId,
    name: f.name,
    pattern,
    imageURL: `https://raw.githubusercontent.com/${release.repo}/${assetRef}/Badges/v2/${f.image}.png`,
    tagColor: TRANSPARENT,
    borderColor: TRANSPARENT,
    textColor: TRANSPARENT,
    tagStyle: 'filled and bordered',
    isEnabled: true,
    type: 'filter',
  };
});

// Strukturální kontroly
const ids = new Set();
for (const f of filters) {
  if (ids.has(f.id)) errors.push(`duplicitní id ${f.id}`);
  ids.add(f.id);
  if (!GROUPS.some((g) => g.id === f.groupId)) errors.push(`${f.id}: neznámá skupina ${f.groupId}`);
  if (/en[\s_-]*tit/i.test(f.name) || /en[\s_-]*tit/i.test(f.id)) errors.push('EN TIT je zakázán');
}
if (filters.length !== 23) errors.push(`očekáváno 23 filtrů, je ${filters.length}`);
const names = filters.map((f) => f.name).sort().join('|');
const baselineNames = baseline.filters.map((f) => f.name).sort().join('|');
if (names !== baselineNames) errors.push('názvy filtrů se liší od v1');
const urls = new Set(filters.map((f) => f.imageURL));
if (urls.size !== filters.length) errors.push('imageURL nejsou unikátní (Nuvio deduplikuje podle imageURL)');

const out = {
  filters,
  groups: GROUPS.map((g) => ({ id: g.id, name: g.name, color: TRANSPARENT, borderColor: TRANSPARENT, isExpanded: true })),
};
const text = JSON.stringify(out, null, 2) + '\n';

if (errors.length) {
  console.error('BUILD FAIL:\n - ' + errors.join('\n - '));
  process.exit(1);
}
if (args.includes('--check')) {
  const current = existsSync(outFile) ? readFileSync(outFile, 'utf8') : '';
  if (current !== text) {
    console.error(`CHECK FAIL: ${outFile} neodpovídá generátoru (asset-ref ${assetRef}).`);
    process.exit(1);
  }
  console.log(`CHECK OK: ${outFile} je aktuální (${filters.length} filtrů, asset-ref ${assetRef}).`);
} else {
  writeFileSync(outFile, text);
  console.log(`Zapsáno ${outFile}: ${filters.length} filtrů, ${out.groups.length} skupin, asset-ref ${assetRef}, ${text.length} B`);
}
