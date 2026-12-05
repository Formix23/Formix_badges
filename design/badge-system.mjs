// FORMIX Badges 2.0 – Cinema Premium: reprodukovatelný SVG design systém.
// Všechny tvary (kapsle, ikony, vlajky) jsou původní geometrie tohoto repozitáře.
// Vlajky ČR a UK jsou státní symboly (volné dílo) nakreslené podle jejich geometrických předpisů.
// Písmo: Barlow Semi Condensed (SIL OFL 1.1), design/fonts/.

export const H = 120;            // výška exportu (px) – Nuvio kreslí 16 dp, dekóduje 2× hustoty
export const M = 4;              // průhledný okraj
export const PH = H - 2 * M;     // výška kapsle
export const R = PH / 2;         // plně oblé konce
export const MAX_ASPECT = 5.75;  // Nuvio: šířka obrázku 34–92 dp při výšce 16 dp

export const FONT_FAMILY = 'Barlow Semi Condensed';

/** Barevné akcenty (orientační paleta ze zadání). */
export const ACCENTS = {
  violet: { glow: '#9D4EDD', light: '#D9A6FF', dark: '#6A2BA8' },
  pink: { glow: '#D16BEF', light: '#F4B8FB', dark: '#8E3FB8' },
  gold: { glow: '#F1B95A', light: '#FFE3A3', dark: '#9C6A1E' },
  lavender: { glow: '#8F7BD8', light: '#CFC2F7', dark: '#4E3F8F' },
  silver: { glow: '#8D8A9E', light: '#E4E0EC', dark: '#4C4858' },
  spectrum: { glow: '#B05CE8', light: '#FFD1F4', dark: '#3D6BE0', rainbow: true },
  teal: { glow: '#3FC9C0', light: '#B5F5EE', dark: '#1E7C78' },
  blue: { glow: '#3E8EF0', light: '#B9DAFF', dark: '#1F4E9C' },
  amber: { glow: '#E8964A', light: '#FFD3A8', dark: '#8A4F1A' },
  red: { glow: '#FF3B4E', light: '#FFB3BA', dark: '#A3141F', warning: true },
};

// ------------------------------------------------------------------ ikony (64×64 box)
const S = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';
export const ICONS = {
  speaker: (paint) => `
    <path d="M7 23 h11 l15 -13 v44 l-15 -13 h-11 a3 3 0 0 1 -3 -3 v-12 a3 3 0 0 1 3 -3 z" fill="${paint}"/>
    <path d="M41 23 a13 13 0 0 1 0 18" ${S} stroke="${paint}" stroke-width="5.5"/>
    <path d="M48 15 a24 24 0 0 1 0 34" ${S} stroke="${paint}" stroke-width="5.5"/>`,
  subtitles: (paint) => `
    <path d="M14 8 h36 a10 10 0 0 1 10 10 v22 a10 10 0 0 1 -10 10 h-22 l-11 9 v-9 h-3 a10 10 0 0 1 -10 -10 v-22 a10 10 0 0 1 10 -10 z" ${S} stroke="${paint}" stroke-width="5"/>
    <path d="M15 23 h18 M39 23 h10 M15 35 h10 M31 35 h18" ${S} stroke="${paint}" stroke-width="5"/>`,
  monitor: (paint) => `
    <rect x="5" y="8" width="54" height="37" rx="5" ${S} stroke="${paint}" stroke-width="5"/>
    <path d="M32 45 v9 M21 56 h22" ${S} stroke="${paint}" stroke-width="5"/>`,
  layers: (_paint, ids) => `
    <path d="M32 38 L58 49 L32 60 L6 49 Z" fill="url(#${ids.l3})"/>
    <path d="M32 22 L58 33 L32 44 L6 33 Z" fill="url(#${ids.l2})"/>
    <path d="M32 5 L58 16 L32 27 L6 16 Z" fill="url(#${ids.l1})"/>`,
  layerMono: (paint) => `
    <path d="M32 30 L58 41 L32 52 L6 41 Z" ${S} stroke="${paint}" stroke-width="4.5" opacity="0.55"/>
    <path d="M32 12 L58 23 L32 34 L6 23 Z" fill="${paint}"/>`,
  eye: (paint) => `
    <path d="M4 32 C14 14 50 14 60 32 C50 50 14 50 4 32 Z" ${S} stroke="${paint}" stroke-width="5"/>
    <circle cx="32" cy="32" r="9.5" fill="${paint}"/>`,
  disc: (paint) => `
    <circle cx="32" cy="32" r="26" ${S} stroke="${paint}" stroke-width="5"/>
    <circle cx="32" cy="32" r="7" ${S} stroke="${paint}" stroke-width="5"/>
    <path d="M32 14 a18 18 0 0 1 18 18" ${S} stroke="${paint}" stroke-width="4" opacity="0.6"/>`,
  download: (paint) => `
    <path d="M32 7 v32 M19 27 l13 13 l13 -13" ${S} stroke="${paint}" stroke-width="5.5"/>
    <path d="M9 45 v9 h46 v-9" ${S} stroke="${paint}" stroke-width="5.5"/>`,
  globe: (paint) => `
    <circle cx="32" cy="32" r="26" ${S} stroke="${paint}" stroke-width="5"/>
    <path d="M6 32 h52 M32 6 c-14 14 -14 38 0 52 M32 6 c14 14 14 38 0 52" ${S} stroke="${paint}" stroke-width="4"/>`,
  tv: (paint) => `
    <rect x="5" y="20" width="54" height="36" rx="6" ${S} stroke="${paint}" stroke-width="5"/>
    <path d="M21 6 l11 12 l11 -12" ${S} stroke="${paint}" stroke-width="5"/>`,
  film: (paint) => `
    <rect x="9" y="5" width="46" height="54" rx="5" ${S} stroke="${paint}" stroke-width="5"/>
    <path d="M20 5 v54 M44 5 v54" ${S} stroke="${paint}" stroke-width="3.5"/>
    <path d="M9 18 h11 M9 32 h11 M9 46 h11 M44 18 h11 M44 32 h11 M44 46 h11" ${S} stroke="${paint}" stroke-width="3.5"/>`,
  warning: (paint) => `
    <path d="M32 6 L60 56 H4 Z" ${S} stroke="${paint}" stroke-width="5.5"/>
    <path d="M32 24 v15" ${S} stroke="${paint}" stroke-width="6"/>
    <circle cx="32" cy="48" r="3.6" fill="${paint}"/>`,
};

// ------------------------------------------------------------------ vlajky (výška 112, bez deformace)
export const FLAGS = {
  // ČR: poměr 2:3, bílý a červený pruh, modrý klín do poloviny délky.
  cz: (h) => {
    const w = h * 1.5;
    return { w, svg: `
      <rect x="0" y="0" width="${w}" height="${h / 2}" fill="#FFFFFF"/>
      <rect x="0" y="${h / 2}" width="${w}" height="${h / 2}" fill="#D7141A"/>
      <path d="M0 0 L${w / 2} ${h / 2} L0 ${h} Z" fill="#11457E"/>` };
  },
  // UK: poměr 1:2, konstrukce 60×30.
  uk: (h) => {
    const k = h / 30, w = 60 * k;
    return { w, svg: `
      <g transform="scale(${k})">
        <clipPath id="ukT"><path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z"/></clipPath>
        <rect width="60" height="30" fill="#012169"/>
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#FFFFFF" stroke-width="6"/>
        <path d="M0,0 L60,30 M60,0 L0,30" clip-path="url(#ukT)" stroke="#C8102E" stroke-width="4"/>
        <path d="M30,0 v30 M0,15 h60" stroke="#FFFFFF" stroke-width="10"/>
        <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" stroke-width="6"/>
      </g>` };
  },
};

const pill = (x, y, w, h) => {
  const r = h / 2;
  return `M${x + r} ${y} H${x + w - r} A${r} ${r} 0 0 1 ${x + w - r} ${y + h} H${x + r} A${r} ${r} 0 0 1 ${x + r} ${y} Z`;
};

/**
 * Sestaví SVG jednoho štítku.
 * spec: { key, text, accent, icon?, flag?, textScale? }
 * textW: změřená šířka textu (px) při velikosti fontSize.
 */
export function badgeSvg(spec, textW) {
  const a = ACCENTS[spec.accent];
  const fontSize = 76 * (spec.textScale ?? 1);
  const id = (n) => `${spec.key}-${n}`;
  const flag = spec.flag ? FLAGS[spec.flag](PH) : null;

  // Rozložení: [ikona / vlajka+reproduktor] | [text]
  const iconZone = flag ? 150 : 104;
  const iconCx = flag ? M + 128 : M + 56;
  const divX = M + iconZone + (flag ? 18 : 6);
  const textX = divX + 22;
  const padR = 46;
  const W = Math.ceil(textX + textW + padR + M);
  const pw = W - 2 * M;
  if (W / H > MAX_ASPECT) throw new Error(`${spec.key}: poměr ${(W / H).toFixed(2)} > ${MAX_ASPECT}`);

  const body = pill(M, M, pw, PH);
  const inner = pill(M + 6, M + 6, pw - 12, PH - 12);
  const gloss = pill(M + 14, M + 7, pw - 28, PH * 0.4);
  const baseline = H / 2 + fontSize * 0.35;
  const iconPaint = spec.iconPaint === 'accent' ? `url(#${id('acc')})` : `url(#${id('metal')})`;

  const rimStops = a.rainbow
    ? `<stop offset="0" stop-color="#FF8AD8"/><stop offset="0.3" stop-color="#FFC46B"/><stop offset="0.55" stop-color="#7DE3B5"/><stop offset="0.8" stop-color="#6FA8FF"/><stop offset="1" stop-color="#B27BFF"/>`
    : `<stop offset="0" stop-color="${a.light}"/><stop offset="0.5" stop-color="${a.glow}"/><stop offset="1" stop-color="${a.dark}"/>`;

  const flagSvg = flag ? `
    <g clip-path="url(#${id('flagclip')})">
      <g mask="url(#${id('flagmask')})">
        <g transform="translate(${M + iconZone / 2 - flag.w / 2 + 6} ${M})">${flag.svg}</g>
      </g>
      <rect x="${M}" y="${M}" width="${iconZone + 20}" height="${PH}" fill="url(#${id('flagshade')})"/>
    </g>
    <circle cx="${iconCx}" cy="${H / 2}" r="42" fill="url(#${id('halo')})"/>` : '';

  const iconSize = spec.iconSize ?? (flag ? 58 : 60);
  const iconSvg = spec.icon ? `
    <g transform="translate(${iconCx - iconSize / 2} ${H / 2 - iconSize / 2}) scale(${iconSize / 64})" filter="url(#${id('iconshadow')})">
      ${ICONS[spec.icon](iconPaint, { l1: id('l1'), l2: id('l2'), l3: id('l3') })}
    </g>` : '';

  const textFill = a.warning ? `url(#${id('warntext')})` : spec.goldText ? `url(#${id('goldtext')})` : `url(#${id('text')})`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="${id('body')}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2B1942"/><stop offset="0.48" stop-color="#140B22"/><stop offset="1" stop-color="#0C0816"/>
    </linearGradient>
    <linearGradient id="${id('chrome')}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFFFFF"/><stop offset="0.3" stop-color="#C9C1D3"/><stop offset="0.52" stop-color="#5B5068"/><stop offset="0.78" stop-color="#EDE6F3"/><stop offset="1" stop-color="#8A7F9C"/>
    </linearGradient>
    <linearGradient id="${id('rim')}" x1="0" y1="0" x2="1" y2="1">${rimStops}</linearGradient>
    <linearGradient id="${id('acc')}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${a.light}"/><stop offset="1" stop-color="${a.glow}"/>
    </linearGradient>
    <linearGradient id="${id('gloss')}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.30"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0.02"/>
    </linearGradient>
    <linearGradient id="${id('text')}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFFFFF"/><stop offset="0.46" stop-color="#F1EBF0"/><stop offset="0.56" stop-color="#BDB2C8"/><stop offset="1" stop-color="#ECE5F1"/>
    </linearGradient>
    <linearGradient id="${id('warntext')}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFFFFF"/><stop offset="0.5" stop-color="#FFD9DC"/><stop offset="0.56" stop-color="#FF8F99"/><stop offset="1" stop-color="#FFE3E6"/>
    </linearGradient>
    <linearGradient id="${id('goldtext')}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFF4D6"/><stop offset="0.46" stop-color="#F6D08A"/><stop offset="0.56" stop-color="#C48A2E"/><stop offset="1" stop-color="#FFE2A0"/>
    </linearGradient>
    <linearGradient id="${id('metal')}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFFFFF"/><stop offset="0.5" stop-color="#E4DDEA"/><stop offset="1" stop-color="#A99FB5"/>
    </linearGradient>
    <linearGradient id="${id('divider')}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="0.5" stop-color="#E9E1F0" stop-opacity="0.85"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${id('l1')}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF9BD2"/><stop offset="1" stop-color="#FFC15E"/></linearGradient>
    <linearGradient id="${id('l2')}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D36BFF"/><stop offset="1" stop-color="#FF7AB8"/></linearGradient>
    <linearGradient id="${id('l3')}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4FB2FF"/><stop offset="1" stop-color="#8A5CFF"/></linearGradient>
    <radialGradient id="${id('underglow')}" cx="0.5" cy="1" r="0.6">
      <stop offset="0" stop-color="${a.glow}" stop-opacity="0.55"/><stop offset="1" stop-color="${a.glow}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${id('halo')}" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#0C0816" stop-opacity="0.75"/><stop offset="1" stop-color="#0C0816" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${id('flagshade')}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.18"/><stop offset="0.45" stop-color="#000000" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity="0.35"/>
    </linearGradient>
    <linearGradient id="${id('flagfade')}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#FFFFFF"/><stop offset="0.62" stop-color="#FFFFFF"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>
    </linearGradient>
    <mask id="${id('flagmask')}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">
      <rect x="${M}" y="${M}" width="${iconZone + 14}" height="${PH}" fill="url(#${id('flagfade')})"/>
    </mask>
    <clipPath id="${id('clip')}"><path d="${body}"/></clipPath>
    <clipPath id="${id('flagclip')}"><path d="${inner}"/></clipPath>
    <filter id="${id('blur6')}" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
    <filter id="${id('blur3')}" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="2.5"/></filter>
    <filter id="${id('textshadow')}" x="-10%" y="-30%" width="120%" height="160%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="1.6"/><feOffset dy="2.2" result="b"/>
      <feFlood flood-color="#000000" flood-opacity="0.7"/><feComposite in2="b" operator="in"/>
      <feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="${id('iconshadow')}" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="2"/><feOffset dy="2" result="b"/>
      <feFlood flood-color="#000000" flood-opacity="0.6"/><feComposite in2="b" operator="in"/>
      <feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  <!-- tělo: černé sklo -->
  <path d="${body}" fill="url(#${id('body')})"/>
  <g clip-path="url(#${id('clip')})">
    <!-- vnitřní záře podél obvodu a spodní podsvícení -->
    <path d="${body}" fill="none" stroke="${a.glow}" stroke-width="14" opacity="0.5" filter="url(#${id('blur6')})"/>
    <ellipse cx="${W / 2}" cy="${H - M}" rx="${pw * 0.42}" ry="${PH * 0.42}" fill="url(#${id('underglow')})"/>
  </g>
  ${flagSvg}
  <!-- horní lesklý odlesk -->
  <path d="${gloss}" fill="url(#${id('gloss')})"/>
  <!-- dvojitý rámeček: chrom + akcent -->
  <path d="${body}" fill="none" stroke="url(#${id('chrome')})" stroke-width="3.6"/>
  <path d="${inner}" fill="none" stroke="url(#${id('rim')})" stroke-width="1.8" opacity="0.95"/>
  <path d="${inner}" fill="none" stroke="${a.glow}" stroke-width="3" opacity="0.35" filter="url(#${id('blur3')})"/>
  ${iconSvg}
  <!-- dělicí linka -->
  <rect x="${divX - 1}" y="${H / 2 - 30}" width="2.2" height="60" fill="url(#${id('divider')})"/>
  <!-- text -->
  <text x="${textX}" y="${baseline}" font-family="${FONT_FAMILY}" font-weight="800" font-size="${fontSize}" letter-spacing="${spec.letterSpacing ?? 0.5}" fill="${textFill}" filter="url(#${id('textshadow')})">${spec.text}</text>
</svg>
`;
}

/** Specifikace 23 štítků (klíč = název souboru v Badges/v2). */
export const BADGES = [
  { key: 'cz', text: 'CZ', accent: 'violet', flag: 'cz', icon: 'speaker' },
  { key: 'cz_2_0', text: 'CZ 2.0', accent: 'violet', flag: 'cz', icon: 'speaker' },
  { key: 'cz_5_1', text: 'CZ 5.1', accent: 'violet', flag: 'cz', icon: 'speaker' },
  { key: 'cz_7_1', text: 'CZ 7.1', accent: 'violet', flag: 'cz', icon: 'speaker' },
  { key: 'en', text: 'EN', accent: 'violet', flag: 'uk', icon: 'speaker' },
  { key: 'en_2_0', text: 'EN 2.0', accent: 'violet', flag: 'uk', icon: 'speaker' },
  { key: 'en_5_1', text: 'EN 5.1', accent: 'violet', flag: 'uk', icon: 'speaker' },
  { key: 'en_7_1', text: 'EN 7.1', accent: 'violet', flag: 'uk', icon: 'speaker' },
  { key: 'cz_tit', text: 'CZ TIT', accent: 'pink', icon: 'subtitles', iconPaint: 'accent' },
  { key: '4k_ultra_hd', text: '4K', accent: 'gold', icon: 'monitor', iconPaint: 'accent', textScale: 1.08, goldText: true },
  { key: '1080p_full_hd', text: '1080p', accent: 'violet', icon: 'monitor' },
  { key: '720p_hd', text: '720p', accent: 'lavender', icon: 'monitor' },
  { key: '480p_sd', text: '480p', accent: 'silver', icon: 'monitor' },
  { key: 'dolby_vision', text: 'DOLBY VISION', accent: 'violet', icon: 'eye', iconPaint: 'accent', textScale: 0.8, letterSpacing: 1 },
  { key: 'hdr', text: 'HDR', accent: 'spectrum', icon: 'layers' },
  { key: 'sdr', text: 'SDR', accent: 'silver', icon: 'layerMono' },
  { key: 'remux', text: 'REMUX', accent: 'teal', icon: 'film', iconPaint: 'accent' },
  { key: 'blu_ray_disc', text: 'BLU-RAY', accent: 'blue', icon: 'disc', iconPaint: 'accent' },
  { key: 'web_dl', text: 'WEB-DL', accent: 'violet', icon: 'download', iconPaint: 'accent' },
  { key: 'webrip', text: 'WEBRip', accent: 'lavender', icon: 'globe', iconPaint: 'accent' },
  { key: 'hdtv', text: 'HDTV', accent: 'amber', icon: 'tv', iconPaint: 'accent' },
  { key: 'dvd_rip', text: 'DVD RIP', accent: 'silver', icon: 'disc' },
  { key: 'kino_rip', text: 'KINO RIP', accent: 'red', icon: 'warning', iconPaint: 'accent' },
];
