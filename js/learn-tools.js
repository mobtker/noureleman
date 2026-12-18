/* ============================================================================
   learn-tools.js — أدوات طالب العلم البرمجية (عبادات وحساب شرعي ودراسة وحساب)
   منصة «اختبر معلوماتك — نور الإيمان والمعرفة»

   كان هذا الملف يحمل أيضاً قسم «شروح تعليمية»؛ أُلغي القسم نهائياً بطلب
   صلاح (2026-12-18) والاكتفاء بالمكتبة والكتب، فحُذفت المقالات الثمانية
   ودوالها (articles/articlesHTML/articleHTML/wireArticles/renderLearn/
   searchArticles/getArticle) وبقيت الأدوات كما هي بلا تغيير في منطقها.
   روابط #/learn القديمة يوجّهها js/app.js إلى المكتبة أو الدليل.

   الواجهة العامة على window.NourLearn:
     NourLearn.toolsHTML()              HTML الأدوات داخل أكورديون بثلاثة أقسام:
                                        عبادات وحساب شرعي (أذكار، قبلة، مواريث،
                                        خطة ختمة) ودراسة وبحث (عدّاد نصوص) وحساب
                                        وتحويل (آلة حاسبة، عمر، وحدات، أرقام)؛
                                        وبطاقات app.js (مواقيت، تسبيح، زكاة مع
                                        نصاب ذهب وفضة مدمج، نسبة، مؤقّت، خطة
                                        مراجعة، تاريخ) تُنقل وترتَّب بينها
     NourLearn.wireTools(root)          ربط أحداث كل الأدوات داخل root
     NourLearn.renderTools(el)          اختصار: إدراج + ربط
     NourLearn.adhkarHTML(period)       HTML بطاقة الأذكار وحدها ('morning'|'evening')
     NourLearn.normalizeArabic(text)    تطبيع عربي عام للبحث
     --- دوال حساب نقية (قابلة للاختبار في Node أيضاً) ---
     NourLearn.calc.qiblaBearing(lat,lng)      درجة القبلة من الشمال (0–360) أو null
     NourLearn.calc.qiblaDistanceKm(lat,lng)   المسافة إلى الكعبة بالكيلومتر
     NourLearn.calc.compassName(deg)           اسم الاتجاه بالعربية (16 اتجاهاً)
     NourLearn.calc.ageBetween(birthISO, onISO) {years,months,days,totalDays,...}|null
     NourLearn.calc.convertUnit(cat,value,from,to)  تحويل طول/وزن/حرارة أو null
     NourLearn.calc.evaluateExpression(expr)   آلة حاسبة آمنة بلا eval: {ok,value|error}
     NourLearn.calc.inheritance(input)  مواريث للحالات الشائعة المدعومة مع العول والرد
     NourLearn.calc.khatmaPlan(opts)    خطة ختمة/حفظ بالأيام أو الصفحات يومياً
     NourLearn.calc.countText(text)     كلمات وحروف وأسطر وفقرات وزمن قراءة
     NourLearn.calc.convertNumerals(t,target)  أرقام غربية/مشرقية/فارسية
     NourLearn.calc.nisabCalc(opts)     نصاب ذهب ٨٥غ وفضة ٥٩٥غ وزكاتهما ٢٫٥٪
     NourLearn.cities / NourLearn.adhkar / NourLearn.units   بيانات الأدوات

   ملاحظات:
   - حفظ تقدم الأذكار على الجهاز فقط: localStorage['nurquiz:adhkar:v1']
     ويُصفَّر تلقائياً مع يوم جديد.
   - المراجعة الشرعية: آيات بالرسم العثماني، أحاديث وأذكار صحيحة أو حسنة
     بمصادرها فقط (لا ضعيف ولا موضوع)، لا فتوى ولا جزم في الخلافيات،
     لا موسيقى ولا صور ذوات أرواح ولا صليب ولا هلال ولا رموز ماسونية،
     لا تنجيم ولا أبراج، وحاسبة القبلة وعدّاد الأذكار استرشاديان موضّحان،
     ولا وعود بنتائج غيبية؛ فضائل الأعمال منقولة بنسبتها إلى مصادرها.
   ============================================================================ */
(function (root) {
  'use strict';

  /* ---------------- أدوات مساعدة ---------------- */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  /* أرقام لاتينية بفواصل آلاف , وفاصلة عشرية . (نصاً فقط؛ العزل البصري
     عبر .num-ltr/bdi في css/extra-tools.css وNourNum.wrap عند الإدراج) */
  function num(n) {
    if (root.NourNum) return root.NourNum.fmt(n);
    return Number(n).toLocaleString('en-US');
  }
  function numDec(n, digits) {
    var d = digits == null ? 2 : digits;
    if (root.NourNum) return root.NourNum.fmt(Number(Number(n).toFixed(d)));
    return Number(n).toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: d
    });
  }
  /* صيغ عدد عربية سليمة: مرة واحدة/مرتين/٣ مرات/١١ مرة… */
  function timesLabel(n) {
    n = Number(n);
    if (n === 1) return 'مرة واحدة';
    if (n === 2) return 'مرتين';
    if (n >= 3 && n <= 10) return num(n) + ' مرات';
    return num(n) + ' مرة';
  }
  /* معدود عام: واحد/اثنان/٣–١٠ جمع/١١+ مفرد منصوب بحسب الصيغ الممررة */
  function unitLabel(n, one, two, few, many) {
    n = Number(n);
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return num(n) + ' ' + few;
    return num(n) + ' ' + many;
  }
  /* السنة أرقاماً لاتينية بلا فاصل آلاف أبداً: 2026 لا 2,026 */
  function formatYear(y) {
    return String(Math.trunc(Number(y)));
  }
  /* حذف فاصل الآلاف (٬ أو ,) الواقع بين رقمين في نص مخرجات جاهز */
  function stripYearSeparators(text) {
    var out = String(text == null ? '' : text), prev;
    do {
      prev = out;
      out = out.replace(/([٠-٩0-9])[٬,]([٠-٩0-9])/g, '$1$2');
    } while (out !== prev);
    return out;
  }
  /* حدود استخدام موجزة تظهر بعد نموذج كل أداة لا في مقدمة الصفحة */
  function limitsHTML(text) {
    return '<p class="muted lt-note" data-lt-limits style="text-align:justify;' +
      'text-align-last:right;margin-top:10px"><b>حدود الاستخدام:</b> ' + esc(text) + '</p>';
  }
  /* حقل بمسمّى موسّط (قاعدة صلاح: المسميات في المنتصف) */
  function fieldHTML(id, label, controlHTML) {
    return '<div class="field lt-field"><label for="' + id +
      '" style="text-align:center">' + esc(label) + '</label>' + controlHTML + '</div>';
  }

  /* تطبيع عربي بسيط للبحث: حذف التشكيل والتطويل، توحيد الهمزات والألفات،
     التاء المربوطة هاء، الألف المقصورة ياء، والأرقام العربية المشرقية غربية. */
  function normalizeArabic(text) {
    return String(text == null ? '' : text)
      .replace(/[ً-ٰٟـ]/g, '')
      .replace(/[إأآٱ]/g, 'ا')
      .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/ة/g, 'ه').replace(/ى/g, 'ي')
      .replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); })
      .replace(/\s+/g, ' ').trim().toLowerCase();
  }

  /* ==========================================================================
     ب) بيانات الأدوات
     ========================================================================== */

  /* أذكار الصباح والمساء: مختارات ثابتة فقط، كل ذكر بمصدره ودرجته حيث يلزم.
     periods: الفترتان اللتان يُقال فيهما. morningText/eveningText عند اختلاف اللفظ. */
  var ADHKAR = [
    { id: 'kursi', count: 1, periods: ['morning', 'evening'],
      text: '﴿ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ ۚ لَا تَأْخُذُهُۥ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُۥ مَا فِى ٱلسَّمَٰوَٰتِ وَمَا فِى ٱلْأَرْضِ ۗ مَن ذَا ٱلَّذِى يَشْفَعُ عِندَهُۥٓ إِلَّا بِإِذْنِهِۦ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَىْءٍ مِّنْ عِلْمِهِۦٓ إِلَّا بِمَا شَآءَ ۚ وَسِعَ كُرْسِيُّهُ ٱلسَّمَٰوَٰتِ وَٱلْأَرْضَ ۖ وَلَا يَـُٔودُهُۥ حِفْظُهُمَا ۚ وَهُوَ ٱلْعَلِىُّ ٱلْعَظِيمُ﴾ [البقرة: 255]',
      source: 'آية الكرسي؛ وجاء فضلها في حديث أبي هريرة رضي الله عنه، رواه البخاري' },
    { id: 'muawwidhat', count: 3, periods: ['morning', 'evening'],
      text: 'سورة الإخلاص وسورة الفلق وسورة الناس (تُقرأ كل سورة مرة في كل عدّة)',
      source: 'رواه أبو داود والترمذي، وحسّنه الألباني' },
    { id: 'asbahna', count: 1, periods: ['morning', 'evening'],
      morningText: 'أصبحنا وأصبح الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير، ربِّ أسألك خير ما في هذا اليوم وخير ما بعده، وأعوذ بك من شر ما في هذا اليوم وشر ما بعده، ربِّ أعوذ بك من الكسل وسوء الكِبَر، ربِّ أعوذ بك من عذاب في النار وعذاب في القبر',
      eveningText: 'أمسينا وأمسى الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير، ربِّ أسألك خير ما في هذه الليلة وخير ما بعدها، وأعوذ بك من شر ما في هذه الليلة وشر ما بعدها، ربِّ أعوذ بك من الكسل وسوء الكِبَر، ربِّ أعوذ بك من عذاب في النار وعذاب في القبر',
      source: 'رواه مسلم' },
    { id: 'bika', count: 1, periods: ['morning', 'evening'],
      morningText: 'اللهم بك أصبحنا، وبك أمسينا، وبك نحيا، وبك نموت، وإليك النشور',
      eveningText: 'اللهم بك أمسينا، وبك أصبحنا، وبك نحيا، وبك نموت، وإليك المصير',
      source: 'رواه الترمذي، وصححه الألباني' },
    { id: 'sayyid', count: 1, periods: ['morning', 'evening'],
      text: 'اللهم أنت ربي لا إله إلا أنت، خلقتني وأنا عبدك، وأنا على عهدك ووعدك ما استطعت، أعوذ بك من شر ما صنعت، أبوء لك بنعمتك عليّ، وأبوء بذنبي فاغفر لي، فإنه لا يغفر الذنوب إلا أنت',
      source: 'سيد الاستغفار، رواه البخاري' },
    { id: 'raditu', count: 3, periods: ['morning', 'evening'],
      text: 'رضيت بالله رباً، وبالإسلام ديناً، وبمحمد ﷺ نبياً',
      source: 'رواه أبو داود والترمذي، وصححه الألباني' },
    { id: 'bismillah', count: 3, periods: ['morning', 'evening'],
      text: 'بسم الله الذي لا يضر مع اسمه شيء في الأرض ولا في السماء وهو السميع العليم',
      source: 'رواه أبو داود والترمذي، وصححه الألباني' },
    { id: 'afini', count: 3, periods: ['morning', 'evening'],
      text: 'اللهم عافني في بدني، اللهم عافني في سمعي، اللهم عافني في بصري، لا إله إلا أنت. اللهم إني أعوذ بك من الكفر والفقر، وأعوذ بك من عذاب القبر، لا إله إلا أنت',
      source: 'رواه أبو داود، وحسّنه الألباني' },
    { id: 'hayyu', count: 1, periods: ['morning', 'evening'],
      text: 'يا حي يا قيوم برحمتك أستغيث، أصلح لي شأني كله، ولا تكلني إلى نفسي طرفة عين',
      source: 'رواه النسائي في الكبرى والحاكم، وحسّنه الألباني' },
    { id: 'la-ilaha', count: 10, periods: ['morning', 'evening'],
      text: 'لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير',
      source: 'رواه أبو داود في أذكار الصباح والمساء، وصححه الألباني' },
    { id: 'subhan', count: 100, periods: ['morning', 'evening'],
      text: 'سبحان الله وبحمده',
      source: 'رواه مسلم' },
    { id: 'kalimat', count: 3, periods: ['evening'],
      text: 'أعوذ بكلمات الله التامات من شر ما خلق',
      source: 'رواه مسلم (في المساء)' }
  ];

  /* مدن جاهزة لحاسبة القبلة: إحداثيات مراكز المدن تقريبية */
  var CITIES = [
    { name: 'القاهرة — مصر', lat: 30.0444, lng: 31.2357 },
    { name: 'الإسكندرية — مصر', lat: 31.2001, lng: 29.9187 },
    { name: 'المنيا — مصر', lat: 28.1099, lng: 30.7503 },
    { name: 'أسيوط — مصر', lat: 27.1809, lng: 31.1837 },
    { name: 'أسوان — مصر', lat: 24.0889, lng: 32.8998 },
    { name: 'مكة المكرمة — السعودية', lat: 21.4225, lng: 39.8262 },
    { name: 'المدينة المنورة — السعودية', lat: 24.4672, lng: 39.6111 },
    { name: 'الرياض — السعودية', lat: 24.7136, lng: 46.6753 },
    { name: 'جدة — السعودية', lat: 21.4858, lng: 39.1925 },
    { name: 'القدس — فلسطين', lat: 31.7683, lng: 35.2137 },
    { name: 'عمّان — الأردن', lat: 31.9454, lng: 35.9284 },
    { name: 'دمشق — سوريا', lat: 33.5138, lng: 36.2765 },
    { name: 'بيروت — لبنان', lat: 33.8938, lng: 35.5016 },
    { name: 'بغداد — العراق', lat: 33.3152, lng: 44.3661 },
    { name: 'الكويت — الكويت', lat: 29.3759, lng: 47.9774 },
    { name: 'الدوحة — قطر', lat: 25.2854, lng: 51.5310 },
    { name: 'أبوظبي — الإمارات', lat: 24.4539, lng: 54.3773 },
    { name: 'مسقط — عُمان', lat: 23.5880, lng: 58.3829 },
    { name: 'الخرطوم — السودان', lat: 15.5007, lng: 32.5599 },
    { name: 'طرابلس — ليبيا', lat: 32.8966, lng: 13.1913 },
    { name: 'تونس — تونس', lat: 36.8065, lng: 10.1815 },
    { name: 'الجزائر — الجزائر', lat: 36.7538, lng: 3.0588 },
    { name: 'الدار البيضاء — المغرب', lat: 33.5731, lng: -7.5898 },
    { name: 'إسطنبول — تركيا', lat: 41.0082, lng: 28.9784 },
    { name: 'لندن — بريطانيا', lat: 51.5074, lng: -0.1278 },
    { name: 'باريس — فرنسا', lat: 48.8566, lng: 2.3522 },
    { name: 'برلين — ألمانيا', lat: 52.5200, lng: 13.4050 },
    { name: 'نيويورك — أمريكا', lat: 40.7128, lng: -74.0060 },
    { name: 'تورنتو — كندا', lat: 43.6532, lng: -79.3832 },
    { name: 'جاكرتا — إندونيسيا', lat: -6.2088, lng: 106.8456 },
    { name: 'كوالالمبور — ماليزيا', lat: 3.1390, lng: 101.6869 },
    { name: 'سيدني — أستراليا', lat: -33.8688, lng: 151.2093 }
  ];

  var UNITS = {
    length: { label: 'طول', units: [
      { id: 'mm', label: 'مليمتر', factor: 0.001 },
      { id: 'cm', label: 'سنتيمتر', factor: 0.01 },
      { id: 'm', label: 'متر', factor: 1 },
      { id: 'km', label: 'كيلومتر', factor: 1000 },
      { id: 'in', label: 'بوصة', factor: 0.0254 },
      { id: 'ft', label: 'قدم', factor: 0.3048 },
      { id: 'yd', label: 'ياردة', factor: 0.9144 },
      { id: 'mi', label: 'ميل', factor: 1609.344 }
    ]},
    weight: { label: 'وزن', units: [
      { id: 'g', label: 'جرام', factor: 0.001 },
      { id: 'kg', label: 'كيلوجرام', factor: 1 },
      { id: 't', label: 'طن', factor: 1000 },
      { id: 'oz', label: 'أوقية (أونصة)', factor: 0.028349523125 },
      { id: 'lb', label: 'رطل (باوند)', factor: 0.45359237 }
    ]},
    temperature: { label: 'حرارة', units: [
      { id: 'c', label: 'درجة مئوية (°C)' },
      { id: 'f', label: 'فهرنهايت (°F)' },
      { id: 'k', label: 'كلفن (K)' }
    ]},
    area: { label: 'مساحة', units: [
      { id: 'cm2', label: 'سنتيمتر مربع', factor: 0.0001 },
      { id: 'm2', label: 'متر مربع', factor: 1 },
      { id: 'feddan', label: 'فدان مصري', factor: 4200.83 },
      { id: 'ha', label: 'هكتار', factor: 10000 },
      { id: 'acre', label: 'أكر (فدان إنجليزي)', factor: 4046.8564224 },
      { id: 'km2', label: 'كيلومتر مربع', factor: 1000000 },
      { id: 'ft2', label: 'قدم مربعة', factor: 0.09290304 }
    ]}
  };

  /* ==========================================================================
     دوال حساب نقية
     ========================================================================== */
  var KAABA = { lat: 21.4225, lng: 39.8262 };
  function toRad(d) { return d * Math.PI / 180; }
  function validLatLng(lat, lng) {
    return isFinite(lat) && isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
  }
  /* اتجاه القبلة: زاوية الاتجاه الابتدائي على الدائرة العظمى نحو الكعبة،
     مقاسة من الشمال الحقيقي باتجاه عقارب الساعة. null عند إدخال غير صالح
     أو عند الوقوف على الكعبة نفسها تقريباً. */
  function qiblaBearing(lat, lng) {
    lat = Number(lat); lng = Number(lng);
    if (!validLatLng(lat, lng)) return null;
    if (Math.abs(lat - KAABA.lat) < 0.001 && Math.abs(lng - KAABA.lng) < 0.001) return null;
    var dLng = toRad(KAABA.lng - lng);
    var y = Math.sin(dLng);
    var x = Math.cos(toRad(lat)) * Math.tan(toRad(KAABA.lat)) -
            Math.sin(toRad(lat)) * Math.cos(dLng);
    var deg = Math.atan2(y, x) * 180 / Math.PI;
    return (deg + 360) % 360;
  }
  function qiblaDistanceKm(lat, lng) {
    lat = Number(lat); lng = Number(lng);
    if (!validLatLng(lat, lng)) return null;
    var dLat = toRad(KAABA.lat - lat), dLng = toRad(KAABA.lng - lng);
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat)) * Math.cos(toRad(KAABA.lat)) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }
  var COMPASS16 = ['الشمال', 'الشمال الشمالي الشرقي', 'الشمال الشرقي',
    'الشرق الشمالي الشرقي', 'الشرق', 'الشرق الجنوبي الشرقي', 'الجنوب الشرقي',
    'الجنوب الجنوبي الشرقي', 'الجنوب', 'الجنوب الجنوبي الغربي', 'الجنوب الغربي',
    'الغرب الجنوبي الغربي', 'الغرب', 'الغرب الشمالي الغربي', 'الشمال الغربي',
    'الشمال الشمالي الغربي'];
  function compassName(deg) {
    if (!isFinite(deg)) return '';
    var idx = Math.round(((deg % 360) + 360) % 360 / 22.5) % 16;
    return COMPASS16[idx];
  }

  function parseISODate(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3];
    var dt = new Date(Date.UTC(y, mo - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
    return { y: y, m: mo, d: d, time: dt.getTime() };
  }
  function daysInMonth(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }
  /* العمر الدقيق بين تاريخين: سنوات وشهور وأيام + مجموع الأيام،
     وأيام متبقية على ذكرى الميلاد التالية. null إن كان الإدخال غير صالح
     أو تاريخ الحساب قبل الميلاد. */
  function ageBetween(birthISO, onISO) {
    var b = parseISODate(birthISO), o = parseISODate(onISO);
    if (!b || !o || o.time < b.time) return null;
    var years = o.y - b.y, months = o.m - b.m, days = o.d - b.d;
    if (days < 0) {
      months--;
      var pm = o.m - 1, py = o.y;
      if (pm === 0) { pm = 12; py--; }
      days += daysInMonth(py, pm);
    }
    if (months < 0) { years--; months += 12; }
    var totalDays = Math.round((o.time - b.time) / 86400000);
    /* ذكرى الميلاد التالية (29 فبراير تُحسب 1 مارس في غير الكبيسة) */
    function birthdayIn(year) {
      var d = Math.min(b.d, daysInMonth(year, b.m));
      return Date.UTC(year, b.m - 1, d);
    }
    var next = birthdayIn(o.y);
    if (next <= o.time) next = birthdayIn(o.y + 1);
    return {
      years: years, months: months, days: days,
      totalDays: totalDays,
      totalWeeks: Math.floor(totalDays / 7),
      daysToNextBirthday: Math.round((next - o.time) / 86400000)
    };
  }

  function convertUnit(category, value, fromId, toId) {
    var cat = UNITS[category];
    value = Number(value);
    if (!cat || !isFinite(value)) return null;
    var from = null, to = null;
    cat.units.forEach(function (u) {
      if (u.id === fromId) from = u;
      if (u.id === toId) to = u;
    });
    if (!from || !to) return null;
    if (category === 'temperature') {
      var c = fromId === 'c' ? value : fromId === 'f' ? (value - 32) * 5 / 9 : value - 273.15;
      return toId === 'c' ? c : toId === 'f' ? c * 9 / 5 + 32 : c + 273.15;
    }
    return value * from.factor / to.factor;
  }

  /* آلة حاسبة آمنة: محلل تعبيرات (recursive descent) بلا eval إطلاقاً.
     يدعم: + - × ÷ * / ^ ( ) % (نسبة مئوية لاحقة) √ أو sqrt،
     sin cos tan (بالدرجات) log ln abs، الثابتين π و e، والضرب الضمني
     مثل 2π و 2(3+4). يرجع {ok:true,value} أو {ok:false,error}. */
  function evaluateExpression(expr) {
    var s = String(expr == null ? '' : expr)
      .replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); })
      .replace(/٫/g, '.').replace(/×/g, '*').replace(/÷/g, '/')
      .replace(/−/g, '-').replace(/\s+/g, '');
    if (!s) return { ok: false, error: 'اكتب عملية حسابية أولاً.' };
    if (s.length > 200) return { ok: false, error: 'التعبير طويل جداً.' };
    var pos = 0;
    function peek() { return s.charAt(pos); }
    function fail(msg) { throw new Error(msg); }

    function parseExpr() {
      var v = parseTerm();
      while (peek() === '+' || peek() === '-') {
        var op = s.charAt(pos++);
        var rhs = parseTerm();
        v = op === '+' ? v + rhs : v - rhs;
      }
      return v;
    }
    function parseTerm() {
      var v = parseFactor();
      for (;;) {
        var c = peek();
        if (c === '*' || c === '/') {
          pos++;
          var rhs = parseFactor();
          if (c === '/') {
            if (rhs === 0) fail('لا يمكن القسمة على صفر.');
            v = v / rhs;
          } else v = v * rhs;
        } else if (c === '(' || c === '√' || c === 'π' || /[a-zA-Z]/.test(c)) {
          v = v * parseFactor(); /* ضرب ضمني */
        } else break;
      }
      return v;
    }
    function parseFactor() { /* الأس يمين الارتباط وأسبق من السالب: -2^2 = -4 */
      if (peek() === '-') { pos++; return -parseFactor(); }
      if (peek() === '+') { pos++; return parseFactor(); }
      var base = parsePostfix();
      if (peek() === '^') {
        pos++;
        base = Math.pow(base, parseFactor());
      }
      return base;
    }
    function parseUnary() {
      if (peek() === '-') { pos++; return -parseUnary(); }
      if (peek() === '+') { pos++; return parseUnary(); }
      return parsePostfix();
    }
    function parsePostfix() {
      var v = parsePrimary();
      while (peek() === '%') { pos++; v = v / 100; }
      return v;
    }
    function parsePrimary() {
      var c = peek();
      if (c === '(') {
        pos++;
        var v = parseExpr();
        if (peek() !== ')') fail('قوس غير مغلق.');
        pos++;
        return v;
      }
      if (c === '√') { pos++; return sqrtOf(parseUnary()); }
      if (c === 'π') { pos++; return Math.PI; }
      if (/[0-9.]/.test(c)) {
        var start = pos, dots = 0;
        while (pos < s.length && /[0-9.]/.test(s.charAt(pos))) {
          if (s.charAt(pos) === '.') dots++;
          pos++;
        }
        if (dots > 1) fail('رقم غير صحيح.');
        var n = Number(s.slice(start, pos));
        if (!isFinite(n)) fail('رقم غير صحيح.');
        return n;
      }
      if (/[a-zA-Z]/.test(c)) {
        var st = pos;
        while (pos < s.length && /[a-zA-Z]/.test(s.charAt(pos))) pos++;
        var name = s.slice(st, pos).toLowerCase();
        if (name === 'pi') return Math.PI;
        if (name === 'e') return Math.E;
        var fns = {
          sqrt: sqrtOf,
          sin: function (x) { return Math.sin(toRad(x)); },
          cos: function (x) { return Math.cos(toRad(x)); },
          tan: function (x) { return Math.tan(toRad(x)); },
          log: function (x) { if (x <= 0) fail('اللوغاريتم لعدد موجب فقط.'); return Math.log10(x); },
          ln: function (x) { if (x <= 0) fail('اللوغاريتم لعدد موجب فقط.'); return Math.log(x); },
          abs: Math.abs
        };
        if (!fns[name]) fail('دالة غير معروفة: ' + name);
        if (peek() !== '(') fail('ضع قوساً بعد الدالة ' + name + '.');
        pos++;
        var arg = parseExpr();
        if (peek() !== ')') fail('قوس غير مغلق.');
        pos++;
        return fns[name](arg);
      }
      fail(c ? 'رمز غير مفهوم: ' + c : 'تعبير ناقص.');
    }
    function sqrtOf(x) {
      if (x < 0) fail('الجذر التربيعي لعدد سالب غير معرف في الأعداد الحقيقية.');
      return Math.sqrt(x);
    }
    try {
      var value = parseExpr();
      if (pos < s.length) fail('رمز زائد في نهاية التعبير: ' + s.charAt(pos));
      if (!isFinite(value) || isNaN(value)) fail('النتيجة غير معرفة حسابياً.');
      /* تنقية أخطاء الفاصلة العائمة الشهيرة مثل 0.1+0.2 */
      value = Math.round(value * 1e12) / 1e12;
      return { ok: true, value: value };
    } catch (e) {
      return { ok: false, error: e.message || 'تعبير غير صحيح.' };
    }
  }

  /* ==========================================================================
     دوال حساب نقية جديدة: مواريث وختمة وعدّاد نصوص وأرقام ونصاب
     ========================================================================== */

  /* كسور دقيقة بأعداد صحيحة حتى لا تتراكم أخطاء الفاصلة العائمة في الأنصبة */
  function gcdInt(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { var t = a % b; a = b; b = t; }
    return a || 1;
  }
  function frac(n, d) {
    d = d == null ? 1 : d;
    if (d < 0) { n = -n; d = -d; }
    var g = gcdInt(n, d);
    return { n: n / g, d: d / g };
  }
  function fAdd(a, b) { return frac(a.n * b.d + b.n * a.d, a.d * b.d); }
  function fSub(a, b) { return frac(a.n * b.d - b.n * a.d, a.d * b.d); }
  function fMul(a, b) { return frac(a.n * b.n, a.d * b.d); }
  function fDiv(a, b) { return frac(a.n * b.d, a.d * b.n); }
  function fCmp(a, b) {
    var l = a.n * b.d, r = b.n * a.d;
    return l < r ? -1 : l > r ? 1 : 0;
  }
  function fValue(a) { return a.n / a.d; }
  function fracLabel(a) {
    if (!a || a.n === 0) return '0';
    if (a.d === 1) return num(a.n);
    return num(a.n) + '/' + num(a.d);
  }

  /* --------------------------------------------------------------------------
     حاسبة المواريث الشرعية — حالات شائعة مدعومة فقط، وحساب استرشادي لا فتوى.
     المدعوم: زوج أو زوجة/زوجات (حتى ٤)، أب، أم (مع العمريتين)، أبناء وبنات،
     إخوة أشقاء ولأب ولأم عند غياب الابن والأب (والأخوات عصبة مع البنات)،
     مع العول، والرد على أصحاب الفروض عدا الزوجين (اختيار موثق: قول جمهور
     من قال بالرد؛ والزوجان لا يُرد عليهما عند الجمهور).
     غير المدعوم (يُصرَّح به في الواجهة ولا يُحسب صامتاً): الجد والجدة،
     الأحفاد، الأعمام وبنوهم، ذوو الأرحام، الحمل والمفقود، المسألة المشتركة
     الخلافية، موانع الإرث، والديون والوصية وحقوق التركة قبل القسمة.
     الإدخال: {spouse:'none'|'husband'|'wives', wives, father, mother,
       sons, daughters, fullBrothers, fullSisters, paternalBrothers,
       paternalSisters, maternalBrothers, maternalSisters, estate}
     الإخراج: {ok, rows:[{key,label,count,basis,share,percent,amount,
       eachShare,eachAmount}], notes, awl:{from,to}|null, radd, unallocated}
  -------------------------------------------------------------------------- */
  function inheritance(input) {
    input = input || {};
    function countOf(v) {
      v = Number(v);
      return isFinite(v) && Math.floor(v) === v && v >= 0 && v <= 30 ? v : null;
    }
    var spouse = input.spouse || 'none';
    var wives = countOf(input.wives == null ? 1 : input.wives);
    var sons = countOf(input.sons || 0), daughters = countOf(input.daughters || 0);
    var fb = countOf(input.fullBrothers || 0), fs = countOf(input.fullSisters || 0);
    var pb = countOf(input.paternalBrothers || 0), ps = countOf(input.paternalSisters || 0);
    var mb = countOf(input.maternalBrothers || 0), ms = countOf(input.maternalSisters || 0);
    var father = !!input.father, mother = !!input.mother;
    var estate = input.estate == null || input.estate === '' ? null : Number(input.estate);
    if ([sons, daughters, fb, fs, pb, ps, mb, ms].indexOf(null) !== -1 ||
        (spouse === 'wives' && (wives === null || wives < 1 || wives > 4)) ||
        (estate !== null && (!isFinite(estate) || estate < 0))) {
      return { ok: false, error: 'أدخل أعداداً صحيحة غير سالبة، وعدد الزوجات من ١ إلى ٤، وقيمة تركة غير سالبة.' };
    }
    var maternal = mb + ms;
    var sibTotal = fb + fs + pb + ps + maternal;
    var descendant = sons + daughters > 0;
    var heirs = (spouse !== 'none' ? 1 : 0) + (father ? 1 : 0) + (mother ? 1 : 0) +
      sons + daughters + sibTotal;
    if (!heirs) return { ok: false, error: 'اختر وارثاً واحداً على الأقل.' };
    /* المسألة المشتركة خلافية مشهورة؛ لا تحسبها الأداة صامتاً بأحد القولين */
    if (spouse === 'husband' && mother && !descendant && !father &&
        maternal >= 2 && fb >= 1) {
      return { ok: false, unsupported: true,
        error: 'هذه «المسألة المشتركة» الخلافية (زوج وأم وإخوة لأم وإخوة أشقاء): ' +
          'لا تحسبها الأداة بأحد القولين صامتاً؛ اعرضها على أهل العلم أو المحكمة.' };
    }

    var rows = [], notes = [], asaba = [];
    function addRow(key, label, count, basis) {
      var row = { key: key, label: label, count: count, basis: basis,
        fixed: null, share: frac(0), blocked: false, awlApplied: false, raddApplied: false };
      rows.push(row);
      return row;
    }
    function setFixed(row, share) { row.fixed = share; row.share = share; }
    function setAsaba(row, weightPerPerson) {
      asaba.push({ row: row, weight: weightPerPerson * row.count });
    }
    function setBlocked(row, byWhom) {
      row.blocked = true;
      row.basis = 'محجوب' + (row.count > 1 ? 'ون' : '') + ' بسبب ' + byWhom + ' فلا نصيب له' +
        (row.count > 1 ? 'م' : '') + ' في هذه الحالة';
      notes.push(row.label + ': ' + row.basis + '.');
    }

    var spouseRow = null, spouseShare = frac(0);
    if (spouse === 'husband') {
      spouseShare = descendant ? frac(1, 4) : frac(1, 2);
      spouseRow = addRow('husband', 'الزوج', 1,
        descendant ? 'الربع فرضاً لوجود الفرع الوارث' : 'النصف فرضاً لعدم الفرع الوارث');
      setFixed(spouseRow, spouseShare);
    } else if (spouse === 'wives') {
      spouseShare = descendant ? frac(1, 8) : frac(1, 4);
      spouseRow = addRow('wives', wives > 1 ? 'الزوجات' : 'الزوجة', wives,
        (descendant ? 'الثمن فرضاً لوجود الفرع الوارث' : 'الربع فرضاً لعدم الفرع الوارث') +
        (wives > 1 ? ' يقسم بينهن بالتساوي' : ''));
      setFixed(spouseRow, spouseShare);
    }

    if (mother) {
      var mRow, umariyya = spouse !== 'none' && father && !descendant && sibTotal < 2;
      if (umariyya) {
        mRow = addRow('mother', 'الأم', 1,
          'ثلث الباقي بعد فرض الزوجية (إحدى العمريتين)');
        setFixed(mRow, fMul(fSub(frac(1), spouseShare), frac(1, 3)));
        notes.push('الأم: ثلث الباقي لا ثلث التركة كلها، وهي إحدى العمريتين ' +
          '(زوجية وأم وأب بلا فرع وارث).');
      } else if (descendant || sibTotal >= 2) {
        mRow = addRow('mother', 'الأم', 1, descendant
          ? 'السدس فرضاً لوجود الفرع الوارث'
          : 'السدس فرضاً لوجود جمع من الإخوة (اثنين فأكثر)');
        setFixed(mRow, frac(1, 6));
        if (!descendant && sibTotal >= 2 && father) {
          notes.push('الأم حُجبت نقصاناً إلى السدس بجمع الإخوة وإن كانوا محجوبين بالأب.');
        }
      } else {
        mRow = addRow('mother', 'الأم', 1,
          'الثلث فرضاً لعدم الفرع الوارث وجمع الإخوة');
        setFixed(mRow, frac(1, 3));
      }
    }

    if (father) {
      var fRow;
      if (sons > 0) {
        fRow = addRow('father', 'الأب', 1, 'السدس فرضاً لوجود الفرع الذكر');
        setFixed(fRow, frac(1, 6));
      } else if (daughters > 0) {
        fRow = addRow('father', 'الأب', 1, 'السدس فرضاً والباقي تعصيباً مع البنات فقط');
        setFixed(fRow, frac(1, 6));
        setAsaba(fRow, 1);
      } else {
        fRow = addRow('father', 'الأب', 1, 'الباقي تعصيباً لعدم الفرع الوارث');
        setAsaba(fRow, 1);
      }
    }

    if (sons > 0) {
      var sRow = addRow('sons', sons > 1 ? 'الأبناء' : 'الابن', sons,
        daughters > 0 ? 'الباقي تعصيباً مع البنات، للذكر مثل حظ الأنثيين'
                      : sons > 1 ? 'الباقي تعصيباً يقسم بينهم بالتساوي'
                                 : 'الباقي تعصيباً');
      setAsaba(sRow, 2);
    }
    if (daughters > 0) {
      var dRow;
      if (sons > 0) {
        dRow = addRow('daughters', daughters > 1 ? 'البنات' : 'البنت', daughters,
          'عصبة بالأبناء، للذكر مثل حظ الأنثيين');
        setAsaba(dRow, 1);
      } else {
        dRow = addRow('daughters', daughters > 1 ? 'البنات' : 'البنت', daughters,
          daughters === 1 ? 'النصف فرضاً لانفرادها وعدم الابن'
                          : 'الثلثان فرضاً لعدم الابن، يقسم بينهن بالتساوي');
        setFixed(dRow, daughters === 1 ? frac(1, 2) : frac(2, 3));
      }
    }

    /* الإخوة لأم: يحجبهم الفرع الوارث مطلقاً والأب */
    if (maternal > 0) {
      var matRow = addRow('maternal',
        (mb && ms) ? 'الإخوة والأخوات لأم' : ms ? 'الأخوات لأم' : 'الإخوة لأم',
        maternal, '');
      if (descendant || father) {
        setBlocked(matRow, descendant ? 'الفرع الوارث' : 'الأب');
      } else {
        matRow.basis = maternal === 1
          ? 'السدس فرضاً لانفراده وعدم الفرع والأب'
          : 'الثلث فرضاً لعدم الفرع والأب، يقسم بالتساوي بين الذكر والأنثى';
        setFixed(matRow, maternal === 1 ? frac(1, 6) : frac(1, 3));
      }
    }

    /* الإخوة الأشقاء ولأب: يحجبهم الابن والأب؛ ومع البنات عصبة */
    var fbRow = fb ? addRow('fullBrothers', fb > 1 ? 'الإخوة الأشقاء' : 'الأخ الشقيق', fb, '') : null;
    var fsRow = fs ? addRow('fullSisters', fs > 1 ? 'الأخوات الشقيقات' : 'الأخت الشقيقة', fs, '') : null;
    var pbRow = pb ? addRow('paternalBrothers', pb > 1 ? 'الإخوة لأب' : 'الأخ لأب', pb, '') : null;
    var psRow = ps ? addRow('paternalSisters', ps > 1 ? 'الأخوات لأب' : 'الأخت لأب', ps, '') : null;

    if (sons > 0 || father) {
      var blocker = sons > 0 ? 'الابن' : 'الأب';
      [fbRow, fsRow, pbRow, psRow].forEach(function (r) { if (r) setBlocked(r, blocker); });
    } else if (daughters > 0) {
      if (fbRow || fsRow) {
        if (fbRow) {
          fbRow.basis = 'الباقي تعصيباً مع البنات' +
            (fsRow ? '، للذكر مثل حظ الأنثيين' : '');
          setAsaba(fbRow, 2);
        }
        if (fsRow) {
          fsRow.basis = fbRow
            ? 'عصبة بالأخ الشقيق مع البنات، للذكر مثل حظ الأنثيين'
            : 'الباقي تعصيباً مع البنات (عصبة مع الغير)';
          setAsaba(fsRow, 1);
        }
        [pbRow, psRow].forEach(function (r) {
          if (r) setBlocked(r, 'الإخوة الأشقاء');
        });
      } else {
        if (pbRow) {
          pbRow.basis = 'الباقي تعصيباً مع البنات' +
            (psRow ? '، للذكر مثل حظ الأنثيين' : '');
          setAsaba(pbRow, 2);
        }
        if (psRow) {
          psRow.basis = pbRow
            ? 'عصبة بالأخ لأب مع البنات، للذكر مثل حظ الأنثيين'
            : 'الباقي تعصيباً مع البنات (عصبة مع الغير)';
          setAsaba(psRow, 1);
        }
      }
    } else {
      /* كلالة: لا فرع ولا أب */
      if (fbRow) {
        fbRow.basis = 'الباقي تعصيباً' + (fsRow ? '، للذكر مثل حظ الأنثيين' : '');
        setAsaba(fbRow, 2);
        if (fsRow) {
          fsRow.basis = 'عصبة بالأخ الشقيق، للذكر مثل حظ الأنثيين';
          setAsaba(fsRow, 1);
        }
        [pbRow, psRow].forEach(function (r) {
          if (r) setBlocked(r, 'الأخ الشقيق');
        });
      } else {
        if (fsRow) {
          fsRow.basis = fs === 1
            ? 'النصف فرضاً لانفرادها وعدم الفرع والأب والأخ الشقيق'
            : 'الثلثان فرضاً لعدم الفرع والأب والأخ الشقيق، يقسم بينهن بالتساوي';
          setFixed(fsRow, fs === 1 ? frac(1, 2) : frac(2, 3));
        }
        if (pbRow) {
          pbRow.basis = 'الباقي تعصيباً' + (psRow ? '، للذكر مثل حظ الأنثيين' : '');
          setAsaba(pbRow, 2);
          if (psRow) {
            psRow.basis = 'عصبة بالأخ لأب، للذكر مثل حظ الأنثيين';
            setAsaba(psRow, 1);
          }
        } else if (psRow) {
          if (fs === 1) {
            psRow.basis = 'السدس فرضاً تكملة للثلثين مع الأخت الشقيقة الواحدة' +
              (ps > 1 ? '، يقسم بينهن بالتساوي' : '');
            setFixed(psRow, frac(1, 6));
          } else if (fs >= 2) {
            setBlocked(psRow, 'استكمال الشقيقات الثلثين ولا أخ لأب يعصبهن');
          } else {
            psRow.basis = ps === 1
              ? 'النصف فرضاً لانفرادها وعدم الفرع والأب والأخ لأب'
              : 'الثلثان فرضاً لعدم الفرع والأب والأخ لأب، يقسم بينهن بالتساوي';
            setFixed(psRow, ps === 1 ? frac(1, 2) : frac(2, 3));
          }
        }
      }
    }

    var fixedSum = frac(0);
    rows.forEach(function (r) { if (r.fixed) fixedSum = fAdd(fixedSum, r.fixed); });
    var asabaWeight = asaba.reduce(function (a, x) { return a + x.weight; }, 0);
    var awl = null, radd = false, unallocated = null;

    if (fCmp(fixedSum, frac(1)) > 0) {
      /* عول: تنقص أنصبة أصحاب الفروض بنسبة فروضهم، ولا باقي للعصبة */
      var base = 1;
      rows.forEach(function (r) {
        if (r.fixed) base = base * r.fixed.d / gcdInt(base, r.fixed.d);
      });
      var total = 0;
      rows.forEach(function (r) { if (r.fixed) total += r.fixed.n * (base / r.fixed.d); });
      awl = { from: base, to: total };
      rows.forEach(function (r) {
        if (r.fixed) {
          r.share = fDiv(r.fixed, fixedSum);
          r.awlApplied = true;
        }
      });
      notes.push('عول: مجموع الفروض ' + fracLabel(fixedSum) + ' يزيد على التركة، ' +
        'فعال أصل المسألة من ' + num(base) + ' إلى ' + num(total) +
        ' ونقصت أنصبة أصحاب الفروض بنسبة فروضهم' +
        (asabaWeight ? '، ولا باقي للعصبة' : '') + '.');
    } else if (fCmp(fixedSum, frac(1)) < 0) {
      var residue = fSub(frac(1), fixedSum);
      if (asabaWeight > 0) {
        asaba.forEach(function (x) {
          x.row.share = fAdd(x.row.share,
            fMul(residue, frac(x.weight, asabaWeight)));
        });
      } else {
        /* رد على أصحاب الفروض عدا الزوجين (اختيار موثق في رأس الدالة) */
        var nonSpouse = frac(0);
        rows.forEach(function (r) {
          if (r.fixed && r !== spouseRow) nonSpouse = fAdd(nonSpouse, r.fixed);
        });
        if (fCmp(nonSpouse, frac(0)) > 0) {
          radd = true;
          rows.forEach(function (r) {
            if (r.fixed && r !== spouseRow) {
              r.share = fAdd(r.fixed, fMul(residue, fDiv(r.fixed, nonSpouse)));
              r.raddApplied = true;
            }
          });
          notes.push('رد: بقي ' + fracLabel(residue) + ' من التركة ولا عصبة، ' +
            'فرد على أصحاب الفروض عدا الزوجين بنسبة فروضهم.');
        } else {
          unallocated = residue;
          notes.push('بقي ' + fracLabel(residue) + ' من التركة ولا وارث له في ' +
            'الحالات المدعومة هنا (ذوو أرحام أو بيت مال بحسب النظام)؛ ' +
            'اعرضه على أهل العلم والمحكمة ولا تقسمه بهذه الأداة.');
        }
      }
    } else if (asabaWeight > 0) {
      notes.push('استغرقت الفروض التركة كلها، فلا باقي للعصبة في هذه الحالة.');
    }

    rows.forEach(function (r) {
      if (r.awlApplied) r.basis += ' — بعد العول';
      if (r.raddApplied) r.basis += ' — مع الرد';
      r.percent = fValue(r.share) * 100;
      r.amount = estate === null ? null : fValue(r.share) * estate;
      r.eachShare = frac(r.share.n, r.share.d * r.count);
      r.eachPercent = r.percent / r.count;
      r.eachAmount = estate === null ? null : fValue(r.eachShare) * estate;
    });
    return { ok: true, rows: rows, notes: notes, awl: awl, radd: radd,
      unallocated: unallocated, estate: estate, fixedSum: fixedSum };
  }

  /* خطة ختمة أو حفظ: مجموع صفحات (٦٠٤ لمصحف المدينة افتراضاً) إما بأيام
     مستهدفة أو بصفحات يومياً، من تاريخ بدء. */
  function khatmaPlan(opts) {
    opts = opts || {};
    var total = Number(opts.totalPages);
    var days = opts.days == null ? null : Number(opts.days);
    var perDay = opts.pagesPerDay == null ? null : Number(opts.pagesPerDay);
    var start = parseISODate(opts.startISO || '');
    if (!isFinite(total) || total < 1 || total > 20000 || Math.floor(total) !== total) {
      return { ok: false, error: 'أدخل مجموع صفحات صحيحاً (٦٠٤ لمصحف المدينة).' };
    }
    if ((days === null) === (perDay === null)) {
      return { ok: false, error: 'اختر إما أياماً مستهدفة وإما صفحات يومياً.' };
    }
    var highPages, highDays, lowPages, lastDayPages;
    if (days !== null) {
      if (!isFinite(days) || days < 1 || days > 3650 || Math.floor(days) !== days) {
        return { ok: false, error: 'أدخل عدد أيام صحيحاً من ١ إلى ٣٦٥٠.' };
      }
      if (days > total) days = total; /* صفحة واحدة على الأقل كل يوم */
      lowPages = Math.floor(total / days);
      highDays = total - lowPages * days;
      highPages = highDays ? lowPages + 1 : lowPages;
      lastDayPages = highDays === days ? highPages : lowPages;
    } else {
      if (!isFinite(perDay) || perDay < 1 || perDay > total ||
          Math.floor(perDay) !== perDay) {
        return { ok: false, error: 'أدخل صفحات يومياً صحيحة لا تتجاوز مجموع الصفحات.' };
      }
      days = Math.ceil(total / perDay);
      highPages = perDay;
      highDays = days - 1;
      lowPages = total - perDay * (days - 1);
      lastDayPages = lowPages;
    }
    var exactPerDay = total / days;
    var finishISO = null;
    if (start) {
      var fin = new Date(start.time + (days - 1) * 86400000);
      finishISO = fin.getUTCFullYear() + '-' +
        ('0' + (fin.getUTCMonth() + 1)).slice(-2) + '-' +
        ('0' + fin.getUTCDate()).slice(-2);
    }
    return { ok: true, totalPages: total, days: days,
      exactPerDay: exactPerDay, highPages: highPages, highDays: highDays,
      lowPages: lowPages, lastDayPages: lastDayPages,
      /* الجزء في مصحف المدينة نحو ٢٠٫١٣ صفحة (٦٠٤÷٣٠) */
      juzPerDay: total === 604 ? exactPerDay / (604 / 30) : null,
      finishISO: finishISO };
  }

  /* عدّاد نصوص: كلمات وحروف وأسطر وفقرات وجمل وزمن قراءة تقريبي.
     الكلمة: تتابع حروف أو أرقام؛ زمن القراءة على ١٨٠ كلمة/دقيقة صامتة
     و١٣٠ جهرية، وهو تقدير عام يختلف بطبيعة النص والقارئ. */
  function countText(text) {
    text = String(text == null ? '' : text);
    var words = text.match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu) || [];
    var lines = text === '' ? 0 : text.split('\n').length;
    var nonEmptyLines = text.split('\n').filter(function (l) {
      return l.trim() !== '';
    }).length;
    var paragraphs = text.split(/\n\s*\n/).filter(function (p) {
      return p.trim() !== '';
    }).length;
    var sentences = text.split(/[.!؟?…؛\n]+/).filter(function (s) {
      return /[\p{L}\p{N}]/u.test(s);
    }).length;
    return {
      words: words.length,
      charsWithSpaces: Array.from(text).length,
      charsNoSpaces: Array.from(text.replace(/\s/g, '')).length,
      lines: lines,
      nonEmptyLines: nonEmptyLines,
      paragraphs: paragraphs,
      sentences: sentences,
      readingMinutes: words.length / 180,
      aloudMinutes: words.length / 130
    };
  }

  /* تحويل الأرقام بين الغربية 0123 والمشرقية ٠١٢٣ والفارسية ۰۱۲۳ */
  var DIGIT_SETS = {
    western: '0123456789',
    eastern: '٠١٢٣٤٥٦٧٨٩',
    persian: '۰۱۲۳۴۵۶۷۸۹'
  };
  function convertNumerals(text, target) {
    var to = DIGIT_SETS[target];
    if (!to) return null;
    return String(text == null ? '' : text).replace(/[0-9٠-٩۰-۹]/g, function (d) {
      var idx = DIGIT_SETS.western.indexOf(d);
      if (idx === -1) idx = DIGIT_SETS.eastern.indexOf(d);
      if (idx === -1) idx = DIGIT_SETS.persian.indexOf(d);
      return to.charAt(idx);
    });
  }

  /* نصاب زكاة الذهب والفضة: الذهب ٨٥ غراماً والفضة ٥٩٥ غراماً، والزكاة
     ربع العشر ٢٫٥٪ من قيمة المملوك إن بلغ النصاب، بسعر يدخله المستخدم. */
  function nisabCalc(opts) {
    opts = opts || {};
    function nonNeg(v) {
      v = v == null || v === '' ? 0 : Number(v);
      return isFinite(v) && v >= 0 ? v : null;
    }
    var goldGrams = nonNeg(opts.goldGrams), goldPrice = nonNeg(opts.goldPrice);
    var silverGrams = nonNeg(opts.silverGrams), silverPrice = nonNeg(opts.silverPrice);
    if ([goldGrams, goldPrice, silverGrams, silverPrice].indexOf(null) !== -1) {
      return { ok: false, error: 'أدخل أرقاماً غير سالبة للغرامات والأسعار.' };
    }
    function metal(grams, price, nisabGrams) {
      var reached = grams >= nisabGrams;
      return { grams: grams, price: price, nisabGrams: nisabGrams,
        nisabValue: price > 0 ? nisabGrams * price : null,
        ownedValue: price > 0 ? grams * price : null,
        reached: reached,
        zakat: reached && price > 0 ? grams * price * 0.025 : 0 };
    }
    var gold = metal(goldGrams, goldPrice, 85);
    var silver = metal(silverGrams, silverPrice, 595);
    return { ok: true, gold: gold, silver: silver,
      totalZakat: gold.zakat + silver.zakat };
  }

  /* ==========================================================================
     HTML الأدوات الخمس
     ========================================================================== */
  function adhkarFor(period) {
    return ADHKAR.filter(function (d) { return d.periods.indexOf(period) !== -1; });
  }
  function adhkarItemsHTML(period) {
    return adhkarFor(period).map(function (d) {
      var text = (period === 'evening' && d.eveningText) ? d.eveningText
        : (period === 'morning' && d.morningText) ? d.morningText : d.text;
      return '<div class="lesson-example lt-adhkar-item" data-lt-dhikr="' + esc(d.id) + '">' +
        '<p class="lt-adhkar-text">' + esc(text) + '</p>' +
        '<p class="muted lt-adhkar-src">المصدر: ' + esc(d.source) +
        ' · يُقال ' + timesLabel(d.count) + '</p>' +
        '<div class="progress-bar" aria-hidden="true"><div data-lt-bar style="width:0%"></div></div>' +
        '<p class="row" style="justify-content:center;align-items:center">' +
        '<button type="button" class="btn primary lt-count-btn" data-lt-count-btn ' +
        'style="min-height:56px;min-width:150px" aria-label="عدّ مرة من هذا الذكر">' +
        'عدّ: <span data-lt-count-num>٠</span> من ' + num(d.count) + '</button>' +
        '<span class="ok lt-done" data-lt-done hidden>أتممته، تقبل الله</span></p></div>';
    }).join('');
  }
  function adhkarHTML(period) {
    period = period === 'evening' ? 'evening' : 'morning';
    return '<section class="tool-card tool-wide" data-lt-tool="adhkar">' +
      '<h3>۞ أذكار الصباح والمساء</h3>' +
      '<p class="muted">مختارات ثابتة بمصادرها، بعدّاد لكل ذكر يُحفظ تقدمه على جهازك.</p>' +
      fieldHTML('ltAdhkarPeriod', 'الفترة',
        '<select id="ltAdhkarPeriod" data-lt-period style="min-height:48px">' +
        '<option value="morning"' + (period === 'morning' ? ' selected' : '') + '>أذكار الصباح</option>' +
        '<option value="evening"' + (period === 'evening' ? ' selected' : '') + '>أذكار المساء</option>' +
        '</select>') +
      '<div data-lt-adhkar-list>' + adhkarItemsHTML(period) + '</div>' +
      '<p class="row" style="justify-content:center">' +
      '<button type="button" class="btn" data-lt-adhkar-reset style="min-height:48px">' +
      'تصفير أذكار هذه الفترة</button></p>' +
      '<div class="tool-out" data-lt-adhkar-out aria-live="polite"></div>' +
      limitsHTML('مختارات ثابتة بمصادرها لا تستوعب كل أذكار اليوم والليلة، والعدّاد ' +
        'وسيلة تذكير وحفظ للتقدم على جهازك فقط، والمقصود حضور القلب وفهم المعنى لا العدد وحده.') +
      '</section>';
  }

  function qiblaHTML() {
    return '<section class="tool-card" data-lt-tool="qibla">' +
      '<h3>۞ اتجاه القبلة</h3>' +
      '<p class="muted">درجة القبلة من الشمال الحقيقي لمدينتك أو لإحداثيات تدخلها.</p>' +
      fieldHTML('ltQiblaCity', 'المدينة',
        '<select id="ltQiblaCity" data-lt-city style="min-height:48px">' +
        CITIES.map(function (c, i) {
          return '<option value="' + i + '">' + esc(c.name) + '</option>';
        }).join('') +
        '<option value="custom">مكان آخر (إدخال يدوي)</option></select>') +
      '<div class="row tool-inline">' +
      fieldHTML('ltQiblaLat', 'خط العرض',
        '<input id="ltQiblaLat" data-lt-lat type="number" step="0.0001" min="-90" max="90" ' +
        'inputmode="decimal" dir="ltr" style="min-height:48px;text-align:center">') +
      fieldHTML('ltQiblaLng', 'خط الطول',
        '<input id="ltQiblaLng" data-lt-lng type="number" step="0.0001" min="-180" max="180" ' +
        'inputmode="decimal" dir="ltr" style="min-height:48px;text-align:center">') +
      '</div>' +
      '<p class="row" style="justify-content:center">' +
      '<button type="button" class="btn primary" data-lt-qibla-btn style="min-height:48px">' +
      'احسب اتجاه القبلة</button></p>' +
      '<div class="lt-dial" data-lt-dial aria-hidden="true" ' +
      'style="position:relative;width:190px;height:190px;max-width:80vw;margin:14px auto;' +
      'border:3px solid var(--gold,#b8860b);border-radius:50%;background:#fffefa">' +
      '<span class="lt-dial-north" style="position:absolute;top:6px;right:50%;' +
      'transform:translateX(50%);font-weight:bold">ش (الشمال)</span>' +
      '<span style="position:absolute;bottom:6px;right:50%;transform:translateX(50%)">ج</span>' +
      '<span style="position:absolute;top:50%;right:8px;transform:translateY(-50%)">ق</span>' +
      '<span style="position:absolute;top:50%;left:8px;transform:translateY(-50%)">غ</span>' +
      '<span class="lt-dial-arrow" data-lt-arrow style="position:absolute;inset:0;display:grid;' +
      'place-items:center;font-size:64px;line-height:1;transition:transform .5s ease">▲</span>' +
      '</div>' +
      '<div class="tool-out" data-lt-qibla-out aria-live="polite"></div>' +
      limitsHTML('نتيجة حسابية تقريبية من إحداثيات مركز المدينة أو ما تدخله، وقد تختلف ' +
        'بدرجات يسيرة عن موضعك الدقيق وبوصلة هاتفك؛ اعتمد اتجاه مسجد منطقتك للصلاة، ' +
        'وهذه الأداة استرشادية وليست فتوى.') +
      '</section>';
  }

  function ageHTML(todayISO) {
    return '<section class="tool-card" data-lt-tool="age">' +
      '<h3>۞ حاسبة العمر</h3>' +
      '<p class="muted">العمر بالسنوات والشهور والأيام حتى تاريخ تحدده.</p>' +
      fieldHTML('ltAgeBirth', 'تاريخ الميلاد',
        '<input id="ltAgeBirth" data-lt-birth type="date" style="min-height:48px">') +
      fieldHTML('ltAgeOn', 'تاريخ الحساب (اتركه اليوم إن شئت)',
        '<input id="ltAgeOn" data-lt-on type="date" value="' + esc(todayISO) +
        '" style="min-height:48px">') +
      '<p class="row" style="justify-content:center">' +
      '<button type="button" class="btn primary" data-lt-age-btn style="min-height:48px">' +
      'احسب العمر</button></p>' +
      '<div class="tool-out" data-lt-age-out aria-live="polite"></div>' +
      limitsHTML('حساب ميلادي تقويمي من التاريخين المدخلين فقط، ولا يثبت السن القانوني ' +
        'ولا يغني عن المستندات الرسمية عند الحاجة إليها.') +
      '</section>';
  }

  function unitsHTML() {
    function options(catId) {
      return UNITS[catId].units.map(function (u) {
        return '<option value="' + u.id + '">' + esc(u.label) + '</option>';
      }).join('');
    }
    return '<section class="tool-card" data-lt-tool="units">' +
      '<h3>۞ محوّل الوحدات</h3>' +
      '<p class="muted">حوّل بين وحدات الطول والوزن والحرارة والمساحة فوراً.</p>' +
      fieldHTML('ltUnitCat', 'نوع التحويل',
        '<select id="ltUnitCat" data-lt-unit-cat style="min-height:48px">' +
        Object.keys(UNITS).map(function (k) {
          return '<option value="' + k + '">' + esc(UNITS[k].label) + '</option>';
        }).join('') + '</select>') +
      fieldHTML('ltUnitValue', 'القيمة',
        '<input id="ltUnitValue" data-lt-unit-value type="number" step="any" ' +
        'inputmode="decimal" dir="ltr" value="1" style="min-height:48px;text-align:center">') +
      '<div class="row tool-inline">' +
      fieldHTML('ltUnitFrom', 'من',
        '<select id="ltUnitFrom" data-lt-unit-from style="min-height:48px">' +
        options('length') + '</select>') +
      fieldHTML('ltUnitTo', 'إلى',
        '<select id="ltUnitTo" data-lt-unit-to style="min-height:48px">' +
        options('length') + '</select>') +
      '</div>' +
      '<p class="row" style="justify-content:center">' +
      '<button type="button" class="btn" data-lt-unit-swap style="min-height:48px">' +
      'بدّل الاتجاه ⇄</button></p>' +
      '<div class="tool-out" data-lt-unit-out aria-live="polite"></div>' +
      limitsHTML('تحويل حسابي بالعوامل القياسية المعروفة، وقد تُقرَّب النتيجة في العرض؛ ' +
        'راجع الدقة المطلوبة قبل الاعتماد عليها في قياس أو معاملة.') +
      '</section>';
  }

  function calcHTML() {
    var keys = [
      ['C', 'clear', 'مسح الكل'], ['⌫', 'back', 'حذف آخر رمز'],
      ['(', '(', 'قوس فتح'], [')', ')', 'قوس إغلاق'], ['÷', '÷', 'قسمة'],
      ['7', '7', 'سبعة'], ['8', '8', 'ثمانية'], ['9', '9', 'تسعة'],
      ['×', '×', 'ضرب'], ['√', '√(', 'جذر تربيعي'],
      ['4', '4', 'أربعة'], ['5', '5', 'خمسة'], ['6', '6', 'ستة'],
      ['−', '−', 'طرح'], ['^', '^', 'أس (قوة)'],
      ['1', '1', 'واحد'], ['2', '2', 'اثنان'], ['3', '3', 'ثلاثة'],
      ['+', '+', 'جمع'], ['%', '%', 'نسبة مئوية'],
      ['π', 'π', 'باي'], ['0', '0', 'صفر'], ['.', '.', 'فاصلة عشرية'],
      ['=', 'equals', 'يساوي'], ['x²', '^2', 'تربيع']
    ];
    return '<section class="tool-card" data-lt-tool="calc">' +
      '<h3>۞ آلة حاسبة علمية</h3>' +
      '<p class="muted">عمليات وجذر وأس ونسبة مئوية وأقواس و sin و cos و tan بالدرجات وlog وln.</p>' +
      fieldHTML('ltCalcExpr', 'العملية الحسابية',
        '<input id="ltCalcExpr" data-lt-calc-expr type="text" dir="ltr" ' +
        'inputmode="decimal" autocomplete="off" placeholder="مثال: √(9)+2^3×10%" ' +
        'style="min-height:52px;text-align:center;font-size:20px" class="lt-calc-display">') +
      '<div class="lt-calc-keys" style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px">' +
      keys.map(function (k) {
        var cls = k[1] === 'equals' ? 'btn primary lt-calc-key' : 'btn small lt-calc-key';
        return '<button type="button" class="' + cls + '" data-lt-key="' + esc(k[1]) +
          '" aria-label="' + esc(k[2]) + '" style="min-height:48px;padding:4px 2px">' +
          esc(k[0]) + '</button>';
      }).join('') + '</div>' +
      '<div class="tool-out" data-lt-calc-out aria-live="polite"></div>' +
      limitsHTML('آلة مبسطة للعمليات والدوال المعروضة فقط، والدوال المثلثية بالدرجات؛ ' +
        'تحقق من الأقواس وترتيب العمليات، ولا تعتمد عليها وحدها في حساب مالي أو هندسي دقيق.') +
      '</section>';
  }

  /* ==========================================================================
     HTML الأدوات الجديدة: مواريث وختمة وعدّاد نصوص ومحوّل أرقام
     ========================================================================== */
  function countFieldHTML(id, label, value) {
    return fieldHTML(id, label,
      '<input id="' + id + '" data-lt-inh="' + id + '" type="number" min="0" max="30" ' +
      'step="1" inputmode="numeric" value="' + (value || 0) +
      '" style="min-height:48px;text-align:center">');
  }
  function inheritanceHTML() {
    return '<section class="tool-card tool-wide" data-lt-tool="inheritance">' +
      '<h3>۞ حاسبة المواريث</h3>' +
      '<p class="lt-warn" role="note"><b>تنبيه صريح:</b> هذه الحاسبة حساب استرشادي ' +
      'للحالات الشائعة المدعومة أدناه، وليست فتوى ولا قسمة رسمية؛ لا تقسم تركة ' +
      'اعتماداً عليها وحدها، واعرض الحالة على أهل العلم والمحكمة المختصة. وقبل ' +
      'القسمة تُخرج حقوق التركة: تجهيز الميت، ثم الديون، ثم الوصية في حدود الثلث.</p>' +
      '<p class="muted">المدعوم: زوج أو زوجة/زوجات، أب، أم، أبناء وبنات، إخوة ' +
      'أشقاء ولأب ولأم، مع العول والرد. غير المدعوم: الجد والجدة والأحفاد ' +
      'والأعمام وذوو الأرحام والحمل والمفقود والمسألة المشتركة وموانع الإرث.</p>' +
      '<div class="row tool-inline">' +
      fieldHTML('ltInhSpouse', 'الزوجية',
        '<select id="ltInhSpouse" data-lt-inh-spouse style="min-height:48px">' +
        '<option value="none">لا زوج ولا زوجة</option>' +
        '<option value="husband">زوج</option>' +
        '<option value="wives">زوجة / زوجات</option></select>') +
      fieldHTML('ltInhWives', 'عدد الزوجات',
        '<input id="ltInhWives" data-lt-inh-wives type="number" min="1" max="4" step="1" ' +
        'inputmode="numeric" value="1" disabled style="min-height:48px;text-align:center">') +
      fieldHTML('ltInhFather', 'الأب',
        '<select id="ltInhFather" data-lt-inh-father style="min-height:48px">' +
        '<option value="0">غير موجود</option><option value="1">موجود</option></select>') +
      fieldHTML('ltInhMother', 'الأم',
        '<select id="ltInhMother" data-lt-inh-mother style="min-height:48px">' +
        '<option value="0">غير موجودة</option><option value="1">موجودة</option></select>') +
      '</div>' +
      '<div class="row tool-inline">' +
      countFieldHTML('ltInhSons', 'الأبناء') +
      countFieldHTML('ltInhDaughters', 'البنات') +
      countFieldHTML('ltInhFullBrothers', 'إخوة أشقاء') +
      countFieldHTML('ltInhFullSisters', 'أخوات شقيقات') +
      '</div>' +
      '<div class="row tool-inline">' +
      countFieldHTML('ltInhPaternalBrothers', 'إخوة لأب') +
      countFieldHTML('ltInhPaternalSisters', 'أخوات لأب') +
      countFieldHTML('ltInhMaternalBrothers', 'إخوة لأم') +
      countFieldHTML('ltInhMaternalSisters', 'أخوات لأم') +
      '</div>' +
      fieldHTML('ltInhEstate', 'قيمة التركة الصافية بعد الحقوق (اختياري)',
        '<input id="ltInhEstate" data-lt-inh-estate type="number" min="0" step="any" ' +
        'inputmode="decimal" placeholder="مثال: 240000" ' +
        'style="min-height:48px;text-align:center">') +
      '<p class="row" style="justify-content:center">' +
      '<button type="button" class="btn primary" data-lt-inh-btn style="min-height:48px">' +
      'احسب الأنصبة</button></p>' +
      '<div class="tool-out" data-lt-inh-out aria-live="polite"></div>' +
      limitsHTML('حساب استرشادي للحالات المدعومة المذكورة فقط، والرد على أصحاب ' +
        'الفروض عدا الزوجين؛ الحالات المعقدة والخلافية وغير المدعومة تُعرض على ' +
        'أهل العلم والمحكمة، والمبالغ مقربة في العرض.') +
      '</section>';
  }

  function khatmaHTML(todayISO) {
    return '<section class="tool-card" data-lt-tool="khatma">' +
      '<h3>۞ خطة الختمة والحفظ</h3>' +
      '<p class="muted">وردك اليومي وموعد ختمك: بالأيام المستهدفة أو بالصفحات يومياً.</p>' +
      fieldHTML('ltKhatmaTotal', 'مجموع الصفحات (مصحف المدينة ٦٠٤)',
        '<input id="ltKhatmaTotal" data-lt-khatma-total type="number" min="1" step="1" ' +
        'inputmode="numeric" value="604" style="min-height:48px;text-align:center">') +
      fieldHTML('ltKhatmaMode', 'طريقة الحساب',
        '<select id="ltKhatmaMode" data-lt-khatma-mode style="min-height:48px">' +
        '<option value="days">أيام مستهدفة للختم</option>' +
        '<option value="perDay">صفحات يومياً</option></select>') +
      fieldHTML('ltKhatmaValue', 'العدد (أيام أو صفحات بحسب الطريقة)',
        '<input id="ltKhatmaValue" data-lt-khatma-value type="number" min="1" step="1" ' +
        'inputmode="numeric" value="30" style="min-height:48px;text-align:center">') +
      fieldHTML('ltKhatmaStart', 'تاريخ البدء',
        '<input id="ltKhatmaStart" data-lt-khatma-start type="date" value="' +
        esc(todayISO) + '" style="min-height:48px">') +
      '<p class="row" style="justify-content:center">' +
      '<button type="button" class="btn primary" data-lt-khatma-btn style="min-height:48px">' +
      'ابنِ الخطة</button></p>' +
      '<div class="tool-out" data-lt-khatma-out aria-live="polite"></div>' +
      limitsHTML('على صفحات مصحف المدينة (٦٠٤) افتراضاً؛ تختلف الطبعات في عدد ' +
        'الصفحات وتوزيعها، فعدّل المجموع بحسب مصحفك، وللحفظ اجعل المجموع صفحات ' +
        'المقرر وحده وراعِ المراجعة والتثبيت.') +
      '</section>';
  }

  function textCountHTML() {
    return '<section class="tool-card tool-wide" data-lt-tool="textcount">' +
      '<h3>۞ عدّاد النصوص</h3>' +
      '<p class="muted">الصق نصك فيُعدّ فوراً: كلمات وحروف وأسطر وفقرات وزمن قراءة تقريبي.</p>' +
      fieldHTML('ltTextInput', 'النص',
        '<textarea id="ltTextInput" data-lt-text-input rows="6" ' +
        'placeholder="الصق النص هنا…" style="min-height:120px"></textarea>') +
      '<p class="row" style="justify-content:center">' +
      '<button type="button" class="btn" data-lt-text-clear style="min-height:48px">' +
      'مسح النص</button></p>' +
      '<div class="tool-out" data-lt-text-out aria-live="polite"></div>' +
      limitsHTML('عدّ آلي بحسب الفواصل والمسافات، وزمن القراءة تقدير عام ' +
        '(١٨٠ كلمة/دقيقة صامتة و١٣٠ جهرية) يختلف بطبيعة النص والقارئ؛ ' +
        'والنص لا يغادر متصفحك.') +
      '</section>';
  }

  function numeralsHTML() {
    /* data-no-numfix: أمثلة الأرقام المشرقية مقصودة في هذه البطاقة بالذات */
    return '<section class="tool-card" data-lt-tool="numerals" data-no-numfix>' +
      '<h3>۞ محوّل الأرقام</h3>' +
      '<p class="muted">حوّل أرقام نصك بين الغربية (0123) والمشرقية (٠١٢٣) والفارسية (۰۱۲۳).</p>' +
      fieldHTML('ltNumInput', 'النص أو العدد',
        '<textarea id="ltNumInput" data-lt-num-input rows="3" ' +
        'placeholder="مثال: عام ١٤٤٨هـ الموافق 2026م" style="min-height:80px"></textarea>') +
      '<p class="row" style="justify-content:center">' +
      '<button type="button" class="btn primary" data-lt-num-to="western" ' +
      'style="min-height:48px">إلى غربية 0123</button>' +
      '<button type="button" class="btn primary" data-lt-num-to="eastern" ' +
      'style="min-height:48px">إلى مشرقية ٠١٢٣</button>' +
      '<button type="button" class="btn primary" data-lt-num-to="persian" ' +
      'style="min-height:48px">إلى فارسية ۰۱۲۳</button></p>' +
      fieldHTML('ltNumOutput', 'النتيجة',
        '<textarea id="ltNumOutput" data-lt-num-output rows="3" readonly ' +
        'style="min-height:80px"></textarea>') +
      '<p class="row" style="justify-content:center">' +
      '<button type="button" class="btn" data-lt-num-copy style="min-height:48px">' +
      'نسخ النتيجة</button></p>' +
      '<div class="tool-out" data-lt-num-out aria-live="polite"></div>' +
      limitsHTML('يبدّل أشكال الأرقام فقط ولا يغير الحروف ولا قيمة العدد، ' +
        'ولا يحوّل الأعداد المكتوبة بالحروف.') +
      '</section>';
  }

  /* قسم نصاب الذهب والفضة يُدمج داخل بطاقة زكاة المال القائمة في app.js
     عند الربط، ويقرأ سعر جرام الذهب من حقلها نفسه (#zakatGold). */
  function nisabSectionHTML() {
    return '<div class="lt-nisab" data-lt-nisab>' +
      '<h4 class="lt-nisab-title">نصاب الذهب والفضة</h4>' +
      '<p class="muted">النصاب: ذهب ٨٥ غراماً وفضة ٥٩٥ غراماً، والزكاة ربع العشر ' +
      '(٢٫٥٪) من قيمة المملوك إن بلغ النصاب. سعر جرام الذهب من حقل البطاقة أعلاه.</p>' +
      '<div class="row tool-inline">' +
      fieldHTML('ltNisabSilverPrice', 'سعر جرام الفضة اليوم',
        '<input id="ltNisabSilverPrice" data-lt-nisab-silver-price type="number" min="0" ' +
        'step="any" inputmode="decimal" placeholder="مثال: 60" ' +
        'style="min-height:48px;text-align:center">') +
      fieldHTML('ltNisabGoldGrams', 'ذهب مملوك (غرام)',
        '<input id="ltNisabGoldGrams" data-lt-nisab-gold-grams type="number" min="0" ' +
        'step="any" inputmode="decimal" placeholder="مثال: 100" ' +
        'style="min-height:48px;text-align:center">') +
      fieldHTML('ltNisabSilverGrams', 'فضة مملوكة (غرام)',
        '<input id="ltNisabSilverGrams" data-lt-nisab-silver-grams type="number" min="0" ' +
        'step="any" inputmode="decimal" placeholder="مثال: 700" ' +
        'style="min-height:48px;text-align:center">') +
      '</div>' +
      '<p class="row" style="justify-content:center">' +
      '<button type="button" class="btn primary" data-lt-nisab-btn style="min-height:48px">' +
      'احسب النصاب وزكاة الذهب والفضة</button></p>' +
      '<div class="tool-out" data-lt-nisab-out aria-live="polite"></div>' +
      '</div>';
  }

  /* أقسام الأدوات القابلة للطي بعناوين قصيرة: عبادات وحساب شرعي، ثم دراسة
     وبحث، ثم حساب وتحويل. مدخلا الإذاعة والمصحف يبقيان قبلها كما هما في
     app.js. بطاقات app.js تُنقل إلى أقسامها وترتَّب عند الربط في wireTools
     دون تعديل ملفها. حُذفت بطاقة «ابدأ مسابقة» المكررة لمدخل الرئيسية. */
  var TOOL_GROUPS = [
    { id: 'worship', title: 'عبادات وحساب شرعي',
      desc: 'أذكار وقبلة ومواقيت وتسبيح وزكاة ومواريث وخطة ختمة.' },
    { id: 'study', title: 'دراسة وبحث',
      desc: 'نسبة نجاح ومؤقّت مذاكرة وخطة مراجعة وعدّاد نصوص.' },
    { id: 'calc', title: 'حساب وتحويل',
      desc: 'آلة حاسبة وعمر ووحدات وتاريخ وأرقام.' }
  ];
  function toolSectionHTML(group, innerHTML, open) {
    return '<section class="lt-acc" data-lt-acc="' + group.id + '" ' +
      'style="grid-column:1/-1;margin-top:14px">' +
      '<h3 style="margin:0"><button type="button" class="btn' + (open ? ' primary active' : '') +
      '" data-lt-acc-btn="' + group.id + '" aria-expanded="' + (open ? 'true' : 'false') +
      '" aria-controls="lt-acc-body-' + group.id + '" ' +
      'style="width:100%;min-height:52px;text-align:center;font-size:19px">' +
      '۞ ' + esc(group.title) + ' <span aria-hidden="true" data-lt-acc-arrow>' +
      (open ? '▲' : '▼') + '</span></button></h3>' +
      '<div id="lt-acc-body-' + group.id + '" data-lt-acc-body="' + group.id + '"' +
      (open ? '' : ' hidden') + '>' +
      '<p class="muted center">' + esc(group.desc) + '</p>' +
      '<div class="tools-grid" data-lt-group-grid="' + group.id + '">' + innerHTML +
      '</div></div></section>';
  }
  function toolsHTML() {
    var now = new Date();
    var todayISO = now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2) +
      '-' + ('0' + now.getDate()).slice(-2);
    var period = now.getHours() < 12 ? 'morning' : 'evening';
    return '<div class="lt-wrap" dir="rtl" style="grid-column:1/-1">' +
      toolSectionHTML(TOOL_GROUPS[0],
        adhkarHTML(period) + qiblaHTML() + inheritanceHTML() + khatmaHTML(todayISO),
        true) +
      toolSectionHTML(TOOL_GROUPS[1], textCountHTML(), false) +
      toolSectionHTML(TOOL_GROUPS[2],
        calcHTML() + ageHTML(todayISO) + unitsHTML() + numeralsHTML(), false) +
      '</div>';
  }

  /* ==========================================================================
     ربط أحداث الأدوات
     ========================================================================== */
  var ADHKAR_KEY = 'nurquiz:adhkar:v1';
  function todayKey() {
    var n = new Date();
    return n.getFullYear() + '-' + (n.getMonth() + 1) + '-' + n.getDate();
  }
  function loadAdhkarState() {
    var fresh = { date: todayKey(), morning: {}, evening: {} };
    try {
      var saved = JSON.parse(root.localStorage.getItem(ADHKAR_KEY) || 'null');
      if (saved && saved.date === fresh.date) {
        fresh.morning = saved.morning || {};
        fresh.evening = saved.evening || {};
      }
    } catch (e) { /* التخزين اختياري */ }
    return fresh;
  }
  function saveAdhkarState(state) {
    try { root.localStorage.setItem(ADHKAR_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

  function wireAdhkar(card) {
    var periodSel = card.querySelector('[data-lt-period]');
    var list = card.querySelector('[data-lt-adhkar-list]');
    var out = card.querySelector('[data-lt-adhkar-out]');
    var reset = card.querySelector('[data-lt-adhkar-reset]');
    if (!periodSel || !list) return;
    var state = loadAdhkarState();

    function draw() {
      var period = periodSel.value;
      var doneAll = true;
      Array.prototype.forEach.call(list.querySelectorAll('[data-lt-dhikr]'), function (item) {
        var id = item.getAttribute('data-lt-dhikr');
        var target = 0;
        ADHKAR.forEach(function (d) { if (d.id === id) target = d.count; });
        var count = Math.min(state[period][id] || 0, target);
        item.querySelector('[data-lt-count-num]').textContent = num(count);
        item.querySelector('[data-lt-bar]').style.width =
          (target ? count / target * 100 : 0) + '%';
        item.querySelector('[data-lt-done]').hidden = count < target;
        if (count < target) doneAll = false;
      });
      if (out) {
        out.innerHTML = doneAll
          ? '<p class="ok center">أتممت أذكار هذه الفترة كلها، تقبل الله منك. ' +
            'واصل الذكر بقلب حاضر متى شئت.</p>'
          : '';
      }
    }
    function bindItems() {
      Array.prototype.forEach.call(list.querySelectorAll('[data-lt-dhikr]'), function (item) {
        var btn = item.querySelector('[data-lt-count-btn]');
        btn.addEventListener('click', function () {
          var period = periodSel.value;
          var id = item.getAttribute('data-lt-dhikr');
          var target = 0;
          ADHKAR.forEach(function (d) { if (d.id === id) target = d.count; });
          var count = state[period][id] || 0;
          if (count < target) {
            state[period][id] = count + 1;
            saveAdhkarState(state);
            if (state[period][id] >= target && root.navigator && root.navigator.vibrate) {
              root.navigator.vibrate(80);
            }
          }
          draw();
        });
      });
    }
    periodSel.addEventListener('change', function () {
      list.innerHTML = adhkarItemsHTML(periodSel.value);
      bindItems();
      draw();
    });
    if (reset) reset.addEventListener('click', function () {
      state[periodSel.value] = {};
      saveAdhkarState(state);
      draw();
    });
    bindItems();
    draw();
  }

  function wireQibla(card) {
    var citySel = card.querySelector('[data-lt-city]');
    var latIn = card.querySelector('[data-lt-lat]');
    var lngIn = card.querySelector('[data-lt-lng]');
    var btn = card.querySelector('[data-lt-qibla-btn]');
    var out = card.querySelector('[data-lt-qibla-out]');
    var arrow = card.querySelector('[data-lt-arrow]');
    if (!citySel || !btn) return;
    function fillCity() {
      if (citySel.value === 'custom') return;
      var c = CITIES[Number(citySel.value)];
      latIn.value = c.lat;
      lngIn.value = c.lng;
    }
    function compute() {
      var lat = Number(latIn.value), lng = Number(lngIn.value);
      var bearing = qiblaBearing(lat, lng);
      if (bearing === null) {
        out.innerHTML = '<p class="error">أدخل خط عرض بين ‎-90‎ و‎90‎ وخط طول بين ' +
          '‎-180‎ و‎180‎. وإن كنت في مكة المكرمة فالقبلة هي الكعبة نفسها حيثما كنت حولها.</p>';
        return;
      }
      var dist = qiblaDistanceKm(lat, lng);
      if (arrow) arrow.style.transform = 'rotate(' + bearing.toFixed(1) + 'deg)';
      var place = citySel.value === 'custom' ? 'المكان المدخل'
        : CITIES[Number(citySel.value)].name;
      out.innerHTML = '<p class="tool-big">القبلة من ' + esc(place) + ': ' +
        numDec(bearing, 1) + '° من الشمال</p>' +
        '<p class="center">الاتجاه: <b>' + esc(compassName(bearing)) + '</b>' +
        (dist !== null ? ' · المسافة إلى الكعبة نحو ' + num(Math.round(dist)) + ' كم' : '') +
        '</p><p class="muted lt-note">نتيجة حسابية تقريبية من إحداثيات مركز المدينة؛ ' +
        'وجّه نفسك بحيث يكون الشمال أمامك ثم انحرف بمقدار الدرجة نحو الشرق إن كانت ' +
        'أقل من ١٨٠ أو نحو الغرب إن زادت، وتحقق من اتجاه مسجد منطقتك للاعتماد.</p>';
    }
    citySel.addEventListener('change', function () { fillCity(); compute(); });
    btn.addEventListener('click', compute);
    fillCity();
    compute();
  }

  function wireAge(card) {
    var birth = card.querySelector('[data-lt-birth]');
    var on = card.querySelector('[data-lt-on]');
    var btn = card.querySelector('[data-lt-age-btn]');
    var out = card.querySelector('[data-lt-age-out]');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var now = new Date();
      var todayISO = now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2) +
        '-' + ('0' + now.getDate()).slice(-2);
      var r = ageBetween(birth.value, on.value || todayISO);
      if (!r) {
        out.innerHTML = '<p class="error">اختر تاريخ ميلاد صحيحاً، وتأكد أن تاريخ ' +
          'الحساب ليس قبل تاريخ الميلاد.</p>';
        return;
      }
      out.innerHTML = '<p class="tool-big">' +
        unitLabel(r.years, 'سنة واحدة', 'سنتان', 'سنوات', 'سنة') + ' و' +
        unitLabel(r.months, 'شهر واحد', 'شهران', 'أشهر', 'شهراً') + ' و' +
        unitLabel(r.days, 'يوم واحد', 'يومان', 'أيام', 'يوماً') + '</p>' +
        '<p class="center">مجموع الأيام: <b>' + num(r.totalDays) + '</b> ' +
        unitLabel(r.totalDays, 'يوم', 'يومان', 'أيام', 'يوماً').replace(/^[^ ]+ /, '') +
        ' (' + unitLabel(r.totalWeeks, 'أسبوع كامل', 'أسبوعان كاملان',
          'أسابيع كاملة', 'أسبوعاً كاملاً') + ')</p>' +
        '<p class="center muted">ذكرى الميلاد التالية بعد ' +
        unitLabel(r.daysToNextBirthday, 'يوم واحد', 'يومان', 'أيام', 'يوماً') +
        ' بإذن الله.</p>';
    });
  }

  function wireUnits(card) {
    var catSel = card.querySelector('[data-lt-unit-cat]');
    var valueIn = card.querySelector('[data-lt-unit-value]');
    var fromSel = card.querySelector('[data-lt-unit-from]');
    var toSel = card.querySelector('[data-lt-unit-to]');
    var swap = card.querySelector('[data-lt-unit-swap]');
    var out = card.querySelector('[data-lt-unit-out]');
    if (!catSel) return;
    function fillUnits() {
      var opts = UNITS[catSel.value].units.map(function (u) {
        return '<option value="' + u.id + '">' + esc(u.label) + '</option>';
      }).join('');
      fromSel.innerHTML = opts;
      toSel.innerHTML = opts;
      toSel.selectedIndex = Math.min(1, toSel.options.length - 1);
    }
    function labelOf(id) {
      var found = id;
      UNITS[catSel.value].units.forEach(function (u) { if (u.id === id) found = u.label; });
      return found;
    }
    function compute() {
      var v = Number(valueIn.value);
      var r = convertUnit(catSel.value, v, fromSel.value, toSel.value);
      if (r === null || valueIn.value === '') {
        out.innerHTML = '<p class="error">أدخل قيمة رقمية للتحويل.</p>';
        return;
      }
      out.innerHTML = '<p class="tool-big">' + numDec(v, 6) + ' ' + esc(labelOf(fromSel.value)) +
        ' = ' + numDec(r, 6) + ' ' + esc(labelOf(toSel.value)) + '</p>';
    }
    catSel.addEventListener('change', function () { fillUnits(); compute(); });
    [valueIn, fromSel, toSel].forEach(function (el) {
      el.addEventListener('input', compute);
      el.addEventListener('change', compute);
    });
    if (swap) swap.addEventListener('click', function () {
      var t = fromSel.value;
      fromSel.value = toSel.value;
      toSel.value = t;
      compute();
    });
    fillUnits();
    compute();
  }

  function wireCalc(card) {
    var expr = card.querySelector('[data-lt-calc-expr]');
    var out = card.querySelector('[data-lt-calc-out]');
    if (!expr) return;
    function show() {
      var r = evaluateExpression(expr.value);
      if (!r.ok) {
        out.innerHTML = '<p class="error">' + esc(r.error) + '</p>';
        return;
      }
      var shown = Number(r.value).toLocaleString('en-US', { maximumFractionDigits: 10 });
      out.innerHTML = '<p class="tool-big" dir="ltr">= ' + esc(shown) + '</p>';
    }
    Array.prototype.forEach.call(card.querySelectorAll('[data-lt-key]'), function (key) {
      key.addEventListener('click', function () {
        var k = key.getAttribute('data-lt-key');
        if (k === 'clear') { expr.value = ''; out.innerHTML = ''; }
        else if (k === 'back') { expr.value = expr.value.slice(0, -1); }
        else if (k === 'equals') { show(); return; }
        else expr.value += k;
        expr.focus();
      });
    });
    expr.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); show(); }
    });
  }

  function moneyLabel(n) {
    if (root.NourNum) return root.NourNum.money(n);
    return Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 });
  }
  function wireInheritance(card) {
    var btn = card.querySelector('[data-lt-inh-btn]');
    var out = card.querySelector('[data-lt-inh-out]');
    var spouseSel = card.querySelector('[data-lt-inh-spouse]');
    var wivesIn = card.querySelector('[data-lt-inh-wives]');
    if (!btn || !out) return;
    if (spouseSel && wivesIn) {
      spouseSel.addEventListener('change', function () {
        wivesIn.disabled = spouseSel.value !== 'wives';
      });
    }
    function val(id) {
      var el = card.querySelector('#' + id);
      return el && el.value !== '' ? Number(el.value) : 0;
    }
    btn.addEventListener('click', function () {
      var estateEl = card.querySelector('[data-lt-inh-estate]');
      var r = inheritance({
        spouse: spouseSel ? spouseSel.value : 'none',
        wives: wivesIn ? Number(wivesIn.value) : 1,
        father: card.querySelector('[data-lt-inh-father]').value === '1',
        mother: card.querySelector('[data-lt-inh-mother]').value === '1',
        sons: val('ltInhSons'), daughters: val('ltInhDaughters'),
        fullBrothers: val('ltInhFullBrothers'),
        fullSisters: val('ltInhFullSisters'),
        paternalBrothers: val('ltInhPaternalBrothers'),
        paternalSisters: val('ltInhPaternalSisters'),
        maternalBrothers: val('ltInhMaternalBrothers'),
        maternalSisters: val('ltInhMaternalSisters'),
        estate: estateEl && estateEl.value !== '' ? Number(estateEl.value) : null
      });
      if (!r.ok) {
        out.innerHTML = '<p class="error">' + esc(r.error) + '</p>';
        return;
      }
      var hasEstate = r.estate !== null && r.estate > 0;
      var html = '<div class="lt-table-wrap"><table class="lt-inh-table">' +
        '<thead><tr><th>الوارث</th><th>الحكم</th><th>الكسر</th><th>النسبة</th>' +
        (hasEstate ? '<th>المبلغ</th>' : '') +
        '<th>نصيب الفرد</th></tr></thead><tbody>';
      r.rows.forEach(function (row) {
        html += '<tr' + (row.blocked ? ' class="lt-blocked"' : '') + '>' +
          '<td><b>' + esc(row.label) + '</b>' +
          (row.count > 1 ? ' (' + num(row.count) + ')' : '') + '</td>' +
          '<td>' + esc(row.basis) + '</td>' +
          '<td>' + fracLabel(row.share) + '</td>' +
          '<td>' + numDec(row.percent, 2) + '%</td>' +
          (hasEstate ? '<td>' + moneyLabel(row.amount) + '</td>' : '') +
          '<td>' + (row.count > 1
            ? fracLabel(row.eachShare) + ' (' + numDec(row.eachPercent, 2) + '%)' +
              (hasEstate ? ' = ' + moneyLabel(row.eachAmount) : '')
            : '—') + '</td></tr>';
      });
      if (r.unallocated) {
        html += '<tr class="lt-blocked"><td><b>باقٍ بلا وارث مدعوم</b></td>' +
          '<td>ذوو أرحام أو بيت مال بحسب النظام — اعرضه على أهل العلم والمحكمة</td>' +
          '<td>' + fracLabel(r.unallocated) + '</td>' +
          '<td>' + numDec(fValue(r.unallocated) * 100, 2) + '%</td>' +
          (hasEstate ? '<td>' + moneyLabel(fValue(r.unallocated) * r.estate) + '</td>' : '') +
          '<td>—</td></tr>';
      }
      html += '</tbody></table></div>';
      if (r.notes.length) {
        html += '<ul class="lt-inh-notes">' + r.notes.map(function (n) {
          return '<li>' + esc(n) + '</li>';
        }).join('') + '</ul>';
      }
      html += '<p class="lt-warn"><b>تذكير:</b> نتيجة استرشادية لا فتوى ولا قسمة ' +
        'رسمية؛ اعرض الحالة على أهل العلم والمحكمة قبل القسمة.</p>';
      out.innerHTML = html;
    });
  }

  var MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو',
    'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function isoLabel(iso) {
    var p = parseISODate(iso || '');
    if (!p) return '';
    return num(p.d) + ' ' + MONTHS_AR[p.m - 1] + ' ' + formatYear(p.y) + 'م';
  }
  function wireKhatma(card) {
    var btn = card.querySelector('[data-lt-khatma-btn]');
    var out = card.querySelector('[data-lt-khatma-out]');
    if (!btn || !out) return;
    btn.addEventListener('click', function () {
      var mode = card.querySelector('[data-lt-khatma-mode]').value;
      var value = Number(card.querySelector('[data-lt-khatma-value]').value);
      var opts = {
        totalPages: Number(card.querySelector('[data-lt-khatma-total]').value),
        startISO: card.querySelector('[data-lt-khatma-start]').value
      };
      if (mode === 'days') opts.days = value; else opts.pagesPerDay = value;
      var r = khatmaPlan(opts);
      if (!r.ok) {
        out.innerHTML = '<p class="error">' + esc(r.error) + '</p>';
        return;
      }
      var daily;
      if (mode === 'days' && r.highDays > 0 && r.lowPages !== r.highPages) {
        daily = num(r.highPages) + ' صفحات في ' +
          unitLabel(r.highDays, 'يوم واحد', 'يومين', 'أيام', 'يوماً') +
          ' و' + num(r.lowPages) + ' صفحات في بقية الأيام';
      } else if (mode === 'perDay' && r.lastDayPages !== r.highPages) {
        daily = num(r.highPages) + ' صفحات يومياً و' + num(r.lastDayPages) +
          ' في اليوم الأخير';
      } else {
        daily = num(r.highPages) + ' صفحات يومياً';
      }
      out.innerHTML = '<p class="tool-big">' + esc(daily) + '</p>' +
        '<p class="center">المعدل الدقيق: ' + numDec(r.exactPerDay, 2) +
        ' صفحة يومياً · المدة: ' +
        unitLabel(r.days, 'يوم واحد', 'يومان', 'أيام', 'يوماً') +
        (r.juzPerDay !== null
          ? ' · نحو ' + numDec(r.juzPerDay, 2) + ' جزء يومياً' : '') + '</p>' +
        (r.finishISO
          ? '<p class="center">موعد الختم بإذن الله: <b>' + esc(isoLabel(r.finishISO)) +
            '</b> (اليوم الأخير من الخطة)</p>' : '');
    });
  }

  function minutesLabel(min) {
    if (!min) return '0 دقيقة';
    if (min < 1) return 'أقل من دقيقة';
    if (min < 60) return unitLabel(Math.round(min), 'دقيقة واحدة', 'دقيقتان',
      'دقائق', 'دقيقة') + ' تقريباً';
    var h = Math.floor(min / 60), m = Math.round(min % 60);
    return unitLabel(h, 'ساعة واحدة', 'ساعتان', 'ساعات', 'ساعة') +
      (m ? ' و' + unitLabel(m, 'دقيقة واحدة', 'دقيقتان', 'دقائق', 'دقيقة') : '') +
      ' تقريباً';
  }
  function wireTextCount(card) {
    var input = card.querySelector('[data-lt-text-input]');
    var out = card.querySelector('[data-lt-text-out]');
    var clear = card.querySelector('[data-lt-text-clear]');
    if (!input || !out) return;
    function draw() {
      var r = countText(input.value);
      var stats = [
        ['كلمة', r.words], ['حرف بالمسافات', r.charsWithSpaces],
        ['حرف بلا مسافات', r.charsNoSpaces], ['سطر غير فارغ', r.nonEmptyLines],
        ['فقرة', r.paragraphs], ['جملة', r.sentences]
      ];
      out.innerHTML = '<div class="lt-stats">' + stats.map(function (s) {
        return '<div class="lt-stat"><b>' + num(s[1]) + '</b><span>' +
          esc(s[0]) + '</span></div>';
      }).join('') + '</div>' +
        '<p class="center">زمن القراءة الصامتة: <b>' + esc(minutesLabel(r.readingMinutes)) +
        '</b> · الجهرية: <b>' + esc(minutesLabel(r.aloudMinutes)) + '</b></p>';
    }
    input.addEventListener('input', draw);
    if (clear) clear.addEventListener('click', function () {
      input.value = '';
      draw();
      input.focus();
    });
    draw();
  }

  function wireNumerals(card) {
    var input = card.querySelector('[data-lt-num-input]');
    var output = card.querySelector('[data-lt-num-output]');
    var out = card.querySelector('[data-lt-num-out]');
    var copy = card.querySelector('[data-lt-num-copy]');
    if (!input || !output) return;
    Array.prototype.forEach.call(card.querySelectorAll('[data-lt-num-to]'), function (b) {
      b.addEventListener('click', function () {
        output.value = convertNumerals(input.value, b.getAttribute('data-lt-num-to'));
        if (out) out.innerHTML = input.value
          ? '<p class="ok center">حُوّلت الأرقام، راجع النتيجة ثم انسخها.</p>'
          : '<p class="error">اكتب نصاً أو عدداً أولاً.</p>';
      });
    });
    if (copy) copy.addEventListener('click', function () {
      if (!output.value) {
        if (out) out.innerHTML = '<p class="error">حوّل أولاً ثم انسخ.</p>';
        return;
      }
      function done() {
        if (out) out.innerHTML = '<p class="ok center">نُسخت النتيجة.</p>';
      }
      if (root.navigator && root.navigator.clipboard &&
          root.navigator.clipboard.writeText) {
        root.navigator.clipboard.writeText(output.value).then(done).catch(function () {
          output.select();
        });
      } else output.select();
    });
  }

  /* ربط قسم النصاب المدمج في بطاقة الزكاة (app.js) */
  function wireNisab(card, rootEl) {
    var btn = card.querySelector('[data-lt-nisab-btn]');
    var out = card.querySelector('[data-lt-nisab-out]');
    if (!btn || !out || btn.getAttribute('data-lt-nisab-wired')) return;
    btn.setAttribute('data-lt-nisab-wired', '1');
    function numOf(sel) {
      var el = card.querySelector(sel) ||
        (rootEl && rootEl.querySelector ? rootEl.querySelector(sel) : null);
      return el && el.value !== '' ? Number(el.value) : 0;
    }
    btn.addEventListener('click', function () {
      var r = nisabCalc({
        goldPrice: numOf('#zakatGold'),
        silverPrice: numOf('[data-lt-nisab-silver-price]'),
        goldGrams: numOf('[data-lt-nisab-gold-grams]'),
        silverGrams: numOf('[data-lt-nisab-silver-grams]')
      });
      if (!r.ok) {
        out.innerHTML = '<p class="error">' + esc(r.error) + '</p>';
        return;
      }
      function metalLine(label, m) {
        var s = '<p>' + label + ': النصاب ' + num(m.nisabGrams) + ' غراماً' +
          (m.nisabValue !== null
            ? ' = ' + moneyLabel(m.nisabValue) + ' بسعر اليوم المدخل'
            : ' (أدخل سعر الغرام لحساب قيمته)') + '؛ مملوكك ' +
          numDec(m.grams, 2) + ' غراماً ' +
          (m.reached ? 'بلغ النصاب' : 'لم يبلغ النصاب') +
          (m.reached && m.ownedValue !== null
            ? '، قيمته ' + moneyLabel(m.ownedValue) +
              ' وزكاته (٢٫٥٪): <b>' + moneyLabel(m.zakat) + '</b>'
            : '') + '.</p>';
        return s;
      }
      out.innerHTML = metalLine('الذهب', r.gold) + metalLine('الفضة', r.silver) +
        '<p class="tool-big">زكاة الذهب والفضة: ' + moneyLabel(r.totalZakat) + '</p>' +
        '<p class="muted lt-note">على افتراض حولان الحول وبلوغ النصاب؛ حليّ ' +
        'الاستعمال والديون والأموال المختلطة فيها تفصيل وخلاف، فراجع أهل العلم.</p>';
    });
  }

  /* أكورديون حصري: نقر قسم يقفل المفتوح ويفتح المضغوط، ونقر المفتوح يقفله.
     الحالة معروفة بالنص والسهم وaria-expanded وكلاس active لا باللون وحده. */
  function wireAccordion(rootEl) {
    Array.prototype.forEach.call(rootEl.querySelectorAll('[data-lt-acc-btn]'), function (btn) {
      if (btn.getAttribute('data-lt-acc-wired')) return;
      btn.setAttribute('data-lt-acc-wired', '1');
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-lt-acc-btn');
        var wasOpen = btn.getAttribute('aria-expanded') === 'true';
        Array.prototype.forEach.call(rootEl.querySelectorAll('[data-lt-acc-btn]'), function (b) {
          var open = !wasOpen && b.getAttribute('data-lt-acc-btn') === id;
          b.setAttribute('aria-expanded', open ? 'true' : 'false');
          b.classList.toggle('active', open);
          b.classList.toggle('primary', open);
          var arrow = b.querySelector('[data-lt-acc-arrow]');
          if (arrow) arrow.textContent = open ? '▲' : '▼';
          var body = rootEl.querySelector('[data-lt-acc-body="' +
            b.getAttribute('data-lt-acc-btn') + '"]');
          if (body) body.hidden = !open;
        });
      });
    });
  }

  /* بطاقات الأدوات الموجودة في app.js تُنقل بلا تعديل ملفها إلى أقسامها:
     دراسة أولاً، ثم عبادات، ثم حساب وتحويل. مدخلا الإذاعة والمصحف لا يُمسان
     فيبقيان أولاً كما هما. وحدود استخدام موجزة تُلحق بعد نموذج كل بطاقة. */
  var EXTERNAL_TOOLS = [
    { marker: 'toolScoreBtn', group: 'study',
      limits: 'نسبة وتقدير حسابيان من الأعداد المدخلة وحد النجاح المختار، ' +
        'ولا يمثلان نتيجة رسمية من جهة تعليمية.' },
    { marker: 'focusStart', group: 'study',
      limits: 'مؤقّت جلسة واحدة يعمل في متصفحك؛ إغلاق الصفحة أو نوم الجهاز قد ' +
        'يوقف العد، فلا تعتمد عليه وحده في موعد امتحان.' },
    { marker: 'planBtn', group: 'study',
      limits: 'خطة تنظيمية مقترحة من موضوعاتك وأيامك، عدّلها بحسب صعوبة كل موضوع ' +
        'وطاقتك، وليست منهجاً رسمياً ملزماً.' },
    { marker: 'zakatBtn', group: 'worship',
      limits: 'حساب تقريبي للاسترشاد على افتراض بلوغ النصاب وحولان الحول والأسعار ' +
        'المدخلة، ويشمل نصاب الذهب (٨٥غ) والفضة (٥٩٥غ) المدمج أعلاه، وليس فتوى؛ ' +
        'راجع أهل العلم في الديون والأموال المختلطة والحالات الخاصة.' },
    { marker: 'tasbihBtn', group: 'worship',
      limits: 'عدّاد مساعد يُحفظ على جهازك، والمقصود حضور القلب وفهم الذكر لا العدد وحده.' },
    { marker: 'prayerBtn', group: 'worship',
      limits: 'مواقيت حسابية فلكية تقريبية قد تختلف دقائق عن تقويم مدينتك ومسجدك، ' +
        'فاعتمد التقويم المحلي للصلاة والصوم، وهذه الأداة استرشادية وليست فتوى.' },
    { marker: 'gregBtn', group: 'calc',
      limits: 'تحويل حسابي تقريبي بالتقويم الهجري الحسابي؛ قد يختلف يوماً أو يومين ' +
        'عن رؤية الهلال أو التقويم الرسمي في بلدك، فاعتمد الجهة الرسمية للمناسبات ' +
        'والعبادات، وليس هذا فتوى.' }
  ];
  function regroupExternalTools(rootEl) {
    var grids = {};
    TOOL_GROUPS.forEach(function (g) {
      grids[g.id] = rootEl.querySelector('[data-lt-group-grid="' + g.id + '"]');
    });
    if (!grids.study || !grids.worship || !grids.calc) return;
    EXTERNAL_TOOLS.forEach(function (t) {
      var marker = rootEl.querySelector('#' + t.marker);
      var card = marker && marker.closest ? marker.closest('.tool-card') : null;
      if (!card) return;
      if (card.parentNode !== grids[t.group]) grids[t.group].appendChild(card);
      if (!card.querySelector('[data-lt-limits]')) {
        var note = (rootEl.ownerDocument || root.document).createElement('p');
        note.className = 'muted lt-note';
        note.setAttribute('data-lt-limits', '');
        note.style.cssText = 'text-align:justify;text-align-last:right;margin-top:10px';
        note.innerHTML = '<b>حدود الاستخدام:</b> ' + esc(t.limits);
        card.appendChild(note);
      }
    });
    /* دمج قسم نصاب الذهب والفضة داخل بطاقة زكاة المال القائمة */
    var zakatMarker = rootEl.querySelector('#zakatBtn');
    var zakatCard = zakatMarker && zakatMarker.closest
      ? zakatMarker.closest('.tool-card') : null;
    if (zakatCard && !zakatCard.querySelector('[data-lt-nisab]')) {
      var nisabWrap = (rootEl.ownerDocument || root.document).createElement('div');
      nisabWrap.innerHTML = nisabSectionHTML();
      var limitsNote = zakatCard.querySelector('[data-lt-limits]');
      if (limitsNote) zakatCard.insertBefore(nisabWrap.firstChild, limitsNote);
      else zakatCard.appendChild(nisabWrap.firstChild);
    }
    if (zakatCard) wireNisab(zakatCard, rootEl);
    /* ترتيب نهائي لبطاقات كل قسم: أدوات هذا الملف وبطاقات app.js معاً */
    var ORDER = {
      worship: ['adhkar', 'qibla', 'prayerBtn', 'tasbihBtn', 'zakatBtn',
        'inheritance', 'khatma'],
      study: ['toolScoreBtn', 'focusStart', 'planBtn', 'textcount'],
      calc: ['calc', 'age', 'units', 'gregBtn', 'numerals']
    };
    Object.keys(ORDER).forEach(function (gid) {
      var grid = grids[gid];
      var cards = Array.prototype.slice.call(grid.children);
      function keyOf(card) {
        var lt = card.getAttribute && card.getAttribute('data-lt-tool');
        if (lt) return lt;
        for (var i = 0; i < ORDER[gid].length; i++) {
          if (card.querySelector && card.querySelector('#' + ORDER[gid][i])) {
            return ORDER[gid][i];
          }
        }
        return '';
      }
      cards.sort(function (a, b) {
        var ia = ORDER[gid].indexOf(keyOf(a));
        var ib = ORDER[gid].indexOf(keyOf(b));
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      });
      cards.forEach(function (c) { grid.appendChild(c); });
    });
    /* عناوين المجموعات القديمة في app.js لم تعد لازمة بعد الأكورديون */
    Array.prototype.forEach.call(rootEl.querySelectorAll('.tools-group-title'), function (h) {
      if (h.parentNode) h.parentNode.removeChild(h);
    });
  }

  /* محوّل التاريخ في app.js: إزالة فاصل الآلاف من السنوات في مخرجاته
     (٢٠٢٦ لا ٢٬٠٢٦) في الاتجاهين، مع بقاء تنبيه اختلاف الرؤية.
     مستمع مفوّض على الجذر يعمل بعد معالج الزر نفسه في ترتيب الفقاعة. */
  function fixDateOutputs(rootEl) {
    ['gregOut', 'hijriOut'].forEach(function (id) {
      var out = rootEl.querySelector('#' + id);
      if (!out || !out.innerHTML) return;
      var fixed = stripYearSeparators(out.innerHTML);
      if (fixed !== out.innerHTML) out.innerHTML = fixed;
      if (out.textContent && out.textContent.indexOf('الرؤية') === -1 &&
          !out.querySelector('.error')) {
        out.innerHTML += '<p class="muted">تقريبي بالتقويم الحسابي، وقد يختلف ' +
          'يوماً أو يومين عن رؤية الهلال.</p>';
      }
    });
  }
  function wireDateFix(rootEl) {
    if (rootEl.getAttribute && rootEl.getAttribute('data-lt-date-wired')) return;
    if (rootEl.setAttribute) rootEl.setAttribute('data-lt-date-wired', '1');
    rootEl.addEventListener('click', function (ev) {
      var t = ev.target;
      if (t && t.closest && t.closest('#gregBtn, #hijriBtn')) fixDateOutputs(rootEl);
    });
    fixDateOutputs(rootEl);
  }

  function wireTools(rootEl) {
    if (!rootEl || !rootEl.querySelector) return;
    wireAccordion(rootEl);
    regroupExternalTools(rootEl);
    wireDateFix(rootEl);
    var wirers = { adhkar: wireAdhkar, qibla: wireQibla, age: wireAge,
                   units: wireUnits, calc: wireCalc,
                   inheritance: wireInheritance, khatma: wireKhatma,
                   textcount: wireTextCount, numerals: wireNumerals };
    Array.prototype.forEach.call(rootEl.querySelectorAll('[data-lt-tool]'), function (card) {
      var fn = wirers[card.getAttribute('data-lt-tool')];
      if (fn && !card.getAttribute('data-lt-wired')) {
        card.setAttribute('data-lt-wired', '1');
        fn(card);
      }
    });
  }

  /* ==========================================================================
     التصدير
     ========================================================================== */
  var api = {
    version: '1.0.0',
    adhkar: ADHKAR,
    cities: CITIES,
    units: UNITS,
    normalizeArabic: normalizeArabic,
    adhkarHTML: adhkarHTML,
    toolsHTML: toolsHTML,
    wireTools: wireTools,
    renderTools: function (el) {
      if (!el) return;
      el.innerHTML = toolsHTML();
      wireTools(el);
    },
    calc: {
      qiblaBearing: qiblaBearing,
      qiblaDistanceKm: qiblaDistanceKm,
      compassName: compassName,
      ageBetween: ageBetween,
      convertUnit: convertUnit,
      evaluateExpression: evaluateExpression,
      formatYear: formatYear,
      stripYearSeparators: stripYearSeparators,
      timesLabel: timesLabel,
      inheritance: inheritance,
      fracLabel: fracLabel,
      khatmaPlan: khatmaPlan,
      countText: countText,
      convertNumerals: convertNumerals,
      nisabCalc: nisabCalc
    }
  };
  root.NourLearn = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
