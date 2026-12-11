// صفحة «اشتراكاتي»: الاشتراكات الإلكترونية بشعاراتها، المصروف الشهري والسنوي، والتذكير قبل التجديد.
import * as D from './dates.js';
import * as S from './store.js';
import { BRANDS, SUB_CATS, brandById } from './brands.js';
import { CURRENCIES, curLabel, monthlyOf, totals, money, cycleText } from './money.js';
import { REMIND_OPTIONS } from './templates.js';

const CYCLES = [
  { n: 1, unit: 'm', l: 'شهري' }, { n: 3, unit: 'm', l: 'كل 3 أشهر' }, { n: 1, unit: 'y', l: 'سنوي' },
  { n: 1, unit: 'w', l: 'أسبوعي' }, { n: 6, unit: 'm', l: 'كل 6 أشهر' }, { custom: true, l: 'مدة أخرى' },
];
const COLORS = ['#0EA5E9', '#22C55E', '#EAB308', '#F97316', '#EF4444', '#EC4899', '#A855F7', '#6366F1', '#14B8A6', '#64748B'];
const SUB_REMIND = [3, 0];

// تطبيع للبحث والمطابقة: يتجاهل المسافات والهمزات والتاء المربوطة والياء
const norm = (t) => String(t || '').toLowerCase().normalize('NFKD').replace(/[\u064B-\u065F\u0670]/g, '')
  .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[^a-z0-9\u0600-\u06FF]/g, '');
const VISIBLE = BRANDS.filter((b) => !b.hidden);
const matches = (b, q) => !q || norm(b.name).includes(q) || b.id.includes(q) || (b.aka || '').split(' ').some((w) => norm(w).includes(q)) || norm(b.aka).includes(q);
// يربط اسم مكتوب يدويًا بخدمة معروفة: «قوقل درايف» ← Google Drive
export function guessBrand(name) {
  const n = norm(name);
  if (n.length < 3) return null;
  return VISIBLE.find((b) => norm(b.name) === n || (b.aka || '').split(/\s{2,}|,/).some((w) => norm(w) === n)
    || norm(b.aka).includes(n) && n.length >= 4) || null;
}
const siteUrl = (s) => (/^https?:\/\//i.test(s) ? s : 'https://' + s);
const siteLabel = (s) => String(s || '').replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/$/, '');

export function createSubs(ui) {
  const { $, $$, esc, num, toast, openSheet, closeSheet, head, ICON, greg, hij, rel, buzz, download, setHTML, unitLabel } = ui;
  const view = { f: 'all' };
  const m = (n, c) => money(n, c, S.prefs.digits);
  const same = (a, b) => a && b && +a.n === +b.n && a.unit === b.unit;

  // ===== الشعار =====
  function logo(it, cls = '') {
    const b = brandById(it.service);
    let bg, fg, inner;
    if (b) {
      bg = b.color; fg = b.fg;
      inner = b.path ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${b.path}"/></svg>`
        : `<span class="mono" style="font-size:${Math.max(0.36, Math.min(0.85, 2.6 / [...b.text].length)).toFixed(2)}em">${esc(b.text)}</span>`;
    } else {
      bg = it.color || '#475569'; fg = '#fff';
      const e = it.emoji && it.emoji !== '🔁' ? it.emoji : '';
      inner = e ? `<span class="emo">${esc(e)}</span>` : `<span class="mono">${esc([...String(it.name || '؟').trim()][0] || '؟')}</span>`;
    }
    return `<span class="logo ${cls}" style="--bg:${bg};--fg:${fg}">${inner}</span>`;
  }

  function decorate(it) {
    const days = D.diffDays(D.today(), it.next);
    const u = it.cancelled ? 'off' : days < 0 ? 'overdue' : days === 0 ? 'today' : days <= 3 ? 'soon' : days <= 7 ? 'near' : 'ok';
    return { ...it, days, u, monthly: monthlyOf(it), trialLive: it.trial && it.trialEnd >= D.today(), ended: !it.cancelled && days < 0 };
  }

  const whenText = (it) => it.days < 0 ? `انتهى قبل ${D.durationText(D.breakdown(it.next, D.today()), num)}` : it.days === 0 ? 'اليوم' : rel(it.next);
  // التسمية حسب نوع الاشتراك: تجربة / يتجدد تلقائيًا / لمدة محددة
  const dueLabel = (s) => s.trialLive ? 'نهاية التجربة' : s.ended ? 'انتهى في' : s.autoRenew ? 'موعد التجديد' : 'موعد الانتهاء';

  // ===== الصفحة =====
  // اشتراك مكتوب يدويًا واسمه يطابق خدمة معروفة: نعطيه شعارها وموقعها مرة وحدة
  function autoLink() {
    for (const s of S.list('sub')) {
      if (s.service || s.linkChecked) continue;
      const b = guessBrand(s.name);
      S.upsert({ ...s, last: s.start || s.last, linkChecked: true, ...(b ? { service: b.id, site: s.site || b.site || '' } : {}) });
    }
  }

  function render() {
    autoLink();
    const root = $('#subsView');
    const all = S.list('sub').map(decorate);
    const active = all.filter((s) => !s.cancelled);

    const counts = {
      all: all.length,
      ended: active.filter((s) => s.ended).length,
      week: active.filter((s) => s.days >= 0 && s.days <= 7).length,
      trial: active.filter((s) => s.trialLive).length,
      off: all.filter((s) => s.cancelled).length,
    };
    if (view.f !== 'all' && !counts[view.f]) view.f = 'all';
    const shown = all.filter((s) => view.f === 'all' ? true : view.f === 'ended' ? s.ended : view.f === 'week' ? !s.cancelled && s.days >= 0 && s.days <= 7
      : view.f === 'trial' ? s.trialLive : s.cancelled)
      .sort((a, b) => (a.cancelled - b.cancelled) || (a.next < b.next ? -1 : a.next > b.next ? 1 : 0));

    if (!all.length) {
      setHTML(root, `
        <div class="empty subs-empty">
          <div class="logo-cloud">${['photoshop', 'illustrator', 'canva', 'figma', 'googledrive', 'chatgpt', 'claude', 'capcut'].map((id, k) =>
            `<span style="--k:${k}">${logo({ service: id })}</span>`).join('')}</div>
          <h2>كل اشتراكاتك في مكان واحد</h2>
          <p>سجّل اشتراكاتك — أدوبي، كانفا، قوقل درايف، ChatGPT… ونحسب لك كم تدفع بالشهر والسنة، ونذكّرك قبل كل تجديد وقبل ما تنتهي التجربة المجانية.</p>
          <button class="btn primary" data-sub-act="add">${ICON.plus} أضف أول اشتراك</button>
        </div>`);
      return;
    }

    setHTML(root, `
      <div class="chips scroll sub-filters">${[['all', 'الكل'], ['ended', 'منتهية'], ['week', 'خلال أسبوع'], ['trial', 'تجارب مجانية'], ['off', 'الملغية']]
        .filter(([f]) => f === 'all' || counts[f]).map(([f, l]) =>
          `<button class="chip" data-sub-f="${f}" aria-pressed="${view.f === f}">${l} <small>${num(counts[f])}</small></button>`).join('')}</div>
      <div class="grid sub-grid">${shown.map((s, k) => `
        <button class="scard u-${s.u}" data-sub="${s.id}" style="--i:${Math.min(k, 12)}">
          <div class="card-top">
            ${logo(s)}
            <span class="meta">
              <b class="name">${esc(s.name)}</b>
              ${s.price ? `<span class="sub">${esc(m(s.price, s.currency))}</span>` : ''}
              <span class="tags">${s.trialLive ? '<span class="tag trial">تجربة مجانية</span>' : ''}${s.autoRenew && !s.cancelled ? '<span class="tag">🔁 تلقائي</span>' : ''}${s.cancelled ? '<span class="tag off">ملغي</span>' : ''}${s.site ? `<span class="tag site">🌐 ${esc(siteLabel(s.site).split('/')[0])}</span>` : ''}</span>
            </span>
            ${s.cancelled ? '' : s.ended ? `<span class="days"><b class="ended-word">انتهى</b><small>قبل ${num(-s.days)} ${-s.days === 1 ? 'يوم' : -s.days === 2 ? 'يومين' : -s.days <= 10 ? 'أيام' : 'يومًا'}</small></span>`
              : `<span class="days"><b>${s.days === 0 ? '!' : num(s.days)}</b><small>${s.days === 0 ? 'اليوم' : unitLabel(s.days)}</small></span>`}
          </div>
          ${s.cancelled ? '' : `<div class="bar"><i style="width:${s.ended ? 100 : Math.round(D.progress(s.last, s.next) * 100)}%"></i></div>`}
          <div class="facts">
            <div><span>تاريخ الاشتراك</span><b>${esc(greg(s.start || s.last, 'short'))}</b></div>
            <div><span>المدة</span><b>${esc(cycleText(s.every, num))}</b></div>
            <div><span>${dueLabel(s)}</span>${s.cancelled ? '<b>ملغي</b>' : `<b>${esc(greg(s.next, 'short'))}</b><em>${esc(whenText(s))}</em>`}</div>
          </div>
        </button>`).join('')}</div>`);
  }

  // ===== اختيار الخدمة =====
  function openPicker(onPick = (b) => openEditor(b ? { service: b.id, name: b.name } : {})) {
    let cat = '', q = '';
    const grid = () => {
      const qq = q.trim().toLowerCase();
      const list = VISIBLE.filter((b) => (!cat || b.cat === cat) && matches(b, norm(qq)));
      return list.map((b) => `<button class="brand-tile" data-brand="${b.id}">${logo({ service: b.id })}<span>${esc(b.name)}</span></button>`).join('')
        + `<button class="brand-tile custom" data-brand="">${logo({ name: '+', color: '#475569' })}<span>خدمة أخرى</span></button>`;
    };
    openSheet(`
      ${head('اختر الخدمة')}
      <label class="search" style="margin-bottom:10px"><span class="search-icon">${ICON.search}</span>
        <input id="bq" type="search" placeholder="ابحث: فوتوشوب، قوقل درايف، ChatGPT…" autocomplete="off"></label>
      <div class="chips scroll" id="bcats" style="margin-bottom:12px">${[{ id: '', name: 'الكل' }, ...SUB_CATS.filter((c) => VISIBLE.some((b) => b.cat === c.id))].map((c) =>
        `<button class="chip" data-cat="${c.id}" aria-pressed="${c.id === cat}">${esc(c.name)}</button>`).join('')}</div>
      <div class="brand-grid" id="bgrid">${grid()}</div>
      <p class="hint" style="text-align:center;margin-top:14px">الشعارات لأصحابها، وتظهر هنا للتعريف بالخدمة فقط.</p>`, (root) => {
      const g = $('#bgrid', root);
      $('#bq', root).addEventListener('input', (e) => { q = e.target.value; g.innerHTML = grid(); });
      $('#bcats', root).onclick = (e) => {
        const c = e.target.closest('[data-cat]'); if (!c) return;
        cat = c.dataset.cat;
        $$('#bcats .chip', root).forEach((x) => x.setAttribute('aria-pressed', x === c));
        g.innerHTML = grid();
      };
      g.onclick = (e) => {
        const b = e.target.closest('[data-brand]'); if (!b) return;
        buzz();
        onPick(brandById(b.dataset.brand));
      };
    });
  }

  // ===== إضافة / تعديل =====
  function openEditor(src = {}) {
    const editing = !!src.id;
    const st = {
      id: src.id, kind: 'sub', service: src.service || '', name: src.name || '', emoji: src.emoji || '', color: src.color || '',
      price: src.price ?? '', currency: src.currency || S.prefs.currency || 'SAR',
      every: src.every ? { ...src.every } : { n: 1, unit: 'm' },
      start: src.start || src.last || D.today(), trial: !!src.trial, trialEnd: src.trialEnd || D.addDays(D.today(), 7),
      remind: [...(src.remind || SUB_REMIND)], payment: src.payment || '', notes: src.notes || '', cancelled: !!src.cancelled,
      site: src.site ?? (brandById(src.service)?.site || ''),
      cancelledOn: src.cancelledOn || '', autoRenew: !!src.autoRenew, history: src.history,
    };
    let custom = !CYCLES.some((c) => !c.custom && same(c, st.every));
    const brand = () => brandById(st.service);

    openSheet(`
      ${head(editing ? 'تعديل الاشتراك' : 'اشتراك جديد')}
      <form id="sed" autocomplete="off">
        <div class="sub-edit-head">
          <span id="slogo">${logo(st, 'lg')}</span>
          <div class="grow">
            <label class="label" for="s-name">اسم الاشتراك</label>
            <input class="input" id="s-name" dir="auto" required maxlength="80" value="${esc(st.name)}" placeholder="مثال: نتفلكس">
          </div>
        </div>
        <div class="row" style="margin:-6px 0 16px"><button type="button" class="link-btn" id="s-change">${brand() ? 'تغيير الخدمة' : 'اختر شعار خدمة'}</button></div>
        <div class="field" id="s-colors" ${brand() ? 'hidden' : ''}>
          <div class="label">لون الشعار</div>
          <div class="swatches">${COLORS.map((c) => `<button type="button" data-color="${c}" style="--c:${c}" aria-pressed="${st.color === c}" aria-label="لون"></button>`).join('')}</div>
        </div>
        <div class="field">
          <label class="label" for="s-price">السعر <span class="muted">(اختياري)</span></label>
          <div class="row">
            <input class="input grow price-input" id="s-price" inputmode="decimal" placeholder="0" value="${esc(st.price)}">
            <select class="input" id="s-cur" style="width:auto">${CURRENCIES.map((c) => `<option value="${c.code}" ${c.code === st.currency ? 'selected' : ''}>${c.label}</option>`).join('')}</select>
          </div>
        </div>
        <div class="field">
          <div class="label">يتجدد</div>
          <div class="seg three" id="s-cycle">${CYCLES.map((c, k) => `<button type="button" data-k="${k}">${c.l}</button>`).join('')}</div>
          <div class="row" id="s-custom" style="margin-top:8px" ${custom ? '' : 'hidden'}>
            <input class="input" id="s-n" type="number" min="1" max="999" inputmode="numeric" value="${st.every.n}" style="width:110px">
            <select class="input grow" id="s-unit"><option value="d">يوم</option><option value="w">أسبوع</option><option value="m">شهر</option><option value="y">سنة</option></select>
          </div>
        </div>
        <div class="field">
          <label class="label" for="s-start">تاريخ الاشتراك (أو آخر تجديد)</label>
          <input class="input" id="s-start" type="date" required value="${st.start}">
          <div class="hint" id="s-start-h"></div>
        </div>
        <label class="toggle" style="margin-bottom:10px"><input type="checkbox" id="s-auto" ${st.autoRenew ? 'checked' : ''}><span class="knob"></span><span><b>يتجدد تلقائيًا</b><small>شغّله إذا الخدمة تخصم من بطاقتك لحالها كل مدة. إذا مطفأ: ينتهي في موعده وتجدّده أنت</small></span></label>
        <label class="toggle"><input type="checkbox" id="s-trial" ${st.trial ? 'checked' : ''}><span class="knob"></span><span><b>تجربة مجانية</b><small>نذكّرك قبل ما تنتهي عشان تلغيه إذا ما تبيه</small></span></label>
        <div class="field" id="s-trial-row" ${st.trial ? '' : 'hidden'} style="margin-top:10px">
          <label class="label" for="s-trial-end">تنتهي التجربة في</label>
          <input class="input" id="s-trial-end" type="date" value="${st.trialEnd}">
        </div>
        <div class="result" id="s-result" style="margin-top:16px"></div>
        <div class="field">
          <div class="label">ذكّرني</div>
          <div class="chips" id="s-remind">${REMIND_OPTIONS.map((o) => `<button type="button" class="chip" data-d="${o.d}">${o.label}</button>`).join('')}</div>
        </div>
        <div class="field">
          <label class="label" for="s-site">الموقع الإلكتروني (اختياري)</label>
          <input class="input" id="s-site" dir="ltr" inputmode="url" autocomplete="off" maxlength="120" value="${esc(st.site)}" placeholder="مثال: adobe.com">
        </div>
        <div class="field">
          <label class="label" for="s-pay">طريقة الدفع (اختياري)</label>
          <input class="input" id="s-pay" maxlength="60" value="${esc(st.payment)}" placeholder="مثال: Apple Pay، بطاقة مدى">
          <div class="hint">للتذكير فقط — لا تكتب رقم البطاقة.</div>
        </div>
        <div class="field">
          <label class="label" for="s-notes">ملاحظات (اختياري)</label>
          <textarea class="input" id="s-notes" maxlength="1000" placeholder="الإيميل المسجّل، عدد الأجهزة، الباقة…">${esc(st.notes)}</textarea>
        </div>
        <button class="btn primary block" type="submit" style="height:56px;font-size:1.05rem">${ICON.check} ${editing ? 'حفظ التعديل' : 'حفظ الاشتراك'}</button>
      </form>`, (root) => {
      const f = (id) => $(`#${id}`, root);
      f('s-unit').value = st.every.unit;

      const read = () => {
        st.name = f('s-name').value.trim();
        st.price = f('s-price').value.trim();
        st.currency = f('s-cur').value;
        st.start = f('s-start').value;
        st.trial = f('s-trial').checked;
        st.autoRenew = f('s-auto').checked;
        st.trialEnd = f('s-trial-end').value;
        if (custom) st.every = { n: Math.max(1, +f('s-n').value || 1), unit: f('s-unit').value };
      };
      const paint = () => {
        $$('#s-cycle button', root).forEach((b) => {
          const c = CYCLES[b.dataset.k];
          b.setAttribute('aria-pressed', c.custom ? custom : !custom && same(c, st.every));
        });
        f('s-custom').hidden = !custom;
        f('s-trial-row').hidden = !st.trial;
        $$('#s-remind .chip', root).forEach((c) => c.setAttribute('aria-pressed', st.remind.includes(+c.dataset.d)));
        f('s-start-h').textContent = D.parse(st.start) ? `${greg(st.start)} — ${hij(st.start)}` : '';
        f('slogo').innerHTML = logo({ ...st, name: st.name || '؟' }, 'lg');
        const box = f('s-result');
        if (!D.parse(st.start)) { box.innerHTML = '<div class="t3">اختر تاريخ الاشتراك</div>'; return; }
        const d = S.subDates({ ...st, trial: st.trial && !!D.parse(st.trialEnd), last: st.start });
        const days = D.diffDays(D.today(), d.next);
        const price = +String(st.price).replace(',', '.') || 0;
        box.innerHTML = `
          <div class="big">${st.trial ? '⏳' : '🔄'}</div>
          <div>
            <div class="t1">${st.trial ? 'تنتهي التجربة المجانية' : days < 0 ? 'انتهى في' : st.autoRenew ? 'التجديد القادم' : 'ينتهي الاشتراك في'}</div>
            <div class="t2">${esc(greg(d.next))}</div>
            <div class="t3">${esc(hij(d.next))}</div>
            <div class="t4">${esc(days < 0 ? `انتهى قبل ${D.durationText(D.breakdown(d.next, D.today()), num)}` : days === 0 ? 'اليوم' : rel(d.next))}${price ? ` · ${esc(m(price, st.currency))}` : ''}${price && !st.trial ? ` <span class="muted">(${esc(m(monthlyOf({ price, every: st.every }) * 12, st.currency))} بالسنة)</span>` : ''}</div>
          </div>`;
      };

      root.addEventListener('input', () => { read(); paint(); });
      root.addEventListener('change', () => { read(); paint(); });
      root.addEventListener('click', (e) => {
        const t = e.target.closest('button'); if (!t || t.type === 'submit') return;
        if (t.closest('#s-cycle')) {
          const c = CYCLES[t.dataset.k];
          if (c.custom) { custom = true; st.every = { n: +f('s-n').value || 1, unit: f('s-unit').value }; }
          else { custom = false; st.every = { n: c.n, unit: c.unit }; f('s-n').value = c.n; f('s-unit').value = c.unit; }
          buzz(); paint();
        } else if (t.dataset.d != null && t.closest('#s-remind')) {
          const d = +t.dataset.d;
          st.remind = st.remind.includes(d) ? st.remind.filter((x) => x !== d) : [...st.remind, d];
          paint();
        } else if (t.dataset.color) {
          st.color = t.dataset.color;
          $$('#s-colors [data-color]', root).forEach((x) => x.setAttribute('aria-pressed', x === t));
          paint();
        } else if (t.id === 's-change') {
          read();
          const keep = { ...st };
          const oldSite = brandById(keep.service)?.site || '';
          openPicker((b) => openEditor({ ...keep, service: b ? b.id : '', name: b ? (keep.name && brandById(keep.service)?.name !== keep.name ? keep.name : b.name) : keep.name,
            site: !keep.site || keep.site === oldSite ? (b?.site || '') : keep.site }));
        }
      });
      f('sed').addEventListener('submit', (e) => {
        e.preventDefault();
        read();
        if (!st.name) { f('s-name').focus(); return; }
        if (!D.parse(st.start)) { f('s-start').focus(); return; }
        if (st.trial && !D.parse(st.trialEnd)) { f('s-trial-end').focus(); return; }
        st.payment = f('s-pay').value;
        st.site = siteLabel(f('s-site').value.trim().replace(/\s+/g, ''));
        st.notes = f('s-notes').value;
        if (!st.color && !brand()) st.color = COLORS[Math.abs([...st.name].reduce((a, c) => a + c.charCodeAt(0), 0)) % COLORS.length];
        S.prefs.currency = st.currency; S.savePrefs();
        const saved = S.upsert({ ...st, last: st.start, emoji: st.emoji || '🔁' });
        buzz(20);
        closeSheet();
        toast(editing ? 'تم الحفظ' : `تمت الإضافة — ${saved.trial ? 'تنتهي التجربة' : 'يتجدد'} ${rel(saved.next)}`);
        ui.afterAdd?.();
      });
      paint();
      if (!editing && !st.name) setTimeout(() => f('s-name').focus(), 350);
    });
  }

  // ===== التفاصيل =====
  function openDetail(id) {
    const raw = S.get(id);
    if (!raw) return;
    const s = decorate(raw);
    const remindTxt = (s.remind || []).slice().sort((a, b) => b - a)
      .map((d) => REMIND_OPTIONS.find((o) => o.d === d)?.label || `قبل ${num(d)} يوم`).join('، ') || 'بدون';
    openSheet(`
      ${head('')}
      <div class="u-${s.u}" style="--u:var(--${s.u === 'off' ? 'faint' : s.u})">
        <div class="sub-detail-head">${logo(s, 'xl')}<div><h2>${esc(s.name)}</h2>
          <div class="muted">${s.price ? `${esc(m(s.price, s.currency))} · ` : ''}${esc(cycleText(s.every, num))}</div></div></div>
        ${s.cancelled ? `<div class="banner" style="margin-bottom:14px"><span style="font-size:1.3rem">🚫</span><div class="grow"><b>ألغيت هذا الاشتراك${s.cancelledOn ? ` في ${esc(greg(s.cancelledOn, 'short'))}` : ''}</b><br>ما راح نذكّرك فيه${s.monthly ? `، وتوفّر ${esc(m(s.monthly * 12, s.currency))} بالسنة 👏` : ''}.</div></div>` : `
        ${s.ended ? `<div class="banner ended-banner"><span style="font-size:1.3rem">⚠️</span><div class="grow"><b>الاشتراك انتهى في ${esc(greg(s.next, 'short'))}</b><br>${esc(whenText(s))} — جدّدته؟ ولا ألغيته؟</div></div>` : ''}
        <div class="countdown ${s.monthly ? '' : 'one'}">
          <div><b>${s.ended ? num(-s.days) : s.days === 0 ? 'اليوم' : num(s.days)}</b><span>${s.ended ? 'يوم من الانتهاء' : s.days === 0 ? (s.trialLive ? 'تنتهي التجربة' : s.autoRenew ? 'يتجدد' : 'ينتهي') : (s.trialLive ? 'لنهاية التجربة' : s.autoRenew ? 'للتجديد' : 'للانتهاء')}</span></div>
          ${s.monthly ? `<div><b>${esc(m(s.monthly, s.currency))}</b><span>بالشهر</span></div>
          <div><b>${esc(m(s.monthly * 12, s.currency))}</b><span>بالسنة</span></div>` : ''}
        </div>
        ${s.ended ? '' : `<div class="big-rel">${s.trialLive ? `⏳ التجربة المجانية تنتهي ${esc(whenText(s))} — ألغِه قبلها إذا ما تبيه` : s.autoRenew ? `يتجدد تلقائيًا ${esc(whenText(s))}` : `ينتهي ${esc(whenText(s))}`}</div>`}`}
        <dl class="info">
          ${s.cancelled ? '' : `<div><dt>${dueLabel(s)}</dt><dd>${esc(greg(s.next))}<small>${esc(hij(s.next))}</small></dd></div>`}
          <div><dt>${(s.history || []).length ? 'آخر تجديد' : 'تاريخ الاشتراك'}</dt><dd>${esc(greg(s.last))}<small>${esc(hij(s.last))}</small></dd></div>
          <div><dt>المدة</dt><dd>${esc(cycleText(s.every, num))}${s.autoRenew ? '<small>يتجدد تلقائيًا</small>' : ''}</dd></div>
          ${s.site ? `<div><dt>الموقع</dt><dd><a class="site-link" href="${esc(siteUrl(s.site))}" target="_blank" rel="noopener" dir="ltr">${esc(siteLabel(s.site))} ↗</a></dd></div>` : ''}
          ${s.payment ? `<div><dt>طريقة الدفع</dt><dd>${esc(s.payment)}</dd></div>` : ''}
          ${s.cancelled ? '' : `<div><dt>التذكير</dt><dd>${esc(remindTxt)}</dd></div>`}
        </dl>
        ${s.notes ? `<div class="notes">${esc(s.notes)}</div>` : ''}
        <div class="actions">
          ${s.cancelled || s.autoRenew ? '' : `<button class="btn primary wide" id="sd-renew" style="height:54px">${ICON.check} جدّدت الاشتراك اليوم</button>
          <button class="btn" id="sd-renew-other">${ICON.cal} جدّدته بتاريخ آخر</button>`}
          <button class="btn ${s.cancelled || s.autoRenew ? 'primary' : ''}" id="sd-edit">${ICON.edit} تعديل</button>
          <button class="btn" id="sd-cancel">${s.cancelled ? '↩️ رجّعت الاشتراك' : '🚫 ألغيت الاشتراك'}</button>
          ${s.cancelled ? '' : `<button class="btn" id="sd-ics">${ICON.cal} أضف للتقويم</button>`}
          <button class="btn danger" id="sd-del">${ICON.trash} حذف</button>
        </div>
        <div id="renewRow" class="row" style="margin-top:10px" hidden>
          <input class="input grow" type="date" id="renewDate" value="${s.ended ? s.next : D.today()}">
          <button class="btn primary" id="renewSave">حفظ</button>
        </div>
        ${(s.history || []).length ? `<h4 class="sec">سجل الاشتراك</h4><ul class="history">${[s.last, ...s.history].map((d, k) =>
          `<li><b>${esc(greg(d, 'short'))}</b><span>${k === 0 ? 'آخر تجديد' : esc(hij(d))}</span></li>`).join('')}</ul>` : ''}
      </div>`, (root) => {
      $('#sd-edit', root).onclick = () => { closeSheet(); setTimeout(() => openEditor(raw), 120); };
      const renew = (date) => {
        const snap = { ...raw };
        const after = S.renewSub(raw.id, date);
        buzz([15, 40, 15]);
        closeSheet();
        toast(`👌 جدّدنا «${raw.name}» — ينتهي ${rel(after.next)}`, { label: 'تراجع', run: () => S.restore(snap) });
      };
      const r1 = $('#sd-renew', root);
      if (r1) r1.onclick = () => renew(D.today());
      const r2 = $('#sd-renew-other', root);
      if (r2) r2.onclick = () => { $('#renewRow', root).hidden = false; $('#renewDate', root).focus(); };
      const r3 = $('#renewSave', root);
      if (r3) r3.onclick = () => { const d = $('#renewDate', root).value; if (D.parse(d)) renew(d); };
      $('#sd-cancel', root).onclick = () => {
        const snap = { ...raw };
        S.upsert({ ...raw, cancelled: !raw.cancelled, cancelledOn: raw.cancelled ? '' : D.today(), last: raw.start || raw.last });
        closeSheet();
        toast(raw.cancelled ? `رجّعنا «${raw.name}» للاشتراكات النشطة` : `تم — «${raw.name}» صار ملغي وما راح نذكّرك فيه`, { label: 'تراجع', run: () => S.restore(snap) });
      };
      const ics = $('#sd-ics', root);
      if (ics) ics.onclick = () => download(`${s.name}.ics`, icsFor(s), 'text/calendar');
      let armed = false;
      $('#sd-del', root).onclick = (e) => {
        if (!armed) { armed = true; e.currentTarget.innerHTML = `${ICON.trash} اضغط مرة ثانية للتأكيد`; return; }
        const snap = { ...raw };
        S.remove(raw.id);
        closeSheet();
        toast(`تم حذف «${raw.name}»`, { label: 'تراجع', run: () => S.restore(snap) });
      };
    });
  }

  // تقويم يتكرر مع كل تجديد
  function icsFor(s) {
    const ymd = (d) => d.replace(/-/g, '');
    const e = (t) => String(t || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
    const trig = (d) => { const h = d * 24 - 9; return h <= 0 ? `PT${-h}H` : `-PT${h}H`; };
    const freq = { d: 'DAILY', w: 'WEEKLY', m: 'MONTHLY', y: 'YEARLY' }[s.every.unit];
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const title = `${s.trialLive ? 'نهاية تجربة' : 'تجديد اشتراك'} ${s.name}${s.price ? ` — ${m(s.price, s.currency)}` : ''}`;
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Baddilha//AR', 'BEGIN:VEVENT', `UID:${s.id}-sub@baddilha`, `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${ymd(s.next)}`, `DTEND;VALUE=DATE:${ymd(D.addDays(s.next, 1))}`,
      s.trialLive ? '' : `RRULE:FREQ=${freq};INTERVAL=${s.every.n}`,
      `SUMMARY:${e(title)}`, s.notes ? `DESCRIPTION:${e(s.notes)}` : '',
      ...(Array.isArray(s.remind) ? s.remind : SUB_REMIND).flatMap((d) => ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${e(title)}`, `TRIGGER:${trig(d)}`, 'END:VALARM']),
      'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).join('\r\n');
  }

  // أحداث الصفحة
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-sub],[data-sub-f],[data-sub-act]');
    if (!t || !t.closest('#subsView')) return;
    if (t.dataset.subF) { view.f = t.dataset.subF; buzz(); render(); return; }
    if (t.dataset.subAct === 'add') { openPicker(); return; }
    if (t.dataset.sub) openDetail(t.dataset.sub);
  });

  return { render, openPicker, openEditor, openDetail, logo };
}
