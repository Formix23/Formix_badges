#!/usr/bin/env node
// Ověření vzorů na skutečném ICU regex enginu (Android používá pro java.util.regex ICU).
// 1) harness vypíše kandidáty každé varianty a výsledek JVM:  node tools/run-tests.mjs --dump-icu tests/results/icu-dump.json
// 2) tento nástroj stejné vzory a kandidáty pustí přes ICU (Windows icu.dll, tools/icu/IcuCheck.ps1) a porovná.
// Použití: node tools/icu-check.mjs [--dump tests/results/icu-dump.json] [--config badges-beta.json]
// Výsledek: tests/results/icu-check.json + souhrn na stdout; exit 1 při chybě kompilace/běhu ICU nebo neshodě v přísných variantách.
import { readFileSync, writeFileSync, mkdtempSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (n, d) => (args.includes(n) ? args[args.indexOf(n) + 1] : d);
const dumpPath = resolve(ROOT, opt('--dump', 'tests/results/icu-dump.json'));
const config = JSON.parse(readFileSync(resolve(ROOT, opt('--config', 'badges-beta.json')), 'utf8'));

if (process.platform !== 'win32') {
  console.error('ICU kontrola vyžaduje Windows 10 1903+ (systémová icu.dll). Na jiném OS se nespouští – viz docs/TESTING.md.');
  process.exit(2);
}
if (!existsSync(dumpPath)) {
  console.error(`Chybí ${dumpPath}. Nejdřív: node tools/run-tests.mjs --dump-icu tests/results/icu-dump.json`);
  process.exit(2);
}
const rows = JSON.parse(readFileSync(dumpPath, 'utf8'));
const esc = (s) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/\r/g, '\\r');
const names = config.filters.map((f) => f.name);

let input = `${config.filters.length}\n` + config.filters.map((f) => esc(f.pattern)).join('\n') + '\n';
for (const r of rows) input += `R ${r.candidates.length}\n` + r.candidates.map(esc).join('\n') + (r.candidates.length ? '\n' : '');
const dir = mkdtempSync(join(tmpdir(), 'formix-icu-'));
const inFile = join(dir, 'in.txt');
const outFile = join(dir, 'out.txt');
writeFileSync(inFile, input);
const ps = spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', join(ROOT, 'tools/icu/IcuCheck.ps1'), '-In', inFile, '-Out', outFile], { encoding: 'utf8', maxBuffer: 1 << 26 });
if (ps.status !== 0) {
  console.error('IcuCheck.ps1 selhal:\n' + ps.stdout + ps.stderr);
  process.exit(1);
}

const out = readFileSync(outFile, 'utf8').split('\n').filter(Boolean);
let icuVersion = '?';
const compileErrors = [], runErrors = [], got = [];
for (const l of out) {
  const p = l.split(' ');
  if (p[0] === 'V') icuVersion = p[1];
  else if (p[0] === 'C' && p[2] === 'ERR') compileErrors.push({ filter: config.filters[+p[1]].id, error: p[3] });
  else if (p[0] === 'E') runErrors.push({ row: +p[1], filter: config.filters[+p[2]].id, error: p[3] });
  else if (p[0] === 'R') got[+p[1]] = (p[2] ? p[2].split(',').map((i) => names[+i]) : []).sort();
}

// Přísné = varianty s ICU normalizací (*-icu) a varianty, jejichž kandidáti neobsahují znaky, ve kterých se liší
// JVM a ICU \s (NBSP, U+2000–U+200A, U+2028/9, U+202F, U+205F, U+3000, U+1680, U+0085). Ostatní jsou informativní:
// Android takový text nikdy nevidí, protože jej předem normalizuje ICU \s.
const WS_DIFF = new RegExp('[\\u000B\\u0085\\u00A0\\u1680\\u2000-\\u200A\\u2028\\u2029\\u202F\\u205F\\u3000]');
let strict = 0, strictDiff = [], infoDiff = [];
rows.forEach((r, i) => {
  const isStrict = /-icu$/.test(r.variant) || !r.candidates.some((c) => WS_DIFF.test(c));
  const a = (got[i] || []).join('|'), b = r.jvm.slice().sort().join('|');
  if (isStrict) strict++;
  if (a !== b) (isStrict ? strictDiff : infoDiff).push({ id: r.id, variant: r.variant, icu: got[i] || [], jvm: r.jvm });
});

const report = { icuVersion, rows: rows.length, strict, compileErrors, runErrors, strictDiff, infoDiff };
writeFileSync(join(ROOT, 'tests/results/icu-check.json'), JSON.stringify(report, null, 1));
console.log(`ICU ${icuVersion} (Windows icu.dll): ${config.filters.length} vzorů, chyby kompilace ${compileErrors.length}, chyby běhu ${runErrors.length}`);
console.log(`  variant ${rows.length}, přísných ${strict}: neshoda JVM↔ICU ${strictDiff.length}; informativních neshod ${infoDiff.length}`);
for (const e of compileErrors) console.log(`  COMPILE ${e.filter}: ${e.error}`);
for (const e of runErrors.slice(0, 20)) console.log(`  RUN ${rows[e.row].id} [${rows[e.row].variant}] ${e.filter}: ${e.error}`);
for (const d of strictDiff.slice(0, 30)) console.log(`  DIFF ${d.id} [${d.variant}] ICU {${d.icu.join(', ')}} JVM {${d.jvm.join(', ')}}`);
for (const d of infoDiff.slice(0, 10)) console.log(`  info ${d.id} [${d.variant}] ICU {${d.icu.join(', ')}} JVM {${d.jvm.join(', ')}}`);
const fail = compileErrors.length || runErrors.length || strictDiff.length;
console.log(fail ? 'ICU: FAIL' : 'ICU: PASS');
process.exit(fail ? 1 : 0);
