/* lang-align.js — قاعدة صلاح (2026-12-16) للمحاذاة في «اختبر معلوماتك — نور الإيمان»:
 * النص العربي محاذاة إلى اليمين وjustified، والنص الإنجليزي/الفرنسي محاذاة
 * إلى اليسار وjustified، لكل فقرة وبطاقة وسؤال وشرح، مع اكتشاف لغة تلقائي
 * بحسب الحروف الغالبة. أزرار الخيارات والعناوين القصيرة تحتفظ بمحاذاتها
 * التصميمية (الخيار اللاتيني يساراً والعربي يميناً) دون justify مشوّه.
 * يعمل على المحتوى الديناميكي للمسابقات بـMutationObserver؛ لا يراقب
 * السمات (attributes) فلا تنشأ حلقة من تعديلاته هو (dir/class). */
(function (root) {
  'use strict';

  /* حروف عربية (بلا أرقام عربية مشرقية ولا علامات ترقيم) وحروف لاتينية
     تشمل حروف الفرنسية المُشكّلة (é è ê à ç …). */
  var AR_RE = /[؁-يٮ-ۓۺ-ۼۿݐ-ݿࢠ-ࣿﭐ-﷏ﷰ-ﷻﹰ-ﹴﹶ-ﻼ]/g;
  var LAT_RE = /[A-Za-zÀ-ÿĀ-ɏḀ-ỿ]/g;
  var AR_ONE = /[؁-يٮ-ۓۺ-ۼۿݐ-ݿࢠ-ࣿﭐ-﷏ﷰ-ﷻﹰ-ﹴﹶ-ﻼ]/;
  var LAT_ONE = /[A-Za-zÀ-ÿĀ-ɏḀ-ỿ]/;

  function count(re, s) {
    var m = String(s || '').match(re);
    return m ? m.length : 0;
  }

  /* اكتشاف الغالب: عربي أكثر => rtl، لاتيني أكثر => ltr،
     وعند التعادل يحسم أول حرف قوي. لا حروف => null. */
  function detect(text) {
    var s = String(text || '');
    var ar = count(AR_RE, s);
    var lat = count(LAT_RE, s);
    if (!ar && !lat) return null;
    var dir;
    if (ar > lat) dir = 'rtl';
    else if (lat > ar) dir = 'ltr';
    else {
      dir = 'rtl';
      for (var i = 0; i < s.length; i++) {
        if (AR_ONE.test(s[i])) { dir = 'rtl'; break; }
        if (LAT_ONE.test(s[i])) { dir = 'ltr'; break; }
      }
    }
    return { dir: dir, arabic: ar, latin: lat, mixed: ar > 0 && lat > 0 };
  }

  var SKIP_TAGS = {
    SCRIPT: 1, STYLE: 1, INPUT: 1, SELECT: 1, TEXTAREA: 1, OPTION: 1,
    SVG: 1, CANVAS: 1, IFRAME: 1, VIDEO: 1, AUDIO: 1, IMG: 1, BR: 1, HR: 1
  };
  /* مناطق تصميمية ثابتة لا تُمسّ محاذاتها: الترويسة والتذييل والشهادة
     والشريط الإخباري المتحرك وشريط أدوات الخط. */
  var SKIP_ANCESTOR_CLASSES = ['news-ticker', 'font-toolbar', 'certificate'];
  var LONG_TAGS = { P: 1, LI: 1, BLOCKQUOTE: 1, TD: 1 };
  var LONG_CLASSES = ['q-text', 'ex-main', 'ex-note'];
  /* فقرات قصيرة مصممة في المنتصف: يُضبط اتجاهها فقط وتبقى في المنتصف. */
  var CENTER_CLASSES = ['empty', 'loading', 'center', 'result-score',
    'tool-big', 'focus-display'];
  var SHORT_TAGS = { H1: 1, H2: 1, H3: 1, H4: 1, H5: 1, H6: 1, BUTTON: 1, TH: 1, LABEL: 1 };
  var SHORT_CLASSES = ['badge', 'cat-count', 'meta', 'stat-chip', 'timer',
    'btn', 'chip', 'option', 'prayer-cell'];

  function hasClass(el, name) {
    return !!(el.classList && el.classList.contains(name));
  }
  function hasAnyClass(el, names) {
    for (var i = 0; i < names.length; i++) if (hasClass(el, names[i])) return true;
    return false;
  }
  function ancestors(el) {
    var out = [];
    var n = el.parentElement;
    while (n) { out.push(n); n = n.parentElement; }
    return out;
  }
  function inSkippedArea(el) {
    var chain = [el].concat(ancestors(el));
    for (var i = 0; i < chain.length; i++) {
      var n = chain[i];
      if (n.tagName === 'HEADER' || n.tagName === 'FOOTER') return true;
      if (hasAnyClass(n, SKIP_ANCESTOR_CLASSES)) return true;
    }
    return false;
  }
  function descendants(el) {
    if (!el.getElementsByTagName) return [];
    return Array.prototype.slice.call(el.getElementsByTagName('*'));
  }
  /* فقرة فيها أزرار/حقول (صف إجراءات) أو كتل داخلية: لا تُحاذى كفقرة،
     بل يُعالج ما بداخلها كلٌّ على حدة. */
  function hasBlockOrInteractive(el) {
    var kids = descendants(el);
    for (var i = 0; i < kids.length; i++) {
      var t = kids[i].tagName;
      if (t === 'BUTTON' || t === 'INPUT' || t === 'SELECT' || t === 'TEXTAREA' ||
          t === 'P' || t === 'DIV' || t === 'TABLE' || t === 'UL' || t === 'OL') return true;
      if (t === 'A' && hasClass(kids[i], 'btn')) return true;
    }
    return false;
  }

  function setDir(el, dir) {
    var preset = el.getAttribute && el.getAttribute('dir');
    /* اتجاه مضبوط يدوياً في الترميز (مثل مثال إنجليزي dir=ltr) يُحترم. */
    if (preset && el.getAttribute('data-lang-align') !== '1') return preset;
    if (preset !== dir) el.setAttribute('dir', dir);
    el.setAttribute('data-lang-align', '1');
    return dir;
  }

  function applyLong(el, info, text) {
    var dir = setDir(el, info.dir);
    el.classList.remove(dir === 'rtl' ? 'lang-ltr' : 'lang-rtl');
    el.classList.add(dir === 'rtl' ? 'lang-rtl' : 'lang-ltr');
    if (info.mixed) el.classList.add('lang-mixed');
    else el.classList.remove('lang-mixed');
    /* السؤال والشرح والأمثلة justified دائماً (السطر الواحد يبقى عند
       جهة البداية فلا تشوّه)، وبقية الفقرات عند طول كافٍ فقط. */
    var chain = ancestors(el);
    var always = hasAnyClass(el, LONG_CLASSES) ||
      chain.some(function (n) {
        return hasClass(n, 'feedback') || hasClass(n, 'lesson-body');
      });
    var words = text.trim().split(/\s+/).filter(Boolean).length;
    var justify = always || (text.trim().length >= 60 && words >= 6);
    if (el.tagName === 'LI' && descendants(el).some(function (n) {
      return n.tagName === 'UL' || n.tagName === 'OL';
    })) justify = false;
    if (justify) el.classList.add('lang-justify');
    else el.classList.remove('lang-justify');
  }

  function applyShort(el, info) {
    var dir = setDir(el, info.dir);
    el.classList.remove('lang-justify', 'lang-mixed');
    /* زر الخيار وحده يأخذ جهة محاذاة (يمين/يسار) بلا justify،
       ورأس الجدول اللاتيني يساراً؛ بقية القصير يحتفظ بتصميمه. */
    if (hasClass(el, 'option') || el.tagName === 'TH') {
      el.classList.remove(dir === 'rtl' ? 'lang-ltr' : 'lang-rtl');
      el.classList.add(dir === 'rtl' ? 'lang-rtl' : 'lang-ltr');
    }
  }

  function processElement(el) {
    if (!el || el.nodeType !== 1 || SKIP_TAGS[el.tagName]) return;
    if (inSkippedArea(el)) return;
    var isLong = !!LONG_TAGS[el.tagName] || hasAnyClass(el, LONG_CLASSES);
    var isShort = !!SHORT_TAGS[el.tagName] || hasAnyClass(el, SHORT_CLASSES) ||
      hasAnyClass(el, CENTER_CLASSES) ||
      (el.tagName === 'A' && hasClass(el, 'btn'));
    if (isLong && hasAnyClass(el, CENTER_CLASSES)) { isLong = false; isShort = true; }
    if (!isLong && !isShort) return;
    if (isLong && ancestors(el).some(function (n) { return hasClass(n, 'center'); })) {
      isLong = false; isShort = true;   /* لوحة مصممة في المنتصف */
    }
    var text = el.textContent || '';
    var info = detect(text);
    if (!info) return;
    if (isLong) {
      if (hasBlockOrInteractive(el)) return;
      applyLong(el, info, text);
    } else {
      applyShort(el, info);
    }
  }

  function process(node) {
    if (!node) return;
    if (node.nodeType === 3) node = node.parentElement;
    if (!node || node.nodeType !== 1) return;
    processElement(node);
    descendants(node).forEach(processElement);
  }

  var api = { detect: detect, process: process, processElement: processElement };
  root.LangAlign = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;

  /* ---------- تشغيل المتصفح: معالجة أولية + مراقبة الديناميكي ---------- */
  if (typeof document === 'undefined' || !document.body) return;
  var pending = [];
  var scheduled = false;
  var applying = false;
  function flush() {
    scheduled = false;
    var nodes = pending;
    pending = [];
    applying = true;
    try { nodes.forEach(process); } finally { applying = false; }
  }
  function queue(node) {
    if (!node || applying) return;
    pending.push(node);
    if (!scheduled) {
      scheduled = true;
      setTimeout(flush, 0);
    }
  }
  function init() {
    process(document.body);
    if (typeof MutationObserver === 'undefined') return;
    /* childList + characterData فقط: تعديلاتنا (dir/class) سمات لا تُراقب،
       فلا حلقة؛ وعلم applying حماية إضافية أثناء المعالجة. */
    var observer = new MutationObserver(function (records) {
      records.forEach(function (r) {
        if (r.type === 'characterData') queue(r.target);
        else if (r.addedNodes) {
          Array.prototype.forEach.call(r.addedNodes, queue);
        }
      });
    });
    observer.observe(document.body, {
      childList: true, subtree: true, characterData: true
    });
    api.observer = observer;
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(typeof window !== 'undefined' ? window : globalThis);
