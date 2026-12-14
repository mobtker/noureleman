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
    phones: '011152673101 · 01096494219',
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
    var links = '<a href="#/">المسابقات</a>';
    if (u) links += '<a href="#/dashboard">لوحتي</a>';
    if (s.leaderboardVisible) links += '<a href="#/leaderboard">لوحة الصدارة</a>';
    links += '<a href="#/sources">المصادر</a><a href="#/verify">التحقق من شهادة</a><a href="#/about">عن المنصة</a>';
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

  /* ---------------- home ---------------- */
  var homeState = { q: '', cat: 'الكل' };
  function viewHome() {
    var visible = catalog.competitions.filter(function (c) { return c.visible !== false; });
    var totalLevels = visible.reduce(function (a, c) { return a + c.levelsCount; }, 0);
    var html = '<section class="hero"><h2>نور الإيمان والمعرفة</h2>' +
      '<p>خمس وعشرون مسابقة تعليمية متدرجة من السهل إلى الأصعب: حفظ القرآن الكريم وتسميعه، ' +
      'الحديث والسيرة والفقه والتجويد، ولغات الكبار في روائع العربية والإنجليزية، ' +
      'والتاريخ والحضارة الإسلامية وجغرافيا العالم، والعلوم والتقنية والذكاء الاصطناعي والصحة والغذاء، ' +
      'إلى جانب المعرفة العامة وتنمية الذكاء ومسابقات الأطفال. ' +
      'اجتز كل مستوى بنسبة ' + num(settings().passMark) + '٪ فأكثر ليُفتح المستوى التالي وتحصل على شهادة إنجاز.</p>' +
      '<div class="stats-strip">' +
      '<div class="stat-chip"><b>' + num(visible.length) + '</b>مسابقة</div>' +
      '<div class="stat-chip"><b>' + num(catalog.totalQuestions) + '</b>سؤال</div>' +
      '<div class="stat-chip"><b>' + num(totalLevels) + '</b>مستوى ومحطة</div>' +
      '</div></section>' +
      '<div class="toolbar"><input type="search" id="searchBox" placeholder="ابحث عن مسابقة…" value="' + esc(homeState.q) + '" aria-label="بحث">' +
      '<div class="chips">' + CATEGORIES.map(function (c) {
        return '<button type="button" class="chip' + (homeState.cat === c ? ' active' : '') +
          '" data-cat="' + esc(c) + '">' + esc(c) + '</button>';
      }).join('') + '</div></div><div id="compGrid"></div>';
    app.innerHTML = html;
    function compCard(c) {
      return '<article class="card" style="--comp-color:' + esc(c.color) + '">' +
        '<div class="card-band" aria-hidden="true"></div>' +
        '<div class="icon" aria-hidden="true">' + esc(c.icon) + '</div>' +
        '<h3>' + esc(c.name) + '</h3>' +
        '<div class="meta"><span class="badge">' + esc(c.category) + '</span></div>' +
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
          (!homeState.q || c.name.indexOf(homeState.q) !== -1);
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
        (typeof b === 'number' ? 'العب من جديد' : 'ابدأ الجولة') + '</a>';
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
            questions: bank.questions.filter(function (q) { return q.levelId === levelId; })
          };
        });
    load.then(function (data) {
      if (!data.questions.length) throw new Error('لا توجد أسئلة في هذا المستوى.');
      var user = Store.currentUser();
      var seen = user ? Store.getSeen(user, slug, levelId) : [];
      var picked = Core.pickRound(data.questions, Math.min(settings().roundSize, data.questions.length), seen);
      round = {
        comp: comp, levelId: levelId, levelTitle: data.levelTitle, user: user,
        questions: picked.map(function (q) { return Core.prepareQuestion(q); }),
        index: 0, correct: 0, answered: false, revealed: comp.type !== 'quran',
        timerId: null, timeLeft: 0, startedAt: Date.now()
      };
      drawQuestion();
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
      '<div class="q-text">' + esc(q.question) + '</div><div id="optionsArea"></div>' +
      '<div id="feedbackArea"></div></div>';
    app.innerHTML = html;
    drawOptions();
    if (s.timerSeconds > 0) {
      round.timeLeft = s.timerSeconds;
      var box = document.getElementById('timerBox');
      box.textContent = 'الوقت: ' + num(round.timeLeft) + ' ث';
      round.timerId = setInterval(function () {
        round.timeLeft--;
        if (box) box.textContent = 'الوقت: ' + num(Math.max(round.timeLeft, 0)) + ' ث';
        if (round.timeLeft <= 0) { stopTimer(); if (!round.answered) answer(-1); }
      }, 1000);
    }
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
      (q.explanation ? '<p>' + esc(q.explanation) + '</p>' : '') +
      (q.reference ? '<p class="ref">المرجع: ' + esc(q.reference) + '</p>' : '') +
      (q.sourceUrl ? '<p class="ref">المصدر: <a href="' + esc(q.sourceUrl) + '" target="_blank" rel="noopener">' + esc(q.sourceUrl) + '</a></p>' : '') +
      '<p class="row"><button type="button" class="btn primary" id="nextBtn">' +
      (last ? 'عرض النتيجة' : 'السؤال التالي') + '</button>' +
      (round.comp.type === 'quran' && !isCorrect
        ? '<button type="button" class="btn" id="retryBtn">إعادة محاولة التسميع</button>' : '') +
      '</p></div>';
    document.getElementById('feedbackArea').innerHTML = fb;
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
      job.then(function () { renderNav(); location.hash = '#/dashboard'; })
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

  /* ---------------- router ---------------- */
  function route() {
    stopTimer();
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
    else if (parts[0] === 'sources') viewSources();
    else if (parts[0] === 'about') viewAbout();
    else if (parts[0] === 'cert') viewCert(parts[1]);
    else if (parts[0] === 'verify') viewVerify();
    else viewHome();
  }

  Store.loadCatalog().then(function (data) {
    catalog = data;
    renderNav();
    route();
    window.addEventListener('hashchange', function () { renderNav(); route(); });
  }).catch(showError);
})();
