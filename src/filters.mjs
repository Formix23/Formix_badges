// Definice 23 filtrů FORMIX Badges 2.0 (pořadí, ID, skupiny a názvy jsou zachovány z v1).
import {
  audioChannelPattern,
  audioGenericPattern,
  czSubtitlePattern,
} from './language-rules.mjs';

/**
 * Video pravidla v1 se přebírají beze změny z baseline (commit 5390b67) a mění se pouze
 * explicitně vyjmenovanými, zdokumentovanými a otestovanými úpravami níže.
 * Každá úprava musí v baseline vzoru najít alespoň jeden výskyt, jinak build selže.
 */
export const VIDEO_CHANGES = [
  {
    id: 'V1-brrip',
    why: 'BRRip je rip z Blu-ray stejně jako BDRip (v1 ho nerozpoznala vůbec). Přidáno do Blu-ray Disc a do všech vylučovacích seznamů nižších zdrojů, aby priorita zdrojů zůstala stejná.',
    filters: ['blu-ray-disc', 'webdl', 'webrip', 'hdtv', 'dvd-rip', 'kinorip'],
    from: String.raw`bd[\s._-]*rip|`,
    to: String.raw`bd[\s._-]*rip|br[\s._-]*rip|`,
  },
  {
    id: 'V2-cam-ts',
    why: 'Samostatné scénové značky CAM/HDTS/TS/TC/HDTC/TELESYNC/TELECINE jen velkými písmeny a ohraničené tečkou/mezerou/podtržítkem/závorkou na obou stranách. ' +
      'beta.2 (audit A4): větev je UVNITŘ původní alternace KINO RIP, takže ji stejně jako „camrip“ vyřadí vyšší zdroj (REMUX, Blu-ray, WEB-DL, WEBRip, HDTV, DVD RIP) ' +
      'kdekoli v kandidátovi; transportní kontejnery MPEG-TS / MPEG_TS / M2TS a přípona „.ts“ (i „.TS“ na konci) varování nespustí.',
    filters: ['kinorip'],
    edits: [
      {
        from: String.raw`[\s\S]*\b(?:kino[\s._-]*rip|`,
        to: String.raw`[\s\S]*(?:(?<=[\s._\[(])(?<!mpeg[\s._-])(?-i:CAM|HDTS|TS|TC|HDTC|TELESYNC|TELECINE)(?=[\s._\])])|\b(?:kino[\s._-]*rip|`,
      },
      { from: String.raw`|tc[\s._-]*rip)\b`, to: String.raw`|tc[\s._-]*rip)\b)` },
    ],
  },
  {
    id: 'V3-perf-anchor',
    why: 'Výkon: větev pro víceřádkové názvy hellspy/prehrajto v 4K/1080p/720p začínala „(?=[\\s\\S]*\\n)“ a Java ji zkoušela na každé pozici → kvadratická složitost (20 kB vstup = sekundy i ve v1). Ukotvení na \\A je u 1080p/720p přesně ekvivalentní (celý vzor je ukotven a vnější negace pokrývá vnitřní) a u 4K ekvivalentní pro všechny vstupy bez znaku \\n – Nuvio před porovnáním mění každé \\s+ na mezeru, takže \\n v kandidátovi nikdy není. Ověřeno video paritou proti v1.',
    filters: ['4k-ultra-hd', '1080p-full-hd', '720p-hd'],
    from: String.raw`(?:(?=[\s\S]*\n)(?=[\s\S]*\b(?:hellspy|prehrajto)`,
    to: String.raw`(?:\A(?=[\s\S]*\n)(?=[\s\S]*\b(?:hellspy|prehrajto)`,
  },
];

export const GROUPS = [
  { id: 'cz-audio', name: 'CZ Audio' },
  { id: 'cz-subtitles', name: 'CZ Titulky' },
  { id: 'en-audio', name: 'EN Audio' },
  { id: 'resolution', name: 'Resolution' },
  { id: 'video-tech', name: 'Video Tech' },
  { id: 'source', name: 'Source' },
];

// image: název souboru v Badges/v2/ (PNG generovaný z design/svg).
export const FILTERS = [
  { id: 'cz-20', groupId: 'cz-audio', name: 'CZ 2.0', image: 'cz_2_0', pattern: () => audioChannelPattern('cz', '2.0') },
  { id: 'cz-51', groupId: 'cz-audio', name: 'CZ 5.1', image: 'cz_5_1', pattern: () => audioChannelPattern('cz', '5.1') },
  { id: 'cz-71', groupId: 'cz-audio', name: 'CZ 7.1', image: 'cz_7_1', pattern: () => audioChannelPattern('cz', '7.1') },
  { id: 'cz-generic', groupId: 'cz-audio', name: 'CZ', image: 'cz', pattern: () => audioGenericPattern('cz') },
  { id: 'cz-tit', groupId: 'cz-subtitles', name: 'CZ TIT', image: 'cz_tit', pattern: () => czSubtitlePattern() },
  { id: 'en-20', groupId: 'en-audio', name: 'EN 2.0', image: 'en_2_0', pattern: () => audioChannelPattern('en', '2.0') },
  { id: 'en-51', groupId: 'en-audio', name: 'EN 5.1', image: 'en_5_1', pattern: () => audioChannelPattern('en', '5.1') },
  { id: 'en-71', groupId: 'en-audio', name: 'EN 7.1', image: 'en_7_1', pattern: () => audioChannelPattern('en', '7.1') },
  { id: 'en-generic', groupId: 'en-audio', name: 'EN', image: 'en', pattern: () => audioGenericPattern('en') },
  { id: '4k-ultra-hd', groupId: 'resolution', name: '4K Ultra HD', image: '4k_ultra_hd', video: true },
  { id: '1080p-full-hd', groupId: 'resolution', name: '1080p Full HD', image: '1080p_full_hd', video: true },
  { id: '720p-hd', groupId: 'resolution', name: '720p HD', image: '720p_hd', video: true },
  { id: '480p-sd', groupId: 'resolution', name: '480p SD', image: '480p_sd', video: true },
  { id: 'dolby-vision', groupId: 'video-tech', name: 'Dolby Vision', image: 'dolby_vision', video: true },
  { id: 'hdr', groupId: 'video-tech', name: 'HDR', image: 'hdr', video: true },
  { id: 'sdr', groupId: 'video-tech', name: 'SDR', image: 'sdr', video: true },
  { id: 'remux', groupId: 'source', name: 'REMUX', image: 'remux', video: true },
  { id: 'blu-ray-disc', groupId: 'source', name: 'Blu-ray Disc', image: 'blu_ray_disc', video: true },
  { id: 'webdl', groupId: 'source', name: 'WEB-DL', image: 'web_dl', video: true },
  { id: 'webrip', groupId: 'source', name: 'WEBRip', image: 'webrip', video: true },
  { id: 'hdtv', groupId: 'source', name: 'HDTV', image: 'hdtv', video: true },
  { id: 'dvd-rip', groupId: 'source', name: 'DVD RIP', image: 'dvd_rip', video: true },
  { id: 'kinorip', groupId: 'source', name: 'KINO RIP', image: 'kino_rip', video: true },
];
