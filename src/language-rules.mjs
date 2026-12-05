// FORMIX Badges 2.0 – definice jazykových pravidel (CZ/EN audio, CZ TIT).
//
// Výstupem jsou řetězce v syntaxi java.util.regex.Pattern. Nikdy je nevyhodnocujeme
// JavaScriptem: testuje je výhradně harness nad skutečným Java Pattern
// (tests/harness/nuvio-harness.js). Viz docs/DETECTION.md.
//
// Zásady přenositelnosti (JDK 8/17 i Android/ICU):
//  * žádné \b, \w, \p{..}, (?u), (?U), (?x) – hranice slov řešíme explicitní třídou znaků,
//  * jediný inline příznak je (?i) (+ (?s)), české znaky s diakritikou píšeme v obou velikostech,
//  * lookbehind je vždy omezené délky,
//  * všechny kvantifikátory uvnitř opakovaných částí jsou omezené {m,n}.
//
// Nuvio před porovnáním nahrazuje každý úsek \s+ jednou mezerou, tj. konce řádků
// v aplikaci neexistují. Pravidla proto pracují s lokálními sekcemi ohraničenými
// značkami (Audio:, Subtitles:, 🎧, 💬, |, • …), nikoli s řádky.

const alt = (...xs) => `(?:${xs.join('|')})`;

// ---------------------------------------------------------------- hranice slov
export const WORDCH = String.raw`A-Za-z0-9\x{C0}-\x{24F}`;
export const LB = `(?<![${WORDCH}])`;
export const RB = `(?![${WORDCH}])`;
const RB_LETTER = String.raw`(?![A-Za-z\x{C0}-\x{24F}])`; // kodek smí být přilepen k číslu (DD5.1)

const VS = String.raw`\x{FE0F}?`;
/** Mezery včetně NBSP, typografických mezer a U+2800 (Nuvio je NEnormalizuje: Java \s je jen ASCII). */
const SPC = String.raw`\s\x{A0}\x{2000}-\x{200B}\x{202F}\x{2028}\x{2029}\x{205F}\x{2800}\x{3000}`;
const SP = `[${SPC}]`;
const FLAG_ANY = String.raw`[\x{1F1E6}-\x{1F1FF}]{2}`;
export const FLAG_CZ = '🇨🇿';
export const FLAG_EN = alt('🇬🇧', '🇺🇸');

// ---------------------------------------------------------------- jazykové tokeny
const CZ_NAME = String.raw`[čČc]e[šŠs]tin[aAuUeEěĚ]`;              // čeština, češtinu, cestina
const CZ_ADJ = String.raw`[čČc]esk[ýÝyáÁaéÉe]`;                     // český, česká, české, cesky
const CZ_ADV = String.raw`[čČc]esky`;                                // česky / cesky (příslovce)
const EN_NAME = String.raw`angli[čČc]tin[aAuUeEěĚ]`;
const EN_ADJ = String.raw`anglick[ýÝyáÁaéÉe]`;

/** CZ token v explicitním audio kontextu (za Audio:, 🎧 …). */
export const czAudioToken = (rb = RB) => alt(
  `${LB}${alt('cz', 'cze', 'ces', 'cs(?:[-_]cz)?', 'czech', CZ_NAME, CZ_ADJ)}${rb}`,
  FLAG_CZ,
);
export const CZ_AUDIO_TOKEN = czAudioToken();
/** CZ token, který stačí i ve volném textu, pokud na něj přímo navazují kanály. */
export const czStrongToken = (rb = RB) => alt(`${LB}${alt('cz', 'cze', 'ces', 'czech')}${rb}`, FLAG_CZ);
/** Volné spojení s kanály: CZ velkými písmeny (malé „.cz“ bývá doména). */
export const czStrongCaseToken = (rb = RB) => alt(`${LB}(?-i:CZ|CZE|CES|Cz|Czech|CZECH|czech)${rb}`, FLAG_CZ);
export const CZ_STRONG_TOKEN = czStrongToken();
/** CZ token pro titulky (přídavná jména a kódy). */
export const CZ_SUB_TOKEN = alt(
  `${LB}${alt('cz', 'cze', 'ces', 'cs(?:[-_]cz)?', 'czech', CZ_NAME, CZ_ADJ)}${RB}`,
  FLAG_CZ,
);

export const enAudioToken = (rb = RB) => alt(
  `${LB}${alt('en(?:[-_](?:us|gb|uk))?', 'eng', 'english', EN_NAME, EN_ADJ)}${rb}`,
  FLAG_EN,
);
export const EN_AUDIO_TOKEN = enAudioToken();
/** Ve volném textu jen velká písmena EN/ENG (franc. „en 5.1“, špan. „en“ …). */
export const enStrongToken = (rb = RB) => alt(
  `${LB}(?-i:EN|ENG|Eng|English|ENGLISH)${rb}`,
  FLAG_EN,
);
export const EN_STRONG_TOKEN = enStrongToken();

/** Všechny běžné jazykové tokeny – slouží k určení hranic seznamů. */
const LANG_LIST_WORDS = [
  'cz', 'cze', 'ces', 'cs', 'czech', CZ_NAME, CZ_ADJ,
  'sk', 'svk', 'slk', 'slo', 'slovak', String.raw`sloven[čČc]in[aue]`, String.raw`slovensk[ýÝyáÁaéÉe]`,
  'en', 'eng', 'english', EN_NAME, EN_ADJ,
  'de', 'ger', 'deu', 'german', 'deutsch', String.raw`n[ěĚe]m[čČc]in[aue]`,
  'fr', 'fre', 'fra', 'french', 'francais', String.raw`fran[čČc]ouz[šŠs]tin[aue]`,
  'es', 'spa', 'esp', 'spanish', 'espanol', 'it', 'ita', 'italian', 'pl', 'pol', 'polish',
  'pt', 'por', 'portuguese', 'ru', 'rus', 'russian', 'uk', 'ukr', 'ukrainian',
  'hu', 'hun', 'hungarian', 'nl', 'dut', 'nld', 'dutch', 'sv', 'swe', 'swedish',
  'da', 'dan', 'danish', 'nor', 'norwegian', 'fi', 'fin', 'finnish', 'tr', 'tur', 'turkish',
  'ja', 'jpn', 'japanese', 'ko', 'kor', 'korean', 'zh', 'chi', 'zho', 'chinese',
  'ar', 'ara', 'arabic', 'hi', 'hin', 'hindi', 'ro', 'rum', 'ron', 'romanian',
  'hr', 'hrv', 'croatian', 'sr', 'srp', 'serbian', 'sl', 'slv', 'slovenian',
  'bg', 'bul', 'bulgarian', 'el', 'gre', 'ell', 'greek', 'he', 'heb', 'hebrew',
  'th', 'tha', 'thai', 'vi', 'vie', 'vietnamese', 'multi', 'latino',
];
/**
 * Literální slova složí do prefixového stromu („en|eng|english“ → „en(?:g(?:lish)?)?“), takže Java
 * nezkouší 150 alternativ postupně, ale jen větev podle prvního znaku. Nemá vliv na to, CO se shoduje.
 */
export function trieAlt(words) {
  const literal = words.filter((w) => /^[a-z]+$/.test(w));
  const other = words.filter((w) => !/^[a-z]+$/.test(w));
  const root = {};
  for (const w of literal) {
    let n = root;
    for (const ch of w) n = n[ch] ??= {};
    n.$ = true;
  }
  const emit = (node) => {
    const keys = Object.keys(node).filter((k) => k !== '$').sort();
    if (!keys.length) return '';
    const branches = keys.map((k) => k + emit(node[k]));
    const body = branches.length === 1 ? branches[0] : `(?:${branches.join('|')})`;
    if (!node.$) return body;
    return branches.length === 1 && branches[0].length === 1 ? `${body}?` : `(?:${body})?`;
  };
  return alt(...[emit(root)].filter(Boolean), ...other);
}

export const LANG_ANY = alt(
  `${LB}${trieAlt(LANG_LIST_WORDS)}(?:[-_][a-z]{2})?${RB}`,
  FLAG_ANY,
);

// ---------------------------------------------------------------- značky sekcí
/** Začátek audio sekce. 🌐/🌎 = seznam jazyků formátovače (stejně jako původní konfigurace). */
export const AUDIO_MARK = alt(
  `${LB}${alt('audio', 'zvuk', 'dabing', 'dab', String.raw`dub(?:bing|bed)?`, 'languages?', 'jazyky?', 'audiostop[ay]')}${RB}` +
    String.raw`(?:\s?#?\s?\d{1,2})?\s?[:=]?`,
  `${alt('🎧', '🔊', '🔉', '🔈', '🗣', '🎙', '🌐', '🌎', '🌍', '🌏')}${VS}`,
);

/** Slova, která označují titulky. */
const SUB_WORD = alt(
  String.raw`subtitles?`, String.raw`subs?`, String.raw`titulk(?:y|ů|u|ami|em)`, 'tit', 'srt', 'sdh',
);
/** Slova/emoji, která ukončují audio sekci (začátek titulkové sekce). */
const SUB_STOP = alt(
  `${LB}${alt(String.raw`subtitles?`, String.raw`subs?`, String.raw`titulk[a-zůě]{0,3}`, 'tit', 'cc')}${RB}`,
  '💬', '🗨', '🗯', '📝',
);
/** Tvrdé konce sekcí: oddělovače a emoji jiných sekcí běžných formátovačů. */
const TERM = alt(
  `[|•·](?!${SP}?${LANG_ANY})`, // „🌐 Czech | English“ pokračuje, „Audio: CZ | 📦 4 GB“ končí
  '📦', '💾', '🎞', '📺', '⚙', '🔍', '🔎', '👤', '⏱', '📁', '💿', '🏷', '📼', '🎬', '🎥', '☁', '🧲', '⚡', '📶', '🗂', '📄', 'ℹ',
);

/** Omezená „temperovaná“ oblast uvnitř audio sekce (nepřekročí titulky ani konec sekce). */
const AUDIO_SPAN = `(?:(?!${SUB_STOP}|${TERM}|${AUDIO_MARK}).){0,100}?`; // další značka začne vlastní sken
/**
 * Cesta od audio značky k jazyku: buď hned za značkou, nebo za oddělovačem položek seznamu
 * („Audio: EN 5.1, CZ“), nebo za jiným jazykovým tokenem („🎧 🇬🇧 🇨🇿“, „DUAL AUDIO CZ EN“).
 * Nepovolí přeskočit libovolná slova („Audio: EN 5.1 CZ Addon“ – typický únik přes spojený kandidát).
 */
const AUDIO_LEAD = alt(
  `${SP}{0,3}`,
  `${AUDIO_SPAN}[,/+&;|•·()\\[\\]{}:="'-]${SP}{0,3}`,
  `${AUDIO_SPAN}(?:${LANG_ANY}${SP}{1,3}){1,4}`,
);

// Levné „first-char“ stráže: bez nich Java zkouší drahé lookbehindy a alternace na každé pozici.
const G_AUDIO_MARK = String.raw`(?=au|zv|d[au]|la|ja|[\x{1F300}-\x{1F5FF}])`;
const G_SUB_LABEL = String.raw`(?=su|ti|sr|pg|as|vo|[\x{1F4AC}\x{1F4DD}\x{1F5E8}\x{1F5EF}])`;
const G_CZ = String.raw`(?=c[zse]|[čČ]|\x{1F1E8})`;
const G_EN = String.raw`(?=en|an|[\x{1F1EC}\x{1F1FA}])`;
const G_CHAN = '(?=[257])';

// ---------------------------------------------------------------- negace a forced
const NEG_WORDS = alt('no', 'bez', 'without', 'w/o', 'missing', 'not', String.raw`chyb[íi]`, String.raw`[žŽz][áÁa]dn[éÉe]`);
/** Bezprostředně předcházející negace („No CZ…“, „bez CZ…“). */
const NEG_BEFORE = `(?<!(?:^|[^${WORDCH}])${NEG_WORDS}[\\s:]{1,2})`;
/** Negace za údajem („CZ subtitles unavailable“, „CZ titulky nejsou“). */
const NEG_AFTER = String.raw`(?![\s:,(-]{0,3}(?:unavailable|not\s?available|missing|none|n/a|nejsou|chyb[íi]|nedostupn[éÉée]|ne${RB}))`;
const FORCED_AFTER = String.raw`(?![\s(\[._-]{0,3}(?:forced|vynucen[éÉée]))`;
const FORCED_BEFORE = String.raw`(?<!forced[\s:]{1,2})`;

// ---------------------------------------------------------------- kanály
// Před číslem nesmí být číslice ani „číslice + tečka/čárka“ (1.5.1, 15.1).
const NUM_BEFORE = String.raw`(?<![0-9])(?<![0-9][.,])`;
// Za kanály nesmí být další číslice (5.1.2, 7.1.4, 5.10) ani jednotky velikosti/datového toku.
const NUM_AFTER = String.raw`(?![.,_-]?[0-9](?![0-9]{2,3}[pPiI]))(?!\s?(?:[kmgt]i?b|[kmg]bps|[km]b/s|fps|k?hz|bit|%|x)${RB})`;

const chanDecimal = (a, b) => `${NUM_BEFORE}${a}[.,_-]${b}${NUM_AFTER}`;
const chanCount = (n) => alt(
  `${NUM_BEFORE}${n}\\s?[._-]?\\s?ch(?:annels?)?${RB}`,
  `${LB}channels?\\s?[:=]\\s?${n}(?![0-9])`,
  `${NUM_BEFORE}${n}\\s?kan[áÁa]l(?:y|ů|u)?${RB}`,
);
export const CHANNELS = {
  '2.0': alt(chanDecimal(2, 0), chanCount(2), `${LB}stereo${RB}`),
  '5.1': alt(chanDecimal(5, 1), chanCount(6)),
  '7.1': alt(chanDecimal(7, 1), chanCount(8)),
};
const CHAN_WORD = alt(String.raw`[0-9]\s?[._-]?\s?ch(?:annels?)?${RB}`, String.raw`channels?\s?[:=]`, 'stereo');

// Mezi jazykem a kanály smí být jen oddělovače a známé kodeky (směr jazyk → kanály).
const CODEC = alt(
  String.raw`dd\+`, 'ddp', 'dd', String.raw`e-?ac-?3`, String.raw`ac-?3`, 'eac3',
  String.raw`dolby(?:[\s._-]?digital)?(?:[\s._-]?plus)?`,
  String.raw`dts(?:[\s._:-]?(?:hd|x|es|ma|hra?)){0,3}`, 'ma', String.raw`true-?hd`, 'atmos',
  String.raw`aac(?:-?lc)?`, String.raw`he-?aac`, 'flac', String.raw`l?pcm`, 'opus', 'mp[23]', 'vorbis',
  String.raw`dab(?:ing)?`, String.raw`dub(?:bing|bed)?`, 'audio', 'zvuk',
);
const GAP_SEP = String.raw`[${SPC}:=_.(\[-]`;
const GAP_LABELED = `(?:${GAP_SEP}|,${SP}?(?=${CODEC}|${CHAN_WORD})|${CODEC}${RB_LETTER}){0,8}`;
const GAP_FREE = `(?:${GAP_SEP}|${CODEC}${RB_LETTER}){0,6}`;

// ---------------------------------------------------------------- titulkový „ocas“
// Jazyk je titulkový, pokud za ním (po případném seznamu dalších jazyků) následuje slovo titulků,
// které NENÍ návěštím nové sekce („Audio: CZ Subs: EN“ → CZ je audio).
const LIST_SEP = String.raw`[${SPC},/+&._-]`;
const SUB_TAIL = `(?:${LIST_SEP}{1,3}${LANG_ANY}){0,3}${LIST_SEP}{0,3}${LB}${SUB_WORD}${RB}` +
  `(?!${SP}?[:=]${SP}?(?:${LANG_ANY}|none|n/a|-|[žŽz][áÁa]dn[éÉe]))` + `(?!${SP}(?:${LANG_ANY}))`;
const NOT_SUB_FOLLOW = `(?!${SUB_TAIL})`;

// Lookbehind: bezprostředně předcházející titulková sekce (pro volná pravidla).
const SUB_LABEL_BEHIND = `(?<!${alt(String.raw`subtitles?`, String.raw`subs?`, String.raw`titulk[a-zůě]{0,3}`, 'tit', '💬', '🗨', '🗯', '📝')}[^|•·]{0,24})`;

// ---------------------------------------------------------------- přehrávač Nuvio
// playbackMatchText: "... DD+ DDP EAC3 5.1 cs Čeština" (kanály, kód jazyka, jméno jazyka v locale zařízení).
const CZ_LOCALE_NAMES = alt('czech', CZ_NAME, 'tschechisch', String.raw`tch[èe]que`, 'checo', 'ceco', 'czeski', 'tsjechisch', 'cseh', String.raw`[čČc]e[šŠs]tina`);
const EN_LOCALE_NAMES = alt('english', EN_NAME, 'englisch', 'anglais', String.raw`ingl[ée]s`, 'inglese', 'angielski', 'engels', 'angol');
const PLAYBACK_CZ = `${LB}${alt('cs', 'cze', 'ces')}(?:[-_][a-z]{2})?\\s${CZ_LOCALE_NAMES}${RB}`;
const PLAYBACK_EN = `${LB}${alt('en', 'eng')}(?:[-_][a-z]{2})?\\s${EN_LOCALE_NAMES}${RB}`;
const PLAYBACK_CHAN = { '2.0': '2\\.0', '5.1': '5\\.1', '7.1': '7\\.1' };

// ---------------------------------------------------------------- skládání pravidel
function langSpec(lang) {
  if (lang === 'cz') {
    return {
      audio: CZ_AUDIO_TOKEN,
      strong: CZ_STRONG_TOKEN,
      audioCh: czAudioToken(RB_LETTER),
      strongCh: czStrongCaseToken(RB_LETTER),
      playback: PLAYBACK_CZ,
      guard: G_CZ,
      dottedGuard: '(?=(?-i:C))',
      dotted: String.raw`(?-i:CZ|CZE|CES)`,
      dubPhrases: [
        // „CZ dabing“, „CZ/SK dabing“, „CZ audio“, „Czech dub“, „český dabing“, „česká verze“
        `${NEG_BEFORE}${alt(CZ_STRONG_TOKEN, `${LB}${CZ_ADJ}${RB}`)}(?:${LIST_SEP}{1,3}${LANG_ANY}){0,2}${LIST_SEP}{1,3}` +
          `${LB}${alt('dabing', 'dabingem', 'dab', String.raw`dub(?:bing|bed)?`, 'audio', 'zvuk', 'verze', 'version')}${RB}(?!${SP}?[:=])${NEG_AFTER}`,
        // „česky“ jako samostatný údaj (ne „česky titulky“)
        `${NEG_BEFORE}${LB}${CZ_ADV}${RB}${NOT_SUB_FOLLOW}(?![\\s._-]{0,3}(?:tit|sub))`,
      ],
    };
  }
  return {
    audio: EN_AUDIO_TOKEN,
    strong: EN_STRONG_TOKEN,
    audioCh: enAudioToken(RB_LETTER),
    strongCh: enStrongToken(RB_LETTER),
    playback: PLAYBACK_EN,
    guard: G_EN,
    dottedGuard: '(?=(?-i:E))',
    dotted: String.raw`(?-i:EN|ENG)`,
    dubPhrases: [
      `${NEG_BEFORE}${alt(EN_STRONG_TOKEN, `${LB}${alt('english', EN_ADJ)}${RB}`)}(?:${LIST_SEP}{1,3}${LANG_ANY}){0,2}${LIST_SEP}{1,3}` +
        `${LB}${alt('dabing', 'dab', String.raw`dub(?:bing|bed)?`, 'audio', 'zvuk', 'verze', 'version')}${RB}(?!${SP}?[:=])${NEG_AFTER}`,
    ],
  };
}

/** Důkaz „jazyk + konkrétní kanály“ (bez příznaků, pro skládání). */
function channelEvidence(lang, ch) {
  const s = langSpec(lang);
  const C = CHANNELS[ch];
  return alt(
    // A) explicitní audio sekce: „Audio: EN 5.1, CZ 2.0“, „🎧 🇨🇿 5.1“, „Audio #1: Czech, AC-3, 6 channels“
    `${G_AUDIO_MARK}${AUDIO_MARK}${AUDIO_LEAD}${NEG_BEFORE}${s.audioCh}${GAP_LABELED}${C}`,
    // B) volné přímé spojení jazyk→kanály: „CZ 5.1“, „Movie.CZ.5.1.EN.2.0“, „CZ DD+ 5.1“
    `${s.guard}${SUB_LABEL_BEHIND}${NEG_BEFORE}${s.strongCh}${GAP_FREE}${C}`,
    // P) text přehrávače Nuvio: „5.1 cs Čeština“
    `${G_CHAN}${NUM_BEFORE}${PLAYBACK_CHAN[ch]}\\s${s.playback}`,
  );
}

/** Důkaz jazyka bez ohledu na kanály. */
function languageEvidence(lang) {
  const s = langSpec(lang);
  return alt(
    // E1) audio sekce bez titulkového ocasu
    `${G_AUDIO_MARK}${AUDIO_MARK}${AUDIO_LEAD}${NEG_BEFORE}${s.audio}${NOT_SUB_FOLLOW}`,
    // E2) ustálené fráze (dabing, audio, verze …)
    ...s.dubPhrases.map((p) => `${s.guard}${p}`),
    // E3) konvence názvu souboru: tečkami/podtržítky ohraničený token velkými písmeny (Movie.2020.CZ.1080p)
    `${s.dottedGuard}(?<=[._\\[(])${s.dotted}(?=[._\\])])${NOT_SUB_FOLLOW}`,
    // E4) přehrávač: „cs Čeština“
    `${s.guard}${s.playback}`,
  );
}

export function audioChannelPattern(lang, ch) {
  return `(?is)${channelEvidence(lang, ch)}`;
}

/**
 * Obecný CZ/EN: jazyk doložen, ale v témže kandidátovi není žádná zobrazitelná kombinace
 * jazyk+kanály (2.0/5.1/7.1). Lookahead vylučuje jen tentýž jazyk s kanály, nikdy titulky.
 */
export function audioGenericPattern(lang) {
  const anyChannel = alt(...Object.keys(CHANNELS).map((ch) => channelEvidence(lang, ch)));
  return `(?is)\\A(?!.*?${anyChannel}).*?${languageEvidence(lang)}`;
}

/** CZ TIT. */
export function czSubtitlePattern() {
  const ITEM_NOTE = String.raw`(?:\s?(?:\([^)]{0,20}\)|\[[^\]]{0,20}\]|forced|sdh|cc|full|srt|pgs|ass|sup))`;
  const ITEM = `${LANG_ANY}${ITEM_NOTE}{0,3}`;
  const ITEM_SEP = String.raw`[${SPC},/|+&;.-]{1,4}`;
  const SUB_LABEL = alt(
    `${NEG_BEFORE}${LB}${alt(String.raw`subtitles?`, String.raw`subs?`, String.raw`titulk(?:y|ů)`, 'tit', 'srt', 'pgs', 'ass', 'sup', 'vobsub')}${RB}(?:\\s?[:=]\\s?|\\s)`,
    `${alt('💬', '🗨', '🗯', '📝')}${VS}\\s?(?:[:=]\\s?)?`,
  );
  const CZ_ITEM = `${NEG_BEFORE}${FORCED_BEFORE}${CZ_SUB_TOKEN}${FORCED_AFTER}${NEG_AFTER}`;
  return `(?is)` + alt(
    // T1) titulková sekce se seznamem jazyků: „Subtitles: EN, CZ“, „💬 🇨🇿“, „SUB CZ“, „Titulky: české“
    `${G_SUB_LABEL}${SUB_LABEL}(?:${ITEM}${ITEM_SEP}){0,10}${CZ_ITEM}`,
    // T2) jazyk následovaný slovem titulků: „CZ titulky“, „Czech subtitles“, „CZ, EN subs“, „Movie.cs.srt“
    `${G_CZ}${NEG_BEFORE}${FORCED_BEFORE}${CZ_SUB_TOKEN}${FORCED_AFTER}${SUB_TAIL}${NEG_AFTER}`,
    // T3) srostlé zkratky: CZtit, CZTIT, CZSUB(S), cz-tit, cs_sub
    `${G_CZ}${NEG_BEFORE}${LB}${alt('cz', 'cze', 'cs')}[._-]?${alt('tit', 'titulky', 'subs?')}${RB}${NEG_AFTER}`,
    // T4) strukturovaná data: "subtitles": [{"lang": "cs"}]
    String.raw`(?=["'sS])["']?subtitles?["']?\s?[:=](?:(?!audio).){0,180}?["']?(?:lang|language|id)["']?\s?[:=]\s?["']?` +
      `${alt('cs', 'cz', 'cze', 'ces', 'czech')}${RB}`,
  );
}
