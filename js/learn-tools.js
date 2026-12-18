/* ============================================================================
   learn-tools.js — الشروح التعليمية والأدوات الجديدة
   منصة «اختبر معلوماتك — نور الإيمان والمعرفة»

   وحدة مستقلة بلا أي اعتماديات: لا تحتاج خادماً ولا مكتبات، وتعمل بمجرد
   تحميلها قبل js/app.js في index.html:
       <script src="js/learn-tools.js"></script>
       <script src="js/app.js"></script>

   الواجهة العامة على window.NourLearn:
     --- الشروح التعليمية ---
     NourLearn.articles                 مصفوفة المقالات الثمانية (بيانات)
     NourLearn.articlesHTML()           HTML قائمة الشروح مع بحث فوري وتصنيفات
     NourLearn.articleHTML(id)          HTML مقال واحد كاملاً (أو رسالة عدم وجود)
     NourLearn.wireArticles(root)       ربط أحداث البحث والفتح والعودة داخل root
     NourLearn.renderLearn(el)          اختصار: el.innerHTML = articlesHTML() ثم الربط
     NourLearn.searchArticles(query)    بحث مُطبَّع عربياً، يرجع المقالات مرتبة
     NourLearn.normalizeArabic(text)    تطبيع عربي للبحث (همزات/تشكيل/تاء مربوطة…)
     --- الأدوات ---
     NourLearn.toolsHTML()              HTML الأدوات الخمس داخل شبكة tool-card
     NourLearn.wireTools(root)          ربط أحداث كل الأدوات داخل root
     NourLearn.renderTools(el)          اختصار: إدراج + ربط
     NourLearn.adhkarHTML(period)       HTML بطاقة الأذكار وحدها ('morning'|'evening')
     --- دوال حساب نقية (قابلة للاختبار في Node أيضاً) ---
     NourLearn.calc.qiblaBearing(lat,lng)      درجة القبلة من الشمال (0–360) أو null
     NourLearn.calc.qiblaDistanceKm(lat,lng)   المسافة إلى الكعبة بالكيلومتر
     NourLearn.calc.compassName(deg)           اسم الاتجاه بالعربية (16 اتجاهاً)
     NourLearn.calc.ageBetween(birthISO, onISO) {years,months,days,totalDays,...}|null
     NourLearn.calc.convertUnit(cat,value,from,to)  تحويل طول/وزن/حرارة أو null
     NourLearn.calc.evaluateExpression(expr)   آلة حاسبة آمنة بلا eval: {ok,value|error}
     NourLearn.cities / NourLearn.adhkar / NourLearn.units   بيانات الأدوات

   مثال ربط مقترح في app.js (ينفذه الوكيل الرئيسي مركزياً):
     else if (parts[0] === 'learn') { app.innerHTML = NourLearn.articlesHTML();
                                      NourLearn.wireArticles(app); }
     وفي viewTools: إلحاق NourLearn.toolsHTML() داخل .tools-grid ثم
                    NourLearn.wireTools(app) بعد wireTools().

   ملاحظات:
   - كلاسات قائمة مستخدمة: panel, card, grid, btn(.primary/.small), badge,
     muted, toolbar, chips, chip(.active), field, row, center, empty, error, ok,
     tool-card, tools-grid, tool-wide, tool-out, tool-big, tool-inline,
     progress-bar, lesson-body, lesson-example.
   - كلاسات جديدة مسبوقة بـ lt- (تنسيقاتها عند الرئيسي، والبنية تعمل قبلها
     بفضل أنماط inline للعناصر الحرجة فقط): lt-wrap, lt-count, lt-card,
     lt-summary, lt-article, lt-article-body, lt-sources, lt-links,
     lt-field, lt-adhkar-item, lt-adhkar-text, lt-adhkar-src, lt-count-btn,
     lt-done, lt-dial, lt-dial-arrow, lt-dial-north, lt-calc-display,
     lt-calc-keys, lt-calc-key, lt-note.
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
  function num(n) { return Number(n).toLocaleString('ar-EG'); }
  function numDec(n, digits) {
    return Number(n).toLocaleString('ar-EG', {
      minimumFractionDigits: 0,
      maximumFractionDigits: digits == null ? 2 : digits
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
  /* السنة بلا فاصل آلاف أبداً: ٢٠٢٦ لا ٢٬٠٢٦ (أرقام عربية مشرقية كالمنصة) */
  function formatYear(y) {
    return String(Math.trunc(Number(y))).replace(/\d/g, function (d) {
      return '٠١٢٣٤٥٦٧٨٩'.charAt(Number(d));
    });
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
     أ) الشروح التعليمية — 8 مقالات أصلية موجزة بمصادرها
     ========================================================================== */
  var ARTICLES = [
    {
      id: 'quran-virtue',
      title: 'فضل القرآن الكريم وآداب تلاوته',
      category: 'قرآن كريم',
      minutes: 4,
      summary: 'مكانة القرآن في حياة المسلم، وآداب عملية تعين على تلاوة خاشعة نافعة.',
      sections: [
        { h: 'كتاب هداية ونور', p: [
          'القرآن الكريم كلام الله تعالى المنزَّل على نبيه محمد ﷺ، وهو أصل الدين ومصدر الهداية الأول. قال تعالى: ﴿إِنَّ هَٰذَا ٱلْقُرْءَانَ يَهْدِى لِلَّتِى هِىَ أَقْوَمُ﴾ [الإسراء: 9]. فمن أقبل عليه تلاوةً وتدبراً وعملاً وجد فيه نوراً لقلبه وطريقه.',
          'وجاء في فضل تعلّمه وتعليمه قول النبي ﷺ: «خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ» رواه البخاري. وجاء في فضل تلاوته: «اقْرَءُوا الْقُرْآنَ فَإِنَّهُ يَأْتِي يَوْمَ الْقِيَامَةِ شَفِيعًا لِأَصْحَابِهِ» رواه مسلم.'
        ]},
        { h: 'آداب تعين على الخشوع', list: [
          'استحضار النية: أن تقرأ طلباً لرضا الله وهدايته، لا لمجرد إنهاء عدد من الصفحات.',
          'الطهارة واستقبال القبلة إن تيسّر، والجلوس في مكان هادئ نظيف.',
          'الاستعاذة والبسملة في أول التلاوة، والترتيل وعدم العجلة؛ قال تعالى: ﴿وَرَتِّلِ ٱلْقُرْءَانَ تَرْتِيلًا﴾ [المزمل: 4].',
          'التدبر: الوقوف عند المعاني، وسؤال أهل العلم عمّا أشكل، وربط الآيات بحياتك اليومية.',
          'العمل بما تقرأ: فثمرة التلاوة أن يتغير السلوك، لا أن تكثر الصفحات وحدها.'
        ]},
        { h: 'ورد يومي ثابت', p: [
          'القليل الدائم خير من الكثير المنقطع؛ اجعل لك ورداً يومياً ولو صفحة واحدة بتدبر، وزده بالتدريج. ويمكنك الاستعانة بالمصحف المعلم في المنصة لسماع التلاوة وتكرار الآيات، وبإذاعة القرآن الكريم لصحبة صوتية مباركة في يومك.'
        ]}
      ],
      sources: ['القرآن الكريم: الإسراء 9، المزمل 4', 'صحيح البخاري، كتاب فضائل القرآن', 'صحيح مسلم، كتاب صلاة المسافرين وقصرها'],
      links: [
        { label: 'المصحف المعلم', href: '#/mushaf' },
        { label: 'إذاعة القرآن الكريم', href: '#/radio' },
        { label: 'مسابقة القرآن الكريم', href: '#/comp/quran' },
        { label: 'مسابقة أحكام التجويد', href: '#/comp/tajweed' }
      ]
    },
    {
      id: 'quran-memorize',
      title: 'طريقة عملية لحفظ القرآن الكريم',
      category: 'قرآن كريم',
      minutes: 5,
      summary: 'خطوات مجرّبة للحفظ المتقن: مقدار صغير، تكرار ذكي، مراجعة لا تنقطع، وتسميع على غيرك.',
      sections: [
        { h: 'قبل أن تبدأ', p: [
          'الحفظ مشروع عمر لا سباق سرعة؛ فابدأ بمقدار صغير تستطيع المداومة عليه، كمقدار خمس آيات يومياً، واختر مصحفاً واحداً تلتزم طبعته حتى تثبت صورة الصفحة في ذهنك، ووقتاً ثابتاً من اليوم يكون ذهنك فيه أصفى، كبعد الفجر.'
        ]},
        { h: 'خطوات الحفظ اليومي', list: [
          'استمع أولاً: اسمع الآيات من قارئ متقن مرات حتى يصح نطقك، ويمكنك ذلك من المصحف المعلم بالتكرار.',
          'افهم المعنى إجمالاً: قراءة تفسير مختصر للآيات تربطها ببعضها وتسهّل تذكرها.',
          'قسّم المقدار: احفظ آية آية، وكرر كل آية حتى تتقنها ثم صلها بما قبلها.',
          'اكتب من حفظك: كتابة الآيات بعد الحفظ تكشف مواضع الضعف وتثبّت الرسم.',
          'سمّع على غيرك: على معلم أو صديق أو أهل بيتك، فالتسميع على النفس وحدها يخفي الأخطاء.'
        ]},
        { h: 'المراجعة سرّ الإتقان', p: [
          'أكثر ما يضيع به المحفوظ ترك المراجعة. اجعل لك مراجعة يومية لما حفظته قريباً، ومراجعة أسبوعية لما سبق، ولا تنتقل إلى مقدار جديد حتى يثبت الذي قبله. ومن أخطاء الحفظ الشائعة الاستعجال في الكمّ، والاعتماد على النظر دون تسميع، وترك الحفظ عند أول فتور؛ وعلاج الفتور تقليل المقدار لا ترك المشروع.'
        ]}
      ],
      sources: ['القرآن الكريم: المزمل 4', 'صحيح البخاري، كتاب فضائل القرآن', 'تجربة عملية في تعليم الحفظ (خطوات تنظيمية لا أحكام شرعية)'],
      links: [
        { label: 'المصحف المعلم: تكرار وتسميع', href: '#/mushaf' },
        { label: 'مسابقة متشابهات القرآن', href: '#/comp/quran_mutashabihat' },
        { label: 'مسابقة فهم القرآن والتدبر', href: '#/comp/quran_understanding' }
      ]
    },
    {
      id: 'islam-pillars',
      title: 'أركان الإسلام شرحاً مبسطاً',
      category: 'عقيدة وعبادة',
      minutes: 5,
      summary: 'الشهادتان والصلاة والزكاة والصوم والحج: معنى كل ركن وحكمته باختصار موثّق.',
      sections: [
        { h: 'الأصل الجامع', p: [
          'قال النبي ﷺ: «بُنِيَ الْإِسْلَامُ عَلَى خَمْسٍ: شَهَادَةِ أَنْ لَا إِلَهَ إِلَّا اللهُ وَأَنَّ مُحَمَّدًا رَسُولُ اللهِ، وَإِقَامِ الصَّلَاةِ، وَإِيتَاءِ الزَّكَاةِ، وَالْحَجِّ، وَصَوْمِ رَمَضَانَ» متفق عليه. فهذه الخمسة أساس بناء الإسلام في حياة المسلم.'
        ]},
        { h: 'شرح الأركان الخمسة', list: [
          'الشهادتان: أن تعتقد وتقرّ أنه لا معبود بحق إلا الله، وأن محمداً ﷺ رسول الله يُطاع فيما أمر ويُصدَّق فيما أخبر.',
          'الصلاة: خمس صلوات في اليوم والليلة تصل العبد بربه وتذكّره به على مدار يومه؛ قال تعالى: ﴿إِنَّ ٱلصَّلَوٰةَ تَنْهَىٰ عَنِ ٱلْفَحْشَآءِ وَٱلْمُنكَرِ﴾ [العنكبوت: 45].',
          'الزكاة: حق معلوم في مال من بلغ النصاب وحال عليه الحول، يُعطى لمستحقيه؛ تطهّر المال وتسدّ حاجة المحتاج.',
          'صوم رمضان: الإمساك عن المفطرات من الفجر إلى المغرب في شهر رمضان، تربية على التقوى والصبر ومراقبة الله.',
          'الحج: قصد بيت الله الحرام في مكة لأداء مناسك معلومة في وقت معلوم، مرة في العمر لمن استطاع إليه سبيلاً.'
        ]},
        { h: 'تنبيه', p: [
          'هذا شرح تعريفي موجز، أما الأحكام التفصيلية لكل ركن — كشروطه وواجباته وما يبطله — فتُتعلم من كتب الفقه الموثوقة ومن أهل العلم، ولا يُفتى فيها من مقال مختصر.'
        ]}
      ],
      sources: ['صحيح البخاري وصحيح مسلم (متفق عليه)، كتاب الإيمان', 'القرآن الكريم: العنكبوت 45'],
      links: [
        { label: 'مسابقة الفقه الإسلامي', href: '#/comp/fiqh' },
        { label: 'مسابقة الحديث النبوي', href: '#/comp/hadith' },
        { label: 'أدوات مفيدة: مواقيت الصلاة والزكاة', href: '#/tools' }
      ]
    },
    {
      id: 'iman-pillars',
      title: 'أركان الإيمان الستة',
      category: 'عقيدة وعبادة',
      minutes: 5,
      summary: 'الإيمان بالله وملائكته وكتبه ورسله واليوم الآخر والقدر خيره وشره، كما جاء في حديث جبريل.',
      sections: [
        { h: 'من حديث جبريل عليه السلام', p: [
          'سأل جبريل عليه السلام النبيَّ ﷺ عن الإيمان فقال ﷺ: «أَنْ تُؤْمِنَ بِاللهِ وَمَلَائِكَتِهِ وَكُتُبِهِ وَرُسُلِهِ وَالْيَوْمِ الْآخِرِ، وَتُؤْمِنَ بِالْقَدَرِ خَيْرِهِ وَشَرِّهِ» رواه مسلم. وقال تعالى: ﴿كُلٌّ ءَامَنَ بِٱللَّهِ وَمَلَٰٓئِكَتِهِۦ وَكُتُبِهِۦ وَرُسُلِهِۦ﴾ [البقرة: 285].'
        ]},
        { h: 'معنى كل ركن', list: [
          'الإيمان بالله: الاعتقاد بوجوده وربوبيته، وأنه وحده المستحق للعبادة لا شريك له، وإثبات ما أثبته لنفسه في كتابه وسنة نبيه ﷺ من الأسماء والصفات من غير تشبيه ولا تعطيل.',
          'الإيمان بالملائكة: أنهم عباد مكرمون خلقهم الله من نور، لا يعصون الله ما أمرهم ويفعلون ما يؤمرون.',
          'الإيمان بالكتب: أن الله أنزل كتباً على رسله، منها التوراة والإنجيل والزبور، وخاتمها القرآن الكريم المحفوظ من التحريف.',
          'الإيمان بالرسل: أن الله أرسل رسلاً مبشرين ومنذرين، أولهم نوح عليه السلام وخاتمهم محمد ﷺ، نؤمن بهم جميعاً ولا نفرق بين أحد منهم.',
          'الإيمان باليوم الآخر: البعث بعد الموت والحساب والجزاء والجنة والنار، وهو باعث على الاستعداد والعمل.',
          'الإيمان بالقدر: أن الله علم كل شيء وكتبه وشاءه وخلقه، وأن العبد يعمل ويختار ويُحاسَب على عمله، فلا يحتج بالقدر على المعصية.'
        ]},
        { h: 'ثمرة الإيمان', p: [
          'الإيمان ليس معلومة تحفظ فقط، بل يقين يظهر أثره في العبادة والأخلاق والصبر على البلاء والرضا بالقضاء. وكلما ازداد العبد علماً بالله وكتابه ازداد إيمانه ثباتاً وطمأنينة.'
        ]}
      ],
      sources: ['صحيح مسلم، كتاب الإيمان (حديث جبريل)', 'القرآن الكريم: البقرة 285'],
      links: [
        { label: 'مسابقة الحديث النبوي', href: '#/comp/hadith' },
        { label: 'مسابقة قصص الأنبياء والمرسلين', href: '#/comp/prophets_stories' },
        { label: 'إذاعة القرآن الكريم', href: '#/radio' }
      ]
    },
    {
      id: 'platform-guide',
      title: 'كيف تستفيد من منصة نور الإيمان والمعرفة؟',
      category: 'دليل المنصة',
      minutes: 3,
      summary: 'جولة سريعة في أقسام المنصة: المسابقات والمستويات والشهادات والإذاعة والمصحف المعلم والأدوات.',
      sections: [
        { h: 'المسابقات والمستويات', p: [
          'في الصفحة الرئيسية تجد مسابقات المنصة مصنفة: قرآن وعلوم شرعية، سيرة وقصص، لغات، معرفة عامة، تاريخ وجغرافيا، علوم وحياة، ذكاء، وأطفال. ابحث بالاسم أو صفِّ بالتصنيف، ثم اختر مسابقة وابدأ من مستواها الأول؛ فالمستويات تُفتح تباعاً كلما اجتزت المستوى السابق بنسبة النجاح المطلوبة.'
        ]},
        { h: 'ملفك وشهاداتك', list: [
          'أنشئ ملفاً محلياً من «دخول / ملف جديد» ليُحفظ تقدمك ونتائجك وشهاداتك على جهازك.',
          'بعض المسابقات فيها شرح وتدريب: تقرأ دروس القاعدة وأمثلتها أولاً ثم تجيب، ويمكنك مراجعة الشرح أثناء الجولة دون أن تفقدها.',
          'عند إتمام مستوى بنجاح قد تحصل على شهادة تعليمية برقم تحقق، ويمكن التحقق منها من صفحة «التحقق من شهادة».'
        ]},
        { h: 'الإذاعة والمصحف والأدوات', p: [
          'استمع إلى إذاعة القرآن الكريم المصرية ببثها المباشر من داخل المنصة، وادرس مع المصحف المعلم باختيار السورة والآيات والقارئ مع التكرار والتسميع. وفي «أدوات مفيدة» تجد حاسبة نسبة النجاح ومؤقت مذاكرة وخطة مراجعة وحاسبة زكاة وتحويل تاريخ وعدّاد تسبيح ومواقيت صلاة حسابية، إضافة إلى الشروح التعليمية وأدوات جديدة كالأذكار واتجاه القبلة وحاسبة العمر ومحول الوحدات والآلة الحاسبة.'
        ]}
      ],
      sources: ['أقسام المنصة نفسها: المسابقات، إذاعة القرآن الكريم، المصحف المعلم، الأدوات المفيدة'],
      links: [
        { label: 'كل المسابقات', href: '#/' },
        { label: 'إذاعة القرآن الكريم', href: '#/radio' },
        { label: 'المصحف المعلم', href: '#/mushaf' },
        { label: 'أدوات مفيدة', href: '#/tools' }
      ]
    },
    {
      id: 'dhikr-virtue',
      title: 'فضل الذكر وأذكار اليوم والليلة',
      category: 'أذكار وعبادة',
      minutes: 4,
      summary: 'الذكر حياة القلوب، وأذكار الصباح والمساء حصن اليوم؛ ما ثبت منها وكيف تداوم عليها.',
      sections: [
        { h: 'طمأنينة القلوب', p: [
          'قال تعالى: ﴿ٱلَّذِينَ ءَامَنُوا۟ وَتَطْمَئِنُّ قُلُوبُهُم بِذِكْرِ ٱللَّهِ ۗ أَلَا بِذِكْرِ ٱللَّهِ تَطْمَئِنُّ ٱلْقُلُوبُ﴾ [الرعد: 28]. وقال: ﴿فَٱذْكُرُونِىٓ أَذْكُرْكُمْ وَٱشْكُرُوا۟ لِى وَلَا تَكْفُرُونِ﴾ [البقرة: 152]. والذكر يشمل التسبيح والتحميد والتهليل والاستغفار والدعاء وتلاوة القرآن.',
          'وقال النبي ﷺ: «كَلِمَتَانِ خَفِيفَتَانِ عَلَى اللِّسَانِ، ثَقِيلَتَانِ فِي الْمِيزَانِ، حَبِيبَتَانِ إِلَى الرَّحْمَنِ: سُبْحَانَ اللهِ وَبِحَمْدِهِ، سُبْحَانَ اللهِ الْعَظِيمِ» متفق عليه.'
        ]},
        { h: 'أذكار الصباح والمساء', p: [
          'ثبت عن النبي ﷺ أذكار يقولها المسلم في أول نهاره وآخره، منها آية الكرسي والمعوذات وسيد الاستغفار و«بسم الله الذي لا يضر مع اسمه شيء». وقد جمعنا في أدوات المنصة مختارات ثابتة منها بمصادرها وعدد مرات كل ذكر وعدّاد يساعدك على الإتمام، مع التنبيه أن العدّاد وسيلة تذكير وأن المقصود حضور القلب لا مجرد العدد.'
        ]},
        { h: 'كيف تداوم؟', list: [
          'اربط الأذكار بعادة ثابتة: بعد صلاة الفجر وبعد صلاة العصر أو المغرب.',
          'ابدأ بالقليل الثابت إن شقّ عليك الكل، ثم زد بالتدريج حتى تستوعبها.',
          'افهم معاني ما تقول؛ فالذكر بفهم أرسخ في القلب وأدوم أثراً.'
        ]}
      ],
      sources: ['القرآن الكريم: الرعد 28، البقرة 152', 'صحيح البخاري وصحيح مسلم (متفق عليه)، كتاب الدعوات', 'حصن المسلم للقحطاني (جمعٌ للأذكار الثابتة بمصادرها)'],
      links: [
        { label: 'أدوات مفيدة: أذكار الصباح والمساء', href: '#/tools' },
        { label: 'إذاعة القرآن الكريم', href: '#/radio' },
        { label: 'مسابقة الحديث النبوي', href: '#/comp/hadith' }
      ]
    },
    {
      id: 'seeking-knowledge',
      title: 'آداب طلب العلم',
      category: 'علم وتزكية',
      minutes: 4,
      summary: 'نية صالحة، وتدرج، واحترام للمعلم، وعمل بما تعلمت: مفاتيح الانتفاع بالعلم.',
      sections: [
        { h: 'فضل العلم وطريقه', p: [
          'قال تعالى مخاطباً نبيه ﷺ: ﴿وَقُل رَّبِّ زِدْنِى عِلْمًا﴾ [طه: 114]. وقال النبي ﷺ: «مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ» رواه مسلم. فطلب العلم عبادة عظيمة إذا صلحت النية وحسُن القصد.'
        ]},
        { h: 'آداب تعينك على الانتفاع', list: [
          'إخلاص النية: أن تتعلم لتعرف الحق وتعمل به وتعلّمه، لا للمباهاة والجدل.',
          'التدرج: ابدأ بالأصول والمختصرات قبل المطولات، ولا تشتت نفسك بكثرة المصادر في أول الطريق.',
          'احترام المعلم والتواضع للحق: اسمع جيداً، واسأل بأدب، واقبل التصحيح بصدر رحب.',
          'التدوين والمراجعة: اكتب الفوائد، وراجعها على فترات متباعدة حتى تثبت.',
          'العمل بالعلم: كل معلومة تتعلمها اسأل: كيف أطبقها اليوم؟ فالعلم بلا عمل حجة على صاحبه.',
          'اختيار الرفقة والمصادر الموثوقة، والحذر من أخذ الدين عمن لا يُعرف علمه وأمانته.'
        ]},
        { h: 'في منصتنا', p: [
          'صُممت مسابقات المنصة لتكون مراجعة ممتعة لما تعلمته وتثبيتاً له بالممارسة، لا بديلاً عن التعلم المنظم من الكتب والمعلمين. اجعلها محطة قياس ومراجعة في طريقك، وارجع دائماً إلى المصادر الأصلية فيما يهمك من أمور دينك.'
        ]}
      ],
      sources: ['القرآن الكريم: طه 114', 'صحيح مسلم، كتاب الذكر والدعاء والتوبة والاستغفار'],
      links: [
        { label: 'كل المسابقات', href: '#/' },
        { label: 'مسابقة روائع اللغة العربية', href: '#/comp/arabic_masterpieces' },
        { label: 'مسابقة قصص العلماء والمحدثين', href: '#/comp/scholars_stories' }
      ]
    },
    {
      id: 'seerah-brief',
      title: 'سيرة مختصرة للنبي محمد ﷺ',
      category: 'سيرة نبوية',
      minutes: 6,
      summary: 'محطات كبرى من حياة النبي ﷺ: النشأة والبعثة والهجرة وبناء الدولة والوفاة، من مصادر موثوقة.',
      sections: [
        { h: 'النشأة والبعثة', p: [
          'وُلد محمد بن عبد الله ﷺ بمكة في عام الفيل، ونشأ يتيماً فكفله جده عبد المطلب ثم عمه أبو طالب، وعُرف بين قومه بالصدق والأمانة حتى لُقّب بالأمين. تزوج السيدة خديجة رضي الله عنها، وكان يتعبد في غار حراء، فلما بلغ الأربعين نزل عليه الوحي بأول سورة العلق، فبدأت دعوته إلى توحيد الله وترك عبادة الأصنام، فآمن به قليلون وصبر معهم على أذى قريش سنين طويلة.'
        ]},
        { h: 'الهجرة وبناء المجتمع', p: [
          'بعد بيعة العقبة هاجر النبي ﷺ إلى المدينة المنورة، فبنى المسجد النبوي، وآخى بين المهاجرين والأنصار، وكتب وثيقة تنظم العلاقة بين أهل المدينة. ثم وقعت غزوات كبرى دافع فيها المسلمون عن مجتمعهم، منها بدر وأحد والخندق، ثم كان صلح الحديبية، وبعده فتح مكة في السنة الثامنة للهجرة فدخل الناس في دين الله أفواجاً.'
        ]},
        { h: 'الوفاة والإرث', p: [
          'حج النبي ﷺ حجة الوداع في السنة العاشرة للهجرة وخطب فيها خطبته الجامعة، ثم توفي ﷺ بالمدينة في السنة الحادية عشرة للهجرة، ودُفن في حجرة السيدة عائشة رضي الله عنها. قال تعالى: ﴿لَّقَدْ كَانَ لَكُمْ فِى رَسُولِ ٱللَّهِ أُسْوَةٌ حَسَنَةٌ لِّمَن كَانَ يَرْجُوا۟ ٱللَّهَ وَٱلْيَوْمَ ٱلْأَخِرَ وَذَكَرَ ٱللَّهَ كَثِيرًا﴾ [الأحزاب: 21]. ففي سيرته ﷺ قدوة في العبادة والأخلاق والصبر والرحمة وحسن المعاملة.'
        ]}
      ],
      sources: ['القرآن الكريم: الأحزاب 21', 'صحيح البخاري، كتاب بدء الوحي وكتاب المغازي', 'صحيح مسلم، كتاب الإيمان وكتاب الجهاد والسير', 'الرحيق المختوم لصفي الرحمن المباركفوري'],
      links: [
        { label: 'مسابقة السيرة النبوية', href: '#/comp/seerah' },
        { label: 'مسابقة قصص الصحابة والتابعين', href: '#/comp/companions_stories' },
        { label: 'مسابقة التاريخ والحضارة الإسلامية', href: '#/comp/islamic_history' }
      ]
    }
  ];

  function articleText(a) {
    var parts = [a.title, a.summary, a.category];
    a.sections.forEach(function (s) {
      parts.push(s.h);
      (s.p || []).forEach(function (x) { parts.push(x); });
      (s.list || []).forEach(function (x) { parts.push(x); });
    });
    return parts.join(' ');
  }

  /* بحث فوري: كل كلمات الاستعلام يجب أن توجد، والعنوان يقدَّم في الترتيب */
  function searchArticles(query) {
    var q = normalizeArabic(query);
    if (!q) return ARTICLES.slice();
    var words = q.split(' ');
    var scored = [];
    ARTICLES.forEach(function (a, i) {
      var title = normalizeArabic(a.title);
      var body = normalizeArabic(articleText(a));
      var ok = words.every(function (w) { return body.indexOf(w) !== -1; });
      if (!ok) return;
      var score = 0;
      words.forEach(function (w) { if (title.indexOf(w) !== -1) score += 3; });
      if (title.indexOf(q) !== -1) score += 5;
      scored.push({ a: a, score: score, i: i });
    });
    scored.sort(function (x, y) { return y.score - x.score || x.i - y.i; });
    return scored.map(function (s) { return s.a; });
  }
  function getArticle(id) {
    for (var i = 0; i < ARTICLES.length; i++) if (ARTICLES[i].id === id) return ARTICLES[i];
    return null;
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
     HTML الشروح التعليمية
     ========================================================================== */
  function articleCardHTML(a) {
    return '<article class="card lt-card" data-lt-card="' + esc(a.id) + '">' +
      '<div class="card-band" aria-hidden="true"></div>' +
      '<h3>' + esc(a.title) + '</h3>' +
      '<div class="meta"><span class="badge">' + esc(a.category) + '</span> ' +
      '<span class="badge">نحو ' + num(a.minutes) + ' دقائق</span></div>' +
      '<p class="lt-summary">' + esc(a.summary) + '</p>' +
      '<div class="grow"></div>' +
      '<button type="button" class="btn" data-lt-open="' + esc(a.id) +
      '" aria-expanded="false" style="min-height:48px">اقرأ الشرح ▼</button></article>';
  }

  function articlesHTML() {
    var cats = ['الكل'];
    ARTICLES.forEach(function (a) { if (cats.indexOf(a.category) === -1) cats.push(a.category); });
    return '<div class="lt-wrap" dir="rtl">' +
      '<h2>۞ شروح تعليمية</h2>' +
      '<p class="muted center">مقالات قصيرة موثقة بمصادرها في القرآن والسنة والعلم النافع، ' +
      'ابحث بالعنوان أو بكلمة من المحتوى، ثم تابع بمسابقات المنصة وإذاعتها ومصحفها المعلم.</p>' +
      '<div class="toolbar">' +
      '<input type="search" data-lt-search placeholder="ابحث في الشروح… مثال: حفظ القرآن" ' +
      'aria-label="بحث في الشروح التعليمية" style="min-height:48px">' +
      '<div class="chips" role="group" aria-label="تصنيفات الشروح">' +
      cats.map(function (c, i) {
        return '<button type="button" class="chip' + (i === 0 ? ' active' : '') +
          '" data-lt-cat="' + esc(c) + '" style="min-height:44px">' + esc(c) + '</button>';
      }).join('') + '</div></div>' +
      '<p class="muted lt-count" data-lt-count aria-live="polite"></p>' +
      '<div data-lt-list></div>' +
      '<div data-lt-article hidden></div>' +
      '</div>';
  }

  function articleHTML(id) {
    var a = getArticle(id);
    if (!a) return '<p class="empty">هذا الشرح غير موجود. عد إلى قائمة الشروح.</p>';
    var body = a.sections.map(function (s) {
      var html = '<h4>' + esc(s.h) + '</h4>';
      (s.p || []).forEach(function (p) { html += '<p>' + esc(p) + '</p>'; });
      if (s.list && s.list.length) {
        html += '<ul>' + s.list.map(function (li) {
          return '<li>' + esc(li) + '</li>';
        }).join('') + '</ul>';
      }
      return html;
    }).join('');
    var idx = ARTICLES.indexOf(a);
    var prev = ARTICLES[(idx - 1 + ARTICLES.length) % ARTICLES.length];
    var next = ARTICLES[(idx + 1) % ARTICLES.length];
    var navHTML =
      '<div class="lt-topic-nav">' +
      '<label class="lt-topic-label">انتقل إلى موضوع: ' +
      '<select class="lt-topic-select" data-lt-topic-select ' +
      'aria-label="اختر موضوع الشرح" style="min-height:48px">' +
      ARTICLES.map(function (x) {
        return '<option value="' + esc(x.id) + '"' +
          (x.id === a.id ? ' selected' : '') + '>' + esc(x.title) + '</option>';
      }).join('') + '</select></label>' +
      '<p class="row lt-topic-btns" style="justify-content:center">' +
      '<button type="button" class="btn" data-lt-open="' + esc(prev.id) +
      '" style="min-height:48px">الموضوع السابق: ' + esc(prev.title) + '</button>' +
      '<button type="button" class="btn" data-lt-open="' + esc(next.id) +
      '" style="min-height:48px">الموضوع التالي: ' + esc(next.title) + '</button>' +
      '<button type="button" class="btn" data-lt-back style="min-height:48px">' +
      'عودة إلى كل الشروح</button></p></div>';
    return '<article class="panel lt-article" dir="rtl" data-lt-current="' + esc(a.id) + '">' +
      navHTML +
      '<h2>' + esc(a.title) + '</h2>' +
      '<p class="center"><span class="badge">' + esc(a.category) + '</span> ' +
      '<span class="badge">نحو ' + num(a.minutes) + ' دقائق قراءة</span></p>' +
      '<p class="muted center lt-summary">' + esc(a.summary) + '</p>' +
      '<div class="lesson-body lt-article-body">' + body + '</div>' +
      '<h4>المصادر</h4><ul class="lt-sources">' +
      a.sources.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' +
      '<h4>تابع في المنصة</h4><p class="row lt-links" style="justify-content:center">' +
      a.links.map(function (l) {
        return '<a class="btn small" href="' + esc(l.href) +
          '" style="min-height:44px">' + esc(l.label) + '</a>';
      }).join('') + '</p>' +
      navHTML + '</article>';
  }

  function wireArticles(rootEl) {
    if (!rootEl || !rootEl.querySelector) return;
    /* ربط مفوّض واحد على الجذر: يبقى عاملاً بعد كل إعادة رسم للقائمة أو المقال،
       ويعمل أيضاً عند فتح رابط مقال مباشر #/learn/<id> حيث لا توجد قائمة. */
    var alreadyWired = rootEl.getAttribute && rootEl.getAttribute('data-lt-wired');
    if (rootEl.setAttribute) rootEl.setAttribute('data-lt-wired', '1');
    if (rootEl.setAttribute) rootEl.setAttribute('data-lt-active-cat', 'الكل');

    function els() {
      return {
        search: rootEl.querySelector('[data-lt-search]'),
        list: rootEl.querySelector('[data-lt-list]'),
        count: rootEl.querySelector('[data-lt-count]'),
        holder: rootEl.querySelector('[data-lt-article]')
      };
    }
    function setHash(h) {
      try {
        if (root.history && root.history.replaceState) {
          root.history.replaceState(null, '', h);
        }
      } catch (e) { /* الرابط المباشر تحسين لا شرط لعمل التنقل */ }
    }
    function scrollToEl(el) {
      if (!el) return;
      try {
        var y = el.getBoundingClientRect().top +
          (root.pageYOffset || root.scrollY || 0) - 90;
        root.scrollTo(0, Math.max(0, y));
      } catch (e) {
        if (el.scrollIntoView) el.scrollIntoView({ block: 'start' });
      }
    }
    function renderList() {
      var e = els();
      if (!e.list) return;
      var q = e.search ? e.search.value : '';
      var items = searchArticles(q).filter(function (a) {
        var ac = rootEl.getAttribute('data-lt-active-cat') || 'الكل';
        return ac === 'الكل' || a.category === ac;
      });
      if (e.count) {
        e.count.textContent = items.length
          ? 'عدد الشروح المعروضة: ' + num(items.length) + ' من ' + num(ARTICLES.length)
          : '';
      }
      e.list.innerHTML = items.length
        ? '<div class="grid">' + items.map(articleCardHTML).join('') + '</div>'
        : '<p class="empty">لا توجد شروح مطابقة لبحثك. جرّب كلمة أخرى أو اختر «الكل».</p>';
    }
    function closeArticle() {
      var e = els();
      if (!e.list) { /* مقال مستقل برابط مباشر: العودة عبر المسار */
        if (root.location) root.location.hash = '#/learn';
        return;
      }
      if (e.holder) { e.holder.hidden = true; e.holder.innerHTML = ''; }
      e.list.hidden = false;
      if (e.count) e.count.hidden = false;
      setHash('#/learn');
      renderList();
      scrollToEl(e.list);
    }
    function openArticle(id) {
      var e = els();
      if (!getArticle(id)) return;
      if (!e.holder) {
        /* مقال مستقل: استبدل محتوى الجذر بالمقال الجديد مباشرة */
        rootEl.innerHTML = articleHTML(id);
        setHash('#/learn/' + id);
        scrollToEl(rootEl);
        return;
      }
      e.holder.innerHTML = articleHTML(id);
      e.holder.hidden = false;
      if (e.list) e.list.hidden = true;
      if (e.count) e.count.hidden = true;
      setHash('#/learn/' + id);
      scrollToEl(e.holder);
    }

    if (!alreadyWired) rootEl.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;
      var open = t.closest('[data-lt-open]');
      if (open && rootEl.contains(open)) {
        ev.preventDefault();
        /* حالة نشطة على الزر المضغوط وحده: يقفل أي شرح مفتوح ويفتح هذا */
        Array.prototype.forEach.call(rootEl.querySelectorAll('[data-lt-open]'), function (b) {
          var on = b === open;
          b.classList.toggle('active', on);
          b.setAttribute('aria-expanded', on ? 'true' : 'false');
        });
        openArticle(open.getAttribute('data-lt-open'));
        return;
      }
      var back = t.closest('[data-lt-back]');
      if (back && rootEl.contains(back)) {
        ev.preventDefault();
        closeArticle();
        return;
      }
      var chip = t.closest('[data-lt-cat]');
      if (chip && rootEl.contains(chip)) {
        ev.preventDefault();
        rootEl.setAttribute('data-lt-active-cat', chip.getAttribute('data-lt-cat'));
        Array.prototype.forEach.call(rootEl.querySelectorAll('[data-lt-cat]'), function (c) {
          c.classList.toggle('active', c === chip);
        });
        /* إن كان مقال مفتوحاً أغلقه أولاً حتى يظهر أثر التصنيف فوراً */
        var e = els();
        if (e.holder && !e.holder.hidden) {
          e.holder.hidden = true; e.holder.innerHTML = '';
          if (e.list) e.list.hidden = false;
          if (e.count) e.count.hidden = false;
          setHash('#/learn');
        }
        renderList();
      }
    });
    if (!alreadyWired) rootEl.addEventListener('change', function (ev) {
      var t = ev.target;
      if (t && t.getAttribute && t.getAttribute('data-lt-topic-select') !== null &&
          rootEl.contains(t)) {
        openArticle(t.value);
      }
    });
    if (!alreadyWired) rootEl.addEventListener('input', function (ev) {
      var t = ev.target;
      if (t && t.getAttribute && t.getAttribute('data-lt-search') !== null &&
          rootEl.contains(t)) {
        var e = els();
        if (e.holder && !e.holder.hidden) {
          e.holder.hidden = true; e.holder.innerHTML = '';
          if (e.list) e.list.hidden = false;
          if (e.count) e.count.hidden = false;
          setHash('#/learn');
        }
        renderList();
      }
    });
    renderList();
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
      '<p class="muted">مختارات ثابتة من أذكار الصباح والمساء بمصادرها، بعدّاد لكل ذكر ' +
      'يُحفظ تقدمه على جهازك ويُصفَّر مع يوم جديد. العدّاد وسيلة تذكير ومساعدة على ' +
      'الإتمام، والمقصود حضور القلب وفهم المعنى.</p>' +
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
      '<p class="muted">حساب تقريبي لاتجاه الكعبة المشرفة من مدينتك أو من إحداثيات ' +
      'تدخلها بنفسك، بلا بوصلة جهاز وبلا خدمة خارجية. الدرجة مقاسة من الشمال ' +
      'الحقيقي باتجاه عقارب الساعة، فراجع مسجد منطقتك للاعتماد النهائي.</p>' +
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
      '<h3>۞ حاسبة العمر الدقيقة</h3>' +
      '<p class="muted">احسب العمر بالسنوات والشهور والأيام حتى اليوم أو حتى تاريخ ' +
      'تحدده، مع مجموع الأيام والأيام المتبقية على ذكرى الميلاد التالية.</p>' +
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
      '<p class="muted">حوّل بين وحدات الطول والوزن والحرارة فوراً أثناء الكتابة.</p>' +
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
      '<h3>۞ آلة حاسبة علمية مبسطة</h3>' +
      '<p class="muted">عمليات أساسية وجذر وأس ونسبة مئوية وأقواس، ويمكنك الكتابة ' +
      'مباشرة في خانة العملية. الدوال المثلثية بالدرجات: sin و cos و tan، ' +
      'ويدعم log و ln و abs والثابتين π و e.</p>' +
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

  /* أقسام الأدوات القابلة للطي: الدراسة أولاً لمن يبدأ مسابقة، ثم العبادات،
     ثم الحساب والتحويل. مدخلا المصحف والإذاعة يبقيان قبلها كما هما في app.js.
     بطاقات app.js (نجاح/مؤقت/خطة/زكاة/تسبيح/مواقيت/تاريخ) تُنقل إلى أقسامها
     عند الربط في wireTools دون تعديل ملفها. */
  var TOOL_GROUPS = [
    { id: 'study', title: 'الدراسة',
      desc: 'ابدأ من هنا إن كنت داخلاً مسابقة: نسبة النجاح ومؤقّت المذاكرة وخطة المراجعة.' },
    { id: 'worship', title: 'العبادات',
      desc: 'الأذكار واتجاه القبلة والزكاة والتسبيح ومواقيت الصلاة، بحدود استخدام بعد كل أداة.' },
    { id: 'calc', title: 'الحساب والتحويل',
      desc: 'حاسبة العمر ومحوّل الوحدات والآلة الحاسبة وتحويل التاريخ الهجري والميلادي.' }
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
    var studyInner =
      '<section class="tool-card"><h3>۞ ابدأ مسابقة</h3>' +
      '<p class="muted">اختر مسابقة من الصفحة الرئيسية وابدأ من مستواها الأول، ' +
      'ثم عد إلى أدوات الدراسة هنا لحساب نسبتك وتنظيم مذاكرتك ومراجعتك.</p>' +
      '<a class="btn primary" href="#/">كل المسابقات</a>' +
      limitsHTML('مدخل للمسابقات فقط؛ تقدمك ونتائجك تُحفظ بحسب ملفك على جهازك، ' +
        'وأدوات الدراسة بالأسفل مساعدة تنظيمية لا تغني عن المذاكرة نفسها.') +
      '</section>';
    return '<div class="lt-wrap" dir="rtl" style="grid-column:1/-1">' +
      toolSectionHTML(TOOL_GROUPS[0], studyInner, true) +
      toolSectionHTML(TOOL_GROUPS[1], adhkarHTML(period) + qiblaHTML(), false) +
      toolSectionHTML(TOOL_GROUPS[2], ageHTML(todayISO) + unitsHTML() + calcHTML(), false) +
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
      limits: 'حساب تقريبي للاسترشاد على افتراض بلوغ النصاب وحولان الحول وسعر الذهب ' +
        'المدخل، وليس فتوى؛ راجع أهل العلم في الديون والأموال المختلطة والحالات الخاصة.' },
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
                   units: wireUnits, calc: wireCalc };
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
    articles: ARTICLES,
    adhkar: ADHKAR,
    cities: CITIES,
    units: UNITS,
    normalizeArabic: normalizeArabic,
    searchArticles: searchArticles,
    getArticle: getArticle,
    articlesHTML: articlesHTML,
    articleHTML: articleHTML,
    wireArticles: wireArticles,
    adhkarHTML: adhkarHTML,
    toolsHTML: toolsHTML,
    wireTools: wireTools,
    renderLearn: function (el) {
      if (!el) return;
      el.innerHTML = articlesHTML();
      wireArticles(el);
    },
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
      timesLabel: timesLabel
    }
  };
  root.NourLearn = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
