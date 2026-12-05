#!/usr/bin/env node
// Deterministický generátor kombinatorických testů → tests/cases/90-generated.json.
// Očekávání se odvozuje z KONSTRUKCE vstupu (jazyk, kanály, sekce), nikdy z regexu.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const cases = [];
let n = 0;
const add = (category, text, expect, extra = {}) => {
  cases.push({ id: `G${String(++n).padStart(4, '0')}`, category, scope: 'lang', text, expect: [...new Set(expect)].sort(), ...extra });
};

// ------------------------------------------------------------------ tokeny
const CZ_AUDIO = ['CZ', 'cz', 'CZE', 'ces', 'cs', 'Czech', 'czech', 'čeština', 'Čeština', 'cestina', '🇨🇿', 'cs-CZ'];
const CZ_STRONG = ['CZ', 'CZE', 'Czech', '🇨🇿'];
const EN_AUDIO = ['EN', 'en', 'ENG', 'English', 'english', 'angličtina', '🇬🇧', '🇺🇸', 'en-US', 'en-GB'];
const EN_STRONG = ['EN', 'ENG', 'English', '🇬🇧', '🇺🇸'];
const CZ_SUB = ['CZ', 'cz', 'Czech', 'čeština', 'české', 'ceske', '🇨🇿', 'cs', 'CZE'];
const EN_SUB = ['EN', 'ENG', 'English', '🇬🇧', 'en'];
const CH = {
  '2.0': ['2.0', '2,0', '2ch', '2 ch', 'stereo', 'Stereo', 'channels: 2'],
  '5.1': ['5.1', '5,1', '6ch', '6 channels', 'channels: 6'],
  '7.1': ['7.1', '7,1', '8ch', '8 channels'],
};
// Údaje, které NEJSOU zobrazitelné kanály → obecný štítek (konzervativní politika).
const NON_DISPLAY = ['5.1.2', '7.1.4', '1.0', '5.1 GB', '7.1 GiB', '2.0 MB', '5.1 Mbps', '7.1 kbps', '448 kbps', '1080p', 'S01E02', 'v2.0.1', '15.1', '2160p'];
const LABEL = { cz: 'CZ', en: 'EN' };

// ------------------------------------------------------------------ 1) audio sekce × jazyk × kanály
const AUDIO_TEMPLATES = [
  (l, c) => `Audio: ${l} ${c}`,
  (l, c) => `audio: ${l} ${c}`,
  (l, c) => `🎧 ${l} ${c}`,
  (l, c) => `🔊 ${l} ${c}`,
  (l, c) => `🗣️ ${l} ${c}`,
  (l, c) => `Audio: ${l} DD+ ${c}`,
  (l, c) => `Audio: ${l} (DTS-HD MA ${c})`,
  (l, c) => `Zvuk: ${l} ${c}`,
];
for (const [lang, toks] of [['cz', CZ_AUDIO], ['en', EN_AUDIO]]) {
  toks.forEach((tok, ti) => {
    for (const [ch, variants] of Object.entries(CH)) {
      variants.forEach((cv, vi) => {
        const tpl = AUDIO_TEMPLATES[(ti + vi) % AUDIO_TEMPLATES.length];
        add('gen-audio-labeled', tpl(tok, cv), [`${LABEL[lang]} ${ch}`]);
      });
    }
    // bez kanálů / nezobrazitelné kanály → obecný štítek
    add('gen-audio-generic', `Audio: ${tok}`, [LABEL[lang]]);
    NON_DISPLAY.forEach((nd, i) => {
      if (i % 3 !== ti % 3) return;
      add('gen-audio-nondisplay', `Audio: ${tok} ${nd}`, [LABEL[lang]]);
    });
  });
}

// ------------------------------------------------------------------ 2) volné spojení jazyk→kanály a souborové konvence
for (const [lang, toks] of [['cz', CZ_STRONG], ['en', EN_STRONG]]) {
  toks.forEach((tok) => {
    for (const [ch, variants] of Object.entries(CH)) {
      // beta.2 (audit E088): plný název (Czech/English) se ve volném textu s mezerami s kanály nespojuje → nic.
      const fullName = /^(Czech|English)$/.test(tok);
      add('gen-free-adjacent', `Film (2021) ${tok} ${variants[0]} 1080p`, fullName ? [] : [`${LABEL[lang]} ${ch}`], fullName ? { policyChange: 'E088' } : {});
      if (!tok.startsWith('🇨') && !tok.startsWith('🇬') && !tok.startsWith('🇺')) {
        add('gen-filename', `Movie.2021.1080p.WEB-DL.${tok}.DDP${ch}.H.264-GRP.mkv`, [`${LABEL[lang]} ${ch}`], { variants: ['description', 'filename', 'raw'] });
        add('gen-filename', `Movie_2021_${tok}_${ch.replace('.', '_')}_x265.mkv`, [`${LABEL[lang]} ${ch}`], { variants: ['description', 'filename', 'raw'] });
      }
    }
  });
}
// tečkovaná konvence bez kanálů (jen velká písmena)
for (const [tok, exp] of [['CZ', ['CZ']], ['CZE', ['CZ']], ['EN', ['EN']], ['ENG', ['EN']], ['cz', []], ['en', []]]) {
  add('gen-filename-generic', `Movie.2020.${tok}.1080p.BluRay.x264-GRP.mkv`, exp, { variants: ['description', 'filename', 'raw'] });
}
// volný text bez kanálů a bez kontextu → nic
for (const tok of ['CZ', 'EN', 'Czech', 'English', 'ENG']) add('gen-free-insufficient', `Film (2021) ${tok} 1080p WEB-DL`, []);

// ------------------------------------------------------------------ 3) dvojice stop (pořadí, oddělovače, smíšené kanály)
const SEPS = [' / ', ', ', ' + ', ' & ', ' • ', ' | ', '\n'];
const PAIRS = [];
for (const c1 of ['2.0', '5.1', '7.1', null]) for (const c2 of ['2.0', '5.1', '7.1', null]) PAIRS.push([c1, c2]);
let k = 0;
for (const [c1, c2] of PAIRS) {
  for (const order of [['cz', 'en'], ['en', 'cz']]) {
    const sep = SEPS[k++ % SEPS.length];
    const strongTok = { cz: CZ_STRONG[k % CZ_STRONG.length], en: EN_STRONG[k % EN_STRONG.length] };
    const part = (lang, c) => `${strongTok[lang]}${c ? ' ' + c : ''}`;
    const text = `Audio: ${part(order[0], c1)}${sep}${part(order[1], c2)}`;
    const exp = [c1 ? `${LABEL[order[0]]} ${c1}` : LABEL[order[0]], c2 ? `${LABEL[order[1]]} ${c2}` : LABEL[order[1]]];
    // Politika: druhá stopa BEZ kanálů oddělená jen bílým znakem za údajem kanálů („Audio: CZ 5.1⏎EN“)
    // je po normalizaci Nuvio k nerozeznání od úniku do dalšího pole („… 5.1 EN-Addon“) → konzervativně nic.
    if (sep === '\n' && c1 && !c2) exp.pop();
    add('gen-two-tracks', text, exp);
  }
}
// více stop téhož jazyka
add('gen-same-lang', 'Audio: CZ 5.1 / CZ 2.0', ['CZ 5.1', 'CZ 2.0']);
add('gen-same-lang', 'Audio: EN 7.1, EN 5.1, EN 2.0', ['EN 7.1', 'EN 5.1', 'EN 2.0']);
add('gen-same-lang', 'Audio: CZ 5.1, CZ (komentář)', ['CZ 5.1']);
add('gen-same-lang', 'Audio: CZ / CZ 5.1', ['CZ 5.1']);

// ------------------------------------------------------------------ 4) titulky
const SUB_TEMPLATES = [
  (l) => `Subtitles: ${l}`, (l) => `Subs: EN, ${l}`, (l) => `💬 ${l}`, (l) => `Titulky: ${l}`,
  (l) => `${l} titulky`, (l) => `${l} subtitles`, (l) => `SUB ${l}`, (l) => `🗨️ ${l}`, (l) => `Subtitles: English (SDH), ${l}`,
];
CZ_SUB.forEach((tok, ti) => {
  SUB_TEMPLATES.forEach((tpl, si) => {
    if ((ti + si) % 2) return;
    add('gen-sub-cz', tpl(tok), ['CZ TIT']);
  });
});
EN_SUB.forEach((tok) => {
  add('gen-sub-en-only', `Subtitles: ${tok}`, []);
  add('gen-sub-en-only', `${tok} subtitles`, []);
  add('gen-sub-en-only', `💬 ${tok}`, []);
});
// audio + titulky v různých oddělovačích a pořadích
const AUD = [['CZ 5.1', ['CZ 5.1']], ['EN 5.1', ['EN 5.1']], ['EN 7.1, CZ 2.0', ['EN 7.1', 'CZ 2.0']], ['French', []], ['CZ', ['CZ']], ['EN', ['EN']]];
const SUBS = [['CZ', ['CZ TIT']], ['EN', []], ['EN, CZ', ['CZ TIT']], ['🇨🇿', ['CZ TIT']], ['none', []]];
const SEP2 = [' / ', ' | ', '\n', ' ', ' • ', ' — '];
let s2 = 0;
for (const [a, ea] of AUD) for (const [s, es] of SUBS) {
  const sep = SEP2[s2++ % SEP2.length];
  add('gen-audio-subs', `Audio: ${a}${sep}Subtitles: ${s}`, [...ea, ...es]);
  add('gen-subs-audio', `Subtitles: ${s}${sep}Audio: ${a}`, [...ea, ...es]);
}
// emoji formát (AIOStreams/MediaFusion styl)
for (const [af, ae] of [['🇨🇿 5.1', ['CZ 5.1']], ['🇬🇧 7.1', ['EN 7.1']], ['🇨🇿', ['CZ']], ['🇨🇿 5.1 🇬🇧 2.0', ['CZ 5.1', 'EN 2.0']], ['🇫🇷 5.1', []]]) {
  for (const [sf, se] of [['🇨🇿', ['CZ TIT']], ['🇬🇧', []], ['🇬🇧 🇨🇿', ['CZ TIT']]]) {
    add('gen-emoji', `🎧 ${af} 💬 ${sf}`, [...ae, ...se]);
    add('gen-emoji', `🔊 ${af} | 💬 ${sf} | 📦 4.2 GB`, [...ae, ...se]);
  }
}

// ------------------------------------------------------------------ 5) negace a forced
for (const tok of ['CZ', 'Czech', 'české', 'cz']) {
  add('gen-neg', `No ${tok} subtitles`, []);
  add('gen-neg', `without ${tok} subs`, []);
  add('gen-neg', `bez ${tok} titulků`, []);
  add('gen-neg', `${tok} subtitles unavailable`, []);
  add('gen-neg', `${tok} titulky nejsou`, []);
  add('gen-forced', `Subtitles: ${tok} (forced)`, []);
  add('gen-forced', `Subtitles: ${tok} forced, ${tok}`, ['CZ TIT']);
}
add('gen-neg', 'No CZ audio', []);
add('gen-neg', 'bez CZ dabingu', []);
add('gen-neg', 'Audio: EN 5.1 / no CZ subtitles', ['EN 5.1']);

// ------------------------------------------------------------------ 6) slova obsahující CZ/EN, názvy filmů
const WORDS = ['Czechoslovakia', 'Encanto', 'Tenet', 'Benz', 'Kristen', 'Czar', 'Enemy', 'Zen', 'Glitzen', 'Lenz', 'Penguin', 'Encore', 'Czernobyl', 'Gen', 'Golden'];
WORDS.forEach((w, i) => {
  const ch = ['2.0', '5.1', '7.1'][i % 3];
  add('gen-words', `${w} ${ch}`, []);
  add('gen-words', `Movie.${w}.2021.${ch}.mkv`, [], { variants: ['description', 'filename', 'raw'] });
  add('gen-words', `Audio: ${w} ${ch}`, []);
});
// francouzské/španělské „en“ ve volném textu
add('gen-words', 'Disponible en 5.1 et en stéréo', []);
add('gen-words', 'Película en 5.1', []);

// ------------------------------------------------------------------ 7) MULTI/DUAL a velikosti
for (const t of ['MULTI 5.1', 'DUAL AUDIO 5.1', 'Multi Audio 7.1 GB', 'MULTi.5.1.x264', 'Dual-Audio 2.0', 'MULTI-SUBS 5.1']) add('gen-multi', t, []);

const doc = {
  description: 'GENEROVÁNO tools/gen-cases.mjs – neupravovat ručně. Očekávání odvozeno z konstrukce vstupu.',
  count: cases.length,
  cases,
};
writeFileSync(join(ROOT, 'tests/cases/90-generated.json'), JSON.stringify(doc, null, 1) + '\n');
console.log(`Vygenerováno ${cases.length} případů → tests/cases/90-generated.json`);
