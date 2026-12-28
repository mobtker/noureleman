/* noor-bot.js — «نور» بوت منصة «نور الإيمان والمعرفة» الذكي.
   ملف واحد مكتفٍ بذاته: يحقن أنماطه، ويضيف زراً عائماً «اسأل نور» ونافذة محادثة،
   ويجيب من بيانات المنصة الفعلية (data/catalog.json وdata/library.json تُجلب عند أول
   فتح وتُخزَّن مؤقتاً في جلسة التصفح) ومن موضوعات ثابتة مختصرة عن أقسام المنصة.
   بلا مفاتيح سرية ولا خادم ولا فتوى. الاستخدام: تضمين الملف في أي صفحة،
   أو برمجياً window.NoorBot.open() / close() / toggle().
   يخفي نفسه تلقائياً في شاشة السؤال (#/play/… أو وجود .quiz-box). */
(function () {
  'use strict';
  if (window.NoorBot) return;

  /* ---------- قاعدة المسارات: من عنوان هذا الملف نفسه حتى يعمل من أي صفحة ---------- */
  var scriptEl = document.currentScript ||
    document.querySelector('script[src*="noor-bot.js"]');
  var BASE = '';
  if (scriptEl && scriptEl.src) BASE = scriptEl.src.replace(/js\/noor-bot\.js(?:[?#].*)?$/, '');
  /* الصفحات الثابتة الفرعية لا تعرف مسارات SPA، فنوجّهها إلى index.html أولاً */
  var onIndex = /(?:^|\/)(?:index\.html)?$/.test(location.pathname);
  var PAGE = onIndex ? '' : BASE + 'index.html';
  function route(hash) { return PAGE + hash; }
  var WA = 'https://wa.me/201152673101';
  var WELCOME_NOTE = 'نتمنى لضيوف المنصة الفائدة والمتعة، ويسعدنا تلقي مقترحاتكم ' +
    'وتساؤلاتكم على الواتساب 01152673101.';

  /* ---------- أدوات نص عربي ---------- */
  function norm(s) {
    return String(s == null ? '' : s)
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')        /* تشكيل وتطويل */
      .replace(/[إأآٱ]/g, 'ا').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ء/g, '')
      .replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); })
      .toLowerCase().replace(/[^\u0627-\u064Aa-z0-9]+/g, ' ').trim(); /* حروف فقط: ؟ ، ؛ فواصل */
  }
  var STOP = {};
  ('في من الي على عن ما ماذا كيف هل كم اين متي لماذا اريد عايز ابحث عني لي لو سمحت ' +
   'المنصه منصه موقع صفحه قسم عند لدي يوجد توجد هناك هذا هذه ذلك التي الذي ان انا نحن ' +
   'مع او ثم بعد قبل عندي افضل احسن ممكن يمكن اعرف قل لي اخبرني دلني وريني اعرض اظهر ' +
   'هي هو ومن وما ولا مسابقه مسابقات كتاب كتابا كتب مكتبه اقترح رشح موضوع')
    .split(' ').forEach(function (w) { STOP[norm(w)] = 1; });
  function tokens(s) {
    return norm(s).split(' ').filter(function (w) { return w.length > 1 && !STOP[w]; });
  }
  /* صيغ الكلمة: بلا «ال» التعريف أيضاً حتى يطابق «حديث» «الحديث» */
  function forms(w) {
    var out = [w];
    if (w.indexOf('لل') === 0 && w.length > 4) { out.push('ال' + w.slice(2)); out.push(w.slice(2)); }
    if (w.indexOf('ال') === 0 && w.length > 4) out.push(w.slice(2));
    else out.push('ال' + w);
    return out;
  }
  function has(q, words) { /* q نص مطبَّع */
    return words.some(function (w) { return q.indexOf(norm(w)) !== -1; });
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function num(n) { return Number(n || 0).toLocaleString('ar-EG'); }
  function plural(n, one, two, few, many) {
    n = Number(n);
    if (n === 1) return one; if (n === 2) return two;
    if (n >= 3 && n <= 10) return num(n) + ' ' + few;
    return num(n) + ' ' + many;
  }
  var compWord = function (n) { return plural(n, 'مسابقة واحدة', 'مسابقتان', 'مسابقات', 'مسابقة'); };
  var quesWord = function (n) { return plural(n, 'سؤال واحد', 'سؤالان', 'أسئلة', 'سؤالاً'); };
  var lvlWord  = function (n) { return plural(n, 'مستوى واحد', 'مستويان', 'مستويات', 'مستوى ومحطة'); };
  var bookWord = function (n) { return plural(n, 'كتاب واحد', 'كتابان', 'كتب', 'كتاباً'); };

  /* ---------- البيانات: جلب عند أول فتح + تخزين مؤقت بالجلسة ---------- */
  var dataPromise = null, DATA = null;
  function fetchJSON(url) {
    return fetch(url, { credentials: 'same-origin' }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    });
  }
  function loadData() {
    if (DATA) return Promise.resolve(DATA);
    if (dataPromise) return dataPromise;
    try {
      var cached = sessionStorage.getItem('noor-bot:data:v2');
      if (cached) { DATA = JSON.parse(cached); return Promise.resolve(DATA); }
    } catch (e) { /* التخزين اختياري */ }
    dataPromise = Promise.all([
      fetchJSON(BASE + 'data/catalog.json'),
      fetchJSON(BASE + 'data/library.json')
    ]).then(function (res) {
      var comps = (res[0].competitions || []).filter(function (c) { return c.visible !== false; });
      DATA = {
        comps: comps,
        totalQuestions: res[0].totalQuestions ||
          comps.reduce(function (a, c) { return a + (c.questions || 0); }, 0),
        books: res[1].books || []
      };
      try { sessionStorage.setItem('noor-bot:data:v2', JSON.stringify(DATA)); } catch (e) { /* حجم/خصوصية */ }
      return DATA;
    }).catch(function () { dataPromise = null; return null; });
    return dataPromise;
  }

  /* ---------- بحث بالكلمات في المسابقات والكتب ---------- */
  function scoreText(queryTokens, fields) { /* fields: [{text, weight}] */
    var score = 0, matched = 0;
    queryTokens.forEach(function (t) {
      var best = 0;
      forms(t).forEach(function (f) {
        fields.forEach(function (field) {
          /* مطابقة كلمة كاملة أو بادئة طويلة، لا مقطعاً قصيراً داخل كلمة أخرى */
          var hit = field.norm.split(' ').some(function (w) {
            return w === f || (f.length >= 4 && w.indexOf(f) === 0) ||
              (w.length >= 4 && f.indexOf(w) === 0 && f.length - w.length <= 2);
          });
          if (hit) best = Math.max(best, field.weight);
        });
      });
      if (best) { matched++; score += best; }
    });
    return { score: score, matched: matched };
  }
  function searchComps(qTokens) {
    if (!DATA) return [];
    return DATA.comps.map(function (c) {
      var r = scoreText(qTokens, [
        { norm: norm(c.name), weight: 4 },
        { norm: norm(c.category), weight: 2 },
        { norm: norm(c.keywords || ''), weight: 3 },
        { norm: norm((c.levels || []).map(function (l) { return l.title; }).join(' ')), weight: 2 },
        { norm: norm(String(c.slug || '').replace(/_/g, ' ')), weight: 2 }
      ]);
      return { comp: c, score: r.score - norm(c.name).length / 200, matched: r.matched };
    }).filter(function (x) { return x.matched > 0; })
      .sort(function (a, b) { return b.score - a.score || b.matched - a.matched; });
  }
  function searchBooks(qTokens) {
    if (!DATA) return [];
    return DATA.books.map(function (b) {
      var r = scoreText(qTokens, [
        { norm: norm(b.title), weight: 4 },
        { norm: norm(b.author), weight: 3 },
        { norm: norm((b.cat || '') + ' ' + (b.sub || '')), weight: 2 },
        { norm: norm(b.desc), weight: 1 }
      ]);
      /* العنوان الأقصر الأشهر يتقدم عند تساوي المطابقة: «صحيح البخاري» قبل شروحه */
      var bonus = (b.fame || 0) / 200 - norm(b.title).length / 120;
      var phrase = qTokens.join(' '), titleNorm = norm(b.title);
      if (phrase.length > 3 && titleNorm.indexOf(phrase) === 0) bonus += 4;
      else if (phrase.length > 3 && titleNorm.indexOf(phrase) !== -1) bonus += 2;
      return { book: b, score: r.score + bonus, matched: r.matched };
    }).filter(function (x) { return x.matched > 0; })
      .sort(function (a, b) { return b.score - a.score || b.matched - a.matched; });
  }
  function categoriesOf(list, key) {
    var map = {}, order = [];
    list.forEach(function (x) {
      var k = x[key] || 'أخرى';
      if (!map[k]) { map[k] = 0; order.push(k); }
      map[k]++;
    });
    return order.map(function (k) { return { name: k, count: map[k] }; });
  }

  /* ---------- صياغة الإجابات ---------- */
  function ans(text, actions) { return { text: text, actions: actions || [] }; }
  function act(label, hash) { return { label: label, href: route(hash) }; }
  function waAct(label) { return { label: label || 'واتساب مركز المبتكرون', href: WA, external: true }; }

  function compAnswer(c) {
    var extra = '';
    if (c.isNew) {
      extra = ' وهي من أحدث مسابقات المنصة' +
        ((c.levels && c.levels.length)
          ? '، ومستوياتها: ' + c.levels.map(function (l) {
              return l.title.replace(/^المستوى [^·]+·\s*/, '');
            }).join('، ') + '.'
          : '.');
    }
    return ans('«' + c.name + '» — تصنيفها: ' + (c.category || '—') + '، وفيها ' +
      quesWord(c.questions) + ' موزعة على ' + lvlWord(c.levelsCount) +
      ' متدرجة تُفتح تباعاً باجتياز السابق.' + extra + ' تبدأ كضيف من أول مستوى، ' +
      'وبحساب كامل تحفظ تقدمك وشهادتك برقم دولي، وتُرحَّل بياناتك لقاعدة بيانات المنصة فور ربطها.',
      [act('افتح ' + c.name, '#/comp/' + c.slug), act('كل المسابقات', '#/')]);
  }
  function bookAnswer(b) {
    var text = '«' + b.title + '» لمؤلفه ' + (b.author || '—') +
      (b.death ? ' (توفي ' + num(b.death) + 'هـ)' : '') +
      ' — في المكتبة ضمن تصنيف «' + (b.cat || '—') + '»' +
      (b.sub ? ' / ' + b.sub : '') + (b.level ? '، ومستواه: ' + b.level : '') + '.';
    if (b.desc) text += ' ' + b.desc;
    return ans(text, [act('افتح المكتبة وابحث عنه', '#/library')]);
  }
  function suggestAnswer(qTokens, topicText) {
    var comps = searchComps(qTokens).slice(0, 3);
    var books = searchBooks(qTokens).filter(function (x) { return x.score >= 2; }).slice(0, 3);
    if (!comps.length && !books.length) return null;
    var lines = [], actions = [];
    if (comps.length) {
      lines.push('مسابقات تناسب «' + topicText + '»: ' +
        comps.map(function (x) { return '«' + x.comp.name + '» (' + quesWord(x.comp.questions) + ')'; }).join('، ') + '.');
      comps.forEach(function (x) { actions.push(act(x.comp.name, '#/comp/' + x.comp.slug)); });
    }
    if (books.length) {
      lines.push('ومن المكتبة: ' +
        books.map(function (x) { return '«' + x.book.title + '» لـ' + x.book.author; }).join('، ') + '.');
      actions.push(act('تصفح المكتبة', '#/library'));
    }
    return ans(lines.join('\n'), actions.slice(0, 4));
  }

  var STATIC = [
    { keys: ['تشكيل', 'شكل النص', 'تشكيل النصوص', 'حركات النص', 'اضبط النص'],
      make: function () { return ans(
        'أداة تشكيل النصوص العربية في صفحة الأدوات: الصق نصك واضغط زر «تشكيل النصوص العربية» ' +
        'في أعلى الأدوات فتظهر وحدها مع شرحها، ثم اختر تشكيلاً كاملاً قدر الإمكان أو أواخر الكلمات فقط ' +
        'واضغط «شكّل النص» وانسخ النتيجة. هي مساعد بقواعد ومعجم محلي ولا تغني عن مراجعة طالب العلم، ' +
        'خاصة النصوص الشرعية والشعر.',
        [act('افتح الأدوات وتشكيل النصوص', '#/tools')]); } },
    { keys: ['المصاحف', 'مصاحف', 'اقسام المصحف', 'انواع المصحف'],
      make: function () { return ans(
        'قسم «المصاحف» يجمع ثلاثة مصاحف في مكان واحد: المصحف المعلم للاستماع والتكرار آية آية ' +
        'بصوت الشيخ الذي تختاره من ٥٠ خيار تلاوة، ومصحف المدينة المنورة الورقي بصفحات المصحف ' +
        'المصورة كما في الطبعة وبأسفلها التفسير الميسر، وتسميع القرآن من مصحف مكة بإخفاء النص ' +
        'وكشفه كلمة كلمة والتصحيح بصوت القارئ. اختر بطاقة واضغط زر الدخول.',
        [act('افتح المصاحف الثلاثة', '#/masahif'), act('مصحف المدينة الورقي', '#/madinah'),
         act('تسميع مصحف مكة', '#/tasmee')]); } },
    { keys: ['مصحف المدينه', 'مصحف المدينة', 'المصحف الورقي', 'صفحات المصحف', 'صفحه مصحف', 'تفسير ميسر اسفل'],
      make: function () { return ans(
        'مصحف المدينة المنورة الورقي: اختر اسم السورة والآيات من/إلى ثم اضغط «عرض» فتظهر ' +
        'صفحة المصحف الورقية المصورة كما في طبعة المدينة، مع تقليب سلس للسابق والتالي ' +
        'وانتقال لصفحة برقمها من ١ إلى ٦٠٤ وتكبير الصورة وملء العرض، وأسفل كل صفحة ' +
        'التفسير الميسر ومعاني كلمات اختيارية، وبديل نصي كبير عند تعذر تحميل الصورة.',
        [act('افتح مصحف المدينة الورقي', '#/madinah'), act('كل المصاحف', '#/masahif')]); } },
    { keys: ['ترجمات القران', 'ترجمه القران', 'يوسف علي', 'معاني القران بالانجليزيه', 'ترجمه معتمده', 'sahih international'],
      make: function () { return ans(
        'قسم ترجمات القرآن الكريم فيه 18 ترجمة معتمدة مشهورة في 14 لغة، منها الإنجليزية يوسف علي ' +
        'وصحيح إنترناشونال، والفرنسية حميد الله، والألمانية والتركية والأوردية والفارسية وغيرها. ' +
        'اختر الترجمة والسورة والآيات واضغط عرض فيظهر النص العثماني وترجمة معانيه آية آية. ' +
        'تنبيه: الترجمة نقل للمعاني وليست قرآناً.',
        [act('افتح ترجمات القرآن الكريم', '#/translations')]); } },
    { keys: ['تسميع مصحف مكه', 'مصحف مكه', 'سمّع', 'اسمع لنفسي', 'اختبر حفظي'],
      make: function () { return ans(
        'أداة تسميع القرآن من مصحف مكة: اختر السورة والآيات والقارئ ثم بدء التسميع، فيُخفى النص ' +
        'وتكشفه كلمة كلمة أو آية آية، وتشغّل صوت الآية للتصحيح، وتعلّم أتقنتها أو أخطأت فيها ' +
        'ويُحفظ تقدمك على جهازك.',
        [act('ابدأ التسميع — مصحف مكة', '#/tasmee'), act('المصحف المعلم', '#/mushaf')]); } },
    { keys: ['لغه المنصه', 'تغيير اللغه', 'بالانجليزيه', 'english', 'francais', 'deutsch', 'turkce', 'اردو', 'فارسي'],
      make: function () { return ans(
        'يمكنك استخدام واجهة المنصة بالعربية والإنجليزية والفرنسية والألمانية والتركية والأوردية ' +
        'والفارسية والإسبانية والإندونيسية من مبدّل اللغة أعلى الصفحة. بصدق: أسئلة المسابقات ومحتوى ' +
        'المكتبة بالعربية حالياً، وترجمات معاني القرآن متاحة في قسم الترجمات.',
        [act('ترجمات القرآن الكريم', '#/translations'), act('الدليل', '#/guide')]); } },
    { keys: ['معدل تراكمي', 'gpa', 'حاسبه معدل', 'مراجعه متباعده', 'هدف قراءه', 'خصم وضريبه', 'تنظيف نص', 'تكرار كلمات', 'فروق تواريخ', 'محول عملات'],
      make: function () { return ans(
        'في الأدوات أدوات جديدة لطالب العلم: حاسبة معدل تراكمي GPA، ومخطط مراجعة متباعدة، ' +
        'وهدف قراءة يومي، وحاسبة خصم وضريبة، وتنظيف نص عربي، وتكرار كلمات وكلمات مفتاحية، ' +
        'وفروق تواريخ ومواعيد تسليم، ومحول عملات بأسعار يدوية تدخلها بنفسك. ' +
        'في أعلى صفحة الأدوات زر لكل أداة، اضغط زرها فتظهر وحدها مع شرح فائدتها وكيفية استخدامها.',
        [act('افتح الأدوات المفيدة', '#/tools')]); } },
    { keys: ['المصحف المعلم', 'مصحف', 'تلاوه', 'تسميع', 'القارئ', 'شيخ', 'تكرار الايات', 'تفسير ميسر', 'علامات مرجعيه'],
      make: function () { return ans(
        'المصحف المعلم في ٤ خطوات: ١) اختر الشيخ من ٥٠ خيار تلاوة في قائمة واحدة، ' +
        '٢) اختر السورة من السور الـ١١٤، ٣) حدّد الآيات من/إلى، ٤) اختر عدد مرات التكرار ' +
        '(أو تكراراً مستمراً)، ثم اضغط «تشغيل التلاوة والتكرار». تُظلَّل الآية الجارية، ' +
        'ولكل آية مصدران للصوت. واضغط أي آية لعرض تفسيرها الميسر أو حفظ علامة مرجعية عندها، ' +
        'وبعد التكرار أخفِ النص وسمّع من حفظك في خطوة التسميع.',
        [act('افتح المصحف المعلم', '#/mushaf'), act('إذاعة القرآن', '#/radio')]); } },
    { keys: ['اذاعه', 'راديو', 'بث مباشر', 'استمع للقرآن', 'اسمع قرآن'],
      make: function () { return ans(
        'إذاعة القرآن الكريم المصرية ببثها المباشر من القاهرة داخل المنصة، ' +
        'مع تحكم كامل في مستوى الصوت. اضغط زر التشغيل في صفحتها وستعمل مباشرة.',
        [act('افتح إذاعة القرآن الكريم', '#/radio'), act('المصحف المعلم', '#/mushaf')]); } },
    { keys: ['مواريث', 'ميراث', 'تركه', 'ورثه', 'فرائض', 'تقسيم التركه', 'انصبه'],
      make: function () { return ans(
        'حاسبة المواريث الشرعية في صفحة الأدوات: تُدخل الورثة الموجودين وقيمة التركة ' +
        'فتحسب لك الأنصبة الشرعية لكل وارث ومقدار نصيبه. تنبيه مهم: نتيجتها استرشادية تعليمية ' +
        'وليست فتوى ولا قسمة ملزمة؛ فقبل تقسيم تركة حقيقية تُسدَّد الديون وتُنفَّذ الوصية في حدودها، ' +
        'والحالات المركبة (كالحجب والعول والرد والمناسخات واختلاف الورثة) يُرجع فيها إلى أهل العلم ' +
        'والمحكمة المختصة.',
        [act('افتح حاسبة المواريث في الأدوات', '#/tools'), act('المكتبة الإسلامية', '#/library')]); } },
    { keys: ['نصاب', 'زكاه الذهب', 'زكاه الفضه', 'ذهب وفضه'],
      make: function () { return ans(
        'أداة نصاب الذهب والفضة في صفحة الأدوات: تُدخل ما عندك من ذهب أو فضة وسعر الجرام اليوم ' +
        'فتعرف هل بلغ النصاب الشرعي (نصاب الذهب ٨٥ جراماً) ومقدار الزكاة المستحقة عند حولان الحول. ' +
        'الحساب استرشادي بسعر اليوم الذي تدخله، وليس فتوى؛ وللحالات الخاصة راجع أهل العلم.',
        [act('افتح أدوات النصاب والزكاة', '#/tools')]); } },
    { keys: ['خطه ختمه', 'ختمه', 'خطه حفظ', 'جدول حفظ', 'احفظ القران في', 'اختم القران'],
      make: function () { return ans(
        'أداة خطة الختمة والحفظ في صفحة الأدوات: حدّد هدفك (ختمة قراءة أو حفظ) والمدة بالأيام ' +
        'فتوزع لك المقدار اليومي بالصفحات والأجزاء. وللحفظ نفسه استعن بالمصحف المعلم: ' +
        'اختر الآيات وكرّرها بتلاوة شيخك ثم سمّع من حفظك بإخفاء النص.',
        [act('افتح خطة الختمة والحفظ', '#/tools'), act('المصحف المعلم', '#/mushaf')]); } },
    { keys: ['عداد كلمات', 'عدد الكلمات', 'عد الكلمات', 'عدد الحروف', 'عد الحروف', 'كلمات النص'],
      make: function () { return ans(
        'عدّاد الكلمات والحروف في صفحة الأدوات: الصق نصك فيعدّ لك الكلمات والحروف والجمل والفقرات ' +
        'مباشرة في متصفحك دون إرسال النص لأي خادم — مفيد لطالب العلم والباحث في ضبط حجم بحثه.',
        [act('افتح عدّاد الكلمات والحروف', '#/tools')]); } },
    { keys: ['تحويل الارقام', 'ارقام مشرقيه', 'ارقام غربيه', 'الارقام العربيه', 'ارقام عربي', 'حول الارقام'],
      make: function () { return ans(
        'أداة تحويل الأرقام في صفحة الأدوات تحوّل بين الأرقام المشرقية (١٢٣) والغربية (123) ' +
        'في أي نص تلصقه، ذهاباً وإياباً، دون تغيير باقي النص.',
        [act('افتح محوّل الأرقام', '#/tools')]); } },
    { keys: ['ادوات', 'اذكار', 'قبله', 'زكاه', 'مواقيت الصلاه', 'تسبيح', 'هجري', 'حاسبه', 'مؤقت', 'خطه مراجعه', 'تحويل وحدات', 'حاسبه العمر', 'احسب عمري'],
      make: function () { return ans(
        'الأدوات البرمجية لطالب العلم تعمل في متصفحك بلا حساب: إذاعة القرآن والمصحف المعلم في المقدمة، ' +
        'وحاسبة المواريث الشرعية (استرشادية لا فتوى)، وخطة الختمة والحفظ، وعدّاد الكلمات والحروف، ' +
        'وتحويل الأرقام المشرقية والغربية، ونصاب الذهب والفضة وحاسبة زكاة المال، ' +
        'ثم أذكار الصباح والمساء، واتجاه القبلة، ومواقيت الصلاة الحسابية، وعدّاد التسبيح، ' +
        'وتحويل التاريخ الهجري والميلادي، وحاسبة نسبة النجاح والتقدير، ومؤقّت المذاكرة، ' +
        'ومولّد خطة المراجعة الأسبوعية، وحاسبة العمر ومحوّل الوحدات وآلة حاسبة علمية مبسطة.',
        [act('افتح الأدوات المفيدة', '#/tools'), act('خطة المراجعة', '#/tools/plan')]); } },
    { keys: ['ضيف', 'بدون حساب', 'بلا حساب', 'بدون تسجيل', 'اجرب', 'تجربه'],
      make: function () { return ans(
        'تستطيع البدء كضيف فوراً من أي مسابقة دون حساب، لكن بحدود: أول مستوى/محطة فقط، ' +
        'وجولتك في ذاكرة جلسة التصفح وتزول بإغلاقها — لا تُحفظ نتيجتها ولا تفتح مستوى تالياً ' +
        'ولا تصدر شهادة. للحفظ وفتح المستويات والشهادة أنشئ حساباً كاملاً على المنصة.',
        [act('جرّب جولة كضيف في جزء عمّ', '#/play/quran/part_30'),
         act('إنشاء حساب كامل', '#/login/register'), act('اختر مسابقة', '#/')]); } },
    { keys: ['ملف محلي', 'ملفا محليا', 'ملف محليا', 'انشئ ملف', 'حساب', 'تسجيل', 'دخول', 'انشاء ملف', 'ملفي', 'كلمه سر', 'كلمه مرور', 'نسيت'],
      make: function () { return ans(
        'الملف المحلي يُنشأ باسم وكلمة سر من صفحة الدخول، ويحفظ تقدمك ونتائجك وشهاداتك ' +
        'على هذا الجهاز فقط — لا يُرفع إلى خادم ولا يراه غير من يستخدم جهازك، ' +
        'فلا ينتقل لجهاز آخر ولا يُسترد إن مُسحت بيانات المتصفح. يُنصح باسم مستعار، ولا سيما للأطفال.',
        [act('دخول / ملف جديد', '#/login'), act('ملفي', '#/dashboard'), act('الخصوصية', '#/privacy')]); } },
    { keys: ['شهاده', 'شهادات', 'تحقق من شهاده', 'رقم التحقق', 'طباعه الشهاده'],
      make: function () { return ans(
        'عند اجتيازك مستوى بحسابك تصدر لك شهادة تدريب قابلة للطباعة برقم تسلسلي دولي، ' +
        'تجدها في «ملفي». هي شهادة تعليمية من المسابقة ومركز المبتكرون، ليست اعتماداً حكومياً ' +
        'أو أكاديمياً رسمياً، والتحقق منها يكون على جهاز إصدارها نفسه. الضيف لا تصدر له شهادة.',
        [act('التحقق من شهادة', '#/verify'), act('ملفي وشهاداتي', '#/dashboard')]); } },
    { keys: ['صداره', 'ترتيب', 'الاوائل', 'نقاطي', 'لوحه'],
      make: function () { return ans(
        'لوحة الصدارة محلية: ترتّب ملفات هذا الجهاز فقط بعدد المستويات المجتازة والدقة وأفضل نتيجة، ' +
        'ولا تُنشر أسماء أو نتائج خارج جهازك — ولا سيما أسماء الأطفال ونتائجهم.',
        [act('لوحة الصدارة المحلية', '#/leaderboard'), act('ملفي', '#/dashboard')]); } },
    { keys: ['اخطائي', 'مراجعه اخطاء', 'اخطاء', 'غلطت'],
      make: function () { return ans(
        'بعد كل جولة اضغط «مراجعة أخطائي» لترى أسئلتك الخاطئة مع الصواب وتمرين مشابه لكل خطأ. ' +
        'المراجعة من ذاكرة جلسة التصفح فقط، لا تُحفظ دائماً ولا يراها غيرك، فافتحها قبل إغلاق الجلسة.',
        [act('مراجعة أخطائي', '#/review'), act('اختر مسابقة', '#/')]); } },
    { keys: ['بلغ عن سؤال', 'بلاغ', 'سؤال خطا', 'خطا في سؤال', 'تصحيح سؤال', 'اجابه خاطئه'],
      make: function () { return ans(
        'لبلاغ عن سؤال: أثناء الجولة أو في مراجعة الأخطاء اضغط «بلّغ عن سؤال» أسفل السؤال، ' +
        'واختر السبب واكتب تصحيحك، ثم أرسله واتساب لمركز المبتكرون — يتضمن رقم السؤال وسببه وتصحيحك فقط.',
        [waAct('إرسال بلاغ واتساب'), act('مراجعة أخطائي', '#/review')]); } },
    { keys: ['مسار انسب', 'من اين ابدا', 'منين ابدا', 'ابدأ منين', 'ابدأ ازاي', 'كيف ابدا', 'ارشح لي', 'انصحني'],
      make: function () { return ans(
        'في أعلى الصفحة الرئيسية قسم «ابدأ بالمسار الأنسب»: اختر هدفك ومن يلعب ووقتك المتاح، ' +
        'وسيقترح عليك المسابقة والمستوى المناسبين. أو جرّب جولة ضيف في جزء عمّ مباشرة، ' +
        'واقرأ «الدليل» القصير خطوة بخطوة.',
        [act('المسار الأنسب في الرئيسية', '#/'),
         act('الدليل', '#/guide'),
         act('جرّب جولة كضيف', '#/play/quran/part_30')]); } },
    { keys: ['دليل', 'شرح المنصه', 'شروح', 'مقالات', 'تعليميه', 'فيديو', 'طريقه الاستخدام', 'كيف استخدم المنصه'],
      make: function () { return ans(
        'الدليل القصير إحدى عشرة خطوة: البدء كضيف، المسابقات، المكتبة، المصحف، الإذاعة، الأدوات، واسأل نور. ' +
        'وفي صفحة الدليل فيديو شرح قصير أيضاً، ودليل المسابقات الثابت يجمع كل مسابقة في صفحة مستقلة.',
        [act('الدليل والفيديو', '#/guide'),
         act('المكتبة الإسلامية', '#/library'),
         { label: 'دليل المسابقات الثابت', href: BASE + 'competitions/index.html' }]); } },
    { keys: ['تواصل', 'عنوان', 'مركز المبتكرون', 'واتساب', 'تليفون', 'هاتف', 'بريد', 'ايميل', 'مكانكم', 'سعر', 'اسعار', 'بكام', 'اشتراك', 'مجاني'],
      make: function () { return ans(
        'المنصة مجانية للزوار. مركز المبتكرون للإنترنت والخدمات العلمية: عمارة 137 شارع مصطفى النحاس، ' +
        'الحي الثامن، مدينة نصر، القاهرة، الدور الأول علوي. واتساب: 01152673101 — ' +
        'والبريد: mobtker@gmail.com. لا نعلن أسعاراً هنا؛ أي خدمة مدفوعة تُعرف بالتواصل الخاص مع المركز.',
        [waAct(), { label: 'مراسلة البريد', href: 'mailto:mobtker@gmail.com', external: true },
         act('عن المنصة', '#/about')]); } },
    { keys: ['خصوصيه', 'بياناتي', 'سجل الزيارات', 'زوار', 'عداد', 'تجمعون', 'حذف بيانات'],
      make: function () { return ans(
        'باختصار: ملفك ونتائجك وشهاداتك على جهازك فقط ولا تُرفع لخادم. وعداد الزوار يزيد رقماً إجمالياً ' +
        'مرة في الجلسة، ويُسجَّل للإدارة سجل زيارة واحد في الجلسة فيه الوقت والدولة والمنطقة والمدينة بتقدير تقريبي ' +
        'ولغة المتصفح ونوع الجهاز ومسار الصفحة — دون حفظ عنوان IP ودون ربط اسم ملفك بالسجل. ' +
        'التفاصيل وطلب الحذف في صفحة الخصوصية.',
        [act('الخصوصية وما يُحفظ', '#/privacy'), waAct('طلب حذف سجل واتساب')]); } },
    { keys: ['تكبير الخط', 'حجم الخط', 'خط صغير', 'خط كبير', 'تصغير الخط', 'ازرار الخط'],
      make: function () { return ans(
        'أزرار حجم الخط شريط عائم أسفل يسار الصفحة: «+ تكبير» و«− تصغير» ويظهر بينهما الحجم الحالي، ' +
        'ويُحفظ اختيارك على جهازك للزيارات التالية. وزر «× إغلاق» يخفي الشريط لجلسة التصفح الحالية فقط ' +
        'ثم يعود في زيارة جديدة.',
        [act('الصفحة الرئيسية', '#/')]); } },
    { keys: ['مصادر', 'تراخيص', 'من اين الاسئله', 'موثوق'],
      make: function () { return ans(
        'مصادر كل مسابقة وتراخيصها وتنبيهاتها مذكورة في صفحة «المصادر»، ' +
        'ونص القرآن بالرسم العثماني من مصدره المذكور هناك. المحتوى تعليمي عام، وأسئلة الفقه ليست فتاوى.',
        [act('المصادر والتراخيص', '#/sources'), act('عن المنصة', '#/about')]); } }
  ];

  function fatwaAnswer() {
    return ans('أنا «نور» دليلك داخل المنصة، ولا أُفتي. للسؤال الشرعي راجع أهل العلم الموثوقين، ' +
      'ويمكنك الاستعانة بالمكتبة الإسلامية (كتب الفقه والعقيدة والتفسير) وبالمصحف المعلم وتفسيره الميسر، ' +
      'ومسابقة الفقه في المنصة تدريب تعليمي وليست فتوى.',
      [act('المكتبة الإسلامية', '#/library'), act('المصحف المعلم', '#/mushaf'),
       act('مسابقة الفقه الإسلامي', '#/comp/fiqh')]);
  }
  function unknownAnswer(qTokens) {
    var topC = searchComps(qTokens)[0], topB = searchBooks(qTokens)[0];
    var meaningful = (topC && topC.matched >= 2) || (topB && topB.matched >= 2) ||
      (qTokens.length <= 2 && (topC || topB));
    var near = meaningful ? suggestAnswer(qTokens, 'سؤالك') : null;
    if (near) {
      near.text = 'لم أجد إجابة مباشرة، لكن هذا أقرب ما في المنصة لسؤالك:\n' + near.text +
        '\n' + WELCOME_NOTE;
      near.actions.push(waAct('مقترحاتكم وتساؤلاتكم واتساب 01152673101'));
      return near;
    }
    return ans('لم أعرف إجابة سؤالك من أقسام المنصة وبياناتها. جرّب صياغة أخرى باسم مسابقة أو كتاب أو قسم ' +
      '(المسابقات، المكتبة، المصحف المعلم، الإذاعة، الأدوات، الشهادة، التواصل). ' + WELCOME_NOTE,
      [act('كل المسابقات', '#/'), act('المكتبة', '#/library'),
       waAct('مقترحاتكم وتساؤلاتكم واتساب 01152673101')]);
  }

  function answer(raw) {
    var q = norm(raw), qTokens = tokens(raw);
    if (!q) return ans('اكتب سؤالك عن المنصة، أو اختر سؤالاً مقترحاً بالأسفل.', []);
    var aboutPlatform = has(q, ['مسابقه', 'كتاب', 'مكتبه', 'حاسبه', 'ادوات', 'قسم', 'صفحه']);

    /* لا فتوى */
    if (!aboutPlatform && has(q, ['فتوي', 'افتوني', 'ما حكم', 'هل يجوز', 'حلال ام حرام',
        'حرام ام حلال', 'حكم الشرع', 'راي الدين', 'يجوز شرعا'])) return fatwaAnswer();

    /* أعداد من البيانات الفعلية */
    var asksCount = has(q, ['كم عدد', 'عدد', 'كم مسابقه', 'كم سؤال', 'كم كتاب', 'كم مستوي', 'احصائ']);
    if (DATA && asksCount && has(q, ['مسابق'])) {
      var specific = searchComps(qTokens)[0];
      if (specific && specific.matched >= 2) return compAnswer(specific.comp);
      var cats = categoriesOf(DATA.comps, 'category');
      return ans('في المنصة ' + compWord(DATA.comps.length) + ' فيها ' + quesWord(DATA.totalQuestions) +
        ' موزعة على ' + lvlWord(DATA.comps.reduce(function (a, c) { return a + (c.levelsCount || 0); }, 0)) +
        '. تصنيفاتها ' + num(cats.length) + ': ' +
        cats.map(function (x) { return x.name + ' (' + num(x.count) + ')'; }).join('، ') + '.',
        [act('تصفح كل المسابقات', '#/')]);
    }
    if (DATA && asksCount && has(q, ['كتاب', 'كتب', 'مكتبه'])) {
      var bcats = categoriesOf(DATA.books, 'cat');
      return ans('المكتبة الإسلامية فيها ' + bookWord(DATA.books.length) + ' من أمهات كتب التراث ' +
        'في ' + num(bcats.length) + ' تصنيفاً: ' +
        bcats.map(function (x) { return x.name + ' (' + num(x.count) + ')'; }).join('، ') + '.',
        [act('تصفح المكتبة', '#/library')]);
    }
    if (DATA && asksCount && has(q, ['سؤال', 'اسئله', 'مستوي', 'محطه'])) {
      return ans('مجموع أسئلة المنصة ' + quesWord(DATA.totalQuestions) + ' في ' +
        compWord(DATA.comps.length) + ' و' +
        lvlWord(DATA.comps.reduce(function (a, c) { return a + (c.levelsCount || 0); }, 0)) +
        ' متدرجة. أكبرها مسابقة القرآن الكريم.',
        [act('كل المسابقات', '#/'), act('مسابقة القرآن الكريم', '#/comp/quran')]);
    }
    if (DATA && has(q, ['تصنيفات المسابقات', 'اقسام المسابقات', 'انواع المسابقات'])) {
      var cc = categoriesOf(DATA.comps, 'category');
      return ans('تصنيفات المسابقات ' + num(cc.length) + ': ' +
        cc.map(function (x) { return x.name + ' (' + compWord(x.count) + ')'; }).join('، ') + '.',
        [act('كل المسابقات', '#/')]);
    }
    if (DATA && has(q, ['تصنيفات المكتبه', 'اقسام المكتبه', 'انواع الكتب'])) {
      var bb = categoriesOf(DATA.books, 'cat');
      return ans('تصنيفات المكتبة ' + num(bb.length) + ': ' +
        bb.map(function (x) { return x.name + ' (' + bookWord(x.count) + ')'; }).join('، ') + '.',
        [act('المكتبة الإسلامية', '#/library')]);
    }

    /* موضوعات ثابتة — قبل بحث الأسماء حتى لا يبتلعها تشابه لفظي */
    for (var i = 0; i < STATIC.length; i++) {
      if (has(q, STATIC[i].keys)) {
        /* «مسابقة الفقه/الأذكار» تذهب للمسابقة لا للموضوع الثابت */
        if (has(q, ['مسابقه']) && DATA) {
          var cs = searchComps(qTokens);
          if (cs.length && cs[0].score >= 4) return compAnswer(cs[0].comp);
        }
        if (has(q, ['كتاب']) && DATA) {
          var bs = searchBooks(qTokens);
          if (bs.length && bs[0].score >= 4) return bookAnswer(bs[0].book);
        }
        return STATIC[i].make();
      }
    }

    if (has(q, ['السلام عليكم', 'اهلا', 'مرحبا'])) {
      return ans('وعليكم السلام ورحمة الله وبركاته، أنا «نور» دليلك في منصة نور الإيمان والمعرفة. ' +
        'اسألني عن المسابقات أو المكتبة أو المصحف المعلم أو الإذاعة أو الأدوات أو الشهادة أو التواصل.',
        [act('كل المسابقات', '#/'), act('المكتبة', '#/library'), act('المصحف المعلم', '#/mushaf')]);
    }

    /* اقتراح حسب موضوع */
    if (DATA && has(q, ['اقترح', 'رشح', 'موضوع', 'اتعلم', 'تعلم', 'ادرس', 'مهتم', 'احب', 'عايز حاجه عن', 'ابحث عن'])) {
      var sug = suggestAnswer(qTokens, raw.trim());
      if (sug) return sug;
    }

    /* مسابقة أو كتاب بعينه */
    if (DATA) {
      var wantBook = has(q, ['كتاب', 'مؤلف', 'الف ', 'مكتبه']);
      var wantComp = has(q, ['مسابقه', 'مستوياتها', 'اسئلتها', 'العب', 'اختبر']);
      var compHits = searchComps(qTokens), bookHits = searchBooks(qTokens);
      var cTop = compHits[0], bTop = bookHits[0];
      if (wantBook && bTop && bTop.score >= 3) return bookAnswer(bTop.book);
      if (wantComp && cTop && cTop.score >= 3) return compAnswer(cTop.comp);
      if (cTop && bTop) return (bTop.score > cTop.score + 2) ? bookAnswer(bTop.book) : compAnswer(cTop.comp);
      var strong = qTokens.length <= 3 || (cTop && cTop.matched >= 2) || (bTop && bTop.matched >= 2);
      if (strong && cTop && cTop.score >= 4) return compAnswer(cTop.comp);
      if (strong && bTop && bTop.score >= 4) return bookAnswer(bTop.book);
      if (strong) {
        var sug2 = suggestAnswer(qTokens, raw.trim());
        if (sug2 && (cTop || bTop)) return sug2;
      }
    }

    if (has(q, ['السلام', 'اهلا', 'مرحبا', 'صباح', 'مساء'])) {
      return ans('وعليكم السلام ورحمة الله وبركاته، أنا «نور» دليلك في منصة نور الإيمان والمعرفة. ' +
        'اسألني عن المسابقات أو المكتبة أو المصحف المعلم أو الإذاعة أو الأدوات أو الشهادة أو التواصل.',
        [act('كل المسابقات', '#/'), act('المكتبة', '#/library'), act('المصحف المعلم', '#/mushaf')]);
    }
    if (has(q, ['من انت', 'مين انت', 'اسمك', 'ماذا تفعل', 'تساعدني', 'مساعده'])) {
      return ans('أنا «نور»، مساعد المنصة: أجيب من بياناتها الفعلية عن عدد المسابقات والأسئلة والكتب، ' +
        'وأدلّك على مسابقة أو كتاب باسمه أو بموضوعه، وأشرح المصحف المعلم والإذاعة والأدوات والضيف ' +
        'والملف المحلي والشهادة والتواصل — بلا فتوى.',
        [act('كل المسابقات', '#/'), act('المكتبة', '#/library')]);
    }
    if (!DATA && has(q, ['مسابق', 'كتاب', 'مكتبه', 'عدد', 'كم'])) {
      return ans('تعذّر جلب بيانات المنصة الآن (تحقق من الاتصال)، لكن الأقسام تعمل: ' +
        'المسابقات في الرئيسية والمكتبة في قسمها. حاول سؤال العدد مرة أخرى بعد لحظات.',
        [act('كل المسابقات', '#/'), act('المكتبة', '#/library')]);
    }
    return unknownAnswer(qTokens);
  }

  /* ---------- الواجهة ---------- */
  var CSS = [
    '#noorBotBtn{position:fixed;z-index:1001;inset-inline-start:max(12px,env(safe-area-inset-left));',
    'bottom:max(12px,env(safe-area-inset-bottom));min-height:56px;min-width:56px;padding:10px 18px;',
    'border:2.5px solid #8A5A17;outline:1.5px solid rgba(244,241,231,.65);outline-offset:-6px;',
    'border-radius:999px;background:#0B4335;color:#F4F1E7;font:inherit;font-weight:700;font-size:17px;',
    'cursor:pointer;box-shadow:0 8px 24px rgba(11,67,53,.4);display:flex;align-items:center;gap:8px}',
    '#noorBotBtn .nb-star{color:#E9C46A;font-size:22px;line-height:1}',
    '#noorBotBtn:hover,#noorBotBtn:focus-visible{background:#0e5a3c}',
    '#noorBotBtn[aria-expanded="true"]{background:#8A5A17;color:#fff}',
    '#noorBot{position:fixed;z-index:1002;inset-inline-start:max(12px,env(safe-area-inset-left));',
    'bottom:calc(max(12px,env(safe-area-inset-bottom)) + 68px);width:min(400px,calc(100vw - 24px));',
    'height:min(560px,calc(100dvh - 100px));display:none;flex-direction:column;overflow:hidden;',
    'background:#F4F1E7;color:#17352b;border:2.5px solid #8A5A17;border-radius:20px;',
    'outline:1.5px solid rgba(138,90,23,.45);outline-offset:-7px;box-shadow:0 18px 48px rgba(11,67,53,.45);',
    'font:inherit;direction:rtl;text-align:right}',
    '#noorBot.nb-open{display:flex}',
    '#noorBot .nb-head{background:#0B4335;color:#F4F1E7;padding:12px 16px;display:flex;align-items:center;gap:10px}',
    '#noorBot .nb-head .nb-star{color:#E9C46A;font-size:26px;line-height:1}',
    '#noorBot .nb-title{font-weight:800;font-size:19px;line-height:1.3}',
    '#noorBot .nb-sub{font-size:13px;opacity:.9;line-height:1.4}',
    '#noorBot .nb-close{margin-inline-start:auto;min-width:48px;min-height:48px;border-radius:12px;',
    'border:1.5px solid rgba(233,196,106,.8);background:rgba(244,241,231,.14);color:#F4F1E7;',
    'font:inherit;font-size:20px;cursor:pointer}',
    '#noorBot .nb-close:hover,#noorBot .nb-close:focus-visible{background:#8A5A17}',
    '#noorBot .nb-msgs{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;',
    'background:linear-gradient(180deg,#F4F1E7,#efe8d3)}',
    '#noorBot .nb-msg{max-width:92%;padding:10px 14px;border-radius:16px;line-height:1.75;font-size:15.5px;',
    'white-space:pre-wrap;word-break:break-word;text-align:right}',
    '#noorBot .nb-bot{align-self:flex-start;background:#fffdf4;border:1.5px solid #d8c690;',
    'border-start-start-radius:4px}',
    '#noorBot .nb-user{align-self:flex-end;background:#0B4335;color:#F4F1E7;border-end-end-radius:4px}',
    '#noorBot .nb-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}',
    '#noorBot .nb-actions a{display:inline-flex;align-items:center;min-height:48px;padding:8px 14px;',
    'border-radius:999px;background:#0B4335;color:#F4F1E7;text-decoration:none;font-weight:700;font-size:14.5px;',
    'border:1.5px solid #8A5A17}',
    '#noorBot .nb-actions a:hover,#noorBot .nb-actions a:focus-visible{background:#8A5A17;color:#fff}',
    '#noorBot .nb-chips{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;padding:0 14px 10px;background:#efe8d3}',
    '#noorBot .nb-chips button{min-height:46px;min-width:0;width:100%;padding:7px 8px;border-radius:999px;cursor:pointer;font:inherit;',
    'font-size:12.5px;white-space:nowrap;background:#fffdf4;color:#0B4335;border:1.5px solid #8A5A17}',
    '#noorBot .nb-chips button .btn-label{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}',
    '#noorBot .nb-chips button .ic{width:17px;height:17px;flex:none}',
    '#noorBot .nb-chips button:hover,#noorBot .nb-chips button:focus-visible{background:#0B4335;color:#F4F1E7}',
    '#noorBot .nb-form{display:flex;align-items:stretch;gap:8px;padding:12px;background:#fffdf4;border-top:2px solid #d8c690}',
    '#noorBot .nb-input{flex:1 1 auto;min-height:52px;padding:10px 14px;border-radius:14px;font:inherit;font-size:16px;',
    'border:1.5px solid #8A5A17;background:#fff;color:#17352b;text-align:right;min-width:0}',
    '#noorBot .nb-send{flex:0 0 104px;min-height:52px;padding:10px 12px;border-radius:14px;cursor:pointer;white-space:nowrap;',
    'font:inherit;font-weight:800;font-size:16px;background:#0B4335;color:#F4F1E7;border:2px solid #8A5A17}',
    '#noorBot .nb-send:hover,#noorBot .nb-send:focus-visible{background:#8A5A17;color:#fff}',
    '.nb-hidden{display:none!important}',
    '@media (max-width:640px){#noorBot{width:calc(100vw - 16px);inset-inline-start:8px;',
    'height:min(78dvh,calc(100dvh - 92px))}#noorBotBtn{font-size:16px;padding:10px 16px}',
    '#noorBot .nb-chips{padding:0 10px 10px;gap:7px}',
    '#noorBot .nb-chips button{font-size:11.5px;padding:6px 6px;min-height:44px}',
    '#noorBot .nb-send{flex-basis:88px}}',
    '@media (max-width:360px){#noorBot .nb-chips{grid-template-columns:minmax(0,1fr)}',
    '#noorBot .nb-chips button{font-size:12.5px}}',
    '@media print{#noorBot,#noorBotBtn{display:none!important}}'
  ].join('');

  /* [مسمى مختصر يعرض في الشريحة سطراً واحداً، السؤال الكامل عند النقر] */
  var SUGGESTED = [
    ['عدد المسابقات والأسئلة؟', 'كم عدد المسابقات والأسئلة؟'],
    ['الكمبيوتر والإنترنت', 'أخبرني عن مسابقة الكمبيوتر والإنترنت'],
    ['مسابقة الحديث النبوي', 'أخبرني عن مسابقة الحديث النبوي'],
    ['كتاب صحيح البخاري؟', 'هل يوجد كتاب صحيح البخاري؟'],
    ['المصحف المعلم؟', 'كيف أستخدم المصحف المعلم؟'],
    ['المصاحف الثلاثة؟', 'أين المصاحف الثلاثة؟'],
    ['البدء كضيف؟', 'كيف أبدأ كضيف؟'],
    ['التواصل مع المركز؟', 'كيف أتواصل مع مركز المبتكرون؟']
  ];

  var btn, panel, msgsEl, inputEl, greeted = false;

  function addMsg(text, who, actions) {
    var div = document.createElement('div');
    div.className = 'nb-msg ' + (who === 'user' ? 'nb-user' : 'nb-bot');
    div.textContent = text;
    if (actions && actions.length) {
      var row = document.createElement('div');
      row.className = 'nb-actions';
      actions.forEach(function (a) {
        var link = document.createElement('a');
        link.href = a.href;
        link.textContent = a.label;
        if (a.external) { link.target = '_blank'; link.rel = 'noopener'; }
        link.addEventListener('click', function () { if (!a.external) close(); });
        row.appendChild(link);
      });
      div.appendChild(row);
    }
    msgsEl.appendChild(div);
    msgsEl.scrollTop = msgsEl.scrollHeight;
    return div;
  }

  function ask(raw) {
    var text = String(raw || '').trim();
    if (!text) return;
    addMsg(text, 'user');
    var pending = addMsg('۞ لحظة…', 'bot');
    loadData().then(function () {
      var res;
      try { res = answer(text); }
      catch (e) { res = unknownAnswer(tokens(text)); }
      pending.remove();
      addMsg(res.text, 'bot', res.actions);
    });
  }

  function open() {
    if (!panel) build();
    panel.classList.add('nb-open');
    btn.setAttribute('aria-expanded', 'true');
    loadData();
    if (!greeted) {
      greeted = true;
      addMsg('السلام عليكم، أنا «نور» ۞ دليلك في منصة نور الإيمان والمعرفة. ' +
        'اسألني عن أي شيء في المنصة: مسابقة أو كتاب بالاسم، أو المصاحف الثلاثة، أو الإذاعة، ' +
        'أو الشهادة، أو التواصل — أو اختر سؤالاً مقترحاً بالأسفل. ' + WELCOME_NOTE, 'bot',
        [waAct('مقترحاتكم وتساؤلاتكم واتساب 01152673101')]);
    }
    setTimeout(function () { try { inputEl.focus({ preventScroll: true }); } catch (e) { inputEl.focus(); } }, 60);
  }
  function close() {
    if (!panel) return;
    panel.classList.remove('nb-open');
    btn.setAttribute('aria-expanded', 'false');
  }
  function toggle() {
    if (panel && panel.classList.contains('nb-open')) close(); else open();
  }

  /* إخفاء تلقائي في شاشة السؤال فقط، دون كسر أي شيء آخر */
  function syncVisibility() {
    if (!btn) return;
    var inQuestion = /^#\/play(\/|$)/.test(location.hash || '') ||
      !!document.querySelector('.quiz-box');
    btn.classList.toggle('nb-hidden', inQuestion);
    if (inQuestion) close();
  }

  function build() {
    if (btn) return;
    var style = document.createElement('style');
    style.id = 'noorBotStyle';
    style.textContent = CSS;
    document.head.appendChild(style);

    btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'noorBotBtn';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'noorBot');
    btn.setAttribute('aria-label', 'اسأل نور، مساعد المنصة');
    btn.innerHTML = '<span class="nb-star" aria-hidden="true">۞</span> اسأل نور';
    btn.addEventListener('click', toggle);
    document.body.appendChild(btn);

    panel = document.createElement('section');
    panel.id = 'noorBot';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'محادثة نور، مساعد منصة نور الإيمان والمعرفة');
    panel.innerHTML =
      '<div class="nb-head"><span class="nb-star" aria-hidden="true">۞</span>' +
      '<div><div class="nb-title">نور</div>' +
      '<div class="nb-sub">دليلك في نور الإيمان والمعرفة — اسألني عن أي شيء في المنصة</div></div>' +
      '<button type="button" class="nb-close" aria-label="إغلاق محادثة نور">×</button></div>' +
      '<div class="nb-msgs" aria-live="polite"></div>' +
      '<div class="nb-chips" role="group" aria-label="أسئلة مقترحة"></div>' +
      '<form class="nb-form"><input class="nb-input" type="text" autocomplete="off" ' +
      'placeholder="اكتب سؤالك هنا…" aria-label="سؤالك لنور">' +
      '<button type="submit" class="nb-send">اسأل</button></form>';
    document.body.appendChild(panel);

    msgsEl = panel.querySelector('.nb-msgs');
    inputEl = panel.querySelector('.nb-input');
    panel.querySelector('.nb-close').addEventListener('click', function () {
      close(); btn.focus();
    });
    var chips = panel.querySelector('.nb-chips');
    SUGGESTED.forEach(function (item) {
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.textContent = item[0];
      chip.setAttribute('aria-label', item[1]);
      chip.title = item[1];
      chip.addEventListener('click', function () { ask(item[1]); });
      chips.appendChild(chip);
    });
    panel.querySelector('.nb-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var v = inputEl.value;
      inputEl.value = '';
      ask(v);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && panel.classList.contains('nb-open')) { close(); btn.focus(); }
    });
    window.addEventListener('hashchange', syncVisibility);
    if (window.MutationObserver) {
      var scheduled = false;
      new MutationObserver(function () {
        if (scheduled) return;
        scheduled = true;
        setTimeout(function () { scheduled = false; syncVisibility(); }, 120);
      }).observe(document.body, { childList: true, subtree: true });
    }
    syncVisibility();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else { build(); }

  window.NoorBot = { open: open, close: close, toggle: toggle };
})();
