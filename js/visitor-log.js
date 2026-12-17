/* visitor-log.js — سجل زيارات مفصّل لمنصة «اختبر معلوماتك — نور الإيمان».
 *
 * طلب صلاح (2026-12-17): عداد الزوار دائماً في الأعلى، ومعرفة الإدارة
 * بالزوار حسب الدول والمناطق والأسماء.
 *
 * التخزين مؤقت وموثّق: لا Firebase خاصاً بالمنصة بعد (حساباتها على
 * realmobtker@gmail.com وربط Firebase للخطوة التالية)، فتُحفظ الزيارات
 * المفصلة في عقدة مستقلة تماماً اسمها nourelemanVisitorLog داخل قاعدة
 * Firebase منصة مدينة نصر (nasrcityadv-bda4d) عبر REST، دون أي خلط
 * ببيانات مدينة نصر، حتى يُربط Firebase المنصة فيُنقل السجل إليه.
 * إجمالي العداد نفسه يبقى على Abacus كما هو (js/visitor-counter.js).
 *
 * الخصوصية: يُسجَّل مرة واحدة لكل جلسة تصفح: الوقت، الدولة، المنطقة/
 * المحافظة، المدينة (من خدمة تحديد موقع IP: ipwho.is ثم ipapi.co بديلاً)،
 * لغة المتصفح، نوع الجهاز، الصفحة. لا يُحفظ عنوان IP نفسه إطلاقاً.
 * الاسم يُرفق فقط إن سجّله المستخدم فعلاً في المنصة (ملف متسابق/شهادة)
 * وحُفظ محلياً؛ الزائر المجهول لا يُعرف اسمه ولا يُخترع له اسم.
 * على localhost لا تسجيل أبداً حتى لا تلوّث المعاينة السجل. */
(function (root) {
  'use strict';

  var DB_BASE = 'https://nasrcityadv-bda4d-default-rtdb.europe-west1.firebasedatabase.app';
  var LOG_NODE = 'nourelemanVisitorLog';
  var LOG_URL = DB_BASE + '/' + LOG_NODE + '.json';
  var ABACUS_GET = 'https://abacus.jasoncameron.dev/get/mobtker.github.io/noureleman-visitors';
  var GEO_URLS = ['https://ipwho.is/', 'https://ipapi.co/json/'];
  var SESSION_KEY = 'noureleman:visitor-logged';
  var SESSION_REC_KEY = 'noureleman:visitor-log-key';
  var NAME_KEY = 'noureleman:visitor-name';
  var UNKNOWN = 'غير معروف';

  function isLocalHost(hostname) {
    var h = String(hostname || '').toLowerCase();
    return !h || h === 'localhost' || h === '127.0.0.1' || h === '::1' ||
      /\.local$/.test(h);
  }
  function clean(v, max) {
    var s = String(v == null ? '' : v).trim().slice(0, max || 80);
    return s || UNKNOWN;
  }
  function deviceOf(ua) {
    var s = String(ua || '');
    if (/iPad|Tablet|PlayBook|Silk/i.test(s)) return 'لوحي';
    if (/Mobi|Android|iPhone|iPod/i.test(s)) return 'هاتف';
    return 'كمبيوتر';
  }
  /* تطبيع رد خدمتي الموقع إلى {country, region, city} أو null */
  function parseGeo(data) {
    if (!data || typeof data !== 'object') return null;
    if (data.success === false || data.error) return null;
    var country = data.country || data.country_name;
    if (!country) return null;
    return {
      country: clean(country),
      region: clean(data.region),
      city: clean(data.city)
    };
  }

  function timed(fetchFn, url, opts, ms) {
    opts = opts || {};
    if (typeof AbortController !== 'undefined' && !opts.signal) {
      var ctrl = new AbortController();
      opts.signal = ctrl.signal;
      setTimeout(function () { ctrl.abort(); }, ms || 3500);
    }
    return fetchFn(url, opts);
  }

  /* deps: {fetch, session, local, hostname, now, language, userAgent, page, getName} */
  function createLogger(deps) {
    var ran = false;
    function geo() {
      var i = 0;
      function attempt() {
        if (i >= GEO_URLS.length) return Promise.resolve(null);
        var url = GEO_URLS[i++];
        return timed(deps.fetch, url, {
          cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer'
        }, 3500).then(function (r) {
          if (!r || !r.ok) throw new Error('geo http ' + (r && r.status));
          return r.json();
        }).then(function (data) {
          var g = parseGeo(data);
          if (!g) throw new Error('geo empty');
          return g;
        }).catch(attempt);
      }
      return attempt();
    }
    return {
      run: function () {
        if (ran) return Promise.resolve(null);
        ran = true;
        if (isLocalHost(deps.hostname)) return Promise.resolve(null);
        var done = false;
        try { done = !!deps.session.getItem(SESSION_KEY); } catch (e) { done = false; }
        if (done) return Promise.resolve(null);
        return geo().then(function (g) {
          var at = deps.now();
          var name = '';
          try { name = String(deps.getName() || '').trim().slice(0, 80); } catch (e) { name = ''; }
          var rec = {
            at: new Date(at).toISOString(),
            ts: at,
            country: g ? g.country : UNKNOWN,
            region: g ? g.region : UNKNOWN,
            city: g ? g.city : UNKNOWN,
            language: clean(deps.language, 20),
            device: deviceOf(deps.userAgent),
            page: clean(deps.page, 120)
          };
          if (name) rec.name = name;
          return timed(deps.fetch, LOG_URL, {
            method: 'POST',
            cache: 'no-store',
            credentials: 'omit',
            referrerPolicy: 'no-referrer',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(rec)
          }, 6000).then(function (r) {
            if (!r || !r.ok) throw new Error('log http ' + (r && r.status));
            return r.json();
          }).then(function (res) {
            try {
              deps.session.setItem(SESSION_KEY, '1');
              if (res && res.name) deps.session.setItem(SESSION_REC_KEY, String(res.name));
            } catch (e) { /* بلا تخزين قد تُسجل الجلسة مجدداً */ }
            return rec;
          });
        }).catch(function () { return null; });
      }
    };
  }

  /* ---------- تجميع تقرير الإدارة (نقي، قابل للاختبار) ---------- */
  function aggregate(data) {
    var list = [];
    if (Array.isArray(data)) {
      list = data.filter(function (r) { return r && typeof r === 'object'; });
    } else if (data && typeof data === 'object') {
      list = Object.keys(data).map(function (k) {
        var r = data[k];
        if (!r || typeof r !== 'object') return null;
        var copy = {}; Object.keys(r).forEach(function (f) { copy[f] = r[f]; });
        copy._key = k;
        return copy;
      }).filter(Boolean);
    }
    list.forEach(function (r) {
      r.country = clean(r.country); r.region = clean(r.region); r.city = clean(r.city);
      r.ts = Number(r.ts) || (r.at ? Date.parse(r.at) : 0) || 0;
      r.name = String(r.name || '').trim().slice(0, 80);
    });
    list.sort(function (a, b) { return b.ts - a.ts; });

    function counts(field) {
      var map = {};
      list.forEach(function (r) { map[r[field]] = (map[r[field]] || 0) + 1; });
      return Object.keys(map).map(function (k) { return { label: k, count: map[k] }; })
        .sort(function (a, b) { return (b.count - a.count) || a.label.localeCompare(b.label, 'ar'); });
    }
    var nameMap = {};
    list.forEach(function (r) {
      if (!r.name) return;
      var n = nameMap[r.name] || (nameMap[r.name] = {
        name: r.name, visits: 0, lastTs: 0, country: r.country, region: r.region, city: r.city
      });
      n.visits++;
      if (r.ts >= n.lastTs) {
        n.lastTs = r.ts; n.country = r.country; n.region = r.region; n.city = r.city;
      }
    });
    var names = Object.keys(nameMap).map(function (k) { return nameMap[k]; })
      .sort(function (a, b) { return b.lastTs - a.lastTs; });

    return {
      total: list.length,
      firstTs: list.length ? list[list.length - 1].ts : 0,
      lastTs: list.length ? list[0].ts : 0,
      byCountry: counts('country'),
      byRegion: counts('region'),
      byCity: counts('city'),
      names: names,
      namedVisits: list.filter(function (r) { return !!r.name; }).length,
      recent: list.slice(0, 30)
    };
  }

  function fetchReport(fetchFn) {
    return timed(fetchFn, LOG_URL, {
      cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer'
    }, 8000).then(function (r) {
      if (!r || !r.ok) throw new Error('report http ' + (r && r.status));
      return r.json();
    }).then(aggregate);
  }
  function fetchTotal(fetchFn) {
    return timed(fetchFn, ABACUS_GET, {
      cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer'
    }, 6000).then(function (r) {
      if (!r || !r.ok) throw new Error('total http ' + (r && r.status));
      return r.json();
    }).then(function (d) {
      return (d && typeof d.value === 'number' && isFinite(d.value)) ? d.value : null;
    }).catch(function () { return null; });
  }

  var api = {
    DB_BASE: DB_BASE, LOG_NODE: LOG_NODE, LOG_URL: LOG_URL,
    SESSION_KEY: SESSION_KEY, NAME_KEY: NAME_KEY, UNKNOWN: UNKNOWN,
    isLocalHost: isLocalHost, deviceOf: deviceOf, parseGeo: parseGeo,
    createLogger: createLogger, aggregate: aggregate,
    fetchReport: fetchReport, fetchTotal: fetchTotal,
    rememberName: function () {}, /* تُستبدل في المتصفح أدناه */
    knownName: function () { return ''; }
  };
  root.VisitorLog = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;

  /* ---------- تشغيل المتصفح ---------- */
  if (typeof document === 'undefined' || !document.getElementById) return;

  function store(kind) {
    try { return root[kind]; } catch (e) { return null; }
  }
  var session = store('sessionStorage') ||
    { getItem: function () { return null; }, setItem: function () {} };
  var local = store('localStorage') ||
    { getItem: function () { return null; }, setItem: function () {} };

  api.knownName = function () {
    try {
      var saved = local.getItem(NAME_KEY);
      if (saved) return saved;
      var sess = JSON.parse(local.getItem('nurquiz:session') || 'null');
      return (typeof sess === 'string') ? sess : '';
    } catch (e) { return ''; }
  };

  /* اسم سجّله المستخدم فعلاً: يُحفظ محلياً، ويُرفق بسجل زيارة الجلسة
     الحالية إن وُجد، وبكل زياراته اللاحقة. */
  api.rememberName = function (name) {
    name = String(name || '').trim().slice(0, 80);
    if (!name) return;
    try { local.setItem(NAME_KEY, name); } catch (e) { /* ignore */ }
    var key = null;
    try { key = session.getItem(SESSION_REC_KEY); } catch (e) { key = null; }
    if (!key || typeof fetch === 'undefined') return;
    if (isLocalHost(root.location ? root.location.hostname : '')) return;
    timed(fetch, DB_BASE + '/' + LOG_NODE + '/' + encodeURIComponent(key) + '.json', {
      method: 'PATCH',
      cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name })
    }, 6000).catch(function () { /* الاسم محفوظ محلياً للزيارات اللاحقة */ });
  };

  function init() {
    /* التسجيل في صفحة المنصة فقط (فيها شارة العداد العلوية)،
       لا في لوحة الإدارة حتى لا تُعدّ زيارات الإدارة زواراً. */
    if (!document.getElementById('visitorCountTop')) return;
    if (typeof fetch === 'undefined') return;
    var existing = api.knownName();
    if (existing) { try { local.setItem(NAME_KEY, existing); } catch (e) { /* ignore */ } }
    createLogger({
      fetch: fetch,
      session: session,
      local: local,
      hostname: root.location ? root.location.hostname : '',
      now: function () { return Date.now(); },
      language: (root.navigator && root.navigator.language) || '',
      userAgent: (root.navigator && root.navigator.userAgent) || '',
      page: root.location ? (root.location.pathname + root.location.hash) : '',
      getName: api.knownName
    }).run();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(typeof window !== 'undefined' ? window : globalThis);
