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
  /* أرقام لاتينية بفواصل آلاف , (نصاً فقط؛ العزل عبر .num-ltr/bdi) */
  function num(n) {
    if (typeof window !== 'undefined' && window.NourNum) return window.NourNum.fmt(n);
    return Number(n).toLocaleString('en-US');
  }
  function $(id) { return document.getElementById(id); }

  /* ---------- روابط البث (كما في منهجية التفوق + بديل منصتي قفادة ومدينة نصر) ---------- */
  var RADIO_SOURCES = [
    'https://stream.radiojar.com/8s5u5tpdtwzuv',
    'https://radio.xecod.com/station/quran-cairo'
  ];
  var RADIO_TIMEOUT_MS = 15000; /* مهلة تحميل كل مصدر قبل البديل/الخطأ */

  /* ---------- القراء: 50 خياراً في كومبوبوكس واحد (بالأشهر أولاً) ----------
     44 تلاوة آية بآية من EveryAyah و6 قراء من MP3Quran بتوقيتات آياتهم الرسمية. */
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
    ['سهل ياسين', 'Sahl_Yassin_128kbps'],
    ['سعد الغامدي', 'Ghamadi_40kbps'],
    ['محمد الطبلاوي', 'Mohammad_al_Tablaway_128kbps'],
    ['محمود خليل الحصري — معلم', 'Husary_Muallim_128kbps'],
    ['عبد الله عواد الجهني', 'Abdullaah_3awwaad_Al-Juhaynee_128kbps'],
    ['عبد المحسن القاسم', 'Muhsin_Al_Qasim_192kbps'],
    ['خالد عبد الله القحطاني', 'Khaalid_Abdullaah_al-Qahtaanee_192kbps'],
    ['صلاح بو خاطر', 'Salaah_AbdulRahman_Bukhatir_128kbps'],
    ['علي جابر', 'Ali_Jaber_64kbps'],
    ['علي حجاج السويسي', 'Ali_Hajjaj_AlSuesy_128kbps'],
    ['محمد عبد الكريم', 'Muhammad_AbdulKareem_128kbps'],
    ['خليفة الطنيجي', 'khalefa_al_tunaiji_64kbps'],
    ['ياسر سلامة', 'Yaser_Salamah_128kbps'],
    ['عزيز عليلي', 'aziz_alili_128kbps'],
    ['كريم منصوري', 'Karim_Mansoori_40kbps'],
    ['خالد الجليل', 'mp3quran-khalid-jalil'],
    ['إدريس أبكر', 'mp3quran-idrees-abkar'],
    ['محمد اللحيدان', 'mp3quran-muhammad-luhaidan'],
    ['منصور السالمي', 'mp3quran-mansour-salimi'],
    ['أحمد النفيس', 'mp3quran-ahmad-nufais'],
    ['نبيل الرفاعي', 'mp3quran-nabil-rifai']
  ];
  /* قراء MP3Quran: ملف سورة كامل وتوقيت كل آية من واجهة ayat_timing الرسمية،
     فيُشغَّل مقطع الآية وحده ويُبرز معها، وعند الفشل يُجرَّب مصدر آية بآية البديل. */
  var SEGMENT_RECITERS = {
    'mp3quran-khalid-jalil': { read: 20, server: 'https://cdn.mp3quran.net/audio/khalid-jalil/r1/' },
    'mp3quran-idrees-abkar': { read: 12, server: 'https://cdn.mp3quran.net/audio/idrees-abkar/r1/' },
    'mp3quran-muhammad-luhaidan': { read: 107, server: 'https://cdn.mp3quran.net/audio/muhammad-luhaidan/r1/' },
    'mp3quran-mansour-salimi': { read: 245, server: 'https://cdn.mp3quran.net/audio/mansour-salimi/r1/' },
    'mp3quran-ahmad-nufais': { read: 259, server: 'https://cdn.mp3quran.net/audio/ahmad-nufais/r1/' },
    'mp3quran-nabil-rifai': { read: 87, server: 'https://cdn.mp3quran.net/audio/nabil-rifai/r1/' }
  };
  var timingCache = {};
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
      '<span class="vol-pct" data-vol-pct>100%</span>' +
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
      pct.textContent = (muted ? 'مكتوم · ' : '') + num(Math.round(level * 100)) + '%';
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

  /* ---------- أدوات مشتركة: حفظ محلي ومشاركة وتنسيق مضمّن محدود بهوية زمردية/ذهبية ---------- */
  function lsGet(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key) || 'null'); return v == null ? fallback : v; }
    catch (e) { return fallback; }
  }
  function lsSet(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ } }
  function lsRemove(key) { try { localStorage.removeItem(key); } catch (e) { /* ignore */ } }
  function arDigits(s) {
    /* الأرقام لاتينية كما هي (وقت mm:ss) معزولة بصرياً بـ.num-ltr عند العرض */
    return String(s);
  }
  /* تنسيق مضمّن محدود فقط (لا كلاسات CSS جديدة): مسميات موسطة بلون ذهبي مميز وصفوف مدمجة */
  var QA_CENTER_LABEL = 'display:block;text-align:center;color:var(--gold);font-weight:bold;margin-bottom:4px';
  var QA_COMPACT_ROW = 'display:flex;flex-wrap:wrap;gap:10px;justify-content:center;align-items:end;margin-top:14px';
  var QA_COMPACT_FIELD = 'flex:1 1 220px;max-width:340px;margin-bottom:0';
  var QA_COMPACT_BTN = 'flex:1 1 220px;max-width:340px';
  var QA_CENTER_TITLE = 'text-align:center;color:var(--gold);font-weight:bold;margin:0 0 6px;font-size:19px';
  var QA_TAFSIR_BOX = 'margin-top:12px;padding:12px 16px;background:#fdf6df;border:2px solid var(--gold);' +
    'border-radius:14px;text-align:justify;text-align-last:right';
  var QA_BM_ITEM = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;' +
    'padding:8px 12px;background:#fdf6df;border:2px solid var(--gold);border-radius:14px';

  function sectionUrl(hash) {
    try { return String(location.href).split('#')[0] + hash; } catch (e) { return hash; }
  }
  function copyTextFallback(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = document.execCommand && document.execCommand('copy');
      document.body.removeChild(ta);
      return !!ok;
    } catch (e) { return false; }
  }
  /* مشاركة القسم: Web Share API أولاً، ونسخ الرابط احتياطياً، ورسالة عربية دائماً.
     النص وصفي واقعي فقط: لا وعد بنتيجة ولا ادعاء غيبي. */
  function shareSection(kind, statusEl) {
    var isRadio = kind === 'radio';
    var title = isRadio ? 'إذاعة القرآن الكريم المصرية' : 'المصحف المعلم';
    var text = isRadio
      ? 'استمع إلى البث المباشر لإذاعة القرآن الكريم من القاهرة داخل منصة «اختبر معلوماتك — نور الإيمان والمعرفة».'
      : 'المصحف المعلم في منصة «اختبر معلوماتك — نور الإيمان والمعرفة»: اختر القارئ والسورة والآيات وكرّر التلاوة للحفظ والمراجعة.';
    var url = sectionUrl(isRadio ? '#/radio' : '#/mushaf');
    function say(msg) { if (statusEl) statusEl.textContent = msg; }
    function fallbackCopy() {
      function done(ok) {
        say(ok ? 'نُسخ رابط ' + title + ' — الصقه أين تشاء لمشاركته.'
               : 'تعذرت المشاركة والنسخ التلقائي في متصفحك — انسخ هذا الرابط يدوياً: ' + url);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () { done(true); },
          function () { done(copyTextFallback(url)); });
      } else done(copyTextFallback(url));
    }
    if (navigator.share) {
      var pr;
      try { pr = navigator.share({ title: title, text: text, url: url }); }
      catch (e) { fallbackCopy(); return; }
      if (pr && pr.then) pr.then(function () { say('فُتحت قائمة مشاركة ' + title + ' — اختر وجهة المشاركة.'); },
        function (err) {
          if (err && err.name === 'AbortError') say('أُلغيت المشاركة — يمكنك المحاولة مجدداً متى شئت.');
          else fallbackCopy();
        });
      else say('فُتحت قائمة مشاركة ' + title + ' — اختر وجهة المشاركة.');
    } else fallbackCopy();
  }

  var activeAudios = [];
  var sleepTimer = { interval: null, endsAt: 0 };
  function clearSleepTimer() {
    if (sleepTimer.interval) { clearInterval(sleepTimer.interval); sleepTimer.interval = null; }
    sleepTimer.endsAt = 0;
  }
  function track(audio) { activeAudios.push(audio); return audio; }
  function stopAll() {
    activeAudios.forEach(function (a) { try { a.pause(); } catch (e) { /* ignore */ } });
    activeAudios = [];
    clearSleepTimer();
    if (play.timer) { clearTimeout(play.timer); play.timer = null; }
    play.playing = false; play.paused = false; play.attempt++;
  }

  function crossLinksHTML(current) {
    var links = [];
    /* شريط المصاحف الثلاثة أولاً (من وحدة masahif إن حُمّلت) */
    if (typeof window !== 'undefined' && window.NourMasahif) {
      links.push(window.NourMasahif.crossNavHTML(current));
    } else {
      if (current !== 'mushaf') links.push('<a class="btn" href="#/mushaf">۞ المصحف المعلم</a>');
      links.push('<a class="btn" href="#/madinah">۞ مصحف المدينة الورقي</a>');
      links.push('<a class="btn" href="#/tasmee">۞ تسميع مصحف مكة</a>');
      links.push('<a class="btn" href="#/masahif">۞ كل المصاحف</a>');
    }
    if (current !== 'radio') links.push('<a class="btn" href="#/radio">۞ إذاعة القرآن الكريم المصرية</a>');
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
      'اضغط «تشغيل البث المباشر» وسيبدأ الاتصال بالبث؛ قد يستغرق بدء الصوت لحظات بحسب سرعة اتصالك، ' +
      'وإن تأخر أو تعذر جرّبنا المصدر البديل تلقائياً، وإن لم ينجح ظهرت لك رسالة واضحة وخيار «إعادة المحاولة» ' +
      'ورابطا التطبيق الرسمي للإذاعة وصفحة الاستماع البديلة بالأسفل. ' +
      'ولك مؤقّت نوم يوقف البث بعد مدة تختارها، وزر لمشاركة رابط الإذاعة.</p></section>' +
      '<section class="qa-panel" aria-label="مشغّل إذاعة القرآن الكريم المصرية">' +
      '<div class="qa-play-row">' +
      '<button type="button" class="btn primary qa-big" id="radioPlay">▶ تشغيل البث المباشر</button>' +
      '<button type="button" class="btn qa-big" id="radioStop">إيقاف البث</button>' +
      '<button type="button" class="btn qa-big" id="radioRetry" hidden>إعادة المحاولة</button>' +
      '</div>' +
      '<p class="qa-status" id="radioStatus" data-radio-state="stopped" aria-live="polite">' +
      'حالة البث: متوقف — اضغط «تشغيل البث المباشر» لبدء الاتصال بالبث.</p>' +
      '<div style="' + QA_COMPACT_ROW + '">' +
      '<div class="field" style="' + QA_COMPACT_FIELD + '">' +
      '<label for="radioSleep" style="' + QA_CENTER_LABEL + '">مؤقّت النوم — إيقاف البث تلقائياً</label>' +
      '<select id="radioSleep" aria-label="مؤقّت نوم إذاعة القرآن الكريم">' +
      '<option value="0" selected>إيقاف المؤقّت</option><option value="5">بعد ٥ دقائق</option>' +
      '<option value="10">بعد ١٠ دقائق</option><option value="15">بعد ١٥ دقيقة</option>' +
      '<option value="30">بعد ٣٠ دقيقة</option><option value="60">بعد ٦٠ دقيقة</option></select></div>' +
      '<button type="button" class="btn qa-big" id="radioSleepCancel" style="' + QA_COMPACT_BTN + '" hidden>إلغاء مؤقّت النوم</button>' +
      '<button type="button" class="btn qa-big" id="radioShare" style="' + QA_COMPACT_BTN + '">مشاركة إذاعة القرآن الكريم</button>' +
      '</div>' +
      '<p class="qa-status" id="radioSleepStatus" aria-live="polite"></p>' +
      '<p class="qa-status" id="radioShareStatus" aria-live="polite"></p>' +
      volumeBoxHTML('radioAudio', 'إذاعة القرآن الكريم المصرية') +
      '<audio id="radioAudio" class="qa-audio" controls preload="none" aria-label="مشغّل بث إذاعة القرآن الكريم المصرية"></audio>' +
      '<div class="qa-play-row qa-ext">' +
      '<a class="btn" href="https://play.google.com/store/apps/details?id=com.mcit.holyquranradio&amp;hl=ar" target="_blank" rel="noopener">التطبيق الرسمي لإذاعة القرآن الكريم من القاهرة</a>' +
      '<a class="btn" href="https://e-quran.com/quran-radio/" target="_blank" rel="noopener">صفحة استماع بديلة للبث</a>' +
      '</div></section>' + crossLinksHTML('radio');

    var audio = track($('radioAudio'));
    var status = $('radioStatus'), playBtn = $('radioPlay'), retryBtn = $('radioRetry');
    var sourceIdx = 0, attempt = 0, wantPlay = false, loadTimer = null;
    /* لا تحميل مسبق للبث: يبدأ الاتصال عند ضغط التشغيل، ومهلة التحميل
       نحو ١٥ ثانية لكل مصدر قبل التبديل للبديل أو إظهار الخطأ وإعادة المحاولة. */
    wireAllVolumes(app);

    /* حالات معروفة بنص صريح لا بلون وحده: متوقف/جارٍ التحميل/يُبث الآن/خطأ */
    function setState(state, text) {
      status.setAttribute('data-radio-state', state);
      status.textContent = text;
    }
    function clearLoadTimer() {
      if (loadTimer) { clearTimeout(loadTimer); loadTimer = null; }
    }
    function startLoadTimer(my) {
      clearLoadTimer();
      loadTimer = setTimeout(function () {
        loadTimer = null;
        if (my !== attempt || !wantPlay) return;
        if (!audio.paused && audio.readyState >= 3) return; /* البث يتقدم فعلاً */
        fail('timeout');
      }, RADIO_TIMEOUT_MS);
    }
    function fail(reason) {
      clearLoadTimer();
      if (!wantPlay) return;
      if (sourceIdx < RADIO_SOURCES.length - 1) {
        sourceIdx++;
        setState('loading', 'حالة البث: جارٍ التحميل — ' +
          (reason === 'timeout'
            ? 'تأخر مصدر البث الأول عن الاستجابة، فنجرّب المصدر البديل الآن تلقائياً...'
            : 'تعذر الاتصال بمصدر البث الأول، فنجرّب المصدر البديل الآن تلقائياً...'));
        audio.src = RADIO_SOURCES[sourceIdx];
        audio.load();
        tryPlay();
        return;
      }
      wantPlay = false;
      attempt++;
      try { audio.pause(); } catch (e) { /* ignore */ }
      playBtn.textContent = '▶ تشغيل البث المباشر';
      retryBtn.hidden = false;
      status.setAttribute('data-radio-state', 'error');
      status.innerHTML = '<span class="error">حالة البث: خطأ — تعذر تشغيل البث داخل المنصة ' +
        'من مصدريه' + (reason === 'timeout' ? ' بعد مهلة التحميل' : '') +
        '، غالباً لانقطاع الاتصال أو بطئه أو حجب شبكتك لخوادم البث. ' +
        'تأكد من اتصالك وارفع مستوى صوت الإذاعة بالأعلى ثم اضغط «إعادة المحاولة»، ' +
        'أو افتح «التطبيق الرسمي لإذاعة القرآن الكريم من القاهرة» أو ' +
        '«صفحة استماع بديلة للبث» بالأسفل.</span>';
    }
    function tryPlay() {
      var my = ++attempt;
      setState('loading', 'حالة البث: جارٍ التحميل — نتصل ببث إذاعة القرآن الكريم ' +
        'من القاهرة، وقد يستغرق بدء الصوت لحظات بحسب اتصالك...');
      startLoadTimer(my);
      var pr = audio.play();
      if (pr && pr.catch) pr.catch(function (err) {
        if (my !== attempt) return;
        if (err && err.name === 'AbortError') return;
        fail('error');
      });
    }
    function stopRadio(text) {
      wantPlay = false; attempt++; clearLoadTimer();
      try { audio.pause(); } catch (e) { /* ignore */ }
      playBtn.textContent = '▶ تشغيل البث المباشر';
      setState('stopped', text);
    }
    playBtn.onclick = function () {
      if (wantPlay && !audio.paused) {
        stopRadio('حالة البث: متوقف مؤقتاً — اضغط «تشغيل البث المباشر» للاستئناف.');
        return;
      }
      if (wantPlay) { /* ضغط أثناء التحميل: إلغاء المحاولة */
        stopRadio('حالة البث: متوقف — أُلغي الاتصال بالبث، اضغط «تشغيل البث المباشر» متى شئت.');
        return;
      }
      wantPlay = true;
      retryBtn.hidden = true;
      playBtn.textContent = '⏸ إيقاف مؤقت';
      if (!audio.getAttribute('src')) { audio.src = RADIO_SOURCES[sourceIdx]; audio.load(); }
      tryPlay();
    };
    $('radioStop').onclick = function () {
      stopRadio('حالة البث: متوقف — أُوقف البث، اضغط «تشغيل البث المباشر» للاستماع مجدداً.');
    };
    retryBtn.onclick = function () {
      sourceIdx = 0; wantPlay = true; retryBtn.hidden = true;
      playBtn.textContent = '⏸ إيقاف مؤقت';
      audio.src = RADIO_SOURCES[0]; audio.load();
      tryPlay();
    };
    audio.addEventListener('playing', function () {
      clearLoadTimer();
      retryBtn.hidden = true;
      playBtn.textContent = '⏸ إيقاف مؤقت';
      setState('playing', 'حالة البث: يُبث الآن — إذاعة القرآن الكريم من القاهرة، استماعاً مباركاً.');
    });
    audio.addEventListener('error', function () {
      if (audio.getAttribute('src') && wantPlay) fail('error');
    });
    audio.addEventListener('waiting', function () {
      if (!wantPlay) return;
      setState('loading', 'حالة البث: جارٍ التحميل — ننتظر وصول الصوت، ' +
        'وإن طال الانتظار جرّبنا المصدر البديل تلقائياً...');
      if (!loadTimer) startLoadTimer(attempt);
    });
    audio.addEventListener('stalled', function () {
      if (!wantPlay) return;
      setState('loading', 'حالة البث: جارٍ التحميل — توقف وصول بيانات البث مؤقتاً، ' +
        'وإن لم يستأنف جرّبنا المصدر البديل تلقائياً...');
      if (!loadTimer) startLoadTimer(attempt);
    });

    /* مؤقّت النوم: عدّاد ظاهر وإلغاء، ويوقف البث فعلياً عند انتهائه */
    var sleepSel = $('radioSleep'), sleepStatus = $('radioSleepStatus'), sleepCancel = $('radioSleepCancel');
    function fmtCountdown(ms) {
      var total = Math.max(0, Math.ceil(ms / 1000));
      var m = Math.floor(total / 60), s = total % 60;
      return arDigits(m + ':' + String(s).padStart(2, '0'));
    }
    function sleepTick() {
      var remain = sleepTimer.endsAt - Date.now();
      if (remain <= 0) {
        clearSleepTimer();
        sleepSel.value = '0'; sleepCancel.hidden = true;
        wantPlay = false; attempt++; clearLoadTimer();
        try { audio.pause(); } catch (e) { /* ignore */ }
        playBtn.textContent = '▶ تشغيل البث المباشر';
        setState('stopped', 'حالة البث: متوقف — أوقف مؤقّت النوم البث بعد انتهاء المدة ' +
          'المختارة، اضغط «تشغيل البث المباشر» متى أردت الاستئناف.');
        sleepStatus.textContent = 'انتهى مؤقّت النوم وأُوقف البث.';
        return;
      }
      sleepStatus.textContent = 'مؤقّت النوم يعمل: سيُوقف البث بعد ' + fmtCountdown(remain) + '.';
    }
    function setSleep(minutes) {
      clearSleepTimer();
      if (!minutes) {
        sleepCancel.hidden = true;
        sleepStatus.textContent = 'مؤقّت النوم متوقف — لن يُوقف البث تلقائياً.';
        return;
      }
      sleepTimer.endsAt = Date.now() + minutes * 60 * 1000;
      sleepCancel.hidden = false;
      sleepTick();
      sleepTimer.interval = setInterval(sleepTick, 500);
    }
    sleepSel.addEventListener('change', function () { setSleep(parseInt(this.value, 10) || 0); });
    sleepCancel.onclick = function () {
      sleepSel.value = '0'; setSleep(0);
      sleepStatus.textContent = 'أُلغي مؤقّت النوم — لن يُوقف البث تلقائياً.';
    };
    $('radioShare').onclick = function () { shareSection('radio', $('radioShareStatus')); };
  }

  /* ================= المصحف المعلم ================= */
  var TEACHER_KEY = 'nurquiz-mushaf-teacher';
  var PROGRESS_KEY = 'nurquiz-mushaf-progress';   /* آخر قارئ وسورة ونطاق وآخر آية وصل إليها */
  var BOOKMARKS_KEY = 'nurquiz-mushaf-bookmarks'; /* علامات مرجعية للآيات */
  var state = null; /* {label, key, ayahs:[{surah,surahName,n,g,text,tafsir}]} */
  var currentIdx = 0;      /* الآية الجارية/المختارة داخل state.ayahs */
  var tafsirOpen = false, tafsirToken = 0;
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
  function timesLabel(n) {
    n = Number(n);
    if (n === 1) return 'مرة واحدة';
    if (n === 2) return 'مرتين';
    if (n >= 3 && n <= 10) return num(n) + ' مرات';
    return num(n) + ' مرة';
  }
  function repeatLabel() {
    var r = repeatRounds();
    if (r === Infinity) return 'تكرار مستمر حتى توقفه';
    return timesLabel(r);
  }
  function roundText() {
    return 'التكرار ' + num(play.round) + (play.rounds === Infinity ? ' (مستمر)' : ' من ' + num(play.rounds));
  }
  function ayahCountLabel(n) {
    if (n === 1) return 'آية واحدة';
    if (n === 2) return 'آيتان';
    if (n >= 3 && n <= 10) return num(n) + ' آيات';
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
    $('mBoundsHint').textContent = 'سورة ' + plainName(meta[1]) + ' عدد آياتها ' +
      ayahCountLabel(count) + ' — اختر من ١ إلى ' + num(count) + '.';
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
    currentIdx = 0;
    /* نص الآية يُعرض كما ورد بالرسم العثماني تماماً؛ esc للحماية فقط ولا يغيّر النص */
    $('mBox').innerHTML = '<h3 class="qa-ayahs-title">' + esc(state.label) + '</h3>' +
      '<div class="qa-quran-box" id="mQuranBox"><p class="qa-quran-text">' +
      state.ayahs.map(function (a, i) {
        return '<span class="qa-ayah" id="mAyah' + i + '" data-ayah-idx="' + i + '"' +
          ' title="اضغط لاختيار هذه الآية للتفسير أو العلامة المرجعية" style="cursor:pointer">' + esc(a.text) +
          ' <span class="qa-anum">﴿' + num(a.n) + '﴾</span></span>';
      }).join(' ') + '</p></div>' +
      '<p class="muted">النص بالرسم العثماني من api.alquran.cloud دون تغيير. ' +
      'استمع وردّد مع القارئ، ثم أخفِ النص من خطوة التسميع وسمّع من حفظك. ' +
      'واضغط أي آية لاختيارها لعرض تفسيرها الميسر أو حفظ علامة عندها.</p>';
    Array.prototype.forEach.call($('mBox').querySelectorAll('[data-ayah-idx]'), function (el) {
      el.addEventListener('click', function () { selectAyah(parseInt(el.getAttribute('data-ayah-idx'), 10)); });
    });
    if (tafsirOpen) updateTafsir();
  }
  function currentAyah() { return state && state.ayahs[currentIdx] ? state.ayahs[currentIdx] : null; }
  function ayahRefLabel(a) {
    return plainName(a.surahName || ('سورة ' + a.surah)) + ' ﴿' + num(a.n) + '﴾';
  }
  function selectAyah(i) {
    if (!state || isNaN(i) || i < 0 || i >= state.ayahs.length) return;
    currentIdx = i;
    highlight(i, false);
    var st = $('mBookmarkStatus');
    if (st) st.textContent = 'الآية المختارة الآن: ' + ayahRefLabel(state.ayahs[i]) +
      ' — يمكنك عرض تفسيرها الميسر أو حفظ علامة مرجعية عندها.';
    if (tafsirOpen) updateTafsir();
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
    var seg = SEGMENT_RECITERS[folder];
    var sources = [seg ? seg.server + pad(a.surah) + '.mp3'
      : 'https://everyayah.com/data/' + folder + '/' + pad(a.surah) + pad(a.n) + '.mp3'];
    if (a.g) {
      var edition = EDITIONS[folder] || '128/ar.alafasy';
      sources.push('https://cdn.islamic.network/quran/audio/' + edition + '/' + a.g + '.mp3');
    }
    return sources;
  }
  function highlight(idx, scroll) {
    if (!state) return;
    state.ayahs.forEach(function (a, i) {
      var el = $('mAyah' + i); if (el) el.classList.toggle('playing', i === idx);
    });
    var cur = $('mAyah' + idx);
    if (scroll !== false && cur && cur.scrollIntoView) cur.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function trySource() {
    var a = state.ayahs[play.idx], audio = $('mAudio'), sources = audioSources(a);
    var seg = play.sourceIdx === 0 ? SEGMENT_RECITERS[$('mReciter').value] : null;
    play.segmentEnd = null;
    var attempt = ++play.attempt;
    function begin(startAt, endAt) {
      if (attempt !== play.attempt || !play.playing || play.paused) return;
      var src = sources[Math.min(play.sourceIdx, sources.length - 1)];
      if (audio.getAttribute('src') !== src) audio.src = src;
      audio.playbackRate = parseFloat($('mSpeed').value) || 1;
      play.segmentEnd = endAt || null;
      function seekAndPlay() {
        if (attempt !== play.attempt) return;
        if (startAt != null) { try { audio.currentTime = startAt; } catch (e) { /* ignore */ } }
        var pr = audio.play();
        if (pr && pr.catch) pr.catch(function (err) {
          if (err && err.name === 'AbortError') return;
          audioFailed(attempt);
        });
      }
      if (startAt != null) {
        audio.addEventListener('loadedmetadata', function () {
          if (attempt === play.attempt && Math.abs(audio.currentTime - startAt) > 0.5) {
            try { audio.currentTime = startAt; } catch (e) { /* ignore */ }
          }
        }, { once: true });
      }
      seekAndPlay();
    }
    if (!seg) { begin(null, null); return; }
    /* قارئ MP3Quran: جلب توقيت آيات السورة (محفوظ مؤقتاً) وتشغيل مقطع الآية وحده */
    var cacheKey = seg.read + ':' + a.surah;
    if (!timingCache[cacheKey]) {
      timingCache[cacheKey] = fetch('https://mp3quran.net/api/v3/ayat_timing?surah=' +
        a.surah + '&read=' + seg.read).then(function (r) {
        if (!r.ok) throw new Error('http ' + r.status);
        return r.json();
      });
    }
    timingCache[cacheKey].then(function (list) {
      var t = (list || []).filter(function (x) { return Number(x.ayah) === a.n; })[0];
      if (!t) { delete timingCache[cacheKey]; audioFailed(attempt); return; }
      begin(t.start_time / 1000, t.end_time / 1000);
    }).catch(function () { delete timingCache[cacheKey]; audioFailed(attempt); });
  }
  function ayahFinished() {
    if (!play.playing || play.paused || !state) return;
    play.segmentEnd = null;
    var gap = (parseFloat($('mGap').value) || 0) * 1000;
    play.idx++;
    if (gap > 0 && play.idx < state.ayahs.length) {
      $('mPlayStatus').textContent = 'فاصل ' + num($('mGap').value) + ' ثوانٍ — ردّد الآية من حفظك...';
      play.timer = setTimeout(playCurrent, gap);
    } else playCurrent();
  }
  function stopPlay(msg, showRetry) {
    play.playing = false; play.paused = false; play.attempt++; play.segmentEnd = null;
    if (play.timer) { clearTimeout(play.timer); play.timer = null; }
    var retry = $('mRetry'); if (retry) retry.hidden = !showRetry;
    var audio = $('mAudio');
    if (audio) { audio.pause(); audio.removeAttribute('src'); audio.load(); }
    if (state) state.ayahs.forEach(function (a, i) {
      var el = $('mAyah' + i); if (el) el.classList.remove('playing');
    });
    if (msg && $('mPlayStatus')) $('mPlayStatus').textContent = msg;
  }

  /* ---------- حفظ آخر موضع والاستئناف منه ---------- */
  function reciterNameOf(folder) {
    var r = RECITERS.filter(function (x) { return x[1] === folder; })[0];
    return r ? r[0] : '';
  }
  function readProgress() {
    var p = lsGet(PROGRESS_KEY, null);
    if (!p || !p.reciter || !reciterNameOf(p.reciter)) return null;
    if (!SURAHS[(parseInt(p.surah, 10) || 0) - 1] && p.mode !== 'juz') return null;
    return p;
  }
  function saveProgress() {
    var a = currentAyah();
    if (!a || !$('mReciter')) return;
    lsSet(PROGRESS_KEY, {
      reciter: $('mReciter').value, mode: $('mMode').value,
      surah: $('mSurah').value, from: $('mFrom').value, to: $('mTo').value,
      juz: $('mJuz').value, repeat: $('mRepeat').value,
      gap: $('mGap').value, speed: $('mSpeed').value,
      idx: currentIdx, ayahSurah: a.surah, ayahN: a.n, ayahG: a.g || null,
      surahName: a.surahName || '', label: state.label, ts: Date.now()
    });
    renderResume();
  }
  function renderResume() {
    var wrap = $('mResumeWrap'); if (!wrap) return;
    var p = readProgress();
    if (!p) { wrap.hidden = true; return; }
    var where = p.mode === 'juz'
      ? 'الجزء ' + num(p.juz) + ' — ' + plainName(p.surahName || '') + ' الآية ' + num(p.ayahN)
      : 'سورة ' + plainName((SURAHS[parseInt(p.surah, 10) - 1] || [])[1] || '') +
        ' من الآية ' + num(p.from) + ' إلى الآية ' + num(p.to) + '، وآخر آية وصلت إليها ' + num(p.ayahN);
    $('mResumeText').textContent = 'حفظ المتابعة على جهازك: ' + where + ' بصوت ' + reciterNameOf(p.reciter) + '.';
    wrap.hidden = false;
  }
  /* تطبيق إعدادات محفوظة/علامة على عناصر الاختيار دون تشغيل تلقائي */
  function applySettings(s) {
    if (!s) return;
    if (s.reciter && reciterNameOf(s.reciter)) $('mReciter').value = s.reciter;
    if (s.mode) $('mMode').value = s.mode;
    if (s.surah && SURAHS[parseInt(s.surah, 10) - 1]) $('mSurah').value = String(s.surah);
    /* dataset.want لما تتغير السورة وعدد آياتها، والقيمة المباشرة لما تكون القائمة ممتلئة أصلاً */
    if (s.from) { $('mFrom').dataset.want = String(s.from); $('mFrom').value = String(s.from); }
    if (s.to) { $('mTo').dataset.want = String(s.to); $('mTo').value = String(s.to); }
    if (s.juz) $('mJuz').value = String(s.juz);
    if (s.repeat !== undefined && s.repeat !== null && s.repeat !== '') {
      $('mRepeat').value = String(s.repeat);
      var sel = $('mRepeatSel');
      if (Array.prototype.some.call(sel.options, function (o) { return o.value === String(s.repeat); })) {
        sel.value = String(s.repeat); $('mRepeatCustomWrap').hidden = true;
      } else { sel.value = 'custom'; $('mRepeatCustomWrap').hidden = false; }
    }
    if (s.gap) $('mGap').value = String(s.gap);
    if (s.speed) $('mSpeed').value = String(s.speed);
    var juz = $('mMode').value === 'juz';
    $('mSurahWrap').hidden = juz; $('mFromWrap').hidden = juz;
    $('mToWrap').hidden = juz; $('mJuzWrap').hidden = !juz;
    prevSurah = parseInt($('mSurah').value, 10) || prevSurah;
    teacherSync('restore');
  }
  function findAyahIdx(surah, n, fallbackIdx) {
    if (!state) return 0;
    for (var i = 0; i < state.ayahs.length; i++)
      if (state.ayahs[i].surah === Number(surah) && state.ayahs[i].n === Number(n)) return i;
    return Math.max(0, Math.min(state.ayahs.length - 1, parseInt(fallbackIdx, 10) || 0));
  }
  function loadThenPlay(startIdx, statusMsg) {
    function go() {
      var idx = typeof startIdx === 'function' ? startIdx() : (startIdx || 0);
      startPlay(idx);
      if (statusMsg) $('mPlayStatus').textContent = statusMsg;
    }
    if (state && state.ayahs.length && state.key === currentKey()) { go(); return; }
    $('mPlayStatus').textContent = 'جارٍ تجهيز الآيات ثم بدء التلاوة...';
    loadAyahs(go);
  }

  /* ---------- العلامات المرجعية للآيات ---------- */
  function readBookmarks() {
    var list = lsGet(BOOKMARKS_KEY, []);
    if (!Array.isArray(list)) return [];
    return list.filter(function (b) {
      return b && SURAHS[(parseInt(b.surah, 10) || 0) - 1] && parseInt(b.n, 10) >= 1;
    });
  }
  function renderBookmarks() {
    var box = $('mBookmarkList'); if (!box) return;
    var list = readBookmarks();
    var empty = $('mBookmarkEmpty'); if (empty) empty.hidden = list.length > 0;
    box.innerHTML = list.map(function (b) {
      return '<div style="' + QA_BM_ITEM + '">' +
        '<span style="flex:1 1 220px;font-weight:bold;color:var(--emerald-deep)">' +
        esc(plainName(b.surahName || ('سورة ' + b.surah))) + ' ﴿' + num(b.n) + '﴾' +
        (b.reciterName ? ' — ' + esc(b.reciterName) : '') + '</span>' +
        '<button type="button" class="btn small" data-bm-play="' + esc(b.id) + '">انتقال وتشغيل</button>' +
        '<button type="button" class="btn small danger" data-bm-del="' + esc(b.id) + '">حذف العلامة</button></div>';
    }).join('');
    Array.prototype.forEach.call(box.querySelectorAll('[data-bm-play]'), function (btn) {
      btn.onclick = function () {
        var b = readBookmarks().filter(function (x) { return String(x.id) === btn.getAttribute('data-bm-play'); })[0];
        if (!b) return;
        applySettings({ reciter: b.reciter, mode: 'surah', surah: b.surah,
          from: b.n, to: Math.max(Number(b.n), Number(b.to) || Number(b.n)) });
        loadThenPlay(0, 'بدأت التلاوة من علامتك: ' + plainName(b.surahName || '') +
          ' ﴿' + num(b.n) + '﴾ بصوت ' + (b.reciterName || reciterNameOf(b.reciter)) + '.');
      };
    });
    Array.prototype.forEach.call(box.querySelectorAll('[data-bm-del]'), function (btn) {
      btn.onclick = function () {
        var id = btn.getAttribute('data-bm-del');
        var gone = readBookmarks().filter(function (x) { return String(x.id) === id; })[0];
        lsSet(BOOKMARKS_KEY, readBookmarks().filter(function (x) { return String(x.id) !== id; }));
        renderBookmarks();
        $('mBookmarkStatus').textContent = gone
          ? 'حُذفت علامة ' + plainName(gone.surahName || '') + ' ﴿' + num(gone.n) + '﴾.'
          : 'حُذفت العلامة.';
      };
    });
  }
  function addBookmark() {
    var a = currentAyah(), st = $('mBookmarkStatus');
    if (!a) { if (st) st.textContent = 'اعرض الآيات أو شغّل التلاوة أولاً، ثم احفظ علامة عند الآية الجارية.'; return; }
    var reciter = $('mReciter').value;
    var item = {
      id: a.surah + ':' + a.n + ':' + reciter,
      surah: a.surah, surahName: a.surahName || '', n: a.n, g: a.g || null,
      reciter: reciter, reciterName: reciterNameOf(reciter),
      from: parseInt($('mFrom').value, 10) || a.n,
      to: parseInt($('mTo').value, 10) || a.n,
      ts: Date.now()
    };
    var list = readBookmarks().filter(function (b) { return String(b.id) !== item.id; });
    list.unshift(item);
    lsSet(BOOKMARKS_KEY, list);
    renderBookmarks();
    if (st) st.textContent = 'حُفظت علامة مرجعية عند ' + ayahRefLabel(a) + ' بصوت ' + item.reciterName +
      ' على جهازك — تجدها في قائمة العلامات بالأسفل.';
  }

  /* ---------- التفسير الميسر للآية الجارية (من المصدر الحالي نفسه) ----------
     المصدر: «التفسير الميسر» عبر api.alquran.cloud (Islamic Network) طبعة ar.muyassar،
     وهو ما تُجلب به الآيات أصلاً في هذا الملف؛ يُعرض كما ورد دون تغيير،
     والجلب عند الحاجة فقط وبشكل غير حاجب فلا يبطئ التشغيل. */
  function updateTafsir() {
    var box = $('mTafsirBox'); if (!box || !tafsirOpen) return;
    box.hidden = false;
    var a = currentAyah(), title = $('mTafsirTitle'), text = $('mTafsirText');
    if (!a) {
      title.textContent = 'التفسير الميسر';
      text.textContent = 'اعرض الآيات أو شغّل التلاوة أولاً، ثم أظهر تفسير الآية الجارية هنا.';
      return;
    }
    title.textContent = 'التفسير الميسر — ' + ayahRefLabel(a);
    if (a.tafsir) { text.textContent = a.tafsir; return; }
    text.textContent = 'جارٍ جلب التفسير الميسر لهذه الآية من المصدر دون إيقاف التلاوة...';
    var token = ++tafsirToken, ref = a.g ? a.g : (a.surah + ':' + a.n);
    fetchJson('https://api.alquran.cloud/v1/ayah/' + ref + '/ar.muyassar').then(function (d) {
      if (token !== tafsirToken || currentAyah() !== a || !tafsirOpen) return;
      if (d && d.text) { a.tafsir = d.text; text.textContent = d.text; }
      else text.textContent = 'تعذر إظهار التفسير الميسر لهذه الآية الآن من مصدره (api.alquran.cloud) — التلاوة مستمرة، وحاول مجدداً بعد التأكد من اتصالك.';
    }).catch(function () {
      if (token !== tafsirToken || currentAyah() !== a || !tafsirOpen) return;
      text.textContent = 'تعذر جلب التفسير الميسر لهذه الآية من مصدره (api.alquran.cloud) — غالباً لانقطاع الاتصال أو حجب الشبكة. التلاوة مستمرة، وحاول مجدداً بعد التأكد من اتصالك.';
    });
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
    currentIdx = play.idx;
    highlight(play.idx);
    saveProgress();               /* آخر آية وصل إليها تُحفظ للاستئناف عند العودة */
    if (tafsirOpen) updateTafsir();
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
  function startPlay(startIdx) {
    stopPlay('');
    var idx = Math.max(0, Math.min(state.ayahs.length - 1, parseInt(startIdx, 10) || 0));
    play = { playing: true, paused: false, idx: idx, round: 1, failures: 0, roundFailures: 0,
      attempt: 0, sourceIdx: 0, rounds: repeatRounds(), timer: null };
    $('mPlayStatus').textContent = 'بدأت التلاوة: ' + state.label + ' — التكرار: ' + repeatLabel() + '.';
    playCurrent();
  }

  function viewMushaf(app) {
    stopAll();
    tafsirOpen = false; tafsirToken++;
    app.innerHTML = crossLinksHTML('mushaf') +
      '<div class="qa-plain">' +
      '<section class="qa-plain-head">' +
      '<h2>المصحف المعلم</h2>' +
      '<p>استمع وكرّر آيةً آية: ١) اختر الشيخ، ٢) اختر السورة، ٣) اختر الآيات من/إلى، ' +
      '٤) اختر عدد مرات التكرار، ثم اضغط «تشغيل التلاوة والتكرار». ' +
      'تُظلَّل الآية الجارية، ويُحفظ اختيارك وآخر آية على جهازك.</p></section>' +

      '<section class="qa-panel" aria-label="اختيار تلاوة المصحف المعلم">' +
      '<div class="qa-sel-head"><h3>اختر تلاوتك في أربع خطوات</h3>' +
      '<p>الشيخ ← السورة ← الآيات ← عدد مرات التكرار</p></div>' +
      '<div class="qa-steps">' +

      '<div class="qa-step"><div class="qa-step-head"><span class="qa-step-num">١</span>' +
      '<span class="qa-step-title">اختيار الشيخ</span></div>' +
      '<div class="field"><label for="mReciter">الشيخ / خيار التلاوة (٥٠ خياراً)</label><select id="mReciter"></select></div>' +
      '<p class="qa-hint" id="mReciterCount">خمسون خيار تلاوة في قائمة واحدة</p></div>' +

      '<div class="qa-step"><div class="qa-step-head"><span class="qa-step-num">٢</span>' +
      '<span class="qa-step-title">اختيار السورة</span></div>' +
      '<div id="mSurahWrap"><div class="field"><label for="mSurah">السورة (114)</label><select id="mSurah"></select></div>' +
      '<p class="qa-hint">السور الـ114 مرقمة من 1 الفاتحة إلى 114 الناس، وبجانب كل سورة عدد آياتها</p></div>' +
      '<div id="mJuzWrap" hidden><div class="field"><label for="mJuz">الجزء</label><select id="mJuz"></select></div></div>' +
      '<div class="field"><label for="mMode">طريقة الاختيار</label>' +
      '<select id="mMode"><option value="surah">سورة ومن آية إلى آية</option>' +
      '<option value="juz">جزء كامل</option></select></div></div>' +

      '<div class="qa-step"><div class="qa-step-head"><span class="qa-step-num">٣</span>' +
      '<span class="qa-step-title">اختيار الآيات</span></div>' +
      '<div class="qa-range">' +
      '<div class="field" id="mFromWrap"><label for="mFrom">من الآية</label><select id="mFrom"></select></div>' +
      '<span class="qa-range-sep" aria-hidden="true">←</span>' +
      '<div class="field" id="mToWrap"><label for="mTo">إلى الآية</label><select id="mTo"></select></div></div>' +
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
      '<div class="qa-summary" id="mResumeWrap" style="margin-top:10px" hidden>' +
      '<p id="mResumeText" style="margin:0;text-align:center"></p>' +
      '<div class="qa-play-row" style="margin-top:8px">' +
      '<button type="button" class="btn primary qa-big" id="mResume">متابعة من حيث توقفت</button>' +
      '<button type="button" class="btn qa-big" id="mResumeClear">حذف حفظ المتابعة</button>' +
      '</div></div>' +
      '<div class="qa-play-row">' +
      '<button type="button" class="btn primary qa-big" id="mPlay">▶ تشغيل التلاوة والتكرار</button>' +
      '<button type="button" class="btn qa-big" id="mLoad">اعرض الآيات أولاً</button>' +
      '<button type="button" class="btn qa-big" id="mPause">إيقاف مؤقت / استئناف</button>' +
      '<button type="button" class="btn danger qa-big" id="mStop">إيقاف نهائي</button>' +
      '<button type="button" class="btn qa-big" id="mRetry" hidden>إعادة محاولة تشغيل الصوت</button>' +
      '</div>' +
      '<p class="qa-status" id="mPlayStatus" aria-live="polite"></p>' +
      '<div class="qa-play-row" style="margin-top:10px">' +
      '<button type="button" class="btn qa-big" id="mTafsirToggle" aria-expanded="false" aria-controls="mTafsirBox">إظهار التفسير الميسر للآية الجارية</button>' +
      '<button type="button" class="btn qa-big" id="mBookmarkAdd">حفظ علامة عند الآية الجارية</button>' +
      '<button type="button" class="btn qa-big" id="mShare">مشاركة المصحف المعلم</button>' +
      '</div>' +
      '<p class="qa-status" id="mShareStatus" aria-live="polite"></p>' +
      '<div id="mTafsirBox" style="' + QA_TAFSIR_BOX + '" hidden>' +
      '<p id="mTafsirTitle" style="' + QA_CENTER_TITLE + '">التفسير الميسر</p>' +
      '<p id="mTafsirText" style="margin:0;text-align:justify;text-align-last:right"></p>' +
      '<p class="muted" style="margin:8px 0 0;text-align:center">المصدر: «التفسير الميسر» عبر ' +
      '<a href="https://api.alquran.cloud" target="_blank" rel="noopener" dir="ltr">api.alquran.cloud</a> ' +
      '(Islamic Network، طبعة ar.muyassar) — يُعرض كما ورد من المصدر دون تغيير.</p></div>' +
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
      '<div style="margin-top:14px">' +
      '<p style="' + QA_CENTER_TITLE + '">العلامات المرجعية للآيات</p>' +
      '<p class="qa-hint" id="mBookmarkEmpty" style="text-align:center;text-align-last:center">لا علامات محفوظة بعد — ' +
      'شغّل التلاوة أو اضغط آية لاختيارها، ثم اضغط «حفظ علامة عند الآية الجارية».</p>' +
      '<div id="mBookmarkList" style="display:grid;gap:8px"></div>' +
      '<p class="qa-status" id="mBookmarkStatus" aria-live="polite"></p></div>' +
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
      'مصدر Islamic Network البديل تلقائياً، وقراء MP3Quran بتوقيتات آياتهم الرسمية.</p></div>';

    /* تعبئة القوائم */
    $('mSurah').innerHTML = SURAHS.map(function (s) {
      return '<option value="' + s[0] + '"' + (s[0] === 112 ? ' selected' : '') + '>' +
        num(s[0]) + '. سورة ' + esc(plainName(s[1])) + ' (' + ayahCountLabel(s[2]) + ')</option>';
    }).join('');
    $('mJuz').innerHTML = Array.from({ length: 30 }, function (_, i) {
      return '<option value="' + (i + 1) + '">الجزء ' + num(i + 1) + '</option>';
    }).join('');
    $('mReciter').innerHTML = RECITERS.map(function (r) {
      return '<option value="' + esc(r[1]) + '">' + esc(r[0]) + '</option>';
    }).join('');
    $('mReciterCount').textContent = 'خمسون خيار تلاوة في قائمة واحدة — اختر الشيخ';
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
    $('mReciter').addEventListener('change', function () { teacherSync('reciter'); });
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

    /* المتابعة والعلامات والتفسير والمشاركة */
    renderResume();
    renderBookmarks();
    $('mResume').onclick = function () {
      var p = readProgress();
      if (!p) { renderResume(); return; }
      applySettings(p);
      loadThenPlay(function () { return findAyahIdx(p.ayahSurah, p.ayahN, p.idx); },
        'استُؤنفت التلاوة من حيث توقفت: ' + plainName(p.surahName || '') + ' ﴿' + num(p.ayahN) +
        '﴾ بصوت ' + reciterNameOf(p.reciter) + '.');
    };
    $('mResumeClear').onclick = function () {
      lsRemove(PROGRESS_KEY); renderResume();
      $('mPlayStatus').textContent = 'حُذف حفظ المتابعة من جهازك.';
    };
    $('mBookmarkAdd').onclick = addBookmark;
    $('mTafsirToggle').onclick = function () {
      tafsirOpen = !tafsirOpen;
      this.setAttribute('aria-expanded', tafsirOpen ? 'true' : 'false');
      this.textContent = tafsirOpen ? 'إخفاء التفسير الميسر' : 'إظهار التفسير الميسر للآية الجارية';
      $('mTafsirBox').hidden = !tafsirOpen;
      if (tafsirOpen) updateTafsir();
    };
    $('mShare').onclick = function () { shareSection('mushaf', $('mShareStatus')); };
    var audio = $('mAudio');
    audio.addEventListener('ended', ayahFinished);
    audio.addEventListener('timeupdate', function () {
      if (play.segmentEnd && play.playing && !play.paused &&
          audio.currentTime >= play.segmentEnd - 0.05) {
        audio.pause();
        ayahFinished();
      }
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
    _surahs: SURAHS, _audioSources: audioSources, _shareSection: shareSection,
    _radioTimeoutMs: RADIO_TIMEOUT_MS, _timesLabel: timesLabel,
    _keys: { teacher: TEACHER_KEY, progress: PROGRESS_KEY, bookmarks: BOOKMARKS_KEY },
    _sleepTimer: sleepTimer, _readProgress: readProgress, _readBookmarks: readBookmarks
  };
})();
