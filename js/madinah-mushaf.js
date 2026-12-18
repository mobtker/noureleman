/* madinah-mushaf.js — «مصحف المدينة المنورة» لمنصة «نور الإيمان والمعرفة»
   اختيار سورة وآيات من/إلى ثم «عرض» فيُعرض النص العثماني مؤطراً كصفحات
   المصحف (صفحة/جزء لكل آية من استجابة المصدر)، مع تقليب السابق/التالي،
   وانتقال لصفحة برقمها (١–٦٠٤)، وتكبير/تصغير الخط، وأسفل كل صفحة
   التفسير الميسر آيةً آية، ومعاني الكلمات اختياراً.

   المصادر (تُحقق منها بطلبات حقيقية قبل البناء):
   - النص العثماني وبيانات الصفحة والجزء: api.alquran.cloud (Islamic Network)
     طبعة quran-uthmani — /v1/surah/{n}/quran-uthmani و/v1/page/{p}/quran-uthmani
     يُعرض النص كما ورد دون أي تغيير.
   - التفسير المبسط: «التفسير الميسر» (مجمع الملك فهد) طبعة ar.muyassar
     من المصدر نفسه — /v1/page/{p}/ar.muyassar.
   - معاني الكلمات: لم يوجد مصدر عربي موثق كلمةً كلمة بواجهة مفتوحة
     (api.quran.com أعاد معاني إنجليزية رغم language=ar)؛ المتاح الموثق
     معانٍ إنجليزية كلمةً كلمة من api.alquran.cloud طبعة quran-wordbyword،
     فتُعرض اختياراً بمفتاح إظهار/إخفاء مع التصريح بمصدرها ولغتها،
     ويبقى التفسير الميسر العربي هو الأساس أسفل كل صفحة.

   مساحة عمل سادة واضحة بلا زخارف (قاعدة صلاح للمصحف)، خط كبير،
   وأرقام معزولة الاتجاه. الأنماط في css/extra-mushaf.css.
   الاستخدام: window.NourMadinah.render(el) — والمنطق النقي في _test. */
(function () {
  'use strict';

  /* السور الـ١١٤: [الرقم، الاسم، عدد الآيات] — منقولة من quran-audio.js */
  var SURAHS = [[1, "ٱلْفَاتِحَةِ", 7], [2, "البَقَرَةِ", 286], [3, "آلِ عِمۡرَانَ", 200], [4, "النِّسَاءِ", 176], [5, "المَائـِدَةِ", 120], [6, "الأَنۡعَامِ", 165], [7, "الأَعۡرَافِ", 206], [8, "الأَنفَالِ", 75], [9, "التَّوۡبَةِ", 129], [10, "يُونُسَ", 109], [11, "هُودٍ", 123], [12, "يُوسُفَ", 111], [13, "الرَّعۡدِ", 43], [14, "إِبۡرَاهِيمَ", 52], [15, "الحِجۡرِ", 99], [16, "النَّحۡلِ", 128], [17, "الإِسۡرَاءِ", 111], [18, "الكَهۡفِ", 110], [19, "مَرۡيَمَ", 98], [20, "طه", 135], [21, "الأَنبِيَاءِ", 112], [22, "الحَجِّ", 78], [23, "المُؤۡمِنُونَ", 118], [24, "النُّورِ", 64], [25, "الفُرۡقَانِ", 77], [26, "الشُّعَرَاءِ", 227], [27, "النَّمۡلِ", 93], [28, "القَصَصِ", 88], [29, "العَنكَبُوتِ", 69], [30, "الرُّومِ", 60], [31, "لُقۡمَانَ", 34], [32, "السَّجۡدَةِ", 30], [33, "الأَحۡزَابِ", 73], [34, "سَبَإٍ", 54], [35, "فَاطِرٍ", 45], [36, "يسٓ", 83], [37, "الصَّافَّاتِ", 182], [38, "صٓ", 88], [39, "الزُّمَرِ", 75], [40, "غَافِرٍ", 85], [41, "فُصِّلَتۡ", 54], [42, "الشُّورَىٰ", 53], [43, "الزُّخۡرُفِ", 89], [44, "الدُّخَانِ", 59], [45, "الجَاثِيَةِ", 37], [46, "الأَحۡقَافِ", 35], [47, "مُحَمَّدٍ", 38], [48, "الفَتۡحِ", 29], [49, "الحُجُرَاتِ", 18], [50, "قٓ", 45], [51, "الذَّارِيَاتِ", 60], [52, "الطُّورِ", 49], [53, "النَّجۡمِ", 62], [54, "القَمَرِ", 55], [55, "الرَّحۡمَٰن", 78], [56, "الوَاقِعَةِ", 96], [57, "الحَدِيدِ", 29], [58, "المُجَادلَةِ", 22], [59, "الحَشۡرِ", 24], [60, "المُمۡتَحنَةِ", 13], [61, "الصَّفِّ", 14], [62, "الجُمُعَةِ", 11], [63, "المُنَافِقُونَ", 11], [64, "التَّغَابُنِ", 18], [65, "الطَّلَاقِ", 12], [66, "التَّحۡرِيمِ", 12], [67, "المُلۡكِ", 30], [68, "القَلَمِ", 52], [69, "الحَاقَّةِ", 52], [70, "المَعَارِجِ", 44], [71, "نُوحٍ", 28], [72, "الجِنِّ", 28], [73, "المُزَّمِّلِ", 20], [74, "المُدَّثِّرِ", 56], [75, "القِيَامَةِ", 40], [76, "الإِنسَانِ", 31], [77, "المُرۡسَلَاتِ", 50], [78, "النَّبَإِ", 40], [79, "النَّازِعَاتِ", 46], [80, "عَبَسَ", 42], [81, "التَّكۡوِيرِ", 29], [82, "الانفِطَارِ", 19], [83, "المُطَفِّفِينَ", 36], [84, "الانشِقَاقِ", 25], [85, "البُرُوجِ", 22], [86, "الطَّارِقِ", 17], [87, "الأَعۡلَىٰ", 19], [88, "الغَاشِيَةِ", 26], [89, "الفَجۡرِ", 30], [90, "البَلَدِ", 20], [91, "الشَّمۡسِ", 15], [92, "اللَّيۡلِ", 21], [93, "الضُّحَىٰ", 11], [94, "الشَّرۡحِ", 8], [95, "التِّينِ", 8], [96, "العَلَقِ", 19], [97, "القَدۡرِ", 5], [98, "البَيِّنَةِ", 8], [99, "الزَّلۡزَلَةِ", 8], [100, "العَادِيَاتِ", 11], [101, "القَارِعَةِ", 11], [102, "التَّكَاثُرِ", 8], [103, "العَصۡرِ", 3], [104, "الهُمَزَةِ", 9], [105, "الفِيلِ", 5], [106, "قُرَيۡشٍ", 4], [107, "المَاعُونِ", 7], [108, "الكَوۡثَرِ", 3], [109, "الكَافِرُونَ", 6], [110, "النَّصۡرِ", 3], [111, "المَسَدِ", 5], [112, "الإِخۡلَاصِ", 4], [113, "الفَلَقِ", 5], [114, "النَّاسِ", 6]];

  var API = 'https://api.alquran.cloud/v1';
  var TOTAL_PAGES = 604;
  var FONT_KEY = 'nour-madinah-font-px';
  var FONT_MIN = 24, FONT_MAX = 56, FONT_DEFAULT = 34;

  /* ---------- أدوات نقية (قابلة للاختبار) ---------- */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function arNum(n) {
    return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.charAt(Number(d)); });
  }
  /* تطبيع عربي للبحث بالاسم: حذف التشكيل وتوحيد الألف والياء والتاء */
  function normalizeAr(s) {
    return String(s == null ? '' : s)
      .replace(/[ً-ٰٟۖ-ۭـ]/g, '')
      .replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/\s+/g, ' ').trim();
  }
  function plainName(name) { return normalizeAr(name); }
  function searchSurahs(query) {
    var q = normalizeAr(query).replace(/^سوره\s+/, '');
    if (!q) return SURAHS.slice();
    return SURAHS.filter(function (s) {
      var name = plainName(s[1]);
      return name.indexOf(q) !== -1 ||
        name.replace(/^ال/, '').indexOf(q.replace(/^ال/, '')) !== -1 ||
        String(s[0]) === q;
    });
  }
  /* نطاق آيات صالح داخل سورة: يبدّل الطرفين إن انعكسا ويقصّ على حدود السورة */
  function normalizeRange(surah, from, to) {
    var meta = SURAHS[(parseInt(surah, 10) || 0) - 1];
    if (!meta) return null;
    var count = meta[2];
    var f = parseInt(from, 10), t = parseInt(to, 10);
    if (isNaN(f)) f = 1;
    if (isNaN(t)) t = count;
    f = Math.min(count, Math.max(1, f));
    t = Math.min(count, Math.max(1, t));
    if (f > t) { var tmp = f; f = t; t = tmp; }
    return { surah: meta[0], from: f, to: t, count: count };
  }
  function clampPage(p) {
    var n = parseInt(p, 10);
    if (isNaN(n)) return null;
    return Math.min(TOTAL_PAGES, Math.max(1, n));
  }
  function nextPage(p) { var n = clampPage(p); return n == null ? null : Math.min(TOTAL_PAGES, n + 1); }
  function prevPage(p) { var n = clampPage(p); return n == null ? null : Math.max(1, n - 1); }
  function clampFont(px) {
    var n = parseInt(px, 10);
    if (isNaN(n)) return FONT_DEFAULT;
    return Math.min(FONT_MAX, Math.max(FONT_MIN, n));
  }
  /* تجميع آيات (فيها page) في صفحات مرتبة: [{page, ayahs:[...]}] */
  function groupByPage(ayahs) {
    var pages = [], byPage = {};
    (ayahs || []).forEach(function (a) {
      var p = a.page;
      if (!byPage[p]) { byPage[p] = { page: p, ayahs: [] }; pages.push(byPage[p]); }
      byPage[p].ayahs.push(a);
    });
    pages.sort(function (x, y) { return x.page - y.page; });
    return pages;
  }
  /* تحليل طبعة quran-wordbyword: «الكلمة|المعنى|..|..|..$» لكل كلمة */
  function parseWordByWord(text) {
    return String(text || '').split('$').map(function (chunk) {
      var parts = chunk.split('|');
      if (parts.length < 2 || !parts[0].trim()) return null;
      return { word: parts[0].trim(), meaning: parts[1].trim() };
    }).filter(Boolean);
  }
  function inRange(a, range) {
    return !!range && a.surah === range.surah && a.n >= range.from && a.n <= range.to;
  }

  /* ---------- جلب البيانات ---------- */
  function fetchJson(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (j) {
      if (!j || j.code !== 200 || !j.data) throw new Error('bad payload');
      return j.data;
    });
  }
  /* توحيد شكل آية الصفحة: {surah, surahName, n, text, juz, page} */
  function mapPageAyah(a) {
    return {
      surah: a.surah.number, surahName: a.surah.name, n: a.numberInSurah,
      text: a.text, juz: a.juz, page: a.page
    };
  }
  var pageCache = {};   /* page -> {ayahs, tafsir:{ref:text}, words:{ref:[...]}|null} */
  var surahPageCache = {}; /* surah -> [pageOfAyah1..] */

  function loadPageData(page) {
    if (pageCache[page]) return Promise.resolve(pageCache[page]);
    return Promise.all([
      fetchJson(API + '/page/' + page + '/quran-uthmani'),
      fetchJson(API + '/page/' + page + '/ar.muyassar')
    ]).then(function (res) {
      var tafsir = {};
      res[1].ayahs.forEach(function (a) { tafsir[a.surah.number + ':' + a.numberInSurah] = a.text; });
      var data = { page: page, ayahs: res[0].ayahs.map(mapPageAyah), tafsir: tafsir, words: null };
      pageCache[page] = data;
      return data;
    });
  }
  function loadPageWords(page) {
    var data = pageCache[page];
    if (data && data.words) return Promise.resolve(data.words);
    return fetchJson(API + '/page/' + page + '/quran-wordbyword').then(function (d) {
      var words = {};
      d.ayahs.forEach(function (a) {
        words[a.surah.number + ':' + a.numberInSurah] = parseWordByWord(a.text);
      });
      if (pageCache[page]) pageCache[page].words = words;
      return words;
    });
  }
  /* صفحة آية بعينها في سورة (من استجابة السورة نفسها) */
  function pageOfAyah(surah, ayah) {
    var cached = surahPageCache[surah];
    if (cached) return Promise.resolve(cached[ayah - 1]);
    return fetchJson(API + '/surah/' + surah + '/quran-uthmani').then(function (d) {
      surahPageCache[surah] = d.ayahs.map(function (a) { return a.page; });
      return surahPageCache[surah][ayah - 1];
    });
  }

  /* ---------- التخزين المحلي (حجم الخط فقط) ---------- */
  function lsGet(key, fallback) {
    try {
      var v = JSON.parse(localStorage.getItem(key) || 'null');
      return v == null ? fallback : v;
    } catch (e) { return fallback; }
  }
  function lsSet(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
  }

  /* ---------- العرض ---------- */
  function surahOptions(list, selected) {
    return list.map(function (s) {
      return '<option value="' + s[0] + '"' + (s[0] === selected ? ' selected' : '') + '>' +
        arNum(s[0]) + ' — سورة ' + esc(plainName(s[1])) + ' (' + arNum(s[2]) + ' آية)</option>';
    }).join('');
  }
  function ayahOptions(count, selected) {
    var out = '';
    for (var i = 1; i <= count; i++) {
      out += '<option value="' + i + '"' + (i === selected ? ' selected' : '') + '>الآية ' + arNum(i) + '</option>';
    }
    return out;
  }

  function render(el) {
    if (!el) return;
    var state = {
      page: null,          /* الصفحة المعروضة حالياً */
      range: null,         /* النطاق المختار المُبرز داخل الصفحات */
      fontPx: clampFont(lsGet(FONT_KEY, FONT_DEFAULT)),
      showWords: false,
      busy: false
    };

    el.innerHTML =
      '<section class="nm-wrap" dir="rtl" aria-label="مصحف المدينة المنورة">' +
        '<div class="nm-head">' +
          '<h2 class="nm-title">مصحف المدينة المنورة</h2>' +
          '<p class="nm-intro">اختر السورة والآيات من/إلى ثم اضغط «عرض» لتظهر صفحات المصحف ' +
          'بالنص العثماني كبيراً واضحاً، وقلّب بالسابق/التالي أو انتقل لصفحة برقمها، ' +
          'وأسفل كل صفحة تفسيرها الميسر آيةً آية.</p>' +
        '</div>' +
        '<div class="nm-controls">' +
          '<div class="nm-field nm-field-search">' +
            '<label for="nmSearch">بحث سورة بالاسم</label>' +
            '<input id="nmSearch" type="search" placeholder="مثال: الكهف أو يس" autocomplete="off">' +
          '</div>' +
          '<div class="nm-field">' +
            '<label for="nmSurah">السورة</label>' +
            '<select id="nmSurah">' + surahOptions(SURAHS, 112) + '</select>' +
          '</div>' +
          '<div class="nm-field">' +
            '<label for="nmFrom">من الآية</label>' +
            '<select id="nmFrom"></select>' +
          '</div>' +
          '<div class="nm-field">' +
            '<label for="nmTo">إلى الآية</label>' +
            '<select id="nmTo"></select>' +
          '</div>' +
          '<button type="button" id="nmShow" class="nm-btn nm-btn-primary">عرض</button>' +
        '</div>' +
        '<div class="nm-toolbar" aria-label="أدوات الصفحة والخط">' +
          '<button type="button" id="nmPrev" class="nm-btn">الصفحة السابقة</button>' +
          '<div class="nm-goto">' +
            '<label for="nmPageInput">صفحة رقم</label>' +
            '<input id="nmPageInput" type="number" inputmode="numeric" min="1" max="' + TOTAL_PAGES + '" placeholder="١–٦٠٤">' +
            '<button type="button" id="nmGo" class="nm-btn">انتقال</button>' +
          '</div>' +
          '<button type="button" id="nmNext" class="nm-btn">الصفحة التالية</button>' +
          '<div class="nm-fontbox" aria-label="حجم خط المصحف">' +
            '<button type="button" id="nmFontDown" class="nm-btn" aria-label="تصغير خط المصحف">تصغير الخط −</button>' +
            '<span id="nmFontLabel" class="nm-font-label"></span>' +
            '<button type="button" id="nmFontUp" class="nm-btn" aria-label="تكبير خط المصحف">تكبير الخط +</button>' +
          '</div>' +
          '<label class="nm-words-toggle" for="nmWordsToggle">' +
            '<input id="nmWordsToggle" type="checkbox"> معاني الكلمات (بالإنجليزية)' +
          '</label>' +
        '</div>' +
        '<p id="nmStatus" class="nm-status" role="status" aria-live="polite"></p>' +
        '<div id="nmPageHost" class="nm-page-host" tabindex="0" ' +
          'aria-label="صفحة المصحف — الأسهم يميناً ويساراً للتقليب"></div>' +
        '<p class="nm-source">النص بالرسم العثماني كما ورد من ' +
          '<a href="https://api.alquran.cloud" target="_blank" rel="noopener" dir="ltr">api.alquran.cloud</a> ' +
          '(Islamic Network، طبعة quran-uthmani) دون تغيير، وترقيم الصفحات والأجزاء من الاستجابة نفسها. ' +
          'التفسير أسفل كل صفحة: «التفسير الميسر» (مجمع الملك فهد لطباعة المصحف الشريف، طبعة ar.muyassar). ' +
          'معاني الكلمات العربية كلمةً كلمة لا مصدر موثقاً مفتوحاً لها حتى الآن، فالمتاح اختياراً ' +
          'معانٍ إنجليزية كلمةً كلمة من المصدر نفسه (طبعة quran-wordbyword) مع بقاء الميسر هو الأساس.</p>' +
      '</section>';

    function $(id) { return el.querySelector('#' + id); }
    var searchEl = $('nmSearch'), surahEl = $('nmSurah'), fromEl = $('nmFrom'), toEl = $('nmTo');
    var statusEl = $('nmStatus'), hostEl = $('nmPageHost');
    var prevBtn = $('nmPrev'), nextBtn = $('nmNext'), pageInput = $('nmPageInput');

    function say(msg) { statusEl.textContent = msg; }
    function applyFont() {
      hostEl.style.setProperty('--nm-font', state.fontPx + 'px');
      $('nmFontLabel').innerHTML = 'حجم الخط <bdi class="nm-num">' + arNum(state.fontPx) + '</bdi>';
      lsSet(FONT_KEY, state.fontPx);
    }
    function fillAyahSelects(keepFrom, keepTo) {
      var meta = SURAHS[(parseInt(surahEl.value, 10) || 112) - 1];
      var r = normalizeRange(meta[0], keepFrom == null ? 1 : keepFrom, keepTo == null ? meta[2] : keepTo);
      fromEl.innerHTML = ayahOptions(meta[2], r.from);
      toEl.innerHTML = ayahOptions(meta[2], r.to);
    }
    function syncNav() {
      var p = state.page;
      prevBtn.disabled = state.busy || p == null || p <= 1;
      nextBtn.disabled = state.busy || p == null || p >= TOTAL_PAGES;
      if (p != null) pageInput.value = p;
    }

    function pageHTML(data) {
      var ayahs = data.ayahs;
      var juzList = [];
      ayahs.forEach(function (a) { if (juzList.indexOf(a.juz) === -1) juzList.push(a.juz); });
      var surahNames = [];
      ayahs.forEach(function (a) {
        var nm = 'سورة ' + plainName(a.surahName.replace(/^سُورَةُ\s*/, ''));
        if (surahNames.indexOf(nm) === -1) surahNames.push(nm);
      });
      var body = '', lastSurah = null;
      ayahs.forEach(function (a) {
        if (a.n === 1 && a.surah !== lastSurah) {
          body += '<div class="nm-surah-band">سورة ' + esc(plainName(a.surahName.replace(/^سُورَةُ\s*/, ''))) + '</div>';
        }
        lastSurah = a.surah;
        var hl = inRange(a, state.range) ? ' nm-ayah-hl' : '';
        body += '<span class="nm-ayah' + hl + '">' + esc(a.text) +
          ' <span class="nm-ayah-end" aria-label="نهاية الآية ' + arNum(a.n) + '">﴿<bdi class="nm-num">' +
          arNum(a.n) + '</bdi>﴾</span></span> ';
      });
      var tafsir = ayahs.map(function (a) {
        var ref = a.surah + ':' + a.n;
        var t = data.tafsir[ref];
        return '<div class="nm-tafsir-item' + (inRange(a, state.range) ? ' nm-tafsir-hl' : '') + '">' +
          '<span class="nm-tafsir-ref">' + esc(plainName((SURAHS[a.surah - 1] || [])[1] || '')) +
          ' <bdi class="nm-num">' + arNum(a.n) + '</bdi></span>' +
          '<p>' + esc(t || 'تعذر جلب التفسير الميسر لهذه الآية من مصدره الآن.') + '</p></div>';
      }).join('');
      var wordsHTML = '';
      if (state.showWords) {
        if (data.words) {
          wordsHTML = '<div class="nm-words"><h3 class="nm-words-title">معاني الكلمات (بالإنجليزية — طبعة quran-wordbyword)</h3>' +
            ayahs.map(function (a) {
              var list = data.words[a.surah + ':' + a.n] || [];
              if (!list.length) return '';
              return '<div class="nm-words-ayah"><span class="nm-tafsir-ref">' +
                esc(plainName((SURAHS[a.surah - 1] || [])[1] || '')) + ' <bdi class="nm-num">' + arNum(a.n) + '</bdi></span>' +
                '<div class="nm-words-chips">' + list.map(function (w) {
                  return '<span class="nm-word-chip"><span class="nm-word-ar">' + esc(w.word) + '</span>' +
                    '<span class="nm-word-mean" dir="ltr" lang="en">' + esc(w.meaning) + '</span></span>';
                }).join('') + '</div></div>';
            }).join('') + '</div>';
        } else {
          wordsHTML = '<p class="nm-words-loading">جارٍ جلب معاني الكلمات من مصدرها…</p>';
        }
      }
      return '<article class="nm-page" aria-label="صفحة ' + arNum(data.page) + ' من المصحف">' +
          '<header class="nm-page-head">' +
            '<span>' + esc(surahNames.join(' · ')) + '</span>' +
            '<span>الجزء <bdi class="nm-num">' + juzList.map(arNum).join(' و') + '</bdi></span>' +
          '</header>' +
          '<div class="nm-page-text">' + body + '</div>' +
          '<footer class="nm-page-foot">صفحة <bdi class="nm-num">' + arNum(data.page) + '</bdi>' +
            ' من <bdi class="nm-num">' + arNum(TOTAL_PAGES) + '</bdi></footer>' +
        '</article>' +
        '<section class="nm-tafsir" aria-label="التفسير الميسر لآيات الصفحة">' +
          '<h3 class="nm-tafsir-title">التفسير الميسر — آيات صفحة <bdi class="nm-num">' + arNum(data.page) + '</bdi></h3>' +
          tafsir + wordsHTML +
        '</section>';
    }

    function showPage(page, announce) {
      var target = clampPage(page);
      if (target == null) { say('اكتب رقم صفحة صحيحاً بين ١ و٦٠٤ ثم اضغط «انتقال».'); return; }
      state.busy = true; syncNav();
      say('جارٍ جلب صفحة ' + arNum(target) + ' من المصحف…');
      loadPageData(target).then(function (data) {
        state.page = target;
        state.busy = false;
        hostEl.innerHTML = pageHTML(data);
        applyFont(); syncNav();
        if (announce) say(announce);
        else say('صفحة ' + arNum(target) + ' من ' + arNum(TOTAL_PAGES) +
          ' — قلّب بالسابق/التالي أو انتقل لصفحة برقمها.');
        if (state.showWords && !data.words) {
          loadPageWords(target).then(function () {
            if (state.page === target) { hostEl.innerHTML = pageHTML(pageCache[target]); applyFont(); }
          }).catch(function () {
            say('تعذر جلب معاني الكلمات من مصدرها الآن — التفسير الميسر ظاهر أسفل الصفحة، وحاول مجدداً بعد التأكد من اتصالك.');
          });
        }
        /* جلب استباقي هادئ للصفحتين المجاورتين لتقليب سلس */
        [target - 1, target + 1].forEach(function (p) {
          if (p >= 1 && p <= TOTAL_PAGES && !pageCache[p]) loadPageData(p).catch(function () { /* ignore */ });
        });
      }).catch(function () {
        state.busy = false; syncNav();
        say('تعذر جلب الصفحة من مصدرها (api.alquran.cloud) — غالباً لانقطاع الاتصال أو حجب الشبكة. تأكد من اتصالك ثم حاول مجدداً.');
      });
    }

    function showRange() {
      var r = normalizeRange(surahEl.value, fromEl.value, toEl.value);
      if (!r) { say('اختر سورة صحيحة أولاً.'); return; }
      fromEl.value = String(r.from); toEl.value = String(r.to);
      state.range = r;
      var meta = SURAHS[r.surah - 1];
      say('جارٍ جلب موضع الآيات من مصدرها…');
      pageOfAyah(r.surah, r.from).then(function (page) {
        showPage(page, 'سورة ' + plainName(meta[1]) + ' من الآية ' + arNum(r.from) +
          ' إلى الآية ' + arNum(r.to) + ' — آيات النطاق مظللة داخل صفحاتها، وقلّب بالتالي/السابق لإكمالها.');
      }).catch(function () {
        say('تعذر جلب موضع الآيات من مصدرها (api.alquran.cloud) — تأكد من اتصالك ثم اضغط «عرض» مجدداً.');
      });
    }

    /* بحث السورة بالاسم: يضيّق قائمة السور، وEnter يختار أول نتيجة */
    searchEl.addEventListener('input', function () {
      var list = searchSurahs(searchEl.value);
      var current = parseInt(surahEl.value, 10);
      var keep = list.some(function (s) { return s[0] === current; }) ? current : (list[0] && list[0][0]);
      surahEl.innerHTML = list.length ? surahOptions(list, keep)
        : '<option value="">لا سورة بهذا الاسم</option>';
      if (keep) { surahEl.value = String(keep); fillAyahSelects(); }
    });
    searchEl.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); if (surahEl.value) showRange(); }
    });
    surahEl.addEventListener('change', function () { fillAyahSelects(); });
    fromEl.addEventListener('change', function () {
      if (parseInt(toEl.value, 10) < parseInt(fromEl.value, 10)) toEl.value = fromEl.value;
    });
    toEl.addEventListener('change', function () {
      if (parseInt(fromEl.value, 10) > parseInt(toEl.value, 10)) fromEl.value = toEl.value;
    });
    $('nmShow').addEventListener('click', showRange);
    prevBtn.addEventListener('click', function () { if (state.page) showPage(prevPage(state.page)); });
    nextBtn.addEventListener('click', function () { if (state.page) showPage(nextPage(state.page)); });
    $('nmGo').addEventListener('click', function () { showPage(pageInput.value); });
    pageInput.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); showPage(pageInput.value); }
    });
    /* تقليب بالأسهم: في القراءة العربية اليسار = التالية واليمين = السابقة */
    hostEl.addEventListener('keydown', function (ev) {
      if (!state.page) return;
      if (ev.key === 'ArrowLeft') { ev.preventDefault(); showPage(nextPage(state.page)); }
      else if (ev.key === 'ArrowRight') { ev.preventDefault(); showPage(prevPage(state.page)); }
    });
    $('nmFontUp').addEventListener('click', function () {
      state.fontPx = clampFont(state.fontPx + 2); applyFont();
    });
    $('nmFontDown').addEventListener('click', function () {
      state.fontPx = clampFont(state.fontPx - 2); applyFont();
    });
    $('nmWordsToggle').addEventListener('change', function (ev) {
      state.showWords = !!ev.target.checked;
      if (state.page && pageCache[state.page]) {
        hostEl.innerHTML = pageHTML(pageCache[state.page]); applyFont();
        if (state.showWords && !pageCache[state.page].words) showPage(state.page);
      }
    });

    fillAyahSelects(1, 4);
    applyFont(); syncNav();
    /* صفحة جاهزة فوراً: الإخلاص (٦٠٤) حتى يعمل التقليب دون خطوة إضافية */
    state.range = normalizeRange(112, 1, 4);
    showPage(TOTAL_PAGES, 'سورة الإخلاص كاملة في صفحة ٦٠٤ — أو اختر سورة وآيات ثم اضغط «عرض».');
  }

  var api = {
    render: render,
    _test: {
      SURAHS: SURAHS, TOTAL_PAGES: TOTAL_PAGES,
      normalizeAr: normalizeAr, searchSurahs: searchSurahs,
      normalizeRange: normalizeRange, clampPage: clampPage,
      nextPage: nextPage, prevPage: prevPage, clampFont: clampFont,
      groupByPage: groupByPage, parseWordByWord: parseWordByWord,
      inRange: inRange, arNum: arNum
    }
  };
  var root = typeof window !== 'undefined' ? window : globalThis;
  root.NourMadinah = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
