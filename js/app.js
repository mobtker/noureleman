/* app.js — واجهة منصة «اختبر معلوماتك — نور الإيمان والمعرفة» (SPA بلا خادم) */
(function () {
  'use strict';
  var Core = window.QuizCore, Store = window.Store;
  var app = document.getElementById('app');
  var nav = document.getElementById('mainNav');
  var catalog = null;
  var CATEGORIES = ['الكل', 'قرآن وعلوم شرعية', 'سيرة وقصص', 'لغات للكبار', 'لغة ومعرفة', 'تاريخ وجغرافيا', 'علوم وحياة', 'ذكاء', 'أطفال'];
  /* لون سادة مميز لعنوان كل تصنيف في الواجهة الرئيسية */
  var CATEGORY_COLORS = {
    'قرآن وعلوم شرعية': '#0e5a3c',
    'سيرة وقصص': '#8a5a1d',
    'لغات للكبار': '#7a4a12',
    'لغة ومعرفة': '#14665e',
    'تاريخ وجغرافيا': '#6b4423',
    'علوم وحياة': '#7c2d6e',
    'ذكاء': '#5b3a8e',
    'أطفال': '#b3541e'
  };
  var CENTER = {
    name: 'مركز المبتكرون للإنترنت والخدمات العلمية',
    designer: 'صلاح إبراهيم غندور محمد',
    address: '137 شارع مصطفى النحاس، الحي الثامن، مدينة نصر',
    phones: '01152673101 · 01096494219',
    email: 'mobtker@gmail.com'
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function num(n) { return Number(n).toLocaleString('ar-EG'); }
  /* صيغ العدد العربية من core: مستوى/مستويان/مستويات، سؤال/أسئلة، محطة/محطات */
  function cnt(n, kind) { return Core.countLabel(n, kind, num); }
  function cntWord(n, kind) { return Core.countWord(n, kind); }
  function localBadge() { return ' <span class="badge badge-local">محلي</span>'; }
  var GUEST_LIMIT_TEXT = 'بلغت حد التدريب. لا تحفظ جولة الضيف ولا تفتح مستوى ولا تصدر شهادة';
  /* بيان قبل بدء الجولة: ما يُحفظ ومن يراه */
  function preRoundNotice(user) {
    return user
      ? '<p class="panel storage-notice">ملف محلي: نتيجتك وتقدمك وشهاداتك على هذا الجهاز فقط.</p>'
      : '<p class="panel storage-notice">ضيف: لا تُحفظ نتيجتك، ولا تُفتح مستويات، ولا تصدر شهادة. ' +
        'للحفظ على هذا الجهاز أنشئ <a href="#/login">ملفاً محلياً</a>.</p>';
  }
  function settings() { return Store.getSettings(); }
  function compBySlug(slug) {
    return catalog.competitions.filter(function (c) { return c.slug === slug; })[0];
  }
  function requireUser() {
    var u = Store.currentUser();
    if (!u) { location.hash = '#/login'; return null; }
    return u;
  }

  /* اسأل نور: ينادي البوت إن حُمّل، وإلا يفتح الدليل */
  function openNoor() {
    if (window.NoorBot && typeof window.NoorBot.open === 'function') window.NoorBot.open();
    else location.hash = '#/guide';
  }
  function wireNoorButtons(root) {
    Array.prototype.forEach.call((root || document).querySelectorAll('[data-noor-open]'), function (b) {
      if (b.getAttribute('data-noor-wired')) return;
      b.setAttribute('data-noor-wired', '1');
      b.addEventListener('click', openNoor);
    });
  }

  /* تنقل رئيسي قصير: سبعة بنود فقط. بقية الروابط (ملف/تحقق/خصوصية/مصادر/عن)
     في تذييل الصفحة حتى لا يزدحم التنقل. */
  function renderNav() {
    var route0 = (location.hash || '#/').replace(/^#\//, '').split('/')[0];
    function item(href, label, key) {
      var active = route0 === key;
      return '<a href="' + href + '"' + (active ? ' class="active" aria-current="page"' : '') +
        '>' + label + '</a>';
    }
    nav.innerHTML =
      item('#/', 'المسابقات', '') +
      item('#/library', 'المكتبة', 'library') +
      item('#/mushaf', 'المصحف المعلم', 'mushaf') +
      item('#/radio', 'إذاعة القرآن', 'radio') +
      item('#/tools', 'الأدوات', 'tools') +
      item('#/guide', 'الدليل', 'guide') +
      '<button type="button" data-noor-open>اسأل نور</button>';
    wireNoorButtons(nav);
  }

  var NEW_COMP_NAMES = ['أسماء الله الحسنى شرحاً وتدريباً', 'الأذكار والأدعية المأثورة', 'معالم ومدن إسلامية'];
  function isNewComp(c) { return c.isNew === true || NEW_COMP_NAMES.indexOf(c.name) !== -1; }
  function normAr(t) {
    return String(t || '').replace(/[\u064B-\u0652\u0640]/g, '')
      .replace(/[إأآا]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').toLowerCase().trim();
  }


  /* ---------------- شريط «لمحات المنصة» ----------------
     مرة واحدة في تدفق الرئيسية خارج الترويسة اللاصقة، بروابط حقيقية.
     مكتباً: حركة RTL من اليسار لليمين 38px/ثانية بنسخة بصرية مكررة
     خفية دلالياً. هاتفاً: بند واحد كل 7 ثوانٍ. إيقاف عند الماوس
     والتركيز، وأول لمس يوقف ويتيح التمرير اليدوي، وزر إخفاء،
     وprefers-reduced-motion يوقف التلقائي ويترك الروابط للتمرير. */
  var tickerCleanup = null;
  function platformTickerHTML() {
    var items = Core.tickerItems(catalog);
    function half(hidden) {
      return '<div class="ticker-half"' + (hidden ? ' aria-hidden="true"' : '') + '>' +
        items.map(function (it) {
          return '<a class="ticker-item" href="' + esc(it.href) + '"' +
            (hidden ? ' tabindex="-1"' : '') + '>' + esc(it.text) + '</a>' +
            '<span class="ticker-sep" aria-hidden="true">◆</span>';
        }).join('') + '</div>';
    }
    return '<section class="platform-ticker no-print" role="region" aria-label="لمحات المنصة">' +
      '<span class="ticker-label">لمحات المنصة</span>' +
      '<div class="ticker-viewport"><div class="ticker-track">' + half(false) + half(true) +
      '</div></div>' +
      '<button type="button" class="ticker-hide" aria-label="إخفاء شريط لمحات المنصة">إخفاء</button>' +
      '</section>';
  }
  function wirePlatformTicker() {
    var host = app.querySelector('.platform-ticker');
    if (!host) return;
    var closed = false;
    try { closed = sessionStorage.getItem('nurquiz:tickerClosed') === '1'; } catch (e) { /* ignore */ }
    if (closed) { host.hidden = true; return; }
    var track = host.querySelector('.ticker-track');
    var viewport = host.querySelector('.ticker-viewport');
    var halves = host.querySelectorAll('.ticker-half');
    var items = halves[0].querySelectorAll('.ticker-item');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var narrow = window.matchMedia && window.matchMedia('(max-width: 720px)').matches;
    var paused = false, manual = false, raf = null, timer = null, last = 0, x = 0, idx = 0;
    function stopAuto() {
      if (raf) cancelAnimationFrame(raf); raf = null;
      if (timer) clearInterval(timer); timer = null;
    }
    tickerCleanup = function () { stopAuto(); tickerCleanup = null; };
    host.querySelector('.ticker-hide').addEventListener('click', function () {
      stopAuto(); host.hidden = true;
      try { sessionStorage.setItem('nurquiz:tickerClosed', '1'); } catch (e) { /* ignore */ }
    });
    function goManual() {
      manual = true; stopAuto();
      host.classList.add('ticker-manual');
      track.style.transform = '';
      Array.prototype.forEach.call(items, function (a) { a.classList.remove('is-current'); });
    }
    if (reduce) { goManual(); return; }
    /* أول لمس: يوقف الحركة ويتيح التمرير اليدوي */
    viewport.addEventListener('touchstart', function () { if (!manual) goManual(); }, { passive: true });
    host.addEventListener('mouseenter', function () { paused = true; });
    host.addEventListener('mouseleave', function () { paused = false; });
    host.addEventListener('focusin', function () { paused = true; });
    host.addEventListener('focusout', function () { paused = false; });
    if (narrow) {
      host.classList.add('ticker-mobile');
      function show(i) {
        idx = ((i % items.length) + items.length) % items.length;
        Array.prototype.forEach.call(items, function (a, j) {
          a.classList.toggle('is-current', j === idx);
          if (j === idx) { a.classList.remove('ticker-enter'); void a.offsetWidth; a.classList.add('ticker-enter'); }
        });
      }
      show(0);
      timer = setInterval(function () { if (!paused && !manual) show(idx + 1); }, 7000);
      return;
    }
    function step(ts) {
      if (manual) return;
      if (!last) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (!paused) {
        x += 38 * dt / 1000; /* 38px/ثانية من اليسار إلى اليمين */
        var halfW = halves[0].scrollWidth || halves[0].offsetWidth || 1;
        if (x >= halfW) x -= halfW;
        track.style.transform = 'translateX(' + x + 'px)';
      }
      raf = requestAnimationFrame(step);
    }
    raf = requestAnimationFrame(step);
  }

  /* ---------------- home ---------------- */
  var homeState = { q: '', cat: 'الكل' };
  function viewHome() {
    var visible = catalog.competitions.filter(function (c) { return c.visible !== false; });
    var totalLevels = visible.reduce(function (a, c) { return a + c.levelsCount; }, 0);
    function sectionCard(inner, attrs) {
      return '<' + attrs + ' class="section-card">' +
        '<span class="section-star" aria-hidden="true">۞</span>' + inner + '</' +
        attrs.split(' ')[0] + '>';
    }
    var html = platformTickerHTML() +
      '<section class="hero hero-compact"><h2>نور الإيمان والمعرفة</h2>' +
      '<p class="platform-slogan">افهم، تدرّب، وارتقِ</p>' +
      '<div class="toolbar home-toolbar"><input type="search" id="searchBox" placeholder="ابحث عن مسابقة…" value="' + esc(homeState.q) + '" aria-label="بحث عن مسابقة">' +
      '<a class="btn primary home-train-btn" href="#/play/quran/part_30">جرّب جولة كضيف</a></div>' +
      '<div class="chips home-chips">' + CATEGORIES.map(function (c) {
        return '<button type="button" class="chip' + (homeState.cat === c ? ' active' : '') +
          '" data-cat="' + esc(c) + '" aria-pressed="' + (homeState.cat === c ? 'true' : 'false') + '">' + esc(c) + '</button>';
      }).join('') + '</div>' +
      '<p class="home-stats">' + cnt(visible.length, 'competition') + ' · ' +
      cnt(catalog.totalQuestions, 'question') + ' · ' + cnt(totalLevels, 'level') +
      ' و' + cntWord(totalLevels, 'station') + '</p></section>' +
      /* بطاقات الأقسام: جملة واحدة قصيرة لكل بطاقة */
      '<nav class="section-grid" aria-label="أقسام المنصة">' +
      sectionCard('<h3>المسابقات</h3><p>اختر مسابقة ومستوى وابدأ.</p>',
        'button type="button" data-scroll-comps') +
      sectionCard('<h3>المكتبة</h3><p>ابحث في كتب مرتبة بموضوعها.</p>', 'a href="#/library"') +
      sectionCard('<h3>المصحف المعلم</h3><p>اختر تلاوة وسورة وكرّر الآيات.</p>', 'a href="#/mushaf"') +
      sectionCard('<h3>إذاعة القرآن</h3><p>استمع للبث المباشر من القاهرة.</p>', 'a href="#/radio"') +
      sectionCard('<h3>الأدوات</h3><p>أذكار وقبلة وحاسبات مفيدة.</p>', 'a href="#/tools"') +
      sectionCard('<h3>الدليل</h3><p>خطوات قصيرة وفيديو تعريفي.</p>', 'a href="#/guide"') +
      sectionCard('<h3>اسأل نور</h3><p>اسأل عن أي قسم في المنصة.</p>',
        'button type="button" data-noor-open') +
      '</nav>' +
      /* المسار الأنسب: مختصر، قبل بطاقات المسابقات */
      '<section class="path-finder panel" aria-labelledby="pathFinderTitle">' +
      '<h3 id="pathFinderTitle">المسار الأنسب</h3>' +
      '<p class="muted center">اختر هدفك وفئتك ووقتك، ونقترح عليك تدريباً مناسباً.</p>' +
      '<div class="path-fields">' +
      '<div class="field"><label class="path-label" for="pathGoal">الهدف</label>' +
      '<select id="pathGoal">' +
      '<option value="quran">حفظ القرآن ومراجعته</option>' +
      '<option value="hadith">الحديث والسيرة والأذكار</option>' +
      '<option value="arabic">اللغة العربية وقواعدها</option>' +
      '<option value="english">اللغة الإنجليزية وقواعدها</option>' +
      '<option value="kids">تعليم الأطفال</option>' +
      '<option value="general">معرفة عامة وثقافة</option>' +
      '<option value="iq">تنمية الذكاء والحساب الذهني</option>' +
      '</select></div>' +
      '<div class="field"><label class="path-label" for="pathAudience">الفئة</label>' +
      '<select id="pathAudience">' +
      '<option value="adult">كبير</option><option value="youth">شاب</option><option value="child">طفل</option>' +
      '</select></div>' +
      '<div class="field"><label class="path-label" for="pathMinutes">الوقت المتاح</label>' +
      '<select id="pathMinutes">' +
      '<option value="5">نحو ٥ دقائق</option><option value="10">نحو ١٠ دقائق</option>' +
      '<option value="20">نحو ٢٠ دقيقة</option></select></div></div>' +
      '<p class="row"><button type="button" class="btn primary" id="pathSuggestBtn">اقترح المسار</button>' +
      '<button type="button" class="btn" id="pathSkipBtn">تخطَّي الاقتراح</button></p>' +
      '<div id="pathResult" aria-live="polite"></div></section>' +
      '<div id="compGrid"></div>';
    app.innerHTML = html;
    function compCard(c) {
      return '<article class="card" style="--comp-color:' + esc(c.color) + '">' +
        '<div class="card-band" aria-hidden="true"></div>' +
        '<div class="icon" aria-hidden="true">' + esc(c.icon) + '</div>' +
        '<h3>' + esc(c.name) + '</h3>' +
        '<div class="meta"><span class="badge">' + esc(c.category) + '</span>' +
        (isNewComp(c) ? ' <span class="badge badge-new">جديد</span>' : '') +
        (c.hasLessons
          ? ' <span class="badge badge-lessons">شرح وتدريب · ' + cnt(c.lessonsCount || 0, 'lesson') + '</span>'
          : ' <span class="badge badge-direct">اختبار مباشر</span>') + '</div>' +
        '<div class="meta">' + cnt(c.questions, 'question') + ' · ' + cnt(c.levelsCount, 'level') + '</div>' +
        '<div class="grow"></div>' +
        '<a class="btn" href="#/comp/' + esc(c.slug) + '" aria-label="ابدأ مسابقة ' + esc(c.name) + '">ابدأ المسابقة</a></article>';
    }
    function countLabel(n) { return cnt(n, 'competition'); }
    /* البطاقات مجمعة: كل تصنيف قسم متقارب تحت عنوانه، بترتيب التصنيفات
       المعتمد، وداخل التصنيف بترتيب order. البحث والتصفية يُبقيان
       الأقسام التي فيها نتائج فقط، بعناوينها. */
    function drawGrid() {
      var list = visible.filter(function (c) {
        return (homeState.cat === 'الكل' || c.category === homeState.cat) &&
          (!homeState.q || normAr(c.name + ' ' + c.category).indexOf(normAr(homeState.q)) !== -1);
      });
      if (!list.length) {
        document.getElementById('compGrid').innerHTML =
          '<p class="empty">لا توجد مسابقات مطابقة للبحث. جرّب كلمة أخرى أو تصنيفاً مختلفاً.</p>';
        return;
      }
      var order = CATEGORIES.slice(1);
      list.forEach(function (c) {
        if (order.indexOf(c.category) === -1) order.push(c.category);
      });
      document.getElementById('compGrid').innerHTML = order.map(function (cat) {
        var items = list.filter(function (c) { return c.category === cat; })
          .sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
        if (!items.length) return '';
        return '<section class="cat-section" style="--cat-color:' +
          esc(CATEGORY_COLORS[cat] || '#0e5a3c') + '">' +
          '<header class="cat-head"><span class="cat-star" aria-hidden="true">۞</span>' +
          '<h2>' + esc(cat) + '</h2>' +
          '<span class="cat-count">' + countLabel(items.length) + '</span></header>' +
          '<div class="grid">' + items.map(compCard).join('') + '</div></section>';
      }).join('');
    }
    drawGrid();
    document.getElementById('searchBox').addEventListener('input', function (e) {
      homeState.q = e.target.value.trim(); drawGrid();
    });
    Array.prototype.forEach.call(document.querySelectorAll('.chip'), function (chip) {
      chip.addEventListener('click', function () {
        homeState.cat = chip.getAttribute('data-cat'); viewHome();
      });
    });
    wirePlatformTicker();
    wireNoorButtons(app);
    var scrollBtn = app.querySelector('[data-scroll-comps]');
    if (scrollBtn) scrollBtn.addEventListener('click', function () {
      var grid = document.getElementById('compGrid');
      if (grid) grid.scrollIntoView({ block: 'start' });
    });
    document.getElementById('pathSuggestBtn').addEventListener('click', function () {
      var picks = Core.recommendPath(catalog,
        document.getElementById('pathGoal').value,
        document.getElementById('pathAudience').value,
        document.getElementById('pathMinutes').value);
      document.getElementById('pathResult').innerHTML = picks.length
        ? '<p><strong>مسارك المقترح:</strong></p><ul class="path-picks">' + picks.map(function (p) {
            return '<li><a class="btn small" href="' + esc(p.href) + '" aria-label="ابدأ تدريب ' +
              esc(p.name) + '">ابدأ التدريب</a> <strong>' + esc(p.name) + '</strong> ' +
              '<span class="badge">' + (p.hasLessons ? 'شرح وتدريب' : 'اختبار مباشر') + '</span></li>';
          }).join('') + '</ul>'
        : '<p class="muted">لا اقتراح متاحاً الآن؛ اختر من بطاقات المسابقات أسفل.</p>';
    });
    document.getElementById('pathSkipBtn').addEventListener('click', function () {
      document.getElementById('pathResult').innerHTML = '';
      var grid = document.getElementById('compGrid');
      if (grid) grid.scrollIntoView({ block: 'start' });
    });
  }

  /* ---------------- competition / levels ---------------- */
  function levelRow(comp, level, index, levelIds, best) {
    var pass = settings().passMark;
    var unlocked = Core.isUnlocked(index, best, levelIds, pass);
    var b = best[level.id];
    var html = '<div class="level' + (unlocked ? '' : ' locked') + '">' +
      '<div class="num">' + (unlocked ? num(index + 1) : '🔒') + '</div>' +
      '<div class="info"><h3>' + esc(level.title) + '</h3>' +
      (level.subtitle ? '<p>' + esc(level.subtitle) + '</p>' : '') +
      (level.questionCount ? '<p>' + cnt(level.questionCount, 'question') + ' في هذا المستوى</p>' : '') +
      (typeof b === 'number' ? '<p class="best">أفضل نتيجة: ' + num(b) + '٪ — ' + esc(Core.gradeFor(b)) + '</p>' : '') +
      '</div>';
    if (unlocked) {
      html += '<a class="btn" href="#/play/' + esc(comp.slug) + '/' + encodeURIComponent(level.id) + '">' +
        (comp.hasLessons
          ? (typeof b === 'number' ? 'الشرح واللعب من جديد' : 'الشرح ثم الجولة')
          : (typeof b === 'number' ? 'العب من جديد' : 'ابدأ الجولة')) + '</a>';
    } else {
      html += '<span class="muted">اجتز المستوى السابق بنسبة ' + num(pass) + '٪ ليُفتح</span>';
    }
    return html + '</div>';
  }

  function viewComp(slug) {
    var comp = compBySlug(slug);
    if (!comp) { app.innerHTML = '<p class="error">المسابقة غير موجودة.</p>'; return; }
    var user = Store.currentUser();
    var best = user ? Store.bestByLevel(user, slug) : {};
    var head = '<h2>' + esc(comp.icon) + ' ' + esc(comp.name) + '</h2>' +
      (comp.hasLessons
        ? '<p class="panel center">شرح وتدريب: اقرأ دروس القاعدة أولاً، ثم أجب؛ ويمكنك مراجعة الشرح أثناء الجولة.</p>' : '') +
      '<p class="muted">' + cnt(comp.questions, 'question') + ' · ' + cnt(comp.levelsCount, 'level') + ' · ' +
      'حد النجاح ' + num(settings().passMark) + '٪ · الجولة ' + cnt(settings().roundSize, 'question') + '</p>' +
      preRoundNotice(user);
    if (comp.type === 'quran') {
      app.innerHTML = head + '<p class="loading">جارٍ تحميل محطات القرآن الكريم…</p>';
      Store.loadQuranManifest().then(function (man) {
        var html = head + '<p>ركّز على التسميع: ستُخفى الخيارات حتى تطلب كشفها بعد محاولتك، ' +
          'ويمكنك إعادة المحاولة. تُحمَّل أسئلة المحطة المختارة فقط.</p>';
        man.tracks.slice().sort(function (a, b) { return a.trackOrder - b.trackOrder; })
          .forEach(function (track) {
            var levels = man.levels.filter(function (l) { return l.trackId === track.id; })
              .sort(function (a, b) { return a.stageOrder - b.stageOrder; });
            var ids = levels.map(function (l) { return l.id; });
            html += '<h3>' + esc(track.title) + '</h3><p class="muted">' + esc(track.subtitle || '') + '</p>' +
              '<div class="level-list">' + levels.map(function (l, i) {
                return levelRow(comp, l, i, ids, best);
              }).join('') + '</div>';
          });
        app.innerHTML = html;
      }).catch(showError);
    } else {
      var levels = comp.levels || [];
      var ids = levels.map(function (l) { return l.id; });
      app.innerHTML = head + '<div class="level-list">' + levels.map(function (l, i) {
        return levelRow(comp, l, i, ids, best);
      }).join('') + '</div>';
    }
  }

  /* ---------------- quiz round ---------------- */
  var round = null;
  function viewPlay(slug, levelId) {
    var comp = compBySlug(slug);
    if (!comp) { app.innerHTML = '<p class="error">المسابقة غير موجودة.</p>'; return; }
    app.innerHTML = '<p class="loading">جارٍ تجهيز الجولة…</p>';
    var load = comp.type === 'quran'
      ? Store.loadQuranManifest().then(function (man) {
          var level = man.levels.filter(function (l) { return l.id === levelId; })[0];
          if (!level) throw new Error('المحطة غير موجودة.');
          return Store.loadQuranLevel(level).then(function (qs) {
            var firsts = man.tracks.map(function (t) { return t.firstStageId; });
            return { levelTitle: level.title, questions: qs, isFirstLevel: firsts.indexOf(levelId) !== -1 };
          });
        })
      : Store.loadBank(comp).then(function (bank) {
          var level = (bank.levels || []).filter(function (l) { return l.id === levelId; })[0];
          return {
            levelTitle: level ? level.title : levelId,
            questions: bank.questions.filter(function (q) { return q.levelId === levelId; }),
            lessons: Core.lessonsForLevel(bank, levelId),
            isFirstLevel: !!(bank.levels && bank.levels[0] && bank.levels[0].id === levelId)
          };
        });
    load.then(function (data) {
      if (!data.questions.length) throw new Error('لا توجد أسئلة في هذا المستوى.');
      var user = Store.currentUser();
      /* حد تدريب الضيف: أول مستوى/محطة فقط، ولا حفظ ولا فتح ولا شهادة */
      if (!user && !data.isFirstLevel) {
        app.innerHTML = '<div class="panel center"><h2>' + esc(comp.name) + '</h2>' +
          '<p class="guest-limit-note">' + GUEST_LIMIT_TEXT + '</p>' + preRoundNotice(null) +
          '<p class="row" style="justify-content:center"><a class="btn primary" href="#/login">إنشاء ملف محلي</a>' +
          '<a class="btn" href="#/comp/' + esc(comp.slug) + '">مستويات المسابقة</a></p></div>';
        return;
      }
      function beginRound() {
        var seen = user ? Store.getSeen(user, slug, levelId) : [];
        var picked = Core.pickRound(data.questions, Math.min(settings().roundSize, data.questions.length), seen);
        round = {
          comp: comp, levelId: levelId, levelTitle: data.levelTitle, user: user,
          lessons: data.lessons || [], pool: data.questions, answers: [],
          questions: picked.map(function (q) {
            var pq = Core.prepareQuestion(q);
            pq.refId = Core.questionRefId(comp.slug, levelId, q, data.questions.indexOf(q));
            return pq;
          }),
          index: 0, correct: 0, answered: false, revealed: comp.type !== 'quran',
          timerId: null, timeLeft: 0, timerPaused: false, startedAt: Date.now()
        };
        drawQuestion();
      }
      /* بنك فيه دروس لهذا المستوى: الشرح والأمثلة أولاً، ثم زر بدء الأسئلة */
      if (data.lessons && data.lessons.length) {
        viewLessons(comp, levelId, data.levelTitle, data.lessons, data.questions.length, beginRound, user);
      } else {
        /* بيان قبل بدء الجولة بما يُحفظ ومن يراه */
        app.innerHTML = '<div class="panel center pre-round"><h2>' + esc(comp.name) + '</h2>' +
          '<p class="muted">' + esc(data.levelTitle) + ' · جولة من ' +
          cnt(Math.min(settings().roundSize, data.questions.length), 'question') + '</p>' +
          preRoundNotice(user) +
          '<p class="row" style="justify-content:center">' +
          '<button type="button" class="btn primary" id="startRoundBtn">ابدأ التدريب</button>' +
          '<a class="btn" href="#/comp/' + esc(comp.slug) + '">عودة إلى المستويات</a></p></div>';
        document.getElementById('startRoundBtn').addEventListener('click', beginRound);
      }
    }).catch(showError);
  }

  function stopTimer() { if (round && round.timerId) { clearInterval(round.timerId); round.timerId = null; } }

  function drawQuestion() {
    stopTimer();
    var s = settings();
    var q = round.questions[round.index];
    round.answered = false;
    round.revealed = round.comp.type !== 'quran' && s.showOptionsDefault;
    var pct = Math.round(round.index / round.questions.length * 100);
    var html = '<h2>' + esc(round.comp.name) + '</h2>' +
      '<p class="muted">' + esc(round.levelTitle) + '</p>' +
      '<div class="quiz-box"><div class="progress-bar"><div style="width:' + pct + '%"></div></div>' +
      '<div class="q-meta"><span>السؤال ' + num(round.index + 1) + ' من ' + num(round.questions.length) + '</span>' +
      '<span>الإجابات الصحيحة: ' + num(round.correct) + '</span>' +
      (s.timerSeconds > 0 ? '<span class="timer" id="timerBox"></span>' : '') + '</div>' +
      (round.lessons && round.lessons.length
        ? '<p class="row lessons-review-row"><button type="button" class="btn small" id="lessonsBtn">' +
          'راجع شرح القاعدة</button><span class="muted">لن تفقد جولتك، ويتوقف المؤقّت أثناء القراءة.</span></p>'
        : '') +
      '<div class="q-text">' + esc(q.question) + '</div><div id="optionsArea"></div>' +
      '<div id="feedbackArea"></div></div>';
    app.innerHTML = html;
    drawOptions();
    var lessonsBtn = document.getElementById('lessonsBtn');
    if (lessonsBtn) lessonsBtn.addEventListener('click', openLessonsOverlay);
    if (s.timerSeconds > 0) {
      round.timeLeft = s.timerSeconds;
      startQuestionTimer();
    }
  }

  function startQuestionTimer() {
    stopTimer();
    var box = document.getElementById('timerBox');
    if (!box || !round) return;
    box.textContent = 'الوقت: ' + num(Math.max(round.timeLeft, 0)) + ' ث';
    round.timerId = setInterval(function () {
      round.timeLeft--;
      box.textContent = 'الوقت: ' + num(Math.max(round.timeLeft, 0)) + ' ث';
      if (round.timeLeft <= 0) { stopTimer(); if (!round.answered) answer(-1); }
    }, 1000);
  }

  function drawOptions() {
    var q = round.questions[round.index];
    var area = document.getElementById('optionsArea');
    if (!round.revealed) {
      area.innerHTML = '<p class="muted">' +
        (round.comp.type === 'quran'
          ? 'سمّع الآية أو الإجابة في نفسك أولاً، ثم اكشف الخيارات.'
          : 'فكّر في الإجابة أولاً، ثم اكشف الخيارات.') + '</p>' +
        '<button type="button" class="btn primary" id="revealBtn">كشف الخيارات</button>';
      document.getElementById('revealBtn').addEventListener('click', function () {
        round.revealed = true; drawOptions();
      });
      return;
    }
    area.innerHTML = '<div class="options">' + q.options.map(function (opt, i) {
      return '<button type="button" class="option" data-i="' + i + '">' + esc(opt) + '</button>';
    }).join('') + '</div>';
    Array.prototype.forEach.call(area.querySelectorAll('.option'), function (btn) {
      btn.addEventListener('click', function () { answer(Number(btn.getAttribute('data-i'))); });
    });
  }


  /* ---------------- أكورديون الشرح الموحد ----------------
     نقر زر شرح يقفل أي شرح مفتوح آخر في المجموعة نفسها ويفتح
     شرح الزر المضغوط وحده، ونقره ثانية يقفله. حالة نشطة واضحة
     على الزر نفسه وسهم ونص إظهار/إخفاء وaria-expanded. */
  var accSeq = 0;
  function accItem(group, title, bodyHTML, open) {
    accSeq++;
    var pid = 'accPanel' + accSeq, bid = 'accBtn' + accSeq;
    return '<div class="acc-item' + (open ? ' open' : '') + '" data-acc-group="' + esc(group) + '">' +
      '<button type="button" class="acc-btn' + (open ? ' active' : '') + '" id="' + bid +
      '" aria-expanded="' + (open ? 'true' : 'false') + '" aria-controls="' + pid + '">' +
      '<span class="acc-title">' + esc(title) + '</span>' +
      '<span class="acc-state">' + (open ? 'إخفاء الشرح' : 'إظهار الشرح') + '</span>' +
      '<span class="acc-arrow" aria-hidden="true">' + (open ? '▲' : '▼') + '</span></button>' +
      '<div class="acc-panel" id="' + pid + '" role="region" aria-labelledby="' + bid + '"' +
      (open ? '' : ' hidden') + '>' + bodyHTML + '</div></div>';
  }
  function wireAccordion(root) {
    if (!root || root.getAttribute('data-acc-wired')) return;
    root.setAttribute('data-acc-wired', '1');
    root.addEventListener('click', function (e) {
      if (e.__accHandled) return; /* منع المعالجة المزدوجة عند تداخل الجذور */
      var btn = e.target.closest ? e.target.closest('.acc-btn') : null;
      if (!btn || !root.contains(btn)) return;
      e.__accHandled = true;
      var item = btn.parentElement;
      var group = item.getAttribute('data-acc-group');
      var wasOpen = item.classList.contains('open');
      /* اقفل كل مفتوح في المجموعة نفسها أولاً */
      Array.prototype.forEach.call(root.querySelectorAll('.acc-item.open'), function (it) {
        if (it.getAttribute('data-acc-group') !== group) return;
        it.classList.remove('open');
        var b = it.querySelector('.acc-btn'), p = it.querySelector('.acc-panel');
        if (b) { b.classList.remove('active'); b.setAttribute('aria-expanded', 'false');
          var st = b.querySelector('.acc-state'); if (st) st.textContent = 'إظهار الشرح';
          var ar = b.querySelector('.acc-arrow'); if (ar) ar.textContent = '▼'; }
        if (p) p.hidden = true;
      });
      if (!wasOpen) {
        item.classList.add('open');
        btn.classList.add('active'); btn.setAttribute('aria-expanded', 'true');
        var st2 = btn.querySelector('.acc-state'); if (st2) st2.textContent = 'إخفاء الشرح';
        var ar2 = btn.querySelector('.acc-arrow'); if (ar2) ar2.textContent = '▲';
        var panel = item.querySelector('.acc-panel');
        if (panel) panel.hidden = false;
        /* مرّر الشرح المفتوح لموضع ظاهر بهدوء دون قفز مزعج */
        var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        try { btn.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' }); } catch (err) { /* تجاهل */ }
      }
    });
  }


  /* ---------------- بلّغ عن سؤال ----------------
     برقم سؤال ثابت، وسبب وتصحيح مقترح، وحفظ محلي ونسخ وإرسال
     واتساب لمركز المبتكرون باختيار المستخدم فقط، دون بيانات زائدة
     (لا اسم ولا نتيجة ولا منطقة). */
  var reportSeq = 0;
  function reportText(ctx, reason, correction) {
    return 'بلاغ عن سؤال في منصة نور الإيمان والمعرفة\n' +
      'المسابقة: ' + ctx.compName + '\nالمستوى: ' + ctx.levelTitle +
      '\nرقم السؤال: ' + ctx.refId + '\nالسبب: ' + reason +
      (correction ? '\nالتصحيح المقترح: ' + correction : '');
  }
  function reportHTML(ctx) {
    reportSeq++;
    var id = 'report' + reportSeq;
    return '<div class="question-report" data-report data-comp="' + esc(ctx.compName) +
      '" data-level="' + esc(ctx.levelTitle) + '" data-ref="' + esc(ctx.refId) + '">' +
      '<p class="muted">رقم السؤال الثابت: <strong dir="ltr">' + esc(ctx.refId) + '</strong></p>' +
      '<button type="button" class="btn small report-toggle" aria-expanded="false" aria-controls="' + id + '">بلّغ عن سؤال</button>' +
      '<div class="report-form" id="' + id + '" hidden>' +
      '<div class="field"><label class="path-label" for="' + id + 'Reason">سبب البلاغ</label>' +
      '<select id="' + id + 'Reason" class="report-reason">' +
      '<option>إجابة صحيحة أخرى</option><option>خطأ في نص السؤال أو الخيارات</option>' +
      '<option>مرجع غير دقيق</option><option>شرح غير واضح</option><option>سبب آخر</option>' +
      '</select></div>' +
      '<div class="field"><label class="path-label" for="' + id + 'Fix">التصحيح المقترح (اختياري)</label>' +
      '<textarea id="' + id + 'Fix" class="report-fix" rows="3" placeholder="اكتب التصحيح الذي تقترحه"></textarea></div>' +
      '<p class="muted">يُحفظ البلاغ على جهازك فقط، ولا يُرسل شيء إلا إن ضغطت زر واتساب بنفسك. ' +
      'لا يتضمن البلاغ اسمك ولا نتيجتك ولا منطقتك.</p>' +
      '<p class="row"><button type="button" class="btn small report-save">حفظ البلاغ محلياً</button>' +
      '<button type="button" class="btn small report-copy">نسخ البلاغ</button>' +
      '<a class="btn small report-whatsapp" target="_blank" rel="noopener" href="https://wa.me/201152673101">إرسال واتساب لمركز المبتكرون</a></p>' +
      '<p class="report-status ok" aria-live="polite"></p></div></div>';
  }
  function wireReports(root) {
    if (!root) return;
    Array.prototype.forEach.call(root.querySelectorAll('[data-report]'), function (box) {
      if (box.getAttribute('data-wired')) return;
      box.setAttribute('data-wired', '1');
      var ctx = { compName: box.getAttribute('data-comp'), levelTitle: box.getAttribute('data-level'),
        refId: box.getAttribute('data-ref') };
      var form = box.querySelector('.report-form');
      var reason = box.querySelector('.report-reason');
      var fix = box.querySelector('.report-fix');
      var wa = box.querySelector('.report-whatsapp');
      var status = box.querySelector('.report-status');
      function currentText() { return reportText(ctx, reason.value, fix.value.trim()); }
      function refreshWa() {
        wa.href = 'https://wa.me/201152673101?text=' + encodeURIComponent(currentText());
      }
      box.querySelector('.report-toggle').addEventListener('click', function () {
        form.hidden = !form.hidden;
        this.setAttribute('aria-expanded', form.hidden ? 'false' : 'true');
        refreshWa();
      });
      reason.addEventListener('change', refreshWa);
      fix.addEventListener('input', refreshWa);
      box.querySelector('.report-save').addEventListener('click', function () {
        try {
          var list = JSON.parse(localStorage.getItem('nurquiz:question-reports') || '[]');
          list.push({ compName: ctx.compName, levelTitle: ctx.levelTitle, refId: ctx.refId,
            reason: reason.value, correction: fix.value.trim(), at: new Date().toISOString() });
          localStorage.setItem('nurquiz:question-reports', JSON.stringify(list));
          status.textContent = 'حُفظ البلاغ على جهازك فقط.';
        } catch (e) { status.textContent = 'تعذّر الحفظ المحلي في هذا المتصفح.'; }
      });
      box.querySelector('.report-copy').addEventListener('click', function () {
        var text = currentText();
        function done() { status.textContent = 'نُسخ البلاغ، الصقه أين تشاء.'; }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(function () { status.textContent = text; });
        } else status.textContent = text;
      });
      refreshWa();
    });
  }

  /* شرح إجابة مفيد من بيانات السؤال نفسه: لماذا صحيحة، ومقارنة
     البدائل، والقاعدة/الفائدة، والمصدر — بلا اختلاق حقائق جديدة. */
  function explanationHTML(q, choice, isCorrect) {
    var correct = q.options[q.answerIndex];
    var chosen = choice >= 0 ? q.options[choice] : null;
    var why = '<p><strong>الإجابة الصحيحة:</strong> «' + esc(correct) + '»</p>' +
      (q.explanation ? '<p>' + esc(q.explanation) + '</p>'
        : '<p>هذه هي الإجابة المطابقة لما يطلبه السؤال في موضوع «' + esc(q.topic || round.levelTitle) + '».</p>') +
      (chosen && !isCorrect
        ? '<p><strong>إجابتك:</strong> «' + esc(chosen) + '» — لا تطابق المطلوب هنا؛ قارنها بالإجابة الصحيحة ولاحظ الفرق الدقيق بينهما، فهو موضع التعلم في هذا السؤال.</p>'
        : (isCorrect ? '<p>أصبت لأن اختيارك يطابق المطلوب تماماً؛ ثبّت السبب في ذهنك قبل الانتقال، فتكرار السبب هو ما يحوّل الإجابة الصحيحة إلى معرفة راسخة.</p>' : ''));
    var compare = '<ul class="acc-compare">' + q.options.map(function (opt, i) {
      var mark = i === q.answerIndex ? '✓ الصحيحة' : (i === choice ? '✗ اختيارك' : '✗ ليست المطلوبة');
      var cls = i === q.answerIndex ? 'ok' : (i === choice ? 'bad' : '');
      return '<li class="' + cls + '"><strong>' + mark + ':</strong> ' + esc(opt) + '</li>';
    }).join('') + '</ul>' +
      '<p class="muted">عند مراجعة سؤال مشابه، استبعد أولاً ما لا يطابق المطلوب، ثم قارن بين الباقي بالفرق الدقيق الذي بيّنه الشرح أعلاه.</p>';
    var lesson = (round.lessons || []).filter(function (l) { return l.id === q.lessonId; })[0] ||
      (round.lessons || [])[0];
    var rule = (q.topic ? '<p><strong>الموضوع:</strong> ' + esc(q.topic) + '</p>' : '') +
      '<p><strong>القاعدة / الفائدة:</strong> ' +
      esc(q.explanation || ('ثبّت إجابة هذا السؤال في موضوع «' + (q.topic || round.levelTitle) + '» واربطها بمرجعها أدناه.')) + '</p>' +
      (lesson ? '<p>هذا السؤال من درس «' + esc(lesson.title) + '»؛ راجع شرحه وأمثلته من زر «راجع شرح القاعدة» أعلى السؤال، ثم أعد حل سؤال مشابه لتثبيت القاعدة.</p>' : '') +
      '<p><strong>خطأ شائع يُتجنب:</strong> اختيار أول إجابة تبدو مألوفة دون قراءة السؤال كاملاً ومقارنة البدائل؛ اقرأ المطلوب بدقة، ثم استبعد، ثم اختر.</p>';
    var detail = Core.referenceDetail(q);
    var source = (detail.length
        ? '<ul class="reference-detail">' + detail.map(function (d) {
            return '<li><strong>' + esc(d.label) + ':</strong> ' + esc(d.text) + '</li>';
          }).join('') + '</ul>'
        : '<p>لا مرجع مفصّلاً في بيانات هذا السؤال؛ مصادر مسابقة «' + esc(round.comp.name) +
          '» في صفحة <a href="#/sources">المصادر</a>.</p>') +
      (q.sourceUrl ? '<p><strong>المصدر:</strong> <a href="' + esc(q.sourceUrl) + '" target="_blank" rel="noopener">' + esc(q.sourceUrl) + '</a></p>' : '') +
      '<p class="muted">تنبيه: الشرح تعليمي موجز؛ في مسائل الدين ارجع إلى المصحف والكتب الموثوقة وأهل العلم، ولا يُبنى حكم أو فتوى على سؤال مسابقة.</p>' +
      reportHTML({ compName: round.comp.name, levelTitle: round.levelTitle, refId: q.refId || q.id || '' });
    return '<div class="acc-group" data-acc-root>' +
      accItem('explain', 'لماذا هذه الإجابة صحيحة؟', why, true) +
      accItem('explain', 'مقارنة البدائل: لماذا ليست البقية؟', compare, false) +
      accItem('explain', 'القاعدة والفائدة المستفادة', rule, false) +
      accItem('explain', 'المصدر والمرجع', source, false) +
      '</div>';
  }

  function answer(choice) {
    if (round.answered) return;
    round.answered = true;
    stopTimer();
    if (!round.revealed) { round.revealed = true; drawOptions(); }
    var q = round.questions[round.index];
    var isCorrect = choice === q.answerIndex;
    if (isCorrect) round.correct++;
    if (!round.answers[round.index]) {
      round.answers[round.index] = { q: q, choice: choice, isCorrect: isCorrect };
    }
    Array.prototype.forEach.call(document.querySelectorAll('.option'), function (btn, i) {
      btn.disabled = true;
      if (i === q.answerIndex) btn.classList.add('correct');
      else if (i === choice) btn.classList.add('wrong');
    });
    var last = round.index === round.questions.length - 1;
    var fb = '<div class="feedback' + (isCorrect ? '' : ' bad') + '">' +
      '<p><strong>' + (isCorrect ? 'أحسنت، إجابة صحيحة.' :
        (choice === -1 ? 'انتهى الوقت. الإجابة الصحيحة مظللة بالأخضر.' : 'ليست الإجابة الصحيحة، والصحيحة مظللة بالأخضر.')) + '</strong></p>' +
      explanationHTML(q, choice, isCorrect) +
      '<p class="row"><button type="button" class="btn primary" id="nextBtn">' +
      (last ? 'عرض النتيجة' : 'السؤال التالي') + '</button>' +
      (round.comp.type === 'quran' && !isCorrect
        ? '<button type="button" class="btn" id="retryBtn">إعادة محاولة التسميع</button>' : '') +
      '</p></div>';
    document.getElementById('feedbackArea').innerHTML = fb;
    wireAccordion(document.getElementById('feedbackArea'));
    wireReports(document.getElementById('feedbackArea'));
    document.getElementById('nextBtn').addEventListener('click', function () {
      if (last) finishRound();
      else { round.index++; drawQuestion(); }
    });
    var retry = document.getElementById('retryBtn');
    if (retry) retry.addEventListener('click', function () {
      /* Re-attempt the same question for memorisation; score already recorded. */
      round.answered = false; round.revealed = false;
      document.getElementById('feedbackArea').innerHTML = '';
      drawOptions();
    });
  }

  /* مراجعة أخطاء الجولة: ذاكرة جلسة فقط (للضيف والملف معاً)، بلا حفظ دائم */
  var lastReview = null;
  function saveReviewForSession(review) {
    lastReview = review;
    try { sessionStorage.setItem('nurquiz:last-review', JSON.stringify(review)); } catch (e) { /* الذاكرة تكفي */ }
  }
  function loadReview() {
    if (lastReview) return lastReview;
    try { return JSON.parse(sessionStorage.getItem('nurquiz:last-review') || 'null'); }
    catch (e) { return null; }
  }
  function viewReview() {
    var review = loadReview();
    if (!review) {
      app.innerHTML = '<div class="panel center"><h2>مراجعة أخطائي</h2>' +
        '<p>لا جولة في ذاكرة هذه الجلسة بعد. العب جولة تدريبية أولاً، ثم عد لمراجعة أخطائها هنا.</p>' +
        '<p><a class="btn primary" href="#/">اختر مسابقة وابدأ التدريب</a></p></div>';
      return;
    }
    var mistakes = review.answers.filter(function (a) { return a && !a.isCorrect; });
    var html = '<h2>مراجعة أخطائي</h2><p class="muted">' + esc(review.compName) + ' · ' +
      esc(review.levelTitle) + ' — مراجعة من ذاكرة جلسة التصفح فقط، لا تُحفظ دائماً ولا يراها غيرك.</p>';
    if (!mistakes.length) {
      html += '<div class="panel center"><p class="ok">لا أخطاء في هذه الجولة، أحسنت. واصل التدريب في مستوى آخر.</p>' +
        '<p><a class="btn primary" href="#/comp/' + esc(review.compSlug) + '">مستويات المسابقة</a></p></div>';
      app.innerHTML = html; return;
    }
    html += Core.groupMistakes(mistakes).map(function (g) {
      return '<section class="panel mistake-group"><h3>' + esc(g.topic) + ' — ' +
        cnt(g.items.length, 'question') + '</h3>' + g.items.map(function (a) {
          var q = a.q;
          var sim = a.similar;
          return '<article class="mistake-item"><p class="q-text">' + esc(q.question) + '</p>' +
            '<p class="muted">رقم السؤال الثابت: <strong dir="ltr">' + esc(q.refId || q.id || '') + '</strong></p>' +
            '<p>' + (a.choice >= 0
              ? '<span class="error">إجابتك: ' + esc(q.options[a.choice]) + '</span><br>' : '<span class="error">لم تُجب في الوقت.</span><br>') +
            '<span class="ok"><strong>الإجابة الصحيحة:</strong> ' + esc(q.options[q.answerIndex]) + '</span></p>' +
            (q.explanation ? '<p>' + esc(q.explanation) + '</p>' : '') +
            (Core.referenceDetail(q).length
              ? '<ul class="reference-detail">' + Core.referenceDetail(q).map(function (d) {
                  return '<li><strong>' + esc(d.label) + ':</strong> ' + esc(d.text) + '</li>';
                }).join('') + '</ul>' : '') +
            (sim
              ? '<div class="similar-exercise"><p><strong>تمرين مشابه:</strong> ' + esc(sim.question) + '</p>' +
                '<ol class="similar-options">' + sim.options.map(function (o) {
                  return '<li>' + esc(o) + '</li>';
                }).join('') + '</ol>' +
                '<button type="button" class="btn small similar-reveal">اكشف إجابة التمرين</button>' +
                '<p class="similar-answer ok" hidden><strong>الإجابة:</strong> ' +
                esc(sim.options[sim.answerIndex]) +
                (sim.explanation ? ' — ' + esc(sim.explanation) : '') + '</p></div>'
              : '<p class="muted">لا تمرين مشابهاً متاحاً من الموضوع نفسه في هذا المستوى.</p>') +
            reportHTML({ compName: review.compName, levelTitle: review.levelTitle, refId: q.refId || q.id || '' }) +
            '</article>';
        }).join('') + '</section>';
    }).join('') +
      '<p class="row"><a class="btn primary" href="#/play/' + esc(review.compSlug) + '/' +
      encodeURIComponent(review.levelId) + '">جولة تدريبية جديدة</a>' +
      '<a class="btn" href="#/comp/' + esc(review.compSlug) + '">مستويات المسابقة</a>' +
      '<a class="btn" href="#/">كل المسابقات</a></p>';
    app.innerHTML = html;
    wireReports(app);
    Array.prototype.forEach.call(app.querySelectorAll('.similar-reveal'), function (btn) {
      btn.addEventListener('click', function () {
        var ans = btn.parentElement.querySelector('.similar-answer');
        if (ans) ans.hidden = false;
        btn.hidden = true;
      });
    });
  }

  function finishRound() {
    var total = round.questions.length;
    var percent = Core.percentOf(round.correct, total);
    var pass = settings().passMark;
    var passed = percent >= pass;
    var isGuest = !round.user;
    var cert = null;
    /* مراجعة الأخطاء بذاكرة جلسة، مع تمرين مشابه لكل خطأ */
    var roundIds = round.questions.map(function (q) { return q.id; });
    saveReviewForSession({
      compSlug: round.comp.slug, compName: round.comp.name,
      levelId: round.levelId, levelTitle: round.levelTitle,
      answers: round.answers.filter(Boolean).map(function (a) {
        var sim = a.isCorrect ? null : Core.similarQuestion(round.pool, a.q, roundIds);
        return { q: a.q, choice: a.choice, isCorrect: a.isCorrect,
          similar: sim ? Core.prepareQuestion(sim) : null };
      })
    });
    if (round.user) {
      Store.saveRoundResult(round.user, {
        comp: round.comp.slug, compName: round.comp.name, levelId: round.levelId,
        levelTitle: round.levelTitle, correct: round.correct, total: total,
        percent: percent, at: Date.now()
      });
      Store.markSeen(round.user, round.comp.slug, round.levelId, roundIds);
      if (passed) {
        cert = Store.addCertificate(round.user, {
          code: Core.makeVerifyCode(), comp: round.comp.slug, compName: round.comp.name,
          levelId: round.levelId, levelTitle: round.levelTitle, percent: percent,
          grade: Core.gradeFor(percent), date: new Date().toISOString().slice(0, 10)
        });
      }
    }
    /* مشاركة تحدٍّ للضيف: سؤال بلا جواب ورابط مباشر، بلا اسم ولا درجة */
    var challengeQ = round.questions[0];
    var challengeUrl = location.origin + location.pathname + '#/comp/' + round.comp.slug;
    var challengeText = 'تحدٍّ من منصة نور الإيمان والمعرفة — ' + round.comp.name + '\n' +
      challengeQ.question + '\n' +
      challengeQ.options.map(function (o, i) { return (i + 1) + '. ' + o; }).join('\n') +
      '\nجرّب بنفسك: ' + challengeUrl;
    var verdict;
    if (isGuest) {
      verdict = '<p class="' + (passed ? 'ok' : 'error') + '">' +
        (passed ? 'أحسنت، بلغت حد النجاح (' + num(pass) + '٪) في هذه الجولة التدريبية.'
                : 'لم تبلغ حد النجاح (' + num(pass) + '٪) بعد. راجع أخطاءك وحاول من جديد.') + '</p>' +
        '<p class="guest-limit-note">' + GUEST_LIMIT_TEXT + '</p>' +
        '<p class="muted">للحفظ وفتح المستويات التالية وشهادة تدريب محلية، أنشئ ' +
        '<a href="#/login">ملفاً محلياً على هذا الجهاز</a>.</p>';
    } else {
      verdict = '<p class="' + (passed ? 'ok' : 'error') + '">' +
        (passed ? 'مبارك! اجتزت المستوى بتقدير: ' + esc(Core.gradeFor(percent)) + '، وفُتح لك المستوى التالي إن وجد.'
                : 'لم تبلغ حد النجاح (' + num(pass) + '٪) بعد. راجع أخطاءك وحاول من جديد.') + '</p>';
    }
    app.innerHTML = '<div class="panel center result-panel"><h2>نتيجة الجولة</h2>' +
      '<p class="muted">' + esc(round.comp.name) + ' · ' + esc(round.levelTitle) + '</p>' +
      '<div class="result-score">' + num(percent) + '٪</div>' +
      '<p>أجبت عن ' + num(round.correct) + ' من ' + cnt(total, 'question') + ' إجابة صحيحة.</p>' +
      verdict +
      '<p class="row" style="justify-content:center">' +
      '<a class="btn primary" href="#/review">مراجعة أخطائي</a>' +
      '<a class="btn" href="#/play/' + esc(round.comp.slug) + '/' + encodeURIComponent(round.levelId) + '">جولة جديدة</a>' +
      '<a class="btn" href="#/comp/' + esc(round.comp.slug) + '">مستويات المسابقة</a>' +
      (cert ? '<a class="btn primary" href="#/cert/' + esc(cert.code) + '">عرض شهادة التدريب المحلية</a>' : '') +
      '<a class="btn" href="#/">كل المسابقات</a></p>' +
      (isGuest
        ? '<section class="challenge-share"><h3>شارك تحدّياً</h3>' +
          '<p class="muted">سؤال واحد بلا جواب ورابط مباشر للمسابقة، بلا اسمك ولا درجتك.</p>' +
          '<div class="challenge-card"><p><strong>' + esc(round.comp.name) + '</strong></p>' +
          '<p>' + esc(challengeQ.question) + '</p><ol>' +
          challengeQ.options.map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') +
          '</ol><p dir="ltr">' + esc(challengeUrl) + '</p></div>' +
          '<p class="row" style="justify-content:center">' +
          '<button type="button" class="btn" id="challengeCopy">نسخ التحدي</button>' +
          '<button type="button" class="btn" id="challengeShare">مشاركة التحدي</button></p>' +
          '<p class="challenge-status ok" aria-live="polite"></p></section>'
        : '') +
      '</div>';
    if (isGuest) {
      var status = app.querySelector('.challenge-status');
      document.getElementById('challengeCopy').addEventListener('click', function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(challengeText)
            .then(function () { status.textContent = 'نُسخ التحدي، الصقه أين تشاء.'; })
            .catch(function () { status.textContent = challengeText; });
        } else status.textContent = challengeText;
      });
      document.getElementById('challengeShare').addEventListener('click', function () {
        if (navigator.share) {
          navigator.share({ title: 'تحدٍّ من نور الإيمان والمعرفة', text: challengeText, url: challengeUrl })
            .catch(function () { /* ألغى المستخدم المشاركة */ });
        } else if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(challengeText)
            .then(function () { status.textContent = 'لا مشاركة ويب في هذا المتصفح، فنُسخ التحدي بدلاً منها.'; })
            .catch(function () { status.textContent = challengeText; });
        } else status.textContent = challengeText;
      });
    }
    round = null;
  }

  /* ---------------- login / register ---------------- */
  function viewLogin() {
    app.innerHTML = '<div class="panel" style="max-width:520px;margin-inline:auto">' +
      '<h2>ملف المتسابق' + localBadge() + '</h2>' +
      '<p class="muted">ملفك ونتائجك وشهاداتك تُحفظ على هذا الجهاز فقط في هذه النسخة، ' +
      'ولا يراها أحد غير من يستخدم هذا الجهاز، وكلمة المرور تُحفظ كبصمة مملّحة لا بصيغتها الأصلية. ' +
      'استخدم اسماً مستعاراً إن شئت، ولا سيما للأطفال. تفاصيل ما يُجمع في <a href="#/privacy">صفحة الخصوصية</a>.</p>' +
      '<form id="loginForm"><div class="field"><label for="nameInput">الاسم</label>' +
      '<input id="nameInput" required autocomplete="username"></div>' +
      '<div class="field"><label for="passInput">كلمة المرور</label>' +
      '<input id="passInput" type="password" required autocomplete="current-password"></div>' +
      '<p class="error" id="loginError" hidden></p>' +
      '<p class="row"><button type="submit" class="btn primary" data-mode="login">تسجيل الدخول</button>' +
      '<button type="submit" class="btn" data-mode="register">إنشاء ملف جديد</button></p></form></div>';
    var mode = 'login';
    Array.prototype.forEach.call(document.querySelectorAll('#loginForm button[type=submit]'), function (b) {
      b.addEventListener('click', function () { mode = b.getAttribute('data-mode'); });
    });
    document.getElementById('loginForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('nameInput').value;
      var pass = document.getElementById('passInput').value;
      var job = mode === 'register' ? Store.register(name, pass) : Store.login(name, pass);
      job.then(function () {
          /* تقليل ربط الاسم بسجل الزيارات: لا نمرّر الاسم إلى سجل الزوار */
          try { localStorage.removeItem('noureleman:visitor-name'); } catch (e) { /* ignore */ }
          renderNav(); location.hash = '#/dashboard';
        })
        .catch(function (err) {
          var box = document.getElementById('loginError');
          box.hidden = false; box.textContent = err.message;
        });
    });
  }

  /* ---------------- dashboard ---------------- */
  function viewDashboard() {
    var user = requireUser(); if (!user) return;
    var p = Store.getProgress(user);
    var pass = settings().passMark;
    var totalQ = 0, totalCorrect = 0, best = 0;
    p.rounds.forEach(function (r) {
      totalQ += r.total; totalCorrect += r.correct;
      if (r.percent > best) best = r.percent;
    });
    var passedKeys = Object.keys(p.best).filter(function (k) { return p.best[k] >= pass; });
    var certs = Store.getCertificates(user);
    var html = '<h2>ملفي' + localBadge() + ': ' + esc(user) + '</h2>' +
      '<p class="muted">تقدمك وشهاداتك على هذا الجهاز فقط، ولا يراها غير من يستخدمه.</p>' +
      '<div class="stats-strip">' +
      '<div class="stat-chip"><b>' + num(p.rounds.length) + '</b>' + cntWord(p.rounds.length, 'round') + '</div>' +
      '<div class="stat-chip"><b>' + num(totalQ ? Math.round(totalCorrect / totalQ * 100) : 0) + '٪</b>الدقة</div>' +
      '<div class="stat-chip"><b>' + num(best) + '٪</b>أفضل نتيجة</div>' +
      '<div class="stat-chip"><b>' + num(passedKeys.length) + '</b>' + cntWord(passedKeys.length, 'level') + ' مجتاز</div>' +
      '<div class="stat-chip"><b>' + num(certs.length) + '</b>' + cntWord(certs.length, 'certificate') + '</div></div>';
    if (p.rounds.length) {
      html += '<div class="panel"><h3>أحدث الجولات</h3><table><thead><tr>' +
        '<th>المسابقة</th><th>المستوى</th><th>النتيجة</th><th>التاريخ</th></tr></thead><tbody>' +
        p.rounds.slice(-10).reverse().map(function (r) {
          return '<tr><td>' + esc(r.compName || r.comp) + '</td><td>' + esc(r.levelTitle) + '</td>' +
            '<td>' + num(r.percent) + '٪ (' + num(r.correct) + '/' + num(r.total) + ')</td>' +
            '<td>' + esc(new Date(r.at).toLocaleDateString('ar-EG')) + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    } else {
      html += '<p class="panel">لم تلعب أي جولة بعد. <a href="#/">اختر مسابقة وابدأ</a>.</p>';
    }
    if (certs.length) {
      html += '<div class="panel"><h3>شهادات التدريب المحلية</h3><table><thead><tr>' +
        '<th>المسابقة</th><th>المستوى</th><th>النتيجة</th><th>التقدير</th><th></th></tr></thead><tbody>' +
        certs.map(function (c) {
          return '<tr><td>' + esc(c.compName) + '</td><td>' + esc(c.levelTitle) + '</td>' +
            '<td>' + num(c.percent) + '٪</td><td>' + esc(c.grade) + '</td>' +
            '<td><a class="btn small" href="#/cert/' + esc(c.code) + '">عرض وطباعة</a></td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    html += '<p class="row"><a class="btn" href="#/review">مراجعة أخطائي</a>' +
      '<a class="btn" href="#/verify">التحقق من شهادة</a>' +
      '<button type="button" class="btn" id="logoutBtn">تسجيل الخروج</button></p>';
    app.innerHTML = html;
    document.getElementById('logoutBtn').addEventListener('click', function () {
      Store.logout(); renderNav(); location.hash = '#/';
    });
  }

  /* ---------------- leaderboard ---------------- */
  function viewLeaderboard() {
    if (!settings().leaderboardVisible) {
      app.innerHTML = '<p class="panel">لوحة الصدارة مخفية حالياً من إعدادات الإدارة.</p>'; return;
    }
    var rows = Store.getLeaderboard();
    app.innerHTML = '<h2>لوحة الصدارة' + localBadge() + '</h2><p class="muted">ترتيب ملفات هذا الجهاز فقط؛ ' +
      'لا تُنشر أسماء أو نتائج خارج جهازك، ولا سيما أسماء الأطفال ونتائجهم.</p>' +
      (rows.length
        ? '<div class="panel"><table><thead><tr><th>#</th><th>المتسابق</th><th>مستويات مجتازة</th>' +
          '<th>الدقة</th><th>أفضل نتيجة</th><th>جولات</th></tr></thead><tbody>' +
          rows.map(function (r, i) {
            return '<tr><td>' + num(i + 1) + '</td><td>' + esc(r.name) + '</td><td>' + num(r.passedLevels) +
              '</td><td>' + num(r.accuracy) + '٪</td><td>' + num(r.best) + '٪</td><td>' + num(r.rounds) + '</td></tr>';
          }).join('') + '</tbody></table></div>'
        : '<p class="panel">لا توجد ملفات متسابقين على هذا الجهاز بعد.</p>');
  }


  /* ---------------- الخصوصية ----------------
     وصف دقيق لما تجمعه ملفات العداد وسجل الزيارات فعلاً
     (js/visitor-counter.js وjs/visitor-log.js، قراءة وفحص). */
  function privacyHTML() {
    return '<section class="panel privacy-panel" id="privacy"><h2>الخصوصية: ما يُجمع، ولماذا، ومن يراه</h2>' +
      '<h3>جولة الضيف والملف المحلي</h3>' +
      '<p>جولة الضيف في ذاكرة جلسة التصفح فقط وتزول بإغلاقها: لا تُحفظ نتيجتها ولا تفتح مستوى ولا تصدر شهادة. ' +
      'الملف المحلي ونتائجه وشهاداته على هذا الجهاز فقط، ولا يراها أحد غير من يستخدم هذا الجهاز، ' +
      'ولا تُرفع إلى خادم في هذه النسخة. مراجعة الأخطاء وبلاغات الأسئلة المحفوظة محلية أيضاً على جهازك.</p>' +
      '<h3>عداد الزوار وسجل الزيارات</h3>' +
      '<p>يُعدّ كل متصفح مرة واحدة في جلسة التصفح عبر خدمة عدّ خارجية (Abacus) تزيد رقماً إجمالياً فقط. ' +
      'ويُسجَّل مرة واحدة في الجلسة سجل زيارة للإدارة فيه: وقت الزيارة، والدولة والمنطقة/المحافظة والمدينة ' +
      '<strong>بتقدير تقريبي</strong> من عنوان الاتصال عبر خدمتي ipwho.is ثم ipapi.co بديلاً، ولغة المتصفح، ' +
      'ونوع الجهاز (هاتف/لوحي/كمبيوتر)، ومسار الصفحة. عنوان IP نفسه لا يُحفظ في سجل الزيارة، ' +
      'وإن كانت خدمتا التقدير تستقبلانه تقنياً لإجراء التقدير كما في أي طلب ويب. ' +
      'يُحفظ السجل حالياً في عقدة مستقلة بقاعدة بيانات Firebase خاصة بمنصة مدينة نصر مؤقتاً حتى يُربط ' +
      'Firebase خاص بهذه المنصة، ويراه مشرف المنصة لغرض إحصاء الزيارات وتحسين الخدمة فقط.</p>' +
      '<p><strong>الاسم:</strong> لا نمرّر اسم ملفك المحلي إلى سجل الزيارات من واجهة المنصة. ' +
      'ولا يُربط اسم المتسابق بسجل الزيارات، ويُمسح أي اسم محفوظ من تسجيل سابق؛ ' +
      'لذلك ننصح باسم مستعار، ولا سيما للأطفال، وبطلب حذف أي سجل يخصك من الإدارة.</p>' +
      '<h3>المدة والحذف</h3>' +
      '<p>لا حذف تلقائياً مجدولاً لسجل الزيارات حالياً؛ تبقى السجلات حتى يحذفها المشرف يدوياً. ' +
      'لطلب حذف سجل زيارة أو تصحيحه تواصل مع مركز المبتكرون واتساب <span dir="ltr">01152673101</span> ' +
      'أو بريد <a href="mailto:mobtker@gmail.com">mobtker@gmail.com</a>، واذكر وقت الزيارة التقريبي والدولة/المنطقة. ' +
      'بيانات جهازك المحلية تحذفها أنت من إعدادات المتصفح (بيانات الموقع) في أي وقت.</p>' +
      '<h3>الأطفال والشهادات</h3>' +
      '<p>لا تنشر المنصة أسماء الأطفال أو صورهم أو نتائجهم؛ الصدارة والتحقق والملف محلية على الجهاز، ' +
      'ويُنصح باسم مستعار للطفل ومتابعة ولي الأمر. ' +
      'الشهادة الصادرة <strong>شهادة تدريب محلية</strong> تعليمية من المسابقة ومركز المبتكرون، ' +
      'وليست اعتماداً رسمياً حكومياً أو أكاديمياً، والتحقق منها يكون على جهاز إصدارها.</p>' +
      '<h3>خدمات خارجية أخرى</h3>' +
      '<p>تشغيل إذاعة القرآن أو تلاوات المصحف المعلم يتصل بمصادر صوت خارجية، فتصلها بيانات الاتصال المعتادة ' +
      'لأي طلب ويب. وإرسال بلاغ سؤال عبر واتساب اختياري بضغطك الزر، ويتضمن رقم السؤال وسببه وتصحيحك فقط.</p></section>';
  }
  function viewPrivacy() { app.innerHTML = privacyHTML(); }

  /* ---------------- sources ---------------- */
  function viewSources() {
    app.innerHTML = privacyHTML() + '<h2>المصادر والتراخيص والتنبيهات</h2>' +
      '<p class="muted">حُفظت المصادر والتراخيص والتنبيهات كما وردت في ملفات البنوك الأصلية.</p>' +
      catalog.competitions.map(function (c) {
        var html = '<div class="panel"><h3>' + esc(c.icon) + ' ' + esc(c.name) + '</h3>';
        if (c.notice) html += '<p>' + esc(c.notice) + '</p>';
        if (c.sources && c.sources.length) {
          html += '<ul>' + c.sources.map(function (s) {
            return '<li>' + esc(s.title || s.name || '') +
              (s.url ? ' — <a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.url) + '</a>' : '') + '</li>';
          }).join('') + '</ul>';
        }
        if (c.licenses && c.licenses.length) {
          html += '<p class="muted">التراخيص: ' + c.licenses.map(function (l) {
            return esc(typeof l === 'string' ? l : (l.name || l.title || JSON.stringify(l)));
          }).join('، ') + '</p>';
        }
        return html + '</div>';
      }).join('');
  }

  /* ---------------- about ---------------- */
  function viewAbout() {
    app.innerHTML = '<div class="panel"><h2>عن المنصة</h2>' +
      '<p>«اختبر معلوماتك — نور الإيمان والمعرفة» منصة مسابقات تعليمية عربية تجمع ' +
      cnt(catalog.competitions.length, 'competition') + ' و' + cnt(catalog.totalQuestions, 'question') + ' في مستويات متدرجة. ' +
      'تُفتح المستويات تباعاً عند اجتياز السابق بنسبة ' + num(settings().passMark) + '٪ فأكثر، ' +
      'وتصدر شهادة تدريب محلية قابلة للطباعة برقم تحقق على جهاز إصدارها.</p>' +
      '<h3>الجهة المعدّة</h3><p>' + esc(CENTER.name) + '<br>تصميم وإعداد وترجمة المسابقات: ' +
      esc(CENTER.designer) + '<br>' + esc(CENTER.address) + '<br>' + esc(CENTER.phones) + '<br>' +
      '<a href="mailto:' + esc(CENTER.email) + '">' + esc(CENTER.email) + '</a></p>' +
      '<h3>تنبيهات</h3><p>المحتوى تعليمي عام؛ أسئلة الفقه ليست فتاوى، ونص القرآن الكريم بالرسم العثماني ' +
      'من مصدره المذكور في صفحة المصادر ويُرجع فيه إلى المصحف والتلقي عن معلّم متقن. ' +
      'الشهادات شهادات تدريب محلية تعليمية من المسابقة ومركز المبتكرون وليست اعتماداً حكومياً أو أكاديمياً رسمياً، ولا تنشر المنصة أسماء الأطفال أو صورهم أو نتائجهم.</p></div>';
  }

  /* ---------------- certificate + verify ---------------- */
  function certificateHTML(cert, userName) {
    return '<div class="certificate"><div class="seal" aria-hidden="true">۞</div>' +
      '<p class="muted">' + esc(CENTER.name) + '</p>' +
      '<h2>شهادة تدريب محلية</h2>' +
      '<p>تشهد منصة «اختبر معلوماتك — نور الإيمان والمعرفة» بأن</p>' +
      '<p class="name">' + esc(userName) + '</p>' +
      '<p>قد اجتاز مستوى «' + esc(cert.levelTitle) + '» في ' + esc(cert.compName) + '<br>' +
      'بنتيجة ' + num(cert.percent) + '٪ وتقدير: <strong>' + esc(cert.grade) + '</strong></p>' +
      '<p>بتاريخ ' + esc(cert.date) + ' · رقم التحقق: <strong dir="ltr">' + esc(cert.code) + '</strong></p>' +
      '<p class="muted">تصميم وإعداد وترجمة المسابقات: ' + esc(CENTER.designer) + '<br>' +
      esc(CENTER.address) + ' · ' + esc(CENTER.phones) + ' · ' + esc(CENTER.email) + '</p>' +
      '<p class="muted">شهادة تدريب محلية تعليمية صادرة عن المسابقة ومركز المبتكرون، وليست اعتماداً حكومياً أو أكاديمياً رسمياً، والتحقق منها على جهاز إصدارها.</p></div>' +
      '<p class="center no-print"><button type="button" class="btn primary" onclick="window.print()">طباعة / حفظ PDF</button></p>';
  }
  function viewCert(code) {
    var user = Store.currentUser();
    var cert = user ? Store.getCertificates(user).filter(function (c) { return c.code === code; })[0] : null;
    if (!cert) {
      var found = Store.findCertificate(code);
      if (!found) { app.innerHTML = '<p class="panel error">لم تُوجد شهادة بهذا الرقم على هذا الجهاز.</p>'; return; }
      app.innerHTML = certificateHTML(found, found.user);
      return;
    }
    app.innerHTML = certificateHTML(cert, user);
  }
  function viewVerify() {
    app.innerHTML = '<div class="panel" style="max-width:520px;margin-inline:auto"><h2>التحقق من شهادة' + localBadge() + '</h2>' +
      '<form id="verifyForm"><div class="field"><label for="codeInput">رقم التحقق</label>' +
      '<input id="codeInput" dir="ltr" placeholder="NUR-XXXXX-XXXXX" required></div>' +
      '<button type="submit" class="btn primary">تحقق</button></form><div id="verifyResult"></div>' +
      '<p class="muted">التحقق على جهاز إصدار الشهادة فقط في هذه النسخة؛ شهادة جهاز آخر لا تظهر هنا.</p></div>';
    document.getElementById('verifyForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var code = document.getElementById('codeInput').value;
      var found = Store.findCertificate(code);
      document.getElementById('verifyResult').innerHTML = found
        ? '<p class="ok">شهادة صحيحة على هذا الجهاز: ' + esc(found.user) + ' — ' + esc(found.compName) +
          ' — ' + esc(found.levelTitle) + ' — ' + num(found.percent) + '٪ (' + esc(found.grade) + ') — ' + esc(found.date) + '</p>'
        : '<p class="error">لم تُوجد شهادة بهذا الرقم.</p>';
    });
  }

  function showError(err) {
    app.innerHTML = '<div class="panel"><p class="error">حدث خطأ: ' + esc(err.message || err) + '</p>' +
      '<p class="muted">تأكد أنك تفتح المنصة عبر خادم محلي أو من عنوان الموقع المنشور، لا من ملف مباشرة، ' +
      'لأن المتصفح يمنع تحميل ملفات البيانات من القرص مباشرة.</p>' +
      '<p><a class="btn" href="#/">العودة للمسابقات</a></p></div>';
  }

  /* ---------------- lessons (شرح القاعدة قبل التدريب) ---------------- */
  function lessonsHTML(lessons) {
    return '<div class="lessons-list" data-acc-root>' + lessons.map(function (lesson, i) {
      var paras = String(lesson.explanation || '').split(/\n+/).filter(Boolean);
      var parasHTML = paras.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
      var examples = (lesson.examples || []).map(function (ex) {
        var main = ex.en || '', note = ex.ar || '';
        var latin = Core.isLatinText(main);
        return '<div class="lesson-example">' +
          '<p class="ex-main"' + (latin ? ' dir="ltr" lang="en"' : '') + '>' + esc(main) + '</p>' +
          (note ? '<p class="ex-note">' + esc(note) + '</p>' : '') + '</div>';
      }).join('');
      /* إغناء الدرس من نصه وأمثلته: خلاصة وتطبيق وخطأ شائع عام */
      var firstSentence = (paras[0] || '').split(/(?<=[.。!؟?])\s+/)[0] || '';
      var enrich = '<h4>خلاصة عملية</h4><p>' + esc(firstSentence) + '</p>' +
        '<h4>كيف تطبّق في الأسئلة؟</h4><ol class="acc-steps">' +
        '<li>اقرأ السؤال كاملاً وحدّد المطلوب بدقة قبل النظر إلى الخيارات.</li>' +
        '<li>طبّق قاعدة «' + esc(lesson.title || 'هذا الدرس') + '» كما في الشرح والأمثلة أعلاه، وقارن كل خيار بها.</li>' +
        '<li>استبعد ما يخالف القاعدة، ثم اختر المطابق، وراجع شرح الإجابة بعد الحل لتثبيت السبب.</li></ol>' +
        '<h4>خطأ شائع يُتجنب</h4><p>الاعتماد على الشبه أو الألفة دون تطبيق القاعدة خطوة خطوة؛ ' +
        'فأكثر الأخطاء في هذا الباب تأتي من التسرع وترك مقارنة البدائل، لا من جهل القاعدة نفسها.</p>';
      var body = '<div class="lesson-body">' + parasHTML +
        (examples ? '<h4>أمثلة محللة</h4><div class="lesson-examples">' + examples + '</div>' : '') +
        enrich + '</div>';
      return '<article class="lesson-card">' +
        accItem('lessons', num(i + 1) + ' — ' + (lesson.title || ('درس ' + (i + 1))), body, i === 0) +
        '</article>';
    }).join('') + '</div>';
  }

  function viewLessons(comp, levelId, levelTitle, lessons, questionCount, startRound, user) {
    app.innerHTML = '<h2>' + esc(comp.icon) + ' ' + esc(comp.name) + '</h2>' +
      '<p class="muted center">' + esc(levelTitle) + ' · ' + cnt(questionCount, 'question') + ' في هذا المستوى · ' +
      cnt(lessons.length, 'lesson') + ' شرح قبل التدريب</p>' +
      preRoundNotice(user) +
      '<p class="panel center">اقرأ شرح القاعدة وأمثلتها أولاً على مهل، ثم ابدأ الأسئلة. ' +
      'ويمكنك إعادة قراءة الشرح أثناء الجولة من زر «راجع شرح القاعدة» دون أن تفقد جولتك' +
      (user ? '، واجتز المستوى بنسبة ' + num(settings().passMark) + '٪ فأكثر ليُفتح المستوى التالي.' : '.') + '</p>' +
      lessonsHTML(lessons) +
      '<p class="row lessons-actions">' +
      '<button type="button" class="btn primary" id="startRoundBtn">ابدأ أسئلة القاعدة / المستوى</button>' +
      '<a class="btn" href="#/comp/' + esc(comp.slug) + '">عودة إلى المستويات</a></p>';
    wireAccordion(app);
    document.getElementById('startRoundBtn').addEventListener('click', startRound);
    window.scrollTo(0, 0);
  }

  /* شرح أثناء الجولة: طبقة فوق السؤال، والمؤقّت يتوقف حتى الإغلاق */
  function openLessonsOverlay() {
    if (!round || !round.lessons || !round.lessons.length) return;
    if (document.getElementById('lessonsOverlay')) return;
    round.timerPaused = !round.answered && settings().timerSeconds > 0;
    stopTimer();
    var overlay = document.createElement('div');
    overlay.id = 'lessonsOverlay';
    overlay.className = 'lessons-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'شرح القاعدة');
    overlay.innerHTML = '<div class="lessons-dialog">' +
      '<div class="lessons-dialog-head"><h2>شرح القاعدة — ' + esc(round.levelTitle) + '</h2>' +
      '<button type="button" class="btn small" id="closeLessonsBtn">إغلاق والعودة للسؤال ×</button></div>' +
      '<p class="muted">جولتك محفوظة كما هي، والمؤقّت متوقف حتى تغلق الشرح.</p>' +
      lessonsHTML(round.lessons) +
      '<p class="row lessons-actions"><button type="button" class="btn primary" id="closeLessonsBtn2">' +
      'إغلاق والعودة للسؤال</button></p></div>';
    document.body.appendChild(overlay);
    document.body.classList.add('overlay-open');
    function close() {
      overlay.remove();
      document.body.classList.remove('overlay-open');
      if (round && round.timerPaused && !round.answered) startQuestionTimer();
      if (round) round.timerPaused = false;
    }
    wireAccordion(overlay);
    document.getElementById('closeLessonsBtn').addEventListener('click', close);
    document.getElementById('closeLessonsBtn2').addEventListener('click', close);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
    document.getElementById('closeLessonsBtn').focus();
  }

  /* الشريط الإخباري القديم أُلغي: أخفِ مضيفه في index.html إن بقي،
     وشريط «لمحات المنصة» الجديد في تدفق الرئيسية فقط (platformTickerHTML). */
  function buildTicker() {
    var host = document.getElementById('newsTicker');
    if (host) { host.hidden = true; host.innerHTML = ''; }
  }

  /* ---------------- useful tools (أدوات مفيدة) ---------------- */
  var toolTimerId = null;
  function stopToolTimer() { if (toolTimerId) { clearInterval(toolTimerId); toolTimerId = null; } }
  var HIJRI_MONTHS = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة',
    'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
  var GREG_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس',
    'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var PRAYER_CITIES = [
    { name: 'القاهرة', lat: 30.0444, lng: 31.2357, tz: 2 },
    { name: 'الإسكندرية', lat: 31.2001, lng: 29.9187, tz: 2 },
    { name: 'المنصورة', lat: 31.0409, lng: 31.3785, tz: 2 },
    { name: 'أسيوط', lat: 27.1809, lng: 31.1837, tz: 2 },
    { name: 'أسوان', lat: 24.0889, lng: 32.8998, tz: 2 },
    { name: 'مكة المكرمة', lat: 21.4225, lng: 39.8262, tz: 3 },
    { name: 'المدينة المنورة', lat: 24.4672, lng: 39.6111, tz: 3 },
    { name: 'الرياض', lat: 24.7136, lng: 46.6753, tz: 3 },
    { name: 'القدس', lat: 31.7683, lng: 35.2137, tz: 2 },
    { name: 'عمّان', lat: 31.9454, lng: 35.9284, tz: 3 },
    { name: 'بغداد', lat: 33.3152, lng: 44.3661, tz: 3 },
    { name: 'الجزائر', lat: 36.7538, lng: 3.0588, tz: 1 },
    { name: 'الدار البيضاء', lat: 33.5731, lng: -7.5898, tz: 1 }
  ];

  function viewTools() {
    stopToolTimer();
    var today = new Date();
    var todayISO = today.getFullYear() + '-' + ('0' + (today.getMonth() + 1)).slice(-2) +
      '-' + ('0' + today.getDate()).slice(-2);
    var pass = settings().passMark;
    app.innerHTML = '<h2>أدوات مفيدة</h2>' +
      '<p class="muted center">أدوات تعمل مباشرة في متصفحك، بلا حساب.</p>' +
      '<div class="tools-grid">' +

      /* مدخلا إذاعة القرآن الكريم المصرية والمصحف المعلم قبل بقية الأدوات */
      '<section class="tool-card"><h3>۞ إذاعة القرآن الكريم المصرية</h3>' +
      '<p class="muted">البث المباشر من القاهرة داخل المنصة.</p>' +
      '<a class="btn primary" href="#/radio">▶ استمع للبث المباشر</a></section>' +
      '<section class="tool-card"><h3>۞ المصحف المعلم</h3>' +
      '<p class="muted">اختر التلاوة والسورة والآيات وكرّر وسمّع.</p>' +
      '<a class="btn primary" href="#/mushaf">▶ ابدأ التلاوة والتكرار</a></section>' +
      '<section class="tool-card"><h3>۞ المكتبة الإسلامية الشاملة</h3>' +
      '<p class="muted">كتب مرتبة بموضوعها، مع بحث وتصفية.</p>' +
      '<a class="btn primary" href="#/library">تصفح المكتبة</a></section>' +
      '<h3 class="tools-group-title">أدوات إسلامية وعلمية</h3>' +
      (window.NourLearn && window.NourLearn.toolsHTML ? window.NourLearn.toolsHTML() : '') +

      '<h3 class="tools-group-title">أدوات دراسية</h3>' +
      /* 1 — نسبة النجاح والتقدير */
      '<section class="tool-card"><h3>۞ حاسبة نسبة النجاح والتقدير</h3>' +
      '<p class="muted">احسب نسبتك وتقديرك، وكم إجابة صحيحة تحتاج لاجتياز حد النجاح.</p>' +
      '<div class="field"><label for="toolCorrect">الإجابات الصحيحة</label>' +
      '<input id="toolCorrect" type="number" min="0" inputmode="numeric" value="17"></div>' +
      '<div class="field"><label for="toolTotal">مجموع الأسئلة</label>' +
      '<input id="toolTotal" type="number" min="1" inputmode="numeric" value="20"></div>' +
      '<div class="field"><label for="toolPass">حد النجاح ٪</label>' +
      '<input id="toolPass" type="number" min="1" max="100" inputmode="numeric" value="' + pass + '"></div>' +
      '<button type="button" class="btn primary" id="toolScoreBtn">احسب النسبة والتقدير</button>' +
      '<div class="tool-out" id="toolScoreOut" aria-live="polite"></div></section>' +

      /* 2 — مؤقّت مذاكرة */
      '<section class="tool-card"><h3>۞ مؤقّت المذاكرة والتركيز</h3>' +
      '<p class="muted">جلسة تركيز واحدة بهدوء، مع تنبيه صوتي خفيف عند الانتهاء.</p>' +
      '<div class="chips tool-presets">' +
      [15, 25, 50].map(function (m) {
        return '<button type="button" class="chip focus-preset" data-min="' + m + '">' + num(m) + ' دقيقة</button>';
      }).join('') + '</div>' +
      '<div class="field"><label for="focusMinutes">المدة بالدقائق</label>' +
      '<input id="focusMinutes" type="number" min="1" max="240" inputmode="numeric" value="25"></div>' +
      '<div class="focus-display" id="focusDisplay" aria-live="polite">٢٥:٠٠</div>' +
      '<div class="progress-bar"><div id="focusBar" style="width:0%"></div></div>' +
      '<p class="row"><button type="button" class="btn primary" id="focusStart">ابدأ</button>' +
      '<button type="button" class="btn" id="focusPause">إيقاف مؤقت</button>' +
      '<button type="button" class="btn" id="focusReset">تصفير</button></p>' +
      '<div class="tool-out" id="focusOut" aria-live="polite"></div></section>' +

      /* 3 — خطة مراجعة */
      '<section class="tool-card tool-wide" id="reviewPlanTool"><h3>۞ مولّد خطة المراجعة الأسبوعية</h3>' +
      '<p class="muted">اكتب موضوعاتك (كل موضوع في سطر) وعدد الأيام ودقائق كل يوم، وتُبنى لك خطة بيوم مراجعة شاملة كل أسبوع.</p>' +
      '<div class="field"><label for="planTopics">الموضوعات</label>' +
      '<textarea id="planTopics" rows="4">قواعد اللغة العربية\nقواعد اللغة الإنجليزية\nالحديث النبوي\nالتاريخ والحضارة الإسلامية</textarea></div>' +
      '<div class="field"><label for="planDays">عدد الأيام</label>' +
      '<input id="planDays" type="number" min="1" max="365" inputmode="numeric" value="14"></div>' +
      '<div class="field"><label for="planMinutes">دقائق كل يوم</label>' +
      '<input id="planMinutes" type="number" min="5" max="600" inputmode="numeric" value="45"></div>' +
      '<p class="row"><button type="button" class="btn primary" id="planBtn">ابنِ الخطة</button>' +
      '<button type="button" class="btn" id="planCopy" hidden>نسخ الخطة</button></p>' +
      '<div class="tool-out" id="planOut" aria-live="polite"></div></section>' +

      /* 4 — زكاة */
      '<section class="tool-card"><h3>۞ حاسبة زكاة المال</h3>' +
      '<p class="muted">الزكاة ربع العشر (٢٫٥٪) إذا بلغ المال النصاب وحال عليه الحول. أدخل سعر جرام الذهب اليوم لحساب النصاب (٨٥ جراماً).</p>' +
      '<div class="field"><label for="zakatAmount">المال الخاضع للزكاة</label>' +
      '<input id="zakatAmount" type="number" min="0" inputmode="decimal" placeholder="مثال: 200000"></div>' +
      '<div class="field"><label for="zakatGold">سعر جرام الذهب اليوم (اختياري)</label>' +
      '<input id="zakatGold" type="number" min="0" inputmode="decimal" placeholder="مثال: 4000"></div>' +
      '<button type="button" class="btn primary" id="zakatBtn">احسب الزكاة</button>' +
      '<div class="tool-out" id="zakatOut" aria-live="polite"></div>' +
      '<p class="muted">حساب تقريبي للاسترشاد، ولا يغني عن سؤال أهل العلم في الحالات الخاصة.</p></section>' +

      /* 5 — هجري / ميلادي */
      '<section class="tool-card"><h3>۞ تحويل التاريخ الهجري والميلادي</h3>' +
      '<p class="muted">تحويل حسابي تقريبي بالتقويم الهجري الحسابي، وقد يختلف عن رؤية الهلال أو تقويم أم القرى بيوم أو يومين.</p>' +
      '<div class="field"><label for="gregDate">من الميلادي إلى الهجري</label>' +
      '<input id="gregDate" type="date" value="' + todayISO + '"></div>' +
      '<button type="button" class="btn" id="gregBtn">حوّل إلى هجري</button>' +
      '<div class="tool-out" id="gregOut" aria-live="polite"></div>' +
      '<div class="field"><label for="hijriY">من الهجري إلى الميلادي (اليوم / الشهر / السنة)</label>' +
      '<div class="row tool-inline">' +
      '<input id="hijriD" type="number" min="1" max="30" inputmode="numeric" value="1" aria-label="اليوم الهجري">' +
      '<input id="hijriM" type="number" min="1" max="12" inputmode="numeric" value="9" aria-label="الشهر الهجري">' +
      '<input id="hijriY" type="number" min="1" inputmode="numeric" value="1448" aria-label="السنة الهجرية"></div></div>' +
      '<button type="button" class="btn" id="hijriBtn">حوّل إلى ميلادي</button>' +
      '<div class="tool-out" id="hijriOut" aria-live="polite"></div></section>' +

      /* 6 — عدّاد تسبيح */
      '<section class="tool-card"><h3>۞ عدّاد التسبيح</h3>' +
      '<p class="muted">اضغط الزر الكبير مع كل تسبيحة، ويُحفظ عدّك على جهازك.</p>' +
      '<div class="field"><label for="tasbihPhrase">الذكر</label><select id="tasbihPhrase">' +
      ['سبحان الله', 'الحمد لله', 'الله أكبر', 'لا إله إلا الله', 'أستغفر الله',
       'سبحان الله وبحمده', 'لا حول ولا قوة إلا بالله', 'اللهم صلِّ على محمد']
        .map(function (p) { return '<option>' + esc(p) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="tasbihTarget">الهدف</label><select id="tasbihTarget">' +
      [33, 99, 100, 500, 1000].map(function (t) {
        return '<option value="' + t + '">' + num(t) + '</option>';
      }).join('') + '</select></div>' +
      '<button type="button" class="tasbih-btn" id="tasbihBtn" aria-label="عدّ تسبيحة">' +
      '<span id="tasbihCount">٠</span><small id="tasbihOf">من ٣٣</small></button>' +
      '<p class="row" style="justify-content:center"><button type="button" class="btn" id="tasbihReset">تصفير العدّاد</button></p>' +
      '<div class="tool-out" id="tasbihOut" aria-live="polite"></div></section>' +

      /* 7 — مواقيت الصلاة */
      '<section class="tool-card tool-wide"><h3>۞ مواقيت الصلاة الحسابية</h3>' +
      '<p class="muted">حساب فلكي داخل متصفحك بلا أي خدمة خارجية، بزوايا الهيئة المصرية العامة للمساحة افتراضياً. ' +
      'المواقيت تقريبية في حدود دقائق، فراجع تقويم مدينتك المحلي للاعتماد، وعدّل فرق التوقيت عند التوقيت الصيفي.</p>' +
      '<div class="field"><label for="prayerCity">المدينة</label><select id="prayerCity">' +
      PRAYER_CITIES.map(function (c, i) { return '<option value="' + i + '">' + esc(c.name) + '</option>'; }).join('') +
      '<option value="custom">مدينة أخرى (إدخال يدوي)</option></select></div>' +
      '<div class="row tool-inline">' +
      '<div class="field"><label for="prayerLat">خط العرض</label><input id="prayerLat" type="number" step="0.0001" inputmode="decimal"></div>' +
      '<div class="field"><label for="prayerLng">خط الطول</label><input id="prayerLng" type="number" step="0.0001" inputmode="decimal"></div>' +
      '<div class="field"><label for="prayerTz">فرق التوقيت عن جرينتش (ساعات)</label><input id="prayerTz" type="number" step="0.5" inputmode="decimal"></div>' +
      '<div class="field"><label for="prayerDate">التاريخ</label><input id="prayerDate" type="date" value="' + todayISO + '"></div></div>' +
      '<div class="row tool-inline">' +
      '<div class="field"><label for="prayerMethod">طريقة الحساب</label><select id="prayerMethod">' +
      '<option value="19.5,17.5">الهيئة المصرية العامة للمساحة</option>' +
      '<option value="18,17">رابطة العالم الإسلامي</option>' +
      '<option value="18,18">كراتشي</option>' +
      '<option value="15,15">أمريكا الشمالية ISNA</option></select></div>' +
      '<div class="field"><label for="prayerAsr">مذهب العصر</label><select id="prayerAsr">' +
      '<option value="1">الجمهور (الشافعي والمالكي والحنبلي)</option>' +
      '<option value="2">الحنفي</option></select></div></div>' +
      '<button type="button" class="btn primary" id="prayerBtn">احسب المواقيت</button>' +
      '<div class="tool-out" id="prayerOut" aria-live="polite"></div></section>' +
      '</div>';
    if (window.NourLearn && window.NourLearn.wireTools) window.NourLearn.wireTools(app);
    wireTools();
  }

  function toolNum(id) { return Number(document.getElementById(id).value); }
  function money(n) { return Number(n).toLocaleString('ar-EG', { maximumFractionDigits: 2 }); }

  function wireTools() {
    /* نسبة النجاح */
    document.getElementById('toolScoreBtn').addEventListener('click', function () {
      var correct = toolNum('toolCorrect'), total = toolNum('toolTotal'), pass = toolNum('toolPass');
      var out = document.getElementById('toolScoreOut');
      var pct = Core.scorePercent(correct, total);
      if (pct === null || !(pass > 0 && pass <= 100)) {
        out.innerHTML = '<p class="error">أدخل أرقاماً صحيحة: الصحيحة لا تتجاوز المجموع، والمجموع أكبر من صفر.</p>';
        return;
      }
      var need = Core.neededForPass(total, pass);
      out.innerHTML = '<p class="tool-big">' + num(pct) + '٪ — ' + esc(Core.gradeFor(Math.round(pct))) + '</p>' +
        '<p>' + (pct >= pass
          ? 'مبارك، بلغت حد النجاح (' + num(pass) + '٪).'
          : 'لم تبلغ حد النجاح (' + num(pass) + '٪) بعد؛ تحتاج ' + num(need) +
            ' إجابة صحيحة من ' + num(total) + '، أي ' + num(need - correct) + ' إجابة إضافية.') + '</p>';
    });

    /* مؤقّت التركيز */
    var focusTotal = 25 * 60, focusLeft = focusTotal;
    var display = document.getElementById('focusDisplay');
    var bar = document.getElementById('focusBar');
    function drawFocus() {
      var m = Math.floor(focusLeft / 60), s = focusLeft % 60;
      display.textContent = num(m) + ':' + ('0' + s).slice(-2).replace(/\d/g, function (d) {
        return '٠١٢٣٤٥٦٧٨٩'[d];
      });
      bar.style.width = (focusTotal ? (focusTotal - focusLeft) / focusTotal * 100 : 0) + '%';
    }
    function setFocus(minutes) {
      stopToolTimer();
      focusTotal = Math.max(60, Math.min(240 * 60, Math.round(minutes) * 60));
      focusLeft = focusTotal;
      document.getElementById('focusOut').innerHTML = '';
      drawFocus();
    }
    Array.prototype.forEach.call(document.querySelectorAll('.focus-preset'), function (b) {
      b.addEventListener('click', function () {
        document.getElementById('focusMinutes').value = b.getAttribute('data-min');
        setFocus(Number(b.getAttribute('data-min')));
      });
    });
    document.getElementById('focusMinutes').addEventListener('change', function () {
      setFocus(toolNum('focusMinutes') || 25);
    });
    document.getElementById('focusStart').addEventListener('click', function () {
      if (toolTimerId) return;
      if (focusLeft <= 0) setFocus(toolNum('focusMinutes') || 25);
      toolTimerId = setInterval(function () {
        focusLeft--;
        drawFocus();
        if (focusLeft <= 0) {
          stopToolTimer();
          document.getElementById('focusOut').innerHTML =
            '<p class="ok">انتهت جلسة التركيز، أحسنت. خذ استراحة قصيرة ثم تابع.</p>';
          try {
            var ctx = new (window.AudioContext || window.webkitAudioContext)();
            var osc = ctx.createOscillator(), gain = ctx.createGain();
            osc.frequency.value = 880; gain.gain.value = 0.08;
            osc.connect(gain); gain.connect(ctx.destination);
            osc.start(); osc.stop(ctx.currentTime + 0.6);
          } catch (e) { /* الصوت اختياري */ }
          if (navigator.vibrate) navigator.vibrate(200);
        }
      }, 1000);
    });
    document.getElementById('focusPause').addEventListener('click', stopToolTimer);
    document.getElementById('focusReset').addEventListener('click', function () {
      setFocus(toolNum('focusMinutes') || 25);
    });
    drawFocus();

    /* خطة المراجعة */
    var planText = '';
    document.getElementById('planBtn').addEventListener('click', function () {
      var topics = document.getElementById('planTopics').value.split('\n');
      var plan = Core.reviewPlan(topics, toolNum('planDays'), toolNum('planMinutes'));
      var out = document.getElementById('planOut');
      if (!plan) {
        out.innerHTML = '<p class="error">اكتب موضوعاً واحداً على الأقل، وأياماً من ١ إلى ٣٦٥، ودقائق لا تقل عن ٥.</p>';
        return;
      }
      var totalMin = plan.reduce(function (a, p) { return a + p.minutes; }, 0);
      planText = plan.map(function (p) {
        return 'اليوم ' + p.day + ': ' + p.topic + ' (' + p.minutes + ' دقيقة)';
      }).join('\n');
      out.innerHTML = '<p>خطة من ' + num(plan.length) + ' يوماً بمجموع ' + num(totalMin) +
        ' دقيقة (' + num(Math.round(totalMin / 60 * 10) / 10) + ' ساعة تقريباً).</p>' +
        '<table><thead><tr><th>اليوم</th><th>الموضوع</th><th>الدقائق</th></tr></thead><tbody>' +
        plan.map(function (p) {
          return '<tr' + (p.review ? ' class="plan-review"' : '') + '><td>' + num(p.day) + '</td><td>' +
            esc(p.topic) + '</td><td>' + num(p.minutes) + '</td></tr>';
        }).join('') + '</tbody></table>';
      document.getElementById('planCopy').hidden = false;
    });
    document.getElementById('planCopy').addEventListener('click', function () {
      var done = function () {
        document.getElementById('planOut').insertAdjacentHTML('beforeend',
          '<p class="ok">نُسخت الخطة، الصقها أين تشاء.</p>');
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(planText).then(done).catch(function () { /* ignore */ });
      }
    });

    /* الزكاة */
    document.getElementById('zakatBtn').addEventListener('click', function () {
      var out = document.getElementById('zakatOut');
      var r = Core.zakat(toolNum('zakatAmount'), toolNum('zakatGold'), 85);
      if (!r || !(r.amount > 0)) {
        out.innerHTML = '<p class="error">أدخل مبلغ المال أولاً.</p>'; return;
      }
      out.innerHTML =
        (r.nisab !== null
          ? '<p>النصاب بسعر الذهب المدخل: ' + money(r.nisab) + ' — مالك ' +
            (r.reached ? 'بلغ النصاب.' : 'لم يبلغ النصاب، فلا زكاة فيه بهذا الحساب.') + '</p>'
          : '<p>لم تدخل سعر الذهب، فالحساب على افتراض بلوغ النصاب وحولان الحول.</p>') +
        '<p class="tool-big">الزكاة المستحقة: ' + money(r.due) + '</p>';
    });

    /* التاريخ */
    document.getElementById('gregBtn').addEventListener('click', function () {
      var v = document.getElementById('gregDate').value.split('-').map(Number);
      var out = document.getElementById('gregOut');
      if (v.length !== 3 || !v[0]) { out.innerHTML = '<p class="error">اختر تاريخاً ميلادياً.</p>'; return; }
      var h = Core.gregorianToHijri(v[0], v[1], v[2]);
      out.innerHTML = '<p class="tool-big">' + num(h.day) + ' ' + HIJRI_MONTHS[h.month - 1] +
        ' ' + num(h.year) + 'هـ</p><p class="muted">تقريبي بالتقويم الحسابي، وقد يختلف بيوم أو يومين عن الرؤية.</p>';
    });
    document.getElementById('hijriBtn').addEventListener('click', function () {
      var d = toolNum('hijriD'), m = toolNum('hijriM'), y = toolNum('hijriY');
      var out = document.getElementById('hijriOut');
      if (!(d >= 1 && d <= 30 && m >= 1 && m <= 12 && y >= 1)) {
        out.innerHTML = '<p class="error">أدخل يوماً هجرياً صحيحاً (١–٣٠) وشهراً (١–١٢) وسنة.</p>'; return;
      }
      var g = Core.hijriToGregorian(y, m, d);
      out.innerHTML = '<p class="tool-big">' + num(g.day) + ' ' + GREG_MONTHS[g.month - 1] +
        ' ' + num(g.year) + 'م</p><p class="muted">تقريبي بالتقويم الحسابي، وقد يختلف بيوم أو يومين عن الرؤية.</p>';
    });

    /* التسبيح */
    var tasbih = { count: 0, total: 0, phrase: 0, target: 33 };
    try {
      var saved = JSON.parse(localStorage.getItem('nurquiz:tasbih') || 'null');
      if (saved) tasbih = saved;
    } catch (e) { /* ignore */ }
    var phraseSel = document.getElementById('tasbihPhrase');
    var targetSel = document.getElementById('tasbihTarget');
    phraseSel.selectedIndex = Math.min(tasbih.phrase || 0, phraseSel.options.length - 1);
    targetSel.value = String(tasbih.target || 33);
    function drawTasbih() {
      document.getElementById('tasbihCount').textContent = num(tasbih.count);
      document.getElementById('tasbihOf').textContent = 'من ' + num(tasbih.target) +
        ' · المجموع ' + num(tasbih.total);
      try { localStorage.setItem('nurquiz:tasbih', JSON.stringify(tasbih)); } catch (e) { /* ignore */ }
    }
    document.getElementById('tasbihBtn').addEventListener('click', function () {
      tasbih.count++; tasbih.total++;
      if (tasbih.count >= tasbih.target) {
        document.getElementById('tasbihOut').innerHTML =
          '<p class="ok">أتممت ' + num(tasbih.target) + ' من «' + esc(phraseSel.value) +
          '»، تقبل الله. يبدأ العدّ من جديد.</p>';
        tasbih.count = 0;
        if (navigator.vibrate) navigator.vibrate(120);
      }
      drawTasbih();
    });
    phraseSel.addEventListener('change', function () {
      tasbih.phrase = phraseSel.selectedIndex; tasbih.count = 0;
      document.getElementById('tasbihOut').innerHTML = ''; drawTasbih();
    });
    targetSel.addEventListener('change', function () {
      tasbih.target = Number(targetSel.value); tasbih.count = 0; drawTasbih();
    });
    document.getElementById('tasbihReset').addEventListener('click', function () {
      tasbih.count = 0; tasbih.total = 0;
      document.getElementById('tasbihOut').innerHTML = ''; drawTasbih();
    });
    drawTasbih();

    /* مواقيت الصلاة */
    var citySel = document.getElementById('prayerCity');
    function fillCity() {
      if (citySel.value === 'custom') return;
      var c = PRAYER_CITIES[Number(citySel.value)];
      document.getElementById('prayerLat').value = c.lat;
      document.getElementById('prayerLng').value = c.lng;
      document.getElementById('prayerTz').value = c.tz;
    }
    citySel.addEventListener('change', fillCity);
    fillCity();
    document.getElementById('prayerBtn').addEventListener('click', function () {
      var out = document.getElementById('prayerOut');
      var dv = document.getElementById('prayerDate').value.split('-').map(Number);
      var angles = document.getElementById('prayerMethod').value.split(',').map(Number);
      if (dv.length !== 3 || !dv[0]) { out.innerHTML = '<p class="error">اختر التاريخ.</p>'; return; }
      var times = Core.prayerTimes(new Date(dv[0], dv[1] - 1, dv[2]),
        toolNum('prayerLat'), toolNum('prayerLng'), toolNum('prayerTz'),
        angles[0], angles[1], Number(document.getElementById('prayerAsr').value));
      if (!times) {
        out.innerHTML = '<p class="error">تعذّر الحساب بهذه الإحداثيات (خط عرض شديد الارتفاع أو قيم ناقصة).</p>';
        return;
      }
      var names = [['fajr', 'الفجر'], ['sunrise', 'الشروق'], ['dhuhr', 'الظهر'],
        ['asr', 'العصر'], ['maghrib', 'المغرب'], ['isha', 'العشاء']];
      out.innerHTML = '<div class="prayer-grid">' + names.map(function (n) {
        return '<div class="prayer-cell"><b>' + n[1] + '</b><span>' +
          esc(Core.formatMinutes(times[n[0]])) + '</span></div>';
      }).join('') + '</div>' +
      '<p class="muted">مواقيت حسابية تقريبية؛ اعتمد تقويم مدينتك المحلي عند الاختلاف.</p>';
    });
  }


  /* ---------------- الدليل (#/guide): خطوات قصيرة + فيديو ---------------- */
  function viewGuide() {
    var steps = [
      ['ابدأ كضيف', 'جرّب جولة فوراً بلا ملف. نتيجة الضيف لا تُحفظ.',
        '#/play/quran/part_30', 'جرّب جولة كضيف'],
      ['اختر مسابقة ومستوى', 'ابحث بالاسم أو صفِّ بالتصنيف، ثم اختر المستوى الأول. المستوى التالي يُفتح بعد اجتياز السابق.',
        '#/', 'كل المسابقات'],
      ['الشرح قبل التدريب', 'في مسابقات الشرح والتدريب تقرأ دروس القاعدة وأمثلتها أولاً، ثم تجيب. يمكنك مراجعة الشرح أثناء الجولة.',
        '#/comp/english_grammar', 'مثال: قواعد الإنجليزية'],
      ['راجع أخطاءك', 'بعد كل جولة راجع شرح إجاباتك، وبلّغ عن أي سؤال تراه خاطئاً. بملف محلي تجد «مراجعة أخطائي» في ملفك.',
        '#/review', 'مراجعة أخطائي'],
      ['المكتبة والبحث فيها', 'ابحث بعنوان الكتاب أو المؤلف، وصفِّ بالتصنيف والقرن والمستوى. القراءة والتحميل من مصادر مشروعة خارجية.',
        '#/library', 'افتح المكتبة'],
      ['المصحف المعلم في ٤ خطوات', 'اختر التلاوة، ثم السورة، ثم من آية إلى آية، ثم عدد مرات التكرار. بعدها أخفِ النص وسمّع من حفظك.',
        '#/mushaf', 'افتح المصحف المعلم'],
      ['إذاعة القرآن', 'استمع للبث المباشر لإذاعة القرآن الكريم من القاهرة، وتحكّم في مستوى الصوت.',
        '#/radio', 'استمع للإذاعة'],
      ['الأدوات', 'أذكار الصباح والمساء، واتجاه القبلة، وحاسبات الزكاة والعمر والوحدات، وخطة مراجعة ومواقيت صلاة.',
        '#/tools', 'افتح الأدوات'],
      ['الملف المحلي والشهادة المحلية', 'تقدمك وشهاداتك على هذا الجهاز فقط، لا على خادم. الشهادة تعليمية محلية، وليست اعتماداً حكومياً أو أكاديمياً، والتحقق منها على جهاز إصدارها.',
        '#/login', 'دخول / ملف محلي'],
      ['اسأل نور', 'اضغط «اسأل نور» واسأل عن أي قسم أو خطوة في المنصة.',
        null, 'اسأل نور']
    ];
    var welcome = '<aside class="guide-welcome" aria-label="تنبيه ترحيبي لضيوف المنصة">' +
      '<span class="guide-welcome-star" aria-hidden="true">۞</span>' +
      '<p>نتمنى لضيوف المنصة الفائدة والمتعة، ويسعدنا تلقي مقترحاتكم وتساؤلاتكم على الواتساب ' +
      '<span dir="ltr">01152673101</span>.</p>' +
      '<a class="btn guide-whatsapp" target="_blank" rel="noopener" ' +
      'href="https://wa.me/201152673101?text=' +
      encodeURIComponent('السلام عليكم، لدي مقترح/تساؤل عن منصة نور الإيمان والمعرفة: ') +
      '">مقترحاتكم وتساؤلاتكم على واتساب <span dir="ltr">01152673101</span></a></aside>';
    app.innerHTML = '<section class="guide panel"><h2>الدليل</h2>' +
      '<p class="muted center">عشر خطوات قصيرة، وفيديو تعريفي.</p>' + welcome +
      '<div class="guide-video-wrap">' +
      '<video class="guide-video" controls preload="metadata" poster="assets/og-image.png" ' +
      'src="assets/guide-video.mp4" aria-label="فيديو تعريفي بالمنصة">' +
      'متصفحك لا يدعم تشغيل الفيديو؛ اقرأ الخطوات أسفل.</video>' +
      '<button type="button" class="guide-play" id="guidePlayBtn" aria-label="تشغيل الفيديو التعريفي">▶ تشغيل الفيديو</button>' +
      '</div>' +
      '<ol class="guide-steps">' + steps.map(function (st) {
        return '<li class="guide-step"><h3>' + esc(st[0]) + '</h3><p>' + esc(st[1]) + '</p>' +
          (st[2]
            ? '<a class="btn" href="' + esc(st[2]) + '">' + esc(st[3]) + '</a>'
            : '<button type="button" class="btn primary" data-noor-open>' + esc(st[3]) + '</button>') +
          '</li>';
      }).join('') + '</ol>' + welcome + '</section>';
    wireNoorButtons(app);
    var video = app.querySelector('.guide-video');
    var playBtn = document.getElementById('guidePlayBtn');
    if (video && playBtn) {
      playBtn.addEventListener('click', function () {
        playBtn.hidden = true;
        var p = video.play();
        if (p && p.catch) p.catch(function () { playBtn.hidden = false; });
      });
      video.addEventListener('play', function () { playBtn.hidden = true; });
      video.addEventListener('pause', function () { playBtn.hidden = false; });
    }
  }

  /* ---------------- router ---------------- */
  function route() {
    stopTimer();
    stopToolTimer();
    if (tickerCleanup) tickerCleanup();
    if (window.QuranAudio) window.QuranAudio.stopAll();
    var hash = location.hash || '#/';
    var parts = hash.replace(/^#\//, '').split('/').map(decodeURIComponent);
    /* إخفاء الزخارف من شاشة السؤال والنتيجة والنماذج (تنسيقها في CSS) */
    var focusView = ['play', 'login', 'verify', 'cert', 'review'].indexOf(parts[0]) !== -1;
    document.body.classList.toggle('focus-view', focusView);
    window.scrollTo(0, 0);
    if (!catalog) return;
    if (parts[0] === '' ) viewHome();
    else if (parts[0] === 'comp') viewComp(parts[1]);
    else if (parts[0] === 'play') viewPlay(parts[1], parts[2]);
    else if (parts[0] === 'login') viewLogin();
    else if (parts[0] === 'dashboard') viewDashboard();
    else if (parts[0] === 'leaderboard') viewLeaderboard();
    else if (parts[0] === 'tools') {
      viewTools();
      if (parts[1] === 'plan') {
        var planEl = document.getElementById('reviewPlanTool');
        if (planEl) planEl.scrollIntoView({ block: 'start' });
      }
    }
    else if (parts[0] === 'review') viewReview();
    else if (parts[0] === 'privacy') viewPrivacy();
    else if (parts[0] === 'guide') viewGuide();
    else if (parts[0] === 'learn') {
      /* روابط قديمة: لا تنكسر، تُوجَّه للمكتبة (ودليل المنصة للدليل) */
      var target = parts[1] === 'platform-guide' ? '#/guide' : '#/library';
      if (location.hash !== target) location.hash = target;
      if (target === '#/guide') viewGuide();
      else if (window.NourLibrary) window.NourLibrary.render(app);
      else app.innerHTML = '<p class="error">المكتبة غير متاحة حالياً.</p>';
    }
    else if (parts[0] === 'library') {
      if (window.NourLibrary) window.NourLibrary.render(app);
      else app.innerHTML = '<p class="error">المكتبة غير متاحة حالياً.</p>';
    }
    else if (parts[0] === 'radio') window.QuranAudio.viewRadio(app);
    else if (parts[0] === 'mushaf') window.QuranAudio.viewMushaf(app);
    else if (parts[0] === 'sources') viewSources();
    else if (parts[0] === 'about') viewAbout();
    else if (parts[0] === 'cert') viewCert(parts[1]);
    else if (parts[0] === 'verify') viewVerify();
    else viewHome();
  }

  Store.loadCatalog().then(function (data) {
    catalog = data;
    buildTicker();
    renderNav();
    route();
    window.addEventListener('hashchange', function () { renderNav(); route(); });
  }).catch(showError);
})();
