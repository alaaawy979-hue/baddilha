// حسابات المبالغ للاشتراكات
export const CURRENCIES = [
  { code: 'SAR', label: 'ر.س' }, { code: 'USD', label: '$' }, { code: 'AED', label: 'د.إ' },
  { code: 'KWD', label: 'د.ك' }, { code: 'QAR', label: 'ر.ق' }, { code: 'BHD', label: 'د.ب' },
  { code: 'OMR', label: 'ر.ع' }, { code: 'EGP', label: 'ج.م' }, { code: 'EUR', label: '€' }, { code: 'GBP', label: '£' },
];
export const curLabel = (code) => (CURRENCIES.find((c) => c.code === code) || { label: code }).label;

const DAYS = { d: 1, w: 7, m: 30.4375, y: 365.25 };
const MONTH = 30.4375;

// كم يكلّف الاشتراك بالشهر مهما كانت مدته
export function monthlyOf(s) {
  const days = DAYS[s.every?.unit] * Math.max(1, +s.every?.n || 1);
  return days ? (+s.price || 0) * (MONTH / days) : 0;
}

// المجاميع لكل عملة: { SAR: { month, year, count } }
export function totals(subs) {
  const out = {};
  for (const s of subs) {
    if (s.cancelled || !(+s.price > 0)) continue;
    const t = (out[s.currency || 'SAR'] ||= { month: 0, year: 0, count: 0 });
    const m = monthlyOf(s);
    t.month += m;
    t.year += m * 12;
    t.count++;
  }
  return out;
}

const fmts = {};
export function money(n, currency = 'SAR', digits = 'latn') {
  const f = (fmts[digits] ||= new Intl.NumberFormat(digits === 'arab' ? 'ar-u-nu-arab' : 'en-US', { maximumFractionDigits: 2, minimumFractionDigits: 0 }));
  return `${f.format(Math.round((+n || 0) * 100) / 100)} ${curLabel(currency)}`;
}

// "شهريًا"، "كل 3 أشهر"، "سنويًا"...
export function cycleText(every, num = String) {
  const n = Math.max(1, +every?.n || 1), u = every?.unit;
  if (n === 1) return { d: 'يوميًا', w: 'أسبوعيًا', m: 'شهريًا', y: 'سنويًا' }[u] || '';
  if (u === 'm' && n % 12 === 0) return n === 12 ? 'سنويًا' : `كل ${num(n / 12)} سنوات`;
  const w = { d: ['يومين', 'أيام', 'يومًا'], w: ['أسبوعين', 'أسابيع', 'أسبوعًا'], m: ['شهرين', 'أشهر', 'شهرًا'], y: ['سنتين', 'سنوات', 'سنة'] }[u];
  if (!w) return '';
  if (n === 2) return 'كل ' + w[0];
  return `كل ${num(n)} ${n <= 10 ? w[1] : w[2]}`;
}
