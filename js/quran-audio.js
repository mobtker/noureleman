/* quran-audio.js — إذاعة القرآن الكريم المصرية والمصحف المعلم
   نُقل المنطق والروابط من منصة «منهجية التفوق» كما هي بعد التحقق منها
   بطلبات حقيقية، وكُيّف الشكل لهوية منصة المسابقات (زمردي وذهبي). */
(function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function num(n) { return Number(n).toLocaleString('ar-EG'); }
  function $(id) { return document.getElementById(id); }

  /* ---------- روابط البث (كما في منهجية التفوق + بديل منصتي قفادة ومدينة نصر) ---------- */
  var RADIO_SOURCES = [
    'https://stream.radiojar.com/8s5u5tpdtwzuv',
    'https://radio.xecod.com/station/quran-cairo'
  ];

  /* ---------- القراء: 27 قارئاً في 30 تلاوة مرتلة ومجودة (كما في المصدر) ---------- */
  var RECITERS = [
    ['عبد الباسط عبد الصمد — مرتل', 'Abdul_Basit_Murattal_192kbps'],
    ['عبد الباسط عبد الصمد — مجود', 'Abdul_Basit_Mujawwad_128kbps'],
    ['محمود خليل الحصري — مرتل', 'Husary_128kbps'],
    ['محمود خليل الحصري — مجود', 'Husary_Mujawwad_64kbps'],
    ['محمد صديق المنشاوي — مرتل', 'Minshawy_Murattal_128kbps'],
    ['محمد صديق المنشاوي — مجود', 'Minshawy_Mujawwad_192kbps'],
    ['مشاري راشد العفاسي', 'Alafasy_128kbps'],
    ['محمد أيوب', 'Muhammad_Ayyoub_128kbps'],
    ['محمد جبريل', 'Muhammad_Jibreel_128kbps'],
    ['سعود الشريم', 'Saood_ash-Shuraym_128kbps'],
    ['عبد الرحمن السديس', 'Abdurrahmaan_As-Sudais_192kbps'],
    ['عبد الله بصفر', 'Abdullah_Basfar_192kbps'],
    ['أبو بكر الشاطري', 'Abu_Bakr_Ash-Shaatree_128kbps'],
    ['أحمد بن علي العجمي', 'Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net'],
    ['هاني الرفاعي', 'Hani_Rifai_192kbps'],
    ['علي الحذيفي', 'Hudhaify_128kbps'],
    ['إبراهيم الأخضر', 'Ibrahim_Akhdar_32kbps'],
    ['ماهر المعيقلي', 'Maher_AlMuaiqly_64kbps'],
    ['أيمن سويد', 'Ayman_Sowaid_64kbps'],
    ['شهريار برهيزكار', 'Parhizgar_48kbps'],
    ['فارس عباد', 'Fares_Abbad_64kbps'],
    ['ناصر القطامي', 'Nasser_Alqatami_128kbps'],
    ['ياسر الدوسري', 'Yasser_Ad-Dussary_128kbps'],
    ['مصطفى إسماعيل', 'Mustafa_Ismail_48kbps'],
    ['صلاح البدير', 'Salah_Al_Budair_128kbps'],
    ['عبد الله المطرود', 'Abdullah_Matroud_128kbps'],
    ['محمود علي البنا', 'Mahmoud_Ali_Al_Banna_32kbps'],
    ['أحمد نعينع', 'Ahmed_Neana_128kbps'],
    ['أكرم العلاقمي', 'Akram_AlAlaqimy_128kbps'],
    ['سهل ياسين', 'Sahl_Yassin_128kbps']
  ];
  /* مصدر الصوت البديل لكل آية من Islamic Network CDN (كما في المصدر):
     التلاوات غير المدرجة يُشغَّل بديلها بصوت مشاري راشد العفاسي عند فشل الأول فقط. */
  var EDITIONS = {
    'Abdul_Basit_Murattal_192kbps': '64/ar.abdulbasitmurattal',
    'Husary_128kbps': '64/ar.husary',
    'Husary_Mujawwad_64kbps': '64/ar.husarymujawwad',
    'Minshawy_Murattal_128kbps': '128/ar.minshawi',
    'Minshawy_Mujawwad_192kbps': '64/ar.minshawimujawwad',
    'Alafasy_128kbps': '128/ar.alafasy',
    'Muhammad_Ayyoub_128kbps': '128/ar.muhammadayyoub',
    'Muhammad_Jibreel_128kbps': '128/ar.muhammadjibreel',
    'Saood_ash-Shuraym_128kbps': '64/ar.saoodshuraym',
    'Abdurrahmaan_As-Sudais_192kbps': '64/ar.abdurrahmaansudais',
    'Abdullah_Basfar_192kbps': '64/ar.abdullahbasfar',
    'Abu_Bakr_Ash-Shaatree_128kbps': '64/ar.shaatree',
    'Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net': '64/ar.ahmedajamy',
    'Hani_Rifai_192kbps': '64/ar.hanirifai',
    'Hudhaify_128kbps': '64/ar.hudhaify',
    'Ibrahim_Akhdar_32kbps': '32/ar.ibrahimakhbar',
    'Maher_AlMuaiqly_64kbps': '64/ar.mahermuaiqly',
    'Ayman_Sowaid_64kbps': '64/ar.aymanswoaid',
    'Parhizgar_48kbps': '48/ar.parhizgar'
  };

  /* السور الـ114 وآيات الفاتحة والإخلاص والفلق والناس المدمجة (كما في المصدر) */
  var SURAHS=[[1, "ٱلْفَاتِحَةِ", 7], [2, "البَقَرَةِ", 286], [3, "آلِ عِمۡرَانَ", 200], [4, "النِّسَاءِ", 176], [5, "المَائـِدَةِ", 120], [6, "الأَنۡعَامِ", 165], [7, "الأَعۡرَافِ", 206], [8, "الأَنفَالِ", 75], [9, "التَّوۡبَةِ", 129], [10, "يُونُسَ", 109], [11, "هُودٍ", 123], [12, "يُوسُفَ", 111], [13, "الرَّعۡدِ", 43], [14, "إِبۡرَاهِيمَ", 52], [15, "الحِجۡرِ", 99], [16, "النَّحۡلِ", 128], [17, "الإِسۡرَاءِ", 111], [18, "الكَهۡفِ", 110], [19, "مَرۡيَمَ", 98], [20, "طه", 135], [21, "الأَنبِيَاءِ", 112], [22, "الحَجِّ", 78], [23, "المُؤۡمِنُونَ", 118], [24, "النُّورِ", 64], [25, "الفُرۡقَانِ", 77], [26, "الشُّعَرَاءِ", 227], [27, "النَّمۡلِ", 93], [28, "القَصَصِ", 88], [29, "العَنكَبُوتِ", 69], [30, "الرُّومِ", 60], [31, "لُقۡمَانَ", 34], [32, "السَّجۡدَةِ", 30], [33, "الأَحۡزَابِ", 73], [34, "سَبَإٍ", 54], [35, "فَاطِرٍ", 45], [36, "يسٓ", 83], [37, "الصَّافَّاتِ", 182], [38, "صٓ", 88], [39, "الزُّمَرِ", 75], [40, "غَافِرٍ", 85], [41, "فُصِّلَتۡ", 54], [42, "الشُّورَىٰ", 53], [43, "الزُّخۡرُفِ", 89], [44, "الدُّخَانِ", 59], [45, "الجَاثِيَةِ", 37], [46, "الأَحۡقَافِ", 35], [47, "مُحَمَّدٍ", 38], [48, "الفَتۡحِ", 29], [49, "الحُجُرَاتِ", 18], [50, "قٓ", 45], [51, "الذَّارِيَاتِ", 60], [52, "الطُّورِ", 49], [53, "النَّجۡمِ", 62], [54, "القَمَرِ", 55], [55, "الرَّحۡمَٰن", 78], [56, "الوَاقِعَةِ", 96], [57, "الحَدِيدِ", 29], [58, "المُجَادلَةِ", 22], [59, "الحَشۡرِ", 24], [60, "المُمۡتَحنَةِ", 13], [61, "الصَّفِّ", 14], [62, "الجُمُعَةِ", 11], [63, "المُنَافِقُونَ", 11], [64, "التَّغَابُنِ", 18], [65, "الطَّلَاقِ", 12], [66, "التَّحۡرِيمِ", 12], [67, "المُلۡكِ", 30], [68, "القَلَمِ", 52], [69, "الحَاقَّةِ", 52], [70, "المَعَارِجِ", 44], [71, "نُوحٍ", 28], [72, "الجِنِّ", 28], [73, "المُزَّمِّلِ", 20], [74, "المُدَّثِّرِ", 56], [75, "القِيَامَةِ", 40], [76, "الإِنسَانِ", 31], [77, "المُرۡسَلَاتِ", 50], [78, "النَّبَإِ", 40], [79, "النَّازِعَاتِ", 46], [80, "عَبَسَ", 42], [81, "التَّكۡوِيرِ", 29], [82, "الانفِطَارِ", 19], [83, "المُطَفِّفِينَ", 36], [84, "الانشِقَاقِ", 25], [85, "البُرُوجِ", 22], [86, "الطَّارِقِ", 17], [87, "الأَعۡلَىٰ", 19], [88, "الغَاشِيَةِ", 26], [89, "الفَجۡرِ", 30], [90, "البَلَدِ", 20], [91, "الشَّمۡسِ", 15], [92, "اللَّيۡلِ", 21], [93, "الضُّحَىٰ", 11], [94, "الشَّرۡحِ", 8], [95, "التِّينِ", 8], [96, "العَلَقِ", 19], [97, "القَدۡرِ", 5], [98, "البَيِّنَةِ", 8], [99, "الزَّلۡزَلَةِ", 8], [100, "العَادِيَاتِ", 11], [101, "القَارِعَةِ", 11], [102, "التَّكَاثُرِ", 8], [103, "العَصۡرِ", 3], [104, "الهُمَزَةِ", 9], [105, "الفِيلِ", 5], [106, "قُرَيۡشٍ", 4], [107, "المَاعُونِ", 7], [108, "الكَوۡثَرِ", 3], [109, "الكَافِرُونَ", 6], [110, "النَّصۡرِ", 3], [111, "المَسَدِ", 5], [112, "الإِخۡلَاصِ", 4], [113, "الفَلَقِ", 5], [114, "النَّاسِ", 6]];
  var EMBEDDED={"1": {"name": "سُورَةُ ٱلْفَاتِحَةِ", "ayahs": [{"n": 1, "g": 1, "t": "﻿بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ", "f": "سورة الفاتحة سميت هذه السورة بالفاتحة؛ لأنه يفتتح بها القرآن العظيم، وتسمى المثاني؛ لأنها تقرأ في كل ركعة، ولها أسماء أخر. أبتدئ قراءة القرآن باسم الله مستعينا به، (اللهِ) علم على الرب -تبارك وتعالى- المعبود بحق دون سواه، وهو أخص أسماء الله تعالى، ولا يسمى به غيره سبحانه. (الرَّحْمَنِ) ذي الرحمة العامة الذي وسعت رحمته جميع الخلق، (الرَّحِيمِ) بالمؤمنين، وهما اسمان من أسمائه تعالى، يتضمنان إثبات صفة الرحمة لله تعالى كما يليق بجلاله."}, {"n": 2, "g": 2, "t": "ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ", "f": "(الحَمْدُ للهِ رَبِّ العَالَمِينَ) الثناء على الله بصفاته التي كلُّها أوصاف كمال، وبنعمه الظاهرة والباطنة، الدينية والدنيوية، وفي ضمنه أَمْرٌ لعباده أن يحمدوه، فهو المستحق له وحده، وهو سبحانه المنشئ للخلق، القائم بأمورهم، المربي لجميع خلقه بنعمه، ولأوليائه بالإيمان والعمل الصالح."}, {"n": 3, "g": 3, "t": "ٱلرَّحْمَٰنِ ٱلرَّحِيمِ", "f": "(الرَّحْمَنِ) الذي وسعت رحمته جميع الخلق، (الرَّحِيمِ)، بالمؤمنين، وهما اسمان من أسماء الله تعالى."}, {"n": 4, "g": 4, "t": "مَٰلِكِ يَوْمِ ٱلدِّينِ", "f": "وهو سبحانه وحده مالك يوم القيامة، وهو يوم الجزاء على الأعمال. وفي قراءة المسلم لهذه الآية في كل ركعة من صلواته تذكير له باليوم الآخر، وحثٌّ له على الاستعداد بالعمل الصالح، والكف عن المعاصي والسيئات."}, {"n": 5, "g": 5, "t": "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ", "f": "إنا نخصك وحدك بالعبادة، ونستعين بك وحدك في جميع أمورنا، فالأمر كله بيدك، لا يملك منه أحد مثقال ذرة. وفي هذه الآية دليل على أن العبد لا يجوز له أن يصرف شيئًا من أنواع العبادة كالدعاء والاستغاثة والذبح والطواف إلا لله وحده، وفيها شفاء القلوب من داء التعلق بغير الله، ومن أمراض الرياء والعجب، والكبرياء."}, {"n": 6, "g": 6, "t": "ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ", "f": "دُلَّنا، وأرشدنا، ووفقنا إلى الطريق المستقيم، وثبتنا عليه حتى نلقاك، وهو الإسلام، الذي هو الطريق الواضح الموصل إلى رضوان الله وإلى جنته، الذي دلّ عليه خاتم رسله وأنبيائه محمد صلى الله عليه وسلم، فلا سبيل إلى سعادة العبد إلا بالاستقامة عليه."}, {"n": 7, "g": 7, "t": "صِرَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ وَلَا ٱلضَّآلِّينَ", "f": "طريق الذين أنعمت عليهم من النبيين والصدِّيقين والشهداء والصالحين، فهم أهل الهداية والاستقامة، ولا تجعلنا ممن سلك طريق المغضوب عليهم، الذين عرفوا الحق ولم يعملوا به، وهم اليهود، ومن كان على شاكلتهم، والضالين، وهم الذين لم يهتدوا، فضلوا الطريق، وهم النصارى، ومن اتبع سنتهم. وفي هذا الدعاء شفاء لقلب المسلم من مرض الجحود والجهل والضلال، ودلالة على أن أعظم نعمة على الإطلاق هي نعمة الإسلام، فمن كان أعرف للحق وأتبع له، كان أولى بالصراط المستقيم، ولا ريب أن أصحاب رسول الله صلى الله عليه وسلم هم أولى الناس بذلك بعد الأنبياء عليهم السلام، فدلت الآية على فضلهم، وعظيم منزلتهم، رضي الله عنهم. ويستحب للقارئ أن يقول في الصلاة بعد قراءة الفاتحة: (آمين)، ومعناها: اللهم استجب، وليست آية من سورة الفاتحة باتفاق العلماء؛ ولهذا أجمعوا على عدم كتابتها في المصاحف."}]}, "112": {"name": "سُورَةُ الإِخۡلَاصِ", "ayahs": [{"n": 1, "g": 6222, "t": "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ قُلْ هُوَ ٱللَّهُ أَحَدٌ", "f": "قل -أيها الرسول-: هو الله المتفرد بالألوهية والربوبية والأسماء والصفات، لا يشاركه أحد فيها."}, {"n": 2, "g": 6223, "t": "ٱللَّهُ ٱلصَّمَدُ", "f": "الله وحده المقصود في قضاء الحوائج والرغائب."}, {"n": 3, "g": 6224, "t": "لَمْ يَلِدْ وَلَمْ يُولَدْ", "f": "ليس له ولد ولا والد ولا صاحبة."}, {"n": 4, "g": 6225, "t": "وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌۢ", "f": "ولم يكن له مماثلا ولا مشابهًا أحد من خلقه، لا في أسمائه ولا في صفاته، ولا في أفعاله، تبارك وتعالى وتقدَّس."}]}, "113": {"name": "سُورَةُ الفَلَقِ", "ayahs": [{"n": 1, "g": 6226, "t": "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ قُلْ أَعُوذُ بِرَبِّ ٱلْفَلَقِ", "f": "قل -أيها الرسول-: أعوذ وأعتصم برب الفلق، وهو الصبح."}, {"n": 2, "g": 6227, "t": "مِن شَرِّ مَا خَلَقَ", "f": "من شر جميع المخلوقات وأذاها."}, {"n": 3, "g": 6228, "t": "وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ", "f": "ومن شر ليل شديد الظلمة إذا دخل وتغلغل، وما فيه من الشرور والمؤذيات."}, {"n": 4, "g": 6229, "t": "وَمِن شَرِّ ٱلنَّفَّٰثَٰتِ فِى ٱلْعُقَدِ", "f": "ومن شر الساحرات اللاتي ينفخن فيما يعقدن من عُقَد بقصد السحر."}, {"n": 5, "g": 6230, "t": "وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ", "f": "ومن شر حاسد مبغض للناس إذا حسدهم على ما وهبهم الله من نعم، وأراد زوالها عنهم، وإيقاع الأذى بهم."}]}, "114": {"name": "سُورَةُ النَّاسِ", "ayahs": [{"n": 1, "g": 6231, "t": "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ", "f": "قل -أيها الرسول-: أعوذ وأعتصم برب الناس، القادر وحده على ردِّ شر الوسواس."}, {"n": 2, "g": 6232, "t": "مَلِكِ ٱلنَّاسِ", "f": "ملك الناس المتصرف في كل شؤونهم، الغنيِّ عنهم."}, {"n": 3, "g": 6233, "t": "إِلَٰهِ ٱلنَّاسِ", "f": "إله الناس الذي لا معبود بحق سواه."}, {"n": 4, "g": 6234, "t": "مِن شَرِّ ٱلْوَسْوَاسِ ٱلْخَنَّاسِ", "f": "من أذى الشيطان الذي يوسوس عند الغفلة، ويختفي عند ذكر الله."}, {"n": 5, "g": 6235, "t": "ٱلَّذِى يُوَسْوِسُ فِى صُدُورِ ٱلنَّاسِ", "f": "الذي يبثُّ الشر والشكوك في صدور الناس."}, {"n": 6, "g": 6236, "t": "مِنَ ٱلْجِنَّةِ وَٱلنَّاسِ", "f": "من شياطين الجن والإنس."}]}};

  /* ---------- التحكم في مستوى الصوت (منطق المصدر: رفع/خفض/شريط/كتم/نسبة محفوظة) ---------- */
  function volumeBoxHTML(audioId, label) {
    return '<div class="vol-box" data-vol-for="' + audioId + '" aria-label="التحكم في مستوى صوت ' + label + '">' +
      '<span class="vol-label">مستوى الصوت:</span>' +
      '<button type="button" data-vol-down aria-label="خفض صوت ' + label + '">− خفض</button>' +
      '<input type="range" data-vol-range min="0" max="100" step="5" value="100" aria-label="شريط مستوى صوت ' + label + '">' +
      '<button type="button" data-vol-up aria-label="رفع صوت ' + label + '">+ رفع</button>' +
      '<span class="vol-pct" data-vol-pct>١٠٠٪</span>' +
      '<button type="button" class="vol-mute" data-vol-mute aria-pressed="false" aria-label="كتم صوت ' + label + ' أو إلغاء الكتم">كتم الصوت</button>' +
      '<p class="vol-note">يُحفظ مستوى الصوت على جهازك. إن لم تسمع شيئاً: ارفع مستوى الصوت هنا، وتأكد أن هاتفك ليس في وضع الصامت وأن صوت الجهاز نفسه مرتفع.</p></div>';
  }
  function wireVolume(box) {
    var audio = $(box.getAttribute('data-vol-for'));
    if (!audio) return;
    var range = box.querySelector('[data-vol-range]'), pct = box.querySelector('[data-vol-pct]'),
      muteBtn = box.querySelector('[data-vol-mute]'), key = 'nurquiz-vol-' + audio.id;
    var level = 1, muted = false;
    try {
      var saved = JSON.parse(localStorage.getItem(key) || 'null');
      if (saved && typeof saved.v === 'number') { level = Math.min(1, Math.max(0, saved.v)); muted = !!saved.m; }
    } catch (e) { /* ignore */ }
    function render() {
      audio.volume = level; audio.muted = muted;
      range.value = Math.round(level * 100);
      pct.textContent = (muted ? 'مكتوم · ' : '') + num(Math.round(level * 100)) + '٪';
      muteBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');
      muteBtn.textContent = muted ? 'إلغاء الكتم' : 'كتم الصوت';
    }
    function save() { try { localStorage.setItem(key, JSON.stringify({ v: level, m: muted })); } catch (e) { /* ignore */ } }
    function setLevel(v) { level = Math.min(1, Math.max(0, v)); if (level > 0) muted = false; render(); save(); }
    box.querySelector('[data-vol-up]').onclick = function () { setLevel(level + 0.1); };
    box.querySelector('[data-vol-down]').onclick = function () { setLevel(level - 0.1); };
    range.addEventListener('input', function () { setLevel(parseInt(range.value, 10) / 100); });
    muteBtn.onclick = function () { muted = !muted; render(); save(); };
    audio.addEventListener('volumechange', function () {
      if (Math.abs(audio.volume - level) > 0.001 || audio.muted !== muted) {
        level = audio.volume; muted = audio.muted; render(); save();
      }
    });
    render();
  }
  function wireAllVolumes(root) {
    Array.prototype.forEach.call((root || document).querySelectorAll('[data-vol-for]'), wireVolume);
  }

  var activeAudios = [];
  function track(audio) { activeAudios.push(audio); return audio; }
  function stopAll() {
    activeAudios.forEach(function (a) { try { a.pause(); } catch (e) { /* ignore */ } });
    activeAudios = [];
    if (play.timer) { clearTimeout(play.timer); play.timer = null; }
    play.playing = false; play.paused = false; play.attempt++;
  }

  function crossLinksHTML(current) {
    var links = [];
    if (current !== 'radio') links.push('<a class="btn" href="#/radio">۞ إذاعة القرآن الكريم المصرية</a>');
    if (current !== 'mushaf') links.push('<a class="btn" href="#/mushaf">۞ المصحف المعلم</a>');
    links.push('<a class="btn" href="#/comp/quran">مسابقة القرآن الكريم</a>');
    links.push('<a class="btn" href="#/comp/quran_mutashabihat">مسابقة متشابهات القرآن</a>');
    links.push('<a class="btn" href="#/comp/tajweed">مسابقة أحكام التجويد</a>');
    links.push('<a class="btn" href="#/comp/quran_understanding">مسابقة فهم القرآن والتدبر</a>');
    return '<nav class="qa-crosslinks" aria-label="روابط قرآنية ذات صلة">' + links.join('') + '</nav>';
  }

  /* ================= إذاعة القرآن الكريم المصرية ================= */
  function viewRadio(app) {
    stopAll();
    app.innerHTML =
      '<section class="qa-hero"><div class="qa-hero-star" aria-hidden="true">۞</div>' +
      '<h2>إذاعة القرآن الكريم المصرية</h2>' +
      '<p>استمع للبث المباشر لتلاوات وبرامج إذاعة القرآن الكريم من القاهرة (98.2 FM في القاهرة الكبرى) داخل المنصة. ' +
      'البث مجهّز ومحمّل افتراضياً، فاضغط «تشغيل البث المباشر» مرة واحدة ويبدأ الاستماع. ' +
      'إن تعذر تشغيل البث في متصفحك أو شبكتك جرّبنا المصدر البديل تلقائياً، ولك أيضاً التطبيق الرسمي للإذاعة وصفحة الاستماع البديلة.</p></section>' +
      '<section class="qa-panel" aria-label="مشغّل إذاعة القرآن الكريم المصرية">' +
      '<div class="qa-play-row">' +
      '<button type="button" class="btn primary qa-big" id="radioPlay">▶ تشغيل البث المباشر</button>' +
      '<button type="button" class="btn qa-big" id="radioStop">إيقاف البث</button>' +
      '<button type="button" class="btn qa-big" id="radioRetry" hidden>إعادة محاولة تشغيل البث</button>' +
      '</div>' +
      '<p class="qa-status" id="radioStatus" aria-live="polite">البث جاهز ومحمّل — اضغط «تشغيل البث المباشر» للاستماع.</p>' +
      volumeBoxHTML('radioAudio', 'إذاعة القرآن الكريم المصرية') +
      '<audio id="radioAudio" class="qa-audio" controls preload="auto" aria-label="مشغّل بث إذاعة القرآن الكريم المصرية"></audio>' +
      '<div class="qa-play-row qa-ext">' +
      '<a class="btn" href="https://play.google.com/store/apps/details?id=com.mcit.holyquranradio&amp;hl=ar" target="_blank" rel="noopener">التطبيق الرسمي لإذاعة القرآن الكريم من القاهرة</a>' +
      '<a class="btn" href="https://e-quran.com/quran-radio/" target="_blank" rel="noopener">صفحة استماع بديلة للبث</a>' +
      '</div></section>' + crossLinksHTML('radio');

    var audio = track($('radioAudio'));
    var status = $('radioStatus'), playBtn = $('radioPlay'), retryBtn = $('radioRetry');
    var sourceIdx = 0, attempt = 0, wantPlay = false;
    /* تجهيز البث افتراضياً قبل الضغط حتى يعمل من أول ضغطة */
    audio.src = RADIO_SOURCES[0];
    audio.load();
    wireAllVolumes(app);

    function fail() {
      if (sourceIdx < RADIO_SOURCES.length - 1) {
        sourceIdx++;
        status.textContent = 'تعذر الاتصال بمصدر البث الأول — نجرّب المصدر البديل الآن تلقائياً...';
        audio.src = RADIO_SOURCES[sourceIdx];
        audio.load();
        if (wantPlay) tryPlay();
        return;
      }
      wantPlay = false;
      playBtn.textContent = '▶ تشغيل البث المباشر';
      retryBtn.hidden = false;
      status.innerHTML = '<span class="error">تعذر تشغيل البث داخل المنصة من مصدريه — غالباً لانقطاع الاتصال أو حجب شبكتك لخوادم البث. ' +
        'تأكد من اتصالك وارفع مستوى صوت الإذاعة بالأعلى ثم اضغط «إعادة محاولة تشغيل البث»، أو افتح التطبيق الرسمي للإذاعة أو صفحة الاستماع البديلة.</span>';
    }
    function tryPlay() {
      var my = ++attempt;
      status.textContent = 'جارٍ الاتصال ببث إذاعة القرآن الكريم من القاهرة...';
      var pr = audio.play();
      if (pr && pr.catch) pr.catch(function (err) {
        if (my !== attempt) return;
        if (err && err.name === 'AbortError') return;
        fail();
      });
    }
    playBtn.onclick = function () {
      if (!audio.paused) {
        wantPlay = false; attempt++;
        audio.pause();
        playBtn.textContent = '▶ تشغيل البث المباشر';
        status.textContent = 'أُوقف البث مؤقتاً — اضغط «تشغيل البث المباشر» للاستئناف.';
        return;
      }
      wantPlay = true;
      retryBtn.hidden = true;
      playBtn.textContent = '⏸ إيقاف مؤقت';
      if (!audio.getAttribute('src')) { audio.src = RADIO_SOURCES[sourceIdx]; audio.load(); }
      tryPlay();
    };
    $('radioStop').onclick = function () {
      wantPlay = false; attempt++;
      audio.pause();
      playBtn.textContent = '▶ تشغيل البث المباشر';
      status.textContent = 'أُوقف البث.';
    };
    retryBtn.onclick = function () {
      sourceIdx = 0; wantPlay = true; retryBtn.hidden = true;
      playBtn.textContent = '⏸ إيقاف مؤقت';
      audio.src = RADIO_SOURCES[0]; audio.load();
      tryPlay();
    };
    audio.addEventListener('playing', function () {
      retryBtn.hidden = true;
      playBtn.textContent = '⏸ إيقاف مؤقت';
      status.textContent = 'يُبث الآن: إذاعة القرآن الكريم من القاهرة — استماعاً مباركاً.';
    });
    audio.addEventListener('error', function () {
      if (audio.getAttribute('src') && wantPlay) fail();
    });
    audio.addEventListener('waiting', function () {
      if (wantPlay) status.textContent = 'جارٍ تحميل البث... لحظات ويصلك الصوت بإذن الله.';
    });
  }

  /* ================= المصحف المعلم ================= */
  var TEACHER_KEY = 'nurquiz-mushaf-teacher';
  var state = null; /* {label, key, ayahs:[{surah,surahName,n,g,text,tafsir}]} */
  var play = { playing: false, paused: false, idx: 0, round: 1, rounds: 1, timer: null,
    failures: 0, roundFailures: 0, attempt: 0, sourceIdx: 0 };
  var prevSurah = null;

  function plainName(s) {
    return String(s || '').replace(/[ً-ٰٟۖ-ۭ]/g, '').replace(/ٱ/g, 'ا');
  }
  function surahMeta() { return SURAHS[(parseInt($('mSurah').value, 10) || 112) - 1]; }
  function repeatRounds() {
    var v = parseInt($('mRepeat').value, 10);
    if (v === 0) return Infinity;
    if (isNaN(v)) return 1;
    return Math.max(1, Math.min(100, v));
  }
  function repeatLabel() {
    var r = repeatRounds();
    if (r === Infinity) return 'تكرار مستمر حتى توقفه';
    if (r === 1) return 'مرة واحدة';
    if (r === 2) return 'مرتين';
    return num(r) + ' مرات';
  }
  function roundText() {
    return 'التكرار ' + num(play.round) + (play.rounds === Infinity ? ' (مستمر)' : ' من ' + num(play.rounds));
  }
  function ayahCountLabel(n) {
    if (n === 1) return 'آية واحدة';
    if (n === 2) return 'آيتان';
    return num(n) + ' آية';
  }
  function currentKey() {
    return [$('mMode').value, $('mSurah').value, $('mFrom').value, $('mTo').value, $('mJuz').value].join('|');
  }
  function saveTeacher() {
    try {
      localStorage.setItem(TEACHER_KEY, JSON.stringify({
        reciter: $('mReciter').value, surah: $('mSurah').value,
        from: $('mFrom').value, to: $('mTo').value, repeat: $('mRepeat').value,
        gap: $('mGap').value, speed: $('mSpeed').value,
        mode: $('mMode').value, juz: $('mJuz').value
      }));
    } catch (e) { /* ignore */ }
  }
  function fillAyahSelect(el, count) {
    var want = parseInt(el.value, 10);
    if (isNaN(want) || el.options.length !== count) want = parseInt(el.dataset.want, 10);
    if (isNaN(want)) want = 1;
    want = Math.max(1, Math.min(count, want));
    if (el.options.length !== count) {
      var html = '';
      for (var i = 1; i <= count; i++) html += '<option value="' + i + '">' + num(i) + '</option>';
      el.innerHTML = html;
    }
    el.value = String(want); el.dataset.want = String(want);
    return want;
  }
  function teacherSync(changed) {
    var meta = surahMeta(), count = meta[2], juz = $('mMode').value === 'juz';
    var fromEl = $('mFrom'), toEl = $('mTo');
    var from = fillAyahSelect(fromEl, count), to = fillAyahSelect(toEl, count), note = '';
    if (changed === 'surah' && prevSurah && prevSurah !== meta[0]) {
      var prev = SURAHS[prevSurah - 1];
      if (from === 1 && prev && to === prev[2]) to = count;
    }
    from = Math.max(1, Math.min(count, from));
    to = Math.max(1, Math.min(count, to));
    if (to < from) { var t = from; from = to; to = t; note = 'صُحّح النطاق تلقائياً: «من آية» لا تتجاوز «إلى آية».'; }
    fromEl.value = String(from); fromEl.dataset.want = String(from);
    toEl.value = String(to); toEl.dataset.want = String(to);
    $('mBoundsHint').textContent = 'سورة ' + plainName(meta[1]) + ' عدد آياتها ' + num(count) +
      ' آية — اختر من ١ إلى ' + num(count) + '.';
    $('mSelectedCount').textContent = juz ? 'جزء كامل' :
      'المختار: ' + ayahCountLabel(to - from + 1) + ' (من ' + num(from) + ' إلى ' + num(to) + ')';
    $('mRangeNote').textContent = note;
    var reciterName = RECITERS.filter(function (r) { return r[1] === $('mReciter').value; })[0];
    $('mSummary').innerHTML = '<b>تلاوتك:</b> ' + esc(reciterName ? reciterName[0] : '') + ' — ' +
      (juz ? 'الجزء ' + num($('mJuz').value) + ' كاملاً'
           : 'سورة ' + esc(plainName(meta[1])) + ' من الآية ' + num(from) + ' إلى الآية ' + num(to)) +
      ' — التكرار: ' + repeatLabel() + '. اضغط «تشغيل التلاوة والتكرار» وستُجهَّز الآيات تلقائياً.';
    prevSurah = meta[0];
    saveTeacher();
  }
  function fetchJson(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      return r.json();
    }).then(function (j) {
      if (!j || !j.data) throw new Error('bad payload');
      return j.data;
    });
  }
  function renderAyahs() {
    if (!state) return;
    $('mBox').innerHTML = '<h3 class="qa-ayahs-title">' + esc(state.label) + '</h3>' +
      '<div class="qa-quran-box" id="mQuranBox"><p class="qa-quran-text">' +
      state.ayahs.map(function (a, i) {
        return '<span class="qa-ayah" id="mAyah' + i + '">' + esc(a.text) +
          ' <span class="qa-anum">﴿' + num(a.n) + '﴾</span></span>';
      }).join(' ') + '</p></div>' +
      '<p class="muted">النص بالرسم العثماني من api.alquran.cloud دون تغيير. ' +
      'استمع وردّد مع القارئ، ثم أخفِ النص من خطوة التسميع وسمّع من حفظك.</p>';
  }
  function loadAyahs(done, silent) {
    teacherSync('load');
    var mode = $('mMode').value;
    $('mStatus').textContent = 'جارٍ جلب الآيات من المصدر...';
    if (mode === 'surah') {
      var n = parseInt($('mSurah').value, 10), meta = SURAHS[n - 1];
      var from = Math.max(1, parseInt($('mFrom').value, 10) || 1);
      var to = Math.min(meta[2], parseInt($('mTo').value, 10) || meta[2]);
      if (to < from) { var tmp = from; from = to; to = tmp; }
      var label = 'سورة ' + plainName(meta[1]) + ' — الآيات ' + num(from) + ' إلى ' + num(to);
      if (EMBEDDED[n]) {
        var emb = EMBEDDED[n];
        state = { label: label, key: currentKey(), ayahs: emb.ayahs.slice(from - 1, to).map(function (a) {
          return { surah: n, surahName: emb.name, n: a.n, g: a.g, text: a.t, tafsir: a.f };
        }) };
        $('mStatus').textContent = 'عُرضت ' + ayahCountLabel(state.ayahs.length) + ' من ' + label +
          ' (نصها محفوظ داخل المنصة من نفس المصدر ويعمل دون اتصال).';
        renderAyahs(); if (done) done(); return;
      }
      Promise.all([
        fetchJson('https://api.alquran.cloud/v1/surah/' + n + '/quran-uthmani'),
        fetchJson('https://api.alquran.cloud/v1/surah/' + n + '/ar.muyassar')
      ]).then(function (res) {
        var uth = res[0], muy = res[1];
        state = { label: label, key: currentKey(), ayahs: uth.ayahs.slice(from - 1, to).map(function (a, i) {
          return { surah: n, surahName: uth.name, n: a.numberInSurah, g: a.number, text: a.text,
            tafsir: (muy.ayahs[from - 1 + i] || {}).text || '' };
        }) };
        $('mStatus').textContent = 'عُرضت ' + ayahCountLabel(state.ayahs.length) + ' من ' + label + ' من api.alquran.cloud.';
        renderAyahs(); if (done) done();
      }).catch(function () {
        $('mStatus').innerHTML = '<span class="error">تعذر جلب الآيات — تحقق من اتصالك بالإنترنت ثم حاول مجدداً. ' +
          'سور الفاتحة والإخلاص والفلق والناس تعمل دون اتصال.</span>';
        $('mRetry').hidden = false;
      });
    } else {
      var j = parseInt($('mJuz').value, 10);
      Promise.all([
        fetchJson('https://api.alquran.cloud/v1/juz/' + j + '/quran-uthmani'),
        fetchJson('https://api.alquran.cloud/v1/juz/' + j + '/ar.muyassar')
      ]).then(function (res) {
        var uth = res[0], muy = res[1];
        state = { label: 'الجزء ' + num(j), key: currentKey(), ayahs: uth.ayahs.map(function (a, i) {
          return { surah: a.surah.number, surahName: a.surah.name, n: a.numberInSurah, g: a.number,
            text: a.text, tafsir: (muy.ayahs[i] || {}).text || '' };
        }) };
        $('mStatus').textContent = 'عُرض الجزء ' + num(j) + ' كاملاً (' + ayahCountLabel(state.ayahs.length) +
          ') من api.alquran.cloud. التكرار يعمل على آياته، وللتركيز الأفضل اختر سورة ونطاق آيات أقصر.';
        renderAyahs(); if (done) done();
      }).catch(function () {
        $('mStatus').innerHTML = '<span class="error">تعذر جلب الجزء — تحقق من اتصالك بالإنترنت ثم حاول مجدداً.</span>';
        $('mRetry').hidden = false;
      });
    }
  }
  function pad(n) { return String(n).padStart(3, '0'); }
  function audioSources(a) {
    var folder = $('mReciter').value;
    var sources = ['https://everyayah.com/data/' + folder + '/' + pad(a.surah) + pad(a.n) + '.mp3'];
    if (a.g) {
      var edition = EDITIONS[folder] || '128/ar.alafasy';
      sources.push('https://cdn.islamic.network/quran/audio/' + edition + '/' + a.g + '.mp3');
    }
    return sources;
  }
  function highlight(idx) {
    if (!state) return;
    state.ayahs.forEach(function (a, i) {
      var el = $('mAyah' + i); if (el) el.classList.toggle('playing', i === idx);
    });
    var cur = $('mAyah' + idx);
    if (cur && cur.scrollIntoView) cur.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function trySource() {
    var a = state.ayahs[play.idx], audio = $('mAudio'), sources = audioSources(a);
    audio.src = sources[Math.min(play.sourceIdx, sources.length - 1)];
    audio.playbackRate = parseFloat($('mSpeed').value) || 1;
    var attempt = ++play.attempt;
    var pr = audio.play();
    if (pr && pr.catch) pr.catch(function (err) {
      if (err && err.name === 'AbortError') return;
      audioFailed(attempt);
    });
  }
  function stopPlay(msg, showRetry) {
    play.playing = false; play.paused = false; play.attempt++;
    if (play.timer) { clearTimeout(play.timer); play.timer = null; }
    var retry = $('mRetry'); if (retry) retry.hidden = !showRetry;
    var audio = $('mAudio');
    if (audio) { audio.pause(); audio.removeAttribute('src'); audio.load(); }
    if (state) state.ayahs.forEach(function (a, i) {
      var el = $('mAyah' + i); if (el) el.classList.remove('playing');
    });
    if (msg && $('mPlayStatus')) $('mPlayStatus').textContent = msg;
  }
  function playCurrent() {
    if (!play.playing || play.paused || !state) return;
    if (play.idx >= state.ayahs.length) {
      var failMsg = 'تعذر تشغيل صوت التلاوة من المصدرين معاً. الأسباب المحتملة: انقطاع الاتصال بالإنترنت، ' +
        'أو حجب شبكتك أو متصفحك لمواقع الصوت، أو كتم صوت الجهاز. تأكد من الاتصال وارفع مستوى الصوت ' +
        'ثم اضغط «إعادة محاولة تشغيل الصوت».';
      if (play.roundFailures >= state.ayahs.length) { stopPlay(failMsg, true); return; }
      if (play.round < play.rounds) {
        play.round++; play.idx = 0; play.roundFailures = 0;
        $('mPlayStatus').textContent = roundText() + ' — ' + state.label;
        playCurrent(); return;
      }
      if (play.failures >= state.ayahs.length * play.rounds) { stopPlay(failMsg, true); return; }
      stopPlay('أتممت تكرار ' + state.label + ' ' + repeatLabel() +
        ' — أحسنت، سمّعها الآن من حفظك في خطوة التسميع والتدريب بالأسفل، أو اختبر حفظك في مسابقة القرآن الكريم.');
      return;
    }
    var a = state.ayahs[play.idx];
    highlight(play.idx);
    play.sourceIdx = 0;
    $('mPlayStatus').textContent = 'الآية ' + num(play.idx + 1) + ' من ' + num(state.ayahs.length) +
      ' (' + plainName(a.surahName) + ' ﴿' + num(a.n) + '﴾) — ' + roundText() + ' — ردّد مع القارئ.';
    trySource();
  }
  function audioFailed(attempt) {
    if (!play.playing || play.paused || attempt !== play.attempt || !state) return;
    play.attempt++;
    var a = state.ayahs[play.idx], sources = a ? audioSources(a) : [];
    if (play.sourceIdx < sources.length - 1) {
      play.sourceIdx++;
      $('mPlayStatus').textContent = 'تعذر تشغيل الآية من مصدر الصوت الأول — نجرّب المصدر البديل الآن تلقائياً...';
      trySource();
      return;
    }
    play.failures++; play.roundFailures++;
    $('mRetry').hidden = false;
    $('mPlayStatus').innerHTML = '<span class="error">تعذر تشغيل صوت هذه الآية من المصدرين — غالباً لانقطاع الاتصال ' +
      'أو حجب الشبكة لمواقع الصوت. سنتجاوزها للآية التالية، ويمكنك ضغط «إعادة محاولة تشغيل الصوت» بعد التأكد من اتصالك.</span>';
    play.timer = setTimeout(function () { play.idx++; playCurrent(); }, 1400);
  }
  function startPlay() {
    stopPlay('');
    play = { playing: true, paused: false, idx: 0, round: 1, failures: 0, roundFailures: 0,
      attempt: 0, sourceIdx: 0, rounds: repeatRounds(), timer: null };
    $('mPlayStatus').textContent = 'بدأت التلاوة: ' + state.label + ' — التكرار: ' + repeatLabel() + '.';
    playCurrent();
  }

  function viewMushaf(app) {
    stopAll();
    app.innerHTML =
      '<section class="qa-hero"><div class="qa-hero-star" aria-hidden="true">۞</div>' +
      '<h2>المصحف المعلم</h2>' +
      '<p>اختر بالترتيب: الشيخ، ثم السورة من السور الـ114، ثم الآيات من وإلى داخل عدد آيات السورة المختارة، ' +
      'ثم عدد مرات التكرار، وستُظلَّل الآية الجارية أثناء التلاوة. القراء المتاحون فعلياً: ٢٧ قارئاً في ٣٠ تلاوة ' +
      'مرتلة ومجودة تحققنا من روابط صوتها آيةً بآية، ولكل آية مصدران: إن فشل الأول شُغّل الثاني تلقائياً دون أن تفعل شيئاً، ' +
      'وقد يختلف صوت المصدر البديل عن قارئك المختار في تلاوات قليلة لا بديل لقارئها. اختيارك يُحفظ على جهازك فتجده كما تركته.</p></section>' +

      '<section class="qa-panel" aria-label="اختيار تلاوة المصحف المعلم">' +
      '<div class="qa-sel-head"><h3>اختر تلاوتك في أربع خطوات</h3>' +
      '<p>الشيخ ← السورة ← الآيات ← عدد مرات التكرار</p></div>' +
      '<div class="qa-steps">' +

      '<div class="qa-step"><div class="qa-step-head"><span class="qa-step-num">١</span>' +
      '<span class="qa-step-title">اختيار الشيخ</span></div>' +
      '<div class="field"><label for="mReciterSearch">ابحث بالاسم</label>' +
      '<input type="search" id="mReciterSearch" placeholder="الحصري…" autocomplete="off"></div>' +
      '<div class="field"><label for="mReciter">الشيخ / القارئ</label><select id="mReciter"></select></div>' +
      '<p class="qa-hint" id="mReciterCount">٢٧ قارئاً في ٣٠ تلاوة مرتلة ومجودة</p></div>' +

      '<div class="qa-step"><div class="qa-step-head"><span class="qa-step-num">٢</span>' +
      '<span class="qa-step-title">اختيار السورة</span></div>' +
      '<div id="mSurahWrap"><div class="field"><label for="mSurahSearch">ابحث بالاسم أو الرقم</label>' +
      '<input type="search" id="mSurahSearch" placeholder="الكهف أو 18" autocomplete="off"></div>' +
      '<div class="field"><label for="mSurah">السورة (114)</label><select id="mSurah"></select></div>' +
      '<p class="qa-hint">السور الـ114 مرقمة من 1 الفاتحة إلى 114 الناس، وبجانب كل سورة عدد آياتها</p></div>' +
      '<div id="mJuzWrap" hidden><div class="field"><label for="mJuz">الجزء</label><select id="mJuz"></select></div></div>' +
      '<div class="field"><label for="mMode">طريقة الاختيار</label>' +
      '<select id="mMode"><option value="surah">سورة ومن آية إلى آية</option>' +
      '<option value="juz">جزء كامل</option></select></div></div>' +

      '<div class="qa-step"><div class="qa-step-head"><span class="qa-step-num">٣</span>' +
      '<span class="qa-step-title">اختيار الآيات</span></div>' +
      '<div class="qa-range">' +
      '<div class="field" id="mFromWrap"><label for="mFrom">من آية</label><select id="mFrom"></select></div>' +
      '<span class="qa-range-sep" aria-hidden="true">←</span>' +
      '<div class="field" id="mToWrap"><label for="mTo">إلى آية</label><select id="mTo"></select></div></div>' +
      '<p class="qa-hint" id="mBoundsHint" aria-live="polite"></p>' +
      '<span class="qa-count-chip" id="mSelectedCount" aria-live="polite"></span>' +
      '<p class="qa-hint" id="mRangeNote" aria-live="polite"></p>' +
      '<button type="button" class="btn" id="mFullSurah">اختر السورة كاملة</button></div>' +

      '<div class="qa-step"><div class="qa-step-head"><span class="qa-step-num">٤</span>' +
      '<span class="qa-step-title">عدد مرات التكرار</span></div>' +
      '<div class="field"><label for="mRepeatSel">عدد مرات التكرار</label>' +
      '<select id="mRepeatSel"><option value="1">مرة واحدة</option><option value="2">مرتان</option>' +
      '<option value="3" selected>3 مرات</option><option value="5">5 مرات</option>' +
      '<option value="10">10 مرات</option><option value="20">20 مرة</option>' +
      '<option value="0">مستمر ∞</option><option value="custom">عدد مخصص…</option></select></div>' +
      '<div class="field" id="mRepeatCustomWrap" hidden><label for="mRepeat">عدد مخصص (1–100، وصفر للمستمر)</label>' +
      '<input type="number" id="mRepeat" value="3" min="0" max="100" inputmode="numeric"></div>' +
      '<p class="qa-hint">يُكرَّر نطاق الآيات كله بهذا العدد، والمستمر حتى «إيقاف نهائي»</p></div>' +
      '</div>' +

      '<div class="qa-summary" id="mSummary" aria-live="polite"></div>' +
      '<div class="qa-play-row">' +
      '<button type="button" class="btn primary qa-big" id="mPlay">▶ تشغيل التلاوة والتكرار</button>' +
      '<button type="button" class="btn qa-big" id="mLoad">اعرض الآيات أولاً</button>' +
      '<button type="button" class="btn qa-big" id="mPause">إيقاف مؤقت / استئناف</button>' +
      '<button type="button" class="btn danger qa-big" id="mStop">إيقاف نهائي</button>' +
      '<button type="button" class="btn qa-big" id="mRetry" hidden>إعادة محاولة تشغيل الصوت</button>' +
      '</div>' +
      '<p class="qa-status" id="mPlayStatus" aria-live="polite"></p>' +
      '<div class="qa-extra">' +
      '<div class="field"><label for="mGap">الفاصل بين الآيات</label>' +
      '<select id="mGap"><option value="0">بلا فاصل</option><option value="1">ثانية</option>' +
      '<option value="2" selected>ثانيتان</option><option value="3">3 ثوانٍ</option>' +
      '<option value="5">5 ثوانٍ</option></select></div>' +
      '<div class="field"><label for="mSpeed">سرعة التلاوة</label>' +
      '<select id="mSpeed"><option value="0.75">بطيئة 0.75</option>' +
      '<option value="1" selected>طبيعية 1</option><option value="1.25">أسرع 1.25</option>' +
      '<option value="1.5">سريعة 1.5</option></select></div></div>' +
      volumeBoxHTML('mAudio', 'المصحف المعلم') +
      '<audio id="mAudio" class="qa-audio" controls preload="none" aria-label="مشغّل صوت آيات المصحف المعلم"></audio>' +
      '</section>' +

      '<p class="muted qa-note" id="mStatus" aria-live="polite">جرّب سورة الإخلاص أو الفاتحة أو الفلق أو الناس — ' +
      'نصها محفوظ داخل المنصة ويعمل دون اتصال، وباقي السور والأجزاء تُجلب عند الاتصال من المصدر.</p>' +
      '<div id="mBox"></div>' +

      '<section class="qa-panel qa-tasmee" aria-label="التسميع والتدريب">' +
      '<h3>التسميع والتدريب</h3>' +
      '<p class="muted">بعد الاستماع والتكرار: أخفِ نص الآيات وسمّعها من حفظك بصوتك، ثم أظهر النص للمراجعة. ' +
      'وإن أردت قياس حفظك بأسئلة، انتقل إلى مسابقة القرآن الكريم أو متشابهاته أو فهمه وتدبره.</p>' +
      '<div class="qa-play-row">' +
      '<button type="button" class="btn qa-big" id="mHideText">إخفاء النص للتسميع</button>' +
      '<button type="button" class="btn qa-big" id="mShowText">إظهار النص للمراجعة</button>' +
      '<a class="btn qa-big" href="#/comp/quran">اختبر حفظك في مسابقة القرآن</a>' +
      '</div><p class="qa-status" id="mTasmeeStatus" aria-live="polite"></p></section>' +

      '<p class="muted qa-note">مصدر النص: آيات القرآن بالرسم العثماني كما هي دون أي تغيير من ' +
      '<a href="https://api.alquran.cloud" target="_blank" rel="noopener" dir="ltr">api.alquran.cloud</a> ' +
      '(المصحف الرقمي Islamic Network)، وصوت القراء آيةً بآية من EveryAyah، وإن تعذر مصدره جرّبت المنصة ' +
      'مصدر Islamic Network البديل تلقائياً.</p>' + crossLinksHTML('mushaf');

    /* تعبئة القوائم */
    $('mSurah').innerHTML = SURAHS.map(function (s) {
      return '<option value="' + s[0] + '"' + (s[0] === 112 ? ' selected' : '') + '>' +
        num(s[0]) + '. سورة ' + esc(plainName(s[1])) + ' (' + num(s[2]) + ' آية)</option>';
    }).join('');
    $('mJuz').innerHTML = Array.from({ length: 30 }, function (_, i) {
      return '<option value="' + (i + 1) + '">الجزء ' + num(i + 1) + '</option>';
    }).join('');
    function fillReciters(filter) {
      var cur = $('mReciter').value;
      var list = RECITERS.filter(function (r) { return !filter || r[0].indexOf(filter) !== -1; });
      $('mReciter').innerHTML = list.map(function (r) {
        return '<option value="' + esc(r[1]) + '">' + esc(r[0]) + '</option>';
      }).join('');
      if (cur && list.some(function (r) { return r[1] === cur; })) $('mReciter').value = cur;
      $('mReciterCount').textContent = filter
        ? 'نتائج البحث: ' + num(list.length) + ' تلاوة من ٣٠'
        : '٢٧ قارئاً في ٣٠ تلاوة مرتلة ومجودة';
    }
    fillReciters('');
    track($('mAudio'));
    wireAllVolumes(app);

    /* الافتراضي: سورة الإخلاص كاملة جاهزة للتشغيل فوراً */
    $('mFrom').dataset.want = '1';
    $('mTo').dataset.want = '4';
    /* استعادة الاختيار المحفوظ */
    try {
      var saved = JSON.parse(localStorage.getItem(TEACHER_KEY) || 'null');
      if (saved) {
        if (saved.reciter && RECITERS.some(function (r) { return r[1] === saved.reciter; }))
          $('mReciter').value = saved.reciter;
        if (saved.surah && SURAHS[parseInt(saved.surah, 10) - 1]) $('mSurah').value = saved.surah;
        if (saved.from) $('mFrom').dataset.want = String(saved.from);
        if (saved.to) $('mTo').dataset.want = String(saved.to);
        if (saved.repeat !== undefined && saved.repeat !== '') {
          $('mRepeat').value = saved.repeat;
          var sel = $('mRepeatSel');
          if (Array.prototype.some.call(sel.options, function (o) { return o.value === String(saved.repeat); }))
            sel.value = String(saved.repeat);
          else { sel.value = 'custom'; $('mRepeatCustomWrap').hidden = false; }
        }
        if (saved.gap) $('mGap').value = saved.gap;
        if (saved.speed) $('mSpeed').value = saved.speed;
        if (saved.mode) $('mMode').value = saved.mode;
        if (saved.juz) $('mJuz').value = saved.juz;
      }
    } catch (e) { /* ignore */ }
    prevSurah = parseInt($('mSurah').value, 10) || 112;
    var juzMode = $('mMode').value === 'juz';
    $('mSurahWrap').hidden = juzMode;
    $('mFromWrap').hidden = juzMode;
    $('mToWrap').hidden = juzMode;
    $('mJuzWrap').hidden = !juzMode;
    teacherSync('restore');

    /* أحداث الاختيار */
    $('mReciterSearch').addEventListener('input', function () { fillReciters(this.value.trim()); teacherSync('reciter'); });
    $('mReciter').addEventListener('change', function () { teacherSync('reciter'); });
    $('mSurahSearch').addEventListener('input', function () {
      var q = this.value.trim();
      if (!q) return;
      var found = SURAHS.filter(function (s) {
        return String(s[0]) === q || plainName(s[1]).indexOf(q) !== -1;
      })[0];
      if (found) { $('mSurah').value = String(found[0]); teacherSync('surah'); }
    });
    $('mSurah').addEventListener('change', function () { teacherSync('surah'); });
    $('mFrom').addEventListener('change', function () { teacherSync('from'); });
    $('mTo').addEventListener('change', function () { teacherSync('to'); });
    $('mJuz').addEventListener('change', function () { teacherSync('juz'); });
    $('mGap').addEventListener('change', function () { teacherSync('gap'); });
    $('mSpeed').addEventListener('change', function () {
      teacherSync('speed');
      var a = $('mAudio'); if (a) a.playbackRate = parseFloat(this.value) || 1;
    });
    $('mRepeatSel').addEventListener('change', function () {
      if (this.value === 'custom') { $('mRepeatCustomWrap').hidden = false; $('mRepeat').focus(); }
      else { $('mRepeatCustomWrap').hidden = true; $('mRepeat').value = this.value; }
      teacherSync('repeat');
    });
    $('mRepeat').addEventListener('change', function () { teacherSync('repeat'); });
    $('mFullSurah').onclick = function () {
      var meta = surahMeta();
      $('mFrom').dataset.want = '1'; $('mTo').dataset.want = String(meta[2]);
      $('mFrom').value = '1';
      fillAyahSelect($('mTo'), meta[2]); $('mTo').value = String(meta[2]);
      teacherSync('full');
    };
    $('mMode').addEventListener('change', function () {
      var juz = this.value === 'juz';
      $('mSurahWrap').hidden = juz;
      $('mFromWrap').hidden = juz;
      $('mToWrap').hidden = juz;
      $('mJuzWrap').hidden = !juz;
      teacherSync('mode');
    });

    /* أحداث التشغيل: الآيات تُجهَّز تلقائياً عند التشغيل */
    $('mPlay').onclick = function () {
      teacherSync('play');
      if (state && state.ayahs.length && state.key === currentKey()) { startPlay(); return; }
      $('mPlayStatus').textContent = 'جارٍ تجهيز الآيات المختارة ثم بدء التلاوة...';
      loadAyahs(startPlay);
    };
    $('mLoad').onclick = function () { loadAyahs(); };
    $('mRetry').onclick = function () {
      if (!state || !state.ayahs.length) { $('mPlay').click(); return; }
      if (play.timer) { clearTimeout(play.timer); play.timer = null; }
      if (play.idx >= state.ayahs.length) { play.idx = 0; play.round = 1; }
      play.playing = true; play.paused = false; play.failures = 0; play.roundFailures = 0;
      play.rounds = repeatRounds();
      $('mRetry').hidden = true;
      $('mPlayStatus').textContent = 'إعادة محاولة تشغيل الصوت من الآية ' + num(play.idx + 1) + '...';
      playCurrent();
    };
    $('mPause').onclick = function () {
      if (!play.playing) { $('mPlayStatus').textContent = 'لا تلاوة جارية — اضغط تشغيل أولاً.'; return; }
      var audio = $('mAudio');
      if (play.paused) {
        play.paused = false;
        var pr = audio.play();
        if (pr && pr.catch) pr.catch(function (err) {
          if (err && err.name !== 'AbortError') audioFailed(play.attempt);
        });
        $('mPlayStatus').textContent = 'استُؤنفت التلاوة من الآية ' + num(play.idx + 1) + '.';
      } else {
        play.paused = true; audio.pause();
        if (play.timer) { clearTimeout(play.timer); play.timer = null; }
        $('mPlayStatus').textContent = 'إيقاف مؤقت عند الآية ' + num(play.idx + 1) + ' — اضغط الزر نفسه للاستئناف.';
      }
    };
    $('mStop').onclick = function () { stopPlay('أُوقفت التلاوة.'); };
    var audio = $('mAudio');
    audio.addEventListener('ended', function () {
      if (!play.playing || play.paused || !state) return;
      var gap = (parseFloat($('mGap').value) || 0) * 1000;
      play.idx++;
      if (gap > 0 && play.idx < state.ayahs.length) {
        $('mPlayStatus').textContent = 'فاصل ' + num($('mGap').value) + ' ثوانٍ — ردّد الآية من حفظك...';
        play.timer = setTimeout(playCurrent, gap);
      } else playCurrent();
    });
    audio.addEventListener('playing', function () { if (play.playing) $('mRetry').hidden = true; });
    audio.addEventListener('error', function () { audioFailed(play.attempt); });

    /* التسميع والتدريب */
    $('mHideText').onclick = function () {
      var box = $('mQuranBox');
      if (!box) { $('mTasmeeStatus').textContent = 'اعرض الآيات أو شغّل التلاوة أولاً، ثم أخفِ النص وسمّع.'; return; }
      box.classList.add('qa-hidden-text');
      $('mTasmeeStatus').textContent = 'النص مخفي الآن — سمّع الآيات من حفظك بصوتك، ثم اضغط «إظهار النص للمراجعة».';
    };
    $('mShowText').onclick = function () {
      var box = $('mQuranBox');
      if (!box) { $('mTasmeeStatus').textContent = 'لا آيات معروضة بعد — اعرض الآيات أولاً.'; return; }
      box.classList.remove('qa-hidden-text');
      $('mTasmeeStatus').textContent = 'النص ظاهر للمراجعة — قارن تسميعك وصحّح مواضع الخطأ بالتكرار.';
    };

    /* آيات افتراضية جاهزة: زر تشغيل التلاوة يعمل فوراً دون خطوة إضافية */
    loadAyahs(null, true);
  }

  window.QuranAudio = {
    viewRadio: viewRadio,
    viewMushaf: viewMushaf,
    stopAll: stopAll,
    /* للاختبار المنطقي */
    _reciters: RECITERS, _editions: EDITIONS, _radioSources: RADIO_SOURCES,
    _surahs: SURAHS, _audioSources: audioSources
  };
})();
