/*
 * FORMIX Badges - verna emulace parovani stitku NuvioTV nad SKUTECNYM java.util.regex.Pattern.
 *
 * Bezi v JVM pres JavaScriptovy engine Nashorn (ES5):
 *   JDK 8-14:  jjs -J-Dfile.encoding=UTF-8 tests/harness/nuvio-harness.js -- <volby>
 *   JDK 15+:   java -cp <nashorn-core + asm jary> org.openjdk.nashorn.tools.Shell ... (viz tools/run-tests.mjs)
 * Veskere parovani regexu provadi java.util.regex (Pattern.compile + Matcher.find), nikdy JS RegExp.
 *
 * Emulovany zdroj: NuvioMedia/NuvioTV
 *   app/src/main/java/com/nuvio/tv/core/streams/StreamBadgeRules.kt  (dev 68ef2905ce55, 1.2.0-beta.5, stabilni 1.1.1)
 *   app/src/main/java/com/nuvio/tv/ui/screens/player/PlaybackMatchText.kt, PlayerBadges.kt
 * Rozdily verzi: 1.1.1 nema kandidata behaviorHints.bingeGroup (volba --nuvio 1.1.1).
 *
 * Soubor je zamerne ciste ASCII (Nashorn cte skript v kodovani platformy).
 */
var Pattern = Java.type('java.util.regex.Pattern');
var Files = Java.type('java.nio.file.Files');
var Paths = Java.type('java.nio.file.Paths');
var JString = Java.type('java.lang.String');
var Character = Java.type('java.lang.Character');
var System = Java.type('java.lang.System');
var Locale = Java.type('java.util.Locale');
var StandardCharsets = Java.type('java.nio.charset.StandardCharsets');

// ------------------------------------------------------------------ IO
function readText(p) { return new JString(Files.readAllBytes(Paths.get(p)), StandardCharsets.UTF_8) + ''; }
function writeText(p, s) {
  var path = Paths.get(p);
  if (path.getParent() != null) Files.createDirectories(path.getParent());
  Files.write(path, new JString(s).getBytes(StandardCharsets.UTF_8));
}
function listJson(dir) {
  var out = [];
  var it = Files.list(Paths.get(dir)).iterator();
  while (it.hasNext()) { var f = it.next() + ''; if (/\.json$/.test(f)) out.push(f); }
  out.sort();
  return out;
}
function nanos() { return System.nanoTime(); }

// ------------------------------------------------------------------ Nuvio: parser + compile
var MAX_BINGE_GROUP_LENGTH = 1024;
// Nuvio: replace(Regex("\\s+"), " "). Na JVM je \s jen ASCII [ \t\n\x0B\f\r]. Na Androidu je java.util.regex
// implementovan nad ICU, kde \s = [\t\n\f\r\p{Z}] (vcetne NBSP, U+2028, U+2000-U+200A, U+3000). Harness proto
// vyhodnocuje vybrane varianty v obou rezimech (NORM_MODE 'jvm' a 'icu').
var WHITESPACE = Pattern.compile('\\s+');
var WHITESPACE_ICU = Pattern.compile('[\\t\\n\\x0B\\f\\r\\x85\\p{Z}]+'); // ICU \s vč. VT a NEL (ověřeno ICU 72.1, audit B2-07)
var NORM_MODE = 'jvm';
function normalizeWs(s) { return (NORM_MODE === 'icu' ? WHITESPACE_ICU : WHITESPACE).matcher(s).replaceAll(' ') + ''; }
// Kotlin String.trim() odstranuje znaky, pro ktere plati Char.isWhitespace() = Character.isWhitespace || Character.isSpaceChar
// (napr. U+001C..U+001F, NBSP, U+2028). java.lang.String.trim() by odstranil jen znaky <= U+0020.
function isKtWhitespace(c) { return Character.isWhitespace(c | 0) || Character.isSpaceChar(c | 0); }
function ktTrim(s) {
  var a = 0, b = s.length;
  while (a < b && isKtWhitespace(s.charCodeAt(a))) a++;
  while (b > a && isKtWhitespace(s.charCodeAt(b - 1))) b--;
  return s.substring(a, b);
}

function parseImport(sourceUrl, payloadText) {
  var decoded = JSON.parse(payloadText);
  var filters = [];
  (decoded.filters || []).forEach(function (f) {
    var name = ktTrim(f.name == null ? '' : String(f.name));
    var pattern = ktTrim(f.pattern == null ? '' : String(f.pattern));
    if (name === '' || pattern === '') return;
    filters.push({
      id: f.id || '', groupId: f.groupId || '', name: name, pattern: pattern,
      imageURL: f.imageURL || '', isEnabled: f.isEnabled == null ? true : !!f.isEnabled
    });
  });
  if (filters.length === 0) throw new Error('Badge import did not contain any usable filters.');
  return { sourceUrl: ktTrim(sourceUrl), filters: filters, groups: decoded.groups || [] };
}

function extractLiteralHint(pattern) {
  var meta = '\\[](){}*+?|^$.';
  function noneMeta(s) { for (var i = 0; i < s.length; i++) if (meta.indexOf(s.charAt(i)) >= 0) return false; return true; }
  if (pattern.length >= 2 && noneMeta(pattern)) return (new JString(pattern)).toLowerCase(Locale.ROOT) + '';
  if (pattern.indexOf('|') >= 0) return null;
  var stripped = pattern.split('\\b').join('').split('(?i)').join('').split('(?:').join('').split('(').join('').split(')').join('');
  if (stripped.length >= 2 && noneMeta(stripped)) return (new JString(stripped)).toLowerCase(Locale.ROOT) + '';
  return null;
}

function compileImport(imp) {
  var compiled = [], errors = [];
  imp.filters.forEach(function (f) {
    if (!f.isEnabled || f.name === '' || f.pattern === '') return;
    var p = null;
    try { p = Pattern.compile(f.pattern); } catch (e) { errors.push({ id: f.id, error: String(e) }); return; }
    compiled.push({
      id: f.id, name: f.name, groupId: f.groupId, imageURL: f.imageURL,
      pattern: p, matcher: p.matcher(''), literalHint: extractLiteralHint(f.pattern),
      dedupeKey: f.imageURL !== '' ? f.imageURL : f.name, nanos: 0, calls: 0
    });
  });
  return { filters: compiled, errors: errors };
}

function containsIgnoreCase(text, hint) {
  var hl = hint.length, tl = text.length;
  if (hl > tl) return false;
  outer: for (var i = 0; i <= tl - hl; i++) {
    for (var j = 0; j < hl; j++) {
      if (String.fromCharCode(Character.toLowerCase(text.charCodeAt(i + j))) !== hint.charAt(j)) continue outer;
    }
    return true;
  }
  return false;
}

function findTimed(filter, candidate) {
  var t0 = nanos();
  filter.matcher.reset(candidate);
  var r = filter.matcher.find();
  filter.nanos += nanos() - t0; filter.calls++;
  return r;
}
function matchesCandidate(filter, candidate) {
  if (filter.literalHint != null && !containsIgnoreCase(candidate, filter.literalHint)) return false;
  return findTimed(filter, candidate);
}
function matchesAnyCandidate(filter, candidates) {
  for (var i = 0; i < candidates.length; i++) {
    if (filter.literalHint != null && !containsIgnoreCase(candidates[i], filter.literalHint)) continue;
    if (findTimed(filter, candidates[i])) return true;
  }
  return false;
}

// ------------------------------------------------------------------ Nuvio: kandidati streamu
function badgeMatchCandidates(stream, nuvioVersion) {
  stream = stream || {};
  var cr = stream.clientResolve || {}, raw = (cr.stream || {}).raw || {}, parsed = raw.parsed || {};
  var bh = stream.behaviorHints || {}, debrid = stream.debridCacheStatus || {};
  function join(a) { return a == null ? null : a.join(' '); }
  var list = [
    raw.filename, cr.filename, bh.filename,
    nuvioVersion === '1.1.1' ? null : (bh.bingeGroup != null && bh.bingeGroup.length <= MAX_BINGE_GROUP_LENGTH ? bh.bingeGroup : null),
    debrid.cachedName, raw.torrentName, cr.torrentName,
    stream.name, stream.title, stream.description,
    parsed.rawTitle, parsed.parsedTitle, parsed.resolution, parsed.quality, parsed.codec, parsed.edition,
    join(parsed.audio), join(parsed.channels), join(parsed.hdr), parsed.group,
    stream.addonName
  ];
  var out = [];
  list.forEach(function (c) {
    if (c == null) return;
    var n = ktTrim(normalizeWs(String(c)));
    if (n === '') return;
    if (out.indexOf(n) < 0) out.push(n);
  });
  return out.length <= 1 ? out : out.concat([out.join(' ')]);
}

// StreamBadgeMatcher.matchedBadges(candidates, filters)
function matchedBadges(candidates, filters) {
  if (filters.length === 0 || candidates.length === 0) return [];
  var normalized = candidates.map(normalizeWs);
  var keys = {}, out = [];
  filters.forEach(function (f) {
    if (matchesAnyCandidate(f, normalized) && !keys[f.dedupeKey]) { keys[f.dedupeKey] = 1; out.push(f); }
  });
  return out;
}
// StreamBadgeMatcher.matchedBadgesPooled (seznam streamu) - kandidati se znovu nenormalizuji
function matchedBadgesPooled(stream, filters, nuvioVersion) {
  var candidates = badgeMatchCandidates(stream, nuvioVersion);
  if (filters.length === 0 || candidates.length === 0) return [];
  var keys = {}, out = [];
  filters.forEach(function (f) {
    if (matchesAnyCandidate(f, candidates) && !keys[f.dedupeKey]) { keys[f.dedupeKey] = 1; out.push(f); }
  });
  return out;
}

// ------------------------------------------------------------------ Nuvio: prehravac
function playbackMatchText(info, languages) {
  var t = [];
  function addAll(a) { a.forEach(function (x) { t.push(x); }); }
  if (info.videoWidth != null && info.videoHeight != null) {
    var w = info.videoWidth, h = info.videoHeight;
    if (w >= 3800 || h >= 2100) addAll(['2160p', '4K', 'UHD']);
    else if (w >= 2500 || h >= 1400) addAll(['1440p', '2K']);
    else if (w >= 1900 || h >= 1000) addAll(['1080p', 'FHD']);
    else if (w >= 1260 || h >= 700) addAll(['720p']);
    else addAll([h + 'p', 'SD']);
  }
  var vc = info.videoCodec == null ? null : String(info.videoCodec).toUpperCase();
  if (vc === 'HEVC') addAll(['HEVC', 'H.265', 'H265', 'x265']);
  else if (vc === 'AVC') addAll(['AVC', 'H.264', 'H264', 'x264']);
  else if (vc != null) t.push(info.videoCodec);
  var hdr = info.hdr || [];
  if (hdr.indexOf('DV') >= 0) addAll(['DV', 'DoVi', 'Dolby Vision']);
  if (hdr.indexOf('HDR10') >= 0) addAll(['HDR', 'HDR10']);
  if (hdr.indexOf('HLG') >= 0) addAll(['HDR', 'HLG']);
  var bd = info.bitDepth != null ? info.bitDepth : (hdr.length > 0 ? 10 : null);
  if (bd != null) t.push(bd + 'bit');
  if (info.audioCodec != null) {
    var label = String(info.audioCodec).toUpperCase();
    var profiles = (info.audioProfiles || []).map(function (p) { return String(p).toUpperCase(); });
    function anyP(s) { return profiles.some(function (p) { return p.indexOf(s) >= 0; }); }
    if (label.indexOf('E-AC-3') === 0) addAll(['DD+', 'DDP', 'EAC3']);
    else if (label === 'AC-3') addAll(['DD', 'AC3']);
    else if (label === 'AC-4') addAll(['AC-4', 'AC4']);
    else if (label.indexOf('DTS') === 0) {
      t.push('DTS');
      if (label.indexOf('HD') >= 0 || anyP('DTS-HD')) t.push('DTS-HD');
      if (anyP('MA')) t.push('DTS-HD MA');
      if (anyP('DTS:X')) t.push('DTS:X');
    } else t.push(info.audioCodec);
    if (/JOC$/.test(label) || anyP('ATMOS')) t.push('Atmos');
  }
  var ch = { 1: '1.0', 2: '2.0', 6: '5.1', 8: '7.1' }[info.audioChannels];
  if (ch) t.push(ch);
  addAll(languages || []);
  var seen = [], out = [];
  t.forEach(function (x) { if (seen.indexOf(x) < 0) { seen.push(x); out.push(x); } });
  return out.join(' ');
}

function refinePlaybackText(decoderText, metadata) {
  if (decoderText.trim() === '' || metadata.length === 0) return decoderText;
  var joined = metadata.join(' '), lower = joined.toLowerCase(), extra = [];
  var hasEac3 = decoderText.indexOf('DD+') >= 0 || decoderText.indexOf('DDP') >= 0 || decoderText.indexOf('EAC3') >= 0 || decoderText.indexOf('TrueHD') >= 0;
  if (hasEac3 && decoderText.indexOf('Atmos') < 0 && lower.indexOf('atmos') >= 0) extra.push('Atmos');
  if (decoderText.indexOf('DTS-HD') >= 0 && decoderText.indexOf('DTS-HD MA') < 0 && Pattern.compile('(?i)dts-?hd[ ._-]?ma\\b|master[ ._-]?audio').matcher(joined).find()) extra.push('DTS-HD MA');
  if (decoderText.indexOf('DTS') >= 0 && decoderText.indexOf('DTS:X') < 0 && Pattern.compile('(?i)\\bdts[ ._:-]?x\\b').matcher(joined).find()) extra.push('DTS:X');
  if (decoderText.indexOf('HDR10') >= 0 && decoderText.indexOf('HDR10+') < 0 && Pattern.compile('(?i)\\bhdr10\\+').matcher(joined).find()) extra.push('HDR10+');
  return extra.length === 0 ? decoderText : decoderText + ' ' + extra.join(' ');
}

// StreamBadgeMatcher.matchedPlayerBadges + PlayerBadges.rememberPlayerBadges
function matchedPlayerBadges(player, filters) {
  var meta = [];
  [player.streamFilename, player.streamName].forEach(function (m) {
    if (m != null && ktTrim(String(m)) !== '') meta.push(ktTrim(String(m)));
  });
  var text = player.playbackText != null ? player.playbackText : playbackMatchText(player.info || {}, player.languages || []);
  var playbackCandidate = refinePlaybackText(text, meta);
  if (ktTrim(playbackCandidate) === '') playbackCandidate = null;
  var playback = playbackCandidate == null ? null : normalizeWs(playbackCandidate);
  var metaN = meta.map(normalizeWs);
  var hits = filters.map(function (f) { return playback != null && matchesCandidate(f, playback); });
  var covered = {};
  filters.forEach(function (f, i) { if (hits[i] && f.groupId !== '') covered[f.groupId] = 1; });
  var keys = {}, out = [];
  filters.forEach(function (f, i) {
    var hit = hits[i] || ((f.groupId === '' || !covered[f.groupId]) && matchesAnyCandidate(f, metaN));
    if (hit && !keys[f.dedupeKey]) { keys[f.dedupeKey] = 1; out.push(f); }
  });
  return { badges: out.filter(function (f) { return f.imageURL !== ''; }), playbackCandidate: playbackCandidate };
}

// ------------------------------------------------------------------ testovaci varianty
var LANG_GROUPS = { 'cz-audio': 1, 'en-audio': 1, 'cz-subtitles': 1 };
function scopeFilter(scope) {
  return function (f) {
    if (scope === 'lang') return !!LANG_GROUPS[f.groupId];
    if (scope === 'video') return !LANG_GROUPS[f.groupId];
    return true;
  };
}
function names(badges) { return badges.map(function (f) { return f.name; }).sort(); }
function sameSet(a, b) { return a.length === b.length && a.join('\u0001') === b.join('\u0001'); }

function variantsFor(c) {
  var v = [];
  if (c.player) { v.push({ kind: 'player', player: c.player }, { kind: 'player-icu', player: c.player, norm: 'icu' }); return v; }
  if (c.stream) { v.push({ kind: 'stream', stream: c.stream }, { kind: 'stream-icu', stream: c.stream, norm: 'icu' }); return v; }
  var text = c.text;
  // Varianta "title" pridava name 'Addon 4K' (realisticky nazev addonu), coz u video pripadu meni rozliseni.
  var only = c.variants || (c.scope === 'video' ? ['description', 'filename', 'lines', 'raw'] : ['description', 'title', 'lines', 'raw']);
  if (only.indexOf('description') >= 0) {
    v.push({ kind: 'description', stream: { description: text } });
    v.push({ kind: 'description-icu', stream: { description: text }, norm: 'icu' });
  }
  if (only.indexOf('title') >= 0) v.push({ kind: 'title', stream: { name: 'Addon 4K', title: text, addonName: 'Formix Test Addon' } });
  if (only.indexOf('filename') >= 0) v.push({ kind: 'filename', stream: { behaviorHints: { filename: text } } });
  if (only.indexOf('lines') >= 0 && text.indexOf('\n') >= 0) {
    var lines = text.split('\n');
    v.push({ kind: 'lines-as-fields', stream: { name: lines[0], title: lines[1], description: lines.slice(2).join('\n') || null } });
  }
  // "raw" v souborech pripadu = jediny kandidat predany do matchedBadges (normalizuje se jako v Nuvio, nejde o surovy text).
  if (only.indexOf('raw') >= 0) v.push({ kind: 'single-candidate', candidates: [text] });
  return v;
}

function runVariant(variant, filters, nuvioVersion) {
  NORM_MODE = variant.norm || 'jvm';
  try { return runVariantInner(variant, filters, nuvioVersion); } finally { NORM_MODE = 'jvm'; }
}
function runVariantInner(variant, filters, nuvioVersion) {
  if (variant.player) return matchedPlayerBadges(variant.player, filters).badges;
  if (variant.candidates) return matchedBadges(variant.candidates, filters);
  var pooled = matchedBadgesPooled(variant.stream, filters, nuvioVersion);
  var listed = matchedBadges(badgeMatchCandidates(variant.stream, nuvioVersion), filters);
  if (!sameSet(names(pooled), names(listed))) throw new Error('pooled != list pipeline');
  return pooled;
}

// ------------------------------------------------------------------ video parita s v1
// U kazdeho pripadu a kazde varianty musi byt video stitky (rozliseni, HDR/DV/SDR, zdroj) totozne s v1,
// pokud pripad neuvadi zamernou zmenu "videoChange". Jazykove zmeny tak nemohou rozbit video chovani.
function videoParity(cases, newFilters, baseFilters, nuvioVersion) {
  var video = scopeFilter('video'), diffs = [], checked = 0;
  var videoNames = {};
  newFilters.filter(video).forEach(function (f) { videoNames[f.name] = 1; });
  cases.forEach(function (c) {
    var expVideo = (c.expect || []).filter(function (n) { return videoNames[n]; }).sort();
    variantsFor(c).forEach(function (v) {
      var a = names(runVariant(v, newFilters, nuvioVersion).filter(video));
      var b = names(runVariant(v, baseFilters, nuvioVersion).filter(video));
      checked++;
      // Povoleno jen tehdy, kdyz pripad deklaruje zamernou zmenu (videoChange) a v2 vrati presne ocekavanou video mnozinu.
      if (!sameSet(a, b)) diffs.push({ id: c.id, variant: v.kind, v2: a, v1: b, allowed: !!c.videoChange && (sameSet(a, expVideo) || (c.status === 'known-limitation' && !!c.limitation)), change: c.videoChange || null });
    });
  });
  return { checked: checked, diffs: diffs };
}

// ------------------------------------------------------------------ vykon
function perfSuite(filters) {
  var r = [];
  function timeIt(label, stream, reps, kind) {
    var worst = 0, total = 0;
    filters.forEach(function (f) { f.nanos = 0; f.calls = 0; });
    for (var i = 0; i < reps; i++) {
      var t0 = nanos();
      matchedBadgesPooled(stream, filters, 'dev');
      var dt = nanos() - t0; total += dt; if (dt > worst) worst = dt;
    }
    var top = filters.slice().sort(function (a, b) { return b.nanos - a.nanos; }).slice(0, 4)
      .map(function (f) { return { id: f.id, avgMs: +(f.nanos / reps / 1e6).toFixed(3) }; });
    r.push({ label: label, kind: kind || 'adversarial', reps: reps, avgMs: total / reps / 1e6, worstMs: worst / 1e6, slowestFilters: top });
  }
  function rep(s, n) { var o = ''; for (var i = 0; i < n; i++) o += s; return o; }
  var typical = {
    name: 'Formix 4K',
    title: 'Movie.2023.2160p.UHD.BluRay.REMUX.HDR.DV.HEVC.CZ.DTS-HD.MA.5.1.EN.TrueHD.Atmos.7.1-GRP',
    description: '\uD83C\uDFA7 \uD83C\uDDE8\uD83C\uDDFF 5.1 | \uD83C\uDDEC\uD83C\uDDE7 7.1 \uD83D\uDCAC \uD83C\uDDE8\uD83C\uDDFF \uD83C\uDDEC\uD83C\uDDE7\n\uD83D\uDCE6 58.3 GB \u2699\uFE0F Formix',
    behaviorHints: { filename: 'Movie.2023.2160p.UHD.BluRay.REMUX.HDR.DV.HEVC.CZ.DTS-HD.MA.5.1.EN.TrueHD.Atmos.7.1-GRP.mkv', bingeGroup: 'formix|2160p|remux' },
    addonName: 'Formix Test Addon'
  };
  for (var w = 0; w < 50; w++) matchedBadgesPooled(typical, filters, 'dev'); // JIT warm-up
  timeIt('typicky stream (6 poli + spojeny kandidat)', typical, 500, 'typical');
  timeIt('dlouhy popis 10 kB (opakovany realisticky text)', { description: rep('Audio: CZ 5.1, EN 7.1 / Subtitles: CZ, EN | 2160p HDR | ', 180) }, 20, 'long');
  timeIt('adversarial: 4000x "audio "', { description: rep('audio ', 4000) }, 5);
  timeIt('adversarial: 3000x "CZ " bez kanalu', { description: rep('CZ ', 3000) }, 5);
  timeIt('adversarial: "Subtitles: " + 2000 jazyku', { description: 'Subtitles: ' + rep('EN, DE, ', 1000) + 'CZ' }, 5);
  timeIt('adversarial: 3000x "CZ DD+ DTS " bez kanalu', { description: 'Audio: ' + rep('CZ DD+ DTS ', 3000) }, 5);
  timeIt('adversarial: 20 kB nahodne ASCII', { description: (function () { var s = '', x = 12345; for (var i = 0; i < 20000; i++) { x = (x * 1103515245 + 12345) & 0x7fffffff; s += String.fromCharCode(32 + (x % 95)); } return s; })() }, 5);
  timeIt('bingeGroup 1024 znaku', { behaviorHints: { bingeGroup: rep('cz|en|5.1|', 102) + 'abcd' } }, 20, 'long');
  return r;
}

// Skalovani: stejny vstup v delkach n, 2n, 4n. Linearni algoritmus ~2x na zdvojnasobeni, kvadraticky ~4x.
// Brana nezavisla na stroji: kazdy pomer zdvojnasobeni <= SCALE_RATIO_MAX.
function scalingSuite(filters) {
  function rep(s, n) { var o = ''; for (var i = 0; i < n; i++) o += s; return o; }
  function rnd(n) { var s = '', x = 777; for (var i = 0; i < n; i++) { x = (x * 1103515245 + 12345) & 0x7fffffff; s += String.fromCharCode(32 + (x % 95)); } return s; }
  function median(a) { a = a.slice().sort(function (x, y) { return x - y; }); return a[a.length >> 1]; }
  var inputs = [
    { label: '"audio "', make: function (k) { return rep('audio ', 1000 * k); } },
    { label: '"CZ " bez kanalu', make: function (k) { return rep('CZ ', 1000 * k); } },
    { label: '"Audio: " + "CZ DD+ DTS "', make: function (k) { return 'Audio: ' + rep('CZ DD+ DTS ', 500 * k); } },
    { label: '"Subtitles: " + seznam jazyku', make: function (k) { return 'Subtitles: ' + rep('EN, DE, ', 400 * k) + 'CZ'; } },
    { label: 'nahodne ASCII', make: function (k) { return rnd(2500 * k); } },
    { label: '"WEB__________ "', make: function (k) { return rep('WEB__________ ', 250 * k); } }
  ];
  var out = [];
  inputs.forEach(function (inp) {
    var sizes = [1, 2, 4], times = [];
    for (var w = 0; w < 3; w++) matchedBadgesPooled({ description: inp.make(1) }, filters, 'dev');
    sizes.forEach(function (k) {
      var text = inp.make(k), runs = [];
      for (var i = 0; i < 5; i++) { var t0 = nanos(); matchedBadgesPooled({ description: text }, filters, 'dev'); runs.push((nanos() - t0) / 1e6); }
      times.push({ chars: text.length, medianMs: median(runs) });
    });
    out.push({ label: inp.label, points: times, ratios: [times[1].medianMs / times[0].medianMs, times[2].medianMs / times[1].medianMs] });
  });
  return out;
}

// ------------------------------------------------------------------ hlavni beh
function parseArgs(a) {
  var o = { configs: [], cases: [], out: null, nuvio: 'dev', perf: true, baseline: null, label: null, advLimitMs: 500, dumpIcu: null };
  for (var i = 0; i < a.length; i++) {
    if (a[i] === '--config') o.configs.push(a[++i]);
    else if (a[i] === '--baseline') o.baseline = a[++i];
    else if (a[i] === '--cases') o.cases.push(a[++i]);
    else if (a[i] === '--dump-icu') o.dumpIcu = a[++i];
    else if (a[i] === '--out') o.out = a[++i];
    else if (a[i] === '--nuvio') o.nuvio = a[++i];
    else if (a[i] === '--no-perf') o.perf = false;
    else if (a[i] === '--perf-only') { o.perf = true; o.perfOnly = true; }
    else if (a[i] === '--adv-limit-ms') o.advLimitMs = +a[++i];
  }
  if (o.cases.length === 0) o.cases.push('tests/cases');
  return o;
}

// --cases prijima adresar (vsechny *.json) i jednotlivy soubor; lze opakovat.
function loadCases(paths) {
  var all = [], files = [];
  paths.forEach(function (p) {
    if (Files.isDirectory(Paths.get(p))) listJson(p).forEach(function (f) { files.push(f); });
    else files.push(p);
  });
  files.forEach(function (file) {
    var doc = JSON.parse(readText(file));
    (doc.cases || doc).forEach(function (c) {
      c.file = String(Paths.get(file).getFileName());
      all.push(c);
    });
  });
  return all;
}

function evaluate(configPath, cases, nuvioVersion) {
  var imp = parseImport('https://example.invalid/' + configPath, readText(configPath));
  var comp = compileImport(imp);
  var res = { config: configPath, filterCount: imp.filters.length, compiled: comp.filters.length, compileErrors: comp.errors, results: [] };
  cases.forEach(function (c) {
    var exp = ((c.expectByNuvio && c.expectByNuvio[nuvioVersion]) || c.expect || []).slice().sort();
    var vr = [];
    var ok = true;
    variantsFor(c).forEach(function (v) {
      var got;
      try { got = names(runVariant(v, comp.filters, nuvioVersion).filter(scopeFilter(c.scope || 'all'))); }
      catch (e) { got = ['<ERROR ' + e + '>']; }
      var pass = sameSet(got, exp);
      if (!pass) ok = false;
      vr.push({ variant: v.kind, got: got, pass: pass });
    });
    var status = c.status || 'required';
    // Zdokumentovany limit bez technickeho zduvodneni se nepocita jako limit, ale jako chyba.
    if (status === 'known-limitation' && !c.limitation) status = 'required';
    res.results.push({ id: c.id, file: c.file, category: c.category || '', expect: exp, pass: ok, variants: vr, status: status });
  });
  res.filterTiming = comp.filters.map(function (f) { return { id: f.id, calls: f.calls, totalMs: f.nanos / 1e6 }; });
  res.filters = comp.filters;
  return res;
}

// Pro overeni v ICU (tools/icu-check.*): kandidati kazde varianty seznamu streamu po normalizaci + vysledek JVM.
function dumpForIcu(path, cases, filters, nuvioVersion) {
  var rows = [];
  cases.forEach(function (c) {
    variantsFor(c).forEach(function (v) {
      if (v.player) return;
      NORM_MODE = v.norm || 'jvm';
      try {
        var cands = v.candidates ? v.candidates.map(normalizeWs) : badgeMatchCandidates(v.stream, nuvioVersion);
        var got = names(runVariantInner(v, filters, nuvioVersion));
        rows.push({ id: c.id, variant: v.kind, candidates: cands, jvm: got });
      } finally { NORM_MODE = 'jvm'; }
    });
  });
  // Adversarial vstupy vykonove sady: v ICU se nesmi objevit chyba (napr. U_REGEX_STACK_OVERFLOW) a vysledek = JVM.
  function rep(s, n) { var o = ''; for (var i = 0; i < n; i++) o += s; return o; }
  var rnd = (function () { var s = '', x = 12345; for (var i = 0; i < 20000; i++) { x = (x * 1103515245 + 12345) & 0x7fffffff; s += String.fromCharCode(32 + (x % 95)); } return s; })();
  [['adv-audio', rep('audio ', 4000)], ['adv-cz', rep('CZ ', 3000)], ['adv-subs', 'Subtitles: ' + rep('EN, DE, ', 1000) + 'CZ'],
   ['adv-codec', 'Audio: ' + rep('CZ DD+ DTS ', 3000)], ['adv-random', rnd], ['adv-long', rep('Audio: CZ 5.1, EN 7.1 / Subtitles: CZ, EN | 2160p HDR | ', 180)],
   ['adv-binge', rep('cz|en|5.1|', 102) + 'abcd']].forEach(function (a) {
    var st = { description: a[1] };
    rows.push({ id: a[0], variant: 'adversarial', candidates: badgeMatchCandidates(st, nuvioVersion),
      jvm: names(runVariantInner({ kind: 'adversarial', stream: st }, filters, nuvioVersion)) });
  });
  writeText(path, JSON.stringify(rows));
  print('  ICU dump: ' + rows.length + ' variant -> ' + path);
}

function main(argv) {
  var o = parseArgs(argv);
  // --perf-only: jen vykonova sada (bez pripadu spravnosti a video parity) – samostatny pomaly beh.
  var cases = o.perfOnly ? [] : loadCases(o.cases);
  var javaInfo = System.getProperty('java.vendor') + ' ' + System.getProperty('java.version') + ' (' + System.getProperty('java.vm.name') + ')';
  print('FORMIX Nuvio harness | Java ' + javaInfo + ' | Nuvio pipeline ' + o.nuvio + ' | ' + cases.length + ' pripadu');
  var report = { java: javaInfo, nuvio: o.nuvio, generatedCases: cases.length, configs: [] };
  var exitCode = 0, primaryFilters = null;
  // Brany vykonu (vse na jeden stream = vsech 23 filtru, vsechny kandidaty):
  //  * nepratelske vstupy (>= 20 kB): nejhorsi cas <= ADV_LIMIT_MS (zavisi na stroji, volba --adv-limit-ms)
  //    a prumer <= ADV_RATIO x v1 (nezavisle na stroji, pokud je --baseline),
  //  * typicky stream: prumer <= TYPICAL_RATIO x v1 (pokud je --baseline), jinak <= TYPICAL_LIMIT_MS.
  var ADV_LIMIT_MS = o.advLimitMs, ADV_RATIO = 0.25, TYPICAL_LIMIT_MS = 3, TYPICAL_RATIO = 2.0;
  var basePerf = null, SCALE_RATIO_MAX = 3.0;
  // Baseline v1 se meri JEDNOU; stejny vzorek slouzi branam i reportu.
  if (o.baseline && o.perf) { var bpre = evaluate(o.baseline, [], o.nuvio); basePerf = perfSuite(bpre.filters); }
  o.configs.forEach(function (cfg) {
    var r = evaluate(cfg, cases, o.nuvio);
    var passed = 0, failed = [], known = 0;
    r.results.forEach(function (x) {
      if (x.pass) passed++;
      else if (x.status === 'known-limitation') known++;
      else failed.push(x);
    });
    print('\n== ' + cfg + ': ' + r.compiled + '/' + r.filterCount + ' filtru zkompilovano');
    r.compileErrors.forEach(function (e) { print('  COMPILE ERROR ' + e.id + ': ' + e.error); exitCode = 1; });
    print('  PASS ' + passed + ' / ' + r.results.length + '   FAIL ' + failed.length + '   (neshoda u zdokumentovanych limitu: ' + known + ')');
    failed.slice(0, 60).forEach(function (x) {
      var bad = x.variants.filter(function (v) { return !v.pass; })[0];
      print('  FAIL ' + x.id + ' [' + bad.variant + '] ocekavano {' + x.expect.join(', ') + '} dostal {' + bad.got.join(', ') + '}');
    });
    if (failed.length > 60) print('  ... a dalsich ' + (failed.length - 60));
    if (failed.length > 0 || r.compileErrors.length > 0) exitCode = 1;
    var entry = { config: cfg, compiled: r.compiled, filterCount: r.filterCount, compileErrors: r.compileErrors,
      passed: passed, failed: failed.length, knownLimitationMismatches: known, total: r.results.length, results: r.results };
    if (o.perf) {
      entry.perf = perfSuite(r.filters);
      entry.perf.forEach(function (p) { print('  PERF ' + p.label + ': prumer ' + p.avgMs.toFixed(3) + ' ms, nejhorsi ' + p.worstMs.toFixed(3) + ' ms  | ' + p.slowestFilters.map(function (t) { return t.id + ' ' + t.avgMs; }).join(', ')); });
          }
    if (o.perf) entry.perf.forEach(function (p, i) {
      var b = basePerf ? basePerf[i] : null, bad = null;
      if (p.kind === 'adversarial' && p.worstMs > ADV_LIMIT_MS) bad = 'nejhorsi ' + p.worstMs.toFixed(1) + ' ms > ' + ADV_LIMIT_MS + ' ms';
      if (p.kind === 'adversarial' && b && p.avgMs > ADV_RATIO * b.avgMs) bad = 'prumer > ' + ADV_RATIO + 'x v1 (' + b.avgMs.toFixed(1) + ' ms)';
      if (p.kind === 'typical' && b && p.avgMs > TYPICAL_RATIO * b.avgMs) bad = 'prumer > ' + TYPICAL_RATIO + 'x v1 (' + b.avgMs.toFixed(3) + ' ms)';
      if (p.kind === 'typical' && !b && p.avgMs > TYPICAL_LIMIT_MS) bad = 'prumer > ' + TYPICAL_LIMIT_MS + ' ms';
      p.ratioToV1 = b ? +(p.avgMs / b.avgMs).toFixed(3) : null;
      if (bad) { print('  PERF FAIL ' + p.label + ': ' + bad); exitCode = 1; }
    });
    if (o.perf) {
      entry.scaling = scalingSuite(r.filters);
      entry.scaling.forEach(function (sc) {
        var worst = Math.max(sc.ratios[0], sc.ratios[1]);
        print('  SCALE ' + sc.label + ': ' + sc.points.map(function (p) { return p.chars + ' zn ' + p.medianMs.toFixed(2) + ' ms'; }).join(' -> ') + ' | pomery ' + sc.ratios.map(function (x) { return x.toFixed(2); }).join(', '));
        if (worst > SCALE_RATIO_MAX) { print('  PERF FAIL skalovani ' + sc.label + ': pomer ' + worst.toFixed(2) + ' > ' + SCALE_RATIO_MAX); exitCode = 1; }
      });
    }
    if (o.dumpIcu) dumpForIcu(o.dumpIcu, cases, r.filters, o.nuvio);
    if (primaryFilters == null) primaryFilters = r.filters;
    report.configs.push(entry);
  });
  if (o.baseline) {
    // Baseline (v1) se vyhodnocuje informativne - jeho selhani nejsou chybou behu.
    var b = evaluate(o.baseline, cases, o.nuvio);
    var bp = b.results.filter(function (x) { return x.pass; }).length;
    print('\n== BASELINE ' + o.baseline + ': PASS ' + bp + ' / ' + b.results.length + ' (informativni)');
    report.baseline = { config: o.baseline, passed: bp, total: b.results.length,
      results: b.results.map(function (x) { return { id: x.id, pass: x.pass, got: x.variants[0].got }; }) };
    var par = videoParity(cases, primaryFilters, b.filters, o.nuvio);
    var unexpected = par.diffs.filter(function (d) { return !d.allowed; });
    print('  VIDEO PARITA v2 vs v1: ' + par.checked + ' variant, rozdilu ' + par.diffs.length + ' (zamernych ' + (par.diffs.length - unexpected.length) + ', NEOCEKAVANYCH ' + unexpected.length + ')');
    unexpected.slice(0, 30).forEach(function (d) { print('  PARITY FAIL ' + d.id + ' [' + d.variant + '] v2 {' + d.v2.join(', ') + '} v1 {' + d.v1.join(', ') + '}'); });
    if (unexpected.length > 0) exitCode = 1;
    report.videoParity = par;
    if (o.perf) {
      report.baseline.perf = basePerf;
      report.baseline.perf.forEach(function (p) { print('  PERF ' + p.label + ': prumer ' + p.avgMs.toFixed(3) + ' ms, nejhorsi ' + p.worstMs.toFixed(3) + ' ms  | ' + p.slowestFilters.map(function (t) { return t.id + ' ' + t.avgMs; }).join(', ')); });
    }
  }
  report.exitCode = exitCode;
  if (o.out) { writeText(o.out, JSON.stringify(report, null, 1)); print('\nReport: ' + o.out); }
  print(exitCode === 0 ? '\nVYSLEDEK: PASS' : '\nVYSLEDEK: FAIL');
  return exitCode;
}

var __args = (typeof arguments !== 'undefined') ? Array.prototype.slice.call(arguments) : [];
var __code = main(__args);
if (__code !== 0) System.exit(__code);
