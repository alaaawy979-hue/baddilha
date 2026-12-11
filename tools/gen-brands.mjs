// Generates js/brands.js: curated subscription services with Simple Icons logos (CC0) or name badges.
import fs from 'node:fs';
import path from 'node:path';
const SI = path.resolve('node_modules/simple-icons/icons');
const out = process.argv[2];

// [id, Arabic name, category, simple-icons slug | null, badge text (when no logo), brand color]
const LIST = [
  // فيديو وترفيه
  ['netflix', 'Netflix', 'video', 'netflix'],
  ['shahid', 'شاهد VIP', 'video', null, 'شاهد', '#11A44C'],
  ['osn', 'OSN+', 'video', null, 'OSN+', '#111111'],
  ['disney', 'Disney+', 'video', null, 'D+', '#113CCF'],
  ['prime', 'Amazon Prime', 'video', null, 'prime', '#00A8E1'],
  ['appletv', 'Apple TV+', 'video', 'appletv'],
  ['youtube', 'YouTube Premium', 'video', 'youtube'],
  ['starz', 'STARZPLAY', 'video', 'starz'],
  ['tod', 'TOD', 'video', null, 'TOD', '#5A1E82'],
  ['stctv', 'stc tv', 'video', null, 'stc tv', '#4F008C'],
  ['crunchyroll', 'Crunchyroll', 'video', 'crunchyroll'],
  ['max', 'Max', 'video', 'max'],
  ['paramount', 'Paramount+', 'video', 'paramountplus'],
  ['mubi', 'MUBI', 'video', 'mubi'],
  ['dazn', 'DAZN', 'video', 'dazn'],
  // موسيقى وكتب
  ['spotify', 'Spotify', 'music', 'spotify'],
  ['applemusic', 'Apple Music', 'music', 'applemusic'],
  ['anghami', 'أنغامي', 'music', null, 'أنغامي', '#8D00F2'],
  ['ytmusic', 'YouTube Music', 'music', 'youtubemusic'],
  ['deezer', 'Deezer', 'music', 'deezer'],
  ['soundcloud', 'SoundCloud', 'music', 'soundcloud'],
  ['tidal', 'TIDAL', 'music', 'tidal'],
  ['audible', 'Audible', 'music', 'audible'],
  // تخزين وسحابة
  ['icloud', 'iCloud+', 'cloud', 'icloud'],
  ['googleone', 'Google One', 'cloud', 'google'],
  ['ms365', 'Microsoft 365', 'cloud', null, '365', '#D83B01'],
  ['dropbox', 'Dropbox', 'cloud', 'dropbox'],
  ['proton', 'Proton', 'cloud', 'proton'],
  ['appleone', 'Apple One', 'cloud', 'apple'],
  // ذكاء اصطناعي
  ['chatgpt', 'ChatGPT Plus', 'ai', null, 'GPT', '#10A37F'],
  ['claude', 'Claude', 'ai', 'claude'],
  ['gemini', 'Google Gemini', 'ai', 'googlegemini'],
  ['perplexity', 'Perplexity', 'ai', 'perplexity'],
  ['midjourney', 'Midjourney', 'ai', null, 'MJ', '#0B0B0B'],
  ['copilot', 'GitHub Copilot', 'ai', 'githubcopilot'],
  // تصميم وإنتاجية
  ['canva', 'Canva Pro', 'work', null, 'Canva', '#00C4CC'],
  ['adobe', 'Adobe Creative Cloud', 'work', null, 'Cc', '#DA1F26'],
  ['capcut', 'CapCut Pro', 'work', null, 'CapCut', '#111111'],
  ['figma', 'Figma', 'work', 'figma'],
  ['notion', 'Notion', 'work', 'notion'],
  ['grammarly', 'Grammarly', 'work', 'grammarly'],
  ['zoom', 'Zoom', 'work', 'zoom'],
  ['linkedin', 'LinkedIn Premium', 'work', null, 'in', '#0A66C2'],
  ['duolingo', 'Duolingo', 'work', 'duolingo'],
  ['todoist', 'Todoist', 'work', 'todoist'],
  ['evernote', 'Evernote', 'work', 'evernote'],
  ['1password', '1Password', 'work', '1password'],
  ['bitwarden', 'Bitwarden', 'work', 'bitwarden'],
  // تواصل
  ['snapchat', 'Snapchat+', 'social', 'snapchat'],
  ['x', 'X Premium', 'social', 'x'],
  ['telegram', 'Telegram Premium', 'social', 'telegram'],
  ['discord', 'Discord Nitro', 'social', 'discord'],
  ['twitch', 'Twitch', 'social', 'twitch'],
  ['patreon', 'Patreon', 'social', 'patreon'],
  // ألعاب
  ['psplus', 'PlayStation Plus', 'games', 'playstation'],
  ['xbox', 'Xbox Game Pass', 'games', null, 'Xbox', '#107C10'],
  ['nintendo', 'Nintendo Online', 'games', null, 'Nintendo', '#E60012'],
  ['steam', 'Steam', 'games', 'steam'],
  ['arcade', 'Apple Arcade', 'games', 'applearcade'],
  ['roblox', 'Roblox Premium', 'games', 'roblox'],
  ['epic', 'Epic Games', 'games', 'epicgames'],
  // حماية الإنترنت
  ['nordvpn', 'NordVPN', 'vpn', 'nordvpn'],
  ['surfshark', 'Surfshark', 'vpn', 'surfshark'],
  ['expressvpn', 'ExpressVPN', 'vpn', 'expressvpn'],
  ['protonvpn', 'Proton VPN', 'vpn', 'protonvpn'],
  // توصيل وخدمات
  ['careem', 'Careem Plus', 'life', null, 'careem', '#1CC07F'],
  ['uber', 'Uber One', 'life', 'uber'],
  ['talabat', 'talabat pro', 'life', null, 'talabat', '#FF5A00'],
  ['hungerstation', 'هنقرستيشن', 'life', null, 'HS', '#FFD100'],
  ['jahez', 'جاهز', 'life', null, 'جاهز', '#E31E24'],
  ['noon', 'noon VIP', 'life', null, 'noon', '#FEEE00'],
  ['googleplay', 'Google Play Pass', 'life', 'googleplay'],
  // اتصالات
  ['stc', 'stc', 'telecom', null, 'stc', '#4F008C'],
  ['mobily', 'موبايلي', 'telecom', null, 'Mobily', '#00A0DF'],
  ['zain', 'زين', 'telecom', null, 'zain', '#00A9A5'],
];

const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const data = JSON.parse(fs.readFileSync('node_modules/simple-icons/data/simple-icons.json', 'utf8'));
const meta = Object.fromEntries((Array.isArray(data) ? data : data.icons).map((i) => [i.slug || i.title.toLowerCase().replace(/[^a-z0-9]/g, ''), i]));

const brands = LIST.map(([id, name, cat, si, text, color]) => {
  const b = { id, name, cat };
  if (si) {
    const svg = fs.readFileSync(path.join(SI, si + '.svg'), 'utf8');
    b.path = svg.match(/<path d="([^"]+)"/)[1];
    b.color = '#' + (meta[si]?.hex || '111111');
  } else {
    b.text = text;
    b.color = color;
  }
  b.fg = lum(b.color) > 0.45 ? '#111111' : '#ffffff';
  return b;
});

const header = `// شعارات خدمات الاشتراكات. الشعارات من مكتبة Simple Icons (CC0 1.0 — https://simpleicons.org)،
// والعلامات التجارية ملك أصحابها وتُستخدم هنا للتعريف بالخدمة فقط.
// الخدمات اللي ما تتوفر شعاراتها في المكتبة تظهر كشارة باسمها ولونها.
// هذا الملف مولّد تلقائيًا — عدّل القائمة في أداة التوليد بدل التعديل هنا.\n`;
const cats = `export const SUB_CATS = [
  { id: 'video', name: 'أفلام ومسلسلات' }, { id: 'music', name: 'موسيقى وكتب' }, { id: 'cloud', name: 'تخزين وسحابة' },
  { id: 'ai', name: 'ذكاء اصطناعي' }, { id: 'work', name: 'تصميم وإنتاجية' }, { id: 'social', name: 'تواصل' },
  { id: 'games', name: 'ألعاب' }, { id: 'vpn', name: 'حماية الإنترنت' }, { id: 'life', name: 'توصيل وخدمات' },
  { id: 'telecom', name: 'اتصالات' }, { id: 'other', name: 'أخرى' },
];\n`;
fs.writeFileSync(out, header + cats + 'export const BRANDS = ' + JSON.stringify(brands, null, 0).replace(/\},\{/g, '},\n  {') + ';\n'
  + 'export const brandById = (id) => BRANDS.find((b) => b.id === id) || null;\n');
console.log('brands:', brands.length, 'with logos:', brands.filter((b) => b.path).length, 'bytes:', fs.statSync(out).size);
