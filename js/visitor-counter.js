/* visitor-counter.js — عدّاد زوار حقيقي لمنصة «اختبر معلوماتك — نور الإيمان».
 *
 * المنصة بلا Firebase مربوط فعلياً (firebase-config.example.js قالب فقط)،
 * فالعدّاد على خدمة Abacus المجانية بلا حساب ولا مفتاح:
 *   عقدة العدّاد: namespace=mobtker.github.io ، key=noureleman-visitors
 *   /hit يزيد ذرّياً على الخادم بمقدار 1 ويعيد القيمة الجديدة،
 *   /get يقرأ فقط دون زيادة. العدّاد غير الموجود يبدأ من الصفر الحقيقي،
 *   فأول زائر بعد النشر يجعله 1 — لا رقم وهمي ولا بادئة مخترعة.
 * الزيادة مرة واحدة لكل جلسة تصفح (sessionStorage)؛ من عُدّ في جلسته
 * تُعرض له القيمة الفعلية بقراءة /get فقط. على localhost لا زيادة أبداً
 * (حتى لا تلوّث المعاينة المحلية العدّ) وتُعرض القيمة الفعلية قراءةً فقط.
 * عند فشل الاتصال يُعرض «—» ولا يُضبط علم الجلسة، فيُعاد المحاولة لاحقاً. */
(function (root) {
  'use strict';

  var NAMESPACE = 'mobtker.github.io';
  var KEY = 'noureleman-visitors';
  var BASE = 'https://abacus.jasoncameron.dev';
  var HIT_URL = BASE + '/hit/' + NAMESPACE + '/' + KEY;
  var GET_URL = BASE + '/get/' + NAMESPACE + '/' + KEY;
  var SESSION_KEY = 'noureleman:visitor-counted';

  function isLocalHost(hostname) {
    var h = String(hostname || '').toLowerCase();
    return !h || h === 'localhost' || h === '127.0.0.1' || h === '::1' ||
      /\.local$/.test(h);
  }

  /* deps: { fetch, storage (sessionStorage أو بديله), hostname, display }
     display(value) عند النجاح، وdisplay(null) عند أي فشل. */
  function createCounter(deps) {
    var ran = false;
    return {
      run: function () {
        if (ran) return Promise.resolve(null);
        ran = true;
        var counted = false;
        try { counted = !!deps.storage.getItem(SESSION_KEY); } catch (e) { counted = false; }
        var shouldHit = !counted && !isLocalHost(deps.hostname);
        var url = shouldHit ? HIT_URL : GET_URL;
        return deps.fetch(url, {
          cache: 'no-store',
          credentials: 'omit',
          referrerPolicy: 'no-referrer'
        }).then(function (r) {
          if (!r || !r.ok) throw new Error('counter http ' + (r && r.status));
          return r.json();
        }).then(function (data) {
          var v = data && data.value;
          if (typeof v !== 'number' || !isFinite(v) || v < 0) {
            throw new Error('counter bad value');
          }
          if (shouldHit) {
            try { deps.storage.setItem(SESSION_KEY, '1'); } catch (e) { /* بلا تخزين قد يُعدّ مجدداً */ }
          }
          deps.display(v);
          return v;
        }).catch(function () {
          deps.display(null);
          return null;
        });
      }
    };
  }

  var api = {
    NAMESPACE: NAMESPACE, KEY: KEY, HIT_URL: HIT_URL, GET_URL: GET_URL,
    SESSION_KEY: SESSION_KEY, isLocalHost: isLocalHost, createCounter: createCounter
  };
  root.VisitorCounter = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;

  /* ---------- تشغيل المتصفح ---------- */
  if (typeof document === 'undefined' || !document.getElementById) return;
  function init() {
    /* الشارة العلوية الثابتة وشارة التذييل معاً (طلب صلاح 2026-12-17:
       العداد دائماً في الأعلى) */
    var els = document.querySelectorAll('.visitor-count-value');
    if (!els.length || typeof fetch === 'undefined') return;
    var storage;
    try { storage = root.sessionStorage; } catch (e) { storage = null; }
    if (!storage) {
      storage = { getItem: function () { return null; }, setItem: function () {} };
    }
    function timedFetch(url, opts) {
      opts = opts || {};
      if (typeof AbortController !== 'undefined') {
        var ctrl = new AbortController();
        opts.signal = ctrl.signal;
        setTimeout(function () { ctrl.abort(); }, 6000);
      }
      return fetch(url, opts);
    }
    createCounter({
      fetch: timedFetch,
      storage: storage,
      hostname: root.location ? root.location.hostname : '',
      display: function (v) {
        /* رقم لاتيني بفواصل آلاف , نصاً فقط (العزل عبر .num-ltr/bdi) */
        var text = (v === null) ? '—'
          : (root.NourNum ? root.NourNum.fmt(v) : Number(v).toLocaleString('en-US'));
        Array.prototype.forEach.call(els, function (el) { el.textContent = text; });
      }
    }).run();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(typeof window !== 'undefined' ? window : globalThis);
