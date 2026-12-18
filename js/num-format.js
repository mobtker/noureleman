/* ============================================================================
   num-format.js — تنسيق الأرقام اللاتينية المعزولة اتجاهياً
   منصة «اختبر معلوماتك — نور الإيمان والمعرفة»

   القاعدة (طلب صلاح): كل رقم يظهر في المنصة بأرقام لاتينية 0123،
   فاصل آلاف (,) وفاصلة عشرية (.) وعلامة نسبة (%)، ومعزول اتجاهياً
   عند إدراجه داخل نص عربي حتى لا يختل ترتيبه البصري:
     <bdi dir="ltr" class="num-ltr">76,500</bdi>

   الواجهة العامة على window.NourNum (وتعمل في Node للاختبار أيضاً):
     NourNum.fmt(n, decimals?)     نص لاتيني بفواصل آلاف.
                                   decimals محدد = خانات عشرية ثابتة بهذا العدد،
                                   وبدونه حتى 10 خانات بلا أصفار زائدة.
                                   يقبل نصاً رقمياً بأرقام مشرقية/فارسية أيضاً.
                                   غير الرقمي/اللانهائي يعيد '—'.
     NourNum.money(n, decimals?)   مبلغ: بلا decimals حتى خانتين عشريتين
                                   (كالسابق: 100 لا 100.00)، وبها خانات ثابتة.
     NourNum.percent(n, decimals?) نسبة مئوية؛ n هي قيمة النسبة نفسها
                                   (70.5 تعني 70.5% لا 7050%).
     NourNum.wrap(n, decimals?)    HTML معزول: <bdi dir="ltr" class="num-ltr">…</bdi>
                                   يقبل أيضاً نصاً جاهزاً مثل '70.5%' أو '12:30'
                                   أو تاريخاً ISO فيحوّل أرقامه المشرقية ويعزله.
     NourNum.wrapMoney(n) / NourNum.wrapPercent(n, decimals?)
     NourNum.convertText(text)     تحويل الأرقام المشرقية/الفارسية في نص إلى
                                   لاتينية (نص صافٍ بلا وسوم).
     NourNum.fixTextNodes(root)    يمر على عقد النص داخل root ويستبدل كل عدد
                                   مشرقي/فارسي (بفاصلة عشرية ٫ أو فاصل آلاف ٬
                                   أو نسبة ٪) بصيغة لاتينية معزولة داخل bdi،
                                   دون مساس بالنص العربي حوله. يتخطى تماماً:
                                   .ayah و.mushaf-text و[data-no-numfix]
                                   وscript/style/textarea وcontenteditable
                                   وما هو معزول أصلاً (.num-ltr).
                                   يعيد عدد الأعداد التي استُبدلت.
                                   سنة من 4 خانات بلا فاصل آلاف تبقى بلا فاصل
                                   (2026 لا 2,026)، ومن كُتب بفاصل ٬ يُعاد تجميعه.
     NourNum._test()               اختبارات ذاتية: {ok, pass, total, failures[]}

   الأنماط المصاحبة في css/extra-tools.css (.num-ltr وقاعدة bdi).
   ============================================================================ */
(function (root) {
  'use strict';

  var EASTERN = '٠١٢٣٤٥٦٧٨٩';   /* عربية مشرقية U+0660.. */
  var PERSIAN = '۰۱۲۳۴۵۶۷۸۹';   /* فارسية/أردية U+06F0.. */

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /* تحويل أي رقم مشرقي/فارسي وفواصله إلى مقابلها اللاتيني حرفاً بحرف */
  function digitsToLatin(text) {
    return String(text == null ? '' : text)
      .replace(/[٠-٩]/g, function (d) { return String(EASTERN.indexOf(d)); })
      .replace(/[۰-۹]/g, function (d) { return String(PERSIAN.indexOf(d)); })
      .replace(/٫/g, '.')          /* فاصلة عشرية مشرقية */
      .replace(/٬/g, ',')          /* فاصل آلاف مشرقي */
      .replace(/٪/g, '%')          /* علامة نسبة مشرقية */
      .replace(/−/g, '-');         /* علامة سالب رياضية */
  }

  /* قراءة قيمة رقمية من رقم أو نص رقمي (لاتيني أو مشرقي، بفواصل أو نسبة) */
  function parse(value) {
    if (typeof value === 'number') return value;
    if (value == null) return NaN;
    var s = digitsToLatin(value).trim()
      .replace(/,/g, '')
      .replace(/%$/, '')
      .replace(/\s+/g, '');
    if (!s || !/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(s)) return NaN;
    return Number(s);
  }

  function group(intPart) {
    return intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  /* تنسيق داخلي: minDec/maxDec خانات عشرية، تجميع آلاف اختياري */
  function format(value, minDec, maxDec, useGrouping) {
    var n = parse(value);
    if (!isFinite(n)) return '—';
    var s;
    try {
      s = n.toLocaleString('en-US', {
        minimumFractionDigits: minDec,
        maximumFractionDigits: maxDec,
        useGrouping: useGrouping !== false
      });
    } catch (e) {
      s = String(n);
    }
    /* لا سالب على صفر مقرب: -0.001 بخانتين يعرض 0.00 لا -0.00 */
    if (s.charAt(0) === '-' && Number(s.replace(/,/g, '')) === 0) s = s.slice(1);
    return s;
  }

  function fmt(n, decimals) {
    if (decimals == null) return format(n, 0, 10, true);
    var d = Math.max(0, Math.min(20, Math.trunc(Number(decimals)) || 0));
    return format(n, d, d, true);
  }

  function money(n, decimals) {
    if (decimals == null) return format(n, 0, 2, true);
    return fmt(n, decimals);
  }

  function percent(n, decimals) {
    var s = decimals == null ? format(n, 0, 10, true) : fmt(n, decimals);
    return s === '—' ? s : s + '%';
  }

  /* عزل HTML: رقماً كان أو نصاً جاهزاً (نسبة/وقت/تاريخ) */
  function wrap(value, decimals) {
    var text;
    if (typeof value === 'string' && isNaN(parse(value))) {
      text = digitsToLatin(value).trim();
    } else {
      text = fmt(value, decimals);
    }
    return '<bdi dir="ltr" class="num-ltr">' + esc(text) + '</bdi>';
  }
  function wrapMoney(n, decimals) {
    return '<bdi dir="ltr" class="num-ltr">' + esc(money(n, decimals)) + '</bdi>';
  }
  function wrapPercent(n, decimals) {
    return '<bdi dir="ltr" class="num-ltr">' + esc(percent(n, decimals)) + '</bdi>';
  }

  /* --------------------------------------------------------------------------
     تحويل عدد مشرقي واحد ملتقط من نص إلى صيغته اللاتينية المعروضة،
     مع الحفاظ على عدد الخانات العشرية كما كُتبت، وبلا فاصل آلاف لسنة
     من 4 خانات كُتبت بلا فاصل.
     -------------------------------------------------------------------------- */
  function convertMatch(raw) {
    var s = digitsToLatin(raw).trim();
    var pct = false;
    if (s.charAt(0) === '%') { pct = true; s = s.slice(1).trim(); }
    if (s.charAt(s.length - 1) === '%') { pct = true; s = s.slice(0, -1); }
    /* كسر أو وقت أو تاريخ أو مدى: أجزاء مفصولة بـ / أو : أو – تبقى كما هي
       بعد تحويل الأرقام، بلا إعادة تجميع آلاف داخل كل جزء */
    if (/[/:–—]/.test(s)) return s + (pct ? '%' : '');
    var hadThousands = s.indexOf(',') !== -1;
    var neg = s.charAt(0) === '-';
    var body = neg ? s.slice(1) : s;
    var dot = body.indexOf('.');
    var intPart = (dot === -1 ? body : body.slice(0, dot)).replace(/,/g, '');
    var fracPart = dot === -1 ? '' : body.slice(dot + 1).replace(/,/g, '');
    var isYearLike = !hadThousands && dot === -1 && intPart.length === 4;
    var out = (neg ? '-' : '') + (isYearLike ? intPart : group(intPart)) +
      (dot === -1 ? '' : '.' + fracPart);
    return out + (pct ? '%' : '');
  }

  /* عدد مشرقي/فارسي: نسبة قبلية اختيارية، سالب اختياري، جزء صحيح بفواصل
     آلاف اختيارية، كسر عشري بفاصلة ٫، ثم أجزاء كسر/وقت/تاريخ/مدى اختيارية،
     ونسبة بعدية اختيارية. لا يلتقط أرقاماً لاتينية أصلاً. */
  var NUM_RE = /(?:٪\s?)?[-−]?[٠-٩۰-۹]+(?:[٬,][٠-٩۰-۹]+)*(?:٫[٠-٩۰-۹]+)?(?:\s?[/:–—]\s?[٠-٩۰-۹]+(?:[٬,][٠-٩۰-۹]+)*(?:٫[٠-٩۰-۹]+)?)*٪?/g;
  /* نسبة مشرقية بعد رقم لاتيني: 70٪ ← 70% */
  var LATIN_PCT_RE = /(\d[\d,]*(?:\.\d+)?)٪/g;

  function convertText(text) {
    return String(text == null ? '' : text)
      .replace(NUM_RE, function (m) { return convertMatch(m); })
      .replace(LATIN_PCT_RE, '$1%');
  }

  /* --------------------------------------------------------------------------
     fixTextNodes: استبدال الأعداد المشرقية في عقد النص بعناصر bdi معزولة
     -------------------------------------------------------------------------- */
  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, NOSCRIPT: 1 };

  function isExcluded(node) {
    var el = node && node.parentNode;
    while (el && el.nodeType === 1) {
      var tag = (el.tagName || '').toUpperCase();
      if (SKIP_TAGS[tag]) return true;
      var cls = typeof el.className === 'string' ? el.className : '';
      if (/(^|\s)(ayah|mushaf-text|num-ltr)(\s|$)/.test(cls)) return true;
      if (el.hasAttribute && el.hasAttribute('data-no-numfix')) return true;
      if (el.getAttribute && el.getAttribute('contenteditable') === 'true') return true;
      el = el.parentNode;
    }
    return false;
  }

  function collectTextNodes(node, out) {
    if (!node) return;
    if (node.nodeType === 3) { out.push(node); return; }
    var kids = node.childNodes || [];
    for (var i = 0; i < kids.length; i++) collectTextNodes(kids[i], out);
  }

  function fixTextNodes(rootEl) {
    if (!rootEl) return 0;
    var doc = rootEl.ownerDocument ||
      (typeof document !== 'undefined' ? document : null);
    if (!doc || !doc.createElement || !doc.createTextNode) return 0;
    var nodes = [];
    collectTextNodes(rootEl, nodes);
    var replaced = 0;
    nodes.forEach(function (node) {
      var text = node.nodeValue;
      if (!text || !/[٠-٩۰-۹٪]/.test(text)) return;
      if (!node.parentNode || isExcluded(node)) return;
      /* تقطيع النص: أجزاء عربية كما هي، وأعداد تتحول إلى bdi */
      var parts = [];   /* {text} أو {num} */
      var last = 0, m;
      NUM_RE.lastIndex = 0;
      while ((m = NUM_RE.exec(text)) !== null) {
        if (m.index > last) parts.push({ text: text.slice(last, m.index) });
        parts.push({ num: convertMatch(m[0]) });
        last = m.index + m[0].length;
        if (m[0].length === 0) NUM_RE.lastIndex++;
      }
      if (!parts.length) {
        /* لا عدد مشرقي، لكن ربما نسبة مشرقية بعد رقم لاتيني */
        if (LATIN_PCT_RE.test(text)) {
          LATIN_PCT_RE.lastIndex = 0;
          node.nodeValue = text.replace(LATIN_PCT_RE, '$1%');
          replaced++;
        }
        LATIN_PCT_RE.lastIndex = 0;
        return;
      }
      if (last < text.length) parts.push({ text: text.slice(last) });
      var parent = node.parentNode;
      parts.forEach(function (p) {
        if (p.text != null) {
          if (p.text) parent.insertBefore(doc.createTextNode(p.text), node);
        } else {
          var bdi = doc.createElement('bdi');
          bdi.setAttribute('dir', 'ltr');
          bdi.setAttribute('class', 'num-ltr');
          if (bdi.className !== undefined) bdi.className = 'num-ltr';
          bdi.appendChild(doc.createTextNode(p.num));
          parent.insertBefore(bdi, node);
          replaced++;
        }
      });
      parent.removeChild(node);
    });
    return replaced;
  }

  /* -------------------------------------------------------------------------- */
  function _test() {
    var failures = [], total = 0;
    function eq(label, got, want) {
      total++;
      if (got !== want) failures.push(label + ': حصلنا «' + got + '» والمتوقع «' + want + '»');
    }
    eq('fmt(76500)', fmt(76500), '76,500');
    eq('fmt(3.14)', fmt(3.14), '3.14');
    eq('percent(70.5)', percent(70.5), '70.5%');
    eq('fmt(1234.56)', fmt(1234.56), '1,234.56');
    eq('fmt(-0.5)', fmt(-0.5), '-0.5');
    eq('fmt(1234.5, 2)', fmt(1234.5, 2), '1,234.50');
    eq('money(1234.567)', money(1234.567), '1,234.57');
    eq('money(100)', money(100), '100');
    eq('percent(2.5, 1)', percent(2.5, 1), '2.5%');
    eq('wrap(76500)', wrap(76500),
      '<bdi dir="ltr" class="num-ltr">76,500</bdi>');
    eq('wrapPercent(70.5)', wrapPercent(70.5),
      '<bdi dir="ltr" class="num-ltr">70.5%</bdi>');
    eq('convertText آلاف وعشري', convertText('عدد الأسئلة ٧٦٬٥٠٠ سؤال'),
      'عدد الأسئلة 76,500 سؤال');
    eq('convertText عشري ونسبة', convertText('النسبة ٧٠٫٥٪'), 'النسبة 70.5%');
    eq('convertText سنة بلا فاصل', convertText('عام ٢٠٢٦م'), 'عام 2026م');
    eq('convertText سالب', convertText('الحرارة -٥ درجات'), 'الحرارة -5 درجات');
    eq('fmt نص مشرقي', fmt('١٢٣٤٫٥٦'), '1,234.56');
    eq('fmt غير رقمي', fmt('abc'), '—');
    return { ok: failures.length === 0, pass: total - failures.length,
             total: total, failures: failures };
  }

  var api = {
    fmt: fmt, money: money, percent: percent,
    wrap: wrap, wrapMoney: wrapMoney, wrapPercent: wrapPercent,
    parse: parse, digitsToLatin: digitsToLatin,
    convertText: convertText, fixTextNodes: fixTextNodes,
    _test: _test
  };
  root.NourNum = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
