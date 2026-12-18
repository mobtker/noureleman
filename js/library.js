/* ============================================================
   المكتبة الإسلامية الشاملة — نور الإيمان والمعرفة
   فهرس منظم لكتب تراثية مشهورة في كل فروع المعرفة، مع اهتمام
   بالكتب الدينية مقسمة بموضوعها. لا تُستضاف نصوص الكتب هنا؛
   القراءة والتحميل من مصادر خارجية مشروعة (المكتبة الشاملة،
   المكتبة الوقفية، أرشيف الإنترنت) عبر روابط بحث بعنوان الكتاب
   ومؤلفه، وحقوق الطبعات لأصحابها. المكتبة للاطلاع والتعلم
   وليست فتوى.
   الواجهة: window.NourLibrary.render(el)
   ============================================================ */
(function (root) {
  'use strict';

  var CATS = [
    'قرآن وتفسير', 'تجويد وقراءات', 'حديث وشروحه', 'سيرة نبوية',
    'فقه وأصوله', 'عقيدة', 'تزكية وأخلاق', 'أذكار وأدعية',
    'تاريخ إسلامي وتراجم', 'لغة عربية وأدب',
    'تاريخ وجغرافيا', 'علوم وطب وفلك', 'فلسفة ومنطق',
    'تربية وأطفال', 'معاجم وموسوعات'
  ];
  var QUICK = [
    { label: 'الكل', cat: '' },
    { label: 'قرآن', cat: 'قرآن وتفسير' },
    { label: 'حديث', cat: 'حديث وشروحه' },
    { label: 'سيرة', cat: 'سيرة نبوية' },
    { label: 'فقه', cat: 'فقه وأصوله' },
    { label: 'عقيدة', cat: 'عقيدة' },
    { label: 'تزكية', cat: 'تزكية وأخلاق' },
    { label: 'لغة', cat: 'لغة عربية وأدب' },
    { label: 'تاريخ', cat: 'تاريخ إسلامي وتراجم' },
    { label: '★ مفضلتي', cat: '__fav__' }
  ];
  var FAV_KEY = 'nurquiz:libraryFavs';

  var books = null;
  var loadPromise = null;
  var state = { q: '', cat: '', sub: '', century: '', level: '', sort: 'fame', showAll: false };
  var PAGE = 48;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function normAr(t) {
    return String(t || '').replace(/[\u064B-\u0652\u0640]/g, '')
      .replace(/[إأآا]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').toLowerCase().trim();
  }
  /* أرقام لاتينية بفواصل آلاف , (نصاً فقط؛ العزل عبر .num-ltr/bdi) */
  function num(n) {
    if (root.NourNum) return root.NourNum.fmt(n || 0);
    return Number(n || 0).toLocaleString('en-US');
  }
  function centuryOf(b) { return b.death ? Math.ceil(b.death / 100) : null; }
  function centuryLabel(c) {
    var names = ['', 'الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس',
      'السابع', 'الثامن', 'التاسع', 'العاشر', 'الحادي عشر', 'الثاني عشر',
      'الثالث عشر', 'الرابع عشر', 'الخامس عشر'];
    return 'القرن ' + (names[c] || c) + ' الهجري';
  }

  function favs() {
    try { return JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); }
    catch (e) { return []; }
  }
  function toggleFav(id) {
    var f = favs();
    var i = f.indexOf(id);
    if (i === -1) f.push(id); else f.splice(i, 1);
    try { localStorage.setItem(FAV_KEY, JSON.stringify(f)); } catch (e) { /* ignore */ }
    return f;
  }

  /* روابط مصادر مشروعة: بحث بعنوان الكتاب ومؤلفه، بلا تخمين معرّفات.
     الأنماط متحقق منها بطلبات حقيقية:
     shamela.ws/search?q= (نموذج البحث الرسمي في الموقع)
     waqfeya.net/search.php?q= (يعيد نتائج فعلية)
     archive.org/search?query= (واجهة بحث أرشيف الإنترنت) */
  function sourceLinks(b) {
    var q = encodeURIComponent(b.title + ' ' + b.author);
    var qt = encodeURIComponent(b.title);
    return [
      { name: 'المكتبة الشاملة', hint: 'قراءة وبحث في النص',
        href: 'https://shamela.ws/search?q=' + q },
      { name: 'المكتبة الوقفية', hint: 'طبعات مصورة للتحميل',
        href: 'https://waqfeya.net/search.php?q=' + q },
      { name: 'أرشيف الإنترنت', hint: 'نسخ مصورة متاحة',
        href: 'https://archive.org/search?query=' + encodeURIComponent('title:(' + b.title + ')') }
    ].concat(qt ? [] : []);
  }

  function load() {
    if (books) return Promise.resolve(books);
    if (!loadPromise) {
      loadPromise = fetch('data/library.json')
        .then(function (r) {
          if (!r.ok) throw new Error('library ' + r.status);
          return r.json();
        })
        .then(function (d) {
          books = (d && d.books) || [];
          return books;
        });
    }
    return loadPromise;
  }

  function counts() {
    var m = {};
    (books || []).forEach(function (b) { m[b.cat] = (m[b.cat] || 0) + 1; });
    return m;
  }

  function filtered() {
    var favSet = favs();
    var q = normAr(state.q);
    var list = (books || []).filter(function (b) {
      if (state.cat === '__fav__') { if (favSet.indexOf(b.id) === -1) return false; }
      else if (state.cat && b.cat !== state.cat) return false;
      if (state.sub && b.sub !== state.sub) return false;
      if (state.level && b.level !== state.level) return false;
      if (state.century) {
        var c = centuryOf(b);
        if (!c || String(c) !== String(state.century)) return false;
      }
      if (q && normAr(b.title + ' ' + b.author + ' ' + b.desc + ' ' + b.cat + ' ' + b.sub)
        .indexOf(q) === -1) return false;
      return true;
    });
    list.sort(function (a, b) {
      if (state.sort === 'alpha') return a.title.localeCompare(b.title, 'ar');
      if (state.sort === 'oldest') return (a.death || 9999) - (b.death || 9999);
      if (state.sort === 'newest') return (b.added || 0) - (a.added || 0);
      return (b.fame || 0) - (a.fame || 0);
    });
    return list;
  }

  function coverHTML(b) {
    /* غلاف رمزي هندسي بالعنوان، بلا صور ذوات أرواح */
    var hue = 0;
    for (var i = 0; i < b.title.length; i++) hue = (hue * 31 + b.title.charCodeAt(i)) % 360;
    var bg = 'linear-gradient(160deg, hsl(' + (140 + hue % 40) + ',55%,' +
      (20 + hue % 14) + '%), hsl(' + (150 + hue % 30) + ',60%,14%))';
    return '<div class="lib-cover" style="background:' + bg + '" aria-hidden="true">' +
      '<span class="lib-cover-star">۞</span>' +
      '<span class="lib-cover-title">' + esc(b.title) + '</span>' +
      '<span class="lib-cover-author">' + esc(b.author) + '</span></div>';
  }

  function cardHTML(b, favSet) {
    var isFav = favSet.indexOf(b.id) !== -1;
    return '<article class="lib-card">' + coverHTML(b) +
      '<div class="lib-card-body">' +
      '<h3>' + esc(b.title) + '</h3>' +
      '<p class="lib-author">' + esc(b.author) +
      (b.death ? ' <span class="muted">(ت ' + num(b.death) + 'هـ)</span>' : '') + '</p>' +
      '<p class="lib-desc">' + esc(b.desc) + '</p>' +
      '<div class="lib-badges"><span class="badge">' + esc(b.cat) + '</span>' +
      '<span class="badge badge-direct">' + esc(b.sub) + '</span>' +
      '<span class="badge badge-lessons">' + esc(b.level) + '</span></div>' +
      '<div class="lib-card-actions">' +
      '<button type="button" class="btn small primary" data-lib-details="' + esc(b.id) +
      '" aria-label="تفاصيل كتاب ' + esc(b.title) + ' وروابط قراءته">التفاصيل والقراءة</button>' +
      '<button type="button" class="btn small lib-fav' + (isFav ? ' is-fav' : '') +
      '" data-lib-fav="' + esc(b.id) + '" aria-pressed="' + (isFav ? 'true' : 'false') +
      '" aria-label="' + (isFav ? 'إزالة ' : 'إضافة ') + esc(b.title) +
      (isFav ? ' من المفضلة' : ' إلى المفضلة') + '">' + (isFav ? '★ في مفضلتي' : '☆ مفضلة') +
      '</button></div></div></article>';
  }

  function detailsHTML(b, favSet) {
    var isFav = favSet.indexOf(b.id) !== -1;
    var links = sourceLinks(b).map(function (s) {
      return '<a class="btn lib-source" href="' + esc(s.href) +
        '" target="_blank" rel="noopener noreferrer">' + esc(s.name) +
        '<small>' + esc(s.hint) + '</small></a>';
    }).join('');
    return '<div class="lib-details panel" role="region" aria-label="تفاصيل كتاب ' +
      esc(b.title) + '">' +
      '<div class="lib-details-head">' + coverHTML(b) +
      '<div><h3>' + esc(b.title) + '</h3>' +
      '<p class="lib-author">' + esc(b.author) +
      (b.death ? ' <span class="muted">(توفي ' + num(b.death) + 'هـ، ' +
        esc(centuryLabel(centuryOf(b))) + ')</span>' : '') + '</p>' +
      '<div class="lib-badges"><span class="badge">' + esc(b.cat) + '</span>' +
      '<span class="badge badge-direct">' + esc(b.sub) + '</span>' +
      '<span class="badge badge-lessons">مستوى ' + esc(b.level) + '</span></div>' +
      '<p>' + esc(b.desc) + '</p></div></div>' +
      '<h4 class="lib-sources-title">اقرأ أو حمّل من مصدر مشروع</h4>' +
      '<div class="lib-sources">' + links + '</div>' +
      '<p class="muted lib-rights">القراءة والتحميل من المصدر الخارجي نفسه، ' +
      'وحقوق الطبعات لأصحابها؛ المنصة فهرس منظم لا يستضيف نصوص الكتب. ' +
      'وكتب الفقه والعقيدة للاطلاع والتعلم، وليست فتوى.</p>' +
      '<p class="row">' +
      '<button type="button" class="btn small lib-fav' + (isFav ? ' is-fav' : '') +
      '" data-lib-fav="' + esc(b.id) + '" aria-pressed="' + (isFav ? 'true' : 'false') + '">' +
      (isFav ? '★ في مفضلتي' : '☆ أضف للمفضلة') + '</button>' +
      '<button type="button" class="btn small" data-lib-share="' + esc(b.id) +
      '">مشاركة الكتاب</button>' +
      '<button type="button" class="btn small" data-lib-close="1">إغلاق التفاصيل</button></p>' +
      '<p class="muted" data-lib-share-msg aria-live="polite"></p></div>';
  }

  function optionsHTML(values, current, allLabel) {
    return '<option value="">' + esc(allLabel) + '</option>' + values.map(function (v) {
      var val = typeof v === 'object' ? v.value : v;
      var lab = typeof v === 'object' ? v.label : v;
      return '<option value="' + esc(val) + '"' +
        (String(current) === String(val) ? ' selected' : '') + '>' + esc(lab) + '</option>';
    }).join('');
  }

  function subOptions() {
    var seen = {};
    (books || []).forEach(function (b) {
      if (!state.cat || state.cat === '__fav__' || b.cat === state.cat) seen[b.sub] = 1;
    });
    return Object.keys(seen).sort(function (a, b) { return a.localeCompare(b, 'ar'); });
  }
  function centuryOptions() {
    var seen = {};
    (books || []).forEach(function (b) {
      var c = centuryOf(b);
      if (c) seen[c] = 1;
    });
    return Object.keys(seen).map(Number).sort(function (a, b) { return a - b; })
      .map(function (c) { return { value: c, label: centuryLabel(c) }; });
  }

  function featuredHTML() {
    /* كتب مميزة مقترحة للبداية حسب الموضوع: الأشهر في كل تصنيف ديني */
    var picks = [];
    CATS.slice(0, 10).forEach(function (cat) {
      var top = (books || []).filter(function (b) { return b.cat === cat; })
        .sort(function (a, b) { return (b.fame || 0) - (a.fame || 0); })[0];
      if (top) picks.push(top);
    });
    if (!picks.length) return '';
    return '<section class="panel lib-featured"><h3>◆ كتب مميزة مقترحة للبداية</h3>' +
      '<p class="muted">أشهر كتاب مقترح من كل موضوع ديني، بداية موفقة قبل التوسع.</p>' +
      '<div class="lib-featured-row">' + picks.map(function (b) {
        return '<button type="button" class="lib-featured-item" data-lib-details="' +
          esc(b.id) + '"><span class="lib-featured-cat">' + esc(b.cat) + '</span>' +
          '<b>' + esc(b.title) + '</b><small>' + esc(b.author) + '</small></button>';
      }).join('') + '</div></section>';
  }

  function latestHTML() {
    var latest = (books || []).slice()
      .sort(function (a, b) { return (b.added || 0) - (a.added || 0); }).slice(0, 6);
    if (!latest.length) return '';
    return '<section class="panel lib-latest"><h3>◆ آخر ما أضيف إلى المكتبة</h3>' +
      '<div class="lib-featured-row">' + latest.map(function (b) {
        return '<button type="button" class="lib-featured-item" data-lib-details="' +
          esc(b.id) + '"><span class="lib-featured-cat">' + esc(b.cat) + '</span>' +
          '<b>' + esc(b.title) + '</b><small>' + esc(b.author) + '</small></button>';
      }).join('') + '</div></section>';
  }

  function render(el) {
    if (!el) return;
    el.innerHTML = '<section class="panel center"><h2>المكتبة الإسلامية الشاملة</h2>' +
      '<p class="loading">جارٍ تحميل فهرس المكتبة…</p></section>';
    load().then(function () { draw(el); }).catch(function () {
      el.innerHTML = '<section class="panel center"><h2>المكتبة الإسلامية الشاملة</h2>' +
        '<p class="error">تعذر تحميل فهرس المكتبة حالياً. حدّث الصفحة وحاول مجدداً.</p></section>';
    });
  }

  function draw(el) {
    var cnt = counts();
    var total = (books || []).length;
    var favSet = favs();
    var list = filtered();
    var shown = state.showAll ? list : list.slice(0, PAGE);

    var chips = QUICK.map(function (q) {
      var n = q.cat === '__fav__' ? favSet.length
        : q.cat ? (cnt[q.cat] || 0) : total;
      return '<button type="button" class="chip' + (state.cat === q.cat ? ' active' : '') +
        '" data-lib-chip="' + esc(q.cat) + '" aria-pressed="' +
        (state.cat === q.cat ? 'true' : 'false') + '">' + esc(q.label) +
        ' <span class="lib-chip-count">' + num(n) + '</span></button>';
    }).join('');

    var catOptions = CATS.filter(function (c) { return cnt[c]; })
      .map(function (c) { return { value: c, label: c + ' (' + num(cnt[c]) + ')' }; });

    el.innerHTML =
      '<section class="lib-hero panel">' +
      '<h2>۞ المكتبة الإسلامية الشاملة</h2>' +
      '<p>فهرس منظم لـ<b>' + num(total) + ' كتاباً</b> من أمهات كتب التراث في كل فروع المعرفة، ' +
      'واهتمام خاص بالكتب الدينية مقسمة بموضوعها: قرآن وتفسير وتجويد وقراءات وحديث وسيرة وفقه وعقيدة وتزكية وأذكار، ' +
      'إلى جانب التاريخ واللغة والأدب والعلوم والطب والفلك والفلسفة والتربية والمعاجم.</p>' +
      '<p class="muted">ابحث بالعنوان أو المؤلف، أو صفِّ بالتصنيف والموضوع والقرن والمستوى. ' +
      'القراءة والتحميل من مصادر مشروعة خارجية (المكتبة الشاملة، المكتبة الوقفية، أرشيف الإنترنت) وحقوق الطبعات لأصحابها؛ ' +
      'والمكتبة للاطلاع والتعلم وليست فتوى.</p>' +
      '<div class="lib-cat-counts">' + CATS.filter(function (c) { return cnt[c]; })
        .map(function (c) {
          return '<button type="button" class="lib-cat-count" data-lib-chip="' + esc(c) +
            '"><b>' + num(cnt[c]) + '</b>' + esc(c) + '</button>';
        }).join('') + '</div></section>' +

      '<section class="panel lib-controls" aria-label="بحث المكتبة وفلاترها">' +
      '<div class="field"><label for="libSearch">ابحث في المكتبة</label>' +
      '<input type="search" id="libSearch" placeholder="عنوان الكتاب أو المؤلف أو كلمة من الوصف…" ' +
      'value="' + esc(state.q) + '" aria-label="بحث في المكتبة بالعنوان أو المؤلف"></div>' +
      '<div class="chips lib-quick" role="group" aria-label="تصنيفات دينية سريعة">' + chips + '</div>' +
      '<div class="lib-filters">' +
      '<div class="field"><label for="libCat">التصنيف الرئيسي</label>' +
      '<select id="libCat">' + optionsHTML(catOptions, state.cat === '__fav__' ? '' : state.cat, 'كل التصنيفات') + '</select></div>' +
      '<div class="field"><label for="libSub">الموضوع الفرعي</label>' +
      '<select id="libSub">' + optionsHTML(subOptions(), state.sub, 'كل الموضوعات') + '</select></div>' +
      '<div class="field"><label for="libCentury">قرن وفاة المؤلف</label>' +
      '<select id="libCentury">' + optionsHTML(centuryOptions(), state.century, 'كل القرون') + '</select></div>' +
      '<div class="field"><label for="libLevel">المستوى المناسب</label>' +
      '<select id="libLevel">' + optionsHTML(['مبتدئ', 'متوسط', 'متقدم'], state.level, 'كل المستويات') + '</select></div>' +
      '<div class="field"><label for="libSort">ترتيب النتائج</label>' +
      '<select id="libSort">' + optionsHTML([
        { value: 'fame', label: 'الأشهر أولاً' },
        { value: 'alpha', label: 'أبجدي بالعنوان' },
        { value: 'oldest', label: 'الأقدم تأليفاً' },
        { value: 'newest', label: 'الأحدث إضافة' }
      ], state.sort, 'الأشهر أولاً').replace('<option value="">الأشهر أولاً</option>', '') +
      '</select></div></div>' +
      '<p class="row lib-result-line"><span aria-live="polite">النتائج: <b>' + num(list.length) +
      '</b> من ' + num(total) + ' كتاباً</span>' +
      '<button type="button" class="btn small" id="libClear">مسح البحث والفلاتر</button></p>' +
      '</section>' +

      '<div id="libDetails"></div>' +
      (state.q || state.cat || state.sub || state.century || state.level
        ? '' : featuredHTML() + latestHTML()) +

      (list.length
        ? '<div class="lib-grid">' + shown.map(function (b) { return cardHTML(b, favSet); }).join('') + '</div>' +
          (list.length > shown.length
            ? '<p class="center"><button type="button" class="btn primary" id="libShowAll">' +
              'إظهار كل النتائج (' + num(list.length) + ')</button></p>'
            : '')
        : '<p class="empty panel center">لا توجد كتب مطابقة لبحثك وفلاترك. ' +
          'جرّب كلمة أخرى أو امسح الفلاتر لعرض المكتبة كلها.</p>');

    wire(el);
  }

  function wire(el) {
    var search = el.querySelector('#libSearch');
    if (search) {
      search.addEventListener('input', function () {
        state.q = search.value; state.showAll = false;
        var pos = search.selectionStart;
        draw(el);
        var s2 = el.querySelector('#libSearch');
        if (s2) { s2.focus(); try { s2.setSelectionRange(pos, pos); } catch (e) { /* ignore */ } }
      });
    }
    function bindSelect(id, key) {
      var s = el.querySelector(id);
      if (!s) return;
      s.addEventListener('change', function () {
        state[key] = s.value; state.showAll = false;
        if (key === 'cat') state.sub = '';
        draw(el);
      });
    }
    bindSelect('#libCat', 'cat');
    bindSelect('#libSub', 'sub');
    bindSelect('#libCentury', 'century');
    bindSelect('#libLevel', 'level');
    bindSelect('#libSort', 'sort');

    var clear = el.querySelector('#libClear');
    if (clear) clear.addEventListener('click', function () {
      state = { q: '', cat: '', sub: '', century: '', level: '', sort: 'fame', showAll: false };
      draw(el);
    });
    var showAll = el.querySelector('#libShowAll');
    if (showAll) showAll.addEventListener('click', function () {
      state.showAll = true; draw(el);
    });

    el.onclick = function (ev) {
      var chip = ev.target.closest('[data-lib-chip]');
      if (chip) {
        state.cat = chip.getAttribute('data-lib-chip');
        state.sub = ''; state.showAll = false;
        draw(el);
        return;
      }
      var favBtn = ev.target.closest('[data-lib-fav]');
      if (favBtn) {
        toggleFav(favBtn.getAttribute('data-lib-fav'));
        var openId = el.querySelector('.lib-details [data-lib-fav]');
        draw(el);
        if (openId) openDetails(el, openId.getAttribute('data-lib-fav'), false);
        return;
      }
      var det = ev.target.closest('[data-lib-details]');
      if (det) { openDetails(el, det.getAttribute('data-lib-details'), true); return; }
      if (ev.target.closest('[data-lib-close]')) {
        var host = el.querySelector('#libDetails');
        if (host) host.innerHTML = '';
        return;
      }
      var share = ev.target.closest('[data-lib-share]');
      if (share) shareBook(el, share.getAttribute('data-lib-share'));
    };
  }

  function openDetails(el, id, scroll) {
    var b = (books || []).filter(function (x) { return x.id === id; })[0];
    var host = el.querySelector('#libDetails');
    if (!b || !host) return;
    host.innerHTML = detailsHTML(b, favs());
    if (scroll && host.scrollIntoView) host.scrollIntoView({ block: 'start' });
  }

  function shareBook(el, id) {
    var b = (books || []).filter(function (x) { return x.id === id; })[0];
    if (!b) return;
    var text = 'كتاب «' + b.title + '» لـ' + b.author + ' — في المكتبة الإسلامية الشاملة ' +
      'بمنصة نور الإيمان والمعرفة: https://mobtker.github.io/noureleman/#/library';
    var msg = el.querySelector('[data-lib-share-msg]');
    function done(t) { if (msg) msg.textContent = t; }
    if (navigator.share) {
      navigator.share({ title: b.title, text: text }).then(function () {
        done('تمت المشاركة.');
      }).catch(function () { /* ألغى المستخدم */ });
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        done('نُسخ نص المشاركة، الصقه حيث تشاء.');
      }).catch(function () { done(text); });
    } else {
      done(text);
    }
  }

  root.NourLibrary = {
    render: render,
    load: load,
    _state: state,
    _filtered: filtered,
    _sourceLinks: sourceLinks,
    _books: function () { return books; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
