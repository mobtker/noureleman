/* full-i18n.js — ترجمة كل محتوى المنصة عند اختيار لغة غير العربية.
   سبب القصور السابق: الاعتماد كلياً على خدمة ترجمة آلية خارجية تُطلب
   على دفعات متسلسلة ولا يُطبَّق شيء إلا بعد انتهائها كلها، فعند بطئها
   أو حجبها (429) بقي الجسم عربياً ولم يظهر مترجماً إلا شريط التنقل
   الموسوم data-i18n. الإصلاح: قاموس مدمج إنجليزي/فرنسي لواجهة المنصة
   ومسمياتها يُطبَّق فوراً، ثم ترجمة آلية تدريجية متوازية لما تبقى
   (الأسئلة والمحتوى الطويل) تُطبَّق بعد كل دفعة، مع كاش على الجهاز
   وزر إظهار الأصل العربي وتنبيه ترجمة آلية.
   حدود بصدق: ما لا يغطيه القاموس يعتمد على خدمة الترجمة؛ إن تعذرت
   بقي عربياً ظاهراً ولا يُدّعى مترجماً. القرآن والأذكار وأسماء الله
   تبقى عربية دائماً، وترجمات المعاني في قسمها. */
(function (root) {
  'use strict';
  if (root.NourFullI18n) return;
  var document = root.document;
  var ARABIC = /[\u0600-\u06FF]/;
  var SKIP = 'script,style,noscript,textarea,[data-no-translate],' +
    '.qa-quran-text,.qa-ayah,.nm-ayah,.nt-ayah-text,.nour-tr-arabic,' +
    '.lt-adhkar-text,.mushaf-ayah,.uthmani,.asma-name,.no-translate-text,select.nour-lang-select,.mt-notice';
  var NOTICE = {
    en: ['Machine translation: questions and content are translated automatically and may err in religious terms. The Arabic original is authoritative.', 'Show Arabic original', 'Show translation'],
    fr: ['Traduction automatique : les questions et le contenu peuvent contenir des erreurs de terminologie religieuse. L’original arabe fait foi.', 'Afficher l’original arabe', 'Afficher la traduction'],
    de: ['Maschinelle Übersetzung: Fragen und Inhalte werden automatisch übersetzt und können religiöse Begriffe falsch wiedergeben. Das arabische Original ist maßgeblich.', 'Arabisches Original zeigen', 'Übersetzung zeigen'],
    tr: ['Makine çevirisi: sorular ve içerik otomatik çevrilir; dinî terimlerde hata olabilir. Arapça asıl esastır.', 'Arapça aslını göster', 'Çeviriyi göster'],
    ur: ['مشینی ترجمہ: سوالات اور مواد خودکار طور پر ترجمہ ہوتے ہیں اور شرعی اصطلاحات میں غلطی ممکن ہے۔ عربی اصل ہی معتبر ہے۔', 'عربی اصل دکھائیں', 'ترجمہ دکھائیں'],
    fa: ['ترجمه ماشینی: پرسش‌ها و محتوا خودکار ترجمه می‌شوند و ممکن است در اصطلاحات شرعی خطا داشته باشند. اصل عربی معتبر است.', 'نمایش اصل عربی', 'نمایش ترجمه'],
    es: ['Traducción automática: las preguntas y el contenido se traducen automáticamente y pueden errar en términos religiosos. El original árabe es el válido.', 'Mostrar el original árabe', 'Mostrar la traducción'],
    id: ['Terjemahan mesin: soal dan konten diterjemahkan otomatis dan dapat keliru dalam istilah keagamaan. Asli bahasa Arab adalah yang berlaku.', 'Tampilkan asli Arab', 'Tampilkan terjemahan']
  };
  var BUILTIN = {
 "en": {
  "اختبر معلوماتك": "Test Your Knowledge",
  "نور الإيمان": "Noor Al-Iman",
  "افهم، تدرّب، وارتقِ": "Understand, practise, rise",
  "· نور الإيمان والمعرفة · مركز المبتكرون للإنترنت والخدمات العلمية": "· Noor Al-Iman & Knowledge · Al-Mubtakeron Center for Internet & Scientific Services",
  "عدد الزوار:": "Visitors:",
  "الإجابات الصحيحة:": "Correct answers:",
  "عدد زوار المنصة": "Platform visitor count",
  "اللغة وعدد الزوار": "Language and visitor count",
  "التنقل الرئيسي": "Main navigation",
  "جارٍ تحميل المنصة…": "Loading the platform…",
  "تخطَّ إلى محتوى المنصة": "Skip to platform content",
  "اختبر معلوماتك — نور الإيمان والمعرفة": "Test Your Knowledge — Noor Al-Iman & Knowledge",
  "اختبر معلوماتك — نور الإيمان والمعرفة | 35 مسابقة و80,000 سؤال": "Test Your Knowledge — Noor Al-Iman & Knowledge | 35 quizzes and 80,000 questions",
  "معلومات الإعداد": "Preparation information",
  "إعداد وتصميم وترجمة المسابقات: صلاح إبراهيم غندور محمد": "Quizzes prepared, designed and translated by: Salah Ibrahim Ghandour Mohamed",
  "مركز المبتكرون للإنترنت والخدمات العلمية · عمارة 137 شارع مصطفى النحاس، الحي الثامن، مدينة نصر، القاهرة، الدور الأول علوي": "Al-Mubtakeron Center for Internet & Scientific Services · Building 137 Mostafa El-Nahas St., District 8, Nasr City, Cairo, first floor",
  "واتساب:": "WhatsApp:",
  "نتمنى لضيوف المنصة الفائدة والمتعة، ويسعدنا تلقي مقترحاتكم وتساؤلاتكم على الواتساب": "We wish our guests benefit and enjoyment, and welcome your suggestions and questions on WhatsApp",
  "تسجيل حساب جديد": "Register a new account",
  "دخول لحساب مسجل": "Sign in to a registered account",
  "ملفي": "My profile",
  "التحقق من شهادة": "Verify a certificate",
  "الخصوصية": "Privacy",
  "المصادر": "Sources",
  "عن المنصة": "About the platform",
  "مواقعنا": "Our websites",
  "روابط مواقعنا": "Our website links",
  "مركز المبتكرون": "Al-Mubtakeron Center",
  "دليل قفادة": "Gofada Directory",
  "سوق قفادة الإلكتروني": "Gofada Online Market",
  "منصة مدينة نصر": "Nasr City Platform",
  "سوق مدينة نصر الإلكتروني": "Nasr City Online Market",
  "الشهادة تعليمية محلية، وليست اعتماداً حكومياً أو أكاديمياً رسمياً.": "The certificate is a local educational one, not an official government or academic accreditation.",
  "المصادر والتراخيص": "Sources and licences",
  "© 2026 مركز المبتكرون للإنترنت والخدمات العلمية — صلاح إبراهيم غندور محمد. جميع الحقوق محفوظة.": "© 2026 Al-Mubtakeron Center for Internet & Scientific Services — Salah Ibrahim Ghandour Mohamed. All rights reserved.",
  "أخبار المنصة": "Platform news",
  "إخفاء": "Hide",
  "إخفاء الشريط الإخباري": "Hide the news ticker",
  "المسابقات:": "Quizzes:",
  "الأسئلة:": "Questions:",
  "المصاحف الثلاثة:": "The three Mushafs:",
  "المصحف المعلم ومصحف المدينة الورقي وتسميع مصحف مكة": "The Teaching Mushaf, the printed Madinah Mushaf and Makkah recitation testing",
  "المكتبة الإسلامية:": "The Islamic library:",
  "263 كتاباً مرتبة بموضوعها لطالب العلم": "263 books arranged by subject for the student of knowledge",
  "ترجمات القرآن:": "Quran translations:",
  "18 ترجمة معتمدة لمعاني القرآن بعدة لغات": "18 approved translations of the Quran's meanings in several languages",
  "أدوات طالب العلم:": "Student tools:",
  "حاسبات وتشكيل نصوص ومواريث استرشادية وأدوات برمجية": "Calculators, text vocalisation, indicative inheritance and software tools",
  "اسأل نور:": "Ask Noor:",
  "بوت يجيبك عن أقسام المنصة ويدلك عليها": "A bot that answers about the platform's sections and guides you to them",
  "إذاعة القرآن:": "Quran Radio:",
  "استمع إلى إذاعة القرآن الكريم المصرية مباشرة": "Listen live to the Egyptian Quran radio",
  "الدليل:": "Guide:",
  "دليل نصي وفيديو قصير للتعامل مع المنصة": "A text guide and short video for using the platform",
  "مقترحاتكم:": "Your suggestions:",
  "حدّد هويتك": "Identify yourself",
  "تحديد هوية المستخدم": "User identification",
  "هل تسجّل حساباً جديداً، أم تدخل لحساب مسجل سابقاً، أم تدخل كضيف؟": "Are you registering a new account, signing in to an existing one, or entering as a guest?",
  "حساب كامل ببياناتك لحفظ تقدّمك وشهاداتك برقم دولي.": "A full account with your details to save your progress and certificates with an international number.",
  "دخول لحساب مسجل سابقاً": "Sign in to an existing account",
  "ادخل ببريدك وكلمة مرور حسابك.": "Sign in with your email and account password.",
  "الدخول كضيف": "Enter as a guest",
  "جرّب جولة فوراً بلا حساب.": "Try a round right away without an account.",
  "حسابك كامل البيانات ومجهّز للحفظ في قاعدة بيانات المنصة؛ وحتى اكتمال ربطها تُحفظ بياناتك على هذا الجهاز وتُرحَّل تلقائياً. والضيف لا يحفظ ولا يفتح مستوى ولا يصدر شهادة.": "Your account is complete and ready to be saved in the platform database; until it is linked, your data is kept on this device and migrated automatically. A guest does not save progress, unlock levels or receive certificates.",
  "تقدّمك وشهاداتك محفوظة في حسابك، وتُرحَّل إلى قاعدة بيانات المنصة فور ربطها.": "Your progress and certificates are saved in your account and will be migrated to the platform database once linked.",
  "متابعة ملفي وتقدّمي": "Continue to my profile and progress",
  "ابدأ جولة الآن": "Start a round now",
  "بحث المسابقات": "Search quizzes",
  "ابحث هنا...": "Search here...",
  "بحث عن مسابقة": "Search for a quiz",
  "تصنيف المسابقات": "Quiz category",
  "فرز المسابقات": "Sort quizzes",
  "الترتيب المعتمد": "Approved order",
  "الأكثر أسئلة": "Most questions",
  "الأقل أسئلة": "Fewest questions",
  "الاسم أبجدياً": "Name alphabetically",
  "المصاحف": "Mushafs",
  "المصحف المعلم": "Teaching Mushaf",
  "استمع وكرّر آيةً آية.": "Listen and repeat ayah by ayah.",
  "مصحف المدينة الورقي": "Printed Madinah Mushaf",
  "صفحات المصحف كما في الطبعة.": "The Mushaf pages as in the printed edition.",
  "تسميع مصحف مكة": "Makkah Mushaf recitation",
  "سمّع واكشف وصحّح.": "Recite, reveal and correct.",
  "ترجمات القرآن الكريم": "Translations of the Holy Quran",
  "18 ترجمة معتمدة لمعاني القرآن.": "18 approved translations of the Quran's meanings.",
  "إذاعة القرآن": "Quran Radio",
  "استمع للبث المباشر من القاهرة.": "Listen to the live broadcast from Cairo.",
  "عن المنصة ومحتواها": "About the platform and its content",
  "مسابقة": "quiz",
  "مسابقات": "quizzes",
  "سؤال": "question",
  "أسئلة": "questions",
  "مستوى ومحطة": "levels and stations",
  "مستويات ومحطات": "levels and stations",
  "كتاباً في المكتبة": "books in the library",
  "كتب في المكتبة": "books in the library",
  "ترجمة لمعاني القرآن": "translations of the Quran's meanings",
  "ترجمات لمعاني القرآن": "translations of the Quran's meanings",
  "المسابقات": "Quizzes",
  "المكتبة": "Library",
  "263 كتاباً مرتباً بموضوعه.": "263 books arranged by subject.",
  "الأدوات": "Tools",
  "أدوات طالب العلم: أذكار وقبلة وحاسبات وتشكيل.": "Student tools: adhkar, qibla, calculators and vocalisation.",
  "اسأل نور": "Ask Noor",
  "بوت يجيبك عن أقسام المنصة وخطواتها.": "A bot that answers about the platform's sections and steps.",
  "الدليل": "Guide",
  "خطوات قصيرة وفيديو تعريفي بالمنصة.": "Short steps and an introductory video about the platform.",
  "المسار الأنسب": "The most suitable path",
  "اختر هدفك وفئتك ووقتك.": "Choose your goal, group and time.",
  "الهدف": "Goal",
  "حفظ القرآن ومراجعته": "Memorising and reviewing the Quran",
  "الحديث والسيرة والأذكار": "Hadith, Seerah and adhkar",
  "اللغة العربية وقواعدها": "Arabic language and grammar",
  "اللغة الإنجليزية وقواعدها": "English language and grammar",
  "تعليم الأطفال": "Teaching children",
  "معرفة عامة وثقافة": "General knowledge and culture",
  "تنمية الذكاء والحساب الذهني": "Intelligence and mental maths",
  "الفئة": "Group",
  "كبير": "Adult",
  "شاب": "Youth",
  "طفل": "Child",
  "الوقت المتاح": "Available time",
  "نحو ٥ دقائق": "About 5 minutes",
  "نحو ١٠ دقائق": "About 10 minutes",
  "نحو ٢٠ دقيقة": "About 20 minutes",
  "نحو 5 دقائق": "About 5 minutes",
  "نحو 10 دقائق": "About 10 minutes",
  "نحو 20 دقيقة": "About 20 minutes",
  "اقترح المسار": "Suggest the path",
  "مسارك المقترح:": "Your suggested path:",
  "ابدأ التدريب": "Start training",
  "لا اقتراح متاحاً الآن؛ اختر من بطاقات المسابقات أسفل.": "No suggestion available now; choose from the quiz cards below.",
  "لا توجد مسابقات مطابقة للبحث. جرّب كلمة أخرى أو تصنيفاً مختلفاً.": "No quizzes match your search. Try another word or a different category.",
  "الكل": "All",
  "قرآن وعلوم شرعية": "Quran & Islamic Sciences",
  "سيرة وقصص": "Seerah & Stories",
  "لغات للكبار": "Languages for Adults",
  "لغة ومعرفة": "Language & Knowledge",
  "تاريخ وجغرافيا": "History & Geography",
  "علوم وحياة": "Science & Life",
  "ذكاء": "Intelligence",
  "أطفال": "Children",
  "مسابقة القرآن الكريم": "Holy Quran Quiz",
  "مسابقة الحديث النبوي": "Prophetic Hadith Quiz",
  "مسابقة السيرة النبوية": "Prophetic Seerah Quiz",
  "مسابقة الفقه الإسلامي": "Islamic Fiqh Quiz",
  "مسابقة أحكام التجويد": "Tajweed Rules Quiz",
  "مسابقة متشابهات القرآن الكريم": "Similar Verses of the Quran Quiz",
  "مسابقة فهم القرآن والتدبر": "Understanding & Reflecting on the Quran Quiz",
  "مسابقة سيرة وقصص الأنبياء والمرسلين": "Lives & Stories of the Prophets Quiz",
  "مسابقة سيرة وقصص الصحابة والتابعين": "Lives & Stories of the Companions Quiz",
  "مسابقة سيرة العلماء والمحدثين": "Lives of Scholars & Hadith Masters Quiz",
  "مسابقة قصص الناجحين": "Stories of the Successful Quiz",
  "مسابقة قواعد اللغة العربية": "Arabic Grammar Quiz",
  "مسابقة روائع اللغة العربية": "Masterpieces of Arabic Quiz",
  "مسابقة اللغة الإنجليزية للكبار": "English for Adults Quiz",
  "قواعد اللغة الإنجليزية للكبار": "English Grammar for Adults",
  "قواعد اللغة العربية شرحاً وتدريباً": "Arabic Grammar: Explanation & Training",
  "مسابقة المعلومات العامة": "General Knowledge Quiz",
  "مسابقة حكم وأمثال": "Wisdom & Proverbs Quiz",
  "ماذا تفعل لو كنت مكاني؟": "What Would You Do in My Place?",
  "مسابقة التاريخ والحضارة الإسلامية": "Islamic History & Civilisation Quiz",
  "مسابقة جغرافيا العالم ومعالمه": "World Geography & Landmarks Quiz",
  "مسابقة العلوم والاكتشافات": "Science & Discoveries Quiz",
  "مسابقة التقنية والذكاء الاصطناعي": "Technology & Artificial Intelligence Quiz",
  "مسابقة الصحة والغذاء": "Health & Food Quiz",
  "مسابقة تنمية الذكاء للكبار": "Intelligence Development for Adults Quiz",
  "مسابقة تنمية الذكاء للشباب": "Intelligence Development for Youth Quiz",
  "مسابقة الرياضيات الذهنية": "Mental Maths Quiz",
  "مسابقة تنمية الذكاء للأطفال": "Intelligence Development for Children Quiz",
  "مسابقة العربية للأطفال": "Arabic for Children Quiz",
  "مسابقة الإنجليزية للأطفال": "English for Children Quiz",
  "مسابقة الأرقام للأطفال": "Numbers for Children Quiz",
  "أسماء الله الحسنى شرحاً وتدريباً": "Allah's Beautiful Names: Explanation & Training",
  "الأذكار والأدعية المأثورة": "Authentic Adhkar & Supplications",
  "معالم ومدن إسلامية": "Islamic Landmarks & Cities",
  "مسابقة الكمبيوتر والإنترنت": "Computer & Internet Quiz",
  "جديد": "New",
  "شرح وتدريب": "Explanation & training",
  "اختبار مباشر": "Direct test",
  "ابدأ المسابقة": "Start the quiz",
  "ابدأ الجولة": "Start the round",
  "العب من جديد": "Play again",
  "الشرح ثم الجولة": "Explanation then round",
  "الشرح واللعب من جديد": "Explanation and play again",
  "مستوى مقفل": "Locked level",
  "شرح وتدريب: اقرأ دروس القاعدة أولاً، ثم أجب؛ ويمكنك مراجعة الشرح أثناء الجولة.": "Explanation & training: read the rule lessons first, then answer; you can review the explanation during the round.",
  "المسابقة غير موجودة.": "The quiz does not exist.",
  "مراجعة أخطائي": "Review my mistakes",
  "نتيجة الجولة": "Round result",
  "شارك تحدّياً": "Share a challenge",
  "تسجيل حساب كامل على المنصة": "Full account registration",
  "أحدث الجولات": "Latest rounds",
  "شهاداتي بأرقامها الدولية": "My certificates with international numbers",
  "لوحة الصدارة": "Leaderboard",
  "الخصوصية: ما يُجمع، ولماذا، ومن يراه": "Privacy: what is collected, why, and who sees it",
  "المصادر والتراخيص والتنبيهات": "Sources, licences and notices",
  "التالي": "Next",
  "السابق": "Previous",
  "إغلاق": "Close",
  "رجوع": "Back",
  "نسخ": "Copy",
  "تم النسخ": "Copied",
  "احسب": "Calculate",
  "عرض": "Show",
  "استمع": "Listen",
  "إيقاف": "Stop",
  "تشغيل": "Play",
  "اختر أداة": "Choose a tool",
  "عبادات وحساب شرعي": "Worship & Islamic calculation",
  "أذكار وقبلة ومواقيت وتسبيح وزكاة ومواريث وخطة ختمة.": "Adhkar, qibla, prayer times, tasbih, zakat, inheritance and khatmah plan.",
  "دراسة وبحث": "Study & research",
  "نسبة نجاح ومؤقّت مذاكرة وخطة مراجعة وعدّاد نصوص.": "Success rate, study timer, review plan and text counter.",
  "حساب وتحويل": "Calculation & conversion",
  "آلة حاسبة وعمر ووحدات وتاريخ وأرقام.": "Calculator, age, units, dates and numbers.",
  "اكتب سؤالك هنا…": "Write your question here…",
  "سؤالك لنور": "Your question to Noor",
  "اسأل نور، مساعد المنصة": "Ask Noor, the platform assistant",
  "إرسال": "Send",
  "أسئلة مقترحة": "Suggested questions"
 },
 "fr": {
  "اختبر معلوماتك": "Testez vos connaissances",
  "نور الإيمان": "Noor Al-Iman",
  "افهم، تدرّب، وارتقِ": "Comprends, entraîne-toi, élève-toi",
  "· نور الإيمان والمعرفة · مركز المبتكرون للإنترنت والخدمات العلمية": "· Noor Al-Iman et Savoir · Centre Al-Mubtakeron pour Internet et services scientifiques",
  "عدد الزوار:": "Visiteurs :",
  "الإجابات الصحيحة:": "Bonnes réponses :",
  "عدد زوار المنصة": "Nombre de visiteurs de la plateforme",
  "اللغة وعدد الزوار": "Langue et nombre de visiteurs",
  "التنقل الرئيسي": "Navigation principale",
  "جارٍ تحميل المنصة…": "Chargement de la plateforme…",
  "تخطَّ إلى محتوى المنصة": "Aller au contenu de la plateforme",
  "اختبر معلوماتك — نور الإيمان والمعرفة": "Testez vos connaissances — Noor Al-Iman et Savoir",
  "اختبر معلوماتك — نور الإيمان والمعرفة | 35 مسابقة و80,000 سؤال": "Testez vos connaissances — Noor Al-Iman et Savoir | 35 quiz et 80 000 questions",
  "معلومات الإعداد": "Informations de préparation",
  "إعداد وتصميم وترجمة المسابقات: صلاح إبراهيم غندور محمد": "Quiz préparés, conçus et traduits par : Salah Ibrahim Ghandour Mohamed",
  "مركز المبتكرون للإنترنت والخدمات العلمية · عمارة 137 شارع مصطفى النحاس، الحي الثامن، مدينة نصر، القاهرة، الدور الأول علوي": "Centre Al-Mubtakeron pour Internet et services scientifiques · Immeuble 137, rue Mostafa El-Nahas, 8e district, Nasr City, Le Caire, premier étage",
  "واتساب:": "WhatsApp :",
  "نتمنى لضيوف المنصة الفائدة والمتعة، ويسعدنا تلقي مقترحاتكم وتساؤلاتكم على الواتساب": "Nous souhaitons à nos invités bénéfice et plaisir, et accueillons vos suggestions et questions sur WhatsApp",
  "تسجيل حساب جديد": "Créer un nouveau compte",
  "دخول لحساب مسجل": "Se connecter à un compte enregistré",
  "ملفي": "Mon profil",
  "التحقق من شهادة": "Vérifier un certificat",
  "الخصوصية": "Confidentialité",
  "المصادر": "Sources",
  "عن المنصة": "À propos de la plateforme",
  "مواقعنا": "Nos sites",
  "روابط مواقعنا": "Liens de nos sites",
  "مركز المبتكرون": "Centre Al-Mubtakeron",
  "دليل قفادة": "Annuaire de Gofada",
  "سوق قفادة الإلكتروني": "Marché en ligne de Gofada",
  "منصة مدينة نصر": "Plateforme de Nasr City",
  "سوق مدينة نصر الإلكتروني": "Marché en ligne de Nasr City",
  "الشهادة تعليمية محلية، وليست اعتماداً حكومياً أو أكاديمياً رسمياً.": "Le certificat est éducatif et local, ce n'est pas une accréditation officielle gouvernementale ou académique.",
  "المصادر والتراخيص": "Sources et licences",
  "© 2026 مركز المبتكرون للإنترنت والخدمات العلمية — صلاح إبراهيم غندور محمد. جميع الحقوق محفوظة.": "© 2026 Centre Al-Mubtakeron pour Internet et services scientifiques — Salah Ibrahim Ghandour Mohamed. Tous droits réservés.",
  "أخبار المنصة": "Actualités de la plateforme",
  "إخفاء": "Masquer",
  "إخفاء الشريط الإخباري": "Masquer le bandeau d'actualités",
  "المسابقات:": "Quiz :",
  "الأسئلة:": "Questions :",
  "المصاحف الثلاثة:": "Les trois Mushafs :",
  "المصحف المعلم ومصحف المدينة الورقي وتسميع مصحف مكة": "Le Mushaf d'apprentissage, le Mushaf imprimé de Médine et la récitation de La Mecque",
  "المكتبة الإسلامية:": "La bibliothèque islamique :",
  "263 كتاباً مرتبة بموضوعها لطالب العلم": "263 livres classés par sujet pour l'étudiant",
  "ترجمات القرآن:": "Traductions du Coran :",
  "18 ترجمة معتمدة لمعاني القرآن بعدة لغات": "18 traductions approuvées des sens du Coran en plusieurs langues",
  "أدوات طالب العلم:": "Outils de l'étudiant :",
  "حاسبات وتشكيل نصوص ومواريث استرشادية وأدوات برمجية": "Calculatrices, vocalisation de texte, héritage indicatif et outils logiciels",
  "اسأل نور:": "Demander à Noor :",
  "بوت يجيبك عن أقسام المنصة ويدلك عليها": "Un robot qui répond sur les sections de la plateforme et vous y guide",
  "إذاعة القرآن:": "Radio du Coran :",
  "استمع إلى إذاعة القرآن الكريم المصرية مباشرة": "Écoutez en direct la radio égyptienne du Coran",
  "الدليل:": "Guide :",
  "دليل نصي وفيديو قصير للتعامل مع المنصة": "Un guide texte et une courte vidéo pour utiliser la plateforme",
  "مقترحاتكم:": "Vos suggestions :",
  "حدّد هويتك": "Identifiez-vous",
  "تحديد هوية المستخدم": "Identification de l'utilisateur",
  "هل تسجّل حساباً جديداً، أم تدخل لحساب مسجل سابقاً، أم تدخل كضيف؟": "Créez-vous un nouveau compte, vous connectez-vous à un compte existant, ou entrez-vous en invité ?",
  "حساب كامل ببياناتك لحفظ تقدّمك وشهاداتك برقم دولي.": "Un compte complet avec vos données pour enregistrer votre progression et vos certificats avec un numéro international.",
  "دخول لحساب مسجل سابقاً": "Se connecter à un compte existant",
  "ادخل ببريدك وكلمة مرور حسابك.": "Connectez-vous avec votre e-mail et le mot de passe de votre compte.",
  "الدخول كضيف": "Entrer en invité",
  "جرّب جولة فوراً بلا حساب.": "Essayez une manche immédiatement sans compte.",
  "حسابك كامل البيانات ومجهّز للحفظ في قاعدة بيانات المنصة؛ وحتى اكتمال ربطها تُحفظ بياناتك على هذا الجهاز وتُرحَّل تلقائياً. والضيف لا يحفظ ولا يفتح مستوى ولا يصدر شهادة.": "Votre compte est complet et prêt à être enregistré dans la base de la plateforme ; en attendant sa liaison, vos données restent sur cet appareil et seront migrées automatiquement. Un invité n'enregistre pas sa progression, ne débloque pas de niveaux et ne reçoit pas de certificat.",
  "تقدّمك وشهاداتك محفوظة في حسابك، وتُرحَّل إلى قاعدة بيانات المنصة فور ربطها.": "Votre progression et vos certificats sont enregistrés dans votre compte et seront migrés vers la base de la plateforme une fois liée.",
  "متابعة ملفي وتقدّمي": "Continuer vers mon profil et ma progression",
  "ابدأ جولة الآن": "Commencer une manche maintenant",
  "بحث المسابقات": "Rechercher des quiz",
  "ابحث هنا...": "Rechercher ici...",
  "بحث عن مسابقة": "Rechercher un quiz",
  "تصنيف المسابقات": "Catégorie de quiz",
  "فرز المسابقات": "Trier les quiz",
  "الترتيب المعتمد": "Ordre approuvé",
  "الأكثر أسئلة": "Le plus de questions",
  "الأقل أسئلة": "Le moins de questions",
  "الاسم أبجدياً": "Nom par ordre alphabétique",
  "المصاحف": "Mushafs",
  "المصحف المعلم": "Mushaf d'apprentissage",
  "استمع وكرّر آيةً آية.": "Écoutez et répétez verset par verset.",
  "مصحف المدينة الورقي": "Mushaf imprimé de Médine",
  "صفحات المصحف كما في الطبعة.": "Les pages du Mushaf comme dans l'édition imprimée.",
  "تسميع مصحف مكة": "Récitation du Mushaf de La Mecque",
  "سمّع واكشف وصحّح.": "Récitez, révélez et corrigez.",
  "ترجمات القرآن الكريم": "Traductions du Saint Coran",
  "18 ترجمة معتمدة لمعاني القرآن.": "18 traductions approuvées des sens du Coran.",
  "إذاعة القرآن": "Radio du Coran",
  "استمع للبث المباشر من القاهرة.": "Écoutez la diffusion en direct du Caire.",
  "عن المنصة ومحتواها": "À propos de la plateforme et de son contenu",
  "مسابقة": "quiz",
  "مسابقات": "quiz",
  "سؤال": "question",
  "أسئلة": "questions",
  "مستوى ومحطة": "niveaux et stations",
  "مستويات ومحطات": "niveaux et stations",
  "كتاباً في المكتبة": "livres dans la bibliothèque",
  "كتب في المكتبة": "livres dans la bibliothèque",
  "ترجمة لمعاني القرآن": "traductions des sens du Coran",
  "ترجمات لمعاني القرآن": "traductions des sens du Coran",
  "المسابقات": "Quiz",
  "المكتبة": "Bibliothèque",
  "263 كتاباً مرتباً بموضوعه.": "263 livres classés par sujet.",
  "الأدوات": "Outils",
  "أدوات طالب العلم: أذكار وقبلة وحاسبات وتشكيل.": "Outils de l'étudiant : adhkar, qibla, calculatrices et vocalisation.",
  "اسأل نور": "Demander à Noor",
  "بوت يجيبك عن أقسام المنصة وخطواتها.": "Un robot qui répond sur les sections et les étapes de la plateforme.",
  "الدليل": "Guide",
  "خطوات قصيرة وفيديو تعريفي بالمنصة.": "Étapes courtes et vidéo de présentation de la plateforme.",
  "المسار الأنسب": "Le parcours le plus adapté",
  "اختر هدفك وفئتك ووقتك.": "Choisissez votre objectif, votre groupe et votre temps.",
  "الهدف": "Objectif",
  "حفظ القرآن ومراجعته": "Mémoriser et réviser le Coran",
  "الحديث والسيرة والأذكار": "Hadith, Sira et adhkar",
  "اللغة العربية وقواعدها": "Langue arabe et grammaire",
  "اللغة الإنجليزية وقواعدها": "Langue anglaise et grammaire",
  "تعليم الأطفال": "Enseigner aux enfants",
  "معرفة عامة وثقافة": "Culture générale",
  "تنمية الذكاء والحساب الذهني": "Intelligence et calcul mental",
  "الفئة": "Groupe",
  "كبير": "Adulte",
  "شاب": "Jeune",
  "طفل": "Enfant",
  "الوقت المتاح": "Temps disponible",
  "نحو ٥ دقائق": "Environ 5 minutes",
  "نحو ١٠ دقائق": "Environ 10 minutes",
  "نحو ٢٠ دقيقة": "Environ 20 minutes",
  "نحو 5 دقائق": "Environ 5 minutes",
  "نحو 10 دقائق": "Environ 10 minutes",
  "نحو 20 دقيقة": "Environ 20 minutes",
  "اقترح المسار": "Suggérer le parcours",
  "مسارك المقترح:": "Votre parcours suggéré :",
  "ابدأ التدريب": "Commencer l'entraînement",
  "لا اقتراح متاحاً الآن؛ اختر من بطاقات المسابقات أسفل.": "Aucune suggestion disponible ; choisissez parmi les cartes ci-dessous.",
  "لا توجد مسابقات مطابقة للبحث. جرّب كلمة أخرى أو تصنيفاً مختلفاً.": "Aucun quiz ne correspond à votre recherche. Essayez un autre mot ou une autre catégorie.",
  "الكل": "Tout",
  "قرآن وعلوم شرعية": "Coran et sciences islamiques",
  "سيرة وقصص": "Sira et récits",
  "لغات للكبار": "Langues pour adultes",
  "لغة ومعرفة": "Langue et savoir",
  "تاريخ وجغرافيا": "Histoire et géographie",
  "علوم وحياة": "Science et vie",
  "ذكاء": "Intelligence",
  "أطفال": "Enfants",
  "مسابقة القرآن الكريم": "Quiz du Saint Coran",
  "مسابقة الحديث النبوي": "Quiz du Hadith prophétique",
  "مسابقة السيرة النبوية": "Quiz de la Sira prophétique",
  "مسابقة الفقه الإسلامي": "Quiz du Fiqh islamique",
  "مسابقة أحكام التجويد": "Quiz des règles du Tajwid",
  "مسابقة متشابهات القرآن الكريم": "Quiz des versets similaires du Coran",
  "مسابقة فهم القرآن والتدبر": "Quiz de compréhension et méditation du Coran",
  "مسابقة سيرة وقصص الأنبياء والمرسلين": "Quiz des vies et récits des prophètes",
  "مسابقة سيرة وقصص الصحابة والتابعين": "Quiz des vies et récits des compagnons",
  "مسابقة سيرة العلماء والمحدثين": "Quiz des vies des savants et muhaddiths",
  "مسابقة قصص الناجحين": "Quiz des récits des gens qui ont réussi",
  "مسابقة قواعد اللغة العربية": "Quiz de grammaire arabe",
  "مسابقة روائع اللغة العربية": "Quiz des chefs-d'œuvre de l'arabe",
  "مسابقة اللغة الإنجليزية للكبار": "Quiz d'anglais pour adultes",
  "قواعد اللغة الإنجليزية للكبار": "Grammaire anglaise pour adultes",
  "قواعد اللغة العربية شرحاً وتدريباً": "Grammaire arabe : explication et entraînement",
  "مسابقة المعلومات العامة": "Quiz de culture générale",
  "مسابقة حكم وأمثال": "Quiz de sagesses et proverbes",
  "ماذا تفعل لو كنت مكاني؟": "Que feriez-vous à ma place ?",
  "مسابقة التاريخ والحضارة الإسلامية": "Quiz d'histoire et civilisation islamiques",
  "مسابقة جغرافيا العالم ومعالمه": "Quiz de géographie mondiale et monuments",
  "مسابقة العلوم والاكتشافات": "Quiz de science et découvertes",
  "مسابقة التقنية والذكاء الاصطناعي": "Quiz de technologie et intelligence artificielle",
  "مسابقة الصحة والغذاء": "Quiz de santé et alimentation",
  "مسابقة تنمية الذكاء للكبار": "Quiz de développement de l'intelligence pour adultes",
  "مسابقة تنمية الذكاء للشباب": "Quiz de développement de l'intelligence pour jeunes",
  "مسابقة الرياضيات الذهنية": "Quiz de calcul mental",
  "مسابقة تنمية الذكاء للأطفال": "Quiz de développement de l'intelligence pour enfants",
  "مسابقة العربية للأطفال": "Quiz d'arabe pour enfants",
  "مسابقة الإنجليزية للأطفال": "Quiz d'anglais pour enfants",
  "مسابقة الأرقام للأطفال": "Quiz des nombres pour enfants",
  "أسماء الله الحسنى شرحاً وتدريباً": "Les plus beaux noms d'Allah : explication et entraînement",
  "الأذكار والأدعية المأثورة": "Adhkar et invocations authentiques",
  "معالم ومدن إسلامية": "Monuments et villes islamiques",
  "مسابقة الكمبيوتر والإنترنت": "Quiz d'informatique et Internet",
  "جديد": "Nouveau",
  "شرح وتدريب": "Explication et entraînement",
  "اختبار مباشر": "Test direct",
  "ابدأ المسابقة": "Commencer le quiz",
  "ابدأ الجولة": "Commencer la manche",
  "العب من جديد": "Rejouer",
  "الشرح ثم الجولة": "Explication puis manche",
  "الشرح واللعب من جديد": "Explication et rejouer",
  "مستوى مقفل": "Niveau verrouillé",
  "شرح وتدريب: اقرأ دروس القاعدة أولاً، ثم أجب؛ ويمكنك مراجعة الشرح أثناء الجولة.": "Explication et entraînement : lisez d'abord les leçons, puis répondez ; vous pouvez revoir l'explication pendant la manche.",
  "المسابقة غير موجودة.": "Ce quiz n'existe pas.",
  "مراجعة أخطائي": "Revoir mes erreurs",
  "نتيجة الجولة": "Résultat de la manche",
  "شارك تحدّياً": "Partager un défi",
  "تسجيل حساب كامل على المنصة": "Inscription complète à la plateforme",
  "أحدث الجولات": "Dernières manches",
  "شهاداتي بأرقامها الدولية": "Mes certificats avec numéros internationaux",
  "لوحة الصدارة": "Classement",
  "الخصوصية: ما يُجمع، ولماذا، ومن يراه": "Confidentialité : ce qui est collecté, pourquoi et qui le voit",
  "المصادر والتراخيص والتنبيهات": "Sources, licences et avis",
  "التالي": "Suivant",
  "السابق": "Précédent",
  "إغلاق": "Fermer",
  "رجوع": "Retour",
  "نسخ": "Copier",
  "تم النسخ": "Copié",
  "احسب": "Calculer",
  "عرض": "Afficher",
  "استمع": "Écouter",
  "إيقاف": "Arrêter",
  "تشغيل": "Lecture",
  "اختر أداة": "Choisir un outil",
  "عبادات وحساب شرعي": "Adoration et calcul islamique",
  "أذكار وقبلة ومواقيت وتسبيح وزكاة ومواريث وخطة ختمة.": "Adhkar, qibla, horaires de prière, tasbih, zakat, héritage et plan de khatma.",
  "دراسة وبحث": "Étude et recherche",
  "نسبة نجاح ومؤقّت مذاكرة وخطة مراجعة وعدّاد نصوص.": "Taux de réussite, minuteur d'étude, plan de révision et compteur de texte.",
  "حساب وتحويل": "Calcul et conversion",
  "آلة حاسبة وعمر ووحدات وتاريخ وأرقام.": "Calculatrice, âge, unités, dates et nombres.",
  "اكتب سؤالك هنا…": "Écrivez votre question ici…",
  "سؤالك لنور": "Votre question à Noor",
  "اسأل نور، مساعد المنصة": "Demander à Noor, l'assistant de la plateforme",
  "إرسال": "Envoyer",
  "أسئلة مقترحة": "Questions suggérées"
 }
};
  /* أنماط نصوص ديناميكية فيها أرقام/أسماء */
  var PATTERNS = [
    [/^([\d,]+)\s+سؤال\s+·\s+([\d,]+)\s+(?:مستويات|مستوى|مستويان)$/,
      { en: '$1 questions · $2 levels', fr: '$1 questions · $2 niveaux' }],
    [/^([\d,]+)\s+سؤال\s+في هذا المستوى$/,
      { en: '$1 questions in this level', fr: '$1 questions dans ce niveau' }],
    [/^شرح وتدريب\s+·\s+([\d,]+)\s+(?:درساً|دروس|درسان|درس)$/,
      { en: 'Explanation & training · $1 lessons', fr: 'Explication et entraînement · $1 leçons' }],
    [/^([\d,]+)\s+(?:مسابقات|مسابقة|مسابقتان)\s+تعليمية للكبار والشباب والأطفال$/,
      { en: '$1 educational quizzes for adults, youth and children', fr: '$1 quiz éducatifs pour adultes, jeunes et enfants' }],
    [/^([\d,]+)\s+(?:سؤالاً|أسئلة|سؤال|سؤالان)\s+في\s+([\d,]+)\s+(?:مستويات|مستوى|مستويان)\s+و(?:محطات|محطة|محطتان)$/,
      { en: '$1 questions in $2 levels and stations', fr: '$1 questions en $2 niveaux et stations' }],
    [/^([\d,]+)\s+مسابقة\s+و([\d,]+)\s+سؤال بمستويات متدرجة\.$/,
      { en: '$1 quizzes and $2 questions in graded levels.', fr: '$1 quiz et $2 questions en niveaux progressifs.' }],
    [/^أفضل نتيجة:\s+([\d,]+)٪\s+—\s+(.+)$/,
      { en: 'Best result: $1% — $2', fr: 'Meilleur résultat : $1 % — $2' }],
    [/^اجتز المستوى السابق بنسبة\s+([\d,]+)٪\s+ليُفتح$/,
      { en: 'Pass the previous level with $1% to unlock', fr: 'Réussissez le niveau précédent avec $1 % pour débloquer' }],
    [/^أهلاً بعودتك،\s+(.+)$/,
      { en: 'Welcome back, $1', fr: 'Bon retour, $1' }],
    [/^ملفي:\s+(.+)$/,
      { en: 'My profile: $1', fr: 'Mon profil : $1' }],
    [/^([\d,]+)\s+(?:مسابقات|مسابقة|مسابقتان)$/,
      { en: '$1 quizzes', fr: '$1 quiz' }],
    [/^([\d,]+)\s+(?:أسئلة|سؤالاً|سؤال|سؤالان)$/,
      { en: '$1 questions', fr: '$1 questions' }],
    [/^([\d,]+)\s+(?:مستويات|مستوى|مستويان)$/,
      { en: '$1 levels', fr: '$1 niveaux' }],
    [/^([\d,]+)\s+(?:محطات|محطة|محطتان)$/,
      { en: '$1 stations', fr: '$1 stations' }],
    [/^([\d,]+)\s+(?:دروس|درساً|درس|درسان)$/,
      { en: '$1 lessons', fr: '$1 leçons' }],
    [/^([\d,]+)\s+(?:كتب|كتاباً|كتاب|كتابان)(?:\s+في المكتبة)?$/,
      { en: '$1 books in the library', fr: '$1 livres dans la bibliothèque' }],
    [/^([\d,]+)\s+(?:ترجمات|ترجمة|ترجمتان)(?:\s+لمعاني القرآن)?$/,
      { en: "$1 translations of the Quran's meanings", fr: '$1 traductions des sens du Coran' }],
    [/^نحو\s+([\d,]+)\s+(?:دقائق|دقيقة|دقيقتان)$/,
      { en: 'About $1 minutes', fr: 'Environ $1 minutes' }],
    [/^أيقونة\s+(.+)$/, null], /* تُترجم بقية الاسم من القاموس إن وُجد */
    [/^ابدأ مسابقة\s+(.+)$/, null],
    [/^ابدأ تدريب\s+(.+)$/, null]
  ];
  function frThousands(t) {
    return String(t).replace(/(\d),(?=\d{3}(?:\D|$))/g, '$1\u202f');
  }
  function singulariseCount(out, tl, captures) {
    var words = tl === 'fr'
      ? [['quiz','quiz'],['questions','question'],['niveaux','niveau'],['stations','station'],
         ['leçons','leçon'],['livres','livre'],['traductions','traduction'],
         ['minutes','minute'],['éducatifs','éducatif']]
      : [['quizzes','quiz'],['questions','question'],['levels','level'],
         ['stations','station'],['lessons','lesson'],['books','book'],
         ['translations','translation'],['minutes','minute']];
    out = out.replace('graded levels', '\u0001').replace('niveaux progressifs', '\u0002')
      .replace(' and stations', '\u0003').replace(' et stations', '\u0004');
    var numeric = captures.filter(function (x) { return /^[\d,]+$/.test(x || ''); });
    numeric.map(function (num, idx) { return [num, idx]; }).reverse().forEach(function (pair) {
      var num = pair[0], idx = pair[1];
      if (Number(num.replace(/,/g, '')) !== 1) return;
      var found = [];
      words.forEach(function (pair) {
        var re = new RegExp('\\b' + pair[0] + '\\b', 'g'), m;
        while ((m = re.exec(out))) found.push({ at: m.index, from: pair[0], to: pair[1] });
      });
      found.sort(function (a, b) { return a.at - b.at; });
      if (found[idx]) out = out.slice(0, found[idx].at) + found[idx].to +
        out.slice(found[idx].at + found[idx].from.length);
    });
    if (numeric.length && Number(numeric[0].replace(/,/g, '')) === 1)
      out = out.replace('éducatifs', 'éducatif');
    return out.replace('\u0001', 'graded levels').replace('\u0002', 'niveaux progressifs')
      .replace('\u0003', ' and stations').replace('\u0004', ' et stations');
  }
  function builtinTranslate(s, tl) {
    var dict = BUILTIN[tl];
    if (dict && dict[s] != null) return tl === 'fr' ? frThousands(dict[s]) : dict[s];
    for (var i = 0; i < PATTERNS.length; i++) {
      var m = s.match(PATTERNS[i][0]);
      if (!m) continue;
      if (PATTERNS[i][1] && PATTERNS[i][1][tl]) {
        var out = singulariseCount(s.replace(PATTERNS[i][0], PATTERNS[i][1][tl]), tl, m.slice(1));
        return tl === 'fr' ? frThousands(out) : out;
      }
      var rest = builtinTranslate(m[1], tl);
      if (rest && rest !== m[1]) {
        var pre = s.indexOf('أيقونة') === 0 ? (tl === 'fr' ? 'Icône : ' : 'Icon: ')
          : s.indexOf('ابدأ مسابقة') === 0 ? (tl === 'fr' ? 'Commencer le quiz : ' : 'Start quiz: ')
          : (tl === 'fr' ? "Commencer l'entraînement : " : 'Start training: ');
        return pre + rest;
      }
      return null;
    }
    return null;
  }
  var originals = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  var attrOriginals = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  var cache = {};
  try { cache = JSON.parse(root.localStorage.getItem('noureleman:mt-cache') || '{}'); } catch (e) { cache = {}; }
  var showOriginal = false, applying = false, translating = false, pending = false;
  function lang() { return (root.NourI18n && root.NourI18n.current()) || 'ar'; }
  function saveCache() {
    try {
      var keys = Object.keys(cache);
      if (keys.length > 4000) keys.slice(0, keys.length - 4000).forEach(function (k) { delete cache[k]; });
      root.localStorage.setItem('noureleman:mt-cache', JSON.stringify(cache));
    } catch (e) {}
  }
  function protect(s) {
    var tokens = [];
    var out = s.replace(/https?:\/\/\S+|[\w.+-]+@[\w-]+\.[\w.]+|\d[\d,.]*%?/g, function (m) {
      tokens.push(m); return ' [[' + (tokens.length - 1) + ']] ';
    });
    return { text: out, tokens: tokens };
  }
  function unprotect(s, tokens) {
    return s.replace(/\[\[\s*(\d+)\s*\]\]/g, function (m, i) {
      return tokens[+i] != null ? tokens[+i] : m;
    }).replace(/\s{2,}/g, ' ').trim();
  }
  function gtx(text, tl) {
    var url = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=ar&tl=' +
      encodeURIComponent(tl) + '&dt=t&q=' + encodeURIComponent(text);
    return root.fetch(url).then(function (r) {
      if (!r.ok) throw new Error('gtx ' + r.status);
      return r.json();
    }).then(function (d) {
      return (d[0] || []).map(function (x) { return x[0] || ''; }).join('');
    });
  }
  function mymemory(text, tl) {
    var url = 'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(text) +
      '&langpair=' + encodeURIComponent('ar|' + tl);
    return root.fetch(url).then(function (r) {
      if (!r.ok) throw new Error('mm ' + r.status);
      return r.json();
    }).then(function (d) {
      if (!d.responseData || !d.responseData.translatedText) throw new Error('mm empty');
      return d.responseData.translatedText;
    });
  }
  /* دفعة واحدة: عند اختلاف التقسيم تُقسم نصفين وتُعاد، لا سقوط كامل */
  function translateChunk(chunk, tl) {
    var joined = chunk.map(function (s) { return protect(s).text; }).join('\n@@@\n');
    return gtx(joined, tl).then(function (out) {
      var parts = out.split(/\s*@@@\s*/);
      if (parts.length !== chunk.length) {
        if (chunk.length === 1) throw new Error('split mismatch');
        var mid = Math.ceil(chunk.length / 2);
        return translateChunk(chunk.slice(0, mid), tl)
          .then(function () { return translateChunk(chunk.slice(mid), tl); });
      }
      chunk.forEach(function (s, i) {
        cache[tl + '|' + s] = unprotect(parts[i], protect(s).tokens);
      });
    });
  }
  var originalTitle = null;
  function applyTitle(tl) {
    if (!document) return;
    if (originalTitle == null) originalTitle = document.title;
    if (tl === 'ar' || showOriginal) { document.title = originalTitle; return; }
    var key = originalTitle.trim();
    var trTitle = builtinTranslate(key, tl) || cache[tl + '|' + key] || originalTitle;
    document.title = tl === 'fr' ? frThousands(trTitle) : trTitle;
  }
  function collect() {
    var nodes = [], attrs = [], seen = {};
    var walker = document.createTreeWalker(document.body, root.NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        /* عقدة تُرجمت للغة سابقة: نصها الحالي غير عربي لكن أصلها
           العربي محفوظ، فتُجمع لتُترجم للغة الجديدة من الأصل */
        if (!ARABIC.test(n.nodeValue) &&
            !(originals.has(n) && ARABIC.test(originals.get(n))))
          return root.NodeFilter.FILTER_REJECT;
        var p = n.parentElement;
        if (!p || p.closest(SKIP)) return root.NodeFilter.FILTER_REJECT;
        return root.NodeFilter.FILTER_ACCEPT;
      }
    });
    var n;
    while ((n = walker.nextNode())) {
      /* نص عربي جديد حلّ محل مترجم: هو الأصل الجديد */
      if (!originals.has(n) ||
          (ARABIC.test(n.nodeValue) && n.nodeValue.trim() !== originals.get(n).trim()))
        originals.set(n, n.nodeValue);
      var orig = originals.get(n).trim();
      if (orig && ARABIC.test(orig)) { nodes.push(n); seen[orig] = 1; }
    }
    document.body.querySelectorAll('[placeholder],[title],[aria-label],[alt]').forEach(function (el) {
      if (el.closest(SKIP)) return;
      ['placeholder', 'title', 'aria-label', 'alt'].forEach(function (a) {
        var v = el.getAttribute(a);
        var rec = attrOriginals.get(el) || {};
        if (!v || (!ARABIC.test(v) && rec[a] == null)) return;
        if (rec[a] == null || (ARABIC.test(v) && v.trim() !== rec[a].trim())) {
          rec[a] = v; attrOriginals.set(el, rec);
        }
        attrs.push([el, a]); seen[rec[a].trim()] = 1;
      });
    });
    if (originalTitle == null && document) originalTitle = document.title;
    if (originalTitle && ARABIC.test(originalTitle)) seen[originalTitle.trim()] = 1;
    return { nodes: nodes, attrs: attrs, strings: Object.keys(seen) };
  }
  function localizeStandaloneNumbers(tl) {
    if (!document || !document.body) return;
    var walker = document.createTreeWalker(document.body, root.NodeFilter.SHOW_TEXT);
    var n;
    while ((n = walker.nextNode())) {
      var orig = originals.has(n) ? originals.get(n) : n.nodeValue;
      if (!/^\s*\d{1,3}(?:,\d{3})+\s*$/.test(orig)) continue;
      if (!originals.has(n)) originals.set(n, n.nodeValue);
      n.nodeValue = tl === 'fr' ? frThousands(orig) : orig;
    }
  }
  function applyCollected(c, tl) {
    applying = true;
    c.nodes.forEach(function (node) {
      if (!node.isConnected) return;
      var orig = originals.get(node), key = orig.trim();
      var tr = builtinTranslate(key, tl) || cache[tl + '|' + key];
      if (tr) node.nodeValue = orig.replace(key, tl === 'fr' ? frThousands(tr) : tr);
    });
    c.attrs.forEach(function (pair) {
      var rec = attrOriginals.get(pair[0]); if (!rec) return;
      var key = rec[pair[1]].trim();
      var tr = builtinTranslate(key, tl) || cache[tl + '|' + key];
      if (tr) pair[0].setAttribute(pair[1], tl === 'fr' ? frThousands(tr) : tr);
    });
    localizeStandaloneNumbers(tl);
    applying = false;
    applyTitle(tl);
  }
  function restore() {
    if (!document || !document.body) return;
    applying = true;
    var walker = document.createTreeWalker(document.body, root.NodeFilter.SHOW_TEXT);
    var n;
    while ((n = walker.nextNode())) if (originals.has(n)) n.nodeValue = originals.get(n);
    document.body.querySelectorAll('[placeholder],[title],[aria-label],[alt]').forEach(function (el) {
      var rec = attrOriginals.get(el); if (!rec) return;
      Object.keys(rec).forEach(function (a) { el.setAttribute(a, rec[a]); });
    });
    applying = false;
    applyTitle(lang());
  }
  function noticeBar(tl) {
    var bar = document.getElementById('mtNotice');
    if (tl === 'ar') { if (bar) bar.remove(); return; }
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'mtNotice'; bar.className = 'mt-notice no-print'; bar.setAttribute('data-no-translate', '');
      var header = document.querySelector('header.site');
      if (header && header.parentNode) header.parentNode.insertBefore(bar, header.nextSibling);
      else document.body.insertBefore(bar, document.body.firstChild);
    }
    var t = NOTICE[tl] || NOTICE.en;
    bar.innerHTML = '<span></span> <button type="button" class="mt-toggle"></button>';
    bar.querySelector('span').textContent = t[0];
    var btn = bar.querySelector('.mt-toggle');
    btn.textContent = showOriginal ? t[2] : t[1];
    btn.addEventListener('click', function () {
      showOriginal = !showOriginal;
      if (showOriginal) { restore(); noticeBar(lang()); }
      else run();
    });
  }
  function run() {
    if (!document || !document.body) return Promise.resolve();
    var tl = lang();
    noticeBar(tl);
    applyTitle(tl);
    if (tl === 'ar' || showOriginal) { if (tl === 'ar') restore(); applyTitle(tl); return Promise.resolve(); }
    if (translating) { pending = true; return Promise.resolve(); }
    translating = true;
    var c = collect();
    /* القاموس المدمج والكاش فوراً قبل أي طلب خارجي */
    applyCollected(c, tl);
    var todo = c.strings.filter(function (s) {
      return !builtinTranslate(s, tl) && cache[tl + '|' + s] == null;
    }).sort(function (a, b) { return a.length - b.length; });
    var chunks = [], cur = [], len = 0;
    todo.forEach(function (s) {
      if (len + s.length > 1200 && cur.length) { chunks.push(cur); cur = []; len = 0; }
      cur.push(s); len += s.length + 8;
    });
    if (cur.length) chunks.push(cur);
    var idx = 0, failed = [];
    function worker() {
      if (idx >= chunks.length || lang() !== tl || showOriginal) return Promise.resolve();
      var chunk = chunks[idx++];
      return translateChunk(chunk, tl).then(function () {
        saveCache();
        if (lang() === tl && !showOriginal) applyCollected(c, tl);
      }).catch(function () { failed = failed.concat(chunk); })
        .then(worker);
    }
    var workers = [];
    for (var i = 0; i < Math.min(3, chunks.length); i++) workers.push(worker());
    return Promise.all(workers).then(function () {
      /* بديل محدود عند تعذر الخدمة الأساسية: أقصر النصوص فقط */
      if (!failed.length || lang() !== tl || showOriginal) return;
      var c2 = Promise.resolve();
      failed.slice(0, 40).forEach(function (s) {
        c2 = c2.then(function () {
          return mymemory(protect(s).text, tl).then(function (out) {
            cache[tl + '|' + s] = unprotect(out, protect(s).tokens);
          }).catch(function () { /* يبقى العربي ظاهراً بصدق */ });
        });
      });
      return c2.then(function () {
        saveCache();
        if (lang() === tl && !showOriginal) applyCollected(c, tl);
      });
    }).then(function () {
      translating = false;
      if (pending) { pending = false; return run(); }
    });
  }
  root.NourFullI18n = { run: run, restore: restore, _cache: cache,
    builtinTranslate: builtinTranslate,
    _test: function () {
      return { langs: Object.keys(NOTICE), skip: SKIP,
        builtinCounts: { en: Object.keys(BUILTIN.en).length, fr: Object.keys(BUILTIN.fr).length },
        samples: {
          enIdentity: builtinTranslate('حدّد هويتك', 'en'),
          frIdentity: builtinTranslate('حدّد هويتك', 'fr'),
          enComp: builtinTranslate('مسابقة المعلومات العامة', 'en'),
          frTicker: builtinTranslate('أخبار المنصة', 'fr'),
          enMeta: builtinTranslate('1,500 سؤال · 5 مستويات', 'en'),
          unknown: builtinTranslate('نص غير موجود في القاموس إطلاقاً', 'en')
        } };
    } };
  if (!document || !document.body && document.readyState !== 'loading') return;
  var timer = null;
  var observer = new root.MutationObserver(function () {
    if (applying || lang() === 'ar' || showOriginal) return;
    clearTimeout(timer); timer = setTimeout(run, 300);
  });
  function init() {
    if (!document.body) return;
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    document.addEventListener('noureleman:langchange', function () {
      showOriginal = false; setTimeout(run, 80);
    });
    if (lang() !== 'ar') setTimeout(run, 80);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof window !== 'undefined' ? window : globalThis);
