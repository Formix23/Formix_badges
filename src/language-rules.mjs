// FORMIX Badges 2.0 – definice jazykových pravidel (CZ/EN audio, CZ TIT).
//
// Výstupem jsou řetězce v syntaxi java.util.regex.Pattern. Nikdy je nevyhodnocujeme
// JavaScriptem: testuje je harness nad skutečným Java Pattern (tests/harness/nuvio-harness.js)
// a doplňkově ICU (tools/icu-check.*). Viz docs/DETECTION.md.
//
// Zásady přenositelnosti (JDK 8/17 i Android/ICU):
//  * žádné \b, \w, \p{..}, (?u), (?U), (?x) – hranice slov řešíme explicitní třídou znaků,
//  * jediný inline příznak je (?i) (+ (?s)), české znaky s diakritikou píšeme v obou velikostech,
//  * lookbehind je vždy omezené délky,
//  * všechny kvantifikátory uvnitř opakovaných částí jsou omezené {m,n}.
//
// Nuvio před porovnáním nahrazuje každý úsek \s+ jednou mezerou (na JVM jen ASCII \s, na Androidu/ICU
// i Unicode mezery), konce řádků tedy v aplikaci neexistují. Pravidla proto pracují s lokálními
// sekcemi ohraničenými značkami (Audio:, Subtitles:, 🎧, 💬, |, • …), nikoli s řádky.
//
// beta.2 (audit Codex A1–A7): titulkový kontext blokuje i volné a souborové cesty (A1), kanály jen
// z úplného tokenu (A2), negace a forced na úrovni stopy ve všech cestách (A3), slabá evidence [CZ]
// jen s kontextem vydání a hranice slov i pro nelatinková písma (A5), libovolné jméno jazyka za kódem
// v textu přehrávače (A6), pomlčky jako oddělovače, kanály před jazykem a nativní názvy jazyků (A7).

const alt = (...xs) => `(?:${xs.join('|')})`;

// ---------------------------------------------------------------- hranice slov
// Slovní znaky: latinka (vč. rozšířené), řečtina, cyrilice, hebrejština, arabština, thajština,
// japonské kany, CJK ideogramy, hangul a plnošířkové alfanumerické znaky. „中文EN“ tedy není samostatné EN.
export const WORDCH = String.raw`A-Za-z0-9\x{C0}-\x{D6}\x{D8}-\x{F6}\x{F8}-\x{24F}\x{370}-\x{3FF}\x{400}-\x{52F}\x{590}-\x{6FF}` +
  String.raw`\x{E00}-\x{E7F}\x{1E00}-\x{1EFF}\x{3040}-\x{30FF}\x{3400}-\x{4DBF}\x{4E00}-\x{9FFF}\x{AC00}-\x{D7AF}\x{F900}-\x{FAFF}` +
  String.raw`\x{FF10}-\x{FF19}\x{FF21}-\x{FF3A}\x{FF41}-\x{FF5A}`;
const LETTERCH = WORDCH.replace('A-Za-z0-9', 'A-Za-z').replace(String.raw`\x{FF10}-\x{FF19}`, '');
export const LB = `(?<![${WORDCH}])`;
export const RB = `(?![${WORDCH}])`;
const RB_LETTER = `(?![${LETTERCH}])`; // kodek/kanály smí být přilepené k číslu (DD5.1, CZ5.1)

const VS = String.raw`\x{FE0F}?`;
/** Mezery včetně NBSP, typografických mezer a U+2800 (na JVM je Nuvio NEnormalizuje: Java \s je jen ASCII). */
const SPC = String.raw`\s\x{A0}\x{2000}-\x{200B}\x{202F}\x{2028}\x{2029}\x{205F}\x{2800}\x{3000}`;
const SP = `[${SPC}]`;
const DASH = String.raw`\x{2012}-\x{2015}\x{2212}`; // ‒ – — ― −
const FLAG_ANY = String.raw`[\x{1F1E6}-\x{1F1FF}]{2}`;
export const FLAG_CZ = '🇨🇿';
export const FLAG_EN = alt('🇬🇧', '🇺🇸');

// ---------------------------------------------------------------- jazykové tokeny
const CZ_NAME = String.raw`[čČc]e[šŠs]tin[aAuUeEěĚ]`;              // čeština, češtinu, cestina
const CZ_ADJ = String.raw`[čČc]esk[ýÝyáÁaéÉe]`;                     // český, česká, české, cesky
const CZ_ADV = String.raw`[čČc]esky`;                                // česky / cesky (příslovce)
const EN_ADV = 'anglicky';
const EN_NAME = String.raw`angli[čČc]tin[aAuUeEěĚ]`;
const EN_ADJ = String.raw`anglick[ýÝyáÁaéÉe]`;

/** CZ token v explicitním audio kontextu (za Audio:, 🎧 …). */
export const czAudioToken = (rb = RB) => alt(
  `${LB}${alt('cz', 'cze', 'ces', 'cs(?:[-_]cz)?', 'czech', CZ_NAME, CZ_ADJ)}${rb}`,
  FLAG_CZ,
);
export const CZ_AUDIO_TOKEN = czAudioToken();
/** CZ token pro fráze typu „CZ dabing“. */
export const czStrongToken = (rb = RB) => alt(`${LB}${alt('cz', 'cze', 'ces', 'czech')}${rb}`, FLAG_CZ);
export const CZ_STRONG_TOKEN = czStrongToken();
/** CZ token pro titulky (přídavná jména a kódy). */
export const CZ_SUB_TOKEN = alt(
  `${LB}${alt('cz', 'cze', 'ces', 'cs(?:[-_]cz)?', 'czech', CZ_NAME, CZ_ADJ)}${RB}`,
  FLAG_CZ,
);

export const enAudioToken = (rb = RB) => alt(
  `${LB}${alt('en(?:[-_](?:us|gb|uk|au|ca))?', 'eng', 'english', EN_NAME, EN_ADJ)}${rb}`,
  FLAG_EN,
);
export const EN_AUDIO_TOKEN = enAudioToken();
/** Ve volném textu jen velká písmena EN/ENG (franc. „en 5.1“, špan. „en“ …). */
export const enStrongToken = (rb = RB) => alt(`${LB}(?-i:EN|ENG|Eng|English|ENGLISH)${rb}`, FLAG_EN);
export const EN_STRONG_TOKEN = enStrongToken();

/** Všechny běžné jazykové tokeny (kódy, anglické, české a nativní názvy) – slouží k určení hranic seznamů. */
const LANG_LIST_WORDS = [
  'cz', 'cze', 'ces', 'cs', 'czech', CZ_NAME, CZ_ADJ,
  'sk', 'svk', 'slk', 'slo', 'slovak', String.raw`sloven[čČc]in[aue]`, String.raw`slovensk[ýÝyáÁaéÉe]`,
  'en', 'eng', 'english', EN_NAME, EN_ADJ,
  'de', 'ger', 'deu', 'german', 'deutsch', String.raw`n[ěĚe]m[čČc]in[aue]`,
  'fr', 'fre', 'fra', 'french', String.raw`fran[çÇc]ais`, String.raw`fran[čČc]ouz[šŠs]tin[aue]`,
  'es', 'spa', 'esp', 'spanish', String.raw`espa[ñÑn]ol`, 'castellano', 'it', 'ita', 'italian', 'italiano',
  'pl', 'pol', 'polish', 'polski', 'pt', 'por', 'portuguese', String.raw`portugu[êÊe]s`, 'ru', 'rus', 'russian',
  String.raw`\x{440}\x{443}\x{441}\x{441}\x{43A}\x{438}\x{439}`, // русский
  'uk', 'ukr', 'ukrainian', 'hu', 'hun', 'hungarian', 'magyar', 'nl', 'dut', 'nld', 'dutch', 'nederlands',
  'sv', 'swe', 'swedish', 'svenska', 'da', 'dan', 'danish', 'dansk', 'no', 'nor', 'nob', 'norwegian', 'norsk',
  'fi', 'fin', 'finnish', 'suomi', 'tr', 'tur', 'turkish', String.raw`t[üÜu]rk[çÇc]e`,
  'ja', 'jpn', 'japanese', String.raw`\x{65E5}\x{672C}\x{8A9E}`, 'ko', 'kor', 'korean', String.raw`\x{D55C}\x{AD6D}\x{C5B4}`,
  'zh', 'chi', 'zho', 'chinese', 'mandarin', 'cantonese', String.raw`\x{4E2D}\x{6587}`,
  'ar', 'ara', 'arabic', 'hi', 'hin', 'hindi', 'ro', 'rum', 'ron', 'romanian', String.raw`rom[âÂa]n[ăĂa]`,
  'hr', 'hrv', 'croatian', 'hrvatski', 'sr', 'srp', 'serbian', 'srpski', 'sl', 'slv', 'slovenian', String.raw`sloven[šŠs][čČc]ina`,
  'bg', 'bul', 'bulgarian', 'el', 'gre', 'ell', 'greek', 'he', 'heb', 'hebrew',
  'th', 'tha', 'thai', 'vi', 'vie', 'vietnamese', 'id', 'ind', 'indonesian', 'ms', 'may', 'malay',
  'ca', 'cat', 'catalan', String.raw`catal[àÀa]`, 'et', 'est', 'estonian', 'eesti', 'lv', 'lav', 'latvian', 'lt', 'lit', 'lithuanian',
  'is', 'ice', 'isl', 'icelandic', 'fa', 'per', 'fas', 'persian', 'multi', 'latino',
];
/**
 * Literální slova složí do prefixového stromu („en|eng|english“ → „en(?:g(?:lish)?)?“), takže Java
 * nezkouší 200 alternativ postupně, ale jen větev podle prvního znaku. Nemá vliv na to, CO se shoduje.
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

// Výkon (beta.2): předtest prvního znaku (všechna slova začínají písmenem ASCII nebo znakem ≥ U+00C0, vlajky také).
export const LANG_ANY = String.raw`(?=[A-Za-z\x{C0}-\x{10FFFF}])` + alt(
  `${LB}${trieAlt(LANG_LIST_WORDS)}(?:[-_][a-z]{2})?${RB}`,
  FLAG_ANY,
);

// ---------------------------------------------------------------- značky sekcí
const AUDIO_WORD = alt('audio', 'zvuk', 'dabing', 'dab', String.raw`dub(?:bing|bed)?`, 'languages?', 'jazyky?', 'audiostop[ay]');
const AUDIO_EMOJI = `${alt('🎧', '🔊', '🔉', '🔈', '🗣', '🎙', '🌐', '🌎', '🌍', '🌏')}${VS}`;
/** Začátek audio sekce. 🌐/🌎 = seznam jazyků formátovače (stejně jako původní konfigurace). */
export const AUDIO_MARK = alt(
  `${LB}${AUDIO_WORD}${RB}` + String.raw`(?:\s?#?\s?\d{1,2})?\s?[:=]?`,
  AUDIO_EMOJI,
);
/** Holá značka audio sekce (pro konce jiných sekcí – bez volitelných přívěsků). */
const AUDIO_MARK_BARE = alt(`${LB}${AUDIO_WORD}${RB}`, AUDIO_EMOJI);

/** Slova, která označují titulky. */
const SUB_WORD = alt(
  String.raw`subtitles?`, String.raw`subs?`, String.raw`titulk(?:y|ů|u|ami|em)`, 'tit', 'srt', 'sdh',
);
const SUB_EMOJI = alt('💬', '🗨', '🗯', '📝');
/** Slova/emoji, která ukončují audio sekci (začátek titulkové sekce). */
const SUB_STOP = alt(
  `${LB}${alt(String.raw`subtitles?`, String.raw`subs?`, String.raw`titulk[a-zůě]{0,3}`, 'tit', 'cc')}${RB}`,
  `${LB}${alt('srt', 'pgs', 'sup', 'vobsub')}${SP}?[:=]`, // beta.3: „Audio: EN 2.0 / SRT: CZ 5.1“
  SUB_EMOJI,
);
/** Návěští jiných sekcí běžných formátovačů („Video: H264“, „Size: 4 GB“). */
const OTHER_LABEL = `${LB}${alt('video', 'size', 'velikost', 'resolution', 'source', 'zdroj', 'codec', 'kodek', 'bitrate', 'quality', 'kvalita', 'format', 'container', 'seeders?', 'peers?')}${RB}${SP}?[:=]`;
/** Tvrdé konce sekcí: oddělovače a emoji jiných sekcí běžných formátovačů. */
const TERM = alt(
  `[|•·](?!${SP}?${LANG_ANY})`, // „🌐 Czech | English“ pokračuje, „Audio: CZ | 📦 4 GB“ končí
  '📦', '💾', '🎞', '📺', '⚙', '🔍', '🔎', '👤', '⏱', '📁', '💿', '🏷', '📼', '🎬', '🎥', '☁', '🧲', '⚡', '📶', '🗂', '📄', 'ℹ',
);

/** Omezená „temperovaná“ oblast uvnitř audio sekce (nepřekročí titulky ani konec sekce). */
/**
 * Výkon (beta.2): v „temperovaných“ úsecích (?!ZARÁŽKA). se drahá alternace zarážek zkouší jen na znacích, kterými
 * některá zarážka může začínat (písmena v obou velikostech + ſ/K, na které ICU při (?i) skládá s/k; oddělovače; emoji).
 * Ekvivalentní: zarážka jinde začít nemůže, takže (?!X) == (?!(?=[první znaky])X).
 */
const EMOJI_STOP_FIRST = String.raw`|•·\x{1F300}-\x{1F5FF}\x{1F900}-\x{1F9FF}\x{2600}-\x{26FF}\x{2139}\x{23F1}\x{17F}\x{212A}`;
const stopGuard = (letters) => `(?=[${letters}${letters.toUpperCase()}${EMOJI_STOP_FIRST}])`;
const AUDIO_SPAN = `(?:(?!${stopGuard('acdjlpstvz')}(?:${SUB_STOP}|${TERM}|${AUDIO_MARK})).){0,100}?`; // další značka začne vlastní sken
const ITEM_PUNCT = String.raw`[,/+&;|•·()\[\]{}:="'${DASH}-]`;

// ---------------------------------------------------------------- kanály
// Před číslem nesmí být číslice ani „číslice + tečka/čárka“ (1.5.1, 15.1).
const NUM_BEFORE = String.raw`(?<![0-9])(?<![0-9][.,])`;
// Jednotky, které z čísla dělají velikost, datový tok, čas, cenu nebo hodnocení – nikdy kanály.
const UNIT = String.raw`(?:[kmgtp]i?b(?:ytes?)?|[kmg]bit|[kmg]bps|[km]b/s|fps|k?hz|bit|%|x(?![0-9])|min|sec|s|h|hrs?|hod|eur|usd|czk|k[čČc]|\$|€|/10|/5|★|⭐)`;
// Za kanály nesmí být další číslice (5.1.2, 7.1.4, 5.10) ani jednotky. Výjimka: rozlišení (CZ.5.1.1080p).
const NUM_AFTER = String.raw`(?![.,_-]?[0-9](?![0-9]{2,3}[pPiI]))` + `(?!(?:${SP}|[-_])?${UNIT}(?![A-Za-z]))`;

// beta.3: za kanály nesmí navazovat písmeno (5.1movie) – kromě „ch“, kodeku videa a Atmos (5.1ch, DD5.1x264).
const chanDecimal = (a, b) => `${NUM_BEFORE}${a}[.,_-]${b}${NUM_AFTER}(?!(?!ch|[xh]\\.?26[45]|atmos)[${LETTERCH}])`;
// Počet kanálů jen jako úplný token: „6ch“, „6 channels“, „channels: 6“, „6 kanálů“ – ne „6.0 GB“, „8th“.
const chanCount = (n) => alt(
  `${NUM_BEFORE}${n}\\s?[._-]?\\s?ch(?:annels?)?${RB}`,
  `${LB}channels?\\s?[:=]\\s?${n}${NUM_AFTER}(?![.,]?[${LETTERCH}])(?!${SP}?/${SP}?[0-9])`, // ne hodnocení „6 / 10“
  `${NUM_BEFORE}${n}\\s?kan[áÁa]l(?:y|ů|u)?${RB}`,
);
export const CHANNELS = {
  '2.0': alt(chanDecimal(2, 0), chanCount(2), `${LB}stereo${RB}`),
  '5.1': alt(chanDecimal(5, 1), chanCount(6)),
  '7.1': alt(chanDecimal(7, 1), chanCount(8)),
};
const CHANNEL_ANY = alt(...Object.values(CHANNELS));
const CHAN_WORD = alt(String.raw`[0-9]\s?[._-]?\s?ch(?:annels?)?${RB}`, String.raw`channels?\s?[:=]`, 'stereo');
// Jakýkoli zápis kanálů (i nezobrazitelný: 1.0, 5.1.2, mono) – jen pro přeskočení „kanály před jazykem“.
const CHAN_LOOSE = alt(String.raw`[0-9](?:[.,][0-9]){1,2}`, String.raw`[0-9]{1,2}\s?ch(?:annels?)?`, 'stereo', 'mono');

// Mezi jazykem a kanály smí být jen oddělovače a známé kodeky (směr jazyk → kanály).
const CODEC = alt(
  String.raw`dd\+`, 'ddp', 'dd', String.raw`e-?ac-?3`, String.raw`ac-?3`, 'eac3',
  String.raw`dolby(?:[\s._-]?digital)?(?:[\s._-]?plus)?`,
  String.raw`dts(?:[\s._:-]?(?:hd|x|es|ma|hra?)){0,3}`, 'ma', String.raw`true-?hd`, 'atmos',
  String.raw`aac(?:-?lc)?`, String.raw`he-?aac`, 'flac', String.raw`l?pcm`, 'opus', 'mp[23]', 'vorbis',
  String.raw`dab(?:ing)?`, String.raw`dub(?:bing|bed)?`, 'audio', 'zvuk',
);
// Krátký seznam kodeků pro lookbehind (Java vyžaduje zjevnou maximální délku).
const CODEC_SHORT = String.raw`(?:aac|ac-?3|e-?ac-?3|eac3|ddp?|dts|truehd|atmos|flac|opus|mp3)`;
const GAP_SEP = String.raw`[${SPC}:=_.(\[${DASH}-]`;
/** Audio sekce: oddělovače, kodeky, čárka jen před kodekem nebo slovním počtem kanálů. */
const GAP_LABELED = `(?:${GAP_SEP}|,${SP}?(?=${CODEC}|${CHAN_WORD})|${CODEC}${RB_LETTER}){0,8}`;
/** Volný text se strojovou konvencí (token navazuje tečkou/podtržítkem): „CZ.DD+.5.1“, „CZ_DTS_5_1“. */
const GAP_DOTTED = `[._](?:[._(\\[-]|${CODEC}${RB_LETTER}){0,6}`;
/**
 * Volný text oddělený mezerami: jen oddělovače, případně kodek přilepený ke kanálům („CZ 5.1“, „CZ DD5.1“, „CZ - DD+5.1“).
 * Kodek oddělený mezerou se nepřipouští: spojený kandidát Nuvio skládá pole mezerou, takže „Formix CZ“ + „DD+“ + „5.1“
 * by jinak vytvořilo neprokázanou stopu (audit S013).
 */
const GAP_SPACED = `[${SPC}:=(\\[${DASH}-]{0,4}(?:${CODEC}[._]?(?=[257]))?`;

// ---------------------------------------------------------------- negace a forced
const NEG_WORDS = alt('no', 'bez', 'without', 'w/o', 'missing', 'not', String.raw`chyb[íi]`, String.raw`nen[íi]`, String.raw`[žŽz][áÁa]dn[éÉeáÁaýÝy]`, '✕', '✗', '❌');
/** Bezprostředně předcházející negace („No CZ…“, „bez CZ…“, „✕ EN“). */
const NEG_BEFORE = `(?<!(?:^|[^${WORDCH}])${NEG_WORDS}[\\s:]{1,2})`;
/** Negace za údajem téže stopy („CZ unavailable“, „CZ 5.1 n/a“, „CZ titulky nejsou“). */
const NEG_TAIL = String.raw`[\s:,(\[${DASH}-]{0,3}(?:unavailable|absent|not\s?available|n/a|missing|none|nedostupn[áÁéÉýÝaey]|chyb[íi]|nejsou|nen[íi]|ne${RB})`;
const NEG_AFTER = `(?!${NEG_TAIL})`;
/** Negace i za kodekem/kanály téže stopy („CZ 5.1 DTS unavailable“). */
const NEG_AFTER_TRACK = `(?!(?:ch(?:annels?)?${RB})?(?:${GAP_SEP}|${CODEC}${RB_LETTER}){0,4}${NEG_TAIL})`;
const FORCED_WORD = alt('forced', String.raw`vynucen[éÉée]`, 'erzwungen');
const FORCED_AFTER = `(?![${SPC}(\\[{._,:${DASH}-]{0,3}(?:only${SP}?)?${FORCED_WORD})`;
const FORCED_BEFORE = `(?<!${FORCED_WORD}(?:${SP}only)?[${SPC}:]{1,2})`;

// ---------------------------------------------------------------- titulkový kontext
// Jazyk je titulkový, pokud za ním (po případném seznamu dalších jazyků) následuje slovo titulků,
// které NENÍ návěštím nové sekce („Audio: CZ Subs: EN“ → CZ je audio).
const LIST_SEP = String.raw`[${SPC},/+&._-]`;
const SUB_TAIL = `(?:${LIST_SEP}{1,3}${LANG_ANY}){0,3}${LIST_SEP}{0,3}${LB}${SUB_WORD}${RB}` +
  `(?!${SP}?[:=]${SP}?(?:${LANG_ANY}|none|n/a|-|[žŽz][áÁa]dn[éÉe]))` + `(?!${SP}(?:${LANG_ANY}))`;
const NOT_SUB_FOLLOW = `(?!${SUB_TAIL})`;
/**
 * Příslovce s diakritikou („Česky,“ / „Anglicky,“) následované čárkou/středníkem je samostatný údaj o zvuku,
 * ne člen seznamu titulků („Česky, anglické titulky“ = česky mluveno + anglické titulky). Bez čárky platí
 * původní pravidlo („česky titulky“ = titulky). ASCII „cesky, …“ zůstává nejednoznačné (= „český“) a beze změny.
 */
const ADV_IN_LIST = String.raw`[čČ]esky${SP}?[,;]`;
const ADV_IN_LIST_NOT = `(?!${ADV_IN_LIST})`;
const advFollow = (tail) => alt(`(?<=${tail})(?=${SP}?[,;])`, `${NOT_SUB_FOLLOW}(?![\\s._-]{0,3}(?:tit|sub))`);
/** Soubor titulků za tokenem („Movie.[EN].srt“, „Film.cs.forced.ass“). */
const SUBFILE_AHEAD = String.raw`(?![^\s]{0,40}?\.(?:srt|ass|ssa|sub|vtt|sup|idx|smi)(?![A-Za-z]))`;
/**
 * A1: token leží uvnitř titulkové sekce. Sekce začíná titulkovým slovem/emoji a trvá nejvýše 120 znaků,
 * dokud ji neukončí značka zvuku, návěští jiné sekce nebo tvrdý oddělovač (| jen pokud za ním není jazyk).
 * Platí pro všechny cesty bez vlastní audio značky (volné spojení, souborová konvence).
 */
// beta.3: sekci ukončí jen skutečné audio NÁVĚŠTÍ („Audio:“, „Zvuk:“, 🎧), ne slovo „audio“ v poznámce titulků
// („Subtitles: EN (English audio commentary), CZ“); začne i návěštím formátu titulků („SRT:“, „PGS:“, „CC:“).
const AUDIO_LABEL = `${LB}${AUDIO_WORD}${RB}` + String.raw`(?:\s?#?\s?\d{1,2})?\s?[:=]`;
const SUB_FORMAT_LABEL = `${LB}${alt('srt', 'pgs', 'sup', 'vobsub', 'cc')}${SP}?[:=]`;
const SUB_WORD_SECTION = `${LB}${alt(String.raw`subtitles?`, String.raw`subs?`, String.raw`titulk[a-zůě]{0,3}`, 'tit')}`;
const SECTION_END = `(?:(?!${stopGuard('abcdfjklpqrsvz')}(?:${AUDIO_LABEL}|${AUDIO_EMOJI}|${OTHER_LABEL}|${TERM})).){0,200}`;
// Stráž prvního znaku: Java zkouší lookbehind od každé z ~200 pozic; bez ní by každá pozice prošla celou alternaci.
const G_SUB_BEHIND = String.raw`(?=[sStTpPvVcC\x{1F4AC}\x{1F4DD}\x{1F5E8}\x{1F5EF}])`;
const SUB_SECTION_BEHIND = `(?<!${G_SUB_BEHIND}${alt(`${SUB_WORD_SECTION}${RB}`, SUB_FORMAT_LABEL, SUB_EMOJI)}${SECTION_END})`;
/** Užší varianta jen pro výslovné návěští („Subtitles:“, „Titulky:“, „SRT:“, 💬) – pro fráze a text přehrávače. */
const SUB_LABEL_BEHIND = `(?<!${G_SUB_BEHIND}${alt(`${SUB_WORD_SECTION}${SP}?[:=]`, SUB_FORMAT_LABEL, SUB_EMOJI)}${SECTION_END})`;
/** Audio návěští („Audio:“, 🎧, „dabing“) smí začít sekci kdekoli; holé slovo „audio“ v poznámce titulků ne (D01). */
const MARK_NOT_IN_SUBS = alt(`(?=${AUDIO_LABEL}|${AUDIO_EMOJI}|${LB}${alt('dabing', 'dab', String.raw`dub(?:bing|bed)?`, 'zvuk')}${RB})`, SUB_LABEL_BEHIND);
/** Za kanály volného spojení nesmí následovat slovo titulků („CZ 5.1 subtitles“ = titulková položka, X05). */
const NOT_SUB_WORD_AFTER = `(?![${SPC}._-]{0,3}${alt(String.raw`subtitles?`, String.raw`subs?`, String.raw`titulk[a-zůě]{0,3}`)}${RB})`;

// ---------------------------------------------------------------- přehrávač Nuvio
// playbackMatchText: "... DD+ DDP EAC3 5.1 cs Čeština" (kanály, kód jazyka, jméno jazyka v locale zařízení).
// Kód jazyka za údajem kanálů je jednoznačný → za ním smí být jméno v JAKÉMKOLI locale (A6: „cs チェコ語“).
// Bez kanálů (generický štítek) se jméno ověřuje slovníkem běžných locale, aby „cs xyz“ v textu nestačilo.
const CZ_LOCALE_NAMES = alt(
  'czech', CZ_NAME, 'tschechisch', String.raw`tch[èÈe]que`, 'checo', 'ceco', 'czeski', 'tsjechisch', 'cseh', 'tjeckiska', 'tjekkisk',
  'tsjekkisk', 'tšekki', 'tsekki', 'cehă', 'ceha', String.raw`\x{30C1}\x{30A7}\x{30B3}\x{8A9E}`, String.raw`\x{6377}\x{514B}\x{8A9E}`,
  String.raw`\x{6377}\x{514B}\x{8BED}`, String.raw`\x{CCB4}\x{CF54}\x{C5B4}`, String.raw`\x{447}\x{435}\x{448}\x{441}\x{43A}\x{438}\x{439}`,
  String.raw`\x{447}\x{435}\x{441}\x{44C}\x{43A}\x{430}`, String.raw`\x{3C4}\x{3C3}\x{3B5}\x{3C7}\x{3B9}\x{3BA}\x{3AC}`,
);
const EN_LOCALE_NAMES = alt(
  'english', EN_NAME, 'englisch', 'anglais', String.raw`ingl[éÉe]s`, 'inglese', 'angielski', 'engels', 'angol', 'engelska', 'engelsk',
  'englanti', String.raw`englez[ăa]`, String.raw`\x{82F1}\x{8A9E}`, String.raw`\x{82F1}\x{8BED}`, String.raw`\x{C601}\x{C5B4}`,
  String.raw`\x{430}\x{43D}\x{433}\x{43B}\x{438}\x{439}\x{441}\x{43A}\x{438}\x{439}`, String.raw`\x{430}\x{43D}\x{433}\x{43B}\x{456}\x{439}\x{441}\x{44C}\x{43A}\x{430}`,
  String.raw`\x{3B1}\x{3B3}\x{3B3}\x{3BB}\x{3B9}\x{3BA}\x{3AC}`,
);
// Kód stopy zapisuje Nuvio malými písmeny (případně s regionem, BCP 47: cs-CZ).
const PB_CODE_CZ = `${LB}(?-i:cs|cze|ces)(?:[-_][A-Za-z]{2,4})?`;
const PB_CODE_EN = `${LB}(?-i:en|eng)(?:[-_][A-Za-z]{2,4})?`;
// Jméno v neznámém locale: slovo začínající ne-ASCII znakem („チェコ語“, „Чешский“) – nikdy číslo ani další kód
// („CZ 5.1 EN 2.0“ tak nikdy nedá EN 5.1).
const PB_ANY_NAME = String.raw`[^\x{0}-\x{7F}\s|,;][^\s|,;]{0,23}`;
const PLAYBACK_CHAN = { '2.0': '2\\.0', '5.1': '5\\.1', '7.1': '7\\.1' };

// ---------------------------------------------------------------- skládání pravidel
function langSpec(lang) {
  if (lang === 'cz') {
    return {
      audio: CZ_AUDIO_TOKEN,
      audioCh: czAudioToken(RB_LETTER),
      // volné spojení: krátké kódy velkými písmeny (malé „.cz“ bývá doména), vlajka
      freeShort: alt(`${LB}(?-i:CZ|CZE|CES|Cz)`, FLAG_CZ),
      // plný název jen ve strojové (tečkové) konvenci, nikdy ve volném textu s mezerami (audit E088)
      freeName: `${LB}(?-i:Czech|CZECH)`,
      pbCode: PB_CODE_CZ,
      pbNames: CZ_LOCALE_NAMES,
      guard: String.raw`(?=c[zse]|[čČ]|\x{1F1E8})`,
      dottedGuard: '(?=(?-i:C))',
      dotted: String.raw`(?-i:CZ|CZE|CES)`,
      dottedName: String.raw`(?-i:Czech|CZECH)`,
      dubPhrases: [
        // „CZ dabing“, „CZ/SK dabing“, „CZ audio“, „Czech dub“, „český dabing“, „česká verze“
        `${NEG_BEFORE}${alt(CZ_STRONG_TOKEN, `${LB}${CZ_ADJ}${RB}`)}(?:${LIST_SEP}{1,3}${LANG_ANY}){0,2}${LIST_SEP}{1,3}` +
          `${LB}${alt('dabing', 'dabingem', 'dab', String.raw`dub(?:bing|bed)?`, 'audio', 'zvuk', 'verze', 'version')}${RB}(?!${SP}?[:=])${NEG_AFTER}`,
        // „česky“ jako samostatný údaj (ne „česky titulky“)
        `${NEG_BEFORE}${LB}${CZ_ADV}${RB}${advFollow('[čČ]esky')}${NEG_AFTER}`,
      ],
    };
  }
  return {
    audio: EN_AUDIO_TOKEN,
    audioCh: enAudioToken(RB_LETTER),
    freeShort: alt(`${LB}(?-i:EN|ENG|Eng)`, FLAG_EN),
    freeName: `${LB}(?-i:English|ENGLISH)`,
    pbCode: PB_CODE_EN,
    pbNames: EN_LOCALE_NAMES,
    guard: String.raw`(?=en|an|[\x{1F1EC}\x{1F1FA}])`,
    dottedGuard: '(?=(?-i:E))',
    dotted: String.raw`(?-i:EN|ENG)`,
    dottedName: String.raw`(?-i:English|ENGLISH)`,
    dubPhrases: [
      `${NEG_BEFORE}${alt(EN_STRONG_TOKEN, `${LB}${alt('english', EN_ADJ)}${RB}`)}(?:${LIST_SEP}{1,3}${LANG_ANY}){0,2}${LIST_SEP}{1,3}` +
        `${LB}${alt('dabing', 'dab', String.raw`dub(?:bing|bed)?`, 'audio', 'zvuk', 'verze', 'version')}${RB}(?!${SP}?[:=])${NEG_AFTER}`,
      // „anglicky“ jako samostatný údaj (symetrie s „česky“, beta.2 A7; ne „anglicky titulky“)
      `${NEG_BEFORE}${LB}${EN_ADV}${RB}${NOT_SUB_FOLLOW}(?![\\s._-]{0,3}(?:tit|sub))${NEG_AFTER}`,
    ],
  };
}

// Levné „first-char“ stráže: bez nich Java zkouší drahé lookbehindy a alternace na každé pozici.
const G_AUDIO_MARK = String.raw`(?=au|zv|d[au]|la|ja|[\x{1F300}-\x{1F5FF}])`;
const G_SUB_LABEL = String.raw`(?=su|ti|sr|pg|as|vo|cc|[\x{1F4AC}\x{1F4DD}\x{1F5E8}\x{1F5EF}])`;
const G_CZ = String.raw`(?=c[zse]|[čČ]|\x{1F1E8})`;
const G_CHAN = '(?=[257])';

/**
 * Cesta od audio značky k jazyku: hned za značkou, za oddělovačem položek („Audio: EN 5.1, CZ“), za jiným
 * jazykovým tokenem („🎧 🇬🇧 🇨🇿“) a nově i za údajem kanálů/kodeku zapsaným před jazykem („Audio: 7.1 English /
 * 2.0 Czech“, A7). Nikdy nepřeskočí libovolná slova („Audio: EN 5.1 CZ Addon“ – únik přes spojený kandidát).
 */
const PRE_CHAN = `(?:(?:${CHAN_LOOSE}|${CODEC})${RB_LETTER}${SP}{1,3}){0,3}`;
// Výkon (beta.2): úsek AUDIO_SPAN se prochází jen jednou a teprve za ním se zkouší varianty pokračování
// (dříve se pro každou variantu opakoval celý líný sken). Množina shod je stejná.
const LEAD_AFTER_SPAN = [`${ITEM_PUNCT}${SP}{0,3}${PRE_CHAN}`, `(?:${LANG_ANY}${SP}{1,3}){1,4}`];
const AUDIO_LEAD = alt(
  `${SP}{0,3}${PRE_CHAN}`,
  `${AUDIO_SPAN}${alt(...LEAD_AFTER_SPAN)}`,
);
/**
 * Pro důkaz s kanály navíc přeskočí celé předchozí stopy „jazyk [kodek] kanály“ oddělené jen mezerou
 * („Audio: 🇺🇸 5.1 Czech 7.1“). Obecný štítek tuto cestu nemá: „Audio: EN 5.1 CZ Addon“ (únik přes spojený
 * kandidát) tak dál nevytvoří CZ.
 */
const TRACK_UNIT = `${LANG_ANY}${SP}{1,3}(?:${CODEC}${RB_LETTER}${SP}{0,3}){0,2}${CHAN_LOOSE}${RB_LETTER}`;
const AUDIO_LEAD_CH = alt(
  `${SP}{0,3}${PRE_CHAN}`,
  `${AUDIO_SPAN}${alt(...LEAD_AFTER_SPAN, `(?:${TRACK_UNIT}${SP}{1,3}){1,4}`)}`,
);

/**
 * Výkon (beta.2): jednoznakový předfiltr = sjednocení prvních znaků, které připouštějí strážní lookaheady
 * jednotlivých větví (G_AUDIO_MARK, guard, dottedGuard, G_CHAN). Každá větev vyžaduje některý z nich, takže
 * předfiltr množinu shod nemění; Java ale na pozici bez kandidátního znaku nezkouší všechny větve postupně.
 */
const FIRST_AUDIO_MARK = String.raw`aAzZdDlLjJ\x{1F300}-\x{1F5FF}`;
const FIRST_LANG = { cz: String.raw`cCčČ\x{1F1E8}`, en: String.raw`eEaA\x{1F1EC}\x{1F1FA}` };
const firstChars = (lang, chan) => `(?=[${FIRST_AUDIO_MARK}${FIRST_LANG[lang]}${chan ? '257' : ''}])`;

/** Důkaz „jazyk + kanály“ (ch = '2.0' | '5.1' | '7.1' | 'any'), bez příznaků. */
function channelEvidence(lang, ch) {
  const s = langSpec(lang);
  const C = ch === 'any' ? CHANNEL_ANY : CHANNELS[ch];
  const PB = ch === 'any' ? alt(...Object.values(PLAYBACK_CHAN)) : PLAYBACK_CHAN[ch];
  const tail = `${C}${NEG_AFTER_TRACK}`;
  const PF = firstChars(lang, true);
  return PF + alt(
    // A) explicitní audio sekce: „Audio: EN 5.1, CZ 2.0“, „🎧 🇨🇿 5.1“, „Audio #1: Czech — AC-3 — 6 channels“
    `${G_AUDIO_MARK}${MARK_NOT_IN_SUBS}${AUDIO_MARK}${AUDIO_LEAD_CH}${s.guard}${NEG_BEFORE}${s.audioCh}${NEG_AFTER}${GAP_LABELED}${tail}`,
    // B1) volné spojení krátkého kódu s kanály: „CZ 5.1“, „CZ DD5.1“, „Movie.CZ.DD+.5.1“; ne v titulkové sekci (A1)
    `${s.guard}(?=${s.freeShort}${RB_LETTER}(?:${GAP_SPACED}|${GAP_DOTTED})${tail})${SUB_SECTION_BEHIND}${NEG_BEFORE}` +
      `${s.freeShort}${RB_LETTER}(?:${GAP_SPACED}|${GAP_DOTTED})${tail}${SUBFILE_AHEAD}${NOT_SUB_WORD_AFTER}`,
    // B2) plný název jen ve strojové konvenci: „Movie.Czech.DTS.5.1“ (ne „Johnny English 2.0“)
    `${s.dottedGuard}(?<=[._\\[(])(?=${s.freeName}${GAP_DOTTED}${tail})${SUB_SECTION_BEHIND}${s.freeName}${GAP_DOTTED}${tail}${SUBFILE_AHEAD}${NOT_SUB_WORD_AFTER}`,
    // P) text přehrávače Nuvio: „5.1 cs Čeština“, „2.0 cs-CZ チェコ語“
    `${G_CHAN}${NUM_BEFORE}${PB}\\s${s.pbCode}\\s${alt(`${s.pbNames}${RB}`, PB_ANY_NAME)}${SUB_LABEL_BEHIND}`,
  );
}

/** Důkaz jazyka bez ohledu na kanály. */
function languageEvidence(lang) {
  const s = langSpec(lang);
  const RELEASE = String.raw`(?:x\.?26[45]|h\.?26[45]|hevc|avc|web[._ -]?(?:dl|rip)|blu-?ray|bd-?rip|br-?rip|remux|hdtv|dvd-?rip|hdrip|\.mkv|\.mp4|\.avi)`;
  return firstChars(lang, false) + alt(
    // E1) audio sekce bez titulkového ocasu, bez negace téže stopy („Audio: Czech unavailable“, „Audio: CZ 5.1 n/a“)
    // Samostatné „[CZ]“ za jiným textem sekce je slabý signál (např. název doplňku připojený ve spojeném kandidátovi,
    // audit C22); uznává se jen hned za návěštím („Audio: [CZ]“) nebo s dalším obsahem v závorce („[CZ AAC 2ch]“).
    `${G_AUDIO_MARK}${MARK_NOT_IN_SUBS}${AUDIO_MARK}${AUDIO_LEAD}${s.guard}${NEG_BEFORE}(?:(?<=[:=]${SP}{0,2}[\\[(])|(?!(?<=[\\[(])${s.audio}[\\])]))${s.audio}${NOT_SUB_FOLLOW}${NEG_AFTER}` +
      `(?!${GAP_LABELED}${CHANNEL_ANY}${NEG_AFTER_TRACK.replace('(?!', '(?=')})`,
    // E2) ustálené fráze (dabing, audio, verze …)
    ...s.dubPhrases.map((p) => `${s.guard}${p}${SUB_LABEL_BEHIND}`),
    // E3) konvence názvu souboru: token velkými písmeny navazující tečkou/podtržítkem (Movie.2020.CZ.1080p)
    `${s.dottedGuard}(?:(?<=[._])(?=${s.dotted}[._\\])])|(?<=[\\[(])(?=${s.dotted}[._]))${SUB_SECTION_BEHIND}${s.dotted}` +
      `${NOT_SUB_FOLLOW}${SUBFILE_AHEAD}${NEG_AFTER}`,
    // E3b) samostatné „[CZ]“/„(EN)“ je slabý signál (název doplňku, katalog): jen s kontextem vydání v okolí (A5)
    `${s.dottedGuard}(?<=[\\[(])(?=${s.dotted}[\\])])(?:(?=.{0,100}?${RELEASE})|(?<=${RELEASE}.{0,100}))${SUB_SECTION_BEHIND}${s.dotted}` +
      `${NOT_SUB_FOLLOW}${SUBFILE_AHEAD}${NEG_AFTER}`,
    // E3c) plný název v souborové konvenci jen vedle audio kodeku („.AAC.English.mkv“, A7) – „Johnny.English.2003“ nestačí
    `${s.dottedGuard}(?:(?<=${CODEC_SHORT}[0-9.+]{0,4}[._])(?=${s.dottedName}[._])|(?<=[._])(?=${s.dottedName}[._]${CODEC}${RB_LETTER}))` +
      `${SUB_SECTION_BEHIND}${s.dottedName}${SUBFILE_AHEAD}${NEG_AFTER}`,
    // E4) přehrávač: „cs Čeština“ (slovník locale)
    `${s.guard}${s.pbCode}\\s${s.pbNames}${RB}${SUB_LABEL_BEHIND}`,
  );
}

export function audioChannelPattern(lang, ch) {
  return `(?is)${channelEvidence(lang, ch)}`;
}

/**
 * Obecný CZ/EN: jazyk doložen, ale v témže kandidátovi není žádná zobrazitelná kombinace
 * jazyk+kanály (2.0/5.1/7.1). Nejdřív se hledá důkaz jazyka (u většiny kandidátů neúspěšný, s levnými
 * strážemi), teprve potom se vylučují kanály – sémanticky totožné s beta.1 „\A(?!.*kanály).*jazyk“,
 * ale negativní kandidát se prochází jen jednou. Kanály se hledají jediným vzorem pro 2.0|5.1|7.1.
 */
export function audioGenericPattern(lang) {
  return `(?is)\\A(?=.*?(?:${languageEvidence(lang)}))(?!.*?${channelEvidence(lang, 'any')})`;
}

/** CZ TIT. */
export function czSubtitlePattern() {
  const ITEM_NOTE = String.raw`(?:\s?(?:\([^)]{0,40}\)|\[[^\]]{0,40}\]|[0-9](?:[.,][0-9]){1,2}|forced|sdh|cc|full|srt|pgs|ass|sup))`;
  // Položka seznamu: známý jazyk (vč. poznámky) nebo libovolné slovo, za kterým je oddělovač seznamu (A7: Français; Magyar;).
  const GENERIC_ITEM = `(?!${AUDIO_MARK_BARE}|${OTHER_LABEL}|${NEG_WORDS}${RB})[^${SPC},;/|:=()\\[\\]{}.+&]{1,24}(?:${SP}[^${SPC},;/|:=()\\[\\]{}.+&]{1,24}){0,2}(?=${SP}?[,;/|])`;
  const ITEM = alt(`${LANG_ANY}${ITEM_NOTE}{0,3}`, GENERIC_ITEM);
  const ITEM_SEP = String.raw`[${SPC},/|+&;.()\[\]{}${DASH}-]{1,4}`;
  const SUB_LABEL = alt(
    `${NEG_BEFORE}${LB}${alt(String.raw`subtitles?`, String.raw`subs?`, String.raw`titulk(?:y|ů)`, 'tit', 'srt', 'pgs', 'ass', 'sup', 'vobsub')}${RB}(?:\\s?[:=]\\s?|\\s)`,
    `${LB}cc${SP}?[:=]${SP}?`, // beta.3: „CC: EN 2.0 | CZ 5.1“
    `${SUB_EMOJI}${VS}\\s?(?:[:=]\\s?)?`,
  );
  // Položka CZ: bez negace, bez forced (před ani za), a nesmí to být zvuk („Subtitles: none, CZ audio“).
  // „CZ audio“ je zvuk; „CZ Audio: EN“ je ale konec seznamu titulků a začátek nové sekce.
  const NOT_AUDIO_AFTER = `(?!${SP}?${alt('audio', 'zvuk', 'dabing', String.raw`dub(?:bing|bed)?`)}${RB}(?!${SP}?[:=#]))`;
  const CZ_ITEM = `${NEG_BEFORE}${FORCED_BEFORE}[\\[(]?${CZ_SUB_TOKEN}[\\])]?${FORCED_AFTER}${NEG_AFTER}${NOT_AUDIO_AFTER}`;
  // beta.3: i „type“: „forced“ a „available“: false (D40, D41)
  const FORCED_TRUE = String.raw`(?:["']?forced["']?\s?[:=]\s?["']?(?:true|1|yes)|["']?type["']?\s?[:=]\s?["']?forced|["']?available["']?\s?[:=]\s?["']?(?:false|0|no))`;
  return `(?is)` + alt(
    // T1) titulková sekce se seznamem jazyků: „Subtitles: EN, CZ“, „💬 🇨🇿“, „SUB CZ“, „Titulky: české“, „Subtitles: EN, [CZ]“
    `${G_SUB_LABEL}${SUB_LABEL}[\\[(]?(?:(?>${ITEM}${ITEM_SEP})){0,24}${CZ_ITEM}`,
    // T2) jazyk následovaný slovem titulků: „CZ titulky“, „Czech subtitles“, „CZ, EN subs“, „Movie.cs.srt“
    `${G_CZ}${NEG_BEFORE}${FORCED_BEFORE}${ADV_IN_LIST_NOT}${CZ_SUB_TOKEN}(?:${SP}[0-9][.,][0-9](?=${SP}${LB}${SUB_WORD}${RB}))?${FORCED_AFTER}${SUB_TAIL}${FORCED_AFTER}${NEG_AFTER}`,
    // T3) srostlé zkratky: CZtit, CZTIT, CZSUB(S), cz-tit, cs_sub (bez forced/negace – A3)
    `${G_CZ}${NEG_BEFORE}${FORCED_BEFORE}${LB}${alt('cz', 'cze', 'cs')}[._-]?${alt('tit', 'titulky', 'subs?')}${RB}${FORCED_AFTER}${NEG_AFTER}`,
    // T4) strukturovaná data: "subtitles": [{"lang": "cs"}] – objekt titulků nesmí být forced (A3)
    String.raw`(?=["'sS])["']?subtitles?["']?\s?[:=]\s?(?:\[[^\]]{0,180}?)?\{(?![^{}]{0,160}${FORCED_TRUE})[^{}]{0,80}?["']?(?:lang|language|id)["']?\s?[:=]\s?["']?` +
      `${alt('cs', 'cz', 'cze', 'ces', 'czech')}${RB}`,
  );
}
