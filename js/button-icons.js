/* button-icons.js — توحيد كل أزرار المنصة: أيقونة SVG خطية معبرة
   بجوار مسمى الزر في سطر واحد (طلب صلاح 2026-12-28، مثل أزرار
   «أقسام الموقع وخدماته» في مدرسة رمضان).
   يعمل على كل الصفحات: الرئيسية ولوحة الإدارة والصفحات الثابتة
   وصفحات المسابقات، ويراقب المحتوى المتولد ديناميكياً فيزين أي
   زر جديد بلا أيقونة، ويعيد التزيين إن بدّل كودٌ نص الزر.
   الأزرار ذات الأيقونة أصلاً (قوائم، فوتر، مواقعنا، أدوات) تُترك
   كما هي ويوحّد شكلها CSS. المستثنى عمداً: مفاتيح الآلة الحاسبة
   وعدّاد التسبيح الكبير وأرقام الصفحات والآيات (مفاتيح لا مسميات). */
(function () {
  'use strict';

  var P = {
    star8: '<rect x="6" y="6" width="12" height="12"/><rect x="6" y="6" width="12" height="12" transform="rotate(45 12 12)"/><circle cx="12" cy="12" r="2.1" fill="currentColor" stroke="none"/>',
    spark: '<polygon points="12,2 13.4,8.6 20,10 13.4,11.4 12,18 10.6,11.4 4,10 10.6,8.6" fill="currentColor" stroke="none"/>',
    home: '<path d="M4 11.5L12 4l8 7.5"/><path d="M6.5 10v9.5h11V10"/><path d="M10 19.5v-5h4v5"/>',
    book: '<path d="M12 6.5C10 5 7.4 4.5 4 4.5v14c3.4 0 6 .5 8 2 2-1.5 4.6-2 8-2v-14c-3.4 0-6 .5-8 2z"/><path d="M12 6.5v14"/>',
    mushaf: '<path d="M12 6.5C10 5 7.4 4.5 4 4.5v14c3.4 0 6 .5 8 2 2-1.5 4.6-2 8-2v-14c-3.4 0-6 .5-8 2z"/><path d="M12 6.5v14"/><path d="M16.5 4.6v6l-2-1.6-2 1.6v-6"/>',
    library: '<path d="M5 20.5V5a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 10 5v15.5M10 20.5V5a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 15 5v15.5"/><path d="M15.8 5.4l3.6 1-3.9 14-3.6-1"/><path d="M3 20.5h18"/>',
    radio: '<path d="M12 21l-3.5-9m3.5 9l3.5-9"/><circle cx="12" cy="11" r="1.8" fill="currentColor" stroke="none"/><path d="M8.2 7.2a5.4 5.4 0 0 1 7.6 0M5.6 4.6a9.2 9.2 0 0 1 12.8 0"/><path d="M7.5 21h9"/>',
    trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 5.5H4.5a2.8 2.8 0 0 0 2.9 4.4M17 5.5h2.5a2.8 2.8 0 0 1-2.9 4.4"/><path d="M12 14v3.5M8.5 20.5h7M10 17.5h4l.7 3H9.3z"/>',
    tools: '<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="12" r="2.2"/><circle cx="17" cy="17" r="2.2"/>',
    guide: '<path d="M9 4L3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4z"/><path d="M9 4v14M15 6v14"/><circle cx="12" cy="11" r="2"/>',
    chat: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9A1.5 1.5 0 0 1 18.5 16H9l-5 4z"/><polygon points="12,6.2 13,9 15.8,10 13,11 12,13.8 11,11 8.2,10 11,9" fill="currentColor" stroke="none"/>',
    send: '<path d="M21 3.5L10.5 14M21 3.5l-6.8 17-3.7-6.5L4 10.3z"/>',
    play: '<circle cx="12" cy="12" r="9"/><polygon points="10,8.2 16,12 10,15.8" fill="currentColor" stroke="none"/>',
    pause: '<circle cx="12" cy="12" r="9"/><path d="M9.5 8.5v7M14.5 8.5v7"/>',
    stop: '<circle cx="12" cy="12" r="9"/><rect x="9" y="9" width="6" height="6" fill="currentColor" stroke="none"/>',
    volume: '<path d="M4 10v4h3.5L12 18V6L7.5 10z"/><path d="M15 9.5a3.6 3.6 0 0 1 0 5M17.5 7a7 7 0 0 1 0 10"/>',
    mute: '<path d="M4 10v4h3.5L12 18V6L7.5 10z"/><path d="M15.5 9.5l5 5M20.5 9.5l-5 5"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3.2"/>',
    eyeOff: '<path d="M4 4l16 16"/><path d="M9.9 6.2A9.4 9.4 0 0 1 12 6c6 0 9.5 6 9.5 6a17.6 17.6 0 0 1-3.3 3.9M6 8.6A16.9 16.9 0 0 0 2.5 12S6 18 12 18c1.2 0 2.3-.3 3.3-.7"/><path d="M9.8 9.9a3.2 3.2 0 0 0 4.3 4.3"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="M8.2 12.4l2.6 2.6 5-5.6"/>',
    circle: '<circle cx="12" cy="12" r="8.5"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    zoomIn: '<circle cx="11" cy="11" r="6.5"/><path d="M15.8 15.8L20.5 20.5M11 8.5v5M8.5 11h5"/>',
    zoomOut: '<circle cx="11" cy="11" r="6.5"/><path d="M15.8 15.8L20.5 20.5M8.5 11h5"/>',
    expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M15.8 15.8L20.5 20.5"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20.5 3.5v4.5H16"/>',
    undo: '<path d="M8.5 6L4.5 10l4 4"/><path d="M4.5 10H15a5 5 0 0 1 0 10h-3"/>',
    trash: '<path d="M4.5 6.5h15M9.5 6V4h5v2M6.5 6.5l1 13.5h9l1-13.5"/><path d="M10 10.5v6M14 10.5v6"/>',
    save: '<path d="M5 4h11l3 3v13H5z"/><path d="M8.5 4v5h7V4M8 20v-6.5h8V20"/>',
    edit: '<path d="M16.5 4.5l3 3L8 19H5v-3z"/><path d="M14.5 6.5l3 3"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5"/>',
    share: '<circle cx="6" cy="12" r="2.8"/><circle cx="17.5" cy="5.5" r="2.8"/><circle cx="17.5" cy="18.5" r="2.8"/><path d="M8.5 10.6l6.5-3.8M8.5 13.4l6.5 3.8"/>',
    print: '<path d="M7 8V3.5h10V8"/><rect x="4" y="8" width="16" height="8" rx="2"/><path d="M7 13.5h10v7H7z"/><path d="M9.5 17.5h5"/>',
    download: '<path d="M12 4v10.5M7.5 10.5L12 15l4.5-4.5"/><path d="M4.5 19.5h15"/>',
    upload: '<path d="M12 14.5V4M7.5 8.5L12 4l4.5 4.5"/><path d="M4.5 19.5h15"/>',
    external: '<path d="M10 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-4"/><path d="M14.5 4H20v5.5M19.5 4.5L11 13"/>',
    phone: '<circle cx="12" cy="12" r="9.5"/><path d="M8.6 7.2c.3-.3.8-.3 1.1 0l1.2 1.4c.3.3.3.8 0 1.1l-.7.8a8.6 8.6 0 0 0 3.3 3.3l.8-.7c.3-.3.8-.3 1.1 0l1.4 1.2c.3.3.3.8 0 1.1l-.9 1c-.3.4-.8.6-1.3.5-3.9-.7-7.9-4.7-8.6-8.6-.1-.5.1-1 .5-1.3z"/>',
    mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 7l8 6 8-6"/>',
    user: '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
    userPlus: '<circle cx="10" cy="8" r="3.5"/><path d="M3.5 20.5a6.5 6.5 0 0 1 13 0"/><path d="M18.5 4.5v6M15.5 7.5h6"/>',
    lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><circle cx="12" cy="15.2" r="1.5" fill="currentColor" stroke="none"/>',
    logout: '<path d="M14 5H7a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h7"/><path d="M10.5 12H20M16.5 8l4 4-4 4"/>',
    cert: '<rect x="3.5" y="5" width="17" height="12" rx="2"/><path d="M7 9.5h10M7 13h6"/><circle cx="16.8" cy="17.8" r="2.6"/><path d="M15.6 20l-.8 2 2-1.1 2 1.1-.8-2"/>',
    shield: '<path d="M12 3l7 2.5V11c0 4.8-3 8.4-7 10-4-1.6-7-5.2-7-10V5.5z"/><path d="M9 11.6l2.2 2.2 4-4.4"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r="1.3" fill="currentColor" stroke="none"/>',
    flag: '<path d="M5.5 21V4"/><path d="M5.5 4.5h12l-2.5 3.5 2.5 3.5h-12"/>',
    heart: '<path d="M12 20S4 15.2 4 9.6A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8 2.6C20 15.2 12 20 12 20z"/>',
    bookmark: '<path d="M7 4h10v16l-5-3.8L7 20z"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="5" cy="6" r="1.2" fill="currentColor" stroke="none"/><circle cx="5" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="5" cy="18" r="1.2" fill="currentColor" stroke="none"/>',
    calendar: '<rect x="4" y="5.5" width="16" height="15" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/><path d="M9 15.5l2.2 2.2L15.5 13.4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.8 2M9.5 3h5M12 3v3"/>',
    hourglass: '<path d="M6.5 3.5h11M6.5 20.5h11M7.5 3.5c0 5 4.5 5.5 4.5 8.5s-4.5 3.5-4.5 8.5M16.5 3.5c0 5-4.5 5.5-4.5 8.5s4.5 3.5 4.5 8.5"/>',
    calculator: '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M9 7.5h6"/><circle cx="9.3" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="14.7" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="9.3" cy="15.5" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="15.5" r="1" fill="currentColor" stroke="none"/><circle cx="14.7" cy="15.5" r="1" fill="currentColor" stroke="none"/>',
    compass: '<circle cx="12" cy="12" r="9"/><polygon points="15.5,8.5 13.4,13.4 8.5,15.5 10.6,10.6"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/>',
    beads: '<circle cx="12" cy="4.6" r="1.7" fill="currentColor" stroke="none"/><circle cx="17.2" cy="6.8" r="1.7" fill="currentColor" stroke="none"/><circle cx="19.4" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="17.2" cy="17.2" r="1.7" fill="currentColor" stroke="none"/><circle cx="6.8" cy="17.2" r="1.7" fill="currentColor" stroke="none"/><circle cx="4.6" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="6.8" cy="6.8" r="1.7" fill="currentColor" stroke="none"/><path d="M12 19.4v2.1M9.8 21.5h4.4"/>',
    coins: '<circle cx="9.5" cy="9.5" r="6"/><circle cx="15.5" cy="15.5" r="6"/>',
    percent: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-7 7"/><circle cx="9" cy="9" r="1.6"/><circle cx="15" cy="15" r="1.6"/>',
    ruler: '<rect x="2.5" y="9" width="19" height="7" rx="1.5" transform="rotate(-18 12 12)"/><path d="M7 8.2l1 2.6M11 7l1 2.6M15 5.8l1 2.6"/>',
    globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3.2 9h17.6M3.2 15h17.6"/>',
    chart: '<path d="M4 20.5h16.5"/><path d="M7.5 20.5v-6M12 20.5V9M16.5 20.5V5.5"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.4"/><circle cx="12" cy="12" r="1.9" fill="currentColor" stroke="none"/>',
    plan: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4.5a3 3 0 0 1 6 0"/><path d="M8.5 11l1.6 1.6L13 9.8M8.5 16l1.6 1.6L13 14.8M15 11h1.5M15 16h1.5"/>',
    review: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H20v13.5H5.5A1.5 1.5 0 0 0 4 19z"/><path d="M4 19a1.5 1.5 0 0 1 1.5-1.5H20V21H5.5A1.5 1.5 0 0 1 4 19z"/><path d="M8.5 9l2.2 2.2L15.5 6.6"/>',
    scales: '<path d="M12 4v13M7.5 20.5h9M12 6.5H5m7 0h7"/><circle cx="12" cy="4" r="1.4" fill="currentColor" stroke="none"/><path d="M5 6.5L2.6 11.5a3.4 3.4 0 0 0 4.8 0zM19 6.5l-2.4 5a3.4 3.4 0 0 0 4.8 0z"/><path d="M9.5 17h5l1 3.5h-7z"/>',
    route: '<path d="M5 20c6.5 0 2.5-6.5 7.5-8.5" stroke-dasharray="3 3"/><circle cx="5" cy="20" r="2"/><path d="M16.5 11.5V3"/><path d="M16.5 3.5h4.5l-1.8 2.2 1.8 2.3h-4.5"/>',
    chevDown: '<path d="M5.5 9.5L12 16l6.5-6.5"/>',
    chevNext: '<path d="M14.5 5.5L8 12l6.5 6.5"/>',
    chevPrev: '<path d="M9.5 5.5L16 12l-6.5 6.5"/>',
    arrowNext: '<path d="M20 12H5M10.5 6L4.5 12l6 6"/>',
    arrowPrev: '<path d="M4 12h15M13.5 6l6 6-6 6"/>',
    bulb: '<path d="M9.5 18h5M10.5 21h3"/><path d="M12 3a6 6 0 0 1 3.6 10.8c-.7.6-1.1 1.2-1.1 2.2h-5c0-1-.4-1.6-1.1-2.2A6 6 0 0 1 12 3z"/><path d="M12 7v4M10 9h4"/>',
    quill: '<path d="M20 4c-6.2 0-12 5-13.6 12L5 20l4-1.4C16 17 20 11 20 4z"/><path d="M5 20C8 14 12 10 17 7"/>',
    soundText: '<path d="M3.5 7h9M3.5 12h6.5M3.5 17h9"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
    textCount: '<path d="M4 6h13M4 10.5h13M4 15h8"/><circle cx="17.5" cy="17" r="3.8"/><path d="M16.2 15.6l2.6 2.8M18.8 15.6l-2.6 2.8"/>',
    sprout: '<path d="M12 21v-8"/><path d="M12 13c0-3.5-2.5-5.5-6.5-5.5 0 4 2.3 6 6.5 5.5zM12 11c0-3.5 2.5-5.5 6.5-5.5 0 4-2.3 6-6.5 5.5z"/>',
    signpost: '<path d="M12 21V9"/><path d="M12 4.5H5L7 7 5 9.5h7zM12 11.5h7L17 14l2 2.5h-7z"/><path d="M8.5 21h7"/>',
    filter: '<path d="M4 5h16l-6.2 7.2V19l-3.6-2v-4.8z"/>'
  };

  /* قواعد اختيار الأيقونة من مسمى الزر: الأخص أولاً.
     عربي وإنجليزي وفرنسي حتى تبقى الأيقونة صحيحة بعد الترجمة. */
  var RULES = [
    ['mute', ['كتم الصوت', 'mute', 'couper le son']],
    ['volume', ['إلغاء الكتم', 'الصوت', 'volume', 'son']],
    ['pause', ['إيقاف مؤقت', 'pause']],
    ['stop', ['إيقاف', 'stop', 'arrêter', 'arreter']],
    ['eyeOff', ['إخفاء', 'اخفاء', 'hide', 'masquer']],
    ['expand', ['ملء العرض', 'ملء الشاشة', 'full width', 'pleine largeur']],
    ['print', ['طباعة', 'print', 'imprimer']],
    ['eye', ['إظهار', 'اظهار', 'كشف', 'اكشف', 'عرض', 'معاينة', 'show', 'reveal', 'view', 'afficher', 'voir']],
    ['zoomIn', ['تكبير', 'zoom in', 'agrandir']],
    ['zoomOut', ['تصغير', 'خفض', 'zoom out', 'réduire', 'reduire']],
    ['close', ['إغلاق', 'اغلاق', 'إلغاء', 'close', 'fermer', 'cancel', 'annuler']],
    ['logout', ['تسجيل الخروج', 'خروج', 'log out', 'logout', 'déconnexion', 'deconnexion']],
    ['userPlus', ['تسجيل حساب', 'حساب جديد', 'register', 'sign up', 'créer un compte', 'creer un compte']],
    ['lock', ['دخول لحساب', 'تسجيل الدخول', 'كلمة المرور', 'login', 'log in', 'connexion']],
    ['user', ['ملفي', 'حسابي', 'ضيف', 'profile', 'guest', 'profil', 'invité', 'invite']],
    ['cert', ['شهادة', 'certificate', 'certificat']],
    ['shield', ['الخصوصية', 'privacy', 'confidentialité', 'confidentialite']],
    ['flag', ['أخطأت', 'بلّغ', 'بلغ عن', 'report', 'signaler']],
    ['trash', ['حذف', 'مسح', 'تصفير', 'delete', 'remove', 'clear', 'reset', 'supprimer', 'effacer', 'réinitialiser']],
    ['save', ['حفظ', 'save', 'enregistrer']],
    ['bookmark', ['علامة عند', 'علامة مرجعية', 'bookmark', 'signet']],
    ['download', ['تنزيل', 'تحميل', 'download', 'télécharger', 'telecharger']],
    ['upload', ['رفع', 'استيراد', 'upload', 'import', 'importer']],
    ['copy', ['نسخ', 'copy', 'copier']],
    ['share', ['مشاركة', 'share', 'partager']],
    ['bulb', ['لماذا هذه الإجابة', 'الفائدة المستفادة', 'فائدة', 'why', 'benefit', 'pourquoi']],
    ['scales', ['مقارنة البدائل', 'مقارنة', 'compare', 'comparer']],
    ['plan', ['القاعدة', 'قاعدة', 'rule', 'règle', 'regle']],
    ['library', ['المصدر والمرجع', 'المصدر', 'المرجع', 'source', 'référence', 'reference']],
    ['book', ['المعنى والتفسير', 'التفسير', 'meaning', 'interprétation', 'interpretation']],
    ['quill', ['ملحوظة لغوية', 'لغوية', 'linguistic', 'linguistique']],
    ['review', ['أسئلة مراجعة', 'مراجعة ذات صلة', 'review questions']],
    ['chat', ['اسأل نور', 'ask nour', 'demander à nour']],
    ['send', ['إرسال', 'ارسال', 'اسأل', 'send', 'ask', 'envoyer', 'demander']],
    ['phone', ['واتساب', 'اتصال', 'whatsapp', 'call', 'appeler']],
    ['mail', ['بريد', 'إيميل', 'email', 'e-mail', 'courriel']],
    ['search', ['بحث', 'ابحث', 'search', 'rechercher']],
    ['filter', ['فلاتر', 'تصفية', 'filter', 'filtrer']],
    ['refresh', ['إعادة محاولة', 'إعادة', 'تحديث', 'جولة جديدة', 'retry', 'refresh', 'again', 'réessayer', 'reessayer', 'actualiser']],
    ['undo', ['تراجع', 'undo', 'annuler']],
    ['edit', ['تعديل', 'تحرير', 'edit', 'modifier']],
    ['radio', ['إذاعة', 'radio']],
    ['mushaf', ['مصحف', 'مصاحف', 'سورة', 'mushaf', 'coran']],
    ['library', ['مكتبة', 'library', 'bibliothèque', 'bibliotheque']],
    ['book', ['كتاب', 'كتب', 'قرآن', 'book', 'livre']],
    ['play', ['ابدأ', 'ابدا', 'تشغيل', 'استماع', 'استمع', 'استئناف', 'متابعة', 'start', 'play', 'listen', 'commencer', 'écouter', 'ecouter']],
    ['grid', ['مستويات', 'الكل', 'levels', 'all', 'niveaux', 'tout']],
    ['trophy', ['مسابقة', 'مسابقات', 'تحدي', 'quiz', 'challenge', 'défi', 'defi']],
    ['chevNext', ['التالي', 'next', 'suivant']],
    ['chevPrev', ['السابق', 'previous', 'précédent', 'precedent']],
    ['arrowNext', ['عودة', 'العودة', 'رجوع', 'back', 'retour']],
    ['list', ['قائمة', 'فهرس', 'list', 'liste']],
    ['review', ['مراجعة أخطائي', 'مراجعة', 'review', 'révision', 'revision']],
    ['plan', ['خطة', 'plan']],
    ['calendar', ['ختمة', 'تقويم', 'تاريخ', 'هجري', 'ميلادي', 'حوّل', 'calendar', 'date', 'calendrier']],
    ['timer', ['مؤقت', 'مؤقّت', 'timer', 'minuteur']],
    ['clock', ['مواقيت', 'وقت', 'دقيقة', 'time', 'minute', 'heure']],
    ['hourglass', ['عمر', 'age', 'âge']],
    ['compass', ['قبلة', 'qibla', 'qibla']],
    ['beads', ['أذكار', 'اذكار', 'تسبيح', 'adhkar', 'tasbih']],
    ['calculator', ['احسب', 'حاسبة', 'حساب', 'calculator', 'calculatrice']],
    ['coins', ['زكاة', 'zakat']],
    ['scales', ['مواريث', 'ميراث', 'فقه', 'inheritance', 'héritage', 'heritage']],
    ['percent', ['نسبة', 'معدل', 'percent', 'pourcentage']],
    ['ruler', ['وحدات', 'تحويل الوحدات', 'units', 'unités', 'unites']],
    ['globe', ['ترجمة', 'ترجمات', 'لغة', 'translation', 'language', 'traduction', 'langue']],
    ['textCount', ['نصوص', 'تشكيل', 'شكّل', 'غربية', 'فارسية', 'مشرقية', 'أرقام', 'text', 'texte']],
    ['chart', ['إحصاء', 'نتائج', 'نتيجة', 'statistics', 'results', 'statistiques', 'résultats', 'resultats']],
    ['target', ['هدف', 'مسار', 'مناسب لي', 'path', 'parcours']],
    ['route', ['سيرة', 'قصص', 'seerah', 'stories', 'histoires']],
    ['quill', ['لغة عربية', 'أدب', 'arabic', 'arabe']],
    ['soundText', ['تسميع', 'تلاوة', 'تجويد', 'recitation', 'récitation']],
    ['tools', ['أدوات', 'أداة', 'tools', 'tool', 'outils', 'outil']],
    ['guide', ['دليل', 'guide']],
    ['info', ['عن المنصة', 'معلومات', 'التفاصيل', 'about', 'à propos', 'a propos']],
    ['home', ['الرئيسية', 'المنصة الرئيسية', 'home', 'accueil']],
    ['signpost', ['انتقال', 'اذهب', 'go', 'aller']],
    ['check', ['أتقنتها', 'تحقق', 'تأكيد', 'موافق', 'صحيح', 'verify', 'confirm', 'vérifier', 'verifier', 'confirmer']],
    ['heart', ['مفضلة', 'إعجاب', 'favorite', 'favourite', 'favori']],
    ['bulb', ['فكرة', 'معرفة', 'knowledge', 'savoir']],
    ['sprout', ['ابدأ رحلتك', 'جديد في الإسلام', 'begin', 'commencer']],
    ['external', ['رابط', 'موقع', 'link', 'site', 'lien']],
    ['plus', ['إضافة', 'اضافة', 'add', 'ajouter']]
  ];

  function norm(t) {
    return String(t || '')
      .replace(/[ً-ٰٟـ]/g, '')
      .replace(/[إأآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
      .replace(/\s+/g, ' ').trim().toLowerCase();
  }
  var NORM_RULES = RULES.map(function (r) {
    return [r[0], r[1].map(norm)];
  });
  function iconFor(label, el) {
    var t = norm(label);
    if (!t) return 'star8';
    if (el && el.classList && el.classList.contains('option')) return 'circle';
    for (var i = 0; i < NORM_RULES.length; i++) {
      var keys = NORM_RULES[i][1];
      for (var j = 0; j < keys.length; j++) {
        if (keys[j] && t.indexOf(keys[j]) !== -1) return NORM_RULES[i][0];
      }
    }
    return 'star8';
  }
  function svg(name) {
    return '<svg class="ic btn-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      (P[name] || P.star8) + '</svg>';
  }

  var SEL = 'button, a.btn, nav.main a, .chip, .lib-chip, .lib-cat-count, ' +
    '.acc-btn, .mx-cross-btn, .mx-card-btn, .nb-actions a, .footer-links a, .our-sites-links a';
  var SKIP = ['lt-calc-key', 'tasbih-btn', 'nm-page', 'nour-tr-ayah',
    'identity-option', 'section-card', 'mx-card', 'lib-card', 'lesson-card',
    'card', 'level', 'ticker-item', 'tick-item', 'skip-link'];

  function hasIcon(el) {
    return !!el.querySelector('svg.ic, svg.btn-ic, svg.ic-foot, img, .identity-ic, .comp-title-icon');
  }
  function decorate(el) {
    if (!el || !el.classList) return;
    for (var i = 0; i < SKIP.length; i++) {
      if (el.classList.contains(SKIP[i])) return;
    }
    /* زر الشرح: الشيفرون في آخره ليس أيقونة مسمى، فتضاف أيقونة
       معبرة قبل عنوان الشرح مع بقاء الشيفرون وشارة الإظهار/الإخفاء */
    if (el.classList.contains('acc-btn')) {
      if (!el.querySelector('.btn-ic')) {
        var accTitle = el.querySelector('.acc-title');
        var accLabel = accTitle ? accTitle.textContent : (el.textContent || '');
        el.insertAdjacentHTML('afterbegin', svg(iconFor(accLabel, el)));
      }
      el.classList.add('has-btn-ic');
      el.setAttribute('data-btn-ic', '1');
      return;
    }
    /* عدّاد الأذكار: أيقونة سبحة بجوار «عدّ: ن من ك» */
    if (el.classList.contains('lt-count-btn')) {
      if (!el.querySelector('.btn-ic')) {
        el.insertAdjacentHTML('afterbegin', svg('beads'));
      }
      el.classList.add('has-btn-ic');
      el.setAttribute('data-btn-ic', '1');
      return;
    }
    if (hasIcon(el)) { el.classList.add('has-btn-ic'); return; }
    var label = (el.textContent || '').replace(/\s+/g, ' ').trim();
    /* زر أيقونة فقط (× أو + أو − أو أسهم): أيقونة بلا مسمى ظاهر */
    if (/^[×✕✖+−\-‹›«»↑↓←→]$/.test(label)) {
      var only = label === '+' ? 'plus' : (label === '−' || label === '-') ? 'minus'
        : (label === '‹' || label === '«') ? 'chevNext'
        : (label === '›' || label === '»') ? 'chevPrev' : 'close';
      el.innerHTML = svg(only);
      el.classList.add('has-btn-ic', 'btn-ic-only');
      el.setAttribute('data-btn-ic', '1');
      return;
    }
    if (!label && !el.getAttribute('aria-label')) return;
    var name = iconFor(label || el.getAttribute('aria-label') || '', el);
    /* شريط حجم الخط: الرمز +/−/× يصير أيقونة والمسمى يبقى */
    var sym = el.querySelector('.ft-sym');
    if (sym) {
      var ft = sym.textContent.trim();
      sym.innerHTML = svg(ft === '+' ? 'plus' : ft === '×' ? 'close' : 'minus');
      el.classList.add('has-btn-ic');
      el.setAttribute('data-btn-ic', '1');
      return;
    }
    /* زر اسأل نور العائم: النجمة النصية تصير أيقونة محادثة */
    var star = el.querySelector('.nb-star');
    if (star) star.outerHTML = svg('chat');
    var clean = label.replace(/^[۞◆▶•+×−\-\s]+/, '').replace(/[\s×+−-]+$/, '').trim();
    var onlyText = el.children.length === 0 ||
      (star && el.children.length <= 1);
    if (onlyText && clean) {
      el.innerHTML = svg(name) + '<span class="btn-label"></span>';
      el.querySelector('.btn-label').textContent = clean;
    } else {
      el.insertAdjacentHTML('afterbegin', svg(name));
    }
    el.classList.add('has-btn-ic');
    el.setAttribute('data-btn-ic', '1');
  }
  function decorateAll(root) {
    var scope = root && root.querySelectorAll ? root : document;
    Array.prototype.forEach.call(scope.querySelectorAll(SEL), decorate);
    if (scope !== document && scope.matches && scope.matches(SEL)) decorate(scope);
  }

  /* شكل موحد يعمل حتى في الصفحات الثابتة ولوحة الإدارة بلا CSS المنصة */
  function injectStyle() {
    if (document.getElementById('btnIconsStyle')) return;
    var st = document.createElement('style');
    st.id = 'btnIconsStyle';
    st.textContent =
      '.btn-ic{width:1.25em;height:1.25em;flex:none;fill:none;stroke:currentColor;' +
      'stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;vertical-align:-.28em}' +
      '.has-btn-ic{display:inline-flex!important;align-items:center;justify-content:center;' +
      'gap:.45em;text-align:center}' +
      '.has-btn-ic .btn-label{min-width:0;overflow-wrap:break-word}' +
      '.btn-ic-only .btn-ic{width:1.15em;height:1.15em}';
    (document.head || document.documentElement).appendChild(st);
  }

  var queued = false;
  function queue() {
    if (queued) return;
    queued = true;
    var run = function () { queued = false; decorateAll(document); };
    if (window.requestAnimationFrame) requestAnimationFrame(run);
    else setTimeout(run, 0);
  }
  function init() {
    injectStyle();
    decorateAll(document);
    if (window.MutationObserver && document.body) {
      new MutationObserver(queue).observe(document.body, { childList: true, subtree: true });
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else { init(); }
  window.NourButtonIcons = { decorateAll: decorateAll, iconFor: iconFor };
})();
