// يولّد js/brands.js: خدمات الاشتراكات بشعاراتها من Simple Icons (CC0) أو شارة باسمها ولونها.
// التشغيل (من مجلد فيه simple-icons@16.38.1 مثبّت):  node gen-brands.mjs <path-to>/js/brands.js
import fs from 'node:fs';
import path from 'node:path';
const SI = path.resolve('node_modules/simple-icons/icons');
const out = process.argv[2];

// [id, الاسم, الفئة, شعار simple-icons أو null, نص الشارة, لون, الموقع, أسماء للبحث]
const LIST = [
  // ===== تصميم ومونتاج =====
  ['adobecc', 'Adobe Creative Cloud', 'design', null, 'Cc', '#DA1F26', 'adobe.com/creativecloud', 'ادوبي أدوبي كريتف كلاود كرييتف'],
  ['photoshop', 'Photoshop', 'design', null, 'Ps', '#31A8FF', 'adobe.com/products/photoshop', 'فوتوشوب فوتو شوب'],
  ['illustrator', 'Illustrator', 'design', null, 'Ai', '#FF9A00', 'adobe.com/products/illustrator', 'اليستريتور إليستريتور الستريتور السترتور'],
  ['premiere', 'Premiere Pro', 'design', null, 'Pr', '#9999FF', 'adobe.com/products/premiere', 'بريمير بريمير برو مونتاج'],
  ['aftereffects', 'After Effects', 'design', null, 'Ae', '#B38CFF', 'adobe.com/products/aftereffects', 'افتر افكت أفتر إفكتس افتر افكتس'],
  ['lightroom', 'Lightroom', 'design', null, 'Lr', '#4FC3F7', 'adobe.com/products/photoshop-lightroom', 'لايت روم لايتروم'],
  ['indesign', 'InDesign', 'design', null, 'Id', '#FF3366', 'adobe.com/products/indesign', 'ان ديزاين إن ديزاين انديزاين'],
  ['acrobat', 'Acrobat Pro', 'design', null, 'Ac', '#EC1C24', 'adobe.com/acrobat', 'اكروبات أكروبات pdf'],
  ['audition', 'Audition', 'design', null, 'Au', '#00E4BB', 'adobe.com/products/audition', 'اوديشن أوديشن صوت'],
  ['adobeexpress', 'Adobe Express', 'design', null, 'Ex', '#7C4DFF', 'adobe.com/express', 'ادوبي اكسبرس'],
  ['firefly', 'Adobe Firefly', 'design', null, 'Ff', '#FF6F3C', 'firefly.adobe.com', 'فاير فلاي فايرفلاي'],
  ['adobestock', 'Adobe Stock', 'design', null, 'St', '#E0373B', 'stock.adobe.com', 'ادوبي ستوك'],
  ['canva', 'Canva Pro', 'design', null, 'Canva', '#00C4CC', 'canva.com', 'كانفا كانفا برو'],
  ['figma', 'Figma', 'design', 'figma', null, null, 'figma.com', 'فيقما فيجما'],
  ['capcut', 'CapCut Pro', 'design', null, 'CapCut', '#111111', 'capcut.com', 'كاب كات كابكات'],
  ['sketch', 'Sketch', 'design', 'sketch', null, null, 'sketch.com', 'سكتش'],
  ['framer', 'Framer', 'design', 'framer', null, null, 'framer.com', 'فريمر'],
  ['webflow', 'Webflow', 'design', 'webflow', null, null, 'webflow.com', 'ويب فلو'],
  ['davinci', 'DaVinci Resolve Studio', 'design', 'davinciresolve', null, null, 'blackmagicdesign.com', 'دافنشي دافينشي'],
  ['coreldraw', 'CorelDRAW', 'design', 'coreldraw', null, null, 'coreldraw.com', 'كوريل كورل درو'],
  ['filmora', 'Wondershare Filmora', 'design', 'wondershare', null, null, 'filmora.wondershare.com', 'فيلمورا'],
  ['veed', 'VEED', 'design', 'veed', null, null, 'veed.io', 'فيد'],
  ['envato', 'Envato Elements', 'design', 'envato', null, null, 'elements.envato.com', 'انفاتو إنفاتو'],
  ['freepik', 'Freepik', 'design', 'freepik', null, null, 'freepik.com', 'فري بيك فريبيك'],
  ['unsplash', 'Unsplash+', 'design', 'unsplash', null, null, 'unsplash.com', 'انسبلاش'],
  ['dribbble', 'Dribbble Pro', 'design', 'dribbble', null, null, 'dribbble.com', 'دريبل'],
  ['behance', 'Behance Pro', 'design', 'behance', null, null, 'behance.net', 'بيهانس'],
  ['miro', 'Miro', 'design', 'miro', null, null, 'miro.com', 'ميرو'],
  ['lottiefiles', 'LottieFiles', 'design', 'lottiefiles', null, null, 'lottiefiles.com', 'لوتي'],
  ['rive', 'Rive', 'design', 'rive', null, null, 'rive.app', 'رايف'],
  ['fontawesome', 'Font Awesome Pro', 'design', 'fontawesome', null, null, 'fontawesome.com', 'فونت اوسم ايقونات'],
  ['loom', 'Loom', 'design', 'loom', null, null, 'loom.com', 'لوم تسجيل شاشة'],
  // ===== ذكاء اصطناعي =====
  ['chatgpt', 'ChatGPT Plus', 'ai', null, 'GPT', '#10A37F', 'chatgpt.com', 'شات جي بي تي جي بي تي شات اوبن اي'],
  ['claude', 'Claude', 'ai', 'claude', null, null, 'claude.ai', 'كلود'],
  ['gemini', 'Google Gemini', 'ai', 'googlegemini', null, null, 'gemini.google.com', 'جيميناي جيمناي جيميني'],
  ['perplexity', 'Perplexity Pro', 'ai', 'perplexity', null, null, 'perplexity.ai', 'بربلكسيتي بيربلكستي'],
  ['midjourney', 'Midjourney', 'ai', null, 'MJ', '#0B0B0B', 'midjourney.com', 'ميدجورني ميد جورني'],
  ['grok', 'Grok', 'ai', null, 'Grok', '#111111', 'grok.com', 'جروك قروك'],
  ['deepseek', 'DeepSeek', 'ai', 'deepseek', null, null, 'deepseek.com', 'ديب سيك'],
  ['mscopilot', 'Microsoft Copilot Pro', 'ai', null, 'Copilot', '#0078D4', 'copilot.microsoft.com', 'كوبايلوت مايكروسوفت'],
  ['ghcopilot', 'GitHub Copilot', 'ai', 'githubcopilot', null, null, 'github.com/features/copilot', 'كوبايلوت جيت هب'],
  ['mistral', 'Le Chat Pro (Mistral)', 'ai', 'mistralai', null, null, 'mistral.ai', 'ميسترال'],
  ['elevenlabs', 'ElevenLabs', 'ai', 'elevenlabs', null, null, 'elevenlabs.io', 'ايليفن لابز صوت'],
  ['suno', 'Suno', 'ai', 'suno', null, null, 'suno.com', 'سونو موسيقى'],
  ['runway', 'Runway', 'ai', null, 'Runway', '#111111', 'runwayml.com', 'رن واي رنواي فيديو'],
  ['higgsfield', 'Higgsfield', 'ai', null, 'Hf', '#C6FF3D', 'higgsfield.ai', 'هيقزفيلد هيجزفيلد'],
  ['magnific', 'Magnific', 'ai', null, 'Mg', '#FF4FA3', 'magnific.ai', 'ماقنيفيك ماجنيفيك'],
  ['leonardo', 'Leonardo.Ai', 'ai', null, 'Leo', '#7C4DFF', 'leonardo.ai', 'ليوناردو'],
  ['kling', 'Kling AI', 'ai', null, 'Kling', '#111111', 'klingai.com', 'كلينق كلينج'],
  ['heygen', 'HeyGen', 'ai', null, 'HG', '#7559FF', 'heygen.com', 'هاي جين'],
  ['krea', 'Krea', 'ai', null, 'Krea', '#111111', 'krea.ai', 'كريا'],
  ['ideogram', 'Ideogram', 'ai', null, 'Id', '#111111', 'ideogram.ai', 'ايديوقرام'],
  ['gamma', 'Gamma', 'ai', null, 'Gamma', '#5B3CC4', 'gamma.app', 'قاما جاما عروض'],
  ['lovable', 'Lovable', 'ai', null, 'Lovable', '#FF4F6D', 'lovable.dev', 'لافبل'],
  ['cursor', 'Cursor Pro', 'ai', 'cursor', null, null, 'cursor.com', 'كيرسر'],
  ['windsurf', 'Windsurf', 'ai', 'windsurf', null, null, 'windsurf.com', 'ويند سيرف'],
  ['v0', 'v0', 'ai', 'v0', null, null, 'v0.dev', 'في زيرو'],
  ['replit', 'Replit', 'ai', 'replit', null, null, 'replit.com', 'ريبلت'],
  ['poe', 'Poe', 'ai', 'poe', null, null, 'poe.com', 'بو'],
  ['huggingface', 'Hugging Face Pro', 'ai', 'huggingface', null, null, 'huggingface.co', 'هقنق فيس'],
  // ===== تخزين وسحابة =====
  ['googledrive', 'Google Drive', 'cloud', 'googledrive', null, null, 'drive.google.com', 'قوقل درايف جوجل درايف درايف'],
  ['googleone', 'Google One', 'cloud', 'google', null, null, 'one.google.com', 'قوقل ون جوجل ون'],
  ['icloud', 'iCloud+', 'cloud', 'icloud', null, null, 'icloud.com', 'ايكلاود آي كلاود اي كلاود'],
  ['dropbox', 'Dropbox', 'cloud', 'dropbox', null, null, 'dropbox.com', 'دروب بوكس دروبوكس'],
  ['onedrive', 'OneDrive', 'cloud', null, 'OneDrive', '#0078D4', 'onedrive.live.com', 'ون درايف'],
  ['ms365', 'Microsoft 365', 'cloud', null, '365', '#D83B01', 'microsoft365.com', 'مايكروسوفت اوفيس أوفيس وورد'],
  ['mega', 'MEGA', 'cloud', 'mega', null, null, 'mega.io', 'ميقا ميجا'],
  ['box', 'Box', 'cloud', 'box', null, null, 'box.com', 'بوكس'],
  ['protondrive', 'Proton Drive', 'cloud', 'protondrive', null, null, 'proton.me/drive', 'بروتون'],
  // ===== إنتاجية وأدوات =====
  ['notion', 'Notion', 'work', 'notion', null, null, 'notion.so', 'نوشن نوتشن'],
  ['grammarly', 'Grammarly', 'work', 'grammarly', null, null, 'grammarly.com', 'قرامرلي جرامرلي'],
  ['zoom', 'Zoom', 'work', 'zoom', null, null, 'zoom.us', 'زوم'],
  ['1password', '1Password', 'work', '1password', null, null, '1password.com', 'ون باسوورد'],
  ['bitwarden', 'Bitwarden', 'work', 'bitwarden', null, null, 'bitwarden.com', 'بت واردن'],
  ['todoist', 'Todoist', 'work', 'todoist', null, null, 'todoist.com', 'تودوست'],
  ['trello', 'Trello', 'work', 'trello', null, null, 'trello.com', 'تريلو'],
  ['zapier', 'Zapier', 'work', 'zapier', null, null, 'zapier.com', 'زابير أتمتة'],
  ['make', 'Make', 'work', 'make', null, null, 'make.com', 'ميك أتمتة'],
  ['n8n', 'n8n', 'work', 'n8n', null, null, 'n8n.io', 'ان ايت ان أتمتة'],
];

// خدمات قديمة مخفية من القائمة: تبقى عشان الاشتراكات المسجّلة فيها ما تفقد شعارها
const HIDDEN = [
  ['netflix', 'Netflix', 'netflix'], ['shahid', 'شاهد VIP', null, 'شاهد', '#11A44C'], ['osn', 'OSN+', null, 'OSN+', '#111111'],
  ['disney', 'Disney+', null, 'D+', '#113CCF'], ['prime', 'Amazon Prime', null, 'prime', '#00A8E1'], ['appletv', 'Apple TV+', 'appletv'],
  ['youtube', 'YouTube Premium', 'youtube'], ['starz', 'STARZPLAY', 'starz'], ['tod', 'TOD', null, 'TOD', '#5A1E82'],
  ['stctv', 'stc tv', null, 'stc tv', '#4F008C'], ['crunchyroll', 'Crunchyroll', 'crunchyroll'], ['max', 'Max', 'max'],
  ['paramount', 'Paramount+', 'paramountplus'], ['mubi', 'MUBI', 'mubi'], ['dazn', 'DAZN', 'dazn'], ['spotify', 'Spotify', 'spotify'],
  ['applemusic', 'Apple Music', 'applemusic'], ['anghami', 'أنغامي', null, 'أنغامي', '#8D00F2'], ['ytmusic', 'YouTube Music', 'youtubemusic'],
  ['deezer', 'Deezer', 'deezer'], ['soundcloud', 'SoundCloud', 'soundcloud'], ['tidal', 'TIDAL', 'tidal'], ['audible', 'Audible', 'audible'],
  ['proton', 'Proton', 'proton'], ['appleone', 'Apple One', 'apple'], ['copilot', 'GitHub Copilot', 'githubcopilot'], ['adobe', 'Adobe Creative Cloud', null, 'Cc', '#DA1F26'],
  ['linkedin', 'LinkedIn Premium', null, 'in', '#0A66C2'], ['duolingo', 'Duolingo', 'duolingo'], ['evernote', 'Evernote', 'evernote'],
  ['snapchat', 'Snapchat+', 'snapchat'], ['x', 'X Premium', 'x'], ['telegram', 'Telegram Premium', 'telegram'], ['discord', 'Discord Nitro', 'discord'],
  ['twitch', 'Twitch', 'twitch'], ['patreon', 'Patreon', 'patreon'], ['psplus', 'PlayStation Plus', 'playstation'], ['xbox', 'Xbox Game Pass', null, 'Xbox', '#107C10'],
  ['nintendo', 'Nintendo Online', null, 'Nintendo', '#E60012'], ['steam', 'Steam', 'steam'], ['arcade', 'Apple Arcade', 'applearcade'],
  ['roblox', 'Roblox Premium', 'roblox'], ['epic', 'Epic Games', 'epicgames'], ['nordvpn', 'NordVPN', 'nordvpn'], ['surfshark', 'Surfshark', 'surfshark'],
  ['expressvpn', 'ExpressVPN', 'expressvpn'], ['protonvpn', 'Proton VPN', 'protonvpn'], ['careem', 'Careem Plus', null, 'careem', '#1CC07F'],
  ['uber', 'Uber One', 'uber'], ['talabat', 'talabat pro', null, 'talabat', '#FF5A00'], ['hungerstation', 'هنقرستيشن', null, 'HS', '#FFD100'],
  ['jahez', 'جاهز', null, 'جاهز', '#E31E24'], ['noon', 'noon VIP', null, 'noon', '#FEEE00'], ['googleplay', 'Google Play Pass', 'googleplay'],
  ['stc', 'stc', null, 'stc', '#4F008C'], ['mobily', 'موبايلي', null, 'Mobily', '#00A0DF'], ['zain', 'زين', null, 'zain', '#00A9A5'],
];

const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const data = JSON.parse(fs.readFileSync('node_modules/simple-icons/data/simple-icons.json', 'utf8'));
const meta = Object.fromEntries((Array.isArray(data) ? data : data.icons).map((i) => [i.slug || i.title.toLowerCase().replace(/[^a-z0-9]/g, ''), i]));

function make(id, name, cat, si, text, color, site, aka, hidden) {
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
  if (site) b.site = site;
  if (aka) b.aka = aka;
  if (hidden) b.hidden = true;
  return b;
}
const brands = [
  ...LIST.map(([id, name, cat, si, text, color, site, aka]) => make(id, name, cat, si, text, color, site, aka)),
  ...HIDDEN.map(([id, name, si, text, color]) => make(id, name, 'other', si, text, color, null, null, true)),
];
const ids = new Set();
for (const b of brands) { if (ids.has(b.id)) throw new Error('duplicate ' + b.id); ids.add(b.id); }

const header = `// شعارات خدمات الاشتراكات. الشعارات من مكتبة Simple Icons (CC0 1.0 — https://simpleicons.org)،
// والعلامات التجارية ملك أصحابها وتُستخدم هنا للتعريف بالخدمة فقط.
// الخدمات اللي ما تتوفر شعاراتها في المكتبة (مثل برامج أدوبي) تظهر كشارة باسمها ولونها.
// hidden = خدمة قديمة ما تظهر في القائمة، وتبقى عشان الاشتراكات المسجّلة فيها.
// هذا الملف مولّد تلقائيًا بـ tools/gen-brands.mjs — عدّل القائمة هناك.\n`;
const cats = `export const SUB_CATS = [
  { id: 'design', name: 'تصميم ومونتاج' }, { id: 'ai', name: 'ذكاء اصطناعي' },
  { id: 'cloud', name: 'تخزين وسحابة' }, { id: 'work', name: 'إنتاجية وأدوات' },
];\n`;
fs.writeFileSync(out, header + cats + 'export const BRANDS = ' + JSON.stringify(brands).replace(/\},\{/g, '},\n  {') + ';\n'
  + 'export const brandById = (id) => (id ? BRANDS.find((b) => b.id === id) || null : null);\n');
const shown = brands.filter((b) => !b.hidden);
console.log('shown:', shown.length, 'logos:', shown.filter((b) => b.path).length, 'hidden:', brands.length - shown.length, 'bytes:', fs.statSync(out).size);
