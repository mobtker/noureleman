/* masahif.js — «المصاحف» لمنصة «نور الإيمان والمعرفة»
   صفحة جامعة حضارية ميسرة للمستخدم العادي تجمع المصاحف الثلاثة:
   المصحف المعلم (استمع وكرر آية آية)، مصحف المدينة المنورة الورقي
   (صفحات المصحف كما في الطبعة)، تسميع القرآن من مصحف مكة
   (سمّع واكشف وصحح). ثلاث بطاقات كبيرة بأيقونات معبرة وجملة واحدة
   وخطوات قصيرة مرقمة وزر دخول لكل بطاقة، وروابط تنقل بين الثلاثة
   داخل كل قسم عبر crossNavHTML. الأنماط في css/extra-mushaf.css.
   الاستخدام: window.NourMasahif.render(el) — والبيانات في _test. */
(function () {
  'use strict';

  /* أيقونات SVG خطية بهوية المنصة: سماعة وكتاب للمعلم، صفحة ورقية
     بإطار للمدينة الورقي، عين وعلامة صح للتسميع. بلا ذوات أرواح
     وبلا صليب ولا هلال ولا رموز ماسونية. */
  var ICONS = {
    teacher: '<path d="M4 13a8 8 0 0 1 16 0"/><rect x="3" y="13" width="4" height="7" rx="1.8"/>' +
      '<rect x="17" y="13" width="4" height="7" rx="1.8"/><path d="M19 20a3 3 0 0 1-3 2h-2.5"/>' +
      '<path d="M9.5 13.5c.8-.5 1.7-.5 2.5 0 .8-.5 1.7-.5 2.5 0v4c-.8-.5-1.7-.5-2.5 0-.8-.5-1.7-.5-2.5 0z"/>',
    paper: '<rect x="5" y="2.8" width="14" height="18.4" rx="1.6"/>' +
      '<rect x="7.6" y="5.4" width="8.8" height="13.2" rx="1"/>' +
      '<path d="M9.6 9h4.8M9.6 12h4.8M9.6 15h3.2"/>',
    tasmee: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/>' +
      '<path d="M8.6 12.4l2.4 2.4 4.6-5.2"/>',
    translations: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/>' +
      '<path d="M3.2 9h17.6M3.2 15h17.6"/>',
    hub: '<path d="M12 6.5C10 5 7.4 4.5 4 4.5v14c3.4 0 6 .5 8 2 2-1.5 4.6-2 8-2v-14c-3.4 0-6 .5-8 2z"/>' +
      '<path d="M12 6.5v14"/><path d="M16.5 4.6v6l-2-1.6-2 1.6v-6"/>'
  };
  function icon(name, cls) {
    return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" ' +
      'focusable="false" fill="none" stroke="currentColor" stroke-width="1.7" ' +
      'stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || ICONS.hub) + '</svg>';
  }

  var CARDS = [
    {
      key: 'mushaf', href: '#/mushaf', icon: 'teacher',
      title: 'المصحف المعلم',
      line: 'استمع وكرّر آيةً آية بصوت الشيخ الذي تختاره.',
      steps: ['اختر الشيخ من ٥٠ خيار تلاوة', 'اختر السورة والآيات من/إلى', 'اختر عدد مرات التكرار واضغط تشغيل'],
      btn: 'ابدأ الاستماع والتكرار'
    },
    {
      key: 'madinah', href: '#/madinah', icon: 'paper',
      title: 'مصحف المدينة المنورة الورقي',
      line: 'صفحات المصحف الورقية المصورة كما في الطبعة، بأسفلها التفسير الميسر.',
      steps: ['اختر السورة', 'اختر الآيات من/إلى', 'اضغط «عرض» وقلّب الصفحات'],
      btn: 'افتح صفحات المصحف الورقي'
    },
    {
      key: 'tasmee', href: '#/tasmee', icon: 'tasmee',
      title: 'تسميع القرآن — مصحف مكة',
      line: 'سمّع من حفظك واكشف كلمةً كلمة وصحّح بصوت القارئ.',
      steps: ['اختر السورة والآيات والقارئ', 'اضغط «بدء التسميع» فيُخفى النص', 'اكشف وصحّح وعلّم ما أتقنته'],
      btn: 'ابدأ التسميع'
    }
  ];

  /* شريط تنقل بين المصاحف الثلاثة (+ الترجمات) داخل كل قسم */
  function crossNavHTML(current) {
    var items = CARDS.map(function (c) {
      var active = c.key === current;
      return '<a class="mx-cross-btn' + (active ? ' mx-cross-active' : '') + '" href="' + c.href + '"' +
        (active ? ' aria-current="page"' : '') + '>' + icon(c.icon, 'mx-cross-ic') +
        '<span>' + c.title + '</span></a>';
    }).join('');
    items += '<a class="mx-cross-btn" href="#/translations">' + icon('translations', 'mx-cross-ic') +
      '<span>ترجمات القرآن</span></a>';
    items += '<a class="mx-cross-btn" href="#/masahif">' + icon('hub', 'mx-cross-ic') +
      '<span>كل المصاحف</span></a>';
    return '<nav class="mx-cross" dir="rtl" aria-label="التنقل بين المصاحف">' + items + '</nav>';
  }

  function cardHTML(c) {
    return '<article class="mx-card">' +
      '<span class="mx-card-icon" aria-hidden="true">' + icon(c.icon, 'mx-card-ic') + '</span>' +
      '<h3 class="mx-card-title">' + c.title + '</h3>' +
      '<p class="mx-card-line">' + c.line + '</p>' +
      '<ol class="mx-card-steps">' + c.steps.map(function (s) {
        return '<li>' + s + '</li>';
      }).join('') + '</ol>' +
      '<a class="mx-card-btn" href="' + c.href + '" aria-label="' + c.btn + ' — ' + c.title + '">' +
      c.btn + '</a></article>';
  }

  function render(el) {
    if (!el) return;
    el.innerHTML =
      '<section class="mx-wrap" dir="rtl" aria-label="المصاحف">' +
        '<div class="mx-head">' +
          '<span class="mx-head-icon" aria-hidden="true">' + icon('hub', 'mx-head-ic') + '</span>' +
          '<h2 class="mx-title">المصاحف</h2>' +
          '<p class="mx-intro">ثلاثة مصاحف في مكان واحد: اختر ما يناسبك واضغط زر الدخول.</p>' +
        '</div>' +
        '<div class="mx-grid">' + CARDS.map(cardHTML).join('') + '</div>' +
        '<p class="mx-extra">ولمعاني القرآن بلغات أخرى: ' +
          '<a href="#/translations">ترجمات القرآن الكريم المعتمدة</a> — ' +
          'وللتلاوة المباشرة: <a href="#/radio">إذاعة القرآن الكريم المصرية</a>.</p>' +
        '<p class="mx-welcome">نتمنى لضيوف المنصة الفائدة والمتعة، ويسعدنا تلقي مقترحاتكم ' +
          'وتساؤلاتكم على الواتساب <span dir="ltr">01152673101</span>.</p>' +
      '</section>';
  }

  var api = {
    render: render,
    crossNavHTML: crossNavHTML,
    _test: { CARDS: CARDS, icon: icon }
  };
  var root = typeof window !== 'undefined' ? window : globalThis;
  root.NourMasahif = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
