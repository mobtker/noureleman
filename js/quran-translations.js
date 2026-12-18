/* quran-translations.js — قسم «ترجمات القرآن الكريم» في منصة نور الإيمان والمعرفة.
   يعرض النص العربي بالرسم العثماني (quran-uthmani) بجوار ترجمة معاني معتمدة
   آيةً آيةً، مع اسم المترجم والمصدر وتنبيه أن الترجمة معاني لا قرآن.
   المصدر: AlQuran Cloud API (api.alquran.cloud) — كل طبعة أدناه تحقّق منها
   بطلب حقيقي إلى /v1/edition و/v1/surah/112/{id} (HTTP 200) في 2026-12-19.
   الاستخدام: window.NourTranslations.render(el) — والأنماط في css/extra-i18n.css. */
(function (root) {
  'use strict';
  if (root.NourTranslations) return;

  var API = 'https://api.alquran.cloud/v1';
  var ARABIC_EDITION = 'quran-uthmani';

  /* الطبعات المتحقق منها فقط. translator كما يسمّيه مصدر البيانات؛
     id.indonesian لا يسمّي المصدر مترجماً (Unknown) فيُعرض بلا اسم مخترع. */
  var EDITIONS = [
    { id: 'en.sahih',       lang: 'en', langAr: 'الإنجليزية',  langNative: 'English',          translator: 'Saheeh International',                    dir: 'ltr' },
    { id: 'en.yusufali',    lang: 'en', langAr: 'الإنجليزية',  langNative: 'English',          translator: 'Abdullah Yusuf Ali',                     dir: 'ltr' },
    { id: 'fr.hamidullah',  lang: 'fr', langAr: 'الفرنسية',    langNative: 'Français',         translator: 'Muhammad Hamidullah',                    dir: 'ltr' },
    { id: 'de.bubenheim',   lang: 'de', langAr: 'الألمانية',   langNative: 'Deutsch',          translator: 'A. S. F. Bubenheim and N. Elyas',        dir: 'ltr' },
    { id: 'de.aburida',     lang: 'de', langAr: 'الألمانية',   langNative: 'Deutsch',          translator: 'Abu Rida Muhammad ibn Ahmad ibn Rassoul', dir: 'ltr' },
    { id: 'tr.diyanet',     lang: 'tr', langAr: 'التركية',     langNative: 'Türkçe',           translator: 'Diyanet İşleri',                         dir: 'ltr' },
    { id: 'tr.yazir',       lang: 'tr', langAr: 'التركية',     langNative: 'Türkçe',           translator: 'Elmalılı Hamdi Yazır',                   dir: 'ltr' },
    { id: 'ur.jalandhry',   lang: 'ur', langAr: 'الأردية',     langNative: 'اردو',             translator: 'Fateh Muhammad Jalandhry',               dir: 'rtl' },
    { id: 'ur.maududi',     lang: 'ur', langAr: 'الأردية',     langNative: 'اردو',             translator: "Abul A'ala Maududi",                     dir: 'rtl' },
    { id: 'fa.fooladvand',  lang: 'fa', langAr: 'الفارسية',    langNative: 'فارسی',            translator: 'Mohammad Mahdi Fooladvand',              dir: 'rtl' },
    { id: 'fa.ayati',       lang: 'fa', langAr: 'الفارسية',    langNative: 'فارسی',            translator: 'AbdolMohammad Ayati',                    dir: 'rtl' },
    { id: 'es.cortes',      lang: 'es', langAr: 'الإسبانية',   langNative: 'Español',          translator: 'Julio Cortes',                           dir: 'ltr' },
    { id: 'id.indonesian',  lang: 'id', langAr: 'الإندونيسية', langNative: 'Bahasa Indonesia', translator: 'Bahasa Indonesia',                       dir: 'ltr' },
    { id: 'ru.kuliev',      lang: 'ru', langAr: 'الروسية',     langNative: 'Русский',          translator: 'Elmir Kuliev',                           dir: 'ltr' },
    { id: 'bn.bengali',     lang: 'bn', langAr: 'البنغالية',   langNative: 'বাংলা',            translator: 'Muhiuddin Khan',                         dir: 'ltr' },
    { id: 'zh.jian',        lang: 'zh', langAr: 'الصينية',     langNative: '中文',              translator: 'Ma Jian',                                dir: 'ltr' },
    { id: 'ha.gumi',        lang: 'ha', langAr: 'الهوسا',      langNative: 'Hausa',            translator: 'Abubakar Mahmoud Gumi',                  dir: 'ltr' },
    { id: 'sw.barwani',     lang: 'sw', langAr: 'السواحيلية',  langNative: 'Kiswahili',        translator: 'Ali Muhsin Al-Barwani',                  dir: 'ltr' }
  ];

  /* السور الـ114: [الرقم، الاسم بالعربية، عدد الآيات] — منسوخة من
     js/quran-audio.js (SURAHS) قراءةً فقط. */
  var SURAHS = [[1, "ٱلْفَاتِحَةِ", 7], [2, "البَقَرَةِ", 286], [3, "آلِ عِمۡرَانَ", 200], [4, "النِّسَاءِ", 176], [5, "المَائـِدَةِ", 120], [6, "الأَنۡعَامِ", 165], [7, "الأَعۡرَافِ", 206], [8, "الأَنفَالِ", 75], [9, "التَّوۡبَةِ", 129], [10, "يُونُسَ", 109], [11, "هُودٍ", 123], [12, "يُوسُفَ", 111], [13, "الرَّعۡدِ", 43], [14, "إِبۡرَاهِيمَ", 52], [15, "الحِجۡرِ", 99], [16, "النَّحۡلِ", 128], [17, "الإِسۡرَاءِ", 111], [18, "الكَهۡفِ", 110], [19, "مَرۡيَمَ", 98], [20, "طه", 135], [21, "الأَنبِيَاءِ", 112], [22, "الحَجِّ", 78], [23, "المُؤۡمِنُونَ", 118], [24, "النُّورِ", 64], [25, "الفُرۡقَانِ", 77], [26, "الشُّعَرَاءِ", 227], [27, "النَّمۡلِ", 93], [28, "القَصَصِ", 88], [29, "العَنكَبُوتِ", 69], [30, "الرُّومِ", 60], [31, "لُقۡمَانَ", 34], [32, "السَّجۡدَةِ", 30], [33, "الأَحۡزَابِ", 73], [34, "سَبَإٍ", 54], [35, "فَاطِرٍ", 45], [36, "يسٓ", 83], [37, "الصَّافَّاتِ", 182], [38, "صٓ", 88], [39, "الزُّمَرِ", 75], [40, "غَافِرٍ", 85], [41, "فُصِّلَتۡ", 54], [42, "الشُّورَىٰ", 53], [43, "الزُّخۡرُفِ", 89], [44, "الدُّخَانِ", 59], [45, "الجَاثِيَةِ", 37], [46, "الأَحۡقَافِ", 35], [47, "مُحَمَّدٍ", 38], [48, "الفَتۡحِ", 29], [49, "الحُجُرَاتِ", 18], [50, "قٓ", 45], [51, "الذَّارِيَاتِ", 60], [52, "الطُّورِ", 49], [53, "النَّجۡمِ", 62], [54, "القَمَرِ", 55], [55, "الرَّحۡمَٰن", 78], [56, "الوَاقِعَةِ", 96], [57, "الحَدِيدِ", 29], [58, "المُجَادلَةِ", 22], [59, "الحَشۡرِ", 24], [60, "المُمۡتَحنَةِ", 13], [61, "الصَّفِّ", 14], [62, "الجُمُعَةِ", 11], [63, "المُنَافِقُونَ", 11], [64, "التَّغَابُنِ", 18], [65, "الطَّلَاقِ", 12], [66, "التَّحۡرِيمِ", 12], [67, "المُلۡكِ", 30], [68, "القَلَمِ", 52], [69, "الحَاقَّةِ", 52], [70, "المَعَارِجِ", 44], [71, "نُوحٍ", 28], [72, "الجِنِّ", 28], [73, "المُزَّمِّلِ", 20], [74, "المُدَّثِّرِ", 56], [75, "القِيَامَةِ", 40], [76, "الإِنسَانِ", 31], [77, "المُرۡسَلَاتِ", 50], [78, "النَّبَإِ", 40], [79, "النَّازِعَاتِ", 46], [80, "عَبَسَ", 42], [81, "التَّكۡوِيرِ", 29], [82, "الانفِطَارِ", 19], [83, "المُطَفِّفِينَ", 36], [84, "الانشِقَاقِ", 25], [85, "البُرُوجِ", 22], [86, "الطَّارِقِ", 17], [87, "الأَعۡلَىٰ", 19], [88, "الغَاشِيَةِ", 26], [89, "الفَجۡرِ", 30], [90, "البَلَدِ", 20], [91, "الشَّمۡسِ", 15], [92, "اللَّيۡلِ", 21], [93, "الضُّحَىٰ", 11], [94, "الشَّرۡحِ", 8], [95, "التِّينِ", 8], [96, "العَلَقِ", 19], [97, "القَدۡرِ", 5], [98, "البَيِّنَةِ", 8], [99, "الزَّلۡزَلَةِ", 8], [100, "العَادِيَاتِ", 11], [101, "القَارِعَةِ", 11], [102, "التَّكَاثُرِ", 8], [103, "العَصۡرِ", 3], [104, "الهُمَزَةِ", 9], [105, "الفِيلِ", 5], [106, "قُرَيۡشٍ", 4], [107, "المَاعُونِ", 7], [108, "الكَوۡثَرِ", 3], [109, "الكَافِرُونَ", 6], [110, "النَّصۡرِ", 3], [111, "المَسَدِ", 5], [112, "الإِخۡلَاصِ", 4], [113, "الفَلَقِ", 5], [114, "النَّاسِ", 6]];

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function num(n) { return '<span class="nour-num" dir="ltr">' + esc(n) + '</span>'; }
  function editionById(id) {
    for (var i = 0; i < EDITIONS.length; i++) if (EDITIONS[i].id === id) return EDITIONS[i];
    return EDITIONS[0];
  }
  function surahByNo(n) {
    for (var i = 0; i < SURAHS.length; i++) if (SURAHS[i][0] === n) return SURAHS[i];
    return SURAHS[0];
  }
  /* تثبيت مدى الآيات داخل حدود السورة وتصحيح القلب */
  function clampRange(surahNo, from, to) {
    var max = surahByNo(surahNo)[2];
    from = Math.max(1, Math.min(max, parseInt(from, 10) || 1));
    to = Math.max(1, Math.min(max, parseInt(to, 10) || max));
    if (to < from) { var t = from; from = to; to = t; }
    return { from: from, to: to, max: max };
  }

  var cache = {}; /* "surah:edition" -> ayahs[] */
  function fetchSurah(surahNo, editionId) {
    var key = surahNo + ':' + editionId;
    if (cache[key]) return Promise.resolve(cache[key]);
    return fetch(API + '/surah/' + surahNo + '/' + encodeURIComponent(editionId))
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (j) {
        var ayahs = j && j.data && j.data.ayahs;
        if (!ayahs || !ayahs.length) throw new Error('empty');
        cache[key] = ayahs;
        return ayahs;
      });
  }

  function render(el) {
    if (!el) return;
    var editionOpts = EDITIONS.map(function (e) {
      return '<option value="' + esc(e.id) + '">' + esc(e.langAr) + ' — ' +
        esc(e.langNative) + ' · ' + esc(e.translator) + '</option>';
    }).join('');
    var surahOpts = SURAHS.map(function (s) {
      return '<option value="' + s[0] + '"' + (s[0] === 112 ? ' selected' : '') + '>' +
        s[0] + ' — سورة ' + esc(s[1]) + ' (' + s[2] + ' آية)</option>';
    }).join('');
    var ayahOpts = function (max, sel) {
      var out = '';
      for (var i = 1; i <= max; i++)
        out += '<option value="' + i + '"' + (i === sel ? ' selected' : '') + '>' + i + '</option>';
      return out;
    };

    el.innerHTML =
      '<section class="nour-tr" dir="rtl" aria-label="ترجمات القرآن الكريم">' +
      '<h2 class="nour-tr-title">ترجمات القرآن الكريم</h2>' +
      '<p class="nour-tr-intro">اختر اللغة والترجمة والسورة والآيات، فيُعرض النص العربي ' +
      'بالرسم العثماني بجوار ترجمة المعاني آيةً آيةً.</p>' +
      '<p class="nour-tr-note" role="note">تنبيه: الترجمة نقلٌ لمعاني القرآن الكريم ' +
      'وليست قرآناً؛ يُتعبَّد بتلاوة النص العربي وحده.</p>' +
      '<div class="nour-tr-controls">' +
      '<label class="nour-tr-field nour-tr-field-wide"><span>اللغة والترجمة</span>' +
      '<select class="nour-tr-edition">' + editionOpts + '</select></label>' +
      '<label class="nour-tr-field nour-tr-field-wide"><span>السورة</span>' +
      '<select class="nour-tr-surah">' + surahOpts + '</select></label>' +
      '<label class="nour-tr-field"><span>من الآية</span>' +
      '<select class="nour-tr-from" dir="ltr">' + ayahOpts(4, 1) + '</select></label>' +
      '<label class="nour-tr-field"><span>إلى الآية</span>' +
      '<select class="nour-tr-to" dir="ltr">' + ayahOpts(4, 4) + '</select></label>' +
      '<button type="button" class="btn primary nour-tr-show">عرض</button>' +
      '<button type="button" class="btn nour-tr-copy" hidden>نسخ المعروض</button>' +
      '</div>' +
      '<p class="nour-tr-meta" aria-live="polite"></p>' +
      '<div class="nour-tr-results" aria-live="polite"></div>' +
      '</section>';

    var selEd = el.querySelector('.nour-tr-edition');
    var selSurah = el.querySelector('.nour-tr-surah');
    var selFrom = el.querySelector('.nour-tr-from');
    var selTo = el.querySelector('.nour-tr-to');
    var btnShow = el.querySelector('.nour-tr-show');
    var btnCopy = el.querySelector('.nour-tr-copy');
    var meta = el.querySelector('.nour-tr-meta');
    var results = el.querySelector('.nour-tr-results');
    var lastText = '';

    function syncAyahs() {
      var max = surahByNo(parseInt(selSurah.value, 10))[2];
      var from = Math.min(parseInt(selFrom.value, 10) || 1, max);
      selFrom.innerHTML = ayahOpts(max, from);
      selTo.innerHTML = ayahOpts(max, max);
    }
    selSurah.addEventListener('change', syncAyahs);
    selFrom.addEventListener('change', function () {
      if (parseInt(selTo.value, 10) < parseInt(selFrom.value, 10)) selTo.value = selFrom.value;
    });

    btnCopy.addEventListener('click', function () {
      if (!lastText) return;
      var done = function () {
        btnCopy.textContent = 'تم النسخ';
        setTimeout(function () { btnCopy.textContent = 'نسخ المعروض'; }, 1800);
      };
      if (root.navigator && root.navigator.clipboard && root.navigator.clipboard.writeText)
        root.navigator.clipboard.writeText(lastText).then(done, function () {});
    });

    function show() {
      var ed = editionById(selEd.value);
      var surahNo = parseInt(selSurah.value, 10);
      var surah = surahByNo(surahNo);
      var range = clampRange(surahNo, selFrom.value, selTo.value);
      selFrom.value = range.from; selTo.value = range.to;
      btnShow.disabled = true;
      btnCopy.hidden = true;
      meta.textContent = '';
      results.innerHTML = '<p class="nour-tr-loading">جارٍ التحميل…</p>';
      Promise.all([fetchSurah(surahNo, ARABIC_EDITION), fetchSurah(surahNo, ed.id)])
        .then(function (both) {
          var ar = both[0], tr = both[1];
          var rows = [], text = [];
          for (var n = range.from; n <= range.to; n++) {
            var a = ar[n - 1], t = tr[n - 1];
            if (!a || !t) continue;
            rows.push(
              '<article class="nour-tr-ayah">' +
              '<p class="nour-tr-ref">سورة ' + esc(surah[1]) + ' — الآية ' + num(surahNo + ':' + n) + '</p>' +
              '<p class="nour-tr-arabic" dir="rtl" lang="ar">' + esc(a.text) + '</p>' +
              '<p class="nour-tr-text" dir="' + ed.dir + '" lang="' + esc(ed.lang) + '">' + esc(t.text) + '</p>' +
              '</article>');
            text.push(surahNo + ':' + n + ' ' + a.text + '\n' + t.text);
          }
          meta.innerHTML = 'سورة ' + esc(surah[1]) + '، الآيات ' + num(range.from) + '–' + num(range.to) +
            ' · الترجمة: <span dir="' + ed.dir + '" lang="' + esc(ed.lang) + '">' + esc(ed.translator) + '</span>' +
            ' (' + esc(ed.langAr) + ') · المصدر: AlQuran Cloud — الطبعة ' +
            '<span class="nour-num" dir="ltr">' + esc(ed.id) + '</span>' +
            '، والنص العربي بالرسم العثماني <span class="nour-num" dir="ltr">' + ARABIC_EDITION + '</span>.';
          results.innerHTML = rows.join('') ||
            '<p class="nour-tr-error">لا آيات في هذا المدى.</p>';
          lastText = text.join('\n\n') + '\n\n— ترجمة: ' + ed.translator +
            ' (' + ed.id + ')، المصدر: AlQuran Cloud. الترجمة معاني لا قرآن.';
          btnCopy.hidden = !rows.length;
        })
        .catch(function (err) {
          results.innerHTML = '<p class="nour-tr-error">تعذّر جلب الآيات (' +
            esc(err && err.message ? err.message : 'خطأ') +
            '). تحقق من الاتصال ثم أعد المحاولة.</p>' +
            '<button type="button" class="btn nour-tr-retry">إعادة المحاولة</button>';
          var retry = results.querySelector('.nour-tr-retry');
          if (retry) retry.addEventListener('click', show);
        })
        .then(function () { btnShow.disabled = false; });
    }
    btnShow.addEventListener('click', show);
    show(); /* عرض افتراضي: الإخلاص بأول ترجمة حتى لا يبدأ القسم فارغاً */
  }

  function _test() {
    var errors = [];
    if (SURAHS.length !== 114) errors.push('surahs ' + SURAHS.length + ' != 114');
    var total = 0;
    SURAHS.forEach(function (s, i) {
      if (s[0] !== i + 1) errors.push('surah order at ' + i);
      if (!s[1] || !(s[2] > 0)) errors.push('surah data ' + s[0]);
      total += s[2];
    });
    if (total !== 6236) errors.push('ayah total ' + total + ' != 6236');
    var ids = {};
    EDITIONS.forEach(function (e) {
      if (ids[e.id]) errors.push('duplicate edition ' + e.id);
      ids[e.id] = 1;
      if (!e.translator || !e.langAr || !e.langNative) errors.push('edition fields ' + e.id);
      var want = (e.lang === 'ur' || e.lang === 'fa') ? 'rtl' : 'ltr';
      if (e.dir !== want) errors.push('edition dir ' + e.id + ' ' + e.dir + ' != ' + want);
      if (e.id.indexOf(e.lang + '.') !== 0) errors.push('edition lang prefix ' + e.id);
    });
    var r = clampRange(112, 3, 99);
    if (r.from !== 3 || r.to !== 4) errors.push('clampRange max');
    r = clampRange(2, 10, 5);
    if (r.from !== 5 || r.to !== 10) errors.push('clampRange swap');
    return {
      ok: errors.length === 0, errors: errors,
      editions: EDITIONS.map(function (e) { return e.id; }),
      editionCount: EDITIONS.length,
      languages: EDITIONS.map(function (e) { return e.lang; })
        .filter(function (v, i, a) { return a.indexOf(v) === i; }),
      surahs: SURAHS.length, ayahsTotal: total
    };
  }

  root.NourTranslations = {
    render: render, EDITIONS: EDITIONS, SURAHS: SURAHS, _test: _test
  };
})(typeof window !== 'undefined' ? window : globalThis);
