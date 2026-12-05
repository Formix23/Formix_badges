#!/usr/bin/env node
// Spouštěč celé testovací sady.
//  1) ověří, že badges-beta.json a 90-generated.json odpovídají generátorům (deterministický build),
//  2) spustí Nuvio harness nad skutečným java.util.regex (JDK) pro aktuální i baseline konfiguraci
//     (výchozí: jen správnost; `--perf`: jen výkonová sada – dlouhý běh, odděleně),
//  3) uloží report do tests/results/.
// Java: proměnná JAVA_HOME / PATH. JDK 8–14 → jjs. JDK 15+ → standalone Nashorn (NASHORN_CP = classpath jarů).
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join, delimiter } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const run = (cmd, a) => {
  const r = spawnSync(cmd, a, { cwd: ROOT, stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

run(process.execPath, ['tools/build.mjs', '--check']);
// generátor testů musí dát stejný soubor
const before = execFileSync('git', ['hash-object', 'tests/cases/90-generated.json'], { cwd: ROOT }).toString().trim();
run(process.execPath, ['tools/gen-cases.mjs']);
const after = execFileSync('git', ['hash-object', 'tests/cases/90-generated.json'], { cwd: ROOT }).toString().trim();
if (before !== after) { console.error('tests/cases/90-generated.json neodpovídá generátoru'); process.exit(1); }

const javaHome = process.env.JAVA_HOME;
const bin = (n) => {
  const exe = process.platform === 'win32' ? `${n}.exe` : n;
  if (javaHome && existsSync(join(javaHome, 'bin', exe))) return join(javaHome, 'bin', exe);
  return n;
};
// Výchozí běh = rychlé testy správnosti (bez výkonu). `--perf` = samostatný výkonový běh (bez případů správnosti).
const perf = args.includes('--perf');
const hArgs = args.filter((a) => a !== '--perf');
hArgs.push(perf ? '--perf-only' : '--no-perf');
const harness = ['tests/harness/nuvio-harness.js', '--', '--config', 'badges-beta.json', '--baseline', 'baseline/badges-5390b67.json', ...hArgs];
const label = args.includes('--nuvio') ? args[args.indexOf('--nuvio') + 1] : 'dev';

let cmd, cmdArgs;
if (process.env.NASHORN_CP) {
  cmd = bin('java');
  cmdArgs = ['-Dfile.encoding=UTF-8', '-cp', process.env.NASHORN_CP.split(process.platform === 'win32' ? ';' : /[;:]/).join(delimiter), 'org.openjdk.nashorn.tools.Shell', ...harness];
} else {
  cmd = bin('jjs');
  cmdArgs = ['-J-Dfile.encoding=UTF-8', ...harness];
}
const javaVersion = spawnSync(bin('java'), ['-version'], { encoding: 'utf8' }).stderr.split('\n')[0].replace(/[^\w.\-" ]/g, '');
const major = (javaVersion.match(/version "(?:1\.)?(\d+)/) || [])[1] || 'x';
cmdArgs.push('--out', `tests/results/latest-jdk${major}-nuvio-${label}${perf ? '-perf' : ''}.json`);
console.log(`> ${cmd} ${cmdArgs.join(' ')}`);
run(cmd, cmdArgs);
