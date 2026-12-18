/* ============================================================================
   tools-extra.js — أدوات طالب علم إضافية (8 أدوات جديدة فوق الـ16 القائمة)
   منصة «اختبر معلوماتك — نور الإيمان والمعرفة»

   الأدوات: معدل تراكمي GPA، مخطط مراجعة متباعدة، هدف قراءة يومي،
   خصم وضريبة قيمة مضافة، تنظيف نص عربي، تكرار كلمات وكلمات مفتاحية،
   فروق تواريخ وموعد تسليم، محوّل عملات بأسعار يدوية (لا سعر حي).
   بلا تكرار لأدوات learn-tools/app القائمة (أذكار، قبلة، مواقيت، تسبيح،
   زكاة، مواريث، ختمة، نسبة نجاح، مؤقّت، خطة مراجعة، عدّاد نصوص، آلة
   علمية، عمر، وحدات، تاريخ، أرقام).

   الواجهة العامة على window.NourToolsExtra:
     NourToolsExtra.html()       HTML البطاقات الثماني (section.tool-card لكل
                                 أداة، بعنوان قصير وسطر حدود استخدام)
     NourToolsExtra.wire(root)   ربط أحداث الأدوات داخل root (مرة واحدة لكل بطاقة)
     NourToolsExtra.calc         دوال حساب نقية قابلة للاختبار في Node:
       gpa(courses, scale, prior)        courses:[{name,hours,grade}]
                                         grade حرفي (A+..F) أو نقاط رقمية،
                                         scale: 4 أو 5، prior:{hours,gpa} اختياري
       spacedReview(startISO)            [{afterDays, iso}] عند 1،3،7،14،30
       readingGoal({total,read,daily,startISO})
       discountVat(price, discountPct, vatPct)
       cleanArabic(text, opts)           {diacritics,tatweel,hamza,ya,ta,spaces}
       wordFreq(text, {limit,stopwords}) {total,unique,rows:[{word,count,pct}]}
       dateDiff(fromISO, toISO) / addDaysISO(iso, days)
       convertCurrency(amount, rate)     rate: قيمة الوحدة الواحدة من عملة
                                         المصدر بعملة الهدف، يدخله المستخدم
     NourToolsExtra._test()      اختبارات بحسابات معروفة:
                                 {ok, pass, total, failures[]}

   الأرقام كلها لاتينية معزولة عبر NourNum (js/num-format.js) إن حُمّل،
   وإلا احتياطي محلي بنفس الصيغة والعزل. الأنماط في css/extra-tools.css.
   لا أسعار حية ولا فتوى ولا وعود؛ كل أداة بسطر حدود صريح.
   ============================================================================ */
(function (root) {
  'use strict';

  /* ---------------- مساعدات عامة ---------------- */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function N() { return root.NourNum || null; }
  function fmt(n, d) {
    if (N()) return N().fmt(n, d);
    var v = Number(n);
    if (!isFinite(v)) return '—';
    return v.toLocaleString('en-US', d == null
      ? { maximumFractionDigits: 10 }
      : { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  function money(n) {
    if (N()) return N().money(n);
    var v = Number(n);
    return isFinite(v) ? v.toLocaleString('en-US', { maximumFractionDigits: 2 }) : '—';
  }
  function pct(n, d) {
    if (N()) return N().percent(n, d);
    var s = fmt(n, d);
    return s === '—' ? s : s + '%';
  }
  /* رقم/نص معزول اتجاهياً داخل HTML */
  function W(v, d) {
    if (N()) return N().wrap(v, d);
    return '<bdi dir="ltr" class="num-ltr">' + esc(fmt(v, d)) + '</bdi>';
  }
  function Wmoney(v) {
    return '<bdi dir="ltr" class="num-ltr">' + esc(money(v)) + '</bdi>';
  }
  function Wpct(v, d) {
    return '<bdi dir="ltr" class="num-ltr">' + esc(pct(v, d)) + '</bdi>';
  }
  /* قراءة رقم من حقل: يقبل أرقاماً مشرقية وفاصلة عشرية عربية */
  function parseNum(v) {
    if (N() && N().parse) return N().parse(v);
    var s = String(v == null ? '' : v).trim()
      .replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); })
      .replace(/٫/g, '.').replace(/[٬,]/g, '');
    return s === '' ? NaN : Number(s);
  }
  function round2(n) { return Math.round(n * 100) / 100; }

  /* ---------------- تواريخ (UTC حتى لا تؤثر المنطقة الزمنية) ---------------- */
  var WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  function parseISO(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || '').trim());
    if (!m) return null;
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    if (d.getUTCFullYear() !== +m[1] || d.getUTCMonth() !== +m[2] - 1 ||
        d.getUTCDate() !== +m[3]) return null;
    return d;
  }
  function toISO(d) {
    function p(x) { return String(x).padStart(2, '0'); }
    return d.getUTCFullYear() + '-' + p(d.getUTCMonth() + 1) + '-' + p(d.getUTCDate());
  }
  function todayISO() {
    var d = new Date();
    function p(x) { return String(x).padStart(2, '0'); }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function addDaysISO(iso, days) {
    var d = parseISO(iso);
    if (!d || !isFinite(Number(days))) return null;
    d.setUTCDate(d.getUTCDate() + Math.trunc(Number(days)));
    return toISO(d);
  }
  function dateDiff(fromISO, toISODate) {
    var a = parseISO(fromISO), b = parseISO(toISODate);
    if (!a || !b) return null;
    var days = Math.round((b - a) / 86400000);
    return { days: days, absDays: Math.abs(days),
             weeks: Math.floor(Math.abs(days) / 7),
             restDays: Math.abs(days) % 7,
             inclusive: Math.abs(days) + 1 };
  }
  function dateLabel(iso) {
    var d = parseISO(iso);
    if (!d) return esc(iso);
    return WEEKDAYS[d.getUTCDay()] + ' ' + W(iso);
  }

  /* ==========================================================================
     حسابات نقية
     ========================================================================== */

  /* ---- (أ) المعدل التراكمي GPA ---- */
  var GRADE_POINTS = {
    4: { 'A+': 4, 'A': 4, 'A-': 3.7, 'B+': 3.3, 'B': 3, 'B-': 2.7,
         'C+': 2.3, 'C': 2, 'C-': 1.7, 'D+': 1.3, 'D': 1, 'D-': 0.7, 'F': 0 },
    5: { 'A+': 5, 'A': 4.75, 'A-': 4.5, 'B+': 4.5, 'B': 4, 'B-': 3.5,
         'C+': 3.5, 'C': 3, 'C-': 2.5, 'D+': 2.5, 'D': 2, 'D-': 1.5, 'F': 1 }
  };
  function gradePoints(grade, scale) {
    if (grade == null || String(grade).trim() === '') return null;
    var g = String(grade).trim().toUpperCase().replace(/\s+/g, '');
    var map = GRADE_POINTS[scale] || GRADE_POINTS[4];
    if (Object.prototype.hasOwnProperty.call(map, g)) return map[g];
    var n = parseNum(g);
    if (isFinite(n) && n >= 0 && n <= scale) return n;
    return null;
  }
  function gpa(courses, scale, prior) {
    scale = Number(scale) === 5 ? 5 : 4;
    var hours = 0, points = 0, valid = 0, invalid = [];
    (courses || []).forEach(function (c, i) {
      var h = parseNum(c && c.hours);
      var p = gradePoints(c && c.grade, scale);
      var hasAny = c && (String(c.name || '').trim() ||
                         String(c.hours == null ? '' : c.hours).trim() ||
                         String(c.grade == null ? '' : c.grade).trim());
      if (!hasAny) return;
      if (!isFinite(h) || h <= 0 || p === null) {
        invalid.push((c && String(c.name || '').trim()) || ('مادة ' + (i + 1)));
        return;
      }
      hours += h; points += h * p; valid++;
    });
    var priorHours = prior ? parseNum(prior.hours) : NaN;
    var priorGpa = prior ? parseNum(prior.gpa) : NaN;
    var hasPrior = isFinite(priorHours) && priorHours > 0 &&
                   isFinite(priorGpa) && priorGpa >= 0 && priorGpa <= scale;
    var totalHours = hours + (hasPrior ? priorHours : 0);
    var totalPoints = points + (hasPrior ? priorHours * priorGpa : 0);
    return {
      ok: valid > 0 && invalid.length === 0,
      scale: scale, valid: valid, invalid: invalid,
      termHours: hours, termPoints: round2(points),
      termGpa: hours ? points / hours : null,
      hasPrior: hasPrior,
      totalHours: totalHours, totalPoints: round2(totalPoints),
      gpa: totalHours ? totalPoints / totalHours : null
    };
  }

  /* ---- (ب) مراجعة متباعدة ---- */
  var SPACED_DAYS = [1, 3, 7, 14, 30];
  function spacedReview(startISO) {
    if (!parseISO(startISO)) return null;
    return SPACED_DAYS.map(function (d) {
      return { afterDays: d, iso: addDaysISO(startISO, d) };
    });
  }

  /* ---- (ج) هدف قراءة يومي ---- */
  function readingGoal(opts) {
    opts = opts || {};
    var total = parseNum(opts.total), read = parseNum(opts.read),
        daily = parseNum(opts.daily);
    var start = parseISO(opts.startISO) ? opts.startISO : todayISO();
    if (!isFinite(total) || total <= 0) return { ok: false, error: 'أدخل مجموع صفحات الكتاب أكبر من صفر.' };
    if (!isFinite(read) || read < 0) return { ok: false, error: 'أدخل عدد الصفحات المقروءة (صفراً أو أكثر).' };
    if (read > total) return { ok: false, error: 'المقروء أكبر من مجموع الصفحات؛ راجع الرقمين.' };
    if (!isFinite(daily) || daily <= 0) return { ok: false, error: 'أدخل هدفاً يومياً أكبر من صفر صفحة.' };
    var remaining = total - read;
    var days = remaining === 0 ? 0 : Math.ceil(remaining / daily);
    return {
      ok: true, total: total, read: read, daily: daily, startISO: start,
      remaining: remaining, days: days,
      percentDone: total ? (read / total) * 100 : 0,
      /* يوم البدء أول أيام القراءة، فالإتمام بعد (الأيام-1) من البدء */
      finishISO: days === 0 ? start : addDaysISO(start, days - 1)
    };
  }

  /* ---- (د) خصم وضريبة قيمة مضافة ---- */
  function discountVat(price, discountPct, vatPct) {
    price = parseNum(price); discountPct = parseNum(discountPct);
    vatPct = parseNum(vatPct);
    if (!isFinite(price) || price < 0) return { ok: false, error: 'أدخل سعراً صحيحاً غير سالب.' };
    if (!isFinite(discountPct) || discountPct < 0 || discountPct > 100)
      return { ok: false, error: 'نسبة الخصم بين صفر و' + '100%.' };
    if (!isFinite(vatPct) || vatPct < 0 || vatPct > 100)
      return { ok: false, error: 'نسبة الضريبة بين صفر و' + '100%.' };
    var discountAmount = price * discountPct / 100;
    var afterDiscount = price - discountAmount;
    var vatAmount = afterDiscount * vatPct / 100;
    return {
      ok: true, price: round2(price),
      discountPct: discountPct, discountAmount: round2(discountAmount),
      afterDiscount: round2(afterDiscount),
      vatPct: vatPct, vatAmount: round2(vatAmount),
      final: round2(afterDiscount + vatAmount)
    };
  }

  /* ---- (هـ) تنظيف نص عربي ---- */
  function cleanArabic(text, opts) {
    opts = opts || {};
    var s = String(text == null ? '' : text);
    if (opts.diacritics) s = s.replace(/[\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]/g, '');
    if (opts.tatweel) s = s.replace(/\u0640/g, '');
    if (opts.hamza) s = s.replace(/[إأآٱ]/g, 'ا').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
    if (opts.ya) s = s.replace(/ى/g, 'ي');
    if (opts.ta) s = s.replace(/ة/g, 'ه');
    if (opts.spaces) s = s.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
    return s;
  }

  /* ---- (و) تكرار كلمات وكلمات مفتاحية ---- */
  var STOPWORDS = {};
  ('في من إلى على عن أن إن ما لا لم لن هو هي كان كانت يكون هذا هذه ذلك تلك ' +
   'مع عند لدى بين غير كل أي يا له لها به بها فيه فيها عليه عليها منه منها ' +
   'الذي التي الذين أو ثم بل قد لقد كما إذا لو حتى بعد قبل عند لدى دون نحو ' +
   'أيضا أيضا ذات نفس بين لدى عليه إليه فيها منه عنه بها له لها فيه')
    .split(/\s+/).forEach(function (w) { STOPWORDS[w] = 1; });
  function normalizeWord(w) {
    return cleanArabic(w, { diacritics: true, tatweel: true, hamza: true,
                            ya: true, ta: true })
      .replace(/[^\u0621-\u064A0-9a-zA-Z]/g, '').toLowerCase();
  }
  function wordFreq(text, opts) {
    opts = opts || {};
    var limit = Math.max(1, Math.min(200, Math.trunc(Number(opts.limit)) || 20));
    var raw = String(text == null ? '' : text).split(/\s+/);
    var counts = {}, total = 0;
    raw.forEach(function (tok) {
      var w = normalizeWord(tok);
      if (!w) return;
      if (opts.stopwords && STOPWORDS[w]) return;
      counts[w] = (counts[w] || 0) + 1;
      total++;
    });
    var rows = Object.keys(counts).map(function (w) {
      return { word: w, count: counts[w],
               pct: total ? (counts[w] / total) * 100 : 0 };
    }).sort(function (a, b) {
      return b.count - a.count || (a.word < b.word ? -1 : 1);
    });
    return { total: total, unique: rows.length, rows: rows.slice(0, limit) };
  }

  /* ---- (ح) عملات بسعر يدوي ---- */
  function convertCurrency(amount, rate) {
    amount = parseNum(amount); rate = parseNum(rate);
    if (!isFinite(amount) || amount < 0) return { ok: false, error: 'أدخل مبلغاً صحيحاً غير سالب.' };
    if (!isFinite(rate) || rate <= 0) return { ok: false, error: 'أدخل سعر صرف يدوياً أكبر من صفر.' };
    return { ok: true, amount: amount, rate: rate,
             result: amount * rate, inverseRate: 1 / rate };
  }

  /* ==========================================================================
     HTML البطاقات
     ========================================================================== */
  function field(id, label, control) {
    return '<div class="field"><label for="' + id + '">' + esc(label) +
      '</label>' + control + '</div>';
  }
  function numInput(id, attrs, value) {
    return '<input id="' + id + '" type="number" step="any" inputmode="decimal" ' +
      'dir="ltr" class="tx-num-input" ' + (attrs || '') +
      (value == null ? '' : ' value="' + esc(value) + '"') + '>';
  }
  function limits(text) {
    return '<p class="tx-limits"><b>حدود الاستخدام:</b> ' + esc(text) + '</p>';
  }
  function card(tool, title, desc, body, limitsText, wide) {
    return '<section class="tool-card tx-card' + (wide ? ' tool-wide' : '') +
      '" data-tx-tool="' + tool + '">' +
      '<h3>۞ ' + esc(title) + '</h3>' +
      '<p class="muted tx-desc">' + esc(desc) + '</p>' + body +
      limits(limitsText) + '</section>';
  }
  function out(attr) {
    return '<div class="tool-out tx-out" ' + attr + ' aria-live="polite"></div>';
  }
  function actions(buttons) {
    return '<p class="tx-actions">' + buttons + '</p>';
  }
  function btn(attr, label, primary) {
    return '<button type="button" class="btn' + (primary ? ' primary' : '') +
      '" ' + attr + '>' + esc(label) + '</button>';
  }

  function gpaRowHTML() {
    return '<div class="tx-gpa-row" data-tx-gpa-row>' +
      '<div class="field tx-gpa-name"><label>اسم المادة</label>' +
      '<input type="text" data-tx-gpa-name placeholder="مثال: رياضيات"></div>' +
      '<div class="field tx-gpa-hours"><label>الساعات</label>' +
      '<input type="number" step="any" min="0" inputmode="decimal" dir="ltr" ' +
      'class="tx-num-input" data-tx-gpa-hours placeholder="3"></div>' +
      '<div class="field tx-gpa-grade"><label>التقدير أو النقاط</label>' +
      '<input type="text" dir="ltr" class="tx-num-input" data-tx-gpa-grade ' +
      'placeholder="A أو 3.7"></div>' +
      '<button type="button" class="btn tx-gpa-del" data-tx-gpa-del ' +
      'aria-label="حذف هذه المادة" title="حذف المادة">×</button></div>';
  }

  function html() {
    var gpaCard = card('gpa', 'حاسبة المعدل التراكمي GPA',
      'أدخل موادك وساعاتها وتقديرها الحرفي أو نقاطها، واختر مقياس جامعتك.',
      '<div class="tx-row">' +
      field('txGpaScale', 'مقياس المعدل',
        '<select id="txGpaScale" data-tx-gpa-scale>' +
        '<option value="4" selected>مقياس 4.0</option>' +
        '<option value="5">مقياس 5.0</option></select>') +
      field('txGpaPriorHours', 'ساعات سابقة (اختياري)',
        numInput('txGpaPriorHours', 'data-tx-gpa-prior-hours min="0"')) +
      field('txGpaPriorGpa', 'معدل سابق (اختياري)',
        numInput('txGpaPriorGpa', 'data-tx-gpa-prior-gpa min="0"')) +
      '</div>' +
      '<div data-tx-gpa-rows>' + gpaRowHTML() + gpaRowHTML() +
      gpaRowHTML() + gpaRowHTML() + '</div>' +
      actions(btn('data-tx-gpa-add', 'أضف مادة') +
              btn('data-tx-gpa-btn', 'احسب المعدل', true)) +
      out('data-tx-gpa-out'),
      'تحويل التقديرات الحرفية تقريبي ويختلف بين الجامعات، خاصة في مقياس ' +
      '5.0؛ أدخل النقاط الرقمية مباشرة إن أردت مطابقة كشف درجاتك، ' +
      'والنتيجة استرشادية لا وثيقة رسمية.', true);

    var spacedCard = card('spaced', 'مخطط مراجعة متباعدة',
      'موضوع تدرسه اليوم، ومواعيد مراجعته بعد 1 و3 و7 و14 و30 يوماً.',
      field('txSpacedTopic', 'الموضوع',
        '<input id="txSpacedTopic" type="text" data-tx-spaced-topic ' +
        'placeholder="مثال: درس النحو الأول">') +
      field('txSpacedStart', 'تاريخ أول دراسة',
        '<input id="txSpacedStart" type="date" data-tx-spaced-start>') +
      actions(btn('data-tx-spaced-btn', 'اعرض مواعيد المراجعة', true) +
              btn('data-tx-spaced-copy', 'انسخ المواعيد')) +
      out('data-tx-spaced-out'),
      'جدول تذكير بفواصل ثابتة شائعة، عدّله بما يناسب صعوبة المادة ووقتك؛ ' +
      'المواعيد لا تُحفظ هنا فانسخها إلى تقويمك.');

    var readingCard = card('reading', 'هدف قراءة يومي',
      'صفحات كتابك وما قرأته وهدفك اليومي، لتعرف الأيام المتبقية وتاريخ الإتمام.',
      '<div class="tx-row">' +
      field('txReadTotal', 'مجموع صفحات الكتاب',
        numInput('txReadTotal', 'data-tx-read-total min="0"')) +
      field('txReadDone', 'ما قرأته حتى الآن',
        numInput('txReadDone', 'data-tx-read-done min="0"', 0)) +
      field('txReadDaily', 'هدفك اليومي (صفحات)',
        numInput('txReadDaily', 'data-tx-read-daily min="0"')) +
      field('txReadStart', 'يبدأ من تاريخ',
        '<input id="txReadStart" type="date" data-tx-read-start>') +
      '</div>' +
      actions(btn('data-tx-read-btn', 'احسب خطة القراءة', true)) +
      out('data-tx-read-out'),
      'تقدير بافتراض الالتزام بالهدف كل يوم بلا انقطاع؛ تاريخ الإتمام ' +
      'يتحرك بتغيّر قراءتك الفعلية.');

    var discountCard = card('discount', 'حاسبة خصم وضريبة قيمة مضافة',
      'السعر قبل الخصم ونسبة الخصم ونسبة الضريبة، فتحصل على الإجمالي النهائي.',
      '<div class="tx-row">' +
      field('txDiscPrice', 'السعر قبل الخصم',
        numInput('txDiscPrice', 'data-tx-disc-price min="0"')) +
      field('txDiscPct', 'نسبة الخصم %',
        numInput('txDiscPct', 'data-tx-disc-pct min="0" max="100"', 0)) +
      field('txVatPct', 'ضريبة القيمة المضافة %',
        numInput('txVatPct', 'data-tx-vat-pct min="0" max="100"', 14)) +
      '</div>' +
      actions(btn('data-tx-disc-btn', 'احسب الإجمالي', true)) +
      out('data-tx-disc-out'),
      'الخصم يُطبَّق أولاً ثم الضريبة على السعر بعد الخصم، ونسبة الضريبة ' +
      'المعروضة افتراضية قابلة للتعديل؛ تحقق من نسبة بلدك وسلعتك ومن ' +
      'فاتورة البائع قبل الدفع.');

    var cleanCard = card('clean', 'تنظيف نص عربي',
      'إزالة التشكيل والتطويل، وتوحيد الهمزات والياء والتاء المربوطة اختيارياً.',
      field('txCleanIn', 'النص الأصلي',
        '<textarea id="txCleanIn" data-tx-clean-in rows="5" ' +
        'placeholder="الصق النص هنا"></textarea>') +
      '<div class="tx-checks">' +
      '<label><input type="checkbox" data-tx-clean-diacritics checked> إزالة التشكيل</label>' +
      '<label><input type="checkbox" data-tx-clean-tatweel checked> إزالة التطويل</label>' +
      '<label><input type="checkbox" data-tx-clean-hamza> توحيد الهمزات</label>' +
      '<label><input type="checkbox" data-tx-clean-ya> توحيد الياء (ى ← ي)</label>' +
      '<label><input type="checkbox" data-tx-clean-ta> التاء المربوطة هاء (ة ← ه)</label>' +
      '<label><input type="checkbox" data-tx-clean-spaces> ضغط المسافات الزائدة</label>' +
      '</div>' +
      actions(btn('data-tx-clean-btn', 'نظّف النص', true) +
              btn('data-tx-clean-copy', 'انسخ النتيجة')) +
      field('txCleanOut', 'النص بعد التنظيف',
        '<textarea id="txCleanOut" data-tx-clean-out rows="5" readonly></textarea>') +
      out('data-tx-clean-status'),
      'التنظيف يغيّر رسم النص؛ لا تطبّقه على آية أو حديث تنقله للنشر دون ' +
      'مراجعة النص الأصلي، واحتفظ دائماً بنسخة من الأصل.', true);

    var freqCard = card('freq', 'تكرار الكلمات والكلمات المفتاحية',
      'الصق نصاً لتعرف أكثر كلماته تكراراً ونسبة كل كلمة، كلماتٍ مفتاحية لبحثك.',
      field('txFreqIn', 'النص',
        '<textarea id="txFreqIn" data-tx-freq-in rows="5" ' +
        'placeholder="الصق النص هنا"></textarea>') +
      '<div class="tx-row">' +
      field('txFreqLimit', 'عدد الكلمات المعروضة',
        '<select id="txFreqLimit" data-tx-freq-limit>' +
        '<option value="10">أعلى 10</option>' +
        '<option value="20" selected>أعلى 20</option>' +
        '<option value="50">أعلى 50</option></select>') +
      '</div>' +
      '<div class="tx-checks">' +
      '<label><input type="checkbox" data-tx-freq-stop checked> ' +
      'استبعاد كلمات الربط الشائعة (في، من، على…)</label></div>' +
      actions(btn('data-tx-freq-btn', 'حلّل التكرار', true) +
              btn('data-tx-freq-copy', 'انسخ الكلمات المفتاحية')) +
      out('data-tx-freq-out'),
      'الكلمات تُطبَّع قبل العدّ (تشكيل وهمزات وياء وتاء مربوطة) فتظهر ' +
      'بصيغتها المطبَّعة، والتكرار وحده لا يثبت أهمية الكلمة في المعنى.', true);

    var datesCard = card('dates', 'فروق تواريخ وموعد تسليم',
      'الفرق بالأيام بين تاريخين، وتاريخ يقع بعد عدد أيام تحدده من تاريخ البدء.',
      '<div class="tx-row">' +
      field('txDateFrom', 'من تاريخ',
        '<input id="txDateFrom" type="date" data-tx-date-from>') +
      field('txDateTo', 'إلى تاريخ',
        '<input id="txDateTo" type="date" data-tx-date-to>') +
      '</div>' +
      actions(btn('data-tx-date-diff-btn', 'احسب الفرق', true)) +
      '<div class="tx-row">' +
      field('txDateBase', 'تاريخ البدء',
        '<input id="txDateBase" type="date" data-tx-date-base>') +
      field('txDateAdd', 'أضف أياماً (سالب للرجوع)',
        numInput('txDateAdd', 'data-tx-date-add step="1"', 7)) +
      '</div>' +
      actions(btn('data-tx-date-add-btn', 'احسب موعد التسليم', true)) +
      out('data-tx-date-out'),
      'حساب ميلادي تقويمي بالأيام الكاملة؛ الفرق لا يعدّ يوم البدء، ' +
      'ويُعرض أيضاً شاملاً الطرفين، وراعِ العطلات الرسمية بنفسك.');

    var currencyCard = card('currency', 'محوّل عملات بسعر يدوي',
      'حوّل مبلغاً بسعر صرف تدخله أنت بنفسك من مصدر تثق به.',
      '<p class="tx-warn"><b>تنبيه صريح:</b> لا يوجد هنا سعر حي ولا اتصال ' +
      'بأي بنك أو سوق؛ النتيجة بقدر السعر اليدوي الذي تدخله أنت، ' +
      'فتحقق منه لحظة التحويل الفعلي.</p>' +
      '<div class="tx-row">' +
      field('txCurAmount', 'المبلغ',
        numInput('txCurAmount', 'data-tx-cur-amount min="0"')) +
      field('txCurFrom', 'من عملة',
        '<input id="txCurFrom" type="text" data-tx-cur-from value="جنيه">') +
      field('txCurTo', 'إلى عملة',
        '<input id="txCurTo" type="text" data-tx-cur-to value="دولار">') +
      '</div>' +
      field('txCurRate', 'سعر الصرف اليدوي (الوحدة الواحدة من عملة المصدر تساوي كم من عملة الهدف؟)',
        numInput('txCurRate', 'data-tx-cur-rate min="0"')) +
      actions(btn('data-tx-cur-btn', 'حوّل المبلغ', true) +
              btn('data-tx-cur-swap', 'بدّل الاتجاه ⇄')) +
      out('data-tx-cur-out'),
      'سعر يدوي لحظي من إدخالك فقط، لا سعر سوق ولا بنك، وقد تختلف ' +
      'أسعار الشراء والبيع والرسوم؛ لا تعتمد عليه وحده في معاملة مالية.');

    return gpaCard + spacedCard + readingCard + discountCard +
           cleanCard + freqCard + datesCard + currencyCard;
  }

  /* ==========================================================================
     ربط الأحداث
     ========================================================================== */
  function q(card, sel) { return card.querySelector(sel); }
  function qa(card, sel) {
    return Array.prototype.slice.call(card.querySelectorAll(sel));
  }
  function val(card, sel) {
    var el = q(card, sel);
    return el ? el.value : '';
  }
  function setOut(card, sel, htmlText) {
    var el = q(card, sel);
    if (el) el.innerHTML = htmlText;
  }
  function errorHTML(msg) { return '<p class="tx-error">' + esc(msg) + '</p>'; }

  function copyText(text, statusEl) {
    function done(ok) {
      if (statusEl) statusEl.innerHTML = ok
        ? '<p>نُسخ إلى الحافظة.</p>'
        : errorHTML('تعذّر النسخ التلقائي؛ حدّد النص وانسخه يدوياً.');
    }
    if (!text) { done(false); return; }
    if (typeof navigator !== 'undefined' && navigator.clipboard &&
        navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); },
        function () { done(false); });
      return;
    }
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand && document.execCommand('copy');
      document.body.removeChild(ta);
      done(!!ok);
    } catch (e) { done(false); }
  }

  function wireGpa(card) {
    var rowsBox = q(card, '[data-tx-gpa-rows]');
    function bindDel(row) {
      var del = q(row, '[data-tx-gpa-del]');
      if (del) del.addEventListener('click', function () {
        if (qa(card, '[data-tx-gpa-row]').length > 1) row.remove();
      });
    }
    qa(card, '[data-tx-gpa-row]').forEach(bindDel);
    var add = q(card, '[data-tx-gpa-add]');
    if (add && rowsBox) add.addEventListener('click', function () {
      var tmp = document.createElement('div');
      tmp.innerHTML = gpaRowHTML();
      var row = tmp.firstChild;
      rowsBox.appendChild(row);
      bindDel(row);
      var name = q(row, '[data-tx-gpa-name]');
      if (name) name.focus();
    });
    var btnEl = q(card, '[data-tx-gpa-btn]');
    if (!btnEl) return;
    btnEl.addEventListener('click', function () {
      var courses = qa(card, '[data-tx-gpa-row]').map(function (row) {
        return { name: val(row, '[data-tx-gpa-name]'),
                 hours: val(row, '[data-tx-gpa-hours]'),
                 grade: val(row, '[data-tx-gpa-grade]') };
      });
      var r = gpa(courses, val(card, '[data-tx-gpa-scale]'), {
        hours: val(card, '[data-tx-gpa-prior-hours]'),
        gpa: val(card, '[data-tx-gpa-prior-gpa]')
      });
      if (r.invalid.length) {
        setOut(card, '[data-tx-gpa-out]', errorHTML(
          'راجع هذه المواد: ساعات أكبر من صفر وتقدير حرفي أو نقاط ' +
          'ضمن المقياس المختار — ' + r.invalid.join('، ')));
        return;
      }
      if (!r.valid) {
        setOut(card, '[data-tx-gpa-out]',
          errorHTML('أدخل مادة واحدة على الأقل بساعاتها وتقديرها.'));
        return;
      }
      var h = '<p class="tx-big">المعدل التراكمي: ' + W(r.gpa, 2) +
        ' من ' + W(r.scale, 1) + '</p>' +
        '<p>معدل هذه المواد وحدها ' + W(r.termGpa, 2) + ' في ' +
        W(r.termHours) + ' ساعة معتمدة (' + W(r.valid) + ' مادة).';
      if (r.hasPrior) {
        h += ' وبإضافة معدلك السابق صار المجموع ' + W(r.totalHours) +
          ' ساعة بنقاط ' + W(r.totalPoints, 2) + '.';
      }
      setOut(card, '[data-tx-gpa-out]', h + '</p>');
    });
  }

  function wireSpaced(card) {
    var start = q(card, '[data-tx-spaced-start]');
    if (start && !start.value) start.value = todayISO();
    var lastText = '';
    var btnEl = q(card, '[data-tx-spaced-btn]');
    if (btnEl) btnEl.addEventListener('click', function () {
      var topic = String(val(card, '[data-tx-spaced-topic]') || '').trim();
      var rows = spacedReview(val(card, '[data-tx-spaced-start]'));
      if (!rows) {
        setOut(card, '[data-tx-spaced-out]',
          errorHTML('اختر تاريخ أول دراسة صحيحاً.'));
        lastText = '';
        return;
      }
      var title = topic || 'الموضوع';
      lastText = 'مراجعات: ' + title + '\n' + rows.map(function (r) {
        return 'بعد ' + r.afterDays + ' يوم: ' + r.iso;
      }).join('\n');
      setOut(card, '[data-tx-spaced-out]',
        '<p>مواعيد مراجعة «' + esc(title) + '»:</p><ul class="tx-list">' +
        rows.map(function (r) {
          return '<li>بعد ' + W(r.afterDays) + ' يوم: ' + dateLabel(r.iso) + '</li>';
        }).join('') + '</ul>');
    });
    var copy = q(card, '[data-tx-spaced-copy]');
    if (copy) copy.addEventListener('click', function () {
      if (!lastText && btnEl) btnEl.click();
      copyText(lastText, q(card, '[data-tx-spaced-out]'));
    });
  }

  function wireReading(card) {
    var start = q(card, '[data-tx-read-start]');
    if (start && !start.value) start.value = todayISO();
    var btnEl = q(card, '[data-tx-read-btn]');
    if (!btnEl) return;
    btnEl.addEventListener('click', function () {
      var r = readingGoal({
        total: val(card, '[data-tx-read-total]'),
        read: val(card, '[data-tx-read-done]'),
        daily: val(card, '[data-tx-read-daily]'),
        startISO: val(card, '[data-tx-read-start]')
      });
      if (!r.ok) { setOut(card, '[data-tx-read-out]', errorHTML(r.error)); return; }
      if (r.remaining === 0) {
        setOut(card, '[data-tx-read-out]',
          '<p class="tx-big">أتممت الكتاب كاملاً: ' + W(r.total) + ' صفحة.</p>');
        return;
      }
      setOut(card, '[data-tx-read-out]',
        '<p class="tx-big">المتبقي ' + W(r.remaining) + ' صفحة في ' +
        W(r.days) + ' يوماً</p>' +
        '<p>أنجزت ' + Wpct(r.percentDone, 1) + ' من الكتاب، وبمعدل ' +
        W(r.daily) + ' صفحة يومياً بدءاً من ' + dateLabel(r.startISO) +
        ' يكون الإتمام بإذن الله يوم ' + dateLabel(r.finishISO) + '.</p>');
    });
  }

  function wireDiscount(card) {
    var btnEl = q(card, '[data-tx-disc-btn]');
    if (!btnEl) return;
    btnEl.addEventListener('click', function () {
      var r = discountVat(val(card, '[data-tx-disc-price]'),
                          val(card, '[data-tx-disc-pct]'),
                          val(card, '[data-tx-vat-pct]'));
      if (!r.ok) { setOut(card, '[data-tx-disc-out]', errorHTML(r.error)); return; }
      setOut(card, '[data-tx-disc-out]',
        '<p class="tx-big">الإجمالي النهائي: ' + Wmoney(r.final) + '</p>' +
        '<ul class="tx-list">' +
        '<li>السعر قبل الخصم: ' + Wmoney(r.price) + '</li>' +
        '<li>قيمة الخصم (' + Wpct(r.discountPct) + '): ' +
          Wmoney(r.discountAmount) + '</li>' +
        '<li>السعر بعد الخصم: ' + Wmoney(r.afterDiscount) + '</li>' +
        '<li>ضريبة القيمة المضافة (' + Wpct(r.vatPct) + '): ' +
          Wmoney(r.vatAmount) + '</li></ul>');
    });
  }

  function wireClean(card) {
    var btnEl = q(card, '[data-tx-clean-btn]');
    var outEl = q(card, '[data-tx-clean-out]');
    if (btnEl) btnEl.addEventListener('click', function () {
      var input = String(val(card, '[data-tx-clean-in]') || '');
      var cleaned = cleanArabic(input, {
        diacritics: q(card, '[data-tx-clean-diacritics]').checked,
        tatweel: q(card, '[data-tx-clean-tatweel]').checked,
        hamza: q(card, '[data-tx-clean-hamza]').checked,
        ya: q(card, '[data-tx-clean-ya]').checked,
        ta: q(card, '[data-tx-clean-ta]').checked,
        spaces: q(card, '[data-tx-clean-spaces]').checked
      });
      if (outEl) outEl.value = cleaned;
      setOut(card, '[data-tx-clean-status]',
        '<p>طول النص قبل التنظيف ' + W(input.length) + ' حرفاً، وبعده ' +
        W(cleaned.length) + ' حرفاً.</p>');
    });
    var copy = q(card, '[data-tx-clean-copy]');
    if (copy) copy.addEventListener('click', function () {
      if (outEl && !outEl.value && btnEl) btnEl.click();
      copyText(outEl ? outEl.value : '', q(card, '[data-tx-clean-status]'));
    });
  }

  function wireFreq(card) {
    var keywords = '';
    var btnEl = q(card, '[data-tx-freq-btn]');
    if (btnEl) btnEl.addEventListener('click', function () {
      var r = wordFreq(val(card, '[data-tx-freq-in]'), {
        limit: val(card, '[data-tx-freq-limit]'),
        stopwords: q(card, '[data-tx-freq-stop]').checked
      });
      if (!r.total) {
        keywords = '';
        setOut(card, '[data-tx-freq-out]',
          errorHTML('الصق نصاً فيه كلمات أولاً.'));
        return;
      }
      keywords = r.rows.map(function (row) { return row.word; }).join('، ');
      setOut(card, '[data-tx-freq-out]',
        '<p>كلمات محسوبة: ' + W(r.total) + '، ومفردات مختلفة: ' +
        W(r.unique) + '.</p>' +
        '<table><thead><tr><th>الكلمة</th><th>التكرار</th><th>النسبة</th></tr></thead>' +
        '<tbody>' + r.rows.map(function (row) {
          return '<tr><td>' + esc(row.word) + '</td>' +
            '<td class="tx-cell-num">' + W(row.count) + '</td>' +
            '<td class="tx-cell-num">' + Wpct(row.pct, 1) + '</td></tr>';
        }).join('') + '</tbody></table>');
    });
    var copy = q(card, '[data-tx-freq-copy]');
    if (copy) copy.addEventListener('click', function () {
      if (!keywords && btnEl) btnEl.click();
      copyText(keywords, q(card, '[data-tx-freq-out]'));
    });
  }

  function wireDates(card) {
    ['[data-tx-date-from]', '[data-tx-date-base]'].forEach(function (sel) {
      var el = q(card, sel);
      if (el && !el.value) el.value = todayISO();
    });
    var diffBtn = q(card, '[data-tx-date-diff-btn]');
    if (diffBtn) diffBtn.addEventListener('click', function () {
      var from = val(card, '[data-tx-date-from]');
      var to = val(card, '[data-tx-date-to]');
      var r = dateDiff(from, to);
      if (!r) {
        setOut(card, '[data-tx-date-out]',
          errorHTML('اختر تاريخين صحيحين لحساب الفرق.'));
        return;
      }
      var dir = r.days > 0 ? 'بعد تاريخ البدء' :
                r.days < 0 ? 'قبل تاريخ البدء' : 'هو يوم البدء نفسه';
      setOut(card, '[data-tx-date-out]',
        '<p class="tx-big">الفرق: ' + W(r.absDays) + ' يوماً</p>' +
        '<p>من ' + dateLabel(from) + ' إلى ' + dateLabel(to) + ' (' + dir +
        ')، أي ' + W(r.weeks) + ' أسبوعاً و' + W(r.restDays) +
        ' يوماً، وشاملاً الطرفين ' + W(r.inclusive) + ' يوماً.</p>');
    });
    var addBtn = q(card, '[data-tx-date-add-btn]');
    if (addBtn) addBtn.addEventListener('click', function () {
      var base = val(card, '[data-tx-date-base]');
      var add = parseNum(val(card, '[data-tx-date-add]'));
      var iso = isFinite(add) ? addDaysISO(base, add) : null;
      if (!iso) {
        setOut(card, '[data-tx-date-out]',
          errorHTML('اختر تاريخ بدء صحيحاً وعدد أيام صحيحاً.'));
        return;
      }
      setOut(card, '[data-tx-date-out]',
        '<p class="tx-big">موعد التسليم: ' + dateLabel(iso) + '</p>' +
        '<p>وهو ' + (add >= 0 ? 'بعد ' : 'قبل ') + W(Math.abs(Math.trunc(add))) +
        ' يوماً من ' + dateLabel(base) + '.</p>');
    });
  }

  function wireCurrency(card) {
    var btnEl = q(card, '[data-tx-cur-btn]');
    function compute() {
      var r = convertCurrency(val(card, '[data-tx-cur-amount]'),
                              val(card, '[data-tx-cur-rate]'));
      if (!r.ok) { setOut(card, '[data-tx-cur-out]', errorHTML(r.error)); return; }
      var from = String(val(card, '[data-tx-cur-from]') || 'عملة المصدر').trim();
      var to = String(val(card, '[data-tx-cur-to]') || 'عملة الهدف').trim();
      setOut(card, '[data-tx-cur-out]',
        '<p class="tx-big">' + Wmoney(r.amount) + ' ' + esc(from) + ' = ' +
        Wmoney(r.result) + ' ' + esc(to) + '</p>' +
        '<p>بسعرك اليدوي: الوحدة الواحدة من ' + esc(from) + ' تساوي ' +
        W(r.rate) + ' من ' + esc(to) + '، وعكسياً الوحدة من ' + esc(to) +
        ' تساوي ' + W(r.inverseRate, 6) + ' من ' + esc(from) +
        '. هذا ليس سعراً حياً.</p>');
    }
    if (btnEl) btnEl.addEventListener('click', compute);
    var swap = q(card, '[data-tx-cur-swap]');
    if (swap) swap.addEventListener('click', function () {
      var fromEl = q(card, '[data-tx-cur-from]');
      var toEl = q(card, '[data-tx-cur-to]');
      var rateEl = q(card, '[data-tx-cur-rate]');
      var tmp = fromEl.value; fromEl.value = toEl.value; toEl.value = tmp;
      var rate = parseNum(rateEl.value);
      if (isFinite(rate) && rate > 0) rateEl.value = String(1 / rate);
      if (val(card, '[data-tx-cur-amount]') !== '' && rateEl.value !== '') compute();
    });
  }

  var WIRES = {
    gpa: wireGpa, spaced: wireSpaced, reading: wireReading,
    discount: wireDiscount, clean: wireClean, freq: wireFreq,
    dates: wireDates, currency: wireCurrency
  };

  function wire(rootEl) {
    var scope = rootEl || (typeof document !== 'undefined' ? document : null);
    if (!scope || !scope.querySelectorAll) return 0;
    var wired = 0;
    qa(scope, '[data-tx-tool]').forEach(function (card) {
      if (card.dataset && card.dataset.txWired) return;
      var fn = WIRES[card.getAttribute('data-tx-tool')];
      if (!fn) return;
      if (card.dataset) card.dataset.txWired = '1';
      fn(card);
      wired++;
    });
    return wired;
  }

  /* ==========================================================================
     اختبارات بحسابات معروفة
     ========================================================================== */
  function _test() {
    var failures = [], total = 0;
    function eq(label, got, want) {
      total++;
      if (got !== want) failures.push(label + ': حصلنا «' + got + '» والمتوقع «' + want + '»');
    }
    function near(label, got, want) {
      total++;
      if (!(Math.abs(got - want) < 1e-9))
        failures.push(label + ': حصلنا «' + got + '» والمتوقع «' + want + '»');
    }

    /* GPA: 3 ساعات A و2 ساعة B على مقياس 4 = (12+6)/5 = 3.6 */
    var g = gpa([{ name: 'رياضيات', hours: 3, grade: 'A' },
                 { name: 'فيزياء', hours: 2, grade: 'B' }], 4);
    near('GPA مقياس 4', g.gpa, 3.6);
    eq('GPA ساعات', g.totalHours, 5);
    /* مع سابق 10 ساعات بمعدل 3: (30+18)/15 = 3.2 */
    near('GPA مع سابق', gpa([{ hours: 3, grade: 'A' }, { hours: 2, grade: 'B' }],
      4, { hours: 10, gpa: 3 }).gpa, 3.2);
    /* مقياس 5 ونقاط رقمية: (3*5 + 2*4)/5 = 4.6 */
    near('GPA مقياس 5', gpa([{ hours: 3, grade: 'A+' },
      { hours: 2, grade: 4 }], 5).gpa, 4.6);

    var sp = spacedReview('2026-12-19');
    eq('مراجعة بعد يوم', sp[0].iso, '2026-12-20');
    eq('مراجعة بعد 30 يوماً', sp[4].iso, '2027-01-18');

    var rd = readingGoal({ total: 300, read: 100, daily: 10, startISO: '2026-12-19' });
    eq('قراءة متبقٍّ', rd.remaining, 200);
    eq('قراءة أيام', rd.days, 20);
    eq('قراءة إتمام', rd.finishISO, '2027-01-07');

    /* خصم وضريبة: 1000 بخصم 10% = 900، وضريبة 14% = 126، الإجمالي 1026 */
    var dv = discountVat(1000, 10, 14);
    eq('بعد الخصم', dv.afterDiscount, 900);
    eq('قيمة الضريبة', dv.vatAmount, 126);
    eq('الإجمالي النهائي', dv.final, 1026);

    eq('تنظيف تشكيل وتطويل',
      cleanArabic('العِلْمُ نُورٌـــ', { diacritics: true, tatweel: true }),
      'العلم نور');
    eq('تنظيف همزات وياء وتاء',
      cleanArabic('إيمانٌ على مدرسةٍ كبرى',
        { diacritics: true, hamza: true, ya: true, ta: true }),
      'ايمان علي مدرسه كبري');

    var wf = wordFreq('العلم نور العلم عمل العلم', { limit: 10, stopwords: true });
    eq('تكرار: الكلمة الأولى', wf.rows[0].word, 'العلم');
    eq('تكرار: عددها', wf.rows[0].count, 3);
    eq('تكرار: المجموع', wf.total, 5);

    eq('فرق تواريخ', dateDiff('2026-12-19', '2026-12-26').days, 7);
    eq('إضافة أيام', addDaysISO('2026-12-19', 14), '2027-01-02');
    eq('رجوع بأيام', addDaysISO('2027-01-02', -14), '2026-12-19');

    var cur = convertCurrency(100, 50);
    eq('عملات يدوية', cur.result, 5000);
    near('عملات عكسي', cur.inverseRate, 0.02);

    var h = html();
    eq('عدد البطاقات', (h.match(/data-tx-tool=/g) || []).length, 8);
    eq('أرقام معزولة في HTML تجريبي', /num-ltr/.test(W(76500)), true);

    return { ok: failures.length === 0, pass: total - failures.length,
             total: total, failures: failures };
  }

  var api = {
    html: html, wire: wire, _test: _test,
    calc: {
      gpa: gpa, gradePoints: gradePoints, spacedReview: spacedReview,
      readingGoal: readingGoal, discountVat: discountVat,
      cleanArabic: cleanArabic, wordFreq: wordFreq,
      dateDiff: dateDiff, addDaysISO: addDaysISO,
      convertCurrency: convertCurrency
    }
  };
  root.NourToolsExtra = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
