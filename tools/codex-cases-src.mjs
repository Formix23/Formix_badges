// Zdroj: docs/CODEX_AUDIT_BETA1.md (commit 6a72d60), tabulka „Vstupy a výsledky (všechny případy)“.
// Očekávání = přesně podle auditu (zvolená auditorem před spuštěním). beta1/v1 = výsledky zapsané v auditu.
// Generuje tests/cases/06-codex-audit.json (node tools/codex-cases-src.mjs).
import { writeFileSync } from 'node:fs';

const T = (id, text, expect, beta1, v1, extra = {}) => ({ id, text, expect, beta1, v1, ...extra });
const S = (id, stream, expect, beta1, v1) => ({ id, stream, expect, beta1, v1 });
const P = (id, player, expect, beta1, v1, extra = {}) => ({ id, player, expect, beta1, v1, ...extra });

const rows = [
  T('C01', 'Subtitles: EN, CZ 5.1', ['CZ TIT'], ['CZ TIT'], ['CZ 5.1', 'CZ TIT']),
  T('C02', 'Subtitles: Czech | EN 5.1', ['CZ TIT'], ['CZ TIT', 'EN 5.1'], ['CZ TIT', 'EN 5.1']),
  T('C03', 'Subtitles: English, French, German, Spanish, EN 5.1', [], ['EN 5.1'], ['EN 5.1']),
  T('C04', 'Subtitles: EN, [CZ].', ['CZ TIT'], ['CZ'], ['CZ TIT']),
  T('C05', 'No subtitles: EN, CZ', [], [], ['CZ TIT']),
  T('C06', 'Subtitles: CZ (only forced)', [], ['CZ TIT'], ['CZ TIT']),
  T('C07', 'CZTIT forced only', [], ['CZ TIT'], []),
  T('C08', '{"subtitles":[{"lang":"cs","forced":true}]}', [], ['CZ TIT'], ['CZ TIT']),
  T('C09', 'No Czech audio', [], [], ['CZ']),
  T('C10', 'Audio: Czech unavailable / English 2.0', ['EN 2.0'], ['CZ', 'EN 2.0'], ['EN 2.0']),
  T('C11', 'Audio: CZ 5.1 unavailable; EN 2.0', ['EN 2.0'], ['CZ 5.1', 'EN 2.0'], ['CZ 5.1', 'EN 2.0']),
  T('C12', 'Audio: CZ channels: 6.0 GB / EN 2.0', ['CZ', 'EN 2.0'], ['CZ 5.1', 'EN 2.0'], ['CZ 5.1', 'EN 2.0']),
  T('C13', 'Audio: EN channels: 8th; CZ 5.1', ['CZ 5.1', 'EN'], ['CZ 5.1', 'EN 7.1'], ['CZ 5.1']),
  T('C14', 'Audio: Czech — AC-3 — 6 channels', ['CZ 5.1'], ['CZ'], ['CZ 5.1']),
  T('C15', 'Audio: čeština 5.1 / English 2.0', ['CZ 5.1', 'EN 2.0'], ['CZ 5.1', 'EN 2.0'], ['EN 2.0']),
  T('C16', 'Audio: [CZ AAC 2ch], [en-GB E-AC-3 6 channels]', ['CZ 2.0', 'EN 5.1'], ['CZ 2.0', 'EN 5.1'], ['CZ 2.0', 'EN 2.0', 'EN 5.1']),
  T('C17', 'Audio: Main (Japanese) / Commentary (English 2.0)', ['EN 2.0'], ['EN 2.0'], ['EN 2.0']),
  T('C18', 'Subtitles: English; Français; Español; Magyar; Czech', ['CZ TIT'], [], []),
  T('C19', 'Movie.1080p.WEB-DL.AAC.English.mkv', ['EN'], [], []),
  T('C20', 'Subtitles: Movie.[EN].srt', [], ['EN'], []),
  T('C21', 'Audio: EN (5.1), CZ (2.0); Subtitles: Czech (SDH)', ['CZ 2.0', 'CZ TIT', 'EN 5.1'], ['CZ 2.0', 'CZ TIT', 'EN 5.1'], ['CZ 2.0', 'CZ 5.1', 'CZ TIT', 'EN 5.1']),
  S('C22', { title: 'Urban Legend', description: 'Audio: EN 5.1', addonName: '[CZ]' }, ['EN 5.1'], ['CZ', 'EN 5.1'], ['CZ 5.1', 'EN 5.1']),
  { ...S('C23', { name: 'Audio: EN', title: '7.1 Release Notes', description: 'Subtitles: CZ' }, ['CZ TIT', 'EN'], ['CZ TIT', 'EN', 'EN 7.1'], ['CZ TIT', 'EN', 'EN 7.1']),
    status: 'known-limitation',
    limitation: 'Neřešitelné v konfiguraci Nuvio: spojený kandidát je "Audio: EN 7.1 Release Notes Subtitles: CZ" – bajtově shodný s legitimním jediným polem description, u kterého je EN 7.1 správný výsledek. Hranice polí se při spojení mezerou ztrácí a vzor ji nemůže rekonstruovat. Odstranění vyžaduje vyhodnocení bez spojeného kandidáta nebo zachování původu polí v Nuvio (změna upstreamu). Ostatní mezikandidátové kolize, které řešitelné jsou, beta.2 opravuje (C22, C24, S013).' },
  S('C24', { name: '[EN]', title: 'Japanese audio', description: '🇬🇧 subtitles' }, [], ['EN'], ['EN']),
  T('C25', 'Audio: CZ | Video: H264 | Subtitles: EN', ['CZ'], ['CZ'], ['CZ', 'CZ TIT', 'EN']),
  T('C26', 'Video: Audio 2.0 / Czech subtitles', ['CZ TIT'], ['CZ TIT'], ['CZ TIT']),
  T('C27', 'Audio: ✕ EN / CZ 5.1', ['CZ 5.1'], ['CZ 5.1'], ['CZ 5.1']),
  T('C28', 'Audio: CZ + 5.1 GiB / ENG 2.0', ['CZ', 'EN 2.0'], ['CZ', 'EN 2.0'], ['CZ 5.1', 'EN 2.0']),
  T('C29', 'Audio: 7.1 English / 2.0 Czech', ['CZ', 'EN'], [], ['CZ 2.0', 'EN 2.0', 'EN 7.1']),
  T('C30', 'Audio: FR 5.1 / CZ stereo / en-US 7.1.4', ['CZ 2.0', 'EN'], ['CZ 2.0', 'EN'], ['CZ 2.0', 'EN 7.1']),
  T('C31', 'Audio: de-DE 5.1, en-US 2.0 | Subs: en-GB, cs-CZ', ['CZ TIT', 'EN 2.0'], ['CZ TIT', 'EN 2.0'], ['CZ TIT', 'EN 2.0', 'EN 5.1']),
  T('C32', 'Audio: none; Subtitles: Czech (Vynucené)', [], [], ['CZ', 'CZ TIT']),
  P('C33', { info: { audioCodec: 'AC-3', audioChannels: 6 }, languages: ['cs', 'Ceco'], streamFilename: 'Film.EN.7.1.mkv', streamName: 'Subtitles: CZ' },
    ['CZ 5.1', 'CZ TIT'], ['CZ 5.1', 'CZ TIT', 'EN 7.1'], ['CZ TIT', 'EN 7.1'], {
      status: 'known-limitation',
      limitation: 'Produktové rozhodnutí podle zadání beta.2 (bod 9: zachovat funkčnost přehrávače a význam skupin). Nuvio ve 2. fázi přeskočí jen skupiny pokryté textem dekodéru; aktivní stopa CZ 5.1 pokryje skupinu cz-audio, ale ne en-audio, takže EN 7.1 z názvu souboru (jiná dostupná stopa) se zobrazí. Totéž chování auditor u C34 očekává (CZ 2.0 + EN 7.1 z názvu souboru). C33 a C34 nelze splnit současně bez sloučení skupin cz-audio/en-audio, což by v přehrávači skrylo všechny ostatní dostupné zvukové stopy – změna významu skupin, kterou zadání nepovoluje bez důvodu. Ponecháno beze změny.',
    }),
  P('C34', { info: { audioCodec: 'E-AC-3', audioChannels: 2 }, languages: ['cs', 'Čeština'], streamFilename: 'Film.CZ.5.1.EN.7.1.mkv' },
    ['CZ 2.0', 'EN 7.1'], ['CZ 2.0', 'EN 7.1'], ['CZ 5.1', 'EN 5.1', 'EN 7.1']),
  P('C35', { info: { audioCodec: 'AAC', audioChannels: 2 }, languages: ['cs', 'チェコ語'], streamFilename: 'Film.CZ.5.1.mkv' },
    ['CZ 2.0'], ['CZ 5.1'], ['CZ 5.1']),
  T('C36', 'TS', [], [], [], { scope: 'video' }),
  T('C37', 'Show.S01E02.TS', [], [], [], { scope: 'video' }),
  T('C38', 'Movie.MPEG_TS.720p', ['720p HD'], ['720p HD', 'KINO RIP'], ['720p HD'], { scope: 'video' }),
  T('C39', 'Movie.1080p.WEB-DL.CAM.mkv', ['1080p Full HD', 'WEB-DL'], ['1080p Full HD', 'KINO RIP', 'WEB-DL'], ['1080p Full HD', 'WEB-DL'], { scope: 'video' }),
  T('C40', 'Movie.1080p.BRRip.WEBRip.mkv', ['1080p Full HD', 'Blu-ray Disc'], ['1080p Full HD', 'Blu-ray Disc'], ['1080p Full HD', 'WEBRip'], { scope: 'video', videoChange: 'V1-brrip' }),
  T('C41', 'Movie.1080p.HDR10+.HLG.DV.WEB-DL', ['1080p Full HD', 'Dolby Vision', 'HDR', 'WEB-DL'], ['1080p Full HD', 'Dolby Vision', 'HDR', 'WEB-DL'], ['1080p Full HD', 'Dolby Vision', 'HDR', 'WEB-DL'], { scope: 'video' }),
  T('C42', 'Subtitles: EN | DE | CZ; Audio: 🇬🇧 5.1 / 🇨🇿 2.0', ['CZ 2.0', 'CZ TIT', 'EN 5.1'], ['CZ 2.0', 'CZ TIT', 'EN 5.1'], ['CZ 2.0', 'CZ TIT', 'EN 5.1']),
  T('C43', '🎧 🇬🇧 5.1 | 🇨🇿 2.0 💬 🇬🇧', ['CZ 2.0', 'EN 5.1'], ['CZ 2.0', 'EN 5.1'], ['CZ 2.0', 'CZ 5.1', 'EN 2.0', 'EN 5.1']),
  T('C44', 'CZ audio: none', [], [], ['CZ']),
  T('C45', 'Subtitles: forced only Czech', [], [], ['CZ TIT']),
  S('C46', { description: 'Audio: CZ 5.1\nEnglish subtitles', behaviorHints: { filename: 'Movie.1080p.mkv' } }, ['CZ 5.1'], ['CZ 5.1'], ['CZ 5.1', 'CZ TIT', 'EN 5.1']),
  T('C47', 'Audio: EN 2.0 / CZ titulky unavailable', ['EN 2.0'], ['EN 2.0'], ['CZ TIT', 'EN 2.0']),
  T('C48', 'Audio: CZ (mono) / EN (stereo); Subtitles: none', ['CZ', 'EN 2.0'], ['CZ', 'EN 2.0'], ['CZ TIT', 'EN 2.0']),
  T('C49', 'Audio: 中文EN 5.1', [], ['EN 5.1'], []),
  T('C50', 'Audio: DE 5.1; Subs: EN-GB, CS-CZ', ['CZ TIT'], ['CZ TIT'], ['CZ TIT']),
  T('C51', 'Audio: EN stereo / CZ 6 kanálů', ['CZ 5.1', 'EN 2.0'], ['CZ 5.1', 'EN 2.0'], ['EN 2.0']),
  T('C52', 'Subtitles: CZ 5.1 | Audio: EN 7.1', ['CZ TIT', 'EN 7.1'], ['CZ TIT', 'EN 7.1'], ['CZ 5.1', 'CZ TIT', 'EN 5.1', 'EN 7.1']),
];

const cases = rows.map((r) => {
  const { beta1, v1, ...c } = r;
  return { scope: 'lang', category: 'codex-audit', ...c, auditRecorded: { beta1, v1 } };
});
const doc = {
  description: 'Nezávislá sada auditora Codex (docs/CODEX_AUDIT_BETA1.md, 52 případů). Očekávání převzata beze změny z auditu; ' +
    'auditRecorded = výsledky beta.1 a v1 zapsané auditorem (první varianta). Případy, které se ani po opravě nedají v konfiguraci Nuvio splnit, ' +
    'mají status known-limitation a technické zdůvodnění v poli limitation – jejich očekávání zůstává auditorovo.',
  source: 'https://github.com/Formix23/Formix_badges/blob/6a72d6042203cb2159eec2e43aab07de662f02bc/docs/CODEX_AUDIT_BETA1.md',
  cases,
};
writeFileSync(new URL('../tests/cases/06-codex-audit.json', import.meta.url), JSON.stringify(doc, null, 1) + '\n');
console.log(`tests/cases/06-codex-audit.json: ${cases.length} případů`);
