/* tasmee.js — «تسميع القرآن — مصحف مكة» لمنصة «نور الإيمان والمعرفة»
   اختيار سورة وآيات من/إلى وقارئ ثم «بدء التسميع»: يُخفى النص،
   ويُكشف كلمةً كلمة وآيةً آية، ويُشغَّل صوت الآية للتصحيح،
   مع علامات «أتقنتها/أخطأت فيها» وحفظ التقدم على الجهاز (localStorage).

   المصادر (تُحقق منها بطلبات حقيقية قبل البناء):
   - النص العثماني: api.alquran.cloud (Islamic Network) طبعة quran-uthmani
     — /v1/surah/{n}/quran-uthmani، يُعرض كما ورد دون أي تغيير.
   - صوت الآية: EveryAyah (everyayah.com/data/{folder}/{SSSAAA}.mp3)
     لقائمة قراء شائعة تُحقق من كلٍّ منها بطلب HEAD لآية الإخلاص الأولى
     (112001) وردّ HTTP 200 audio/mpeg لكل قارئ في القائمة أدناه.

   مساحة عمل سادة واضحة بلا زخارف (قاعدة صلاح للمصحف)، خط كبير.
   الأنماط في css/extra-mushaf.css.
   الاستخدام: window.NourTasmee.render(el) — والمنطق النقي في _test. */
(function () {
  'use strict';

  /* السور الـ١١٤: [الرقم، الاسم، عدد الآيات] — منقولة من quran-audio.js */
  var SURAHS = [[1, "ٱلْفَاتِحَةِ", 7], [2, "البَقَرَةِ", 286], [3, "آلِ عِمۡرَانَ", 200], [4, "النِّسَاءِ", 176], [5, "المَائـِدَةِ", 120], [6, "الأَنۡعَامِ", 165], [7, "الأَعۡرَافِ", 206], [8, "الأَنفَالِ", 75], [9, "التَّوۡبَةِ", 129], [10, "يُونُسَ", 109], [11, "هُودٍ", 123], [12, "يُوسُفَ", 111], [13, "الرَّعۡدِ", 43], [14, "إِبۡرَاهِيمَ", 52], [15, "الحِجۡرِ", 99], [16, "النَّحۡلِ", 128], [17, "الإِسۡرَاءِ", 111], [18, "الكَهۡفِ", 110], [19, "مَرۡيَمَ", 98], [20, "طه", 135], [21, "الأَنبِيَاءِ", 112], [22, "الحَجِّ", 78], [23, "المُؤۡمِنُونَ", 118], [24, "النُّورِ", 64], [25, "الفُرۡقَانِ", 77], [26, "الشُّعَرَاءِ", 227], [27, "النَّمۡلِ", 93], [28, "القَصَصِ", 88], [29, "العَنكَبُوتِ", 69], [30, "الرُّومِ", 60], [31, "لُقۡمَانَ", 34], [32, "السَّجۡدَةِ", 30], [33, "الأَحۡزَابِ", 73], [34, "سَبَإٍ", 54], [35, "فَاطِرٍ", 45], [36, "يسٓ", 83], [37, "الصَّافَّاتِ", 182], [38, "صٓ", 88], [39, "الزُّمَرِ", 75], [40, "غَافِرٍ", 85], [41, "فُصِّلَتۡ", 54], [42, "الشُّورَىٰ", 53], [43, "الزُّخۡرُفِ", 89], [44, "الدُّخَانِ", 59], [45, "الجَاثِيَةِ", 37], [46, "الأَحۡقَافِ", 35], [47, "مُحَمَّدٍ", 38], [48, "الفَتۡحِ", 29], [49, "الحُجُرَاتِ", 18], [50, "قٓ", 45], [51, "الذَّارِيَاتِ", 60], [52, "الطُّورِ", 49], [53, "النَّجۡمِ", 62], [54, "القَمَرِ", 55], [55, "الرَّحۡمَٰن", 78], [56, "الوَاقِعَةِ", 96], [57, "الحَدِيدِ", 29], [58, "المُجَادلَةِ", 22], [59, "الحَشۡرِ", 24], [60, "المُمۡتَحنَةِ", 13], [61, "الصَّفِّ", 14], [62, "الجُمُعَةِ", 11], [63, "المُنَافِقُونَ", 11], [64, "التَّغَابُنِ", 18], [65, "الطَّلَاقِ", 12], [66, "التَّحۡرِيمِ", 12], [67, "المُلۡكِ", 30], [68, "القَلَمِ", 52], [69, "الحَاقَّةِ", 52], [70, "المَعَارِجِ", 44], [71, "نُوحٍ", 28], [72, "الجِنِّ", 28], [73, "المُزَّمِّلِ", 20], [74, "المُدَّثِّرِ", 56], [75, "القِيَامَةِ", 40], [76, "الإِنسَانِ", 31], [77, "المُرۡسَلَاتِ", 50], [78, "النَّبَإِ", 40], [79, "النَّازِعَاتِ", 46], [80, "عَبَسَ", 42], [81, "التَّكۡوِيرِ", 29], [82, "الانفِطَارِ", 19], [83, "المُطَفِّفِينَ", 36], [84, "الانشِقَاقِ", 25], [85, "البُرُوجِ", 22], [86, "الطَّارِقِ", 17], [87, "الأَعۡلَىٰ", 19], [88, "الغَاشِيَةِ", 26], [89, "الفَجۡرِ", 30], [90, "البَلَدِ", 20], [91, "الشَّمۡسِ", 15], [92, "اللَّيۡلِ", 21], [93, "الضُّحَىٰ", 11], [94, "الشَّرۡحِ", 8], [95, "التِّينِ", 8], [96, "العَلَقِ", 19], [97, "القَدۡرِ", 5], [98, "البَيِّنَةِ", 8], [99, "الزَّلۡزَلَةِ", 8], [100, "العَادِيَاتِ", 11], [101, "القَارِعَةِ", 11], [102, "التَّكَاثُرِ", 8], [103, "العَصۡرِ", 3], [104, "الهُمَزَةِ", 9], [105, "الفِيلِ", 5], [106, "قُرَيۡشٍ", 4], [107, "المَاعُونِ", 7], [108, "الكَوۡثَرِ", 3], [109, "الكَافِرُونَ", 6], [110, "النَّصۡرِ", 3], [111, "المَسَدِ", 5], [112, "الإِخۡلَاصِ", 4], [113, "الفَلَقِ", 5], [114, "النَّاسِ", 6]];

  /* قراء EveryAyah المتحقق منهم (HEAD على 112001 = 200 audio/mpeg) */
  var RECITERS = [
    ['مشاري راشد العفاسي', 'Alafasy_128kbps'],
    ['محمود خليل الحصري — مرتل', 'Husary_128kbps'],
    ['محمود خليل الحصري — معلم', 'Husary_Muallim_128kbps'],
    ['محمد صديق المنشاوي — مرتل', 'Minshawy_Murattal_128kbps'],
    ['عبد الباسط عبد الصمد — مرتل', 'Abdul_Basit_Murattal_192kbps'],
    ['ماهر المعيقلي', 'Maher_AlMuaiqly_64kbps'],
    ['ياسر الدوسري', 'Yasser_Ad-Dussary_128kbps'],
    ['عبد الرحمن السديس', 'Abdurrahmaan_As-Sudais_192kbps'],
    ['سعود الشريم', 'Saood_ash-Shuraym_128kbps'],
    ['محمد جبريل', 'Muhammad_Jibreel_128kbps'],
    ['أبو بكر الشاطري', 'Abu_Bakr_Ash-Shaatree_128kbps'],
    ['أحمد بن علي العجمي', 'Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net'],
    ['علي الحذيفي', 'Hudhaify_128kbps'],
    ['سعد الغامدي', 'Ghamadi_40kbps']
  ];

  var API = 'https://api.alquran.cloud/v1';
  var PROGRESS_KEY = 'nour-tasmee-progress-v1';
  var FONT_KEY = 'nour-tasmee-font-px';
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
  function clampFont(px) {
    var n = parseInt(px, 10);
    if (isNaN(n)) return FONT_DEFAULT;
    return Math.min(FONT_MAX, Math.max(FONT_MIN, n));
  }
  function pad3(n) { return ('00' + n).slice(-3); }
  function audioUrl(folder, surah, ayah) {
    return 'https://everyayah.com/data/' + folder + '/' + pad3(surah) + pad3(ayah) + '.mp3';
  }
  function splitWords(text) {
    return String(text || '').split(/\s+/).filter(Boolean);
  }
  function refKey(surah, n) { return surah + ':' + n; }

  /* جلسة تسميع: آيات بكلماتها وعدد الكلمات المكشوفة من كل آية وعلامتها */
  function createSession(ayahs) {
    return {
      ayahs: (ayahs || []).map(function (a) {
        return {
          surah: a.surah, n: a.n, text: a.text,
          words: splitWords(a.text), revealed: 0, mark: a.mark || null
        };
      })
    };
  }
  /* أول آية لم تُكشف كاملة (الجارية)، أو -1 إن كُشف الكل */
  function currentIndex(session) {
    for (var i = 0; i < session.ayahs.length; i++) {
      if (session.ayahs[i].revealed < session.ayahs[i].words.length) return i;
    }
    return -1;
  }
  /* كشف كلمة واحدة من الآية الجارية؛ يعيد {index, revealed, ayahDone, allDone} أو null */
  function revealWord(session) {
    var i = currentIndex(session);
    if (i === -1) return null;
    var a = session.ayahs[i];
    a.revealed = Math.min(a.words.length, a.revealed + 1);
    return {
      index: i, revealed: a.revealed,
      ayahDone: a.revealed >= a.words.length,
      allDone: currentIndex(session) === -1
    };
  }
  /* كشف الآية الجارية كاملة (أو آية بعينها بفهرسها) */
  function revealAyah(session, index) {
    var i = typeof index === 'number' ? index : currentIndex(session);
    if (i < 0 || i >= session.ayahs.length) return null;
    var a = session.ayahs[i];
    a.revealed = a.words.length;
    return { index: i, allDone: currentIndex(session) === -1 };
  }
  function hideAyah(session, index) {
    if (index < 0 || index >= session.ayahs.length) return null;
    session.ayahs[index].revealed = 0;
    return { index: index };
  }
  function revealAll(session) {
    session.ayahs.forEach(function (a) { a.revealed = a.words.length; });
    return session;
  }
  function hideAll(session) {
    session.ayahs.forEach(function (a) { a.revealed = 0; });
    return session;
  }
  /* علامة إتقان/خطأ: 'mastered' | 'mistake' | null (إلغاء) */
  function markAyah(session, index, mark) {
    if (index < 0 || index >= session.ayahs.length) return null;
    if (mark !== 'mastered' && mark !== 'mistake' && mark !== null) return null;
    session.ayahs[index].mark = mark;
    return { index: index, mark: mark };
  }
  function sessionStats(session) {
    var s = { total: session.ayahs.length, revealedAyahs: 0, mastered: 0, mistakes: 0, unmarked: 0 };
    session.ayahs.forEach(function (a) {
      if (a.revealed >= a.words.length) s.revealedAyahs++;
      if (a.mark === 'mastered') s.mastered++;
      else if (a.mark === 'mistake') s.mistakes++;
      else s.unmarked++;
    });
    return s;
  }
  /* دمج علامات الجلسة في سجل التقدم المحفوظ {ref: mark} */
  function mergeMarks(saved, session) {
    var out = {};
    Object.keys(saved || {}).forEach(function (k) { out[k] = saved[k]; });
    session.ayahs.forEach(function (a) {
      var k = refKey(a.surah, a.n);
      if (a.mark) out[k] = a.mark; else delete out[k];
    });
    return out;
  }
  function progressStats(marks) {
    var s = { mastered: 0, mistakes: 0 };
    Object.keys(marks || {}).forEach(function (k) {
      if (marks[k] === 'mastered') s.mastered++;
      else if (marks[k] === 'mistake') s.mistakes++;
    });
    return s;
  }

  /* ---------- جلب النص ---------- */
  function fetchJson(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (j) {
      if (!j || j.code !== 200 || !j.data) throw new Error('bad payload');
      return j.data;
    });
  }
  var surahCache = {}; /* surah -> [{surah,n,text}] */
  function loadSurah(surah) {
    if (surahCache[surah]) return Promise.resolve(surahCache[surah]);
    return fetchJson(API + '/surah/' + surah + '/quran-uthmani').then(function (d) {
      surahCache[surah] = d.ayahs.map(function (a) {
        return { surah: surah, n: a.numberInSurah, text: a.text };
      });
      return surahCache[surah];
    });
  }

  /* ---------- التخزين المحلي ---------- */
  function lsGet(key, fallback) {
    try {
      var v = JSON.parse(localStorage.getItem(key) || 'null');
      return v == null ? fallback : v;
    } catch (e) { return fallback; }
  }
  function lsSet(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
  }
  function lsRemove(key) {
    try { localStorage.removeItem(key); } catch (e) { /* ignore */ }
  }
  /* شكل التقدم المحفوظ: {marks:{ref:mark}, last:{surah,from,to,reciter}} */
  function readProgress() {
    var p = lsGet(PROGRESS_KEY, null);
    if (!p || typeof p !== 'object') return { marks: {}, last: null };
    return { marks: (p.marks && typeof p.marks === 'object') ? p.marks : {}, last: p.last || null };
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
    var progress = readProgress();
    var last = progress.last || {};
    var state = {
      session: null,
      range: null,
      fontPx: clampFont(lsGet(FONT_KEY, FONT_DEFAULT)),
      playingIndex: -1,   /* فهرس الآية الجاري صوتها أو -1 */
      playSeq: false,     /* تشغيل النطاق تباعاً */
      resetArmed: false
    };

    var crossNav = (typeof window !== 'undefined' && window.NourMasahif)
      ? window.NourMasahif.crossNavHTML('tasmee') : '';
    el.innerHTML = crossNav +
      '<section class="nt-wrap" dir="rtl" aria-label="تسميع القرآن — مصحف مكة">' +
        '<div class="nt-head">' +
          '<h2 class="nt-title">تسميع القرآن — مصحف مكة</h2>' +
          '<p class="nt-intro">سمّع واكشف وصحّح: ١) اختر السورة والآيات من/إلى والقارئ، ' +
          '٢) اضغط «بدء التسميع» فيُخفى النص، ٣) سمّع من حفظك واكشف كلمةً كلمة أو آيةً آية، ' +
          'وشغّل صوت الآية للتصحيح، وعلّم ما أتقنته وما أخطأت فيه — ويُحفظ تقدمك على جهازك.</p>' +
        '</div>' +
        '<div class="nt-controls">' +
          '<div class="nt-field nt-field-search">' +
            '<label for="ntSearch">بحث سورة بالاسم</label>' +
            '<input id="ntSearch" type="search" placeholder="مثال: الملك أو يس" autocomplete="off">' +
          '</div>' +
          '<div class="nt-field">' +
            '<label for="ntSurah">السورة</label>' +
            '<select id="ntSurah">' + surahOptions(SURAHS, 112) + '</select>' +
          '</div>' +
          '<div class="nt-field">' +
            '<label for="ntFrom">من الآية</label>' +
            '<select id="ntFrom"></select>' +
          '</div>' +
          '<div class="nt-field">' +
            '<label for="ntTo">إلى الآية</label>' +
            '<select id="ntTo"></select>' +
          '</div>' +
          '<div class="nt-field nt-field-reciter">' +
            '<label for="ntReciter">القارئ (لصوت التصحيح)</label>' +
            '<select id="ntReciter">' + RECITERS.map(function (r) {
              return '<option value="' + esc(r[1]) + '">' + esc(r[0]) + '</option>';
            }).join('') + '</select>' +
          '</div>' +
          '<button type="button" id="ntStart" class="nt-btn nt-btn-primary">بدء التسميع</button>' +
        '</div>' +
        '<div class="nt-toolbar" aria-label="أدوات الكشف والصوت والخط">' +
          '<button type="button" id="ntRevealWord" class="nt-btn">كشف كلمة</button>' +
          '<button type="button" id="ntRevealAyah" class="nt-btn">كشف آية</button>' +
          '<button type="button" id="ntRevealAll" class="nt-btn">إظهار الكل للمراجعة</button>' +
          '<button type="button" id="ntHideAll" class="nt-btn">إخفاء الكل</button>' +
          '<button type="button" id="ntPlayAll" class="nt-btn">تشغيل الآيات تباعاً</button>' +
          '<button type="button" id="ntStop" class="nt-btn" hidden>إيقاف الصوت</button>' +
          '<div class="nt-fontbox" aria-label="حجم خط النص">' +
            '<button type="button" id="ntFontDown" class="nt-btn" aria-label="تصغير خط النص">تصغير الخط −</button>' +
            '<span id="ntFontLabel" class="nt-font-label"></span>' +
            '<button type="button" id="ntFontUp" class="nt-btn" aria-label="تكبير خط النص">تكبير الخط +</button>' +
          '</div>' +
        '</div>' +
        '<p id="ntStatus" class="nt-status" role="status" aria-live="polite"></p>' +
        '<div id="ntSummary" class="nt-summary"></div>' +
        '<div id="ntStage" class="nt-stage"></div>' +
        '<audio id="ntAudio" preload="none"></audio>' +
        '<div class="nt-progress-box">' +
          '<p id="ntProgressText" class="nt-progress-text"></p>' +
          '<button type="button" id="ntReset" class="nt-btn nt-btn-danger">تصفير علامات التقدم</button>' +
        '</div>' +
        '<p class="nt-source">النص بالرسم العثماني كما ورد من ' +
          '<a href="https://api.alquran.cloud" target="_blank" rel="noopener" dir="ltr">api.alquran.cloud</a> ' +
          '(Islamic Network، طبعة quran-uthmani) دون تغيير. صوت الآية من ' +
          '<a href="https://everyayah.com" target="_blank" rel="noopener" dir="ltr">EveryAyah</a> ' +
          'بصوت القارئ المختار. علامات الإتقان والخطأ تُحفظ على جهازك فقط ولا تُرسل لأي خادم.</p>' +
      '</section>';

    function $(id) { return el.querySelector('#' + id); }
    var searchEl = $('ntSearch'), surahEl = $('ntSurah'), fromEl = $('ntFrom'), toEl = $('ntTo');
    var reciterEl = $('ntReciter'), statusEl = $('ntStatus'), stageEl = $('ntStage');
    var summaryEl = $('ntSummary'), audioEl = $('ntAudio'), stopBtn = $('ntStop');

    function say(msg) { statusEl.textContent = msg; }
    function reciterName() {
      var r = RECITERS.filter(function (x) { return x[1] === reciterEl.value; })[0];
      return r ? r[0] : '';
    }
    function applyFont() {
      stageEl.style.setProperty('--nt-font', state.fontPx + 'px');
      $('ntFontLabel').innerHTML = 'حجم الخط <bdi class="nt-num">' + arNum(state.fontPx) + '</bdi>';
      lsSet(FONT_KEY, state.fontPx);
    }
    function fillAyahSelects(keepFrom, keepTo) {
      var meta = SURAHS[(parseInt(surahEl.value, 10) || 112) - 1];
      var r = normalizeRange(meta[0], keepFrom == null ? 1 : keepFrom, keepTo == null ? meta[2] : keepTo);
      fromEl.innerHTML = ayahOptions(meta[2], r.from);
      toEl.innerHTML = ayahOptions(meta[2], r.to);
    }
    function saveProgress() {
      if (state.session) progress.marks = mergeMarks(progress.marks, state.session);
      if (state.range) {
        progress.last = {
          surah: state.range.surah, from: state.range.from, to: state.range.to,
          reciter: reciterEl.value
        };
      }
      lsSet(PROGRESS_KEY, progress);
      renderProgressText();
    }
    function renderProgressText() {
      var s = progressStats(progress.marks);
      $('ntProgressText').innerHTML = 'تقدمك المحفوظ على هذا الجهاز: أتقنت <bdi class="nt-num">' +
        arNum(s.mastered) + '</bdi> آية، وعليك مراجعة <bdi class="nt-num">' + arNum(s.mistakes) +
        '</bdi> آية علّمتها بالخطأ.';
    }

    function ayahCardHTML(a, i, current) {
      var words = a.words.map(function (w, wi) {
        var shown = wi < a.revealed;
        return '<span class="nt-word' + (shown ? ' nt-word-shown' : '') + '"' +
          (shown ? '' : ' aria-hidden="true"') + '>' + esc(w) + '</span>';
      }).join(' ');
      var markBadge = a.mark === 'mastered'
        ? '<span class="nt-mark nt-mark-ok">أتقنتها ✓</span>'
        : a.mark === 'mistake' ? '<span class="nt-mark nt-mark-bad">أخطأت فيها — راجعها</span>' : '';
      var done = a.revealed >= a.words.length;
      return '<article class="nt-ayah' + (i === current ? ' nt-ayah-current' : '') +
          (i === state.playingIndex ? ' nt-ayah-playing' : '') + '" data-index="' + i + '">' +
        '<header class="nt-ayah-head">' +
          '<span class="nt-ayah-ref">' + esc(plainName((SURAHS[a.surah - 1] || [])[1] || '')) +
            ' — الآية <bdi class="nt-num">' + arNum(a.n) + '</bdi></span>' +
          markBadge +
          '<span class="nt-ayah-count">كُشف <bdi class="nt-num">' + arNum(a.revealed) + '</bdi> من ' +
            '<bdi class="nt-num">' + arNum(a.words.length) + '</bdi> كلمة</span>' +
        '</header>' +
        '<p class="nt-ayah-text" aria-label="' + (done ? 'نص الآية ظاهر' : 'نص الآية مخفي للتسميع') + '">' +
          words + ' <span class="nt-ayah-end">﴿<bdi class="nt-num">' + arNum(a.n) + '</bdi>﴾</span></p>' +
        '<div class="nt-ayah-btns">' +
          '<button type="button" class="nt-btn nt-btn-small" data-act="word" data-i="' + i + '">كشف كلمة</button>' +
          '<button type="button" class="nt-btn nt-btn-small" data-act="ayah" data-i="' + i + '">كشف الآية</button>' +
          '<button type="button" class="nt-btn nt-btn-small" data-act="hide" data-i="' + i + '">إخفاء الآية</button>' +
          '<button type="button" class="nt-btn nt-btn-small" data-act="play" data-i="' + i + '">تشغيل صوت الآية للتصحيح</button>' +
          '<button type="button" class="nt-btn nt-btn-small nt-btn-ok" data-act="mastered" data-i="' + i + '"' +
            ' aria-pressed="' + (a.mark === 'mastered') + '">أتقنتها</button>' +
          '<button type="button" class="nt-btn nt-btn-small nt-btn-bad" data-act="mistake" data-i="' + i + '"' +
            ' aria-pressed="' + (a.mark === 'mistake') + '">أخطأت فيها</button>' +
        '</div>' +
      '</article>';
    }

    function renderStage() {
      if (!state.session) { stageEl.innerHTML = ''; summaryEl.innerHTML = ''; return; }
      var current = currentIndex(state.session);
      stageEl.innerHTML = state.session.ayahs.map(function (a, i) {
        return ayahCardHTML(a, i, current);
      }).join('');
      applyFont();
      var s = sessionStats(state.session);
      var meta = SURAHS[state.range.surah - 1];
      summaryEl.innerHTML = 'سورة ' + esc(plainName(meta[1])) + ' من الآية <bdi class="nt-num">' +
        arNum(state.range.from) + '</bdi> إلى الآية <bdi class="nt-num">' + arNum(state.range.to) +
        '</bdi>: كُشفت <bdi class="nt-num">' + arNum(s.revealedAyahs) + '</bdi> من <bdi class="nt-num">' +
        arNum(s.total) + '</bdi> آية · أتقنت <bdi class="nt-num">' + arNum(s.mastered) +
        '</bdi> · أخطأت في <bdi class="nt-num">' + arNum(s.mistakes) + '</bdi> · بلا علامة <bdi class="nt-num">' +
        arNum(s.unmarked) + '</bdi>.';
    }

    function stopAudio(msg) {
      state.playSeq = false;
      state.playingIndex = -1;
      try { audioEl.pause(); } catch (e) { /* ignore */ }
      stopBtn.hidden = true;
      renderStage();
      if (msg) say(msg);
    }
    function playAyah(i, seq) {
      if (!state.session || !state.session.ayahs[i]) return;
      var a = state.session.ayahs[i];
      state.playingIndex = i;
      state.playSeq = !!seq;
      stopBtn.hidden = false;
      var folder = RECITERS.some(function (r) { return r[1] === reciterEl.value; })
        ? reciterEl.value : RECITERS[0][1];
      audioEl.src = audioUrl(folder, a.surah, a.n);
      renderStage();
      say('يُشغَّل صوت الآية ' + arNum(a.n) + ' من سورة ' +
        plainName((SURAHS[a.surah - 1] || [])[1] || '') + ' بصوت ' + reciterName() + ' للتصحيح…');
      var pr = audioEl.play();
      if (pr && pr.catch) pr.catch(function () { /* يعالجها حدث error */ });
    }
    audioEl.addEventListener('ended', function () {
      var i = state.playingIndex;
      if (state.playSeq && state.session && i + 1 < state.session.ayahs.length) {
        playAyah(i + 1, true);
      } else {
        stopAudio(state.playSeq ? 'انتهى تشغيل الآيات تباعاً — قارن تسميعك وعلّم ما أتقنته وما أخطأت فيه.'
          : 'انتهى صوت الآية — قارن تسميعك وصحّح مواضع الخطأ بالتكرار.');
      }
    });
    audioEl.addEventListener('error', function () {
      if (state.playingIndex === -1) return;
      stopAudio('تعذر تشغيل صوت الآية بصوت ' + reciterName() +
        ' من مصدره (EveryAyah) — تأكد من اتصالك أو جرّب قارئاً آخر.');
    });

    function start() {
      var r = normalizeRange(surahEl.value, fromEl.value, toEl.value);
      if (!r) { say('اختر سورة صحيحة أولاً.'); return; }
      fromEl.value = String(r.from); toEl.value = String(r.to);
      state.range = r;
      stopAudio();
      say('جارٍ جلب آيات السورة من مصدرها…');
      loadSurah(r.surah).then(function (ayahs) {
        var slice = ayahs.filter(function (a) { return a.n >= r.from && a.n <= r.to; })
          .map(function (a) {
            return { surah: a.surah, n: a.n, text: a.text, mark: progress.marks[refKey(a.surah, a.n)] || null };
          });
        state.session = createSession(slice);
        saveProgress();
        renderStage();
        say('النص مخفي — سمّع الآيات من حفظك بصوتك، ثم اكشف كلمةً كلمة أو آيةً آية للتحقق، ' +
          'أو شغّل صوت الآية للتصحيح.');
      }).catch(function () {
        say('تعذر جلب الآيات من مصدرها (api.alquran.cloud) — غالباً لانقطاع الاتصال أو حجب الشبكة. تأكد من اتصالك ثم اضغط «بدء التسميع» مجدداً.');
      });
    }
    function needSession() {
      if (state.session) return true;
      say('اضغط «بدء التسميع» أولاً لتجهيز الآيات مخفية.');
      return false;
    }

    searchEl.addEventListener('input', function () {
      var list = searchSurahs(searchEl.value);
      var current = parseInt(surahEl.value, 10);
      var keep = list.some(function (s) { return s[0] === current; }) ? current : (list[0] && list[0][0]);
      surahEl.innerHTML = list.length ? surahOptions(list, keep)
        : '<option value="">لا سورة بهذا الاسم</option>';
      if (keep) { surahEl.value = String(keep); fillAyahSelects(); }
    });
    searchEl.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); if (surahEl.value) start(); }
    });
    surahEl.addEventListener('change', function () { fillAyahSelects(); });
    fromEl.addEventListener('change', function () {
      if (parseInt(toEl.value, 10) < parseInt(fromEl.value, 10)) toEl.value = fromEl.value;
    });
    toEl.addEventListener('change', function () {
      if (parseInt(fromEl.value, 10) > parseInt(toEl.value, 10)) fromEl.value = toEl.value;
    });
    reciterEl.addEventListener('change', function () { saveProgress(); });
    $('ntStart').addEventListener('click', start);

    $('ntRevealWord').addEventListener('click', function () {
      if (!needSession()) return;
      var res = revealWord(state.session);
      renderStage();
      if (!res) say('كُشف النص كاملاً — أخفِ الكل وسمّع من جديد، أو علّم الآيات بما أتقنته وما أخطأت فيه.');
      else if (res.allDone) say('اكتمل كشف النص كاملاً — راجع وعلّم كل آية: أتقنتها أم أخطأت فيها.');
      else if (res.ayahDone) say('اكتملت الآية الجارية — تابع تسميع الآية التالية ثم اكشف كلمة.');
    });
    $('ntRevealAyah').addEventListener('click', function () {
      if (!needSession()) return;
      var res = revealAyah(state.session);
      renderStage();
      if (!res) say('كُشف النص كاملاً بالفعل — أخفِ الكل لتعيد التسميع من حفظك.');
      else if (res.allDone) say('اكتمل كشف النص كاملاً — راجع وعلّم كل آية: أتقنتها أم أخطأت فيها.');
      else say('كُشفت الآية الجارية — قارنها بتسميعك ثم تابع الآية التالية.');
    });
    $('ntRevealAll').addEventListener('click', function () {
      if (!needSession()) return;
      revealAll(state.session); renderStage();
      say('النص ظاهر كاملاً للمراجعة — قارن تسميعك وعلّم ما أتقنته وما أخطأت فيه، ثم أخفِ الكل وكرّر.');
    });
    $('ntHideAll').addEventListener('click', function () {
      if (!needSession()) return;
      hideAll(state.session); renderStage();
      say('النص مخفي كاملاً — سمّع من حفظك ثم اكشف كلمةً كلمة للتحقق.');
    });
    $('ntPlayAll').addEventListener('click', function () {
      if (!needSession()) return;
      playAyah(0, true);
    });
    stopBtn.addEventListener('click', function () { stopAudio('أُوقف الصوت.'); });
    $('ntFontUp').addEventListener('click', function () {
      state.fontPx = clampFont(state.fontPx + 2); applyFont();
    });
    $('ntFontDown').addEventListener('click', function () {
      state.fontPx = clampFont(state.fontPx - 2); applyFont();
    });

    /* أزرار كل آية (تفويض حدث واحد) */
    stageEl.addEventListener('click', function (ev) {
      var btn = ev.target.closest ? ev.target.closest('[data-act]') : null;
      if (!btn || !state.session) return;
      var i = parseInt(btn.getAttribute('data-i'), 10);
      var act = btn.getAttribute('data-act');
      var a = state.session.ayahs[i];
      if (!a) return;
      if (act === 'word') {
        if (a.revealed >= a.words.length) { say('الآية ' + arNum(a.n) + ' مكشوفة كاملة بالفعل.'); return; }
        a.revealed = Math.min(a.words.length, a.revealed + 1);
        renderStage();
      } else if (act === 'ayah') {
        revealAyah(state.session, i); renderStage();
        say('كُشفت الآية ' + arNum(a.n) + ' كاملة — قارنها بتسميعك.');
      } else if (act === 'hide') {
        hideAyah(state.session, i); renderStage();
        say('أُخفيت الآية ' + arNum(a.n) + ' — سمّعها من حفظك ثم اكشفها للتحقق.');
      } else if (act === 'play') {
        playAyah(i, false);
      } else if (act === 'mastered' || act === 'mistake') {
        var next = a.mark === act ? null : act; /* ضغطة ثانية تلغي العلامة */
        markAyah(state.session, i, next);
        saveProgress(); renderStage();
        say(next === 'mastered' ? 'عُلّمت الآية ' + arNum(a.n) + ' بأنك أتقنتها، وحُفظ تقدمك على جهازك.'
          : next === 'mistake' ? 'عُلّمت الآية ' + arNum(a.n) + ' بأنك أخطأت فيها — كرّرها حتى تتقنها، وحُفظ تقدمك على جهازك.'
          : 'أُلغيت علامة الآية ' + arNum(a.n) + '.');
      }
    });

    /* تصفير التقدم بخطوتين حتى لا يُمسح بالخطأ */
    $('ntReset').addEventListener('click', function () {
      if (!state.resetArmed) {
        state.resetArmed = true;
        this.textContent = 'اضغط مرة أخرى لتأكيد تصفير كل العلامات';
        say('سيُمسح كل تقدمك المحفوظ على هذا الجهاز — اضغط الزر مرة أخرى للتأكيد، أو تجاهله للإلغاء.');
        return;
      }
      state.resetArmed = false;
      this.textContent = 'تصفير علامات التقدم';
      progress.marks = {};
      lsSet(PROGRESS_KEY, progress);
      if (state.session) state.session.ayahs.forEach(function (a) { a.mark = null; });
      renderProgressText(); renderStage();
      say('صُفّرت علامات التقدم على هذا الجهاز.');
    });

    /* استئناف آخر موضع محفوظ إن وجد، وإلا الإخلاص كاملة جاهزة */
    var lastSurah = parseInt(last.surah, 10);
    var initSurah = SURAHS[lastSurah - 1] ? lastSurah : 112;
    surahEl.value = String(initSurah);
    if (last.reciter && RECITERS.some(function (r) { return r[1] === last.reciter; })) {
      reciterEl.value = last.reciter;
    }
    fillAyahSelects(last.from == null ? 1 : last.from,
      last.to == null ? (initSurah === 112 ? 4 : null) : last.to);
    applyFont();
    renderProgressText();
    start();
  }

  var api = {
    render: render,
    _test: {
      SURAHS: SURAHS, RECITERS: RECITERS,
      normalizeAr: normalizeAr, searchSurahs: searchSurahs,
      normalizeRange: normalizeRange, clampFont: clampFont,
      pad3: pad3, audioUrl: audioUrl, splitWords: splitWords, refKey: refKey,
      createSession: createSession, currentIndex: currentIndex,
      revealWord: revealWord, revealAyah: revealAyah, hideAyah: hideAyah,
      revealAll: revealAll, hideAll: hideAll, markAyah: markAyah,
      sessionStats: sessionStats, mergeMarks: mergeMarks,
      progressStats: progressStats, arNum: arNum
    }
  };
  var root = typeof window !== 'undefined' ? window : globalThis;
  root.NourTasmee = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
