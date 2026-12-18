/* core.js — pure quiz logic, shared by browser pages and Node tests. */
(function (root) {
  'use strict';

  function shuffle(arr, rnd) {
    var a = arr.slice();
    var r = rnd || Math.random;
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* Pick `count` questions from pool, preferring unseen ids, no repeats in round. */
  function pickRound(pool, count, seenIds, rnd) {
    var seen = {};
    (seenIds || []).forEach(function (id) { seen[id] = true; });
    var fresh = pool.filter(function (q) { return !seen[q.id]; });
    var old = pool.filter(function (q) { return seen[q.id]; });
    var picked = shuffle(fresh, rnd).slice(0, count);
    if (picked.length < count) {
      picked = picked.concat(shuffle(old, rnd).slice(0, count - picked.length));
    }
    return picked;
  }

  /* Shuffle a question's options, keeping the correct answer attached. */
  function prepareQuestion(q, rnd) {
    var idx = q.options.map(function (_, i) { return i; });
    var order = shuffle(idx, rnd);
    return {
      id: q.id,
      levelId: q.levelId,
      question: q.question,
      options: order.map(function (i) { return q.options[i]; }),
      answerIndex: order.indexOf(q.answerIndex),
      explanation: q.explanation || '',
      reference: q.reference || '',
      sourceUrl: q.sourceUrl || '',
      topic: q.topic || '',
      lessonId: q.lessonId || '',
      surah: q.surah || '', ayah: q.ayah || '', juz: q.juz || '',
      book: q.book || '', hadithNumber: q.hadithNumber || '',
      grade: q.grade || '', chapter: q.chapter || ''
    };
  }

  function gradeFor(percent) {
    if (percent >= 100) return 'امتياز مع مرتبة الشرف';
    if (percent >= 90) return 'ممتاز';
    if (percent >= 80) return 'جيد جداً';
    if (percent >= 70) return 'جيد';
    return 'لم يُجتز بعد';
  }

  function percentOf(correct, total) {
    if (!total) return 0;
    return Math.round((correct / total) * 100);
  }

  /* A level is unlocked when it is first, or previous level best >= passMark. */
  function isUnlocked(levelIndex, bestByLevel, levelIds, passMark) {
    if (levelIndex <= 0) return true;
    var prevBest = bestByLevel[levelIds[levelIndex - 1]];
    return typeof prevBest === 'number' && prevBest >= passMark;
  }

  function makeSalt() {
    var a = new Uint8Array(12);
    if (root.crypto && root.crypto.getRandomValues) root.crypto.getRandomValues(a);
    else for (var i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 256);
    return Array.prototype.map.call(a, function (b) {
      return ('0' + b.toString(16)).slice(-2);
    }).join('');
  }

  /* Salted SHA-256 password hash (hex). Never store the plain password. */
  function hashPassword(password, salt) {
    var text = salt + '::' + password;
    if (root.crypto && root.crypto.subtle && root.TextEncoder) {
      return root.crypto.subtle.digest('SHA-256', new root.TextEncoder().encode(text))
        .then(function (buf) {
          return Array.prototype.map.call(new Uint8Array(buf), function (b) {
            return ('0' + b.toString(16)).slice(-2);
          }).join('');
        });
    }
    /* Fallback (non-secure contexts): FNV-1a stretched — local demo only. */
    var h = 0x811c9dc5;
    for (var r = 0; r < 1000; r++) {
      for (var i = 0; i < text.length; i++) {
        h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0;
      }
      text = h.toString(16) + text;
    }
    return Promise.resolve('fnv' + h.toString(16));
  }

  function makeVerifyCode() {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var out = '';
    var a = new Uint8Array(10);
    if (root.crypto && root.crypto.getRandomValues) root.crypto.getRandomValues(a);
    else for (var i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 256);
    for (var j = 0; j < a.length; j++) out += chars[a[j] % chars.length];
    return 'NUR-' + out.slice(0, 5) + '-' + out.slice(5);
  }


  /* ---------- font-size toolbar (pure) ---------- */
  var FONT_SCALE_MIN = 0.85, FONT_SCALE_MAX = 1.6, FONT_SCALE_STEP = 0.1;
  function clampFontScale(v) {
    if (v === null || v === undefined || v === '') return 1;
    var n = Number(v);
    if (!isFinite(n)) return 1;
    n = Math.round(n * 100) / 100;
    return Math.min(FONT_SCALE_MAX, Math.max(FONT_SCALE_MIN, n));
  }
  function stepFontScale(current, dir) {
    return clampFontScale(clampFontScale(current) + (dir > 0 ? FONT_SCALE_STEP : -FONT_SCALE_STEP));
  }

  /* ---------- Arabic count forms (pure) ----------
     1: مستوى واحد / سؤال واحد / محطة واحدة · 2: مستويان / سؤالان / محطتان
     3-10: مستويات / أسئلة / محطات · 11-99: مستوى / سؤالاً / محطة
     100+: بحسب آخر رقمين (216 مستوى، 80,000 سؤال، 100 مستوى). */
  var COUNT_FORMS = {
    level:       { one: 'مستوى واحد', two: 'مستويان', few: 'مستويات', many: 'مستوى' },
    question:    { one: 'سؤال واحد', two: 'سؤالان', few: 'أسئلة', many: 'سؤال' },
    station:     { one: 'محطة واحدة', two: 'محطتان', few: 'محطات', many: 'محطة' },
    lesson:      { one: 'درس واحد', two: 'درسان', few: 'دروس', many: 'درساً' },
    competition: { one: 'مسابقة واحدة', two: 'مسابقتان', few: 'مسابقات', many: 'مسابقة' },
    round:       { one: 'جولة واحدة', two: 'جولتان', few: 'جولات', many: 'جولة' },
    certificate: { one: 'شهادة واحدة', two: 'شهادتان', few: 'شهادات', many: 'شهادة' }
  };
  function countWord(n, kind) {
    var f = COUNT_FORMS[kind] || COUNT_FORMS.question;
    n = Math.abs(Math.floor(Number(n) || 0));
    if (n === 1) return f.one.replace(/ (واحد|واحدة)$/, '');
    if (n === 2) return f.two;
    var tail = n % 100;
    if ((n >= 3 && n <= 10) || (n > 100 && tail >= 3 && tail <= 10)) return f.few;
    return f.many;
  }
  /* Full label with number: «٥ مستويات» / «مستويان» / «مستوى واحد». */
  function countLabel(n, kind, formatNum) {
    var f = COUNT_FORMS[kind] || COUNT_FORMS.question;
    n = Math.floor(Number(n) || 0);
    if (n === 1) return f.one;
    if (n === 2) return f.two;
    var shown = formatNum ? formatNum(n) : String(n);
    return shown + ' ' + countWord(n, kind);
  }

  /* ---------- stable question id + reference detail (pure) ----------
     الرقم ثابت: من حقل id في بيانات السؤال مسبوقاً بمسابقته، وإن غاب
     رُكّب من المسابقة والمستوى وفهرس السؤال في بنكه. المرجع المفصّل
     يُستخرج من حقول السؤال ونص مرجعه فقط، بلا اختلاق. */
  function questionRefId(compSlug, levelId, q, poolIndex) {
    if (q && q.id) return compSlug + ':' + q.id;
    return compSlug + ':' + levelId + ':' + (typeof poolIndex === 'number' ? poolIndex : 0);
  }
  function referenceDetail(q) {
    q = q || {};
    var ref = String(q.reference || '');
    var parts = [];
    var surah = q.surah, ayah = q.ayah;
    if (!surah) {
      var plain = ref.replace(/[\u064B-\u0652\u0640]/g, '');
      var m = plain.match(/سورة\s+([^\s،؛:]+(?:\s+[^\s،؛:]+)?)\s*[،؛]?\s*(?:الآية|اية|آية)\s*([0-9٠-٩]+)/);
      if (m) { surah = m[1].trim(); ayah = ayah || m[2]; }
    }
    if (surah) parts.push({ label: 'السورة', text: String(surah) });
    if (ayah) parts.push({ label: 'الآية', text: String(ayah) });
    if (q.juz) parts.push({ label: 'الجزء', text: String(q.juz) });
    else {
      var jm = ref.match(/الجزء\s*([0-9٠-٩]+)/);
      if (jm && surah) parts.push({ label: 'الجزء', text: jm[1] });
    }
    var book = q.book, num = q.hadithNumber;
    if (!book) {
      var hm = ref.match(/(صحيح البخاري|صحيح مسلم|الأربعون النووية|سنن أبي داود|سنن الترمذي|سنن النسائي|سنن ابن ماجه|مسند أحمد|موطأ مالك|رياض الصالحين)\s*[،؛]?\s*(?:الحديث\s*)?([0-9٠-٩]+)?/);
      if (hm) { book = hm[1]; num = num || hm[2] || ''; }
    }
    if (book) parts.push({ label: 'الكتاب', text: String(book) });
    if (num) parts.push({ label: 'رقم الحديث', text: String(num) });
    var grade = q.grade;
    if (!grade) {
      var gm = ref.match(/(متفق عليه|حسن لغيره|حسن|ضعيف)/) ||
        ref.match(/(?:درجته|درجة الحديث)[:：]?\s*(صحيح|حسن|ضعيف)/);
      if (gm) grade = gm[1];
    }
    if (grade) parts.push({ label: 'درجة الحديث', text: String(grade) });
    if (q.chapter) parts.push({ label: 'الباب / الموضع', text: String(q.chapter) });
    if (ref) parts.push({ label: 'المرجع كما في بيانات السؤال', text: ref });
    return parts;
  }

  /* ---------- platform highlights ticker items (pure) ----------
     أربعة عشر بنداً بروابط حقيقية، والأرقام من catalog لا نصوص جامدة. */
  function tickerItems(catalog) {
    var comps = ((catalog && catalog.competitions) || []).filter(function (c) { return c.visible !== false; });
    var totalLevels = comps.reduce(function (a, c) { return a + (c.levelsCount || 0); }, 0);
    function firstLevel(slug) {
      var c = comps.filter(function (x) { return x.slug === slug; })[0];
      return (c && c.levels && c.levels[0]) ? c.levels[0].id : '';
    }
    function play(slug, levelId) {
      var id = levelId || firstLevel(slug);
      return id ? '#/play/' + slug + '/' + encodeURIComponent(id) : '#/comp/' + slug;
    }
    return [
      { text: countLabel(comps.length, 'competition') + ' تعليمية', href: '#/' },
      { text: Number(catalog.totalQuestions || 0).toLocaleString('en-US') + ' ' +
          countWord(catalog.totalQuestions || 0, 'question') + ' و' +
          countLabel(totalLevels, 'level') + ' و' + countWord(totalLevels, 'station'),
        href: 'competitions/index.html' },
      { text: 'جرّب مراجعة جزء عمّ كضيف', href: play('quran', 'part_30') },
      { text: 'ابدأ بالأربعين النووية', href: play('hadith', 'nawawi_40') },
      { text: 'اقرأ القاعدة الإنجليزية ثم تدرّب', href: play('english_grammar') },
      { text: 'جديد: مسابقة الكمبيوتر والإنترنت', href: play('computer_internet') },
      { text: 'مسابقة الأرقام للأطفال', href: play('kids_numbers') },
      { text: 'المصاحف الثلاثة في مكان واحد', href: '#/masahif' },
      { text: 'مصحف المدينة الورقي: صفحات الطبعة كما هي', href: '#/madinah' },
      { text: 'تسميع مصحف مكة: سمّع واكشف وصحّح', href: '#/tasmee' },
      { text: 'افتح مشغّل إذاعة القرآن الكريم المصرية', href: '#/radio' },
      { text: 'جديد هنا؟ افتح الدليل', href: '#/guide' },
      { text: 'المكتبة الإسلامية: أمهات الكتب مرتبة بموضوعها', href: '#/library' },
      { text: 'حضّر خطة مراجعة أسبوعية', href: '#/tools/plan' },
      { text: 'ابدأ كضيف أو احفظ تقدمك بملف محلي', href: '#/login' },
      { text: 'تحقق من شهادتك على جهاز إصدارها', href: '#/verify' }
    ];
  }

  /* ---------- best-path recommendation (pure) ----------
     اقتراحات من مسابقات catalog الفعلية فقط، بأول مستوى لكل مسابقة. */
  function recommendPath(catalog, goal, audience, minutes) {
    var comps = ((catalog && catalog.competitions) || []).filter(function (c) { return c.visible !== false; });
    function bySlug(slug) { return comps.filter(function (c) { return c.slug === slug; })[0]; }
    var plan = {
      quran: ['quran', 'quran_understanding', 'tajweed'],
      hadith: ['hadith', 'seerah', 'adhkar'],
      arabic: ['arabic_grammar', 'arabic', 'arabic_masterpieces'],
      english: ['english_grammar', 'english_adults'],
      kids: ['kids_numbers', 'kids_arabic', 'kids_english', 'iq_children'],
      general: ['general_knowledge', 'islamic_history', 'world_geography', 'science'],
      iq: ['iq_adults', 'mental_math', 'iq_youth']
    };
    var slugs = (plan[goal] || plan.general).slice();
    if (audience === 'child') slugs = ['kids_numbers', 'kids_arabic', 'kids_english', 'iq_children'];
    if (audience === 'youth' && goal === 'iq') slugs = ['iq_youth', 'mental_math'];
    var limit = Number(minutes) >= 20 ? 3 : (Number(minutes) >= 10 ? 2 : 1);
    var out = [];
    slugs.forEach(function (slug) {
      var c = bySlug(slug);
      if (!c || out.length >= limit) return;
      var lvl = (c.levels && c.levels[0]) ? c.levels[0].id : (slug === 'quran' ? 'part_30' : '');
      out.push({ slug: c.slug, name: c.name, category: c.category,
        hasLessons: !!c.hasLessons, levelId: lvl,
        href: lvl ? '#/play/' + c.slug + '/' + encodeURIComponent(lvl) : '#/comp/' + c.slug });
    });
    return out;
  }

  /* ---------- mistakes review grouping (pure) ---------- */
  function groupMistakes(records) {
    var order = [], map = {};
    (records || []).forEach(function (r) {
      var topic = (r.q && r.q.topic) || 'موضوعات عامة';
      if (!map[topic]) { map[topic] = []; order.push(topic); }
      map[topic].push(r);
    });
    return order.map(function (t) { return { topic: t, items: map[t] }; });
  }
  /* تمرين مشابه: سؤال آخر من الموضوع نفسه، فإن لم يوجد فمن المستوى نفسه. */
  function similarQuestion(pool, q, excludeIds) {
    var ex = {};
    (excludeIds || []).forEach(function (id) { ex[id] = true; });
    if (q && q.id) ex[q.id] = true;
    var sameTopic = (pool || []).filter(function (x) {
      return x && !ex[x.id] && q && q.topic && x.topic === q.topic;
    });
    if (sameTopic.length) return sameTopic[0];
    var sameLevel = (pool || []).filter(function (x) {
      return x && !ex[x.id] && q && x.levelId === q.levelId;
    });
    return sameLevel.length ? sameLevel[0] : null;
  }

  /* ---------- lessons (pure) ---------- */
  function lessonsForLevel(bank, levelId) {
    if (!bank || !Array.isArray(bank.lessons)) return [];
    return bank.lessons.filter(function (l) { return l && l.levelId === levelId; });
  }
  function isLatinText(s) { return /[A-Za-z]/.test(String(s || '')) && !/[؀-ۿ]/.test(String(s || '')); }

  /* ---------- useful tools (pure) ---------- */
  function scorePercent(correct, total) {
    correct = Number(correct); total = Number(total);
    if (!isFinite(correct) || !isFinite(total) || total <= 0 || correct < 0 || correct > total) return null;
    return Math.round(correct / total * 1000) / 10;
  }
  function neededForPass(total, passMark) {
    total = Number(total); passMark = Number(passMark == null ? 70 : passMark);
    if (!isFinite(total) || total <= 0) return null;
    return Math.ceil(total * passMark / 100);
  }
  /* Zakat on money: 2.5% when amount reaches nisab (85g gold by default price input). */
  function zakat(amount, goldPricePerGram, nisabGrams) {
    amount = Number(amount); goldPricePerGram = Number(goldPricePerGram);
    nisabGrams = Number(nisabGrams == null ? 85 : nisabGrams);
    if (!isFinite(amount) || amount < 0) return null;
    var nisab = (isFinite(goldPricePerGram) && goldPricePerGram > 0) ? goldPricePerGram * nisabGrams : null;
    var due = (nisab === null || amount >= nisab) ? amount * 0.025 : 0;
    return { amount: amount, nisab: nisab, reached: nisab === null ? null : amount >= nisab,
             due: Math.round(due * 100) / 100 };
  }
  /* Tabular (arithmetic) Islamic calendar — approximate, may differ ±1-2 days
     from sighting / Umm al-Qura calendars. JD-based conversions. */
  function gregorianToJd(y, m, d) {
    var a = Math.floor((14 - m) / 12), y2 = y + 4800 - a, m2 = m + 12 * a - 3;
    return d + Math.floor((153 * m2 + 2) / 5) + 365 * y2 + Math.floor(y2 / 4) -
      Math.floor(y2 / 100) + Math.floor(y2 / 400) - 32045;
  }
  function jdToGregorian(jd) {
    var a = jd + 32044, b = Math.floor((4 * a + 3) / 146097), c = a - Math.floor(146097 * b / 4);
    var d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor(1461 * d / 4);
    var m = Math.floor((5 * e + 2) / 153);
    return { day: e - Math.floor((153 * m + 2) / 5) + 1,
             month: m + 3 - 12 * Math.floor(m / 10),
             year: 100 * b + d - 4800 + Math.floor(m / 10) };
  }
  var ISLAMIC_EPOCH = 1948440; /* JD of 1 Muharram 1 AH (tabular) */
  function islamicToJd(y, m, d) {
    return d + Math.ceil(29.5 * (m - 1)) + (y - 1) * 354 +
      Math.floor((3 + 11 * y) / 30) + ISLAMIC_EPOCH - 1;
  }
  function jdToIslamic(jd) {
    var y = Math.floor(30 * (jd - ISLAMIC_EPOCH) / 10631) + 1;
    while (islamicToJd(y + 1, 1, 1) <= jd) y++;
    while (islamicToJd(y, 1, 1) > jd) y--;
    var m = Math.min(12, Math.ceil((jd - islamicToJd(y, 1, 1) + 1) / 29.5));
    while (m < 12 && islamicToJd(y, m + 1, 1) <= jd) m++;
    while (m > 1 && islamicToJd(y, m, 1) > jd) m--;
    return { year: y, month: m, day: jd - islamicToJd(y, m, 1) + 1 };
  }
  function gregorianToHijri(y, m, d) { return jdToIslamic(gregorianToJd(y, m, d)); }
  function hijriToGregorian(y, m, d) { return jdToGregorian(islamicToJd(y, m, d)); }

  /* Review plan: spread topics over days with a weekly review day. */
  function reviewPlan(topics, days, minutesPerDay) {
    topics = (topics || []).map(function (t) { return String(t).trim(); }).filter(Boolean);
    days = Math.floor(Number(days)); minutesPerDay = Math.floor(Number(minutesPerDay));
    if (!topics.length || !isFinite(days) || days < 1 || days > 365 ||
        !isFinite(minutesPerDay) || minutesPerDay < 5) return null;
    var plan = [], ti = 0;
    for (var day = 1; day <= days; day++) {
      if (day % 7 === 0) {
        plan.push({ day: day, topic: 'مراجعة شاملة لما سبق + حل أسئلة', minutes: minutesPerDay, review: true });
      } else {
        plan.push({ day: day, topic: topics[ti % topics.length], minutes: minutesPerDay, review: false });
        ti++;
      }
    }
    return plan;
  }

  /* Prayer times — solar calculation (NOAA-style), no external API.
     Egyptian General Authority angles by default: Fajr 19.5°, Isha 17.5°, Asr factor 1.
     Returns minutes-from-midnight local times, or null for polar edge cases. */
  function prayerTimes(date, lat, lng, tzOffsetHours, fajrAngle, ishaAngle, asrFactor) {
    lat = Number(lat); lng = Number(lng); tzOffsetHours = Number(tzOffsetHours);
    fajrAngle = Number(fajrAngle == null ? 19.5 : fajrAngle);
    ishaAngle = Number(ishaAngle == null ? 17.5 : ishaAngle);
    asrFactor = Number(asrFactor == null ? 1 : asrFactor);
    if (!isFinite(lat) || !isFinite(lng) || !isFinite(tzOffsetHours) ||
        Math.abs(lat) > 66 || Math.abs(lng) > 180) return null;
    var rad = Math.PI / 180;
    var start = Date.UTC(date.getFullYear(), 0, 0);
    var doy = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - start) / 86400000);
    /* NOAA fractional-year series for declination and equation of time */
    var gamma = 2 * Math.PI / 365 * (doy - 1);
    var eot = 229.18 * (0.000075 + 0.001868 * Math.cos(gamma) - 0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma));
    var decl = (0.006918 - 0.399912 * Math.cos(gamma) + 0.070257 * Math.sin(gamma) -
      0.006758 * Math.cos(2 * gamma) + 0.000907 * Math.sin(2 * gamma) -
      0.002697 * Math.cos(3 * gamma) + 0.00148 * Math.sin(3 * gamma)) / rad;
    var noon = 720 - 4 * lng - eot + tzOffsetHours * 60; /* solar noon, local minutes */
    function hourAngleMinutes(altitudeDeg) {
      var cosH = (Math.sin(altitudeDeg * rad) - Math.sin(lat * rad) * Math.sin(decl * rad)) /
        (Math.cos(lat * rad) * Math.cos(decl * rad));
      if (cosH < -1 || cosH > 1) return null;
      return Math.acos(cosH) / rad * 4; /* degrees -> minutes of time */
    }
    var sunriseHA = hourAngleMinutes(-0.833);
    var fajrHA = hourAngleMinutes(-fajrAngle);
    var ishaHA = hourAngleMinutes(-ishaAngle);
    var asrAlt = Math.atan(1 / (asrFactor + Math.tan(Math.abs(lat - decl) * rad))) / rad;
    var asrHA = hourAngleMinutes(asrAlt);
    if (sunriseHA === null || fajrHA === null || ishaHA === null || asrHA === null) return null;
    function norm(m) { return ((Math.round(m) % 1440) + 1440) % 1440; }
    return {
      fajr: norm(noon - fajrHA), sunrise: norm(noon - sunriseHA), dhuhr: norm(noon),
      asr: norm(noon + asrHA), maghrib: norm(noon + sunriseHA), isha: norm(noon + ishaHA)
    };
  }
  function formatMinutes(m) {
    m = ((Math.round(m) % 1440) + 1440) % 1440;
    var h24 = Math.floor(m / 60), min = m % 60;
    var suffix = h24 < 12 ? 'ص' : 'م';
    var h12 = h24 % 12; if (h12 === 0) h12 = 12;
    return h12 + ':' + ('0' + min).slice(-2) + ' ' + suffix;
  }

  var api = {
    shuffle: shuffle, pickRound: pickRound, prepareQuestion: prepareQuestion,
    gradeFor: gradeFor, percentOf: percentOf, isUnlocked: isUnlocked,
    makeSalt: makeSalt, hashPassword: hashPassword, makeVerifyCode: makeVerifyCode,
    FONT_SCALE_MIN: FONT_SCALE_MIN, FONT_SCALE_MAX: FONT_SCALE_MAX,
    clampFontScale: clampFontScale, stepFontScale: stepFontScale,
    tickerItems: tickerItems, countWord: countWord, countLabel: countLabel,
    questionRefId: questionRefId, referenceDetail: referenceDetail,
    recommendPath: recommendPath, groupMistakes: groupMistakes, similarQuestion: similarQuestion, lessonsForLevel: lessonsForLevel, isLatinText: isLatinText,
    scorePercent: scorePercent, neededForPass: neededForPass, zakat: zakat,
    gregorianToHijri: gregorianToHijri, hijriToGregorian: hijriToGregorian,
    reviewPlan: reviewPlan, prayerTimes: prayerTimes, formatMinutes: formatMinutes
  };
  root.QuizCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
