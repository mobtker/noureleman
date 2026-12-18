/* app.js — واجهة منصة «اختبر معلوماتك — نور الإيمان والمعرفة» (SPA بلا خادم) */
(function () {
  'use strict';
  var Core = window.QuizCore, Store = window.Store;
  var app = document.getElementById('app');
  var nav = document.getElementById('mainNav');
  var catalog = null;
  var CATEGORIES = ['الكل', 'قرآن وعلوم شرعية', 'لغات للكبار', 'لغة ومعرفة', 'تاريخ وجغرافيا', 'علوم وحياة', 'ذكاء', 'أطفال'];
  /* لون سادة مميز لعنوان كل تصنيف في الواجهة الرئيسية */
  var CATEGORY_COLORS = {
    'قرآن وعلوم شرعية': '#0e5a3c',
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
  function settings() { return Store.getSettings(); }
  function compBySlug(slug) {
    return catalog.competitions.filter(function (c) { return c.slug === slug; })[0];
  }
  function requireUser() {
    var u = Store.currentUser();
    if (!u) { location.hash = '#/login'; return null; }
    return u;
  }

  function renderNav() {
    var u = Store.currentUser();
    var s = settings();
    var links = '<a href="#/">المسابقات</a>' +
      '<a class="qa-nav-link" href="#/radio">۞ إذاعة القرآن الكريم المصرية</a>' +
      '<a class="qa-nav-link" href="#/mushaf">۞ المصحف المعلم</a>' +
      '<a href="#/learn">شروح تعليمية</a>';
    if (u) links += '<a href="#/dashboard">لوحتي</a>';
    if (s.leaderboardVisible) links += '<a href="#/leaderboard">لوحة الصدارة</a>';
    links += '<a href="#/tools">أدوات مفيدة</a><a href="#/sources">المصادر</a><a href="#/verify">التحقق من شهادة</a><a href="#/about">عن المنصة</a>';
    links += '<span class="spacer"></span>';
    if (u) {
      links += '<span>أهلاً، ' + esc(u) + '</span>' +
        '<button type="button" id="logoutBtn">تسجيل الخروج</button>';
    } else {
      links += '<a href="#/login">دخول / ملف جديد</a>';
    }
    links += '<a href="admin.html">الإدارة</a>';
    nav.innerHTML = links;
    var btn = document.getElementById('logoutBtn');
    if (btn) btn.addEventListener('click', function () {
      Store.logout(); renderNav(); location.hash = '#/';
    });
  }

  var NEW_COMP_NAMES = ['أسماء الله الحسنى شرحاً وتدريباً', 'الأذكار والأدعية المأثورة', 'معالم ومدن إسلامية'];
  function isNewComp(c) { return c.isNew === true || NEW_COMP_NAMES.indexOf(c.name) !== -1; }
  function normAr(t) {
    return String(t || '').replace(/[\u064B-\u0652\u0640]/g, '')
      .replace(/[إأآا]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').toLowerCase().trim();
  }

  /* ---------------- home ---------------- */
  var homeState = { q: '', cat: 'الكل' };
  function viewHome() {
    var visible = catalog.competitions.filter(function (c) { return c.visible !== false; });
    var totalLevels = visible.reduce(function (a, c) { return a + c.levelsCount; }, 0);
    var html = '<section class="hero"><h2>نور الإيمان والمعرفة</h2>' +
      '<p>أربع وثلاثون مسابقة تعليمية متدرجة من السهل إلى الأصعب: حفظ القرآن الكريم وتسميعه، ' +
      'الحديث والسيرة والفقه والتجويد، ولغات الكبار في روائع العربية والإنجليزية، ' +
      'وقواعد اللغة الإنجليزية وقواعد اللغة العربية شرحاً مبسطاً وأمثلة قبل التدريب، ' +
      'والتاريخ والحضارة الإسلامية وجغرافيا العالم، والعلوم والتقنية والذكاء الاصطناعي والصحة والغذاء، ' +
      'إلى جانب المعرفة العامة وتنمية الذكاء ومسابقات الأطفال، وجديدنا أسماء الله الحسنى شرحاً وتدريباً والأذكار والأدعية المأثورة ومعالم ومدن إسلامية. ' +
      'اجتز كل مستوى بنسبة ' + num(settings().passMark) + '٪ فأكثر ليُفتح المستوى التالي وتحصل على شهادة إنجاز. ' +
      'وفي المنصة أيضاً <a href="#/radio">إذاعة القرآن الكريم المصرية</a> ببثها المباشر من القاهرة، ' +
      'و<a href="#/mushaf">المصحف المعلم</a> بخمسين خيار تلاوة وتكرار الآيات والتسميع، ' +
      'وفي <a href="#/learn">الشروح التعليمية</a> مقالات موجزة موثوقة، وفي <a href="#/tools">الأدوات المفيدة</a> أذكار الصباح والمساء واتجاه القبلة وحاسبة نجاح ومؤقّت مذاكرة وخطة مراجعة وزكاة وتحويل تاريخ وتسبيح ومواقيت صلاة وحاسبة عمر ومحوّل وحدات وآلة حاسبة علمية.</p>' +
      '<div class="stats-strip">' +
      '<div class="stat-chip"><b>' + num(visible.length) + '</b>مسابقة</div>' +
      '<div class="stat-chip"><b>' + num(catalog.totalQuestions) + '</b>سؤال</div>' +
      '<div class="stat-chip"><b>' + num(totalLevels) + '</b>مستوى ومحطة</div>' +
      '</div></section>' +
      '<div class="toolbar"><input type="search" id="searchBox" placeholder="ابحث عن مسابقة…" value="' + esc(homeState.q) + '" aria-label="بحث">' +
      '<div class="chips">' + CATEGORIES.map(function (c) {
        return '<button type="button" class="chip' + (homeState.cat === c ? ' active' : '') +
          '" data-cat="' + esc(c) + '">' + esc(c) + '</button>';
      }).join('') + '</div></div>' +
      /* بطاقتا إذاعة القرآن الكريم المصرية والمصحف المعلم: تحت البحث مباشرة */
      '<div class="qa-entry-grid">' +
      '<a class="qa-entry-card" href="#/radio"><div class="qa-entry-star" aria-hidden="true">۞</div>' +
      '<h3>إذاعة القرآن الكريم المصرية</h3>' +
      '<p>البث المباشر لتلاوات وبرامج إذاعة القرآن الكريم من القاهرة داخل المنصة، مجهّز ومحمّل افتراضياً ليعمل من أول ضغطة، ' +
      'مع أزرار رفع وخفض الصوت والكتم وشريط مستوى ونسبة محفوظة على جهازك.</p>' +
      '<span class="qa-entry-cta">▶ استمع للبث المباشر</span></a>' +
      '<a class="qa-entry-card" href="#/mushaf"><div class="qa-entry-star" aria-hidden="true">۞</div>' +
      '<h3>المصحف المعلم</h3>' +
      '<p>اختر الشيخ من ٥٠ قارئاً، ثم السورة والآيات وعدد مرات التكرار، واستمع وردّد مع إبراز الآية الجارية، ' +
      'ثم أخفِ النص وسمّع من حفظك. لكل آية مصدرا صوت يتبدل بينهما تلقائياً عند الفشل.</p>' +
      '<span class="qa-entry-cta">▶ ابدأ التلاوة والتكرار</span></a>' +
      '</div>' +
      '<section class="learn-entry"><h3>۞ شروح تعليمية</h3>' +
      '<p>مقالات قصيرة موثوقة بمصادرها: فضل القرآن وآداب التلاوة، وطريقة عملية لحفظ القرآن، وأركان الإسلام والإيمان، وفضل الذكر، وآداب طلب العلم، وسيرة مختصرة للنبي ﷺ، مع بحث فوري وروابط للمسابقات والإذاعة والمصحف المعلم.</p>' +
      '<a class="btn primary" href="#/learn">اقرأ الشروح التعليمية</a></section>' +
      '<div id="compGrid"></div>';
    app.innerHTML = html;
    function compCard(c) {
      return '<article class="card" style="--comp-color:' + esc(c.color) + '">' +
        '<div class="card-band" aria-hidden="true"></div>' +
        '<div class="icon" aria-hidden="true">' + esc(c.icon) + '</div>' +
        '<h3>' + esc(c.name) + '</h3>' +
        '<div class="meta"><span class="badge">' + esc(c.category) + '</span>' +
        (isNewComp(c) ? ' <span class="badge badge-new">جديد</span>' : '') +
        (c.hasLessons ? ' <span class="badge badge-lessons">شرح + تدريب · ' + num(c.lessonsCount || 0) + ' درساً</span>' : '') + '</div>' +
        '<div class="meta">' + num(c.questions) + ' سؤال · ' + num(c.levelsCount) + ' مستوى</div>' +
        '<div class="grow"></div>' +
        '<a class="btn" href="#/comp/' + esc(c.slug) + '">ابدأ المسابقة</a></article>';
    }
    function countLabel(n) {
      if (n === 1) return 'مسابقة واحدة';
      if (n === 2) return 'مسابقتان';
      if (n >= 3 && n <= 10) return num(n) + ' مسابقات';
      return num(n) + ' مسابقة';
    }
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
      (level.questionCount ? '<p>' + num(level.questionCount) + ' سؤال في هذا المستوى</p>' : '') +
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
        ? '<p class="panel center">مسابقة شرح وتدريب: عند دخول كل مستوى تقرأ دروس القاعدة وأمثلتها أولاً، ' +
          'ثم تبدأ الأسئلة، ويمكنك مراجعة الشرح أثناء الجولة دون فقدانها.</p>' : '') +
      '<p class="muted">' + num(comp.questions) + ' سؤال · ' + num(comp.levelsCount) + ' مستوى · ' +
      'حد النجاح ' + num(settings().passMark) + '٪ · الجولة ' + num(settings().roundSize) + ' أسئلة</p>' +
      (user ? '' : '<p class="panel">لعبك كضيف لا يحفظ التقدم ولا يفتح المستويات التالية. ' +
        '<a href="#/login">أنشئ ملفاً محلياً</a> لحفظ تقدمك وشهاداتك على هذا الجهاز.</p>');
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
            return { levelTitle: level.title, questions: qs };
          });
        })
      : Store.loadBank(comp).then(function (bank) {
          var level = (bank.levels || []).filter(function (l) { return l.id === levelId; })[0];
          return {
            levelTitle: level ? level.title : levelId,
            questions: bank.questions.filter(function (q) { return q.levelId === levelId; }),
            lessons: Core.lessonsForLevel(bank, levelId)
          };
        });
    load.then(function (data) {
      if (!data.questions.length) throw new Error('لا توجد أسئلة في هذا المستوى.');
      function beginRound() {
        var user = Store.currentUser();
        var seen = user ? Store.getSeen(user, slug, levelId) : [];
        var picked = Core.pickRound(data.questions, Math.min(settings().roundSize, data.questions.length), seen);
        round = {
          comp: comp, levelId: levelId, levelTitle: data.levelTitle, user: user,
          lessons: data.lessons || [],
          questions: picked.map(function (q) { return Core.prepareQuestion(q); }),
          index: 0, correct: 0, answered: false, revealed: comp.type !== 'quran',
          timerId: null, timeLeft: 0, timerPaused: false, startedAt: Date.now()
        };
        drawQuestion();
      }
      /* بنك فيه دروس لهذا المستوى: الشرح والأمثلة أولاً، ثم زر بدء الأسئلة */
      if (data.lessons && data.lessons.length) {
        viewLessons(comp, levelId, data.levelTitle, data.lessons, data.questions.length, beginRound);
      } else {
        beginRound();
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
    var source = (q.reference ? '<p><strong>المرجع:</strong> ' + esc(q.reference) + '</p>' : '') +
      (q.sourceUrl ? '<p><strong>المصدر:</strong> <a href="' + esc(q.sourceUrl) + '" target="_blank" rel="noopener">' + esc(q.sourceUrl) + '</a></p>' : '') +
      (!q.reference && !q.sourceUrl ? '<p>مرجع هذا السؤال مذكور في صفحة «المصادر» بالمنصة ضمن مصادر مسابقة «' + esc(round.comp.name) + '».</p>' : '') +
      '<p class="muted">تنبيه: الشرح تعليمي موجز؛ في مسائل الدين ارجع إلى المصحف والكتب الموثوقة وأهل العلم، ولا يُبنى حكم أو فتوى على سؤال مسابقة.</p>';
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

  function finishRound() {
    var total = round.questions.length;
    var percent = Core.percentOf(round.correct, total);
    var pass = settings().passMark;
    var passed = percent >= pass;
    var cert = null;
    if (round.user) {
      Store.saveRoundResult(round.user, {
        comp: round.comp.slug, compName: round.comp.name, levelId: round.levelId,
        levelTitle: round.levelTitle, correct: round.correct, total: total,
        percent: percent, at: Date.now()
      });
      Store.markSeen(round.user, round.comp.slug, round.levelId,
        round.questions.map(function (q) { return q.id; }));
      if (passed) {
        cert = Store.addCertificate(round.user, {
          code: Core.makeVerifyCode(), comp: round.comp.slug, compName: round.comp.name,
          levelId: round.levelId, levelTitle: round.levelTitle, percent: percent,
          grade: Core.gradeFor(percent), date: new Date().toISOString().slice(0, 10)
        });
      }
    }
    app.innerHTML = '<div class="panel center"><h2>نتيجة الجولة</h2>' +
      '<p class="muted">' + esc(round.comp.name) + ' · ' + esc(round.levelTitle) + '</p>' +
      '<div class="result-score">' + num(percent) + '٪</div>' +
      '<p>أجبت عن ' + num(round.correct) + ' من ' + num(total) + ' أسئلة إجابة صحيحة.</p>' +
      '<p class="' + (passed ? 'ok' : 'error') + '">' +
      (passed ? 'مبارك! اجتزت المستوى بتقدير: ' + esc(Core.gradeFor(percent)) + '، وفُتح لك المستوى التالي إن وجد.'
              : 'لم تبلغ حد النجاح (' + num(pass) + '٪) بعد. راجع الشروح وحاول من جديد.') + '</p>' +
      (round.user ? '' : '<p class="muted">لعبت كضيف، فلم يُحفظ تقدمك. أنشئ ملفاً محلياً لحفظ النتائج والشهادات.</p>') +
      '<p class="row" style="justify-content:center">' +
      '<a class="btn" href="#/play/' + esc(round.comp.slug) + '/' + encodeURIComponent(round.levelId) + '">جولة جديدة</a>' +
      '<a class="btn" href="#/comp/' + esc(round.comp.slug) + '">مستويات المسابقة</a>' +
      (cert ? '<a class="btn primary" href="#/cert/' + esc(cert.code) + '">عرض الشهادة</a>' : '') +
      '<a class="btn" href="#/">كل المسابقات</a></p></div>';
    round = null;
  }

  /* ---------------- login / register ---------------- */
  function viewLogin() {
    app.innerHTML = '<div class="panel" style="max-width:520px;margin-inline:auto">' +
      '<h2>ملف المتسابق المحلي</h2>' +
      '<p class="muted">ملفك يُحفظ على هذا الجهاز فقط في هذه النسخة، وكلمة المرور تُحفظ كبصمة مملّحة لا بصيغتها الأصلية. ' +
      'المزامنة عبر الأجهزة تأتي مع ربط Firebase لاحقاً.</p>' +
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
          /* اسم سجّله المستخدم فعلاً: يُرفق بسجل زياراته للإدارة */
          if (window.VisitorLog) window.VisitorLog.rememberName(name);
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
    var html = '<h2>لوحة المتسابق: ' + esc(user) + '</h2>' +
      '<div class="stats-strip">' +
      '<div class="stat-chip"><b>' + num(p.rounds.length) + '</b>جولة</div>' +
      '<div class="stat-chip"><b>' + num(totalQ ? Math.round(totalCorrect / totalQ * 100) : 0) + '٪</b>الدقة</div>' +
      '<div class="stat-chip"><b>' + num(best) + '٪</b>أفضل نتيجة</div>' +
      '<div class="stat-chip"><b>' + num(passedKeys.length) + '</b>مستوى مجتاز</div>' +
      '<div class="stat-chip"><b>' + num(certs.length) + '</b>شهادة</div></div>';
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
      html += '<div class="panel"><h3>شهاداتي</h3><table><thead><tr>' +
        '<th>المسابقة</th><th>المستوى</th><th>النتيجة</th><th>التقدير</th><th></th></tr></thead><tbody>' +
        certs.map(function (c) {
          return '<tr><td>' + esc(c.compName) + '</td><td>' + esc(c.levelTitle) + '</td>' +
            '<td>' + num(c.percent) + '٪</td><td>' + esc(c.grade) + '</td>' +
            '<td><a class="btn small" href="#/cert/' + esc(c.code) + '">عرض وطباعة</a></td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    app.innerHTML = html;
  }

  /* ---------------- leaderboard ---------------- */
  function viewLeaderboard() {
    if (!settings().leaderboardVisible) {
      app.innerHTML = '<p class="panel">لوحة الصدارة مخفية حالياً من إعدادات الإدارة.</p>'; return;
    }
    var rows = Store.getLeaderboard();
    app.innerHTML = '<h2>لوحة الصدارة</h2><p class="muted">ترتيب محلي لملفات هذا الجهاز فقط في هذه النسخة؛ ' +
      'الترتيب العام عبر الأجهزة يأتي مع ربط Firebase.</p>' +
      (rows.length
        ? '<div class="panel"><table><thead><tr><th>#</th><th>المتسابق</th><th>مستويات مجتازة</th>' +
          '<th>الدقة</th><th>أفضل نتيجة</th><th>جولات</th></tr></thead><tbody>' +
          rows.map(function (r, i) {
            return '<tr><td>' + num(i + 1) + '</td><td>' + esc(r.name) + '</td><td>' + num(r.passedLevels) +
              '</td><td>' + num(r.accuracy) + '٪</td><td>' + num(r.best) + '٪</td><td>' + num(r.rounds) + '</td></tr>';
          }).join('') + '</tbody></table></div>'
        : '<p class="panel">لا توجد ملفات متسابقين على هذا الجهاز بعد.</p>');
  }

  /* ---------------- sources ---------------- */
  function viewSources() {
    app.innerHTML = '<h2>المصادر والتراخيص والتنبيهات</h2>' +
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
      num(catalog.competitions.length) + ' مسابقة و' + num(catalog.totalQuestions) + ' سؤالاً في مستويات متدرجة. ' +
      'تُفتح المستويات تباعاً عند اجتياز السابق بنسبة ' + num(settings().passMark) + '٪ فأكثر، ' +
      'وتصدر شهادة إنجاز تعليمية قابلة للطباعة برقم تحقق.</p>' +
      '<h3>الجهة المعدّة</h3><p>' + esc(CENTER.name) + '<br>تصميم وإعداد وترجمة المسابقات: ' +
      esc(CENTER.designer) + '<br>' + esc(CENTER.address) + '<br>' + esc(CENTER.phones) + '<br>' +
      '<a href="mailto:' + esc(CENTER.email) + '">' + esc(CENTER.email) + '</a></p>' +
      '<h3>تنبيهات</h3><p>المحتوى تعليمي عام؛ أسئلة الفقه ليست فتاوى، ونص القرآن الكريم بالرسم العثماني ' +
      'من مصدره المذكور في صفحة المصادر ويُرجع فيه إلى المصحف والتلقي عن معلّم متقن. ' +
      'الشهادات شهادات تعليمية من المسابقة ومركز المبتكرون وليست اعتماداً حكومياً أو أكاديمياً رسمياً.</p></div>';
  }

  /* ---------------- certificate + verify ---------------- */
  function certificateHTML(cert, userName) {
    return '<div class="certificate"><div class="seal" aria-hidden="true">۞</div>' +
      '<p class="muted">' + esc(CENTER.name) + '</p>' +
      '<h2>شهادة إنجاز</h2>' +
      '<p>تشهد منصة «اختبر معلوماتك — نور الإيمان والمعرفة» بأن</p>' +
      '<p class="name">' + esc(userName) + '</p>' +
      '<p>قد اجتاز مستوى «' + esc(cert.levelTitle) + '» في ' + esc(cert.compName) + '<br>' +
      'بنتيجة ' + num(cert.percent) + '٪ وتقدير: <strong>' + esc(cert.grade) + '</strong></p>' +
      '<p>بتاريخ ' + esc(cert.date) + ' · رقم التحقق: <strong dir="ltr">' + esc(cert.code) + '</strong></p>' +
      '<p class="muted">تصميم وإعداد وترجمة المسابقات: ' + esc(CENTER.designer) + '<br>' +
      esc(CENTER.address) + ' · ' + esc(CENTER.phones) + ' · ' + esc(CENTER.email) + '</p>' +
      '<p class="muted">شهادة تعليمية صادرة عن المسابقة ومركز المبتكرون، وليست اعتماداً حكومياً أو أكاديمياً رسمياً.</p></div>' +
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
    app.innerHTML = '<div class="panel" style="max-width:520px;margin-inline:auto"><h2>التحقق من شهادة</h2>' +
      '<form id="verifyForm"><div class="field"><label for="codeInput">رقم التحقق</label>' +
      '<input id="codeInput" dir="ltr" placeholder="NUR-XXXXX-XXXXX" required></div>' +
      '<button type="submit" class="btn primary">تحقق</button></form><div id="verifyResult"></div>' +
      '<p class="muted">التحقق في هذه النسخة محلي على هذا الجهاز؛ التحقق العام عبر الإنترنت يأتي مع ربط Firebase.</p></div>';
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

  function viewLessons(comp, levelId, levelTitle, lessons, questionCount, startRound) {
    app.innerHTML = '<h2>' + esc(comp.icon) + ' ' + esc(comp.name) + '</h2>' +
      '<p class="muted center">' + esc(levelTitle) + ' · ' + num(questionCount) + ' سؤال في هذا المستوى · ' +
      num(lessons.length) + ' دروس شرح قبل التدريب</p>' +
      '<p class="panel center">اقرأ شرح القاعدة وأمثلتها أولاً على مهل، ثم ابدأ الأسئلة. ' +
      'ويمكنك إعادة قراءة الشرح أثناء الجولة من زر «راجع شرح القاعدة» دون أن تفقد جولتك، ' +
      'واجتز المستوى بنسبة ' + num(settings().passMark) + '٪ فأكثر ليُفتح المستوى التالي.</p>' +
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

  /* ---------------- news ticker (الشريط الإخباري) ---------------- */
  function buildTicker() {
    var host = document.getElementById('newsTicker');
    if (!host || !catalog) return;
    var closed = false;
    try { closed = sessionStorage.getItem('nurquiz:tickerClosed') === '1'; } catch (e) { /* ignore */ }
    if (closed) { host.hidden = true; return; }
    var items = Core.tickerItems(catalog);
    var strip = items.map(function (it) {
      return '<span class="tick-item"><b class="tick-name">' + esc(it.name) + '</b> ' +
        '<span class="tick-info">' + esc(it.info) + '</span></span>' +
        '<span class="tick-sep" aria-hidden="true">◆</span>';
    }).join('');
    host.hidden = false;
    host.innerHTML =
      '<span class="tick-label">أخبار المسابقات</span>' +
      '<div class="tick-viewport" tabindex="0" aria-label="شريط معلومات المسابقات، مرّر أو المس لإيقاف الحركة">' +
        '<div class="tick-track" style="animation-duration:' + Math.max(60, items.length * 7) + 's">' +
          '<div class="tick-half">' + strip + '</div>' +
          '<div class="tick-half" aria-hidden="true">' + strip + '</div>' +
        '</div></div>' +
      '<button type="button" class="tick-close" id="tickerClose" aria-label="إغلاق الشريط الإخباري" title="إغلاق">×</button>';
    document.getElementById('tickerClose').addEventListener('click', function () {
      host.hidden = true;
      try { sessionStorage.setItem('nurquiz:tickerClosed', '1'); } catch (e) { /* ignore */ }
    });
    var viewport = host.querySelector('.tick-viewport');
    var resumeId = null;
    viewport.addEventListener('touchstart', function () {
      host.classList.add('tick-paused');
      if (resumeId) clearTimeout(resumeId);
    }, { passive: true });
    viewport.addEventListener('touchend', function () {
      resumeId = setTimeout(function () { host.classList.remove('tick-paused'); }, 3000);
    }, { passive: true });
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
      '<p class="muted center">إذاعة القرآن الكريم المصرية والمصحف المعلم في المقدمة، ثم أدوات إسلامية ودراسية وعلمية تعمل مباشرة في متصفحك بلا خادم وبلا حساب.</p>' +
      '<div class="tools-grid">' +

      /* مدخلا إذاعة القرآن الكريم المصرية والمصحف المعلم قبل بقية الأدوات */
      '<section class="tool-card"><h3>۞ إذاعة القرآن الكريم المصرية</h3>' +
      '<p class="muted">البث المباشر من القاهرة داخل المنصة، يعمل من أول ضغطة مع تحكم كامل في مستوى الصوت.</p>' +
      '<a class="btn primary" href="#/radio">▶ استمع للبث المباشر</a></section>' +
      '<section class="tool-card"><h3>۞ المصحف المعلم</h3>' +
      '<p class="muted">٥٠ قارئاً في قائمة واحدة، اختيار السورة والآيات والتكرار والتسميع، ومصدران لصوت كل آية.</p>' +
      '<a class="btn primary" href="#/mushaf">▶ ابدأ التلاوة والتكرار</a></section>' +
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
      '<section class="tool-card tool-wide"><h3>۞ مولّد خطة المراجعة</h3>' +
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

  /* ---------------- router ---------------- */
  function route() {
    stopTimer();
    stopToolTimer();
    if (window.QuranAudio) window.QuranAudio.stopAll();
    var hash = location.hash || '#/';
    var parts = hash.replace(/^#\//, '').split('/').map(decodeURIComponent);
    window.scrollTo(0, 0);
    if (!catalog) return;
    if (parts[0] === '' ) viewHome();
    else if (parts[0] === 'comp') viewComp(parts[1]);
    else if (parts[0] === 'play') viewPlay(parts[1], parts[2]);
    else if (parts[0] === 'login') viewLogin();
    else if (parts[0] === 'dashboard') viewDashboard();
    else if (parts[0] === 'leaderboard') viewLeaderboard();
    else if (parts[0] === 'tools') viewTools();
    else if (parts[0] === 'learn') {
      if (window.NourLearn && parts[1] && window.NourLearn.articleHTML) {
        app.innerHTML = window.NourLearn.articleHTML(parts[1]);
        if (window.NourLearn.wireArticles) window.NourLearn.wireArticles(app);
      } else if (window.NourLearn && window.NourLearn.renderLearn) window.NourLearn.renderLearn(app);
      else app.innerHTML = '<p class="error">الشروح التعليمية غير متاحة حالياً.</p>';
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
