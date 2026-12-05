#!/usr/bin/env node
// Převod příloh auditu docs/CODEX_AUDIT_BETA2.md (D01–D71, X01–X10) na tests/cases/08-codex-beta2.json.
// Vstupy a očekávání se přebírají doslova z auditu; ruční vrstva jen přidává status/limitation (DEFERRED níže).
import { readFileSync, writeFileSync } from 'node:fs';

const md = readFileSync('docs/CODEX_AUDIT_BETA2.md', 'utf8');
const BS = String.fromCharCode(92);
const unesc = (s) => s.split(BS + '|').join('|').replace(/↵/g, '\n')
  .replace(new RegExp(BS + BS + 'u([0-9a-fA-F]{4})', 'g'), (_, h) => String.fromCharCode(parseInt(h, 16)));
const set = (s) => (s.trim() === '∅' ? [] : s.split(',').map((x) => x.trim().replace(/\*/g, '')).filter(Boolean));
const cells = (line) => line.slice(1, -1).split(/(?<!\\)\|/).map((c) => c.trim());

// Případy, které beta.3 vědomě neřeší (zadání: neřešit exotické a nepravděpodobné vstupy). Zdůvodnění je povinné.
const DEFERRED = {
  D20: 'Odloženo (beta.3): „CZ dabing 2.0“ uvnitř titulkového seznamu – vzácné; výsledek ∅ je bezpečný (nic nevymýšlí).',
  D21: 'Odloženo (beta.3): poznámka bez závorek „EN audio commentary transcript“ v seznamu titulků; konzervativně bez CZ TIT.',
  D35: 'Odloženo (beta.3): „No subtitles: EN, CZ subtitles“ je protichůdný zápis; pravidlo bere poslední výslovné „CZ subtitles“.',
  D39: 'Odloženo (beta.3): obecný klíč „language“ v jiném JSON objektu; CZ TIT už je opraven (T4 jen uvnitř pole subtitles).',
  D52: 'Rozdíl emulace JVM: U+0085 Java \\s nenormalizuje; Android (ICU) ano a varianta description-icu dává správně CZ TIT.',
  D54: 'Rozdíl emulace JVM: U+2003 Java \\s nenormalizuje; Android (ICU) ano a varianta description-icu dává správně CZ TIT.',
  D56: 'Limit spojeného kandidáta (jako C23): addonName „[CZ]“ + filename s WEB-DL dají ve spojeném kandidátovi kontext vydání.',
  D58: 'Stejný limit jako C23: spojený kandidát je bajtově shodný s platným jedním polem (D59).',
  X03: 'Limit Nuvio (videoChange V2-cam-ts): shoda v kterémkoli kandidátovi (OR). Filename „CAM“ a description „WEB-DL“ jsou různé kandidáty; jedno pravidlo nemůže odebrat shodu podle jiného kandidáta.',
};

const out = [];
for (const line of md.split('\n')) {
  if (!/^\| [DX]\d\d \|/.test(line)) continue;
  const c = cells(line);
  const id = c[0];
  let input = c[1], scope = 'lang';
  if (id.startsWith('X')) { scope = input.startsWith('video') ? 'video' : 'lang'; input = input.replace(/^(lang|video),\s*/, ''); }
  const isStream = input.startsWith('stream ');
  const raw = unesc(input.replace(/^stream\s+/, '').replace(/^`|`$/g, ''));
  const tc = { id, category: 'codex-beta2', scope };
  if (isStream) tc.stream = JSON.parse(raw); else tc.text = raw;
  tc.expect = set(c[2]);
  tc.auditRecorded = id.startsWith('D') ? { beta2: set(c[3]), beta1: set(c[4]) } : { beta2: set(c[3]) };
  if (DEFERRED[id]) { tc.status = 'known-limitation'; tc.limitation = DEFERRED[id]; }
  if (id === 'X03') tc.videoChange = 'V2-cam-ts';
  out.push(tc);
}
writeFileSync('tests/cases/08-codex-beta2.json', JSON.stringify({
  description: 'Případy D01–D71 a X01–X10 z docs/CODEX_AUDIT_BETA2.md (vstupy a očekávání doslova z auditu). Generuje tools/codex-beta2-cases.mjs.',
  cases: out,
}, null, 1) + '\n');
console.log(`tests/cases/08-codex-beta2.json: ${out.length} případů, odloženo/limit ${Object.keys(DEFERRED).length}`);
