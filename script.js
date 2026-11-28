/* =========================================================
   1) الثيم (فاتح / غامق)
   ========================================================= */
const html = document.documentElement;
const themeBtn = document.getElementById('themeBtn');
const savedTheme = localStorage.getItem('theme') || 'dark';
html.setAttribute('data-theme', savedTheme);
themeBtn.textContent = savedTheme === 'dark' ? '🌙' : '☀️';

themeBtn.addEventListener('click', () => {
  const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
  themeBtn.textContent = next === 'dark' ? '🌙' : '☀️';
});

/* =========================================================
   2) أدوات مساعدة
   ========================================================= */
const fmt = n => Number(n).toLocaleString('en-US', { maximumFractionDigits: 4 });

function rows(arr) {
  return '<div class="rows">' +
    arr.map(([k, v]) => `<div class="row"><span>${k}</span><strong>${v}</strong></div>`).join('') +
    '</div>';
}

const CUR_NAMES = {
  USD:'دولار أمريكي', EUR:'يورو', GBP:'جنيه إسترليني', SAR:'ريال سعودي',
  AED:'درهم إماراتي', EGP:'جنيه مصري', KWD:'دينار كويتي', QAR:'ريال قطري',
  MAD:'درهم مغربي', DZD:'دينار جزائري', TND:'دينار تونسي', JOD:'دينار أردني',
  TRY:'ليرة تركية', CAD:'دولار كندي', AUD:'دولار أسترالي'
};

/* =========================================================
   3) تعريف الأدوات
   ========================================================= */
const TOOLS = {

  /* ---------- حاسبة العمر ---------- */
  age: {
    icon: '🎂',
    title: 'حاسبة العمر',
    desc: 'اعرف عمرك بالسنوات والأشهر والأيام وكم بقي لعيد ميلادك',
    html: `
      <label class="lbl">تاريخ الميلاد</label>
      <input type="date" id="ageIn" class="inp">
      <button class="btn" id="ageGo">احسب عمري</button>
      <div class="res" id="ageOut"></div>`,
    init() {
      const inp = document.getElementById('ageIn');
      inp.max = new Date().toISOString().slice(0, 10);
      document.getElementById('ageGo').onclick = () => {
        const out = document.getElementById('ageOut');
        if (!inp.value) { out.innerHTML = '<span class="err">اختر تاريخ الميلاد أولاً</span>'; return; }
        const b = new Date(inp.value + 'T00:00:00');
        const n = new Date();
        if (b > n) { out.innerHTML = '<span class="err">التاريخ في المستقبل!</span>'; return; }

        let y = n.getFullYear() - b.getFullYear();
        let m = n.getMonth() - b.getMonth();
        let d = n.getDate() - b.getDate();
        if (d < 0) { m--; d += new Date(n.getFullYear(), n.getMonth(), 0).getDate(); }
        if (m < 0) { y--; m += 12; }

        const totalDays = Math.floor((n - b) / 864e5);
        let nb = new Date(n.getFullYear(), b.getMonth(), b.getDate());
        if (nb < n) nb.setFullYear(n.getFullYear() + 1);
        const left = Math.round((nb - n) / 864e5);

        out.innerHTML = rows([
          ['عمرك بالضبط', `${y} سنة و ${m} شهر و ${d} يوم`],
          ['إجمالي الأيام', fmt(totalDays)],
          ['إجمالي الساعات', fmt(totalDays * 24)],
          ['عيد ميلادك القادم', left === 0 ? '🎉 اليوم! كل عام وأنت بخير' : `بعد ${left} يوم`]
        ]);
      };
    }
  },

  /* ---------- حاسبة الخصم ---------- */
  discount: {
    icon: '🏷️',
    title: 'حاسبة الخصم',
    desc: 'احسب السعر بعد الخصم ومقدار التوفير في ثانية',
    html: `
      <label class="lbl">السعر الأصلي</label>
      <input type="number" id="dPrice" class="inp" placeholder="مثال: 250" min="0">
      <label class="lbl">نسبة الخصم (%)</label>
      <input type="number" id="dPct" class="inp" placeholder="مثال: 30" min="0" max="100">
      <button class="btn" id="dGo">احسب</button>
      <div class="res" id="dOut"></div>`,
    init() {
      document.getElementById('dGo').onclick = () => {
        const p = parseFloat(document.getElementById('dPrice').value);
        const pc = parseFloat(document.getElementById('dPct').value);
        const out = document.getElementById('dOut');
        if (isNaN(p) || isNaN(pc)) { out.innerHTML = '<span class="err">أدخل السعر ونسبة الخصم</span>'; return; }
        const save = p * pc / 100;
        out.innerHTML = rows([
          ['السعر بعد الخصم', fmt(p - save)],
          ['مقدار التوفير', fmt(save)],
          ['السعر الأصلي', fmt(p)]
        ]);
      };
    }
  },

  /* ---------- ضريبة القيمة المضافة ---------- */
  vat: {
    icon: '🧾',
    title: 'حاسبة الضريبة',
    desc: 'أضف أو استخرج ضريبة القيمة المضافة من أي مبلغ',
    html: `
      <label class="lbl">المبلغ</label>
      <input type="number" id="vAmt" class="inp" placeholder="مثال: 1000" min="0">
      <label class="lbl">نسبة الضريبة (%)</label>
      <input type="number" id="vRate" class="inp" value="15" min="0">
      <label class="lbl">نوع العملية</label>
      <select id="vMode" class="sel">
        <option value="add">إضافة الضريبة للمبلغ</option>
        <option value="remove">المبلغ شامل الضريبة (استخراج)</option>
      </select>
      <button class="btn" id="vGo">احسب</button>
      <div class="res" id="vOut"></div>`,
    init() {
      document.getElementById('vGo').onclick = () => {
        const a = parseFloat(document.getElementById('vAmt').value);
        const r = parseFloat(document.getElementById('vRate').value);
        const mode = document.getElementById('vMode').value;
        const out = document.getElementById('vOut');
        if (isNaN(a) || isNaN(r)) { out.innerHTML = '<span class="err">أدخل المبلغ والنسبة</span>'; return; }
        let base, tax, total;
        if (mode === 'add') { base = a; tax = a * r / 100; total = a + tax; }
        else { total = a; base = a / (1 + r / 100); tax = total - base; }
        out.innerHTML = rows([
          ['المبلغ قبل الضريبة', fmt(base.toFixed(2))],
          ['قيمة الضريبة', fmt(tax.toFixed(2))],
          ['المبلغ النهائي', fmt(total.toFixed(2))]
        ]);
      };
    }
  },

  /* ---------- حاسبة القرض ---------- */
  loan: {
    icon: '🏦',
    title: 'حاسبة القرض',
    desc: 'اعرف القسط الشهري وإجمالي الفوائد قبل الاقتراض',
    html: `
      <label class="lbl">مبلغ القرض</label>
      <input type="number" id="lAmt" class="inp" placeholder="مثال: 50000" min="0">
      <label class="lbl">نسبة الفائدة السنوية (%)</label>
      <input type="number" id="lRate" class="inp" placeholder="مثال: 6" min="0" step="0.1">
      <label class="lbl">مدة السداد (بالسنوات)</label>
      <input type="number" id="lYears" class="inp" placeholder="مثال: 5" min="1">
      <button class="btn" id="lGo">احسب القسط</button>
      <div class="res" id="lOut"></div>`,
    init() {
      document.getElementById('lGo').onclick = () => {
        const P = parseFloat(document.getElementById('lAmt').value);
        const rate = parseFloat(document.getElementById('lRate').value);
        const yrs = parseFloat(document.getElementById('lYears').value);
        const out = document.getElementById('lOut');
        if (isNaN(P) || isNaN(rate) || isNaN(yrs)) { out.innerHTML = '<span class="err">أكمل جميع الحقول</span>'; return; }
        const n = yrs * 12;
        const r = rate / 100 / 12;
        const monthly = r === 0 ? P / n : (P * r) / (1 - Math.pow(1 + r, -n));
        const total = monthly * n;
        out.innerHTML = rows([
          ['القسط الشهري', fmt(monthly.toFixed(2))],
          ['إجمالي المدفوعات', fmt(total.toFixed(2))],
          ['إجمالي الفوائد', fmt((total - P).toFixed(2))],
          ['عدد الأقساط', n]
        ]);
      };
    }
  },

  /* ---------- عداد الكلمات ---------- */
  words: {
    icon: '📝',
    title: 'عداد الكلمات',
    desc: 'احسب عدد الكلمات والأحرف وزمن القراءة لنصك',
    html: `
      <label class="lbl">اكتب أو الصق النص</label>
      <textarea id="wText" class="inp" placeholder="الصق نصك هنا..."></textarea>
      <div class="res" id="wOut"></div>`,
    init() {
      const t = document.getElementById('wText');
      const out = document.getElementById('wOut');
      const update = () => {
        const v = t.value;
        const words = v.trim() ? v.trim().split(/\s+/).length : 0;
        const chars = v.length;
        const noSpace = v.replace(/\s/g, '').length;
        const lines = v.trim() ? v.trim().split(/\n/).length : 0;
        const minutes = Math.ceil(words / 200);
        out.innerHTML = rows([
          ['عدد الكلمات', fmt(words)],
          ['عدد الأحرف', fmt(chars)],
          ['أحرف بدون مسافات', fmt(noSpace)],
          ['عدد الأسطر', fmt(lines)],
          ['زمن القراءة التقريبي', words ? `${minutes} دقيقة` : '0 دقيقة']
        ]);
      };
      t.addEventListener('input', update);
      update();
    }
  },

  /* ---------- مولد كلمة المرور ---------- */
  password: {
    icon: '🔐',
    title: 'مولد كلمة مرور',
    desc: 'أنشئ كلمة مرور قوية وعشوائية غير قابلة للتخمين',
    html: `
      <label class="lbl">طول كلمة المرور: <strong id="pLenV">16</strong></label>
      <input type="range" id="pLen" min="6" max="48" value="16">
      <div class="chk-row">
        <label><input type="checkbox" id="pUp" checked> أحرف كبيرة</label>
        <label><input type="checkbox" id="pNum" checked> أرقام</label>
        <label><input type="checkbox" id="pSym" checked> رموز</label>
      </div>
      <div class="pass-out" id="pOut">—</div>
      <button class="btn" id="pCopy">📋 نسخ كلمة المرور</button>`,
    init() {
      const len = document.getElementById('pLen');
      const out = document.getElementById('pOut');
      const gen = () => {
        let chars = 'abcdefghijklmnopqrstuvwxyz';
        if (document.getElementById('pUp').checked) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        if (document.getElementById('pNum').checked) chars += '0123456789';
        if (document.getElementById('pSym').checked) chars += '!@#$%^&*()_+-=[]{}?';
        const arr = new Uint32Array(Number(len.value));
        crypto.getRandomValues(arr);
        let s = '';
        for (const x of arr) s += chars[x % chars.length];
        out.textContent = s;
      };
      len.oninput = () => {
        document.getElementById('pLenV').textContent = len.value;
        gen();
      };
      ['pUp', 'pNum', 'pSym'].forEach(id => document.getElementById(id).onchange = gen);
      document.getElementById('pCopy').onclick = function () {
        const text = out.textContent;
        if (!text || text === '—') return;
        navigator.clipboard.writeText(text).then(() => {
          this.textContent = '✅ تم النسخ!';
          setTimeout(() => this.textContent = '📋 نسخ كلمة المرور', 1600);
        });
      };
      gen();
    }
  },

  /* ---------- محول الوحدات ---------- */
  units: {
    icon: '📐',
    title: 'محول الوحدات',
    desc: 'حوّل بين وحدات الطول والوزن والمساحة والحجم بسهولة',
    html: `
      <label class="lbl">نوع الوحدة</label>
      <select id="uCat" class="sel">
        <option>الطول</option><option>الوزن</option><option>المساحة</option><option>الحجم</option>
      </select>
      <label class="lbl">القيمة</label>
      <input type="number" id="uVal" class="inp" value="1">
      <label class="lbl">من</label>
      <select id="uFrom" class="sel"></select>
      <label class="lbl">إلى</label>
      <select id="uTo" class="sel"></select>
      <div class="res" id="uOut"></div>`,
    init() {
      const UNITS = {
        'الطول': { 'مليمتر': 0.001, 'سنتيمتر': 0.01, 'متر': 1, 'كيلومتر': 1000, 'إنش': 0.0254, 'قدم': 0.3048, 'ميل': 1609.344 },
        'الوزن': { 'مليجرام': 1e-6, 'جرام': 0.001, 'كيلوجرام': 1, 'طن': 1000, 'باوند': 0.453592, 'أونصة': 0.0283495 },
        'المساحة': { 'متر مربع': 1, 'كيلومتر مربع': 1e6, 'هكتار': 10000, 'قدم مربع': 0.092903, 'فدان': 4046.86 },
        'الحجم': { 'مليلتر': 0.001, 'لتر': 1, 'متر مكعب': 1000, 'جالون': 3.78541 }
      };
      const cat = document.getElementById('uCat');
      const from = document.getElementById('uFrom');
      const to = document.getElementById('uTo');
      const val = document.getElementById('uVal');
      const out = document.getElementById('uOut');

      const fill = () => {
        const keys = Object.keys(UNITS[cat.value]);
        const opts = keys.map(k => `<option>${k}</option>`).join('');
        from.innerHTML = opts;
        to.innerHTML = opts;
        to.selectedIndex = Math.min(1, keys.length - 1);
        calc();
      };
      const calc = () => {
        const v = parseFloat(val.value);
        if (isNaN(v)) { out.innerHTML = ''; return; }
        const g = UNITS[cat.value];
        const res = v * g[from.value] / g[to.value];
        out.innerHTML = rows([[`${fmt(v)} ${from.value}`, `${fmt(+res.toFixed(6))} ${to.value}`]]);
      };
      cat.onchange = fill;
      from.onchange = calc;
      to.onchange = calc;
      val.oninput = calc;
      fill();
    }
  },

  /* ---------- محول العملات ---------- */
  currency: {
    icon: '💱',
    title: 'محول العملات',
    desc: 'أسعار صرف محدّثة لحظياً بين 15 عملة عالمية',
    html: `
      <label class="lbl">المبلغ</label>
      <input type="number" id="cVal" class="inp" value="100" min="0">
      <label class="lbl">من عملة</label>
      <select id="cFrom" class="sel"></select>
      <label class="lbl">إلى عملة</label>
      <select id="cTo" class="sel"></select>
      <button class="btn" id="cGo">تحويل</button>
      <div class="res" id="cOut"></div>`,
    async init() {
      const list = ['USD','EUR','GBP','SAR','AED','EGP','KWD','QAR','MAD','DZD','TND','JOD','TRY','CAD','AUD'];
      const from = document.getElementById('cFrom');
      const to = document.getElementById('cTo');
      const out = document.getElementById('cOut');
      const opts = list.map(c => `<option value="${c}">${CUR_NAMES[c] || c} (${c})</option>`).join('');
      from.innerHTML = opts;
      to.innerHTML = opts;
      to.value = 'SAR';

      out.innerHTML = '<span class="muted">⏳ جاري تحميل أسعار الصرف...</span>';
      let rates = null;
      try {
        const r = await fetch('https://open.er-api.com/v6/latest/USD');
        const j = await r.json();
        if (j && j.rates) {
          rates = j.rates;
          out.innerHTML = '<span class="muted">✅ الأسعار محدّثة — اضغط تحويل</span>';
        } else throw new Error();
      } catch (e) {
        out.innerHTML = '<span class="err">⚠️ تعذر تحميل أسعار الصرف. تحقق من اتصالك بالإنترنت.</span>';
      }

      document.getElementById('cGo').onclick = () => {
        if (!rates) { out.innerHTML = '<span class="err">الأسعار غير متاحة حالياً</span>'; return; }
        const v = parseFloat(document.getElementById('cVal').value) || 0;
        const res = v / rates[from.value] * rates[to.value];
        out.innerHTML = rows([
          [`${fmt(v)} ${from.value}`, `${fmt(res.toFixed(2))} ${to.value}`],
          ['سعر الصرف', `1 ${from.value} = ${fmt((rates[to.value] / rates[from.value]).toFixed(4))} ${to.value}`]
        ]);
      };
    }
  },

  /* ---------- مولد QR ---------- */
  qr: {
    icon: '📱',
    title: 'مولد رمز QR',
    desc: 'أنشئ رمز QR لأي رابط أو نص في ثانية واحدة',
    html: `
      <label class="lbl">النص أو الرابط</label>
      <input type="text" id="qText" class="inp" placeholder="https://example.com">
      <button class="btn" id="qGo">توليد الرمز</button>
      <div class="qr-box" id="qOut"></div>`,
    init() {
      const t = document.getElementById('qText');
      const box = document.getElementById('qOut');
      let timer;
      const gen = () => {
        const v = t.value.trim();
        if (!v) { box.innerHTML = ''; return; }
        box.innerHTML = `<img src="https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(v)}" alt="رمز QR" width="220" height="220">`;
      };
      document.getElementById('qGo').onclick = gen;
      t.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(gen, 500); });
    }
  }
};

/* =========================================================
   4) رسم بطاقات الأدوات
   ========================================================= */
const grid = document.getElementById('grid');

function renderGrid(filter = '') {
  const q = filter.trim().toLowerCase();
  grid.innerHTML = '';
  let count = 0;
  Object.entries(TOOLS).forEach(([id, t]) => {
    if (q && !(t.title.toLowerCase().includes(q) || t.desc.toLowerCase().includes(q))) return;
    count++;
    const card = document.createElement('article');
    card.className = 'card';
    card.innerHTML = `
      <div class="card-icon">${t.icon}</div>
      <h3>${t.title}</h3>
      <p>${t.desc}</p>
      <span class="card-btn">افتح الأداة ←</span>`;
    card.addEventListener('click', () => openTool(id));
    grid.appendChild(card);
  });
  if (!count) grid.innerHTML = '<p class="muted" style="grid-column:1/-1;text-align:center;padding:30px">لا توجد نتائج مطابقة 🔍</p>';
}
renderGrid();

document.getElementById('search').addEventListener('input', e => renderGrid(e.target.value));

/* =========================================================
   5) المودال
   ========================================================= */
const modal = document.getElementById('modal');
const mTitle = document.getElementById('mTitle');
const mBody = document.getElementById('mBody');

function openTool(id) {
  const t = TOOLS[id];
  if (!t) return;
  mTitle.textContent = t.icon + '  ' + t.title;
  mBody.innerHTML = t.html;
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
  if (typeof t.init === 'function') t.init();
}

function closeModal() {
  modal.classList.remove('open');
  document.body.style.overflow = '';
  mBody.innerHTML = '';
}

document.getElementById('mClose').onclick = closeModal;
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

/* أداة عشوائية */
document.getElementById('randomTool').onclick = () => {
  const keys = Object.keys(TOOLS);
  openTool(keys[Math.floor(Math.random() * keys.length)]);
};

/* السنة في الفوتر */
document.getElementById('year').textContent = new Date().getFullYear();
