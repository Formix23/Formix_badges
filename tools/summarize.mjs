#!/usr/bin/env node
// tests/results/*.json → tests/results/SUMMARY.md (čitelný přehled skutečných výsledků posledního běhu).
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(ROOT, 'tests/results');
const files = readdirSync(dir).filter((f) => /^latest-.*\.json$/.test(f)).sort();
const cases = Object.fromEntries(readdirSync(join(ROOT, 'tests/cases')).filter((f) => f.endsWith('.json'))
  .flatMap((f) => (JSON.parse(readFileSync(join(ROOT, 'tests/cases', f), 'utf8')).cases).map((c) => [c.id, { ...c, file: f }])));

let md = `# Výsledky testů (generováno tools/summarize.mjs)\n\nZdroj: ${files.map((f) => '`tests/results/' + f + '`').join(', ')}\n\n`;
for (const f of files) {
  const r = JSON.parse(readFileSync(join(dir, f), 'utf8'));
  const c = r.configs[0];
  md += `## ${f}\n\n- Java: **${r.java}**, emulovaná pipeline Nuvio: **${r.nuvio}**\n`;
  md += `- Filtry: ${c.compiled}/${c.filterCount} zkompilováno skutečným \`java.util.regex.Pattern\`\n`;
  if (c.total === 0) md += '- Samostatný výkonový běh (`--perf`): případy správnosti se v něm nevyhodnocují.\n';
  else md += `- Případy: **${c.passed} PASS / ${c.total}**, FAIL ${c.failed}, zdokumentované limity s neshodou: ${c.knownLimitationMismatches}\n`;
  const variants = c.results.reduce((s, x) => s + x.variants.length, 0);
  md += `- Vyhodnocených variant (pole/spojený kandidát/surový text/přehrávač): ${variants}\n`;
  if (r.baseline) md += `- Baseline v1 (5390b67) na stejné sadě: ${r.baseline.passed}/${r.baseline.total} (informativní)\n`;
  if (r.videoParity) md += `- Video parita v2↔v1: ${r.videoParity.checked} variant, rozdílů ${r.videoParity.diffs.length}, z toho neočekávaných ${r.videoParity.diffs.filter((d) => !d.allowed).length}\n`;
  md += `- Výsledek běhu: **${r.exitCode === 0 ? 'PASS' : 'FAIL'}**\n\n`;
  const byCat = {};
  for (const x of c.results) {
    const k = x.file.replace('.json', '');
    byCat[k] ??= { pass: 0, total: 0 };
    byCat[k].total++; if (x.pass) byCat[k].pass++;
  }
  md += '| Sada | PASS | Celkem |\n|---|---|---|\n' + Object.entries(byCat).map(([k, v]) => `| ${k} | ${v.pass} | ${v.total} |`).join('\n') + '\n\n';
  const lim = c.results.filter((x) => x.status === 'known-limitation');
  if (lim.length) {
    md += '**Zdokumentované limity** (očekávání = ideál, ne skutečnost):\n\n| ID | Vstup | Ideál | Skutečnost | Shoda |\n|---|---|---|---|---|\n';
    for (const x of lim) {
      const cs = cases[x.id] || {};
      const input = (cs.text ?? JSON.stringify(cs.stream ?? cs.player)).replace(/\n/g, '⏎').replace(/\|/g, '\\|');
      md += `| ${x.id} | \`${input.slice(0, 90)}\` | ${x.expect.join(', ') || '∅'} | ${x.variants[0].got.join(', ') || '∅'} | ${x.pass ? 'ano' : 'ne'} |\n`;
    }
    md += '\n';
  }
  if (c.perf) {
    md += '| Výkon (1 stream, 23 filtrů) | v2 průměr ms | v2 nejhorší ms | v1 průměr ms | poměr v2/v1 | nejpomalejší filtry v2 |\n|---|---|---|---|---|---|\n';
    c.perf.forEach((p, i) => {
      const b = r.baseline?.perf?.[i];
      md += `| ${p.label} | ${p.avgMs.toFixed(3)} | ${p.worstMs.toFixed(3)} | ${b ? b.avgMs.toFixed(3) : '–'} | ${b ? (p.avgMs / b.avgMs).toFixed(2) : '–'} | ${p.slowestFilters.map((t) => `${t.id} ${t.avgMs}`).join(', ')} |\n`;
    });
    md += '\n';
  }
  if (c.scaling) {
    md += '| Škálování (n → 2n → 4n) | medián ms | poměry |\n|---|---|---|\n';
    for (const sc of c.scaling) md += `| ${sc.label} | ${sc.points.map((x) => x.medianMs.toFixed(2)).join(' → ')} | ${sc.ratios.map((x) => x.toFixed(2)).join(', ')} |\n`;
    md += '\n';
  }
  if (r.baseline && c.total > 0) {
    const req = c.results.filter((x) => x.file === '01-required.json');
    const bl = Object.fromEntries(r.baseline.results.map((x) => [x.id, x]));
    md += '**Povinné příklady (§5) – v2 vs. baseline v1** (varianta description):\n\n| ID | Vstup | Očekáváno | v2 | v1 |\n|---|---|---|---|---|\n';
    for (const x of req) {
      const input = cases[x.id].text.replace(/\n/g, '⏎').replace(/\|/g, '\\|');
      md += `| ${x.id} | \`${input}\` | ${x.expect.join(', ') || '∅'} | ${x.variants[0].got.join(', ') || '∅'} ${x.pass ? '✅' : '❌'} | ${bl[x.id].got.join(', ') || '∅'} ${bl[x.id].pass ? '✅' : '❌'} |\n`;
    }
    md += '\n';
  }
}
try {
  const icu = JSON.parse(readFileSync(join(dir, 'icu-check.json'), 'utf8'));
  md += `## ICU (tests/results/icu-check.json)\n\n- ICU ${icu.icuVersion} (Windows icu.dll): chyby kompilace ${icu.compileErrors.length}, chyby běhu ${icu.runErrors.length}\n` +
    `- Variant ${icu.rows}, přísných ${icu.strict}: neshoda JVM↔ICU **${icu.strictDiff.length}**, informativních neshod ${icu.infoDiff.length}\n\n`;
} catch { /* ICU kontrola neběžela */ }
writeFileSync(join(dir, 'SUMMARY.md'), md);
console.log('Zapsáno tests/results/SUMMARY.md');
