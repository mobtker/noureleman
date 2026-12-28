/* app.js — واجهة منصة «اختبر معلوماتك — نور الإيمان والمعرفة» (SPA بلا خادم) */
(function () {
  'use strict';
  var Core = window.QuizCore, Store = window.Store;
  var app = document.getElementById('app');
  var nav = document.getElementById('mainNav');
  var catalog = null;
  var CATEGORIES = ['الكل', 'قرآن وعلوم شرعية', 'سيرة وقصص', 'لغات للكبار', 'لغة ومعرفة', 'تاريخ وجغرافيا', 'علوم وحياة', 'ذكاء', 'أطفال'];
  /* لون سادة مميز لعنوان كل تصنيف في الواجهة الرئيسية */
  var CATEGORY_COLORS = {
    'قرآن وعلوم شرعية': '#0e5a3c',
    'سيرة وقصص': '#8a5a1d',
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
    phones: '01152673101 · 01096494219',
    email: 'mobtker@gmail.com'
  };


  /* ============================================================
     أيقونات SVG خطية بهوية المنصة (زمردي/ذهبي، currentColor)
     خريطة واحدة لكل مسابقة وتصنيف وأداة وقسم وزر رئيسي.
     بلا صور ذوات أرواح وبلا صليب ولا هلال ولا رموز ماسونية.
     الحجم موحد من CSS (.ic) والتباين يتبع لون النص (AA).
     ============================================================ */
  function txt(t, size) {
    return '<text class="no-translate-text" x="12" y="16.5" text-anchor="middle" font-size="' + (size || 12) +
      '" font-weight="700" fill="currentColor" stroke="none">' + t + '</text>';
  }
  var ARCH = '<path d="M5 21v-9a7 7 0 0 1 14 0v9"/><path d="M3 21h18"/>';
  var BOOK = '<path d="M12 6.5C10 5 7.4 4.5 4 4.5v14c3.4 0 6 .5 8 2 2-1.5 4.6-2 8-2v-14c-3.4 0-6 .5-8 2z"/><path d="M12 6.5v14"/>';
  var SPARK = '<polygon points="12,2 13.4,8.6 20,10 13.4,11.4 12,18 10.6,11.4 4,10 10.6,8.6" fill="currentColor" stroke="none"/>';
  var BEADS = '<circle cx="12" cy="4.6" r="1.7" fill="currentColor" stroke="none"/>' +
    '<circle cx="17.2" cy="6.8" r="1.7" fill="currentColor" stroke="none"/>' +
    '<circle cx="19.4" cy="12" r="1.7" fill="currentColor" stroke="none"/>' +
    '<circle cx="17.2" cy="17.2" r="1.7" fill="currentColor" stroke="none"/>' +
    '<circle cx="6.8" cy="17.2" r="1.7" fill="currentColor" stroke="none"/>' +
    '<circle cx="4.6" cy="12" r="1.7" fill="currentColor" stroke="none"/>' +
    '<circle cx="6.8" cy="6.8" r="1.7" fill="currentColor" stroke="none"/>' +
    '<path d="M12 19.4v2.1M9.8 21.5h4.4"/>';
  var ICONS = {
    star8: '<rect x="6" y="6" width="12" height="12"/><rect x="6" y="6" width="12" height="12" transform="rotate(45 12 12)"/><circle cx="12" cy="12" r="2.1" fill="currentColor" stroke="none"/>',
    spark: SPARK,
    book: BOOK,
    bookStar: '<path d="M12 9.5C10.2 8.2 7.8 7.7 5 7.7V19c2.8 0 5.2.5 7 1.8 1.8-1.3 4.2-1.8 7-1.8V7.7c-2.8 0-5.2.5-7 1.8z"/><path d="M12 9.5v11.3"/>' +
      '<polygon points="12,1.6 13.1,4.9 16.4,6 13.1,7.1 12,10.4 10.9,7.1 7.6,6 10.9,4.9" fill="currentColor" stroke="none"/>',
    mushaf: BOOK + '<path d="M16.5 4.6v6l-2-1.6-2 1.6v-6"/>',
    scroll: '<path d="M8 3.5h8.5a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H8"/><path d="M8 3.5a3 3 0 0 0-3 3v11a3 3 0 0 0 3 3"/><path d="M9 8.5h6.5M9 12.5h6.5"/>',
    scrollQuote: '<path d="M8 3.5h8.5a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H8"/><path d="M8 3.5a3 3 0 0 0-3 3v11a3 3 0 0 0 3 3"/>' +
      '<path d="M10.2 8.2c-.9.3-1.5 1-1.5 2v1.6h2.4V9.4H9.9c.1-.5.4-.8.9-1zM15.4 8.2c-.9.3-1.5 1-1.5 2v1.6h2.4V9.4h-1.2c.1-.5.4-.8.9-1z" fill="currentColor" stroke="none"/><path d="M9 15.5h6.5"/>',
    route: '<path d="M5 20c6.5 0 2.5-6.5 7.5-8.5" stroke-dasharray="3 3"/><circle cx="5" cy="20" r="2"/>' +
      '<path d="M16.5 11.5V3"/><path d="M16.5 3.5h4.5l-1.8 2.2 1.8 2.3h-4.5"/>',
    scales: '<path d="M12 4v13M7.5 20.5h9M12 6.5H5m7 0h7"/><circle cx="12" cy="4" r="1.4" fill="currentColor" stroke="none"/>' +
      '<path d="M5 6.5L2.6 11.5a3.4 3.4 0 0 0 4.8 0zM19 6.5l-2.4 5a3.4 3.4 0 0 0 4.8 0z"/><path d="M9.5 17h5l1 3.5h-7z"/>',
    soundText: '<path d="M3.5 7h9M3.5 12h6.5M3.5 17h9"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
    mirrorPages: '<path d="M12 5v14"/><path d="M12 5C10 3.8 7.5 3.5 5 4v13c2.5-.5 5-.2 7 1"/><path d="M12 5c2-1.2 4.5-1.5 7-1v13c-2.5-.5-5-.2-7 1"/><path d="M7.2 9h2.4M14.4 9h2.4M7.2 12.5h2.4M14.4 12.5h2.4"/>',
    bookSearch: '<path d="M11 7C9.2 5.7 6.8 5.2 4 5.2v13c2.8 0 5.2.5 7 1.8 1.8-1.3 4.2-1.8 7-1.8V5.2c-2.8 0-5.2.5-7 1.8z"/><path d="M11 7v12.8"/>' +
      '<circle cx="16.8" cy="16.8" r="3.6"/><path d="M19.4 19.4L21.5 21.5"/>',
    rings: '<circle cx="9" cy="12" r="5.6"/><circle cx="15" cy="12" r="5.6"/>',
    quill: '<path d="M20 4c-6.2 0-12 5-13.6 12L5 20l4-1.4C16 17 20 11 20 4z"/><path d="M5 20C8 14 12 10 17 7"/>',
    quillSpark: '<path d="M19 7c-5.4.4-10.4 4.6-12 11L5.6 20l2.4-1C14.6 17.4 18.4 12.6 19 7z"/><path d="M5.6 20C8.2 14.6 11.6 11 16 8.4"/>' +
      '<polygon points="19.5,1.8 20.3,4.2 22.7,5 20.3,5.8 19.5,8.2 18.7,5.8 16.3,5 18.7,4.2" fill="currentColor" stroke="none"/>',
    trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 5.5H4.5a2.8 2.8 0 0 0 2.9 4.4M17 5.5h2.5a2.8 2.8 0 0 1-2.9 4.4"/><path d="M12 14v3.5M8.5 20.5h7M10 17.5h4l.7 3H9.3z"/>',
    arabic: ARCH + txt('ع', 13),
    english: ARCH + txt('A', 13),
    arabicGrammar: '<path d="M8 4H5v16h3M16 4h3v16h-3"/>' + txt('ع', 12),
    englishGrammar: '<path d="M8 4H5v16h3M16 4h3v16h-3"/>' + txt('A', 12),
    globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3.2 9h17.6M3.2 15h17.6"/>',
    bulb: '<path d="M9.5 18h5M10.5 21h3"/><path d="M12 3a6 6 0 0 1 3.6 10.8c-.7.6-1.1 1.2-1.1 2.2h-5c0-1-.4-1.6-1.1-2.2A6 6 0 0 1 12 3z"/><path d="M12 7v4M10 9h4"/>',
    quote: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9A1.5 1.5 0 0 1 18.5 16H9l-5 4z"/>' +
      '<path d="M9.6 8.4c-1 .3-1.6 1.1-1.6 2.2v1.8h2.6V9.8H9.4c.1-.6.5-.9 1-1.1zM15.2 8.4c-1 .3-1.6 1.1-1.6 2.2v1.8h2.6V9.8H15c.1-.6.5-.9 1-1.1z" fill="currentColor" stroke="none"/>',
    signpost: '<path d="M12 21V9"/><path d="M12 4.5H5L7 7 5 9.5h7zM12 11.5h7L17 14l2 2.5h-7z"/><path d="M8.5 21h7"/>',
    dome: '<path d="M5 20.5v-5.5a7 7 0 0 1 14 0v5.5"/><path d="M3 20.5h18M12 8V5"/><circle cx="12" cy="3.8" r="1.3" fill="currentColor" stroke="none"/><path d="M10 20.5v-3.8a2 2 0 0 1 4 0v3.8"/>',
    globePin: '<circle cx="10.5" cy="13.5" r="7.5"/><ellipse cx="10.5" cy="13.5" rx="3.2" ry="7.5"/><path d="M3.2 10.5h14.6M3.4 16.5h14.2"/>' +
      '<path d="M18.5 2.5a3.4 3.4 0 0 1 3.4 3.4c0 2.5-3.4 5.6-3.4 5.6s-3.4-3.1-3.4-5.6a3.4 3.4 0 0 1 3.4-3.4z"/><circle cx="18.5" cy="5.9" r="1.2" fill="currentColor" stroke="none"/>',
    atom: '<circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none"/><ellipse cx="12" cy="12" rx="9.5" ry="4"/><ellipse cx="12" cy="12" rx="9.5" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.5" ry="4" transform="rotate(120 12 12)"/>',
    flask: '<path d="M10 3h4M10.5 3v5.5L5 18a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18L13.5 8.5V3"/><path d="M7.5 14.5h9"/><circle cx="10.5" cy="17.5" r="1" fill="currentColor" stroke="none"/><circle cx="14" cy="16" r=".8" fill="currentColor" stroke="none"/>',
    chip: '<rect x="7" y="7" width="10" height="10" rx="1.5"/><rect x="10.2" y="10.2" width="3.6" height="3.6"/>' +
      '<path d="M9.5 7V3.5M14.5 7V3.5M9.5 20.5V17M14.5 20.5V17M7 9.5H3.5M7 14.5H3.5M20.5 9.5H17M20.5 14.5H17"/>',
    computer: '<rect x="3" y="4" width="18" height="12.5" rx="2"/><path d="M9 20.5h6M12 16.5v4"/>' +
      '<circle cx="12" cy="10.2" r="3.4"/><ellipse cx="12" cy="10.2" rx="1.6" ry="3.4"/><path d="M8.7 8.8h6.6M8.7 11.6h6.6"/>',
    apple: '<path d="M12 8c-1.2-1.6-3.4-2.2-5.2-1.2C4.4 8.1 4 12 5.6 15.6c1.2 2.8 3 5 4.6 5 1 0 1.4-.5 1.8-.5s.8.5 1.8.5c1.6 0 3.4-2.2 4.6-5C20 12 19.6 8.1 17.2 6.8 15.4 5.8 13.2 6.4 12 8z"/>' +
      '<path d="M12 8c0-2.2 1.2-3.8 3.2-4.5.3 2.2-1 4-3.2 4.5z"/>',
    puzzle: '<path d="M9 4.5A2.3 2.3 0 1 1 13.6 4.5H19v5.4a2.3 2.3 0 1 0 0 4.6V20h-5.4a2.3 2.3 0 1 0-4.6 0H4v-5.5a2.3 2.3 0 1 1 0-4.6V4.5z"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.4"/><circle cx="12" cy="12" r="1.9" fill="currentColor" stroke="none"/>',
    calculator: '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M9 7.5h6"/>' +
      '<circle cx="9.3" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="14.7" cy="12" r="1" fill="currentColor" stroke="none"/>' +
      '<circle cx="9.3" cy="15.5" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="15.5" r="1" fill="currentColor" stroke="none"/><circle cx="14.7" cy="15.5" r="1" fill="currentColor" stroke="none"/>',
    blocks: '<rect x="3.5" y="13" width="8" height="8" rx="1"/><rect x="12.5" y="13" width="8" height="8" rx="1"/><path d="M12 3.5l4.5 7h-9z"/>',
    kidsArabic: '<rect x="4" y="9" width="10" height="11" rx="1.5"/><rect x="14" y="13" width="6.5" height="7" rx="1.5"/>' +
      '<text class="no-translate-text" x="9" y="17.5" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor" stroke="none">أ</text>',
    kidsEnglish: '<rect x="4" y="9" width="10" height="11" rx="1.5"/><rect x="14" y="13" width="6.5" height="7" rx="1.5"/>' +
      '<text class="no-translate-text" x="9" y="17.5" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor" stroke="none">A</text>',
    abacus: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 9.3h16M4 14.7h16"/>' +
      '<circle cx="8" cy="6.7" r="1.6"/><circle cx="12" cy="6.7" r="1.6"/><circle cx="16.5" cy="12" r="1.6"/><circle cx="8" cy="17.3" r="1.6"/><circle cx="12" cy="17.3" r="1.6"/>',
    medallion99: '<rect x="5.5" y="5.5" width="13" height="13"/><rect x="5.5" y="5.5" width="13" height="13" transform="rotate(45 12 12)"/>' + txt('٩٩', 9),
    beads: BEADS,
    city: '<path d="M4 21V10.5h6V21M10 21V4.5h7V21M17 21v-7.5h3.5V21M2.5 21h19"/>' +
      '<path d="M12.6 8h.01M14.8 8h.01M12.6 11h.01M14.8 11h.01M6.2 14h.01" stroke-width="2.4"/><path d="M12.3 21v-3a1.2 1.2 0 0 1 2.4 0v3"/>',
    library: '<path d="M5 20.5V5a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 10 5v15.5M10 20.5V5a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 15 5v15.5"/>' +
      '<path d="M15.8 5.4l3.6 1-3.9 14-3.6-1"/><path d="M3 20.5h18"/>',
    radio: '<path d="M12 21l-3.5-9m3.5 9l3.5-9"/><circle cx="12" cy="11" r="1.8" fill="currentColor" stroke="none"/>' +
      '<path d="M8.2 7.2a5.4 5.4 0 0 1 7.6 0M5.6 4.6a9.2 9.2 0 0 1 12.8 0"/><path d="M7.5 21h9"/>',
    tools: '<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="12" r="2.2"/><circle cx="17" cy="17" r="2.2"/>',
    guide: '<path d="M9 4L3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4z"/><path d="M9 4v14M15 6v14"/><circle cx="12" cy="11" r="2"/>',
    noor: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9A1.5 1.5 0 0 1 18.5 16H9l-5 4z"/>' +
      '<polygon points="12,6.2 13,9 15.8,10 13,11 12,13.8 11,11 8.2,10 11,9" fill="currentColor" stroke="none"/>',
    compass: '<circle cx="12" cy="12" r="9"/><polygon points="15.5,8.5 13.4,13.4 8.5,15.5 10.6,10.6"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/>',
    inheritance: '<circle cx="12" cy="5" r="2.6"/><path d="M12 7.6v3.9M5 14.5v-2a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v2"/>' +
      '<circle cx="5" cy="17.5" r="2.6"/><circle cx="12" cy="17.5" r="2.6"/><circle cx="19" cy="17.5" r="2.6"/>',
    calendarCheck: '<rect x="4" y="5.5" width="16" height="15" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/><path d="M9 15.5l2.2 2.2L15.5 13.4"/>',
    calendar: '<rect x="4" y="5.5" width="16" height="15" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01" stroke-width="2.4"/>',
    textCount: '<path d="M4 6h13M4 10.5h13M4 15h8"/><circle cx="17.5" cy="17" r="3.8"/><path d="M16.2 15.6l2.6 2.8M18.8 15.6l-2.6 2.8"/>',
    hourglass: '<path d="M6.5 3.5h11M6.5 20.5h11M7.5 3.5c0 5 4.5 5.5 4.5 8.5s-4.5 3.5-4.5 8.5M16.5 3.5c0 5-4.5 5.5-4.5 8.5s4.5 3.5 4.5 8.5"/>',
    ruler: '<rect x="2.5" y="9" width="19" height="7" rx="1.5" transform="rotate(-18 12 12)"/>' +
      '<path d="M7 8.2l1 2.6M11 7l1 2.6M15 5.8l1 2.6"/>',
    numerals: '<path d="M4 8.5h11M12.5 5.5L15.5 8.5l-3 3M20 15.5H9M11.5 12.5L8.5 15.5l3 3"/>' +
      '<text x="6.5" y="7" font-size="6.5" font-weight="700" fill="currentColor" stroke="none">123</text>',
    percent: '<circle cx="12" cy="12" r="9"/>' + txt('٪', 13),
    plan: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4.5a3 3 0 0 1 6 0"/>' +
      '<path d="M8.5 11l1.6 1.6L13 9.8M8.5 16l1.6 1.6L13 14.8M15 11h1.5M15 16h1.5"/>',
    coins: '<circle cx="9.5" cy="9.5" r="6"/><circle cx="15.5" cy="15.5" r="6"/>' +
      '<text x="9.5" y="12.8" text-anchor="middle" font-size="8" font-weight="700" fill="currentColor" stroke="none">٪</text>',
    dateConvert: '<rect x="3" y="6" width="10" height="9" rx="1.5"/><path d="M3 9.5h10"/>' +
      '<rect x="11" y="12" width="10" height="9" rx="1.5"/><path d="M11 15.5h10"/>' +
      '<path d="M15.5 5.5h4M17.8 3.8L19.5 5.5l-1.7 1.7M8.5 18.5h-4M6.2 16.8L4.5 18.5l1.7 1.7"/>',
    prayerSun: '<path d="M6.5 17a5.5 5.5 0 0 1 11 0"/><path d="M12 6.5V3.5M5.8 9L3.7 6.9M18.2 9l2.1-2.1M3 17h18M5.5 20.5h13"/>',
    timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.8 2M9.5 3h5M12 3v3"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M15.8 15.8L20.5 20.5"/>',
    play: '<circle cx="12" cy="12" r="9"/><polygon points="10,8.2 16,12 10,15.8" fill="currentColor" stroke="none"/>',
    print: '<path d="M7 8V3.5h10V8"/><rect x="4" y="8" width="16" height="8" rx="2"/><path d="M7 13.5h10v7H7z"/><path d="M9.5 17.5h5"/>',
    share: '<circle cx="6" cy="12" r="2.8"/><circle cx="17.5" cy="5.5" r="2.8"/><circle cx="17.5" cy="18.5" r="2.8"/><path d="M8.5 10.6l6.5-3.8M8.5 13.4l6.5 3.8"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="M8.2 12.4l2.6 2.6 5-5.6"/>',
    lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><circle cx="12" cy="15.2" r="1.5" fill="currentColor" stroke="none"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3.2"/>',
    phone: '<circle cx="12" cy="12" r="9.5"/><path d="M8.6 7.2c.3-.3.8-.3 1.1 0l1.2 1.4c.3.3.3.8 0 1.1l-.7.8a8.6 8.6 0 0 0 3.3 3.3l.8-.7c.3-.3.8-.3 1.1 0l1.4 1.2c.3.3.3.8 0 1.1l-.9 1c-.3.4-.8.6-1.3.5-3.9-.7-7.9-4.7-8.6-8.6-.1-.5.1-1 .5-1.3z"/>',
    chevDown: '<path d="M5.5 9.5L12 16l6.5-6.5"/>',
    arrowNext: '<path d="M20 12H5M10.5 6L4.5 12l6 6"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20.5 3.5v4.5H16"/>',
    review: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H20v13.5H5.5A1.5 1.5 0 0 0 4 19z"/><path d="M4 19a1.5 1.5 0 0 1 1.5-1.5H20V21H5.5A1.5 1.5 0 0 1 4 19z"/><path d="M8.5 9l2.2 2.2L15.5 6.6"/>',
    cert: '<rect x="3.5" y="5" width="17" height="12" rx="2"/><path d="M7 9.5h10M7 13h6"/><circle cx="16.8" cy="17.8" r="2.6"/><path d="M15.6 20l-.8 2 2-1.1 2 1.1-.8-2"/>',
    user: '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
    shield: '<path d="M12 3l7 2.5V11c0 4.8-3 8.4-7 10-4-1.6-7-5.2-7-10V5.5z"/><path d="M9 11.6l2.2 2.2 4-4.4"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r="1.3" fill="currentColor" stroke="none"/>',
    heart: '<path d="M12 20S4 15.2 4 9.6A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8 2.6C20 15.2 12 20 12 20z"/>',
    download: '<path d="M12 4v10.5M7.5 10.5L12 15l4.5-4.5"/><path d="M4.5 19.5h15"/>',
    external: '<path d="M10 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-4"/><path d="M14.5 4H20v5.5M19.5 4.5L11 13"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    sprout: '<path d="M12 21v-8"/><path d="M12 13c0-3.5-2.5-5.5-6.5-5.5 0 4 2.3 6 6.5 5.5zM12 11c0-3.5 2.5-5.5 6.5-5.5 0 4-2.3 6-6.5 5.5z"/>',
    column: '<path d="M4 4.5h16M5.5 7.5h13M7 7.5v9M10.3 7.5v9M13.7 7.5v9M17 7.5v9M5.5 19.5h13M4 16.5h16"/>',
    dict: BOOK + '<text class="no-translate-text" x="8" y="13.5" text-anchor="middle" font-size="7" font-weight="700" fill="currentColor" stroke="none">ع</text><text x="16" y="13.5" text-anchor="middle" font-size="7" font-weight="700" fill="currentColor" stroke="none">A</text>'
  };
  function ic(name, cls) {
    return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      (ICONS[name] || ICONS.star8) + '</svg>';
  }
  function icLabel(name, label, cls) {
    return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" role="img" aria-label="' +
      esc(label) + '" focusable="false">' + (ICONS[name] || ICONS.star8) + '</svg>';
  }
  /* أيقونة كل مسابقة (٣٥ مع «الكمبيوتر والإنترنت» القادمة) */
  var COMP_ICONS = {
    quran: 'bookStar', hadith: 'scrollQuote', seerah: 'route', fiqh: 'scales',
    tajweed: 'soundText', quran_mutashabihat: 'mirrorPages', quran_understanding: 'bookSearch',
    prophets_stories: 'scroll', companions_stories: 'rings', scholars_stories: 'quill',
    success_stories: 'trophy', arabic: 'arabic', arabic_masterpieces: 'quillSpark',
    english_adults: 'english', english_grammar: 'englishGrammar', arabic_grammar: 'arabicGrammar',
    general_knowledge: 'bulb', proverbs: 'quote', what_would_you_do: 'signpost',
    islamic_history: 'dome', world_geography: 'globePin', science: 'atom',
    technology_ai: 'chip', computer_internet: 'computer', health_nutrition: 'apple',
    iq_adults: 'puzzle', iq_youth: 'target', mental_math: 'calculator',
    iq_children: 'blocks', kids_arabic: 'kidsArabic', kids_english: 'kidsEnglish',
    kids_numbers: 'abacus', asma_allah: 'medallion99', adhkar: 'beads', islamic_cities: 'city'
  };
  function compIconName(c) { return COMP_ICONS[c && c.slug] || 'star8'; }
  /* أيقونة اسم المسابقة داخل إطار نجمي داكن بلونها: أبيض سميك الخط
     على خلفية مغمقة من لون المسابقة، بتناقض محسوب لا يقل عن 4.5 */
  function compTitleIcon(c, cls) {
    return '<span class="comp-title-icon" style="--comp-color:' + esc(c && c.color || '#0b4335') +
      '" aria-hidden="true">' + ic(compIconName(c), cls || 'ic-comp-title') + '</span>';
  }
  var CAT_ICONS = {
    'الكل': 'grid', 'قرآن وعلوم شرعية': 'bookStar', 'سيرة وقصص': 'route',
    'لغات للكبار': 'dict', 'لغة ومعرفة': 'bulb', 'تاريخ وجغرافيا': 'globePin',
    'علوم وحياة': 'flask', 'ذكاء': 'puzzle', 'أطفال': 'blocks'
  };
  /* أيقونات تصنيفات المكتبة الخمسة عشر */
  var LIB_ICONS = {
    'قرآن وتفسير': 'bookSearch', 'حديث وشروحه': 'scrollQuote', 'فقه وأصوله': 'scales',
    'لغة عربية وأدب': 'quill', 'تاريخ إسلامي وتراجم': 'dome', 'سيرة نبوية': 'route',
    'عقيدة': 'shield', 'تزكية وأخلاق': 'sprout', 'تجويد وقراءات': 'soundText',
    'علوم وطب وفلك': 'atom', 'أذكار وأدعية': 'beads', 'تاريخ وجغرافيا': 'globePin',
    'فلسفة ومنطق': 'column', 'تربية وأطفال': 'blocks', 'معاجم وموسوعات': 'dict'
  };
  /* أيقونة الأداة من عنوان بطاقتها (١٦ أداة + مداخل الإذاعة والمصحف والمكتبة) */
  var TOOL_TITLE_ICONS = [
    ['إذاعة القرآن', 'radio'], ['المصحف المعلم', 'mushaf'], ['المكتبة', 'library'],
    ['أذكار', 'beads'], ['القبلة', 'compass'], ['مواريث', 'inheritance'],
    ['ختمة', 'calendarCheck'], ['عدّاد النصوص', 'textCount'], ['آلة حاسبة', 'calculator'],
    ['العمر', 'hourglass'], ['الوحدات', 'ruler'], ['الأرقام', 'numerals'],
    ['نسبة النجاح', 'percent'], ['مؤقّت', 'timer'], ['خطة المراجعة', 'plan'],
    ['زكاة', 'coins'], ['التاريخ الهجري', 'dateConvert'], ['عدّاد التسبيح', 'beads'],
    ['مواقيت الصلاة', 'prayerSun']
  ];
  function toolIconForTitle(title) {
    for (var i = 0; i < TOOL_TITLE_ICONS.length; i++) {
      if (title.indexOf(TOOL_TITLE_ICONS[i][0]) !== -1) return TOOL_TITLE_ICONS[i][1];
    }
    return null;
  }
  /* تزيين عناوين وأزرار تصل من وحدات أخرى (أدوات/مكتبة/مصحف/إذاعة)
     بأيقونات SVG بدل الرموز النصية، دون تعديل ملفاتها أو بياناتها. */
  function decorateIcons(root) {
    if (!root || !root.querySelectorAll) return;
    Array.prototype.forEach.call(root.querySelectorAll(
      '.tool-card > h3, .qa-panel h3, .lib-hero h2, main > h2, .panel > h2'), function (h) {
      if (h.getAttribute('data-ic-done')) return;
      var title = h.textContent.replace(/[۞◆▶]/g, '').trim();
      var name = toolIconForTitle(title) ||
        (title.indexOf('أدوات') !== -1 ? 'tools' : null) ||
        (title.indexOf('اختر تلاوتك') !== -1 ? 'mushaf' : null) ||
        (title.indexOf('التسميع') !== -1 ? 'soundText' : null);
      if (!name) return;
      h.setAttribute('data-ic-done', '1');
      h.innerHTML = ic(name, 'ic-head') + '<span>' + esc(title) + '</span>';
      h.classList.add('has-ic');
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-lt-acc-btn]'), function (b) {
      if (b.getAttribute('data-ic-done')) return;
      var g = b.getAttribute('data-lt-acc-btn');
      var name = g === 'worship' ? 'beads' : (g === 'study' ? 'plan' : 'calculator');
      b.setAttribute('data-ic-done', '1');
      b.innerHTML = b.innerHTML.replace('۞', ic(name, 'ic-head'));
      b.classList.add('has-ic');
    });
    Array.prototype.forEach.call(root.querySelectorAll('.lib-cat-count, .lib-chip'), function (b) {
      if (b.getAttribute('data-ic-done')) return;
      var t = b.textContent;
      for (var cat in LIB_ICONS) {
        if (t.indexOf(cat) !== -1) {
          b.setAttribute('data-ic-done', '1');
          b.insertAdjacentHTML('afterbegin', ic(LIB_ICONS[cat], 'ic-chip'));
          b.classList.add('has-ic');
          break;
        }
      }
    });
    Array.prototype.forEach.call(root.querySelectorAll(
      '.lib-cover-star, .qa-entry-star, .qa-hero-star'), function (el) {
      if (el.getAttribute('data-ic-done')) return;
      el.setAttribute('data-ic-done', '1');
      el.innerHTML = ic(el.classList.contains('lib-cover-star') ? 'bookStar' : 'spark', 'ic-star');
    });
    Array.prototype.forEach.call(root.querySelectorAll('.btn, button, a'), function (b) {
      if (b.getAttribute('data-ic-done') || b.children.length) return;
      var t = b.textContent.trim();
      if (t.indexOf('▶') === 0) {
        b.setAttribute('data-ic-done', '1');
        b.innerHTML = ic('play') + '<span>' + esc(t.replace('▶', '').trim()) + '</span>';
        b.classList.add('has-ic');
      }
    });
  }
  /* لوجو التذييل وأيقونة العين بدل الإيموجي (الهيدر يحمل اللوجو من assets) */
  function decorateChrome() {
    Array.prototype.forEach.call(document.querySelectorAll(
      '.visitor-topbar > span[aria-hidden], .visitor-counter > span[aria-hidden]'), function (sp) {
      if (sp.getAttribute('data-ic-done')) return;
      sp.setAttribute('data-ic-done', '1');
      sp.innerHTML = ic('eye', 'ic-eye');
    });
    var foot = document.querySelector('footer.site .wrap');
    if (foot && !foot.querySelector('.footer-brand')) {
      foot.insertAdjacentHTML('afterbegin',
        '<div class="footer-brand"><img src="assets/logo-inverse.svg" alt="لوجو نور الإيمان والمعرفة: كتاب مفتوح تعلوه ومضة نور" width="56" height="56">' +
        '<div><strong>نور الإيمان والمعرفة</strong><span>افهم، تدرّب، وارتقِ</span></div></div>');
    }
    var links = document.querySelectorAll('.footer-links a');
    var footIcons = { '#/login': 'user', '#/login/register': 'user', '#/login/login': 'lock', '#/dashboard': 'grid', '#/verify': 'cert',
      '#/guide': 'guide', '#/privacy': 'shield', '#/sources': 'scroll', '#/about': 'info' };
    Array.prototype.forEach.call(links, function (a) {
      if (a.getAttribute('data-ic-done')) return;
      var name = footIcons[a.getAttribute('href')];
      if (!name) return;
      a.setAttribute('data-ic-done', '1');
      a.innerHTML = ic(name) + '<span>' + esc(a.textContent.trim()) + '</span>';
      a.classList.add('has-ic');
    });
  }
  var decorateQueued = false;
  function queueDecorate() {
    if (decorateQueued) return;
    decorateQueued = true;
    var run = function () { decorateQueued = false; decorateIcons(app); };
    if (window.requestAnimationFrame) requestAnimationFrame(run); else setTimeout(run, 0);
  }
  if (window.MutationObserver && app) {
    new MutationObserver(queueDecorate).observe(app, { childList: true, subtree: true });
  }
  decorateChrome();

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function num(n) { return window.NourNum ? window.NourNum.fmt(n) : Number(n).toLocaleString('en-US'); }
  /* صيغ العدد العربية من core: مستوى/مستويان/مستويات، سؤال/أسئلة، محطة/محطات */
  function cnt(n, kind) { return Core.countLabel(n, kind, num); }
  function cntWord(n, kind) { return Core.countWord(n, kind); }
  function localBadge() { return ' <span class="badge badge-local">محلي</span>'; }
  var GUEST_LIMIT_TEXT = 'بلغت حد التدريب. لا تحفظ جولة الضيف ولا تفتح مستوى ولا تصدر شهادة';
  /* بيان قبل بدء الجولة: ما يُحفظ ومن يراه */
  function preRoundNotice(user) {
    return user
      ? '<p class="panel storage-notice">حسابك: نتيجتك وتقدمك وشهاداتك محفوظة في حسابك وتُرحَّل لقاعدة بيانات المنصة فور ربطها.</p>'
      : '<p class="panel storage-notice">ضيف: لا تُحفظ نتيجتك، ولا تُفتح مستويات، ولا تصدر شهادة. ' +
        'للحفظ في حسابك أنشئ <a href="#/login/register">حساباً كاملاً</a>.</p>';
  }
  function settings() { return Store.getSettings(); }
  function compBySlug(slug) {
    return catalog.competitions.filter(function (c) { return c.slug === slug; })[0];
  }
  function requireUser() {
    var u = Store.currentUser();
    if (!u) { location.hash = '#/login'; return null; }
    return u;
  }

  /* اسأل نور: ينادي البوت إن حُمّل، وإلا يفتح الدليل */
  function openNoor() {
    if (window.NoorBot && typeof window.NoorBot.open === 'function') window.NoorBot.open();
    else location.hash = '#/guide';
  }
  function wireNoorButtons(root) {
    Array.prototype.forEach.call((root || document).querySelectorAll('[data-noor-open]'), function (b) {
      if (b.getAttribute('data-noor-wired')) return;
      b.setAttribute('data-noor-wired', '1');
      b.addEventListener('click', openNoor);
    });
  }

  /* تنقل رئيسي قصير: سبعة بنود فقط. بقية الروابط (ملف/تحقق/خصوصية/مصادر/عن)
     في تذييل الصفحة حتى لا يزدحم التنقل. */
  function renderNav() {
    var route0 = (location.hash || '#/').replace(/^#\//, '').split('/')[0];
    function item(href, label, key, icon, i18nKey) {
      var active = route0 === key ||
        (key === 'masahif' && ['mushaf', 'madinah', 'tasmee'].indexOf(route0) !== -1);
      return '<a href="' + href + '"' + (active ? ' class="active" aria-current="page"' : '') +
        '>' + ic(icon, 'ic-nav') + '<span' + (i18nKey ? ' data-i18n="' + i18nKey + '"' : '') + '>' + label + '</span></a>';
    }
    /* ترتيب منطقي: تدريب، قراءة، تلاوة، استماع، أدوات، دليل، مساعد */
    nav.innerHTML =
      item('#/', 'المسابقات', '', 'trophy', 'nav_competitions') +
      item('#/library', 'المكتبة', 'library', 'library', 'nav_library') +
      item('#/masahif', 'المصاحف', 'masahif', 'mushaf', 'nav_masahif') +
      item('#/radio', 'إذاعة القرآن', 'radio', 'radio', 'nav_radio') +
      item('#/tools', 'الأدوات', 'tools', 'tools', 'nav_tools') +
      item('#/guide', 'الدليل', 'guide', 'guide', 'nav_guide') +
      '<button type="button" data-noor-open>' + ic('noor', 'ic-nav') + '<span data-i18n="nav_ask_noor">اسأل نور</span></button>';
    if (window.NourI18n) window.NourI18n.apply(nav);
    wireNoorButtons(nav);
  }

  var NEW_COMP_NAMES = ['أسماء الله الحسنى شرحاً وتدريباً', 'الأذكار والأدعية المأثورة', 'معالم ومدن إسلامية'];
  function isNewComp(c) { return c.isNew === true || c.slug === 'computer_internet' || NEW_COMP_NAMES.indexOf(c.name) !== -1; }
  /* موضع «الكمبيوتر والإنترنت» في العرض بعد «التقنية والذكاء الاصطناعي»
     مباشرة داخل «علوم وحياة» بصرف النظر عن order في الكتالوج */
  function compOrder(c) { return c.slug === 'computer_internet' ? 22.5 : (c.order || 0); }
  function normAr(t) {
    return String(t || '').replace(/[\u064B-\u0652\u0640]/g, '')
      .replace(/[إأآا]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').toLowerCase().trim();
  }


  /* ---------------- شريط «لمحات المنصة» ----------------
     مرة واحدة في تدفق الرئيسية خارج الترويسة اللاصقة، بروابط حقيقية.
     مكتباً: حركة RTL من اليسار لليمين 38px/ثانية بنسخة بصرية مكررة
     خفية دلالياً. هاتفاً: بند واحد كل 7 ثوانٍ. إيقاف عند الماوس
     والتركيز، وأول لمس يوقف ويتيح التمرير اليدوي، وزر إخفاء،
     وprefers-reduced-motion يوقف التلقائي ويترك الروابط للتمرير. */
  var tickerCleanup = null;
  function platformTickerHTML() {
    var items = Core.tickerItems(catalog);
    function half(hidden) {
      return '<div class="ticker-half"' + (hidden ? ' aria-hidden="true"' : '') + '>' +
        items.map(function (it) {
          return '<a class="ticker-item" href="' + esc(it.href) + '"' +
            (hidden ? ' tabindex="-1"' : '') + '>' + esc(it.text) + '</a>' +
            '<span class="ticker-sep" aria-hidden="true">◆</span>';
        }).join('') + '</div>';
    }
    return '<section class="platform-ticker no-print" role="region" aria-label="لمحات المنصة">' +
      '<span class="ticker-label">لمحات المنصة</span>' +
      '<div class="ticker-viewport"><div class="ticker-track">' + half(false) + half(true) +
      '</div></div>' +
      '<button type="button" class="ticker-hide" aria-label="إخفاء شريط لمحات المنصة">إخفاء</button>' +
      '</section>';
  }
  function wirePlatformTicker() {
    var host = app.querySelector('.platform-ticker');
    if (!host) return;
    var closed = false;
    try { closed = sessionStorage.getItem('nurquiz:tickerClosed') === '1'; } catch (e) { /* ignore */ }
    if (closed) { host.hidden = true; return; }
    var track = host.querySelector('.ticker-track');
    var viewport = host.querySelector('.ticker-viewport');
    var halves = host.querySelectorAll('.ticker-half');
    var items = halves[0].querySelectorAll('.ticker-item');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var narrow = window.matchMedia && window.matchMedia('(max-width: 720px)').matches;
    var paused = false, manual = false, raf = null, timer = null, last = 0, x = 0, idx = 0;
    function stopAuto() {
      if (raf) cancelAnimationFrame(raf); raf = null;
      if (timer) clearInterval(timer); timer = null;
    }
    tickerCleanup = function () { stopAuto(); tickerCleanup = null; };
    host.querySelector('.ticker-hide').addEventListener('click', function () {
      stopAuto(); host.hidden = true;
      try { sessionStorage.setItem('nurquiz:tickerClosed', '1'); } catch (e) { /* ignore */ }
    });
    function goManual() {
      manual = true; stopAuto();
      host.classList.add('ticker-manual');
      track.style.transform = '';
      Array.prototype.forEach.call(items, function (a) { a.classList.remove('is-current'); });
    }
    if (reduce) { goManual(); return; }
    /* أول لمس: يوقف الحركة ويتيح التمرير اليدوي */
    viewport.addEventListener('touchstart', function () { if (!manual) goManual(); }, { passive: true });
    host.addEventListener('mouseenter', function () { paused = true; });
    host.addEventListener('mouseleave', function () { paused = false; });
    host.addEventListener('focusin', function () { paused = true; });
    host.addEventListener('focusout', function () { paused = false; });
    if (narrow) {
      host.classList.add('ticker-mobile');
      function show(i) {
        idx = ((i % items.length) + items.length) % items.length;
        Array.prototype.forEach.call(items, function (a, j) {
          a.classList.toggle('is-current', j === idx);
          if (j === idx) { a.classList.remove('ticker-enter'); void a.offsetWidth; a.classList.add('ticker-enter'); }
        });
      }
      show(0);
      timer = setInterval(function () { if (!paused && !manual) show(idx + 1); }, 7000);
      return;
    }
    function step(ts) {
      if (manual) return;
      if (!last) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (!paused) {
        x += 38 * dt / 1000; /* 38px/ثانية من اليسار إلى اليمين */
        var halfW = halves[0].scrollWidth || halves[0].offsetWidth || 1;
        if (x >= halfW) x -= halfW;
        track.style.transform = 'translateX(' + x + 'px)';
      }
      raf = requestAnimationFrame(step);
    }
    raf = requestAnimationFrame(step);
  }

  /* ---------------- home ---------------- */
  var homeState = { q: '', cat: 'الكل', sort: 'order' };
  function viewHome() {
    var visible = catalog.competitions.filter(function (c) { return c.visible !== false; });
    var totalLevels = visible.reduce(function (a, c) { return a + c.levelsCount; }, 0);
    function sectionCard(inner, attrs, icon, tone) {
      return '<' + attrs + ' class="section-card tone-' + (tone || 'emerald') + '">' +
        '<span class="section-icon" aria-hidden="true">' + ic(icon, 'ic-section') + '</span>' + inner + '</' +
        attrs.split(' ')[0] + '>';
    }
    var currentUser = Store.currentUser();
    var inviteCard = currentUser
      ? '<section class="invite-card" aria-label="ترحيب بالمتسابق">' +
        '<span class="invite-icon" aria-hidden="true">' + ic('user', 'ic-section') + '</span>' +
        '<h3>أهلاً بعودتك، ' + esc(Store.displayName(currentUser)) + '</h3>' +
        '<p>تقدّمك وشهاداتك محفوظة في حسابك، وتُرحَّل إلى قاعدة بيانات المنصة فور ربطها.</p>' +
        '<div class="invite-actions">' +
        '<a class="btn primary has-ic" href="#/dashboard">' + ic('user') + '<span>متابعة ملفي وتقدّمي</span></a>' +
        '<a class="btn has-ic" href="#/play/quran/part_30">' + ic('play') + '<span>ابدأ جولة الآن</span></a>' +
        '</div></section>'
      : '<section class="invite-card identity-card" aria-label="تحديد هوية المستخدم">' +
        '<span class="invite-icon" aria-hidden="true">' + ic('user', 'ic-section') + '</span>' +
        '<h3>حدّد هويتك</h3>' +
        '<p>هل تسجّل حساباً جديداً، أم تدخل لحساب مسجل سابقاً، أم تدخل كضيف؟</p>' +
        '<div class="identity-options">' +
        '<a class="identity-option tone-emerald" href="#/login/register">' +
        '<span class="identity-ic" aria-hidden="true">' + ic('user', 'ic-section') + '</span>' +
        '<strong>تسجيل حساب جديد</strong><span>حساب كامل ببياناتك لحفظ تقدّمك وشهاداتك برقم دولي.</span></a>' +
        '<a class="identity-option tone-sand" href="#/login/login">' +
        '<span class="identity-ic" aria-hidden="true">' + ic('lock', 'ic-section') + '</span>' +
        '<strong>دخول لحساب مسجل سابقاً</strong><span>ادخل ببريدك وكلمة مرور حسابك.</span></a>' +
        '<a class="identity-option tone-blue" href="#/play/quran/part_30">' +
        '<span class="identity-ic" aria-hidden="true">' + ic('signpost', 'ic-section') + '</span>' +
        '<strong>الدخول كضيف</strong><span>جرّب جولة فوراً بلا حساب.</span></a>' +
        '</div>' +
        '<p class="invite-note">حسابك كامل البيانات ومجهّز للحفظ في قاعدة بيانات المنصة؛ وحتى اكتمال ربطها تُحفظ بياناتك على هذا الجهاز وتُرحَّل تلقائياً. والضيف لا يحفظ ولا يفتح مستوى ولا يصدر شهادة.</p>' +
        '</section>';
    /* ترتيب الواجهة بطلب صلاح: تحديد هوية المستخدم، ثم معلومات تعريفية
       عن المنصة ومحتواها (بحث وتصنيف وفرز، مصاحف، بطاقات بأعداد، مسابقات)،
       بلا عنوان أو شعار أو أرقام مكررة مع الهيدر والشريط الإخباري. */
    var html =
      '<section class="hero hero-compact">' +
      inviteCard +
      '<div class="home-search-row">' +
      '<div class="field home-search-field"><label for="searchBox">بحث المسابقات</label>' +
      '<input type="search" id="searchBox" placeholder="ابحث هنا..." data-i18n-ph="search_placeholder" value="' + esc(homeState.q) + '" aria-label="بحث عن مسابقة"></div>' +
      '<div class="home-filters">' +
      '<div class="field combo-field"><label for="homeCat">تصنيف المسابقات</label>' +
      '<select id="homeCat" class="combo">' + CATEGORIES.map(function (c) {
        return '<option value="' + esc(c) + '"' + (homeState.cat === c ? ' selected' : '') + '>' + esc(c) + '</option>';
      }).join('') + '</select></div>' +
      '<div class="field combo-field"><label for="homeSort">فرز المسابقات</label>' +
      '<select id="homeSort" class="combo">' +
      '<option value="order"' + (homeState.sort === 'order' ? ' selected' : '') + '>الترتيب المعتمد</option>' +
      '<option value="most"' + (homeState.sort === 'most' ? ' selected' : '') + '>الأكثر أسئلة</option>' +
      '<option value="fewest"' + (homeState.sort === 'fewest' ? ' selected' : '') + '>الأقل أسئلة</option>' +
      '<option value="name"' + (homeState.sort === 'name' ? ' selected' : '') + '>الاسم أبجدياً</option>' +
      '</select></div></div></div></section>' +
      /* المصاحف الثلاثة بارزة أعلى الأقسام: بطاقات كبيرة بجملة واحدة */
      '<section class="home-masahif" aria-label="المصاحف">' +
      '<h3 class="home-masahif-title"><a href="#/masahif">المصاحف</a></h3>' +
      '<div class="section-grid home-masahif-grid">' +
      sectionCard('<h3>المصحف المعلم</h3><p>استمع وكرّر آيةً آية.</p>', 'a href="#/mushaf"', 'mushaf', 'emerald') +
      sectionCard('<h3>مصحف المدينة الورقي</h3><p>صفحات المصحف كما في الطبعة.</p>', 'a href="#/madinah"', 'bookStar', 'teal') +
      sectionCard('<h3>تسميع مصحف مكة</h3><p>سمّع واكشف وصحّح.</p>', 'a href="#/tasmee"', 'review', 'mint') +
      sectionCard('<h3>ترجمات القرآن الكريم</h3><p>18 ترجمة معتمدة لمعاني القرآن.</p>', 'a href="#/translations"', 'globe', 'blue') +
      sectionCard('<h3>إذاعة القرآن</h3><p>استمع للبث المباشر من القاهرة.</p>', 'a href="#/radio"', 'radio', 'amber') +
      '</div></section>' +
      /* بطاقات الأقسام: جملة واحدة قصيرة لكل بطاقة */
      '<section class="home-about" aria-label="عن المنصة ومحتواها">' +
      '<h3 class="home-about-title">عن المنصة ومحتواها</h3>' +
      '<div class="home-stats">' +
      '<div class="home-stat"><b>' + num(visible.length) + '</b><span>مسابقات</span></div>' +
      '<div class="home-stat"><b>' + num(catalog.totalQuestions) + '</b><span>أسئلة</span></div>' +
      '<div class="home-stat"><b>' + num(totalLevels) + '</b><span>مستويات ومحطات</span></div>' +
      '<div class="home-stat"><b>263</b><span>كتب في المكتبة</span></div>' +
      '<div class="home-stat"><b>18</b><span>ترجمات لمعاني القرآن</span></div>' +
      '</div>' +
      '<nav class="section-grid home-about-grid" aria-label="أقسام المنصة">' +
      sectionCard('<h3>المسابقات</h3><p>' + num(visible.length) + ' مسابقة و' + num(catalog.totalQuestions) + ' سؤال بمستويات متدرجة.</p>', 'button type="button" data-scroll-comps', 'trophy', 'emerald') +
      sectionCard('<h3>المكتبة</h3><p>263 كتاباً مرتباً بموضوعه.</p>', 'a href="#/library"', 'library', 'sand') +
      sectionCard('<h3>الأدوات</h3><p>أدوات طالب العلم: أذكار وقبلة وحاسبات وتشكيل.</p>', 'a href="#/tools"', 'tools', 'violet') +
      sectionCard('<h3>اسأل نور</h3><p>بوت يجيبك عن أقسام المنصة وخطواتها.</p>', 'button type="button" data-noor-open', 'noor', 'blue') +
      sectionCard('<h3>الدليل</h3><p>خطوات قصيرة وفيديو تعريفي بالمنصة.</p>', 'a href="#/guide"', 'guide', 'teal') +
      '</nav></section>' +
      /* المسار الأنسب: مختصر، قبل بطاقات المسابقات */
      '<section class="path-finder panel" aria-labelledby="pathFinderTitle">' +
      '<h3 id="pathFinderTitle">المسار الأنسب</h3>' +
      '<p class="muted center">اختر هدفك وفئتك ووقتك.</p>' +
      '<div class="path-fields">' +
      '<div class="field"><label class="path-label" for="pathGoal">الهدف</label>' +
      '<select id="pathGoal">' +
      '<option value="quran">حفظ القرآن ومراجعته</option>' +
      '<option value="hadith">الحديث والسيرة والأذكار</option>' +
      '<option value="arabic">اللغة العربية وقواعدها</option>' +
      '<option value="english">اللغة الإنجليزية وقواعدها</option>' +
      '<option value="kids">تعليم الأطفال</option>' +
      '<option value="general">معرفة عامة وثقافة</option>' +
      '<option value="iq">تنمية الذكاء والحساب الذهني</option>' +
      '</select></div>' +
      '<div class="field"><label class="path-label" for="pathAudience">الفئة</label>' +
      '<select id="pathAudience">' +
      '<option value="adult">كبير</option><option value="youth">شاب</option><option value="child">طفل</option>' +
      '</select></div>' +
      '<div class="field"><label class="path-label" for="pathMinutes">الوقت المتاح</label>' +
      '<select id="pathMinutes">' +
      '<option value="5">نحو ٥ دقائق</option><option value="10">نحو ١٠ دقائق</option>' +
      '<option value="20">نحو ٢٠ دقيقة</option></select></div></div>' +
      '<p class="row"><button type="button" class="btn primary" id="pathSuggestBtn">اقترح المسار</button></p>' +
      '<div id="pathResult" aria-live="polite"></div></section>' +
      '<div id="compGrid"></div>';
    app.innerHTML = html;
    function compCard(c) {
      return '<article class="card" style="--comp-color:' + esc(c.color) + '">' +
        '<div class="card-band" aria-hidden="true"></div>' +
        '<div class="icon">' + icLabel(compIconName(c), 'أيقونة ' + c.name, 'ic-comp') + '</div>' +
        '<h3 class="comp-name">' + esc(c.name) + '</h3>' +
        '<div class="meta"><span class="badge">' + esc(c.category) + '</span>' +
        (isNewComp(c) ? ' <span class="badge badge-new">جديد</span>' : '') +
        (c.hasLessons
          ? ' <span class="badge badge-lessons">شرح وتدريب · ' + cnt(c.lessonsCount || 0, 'lesson') + '</span>'
          : ' <span class="badge badge-direct">اختبار مباشر</span>') + '</div>' +
        '<div class="meta">' + cnt(c.questions, 'question') + ' · ' + cnt(c.levelsCount, 'level') + '</div>' +
        '<div class="grow"></div>' +
        '<a class="btn has-ic" href="#/comp/' + esc(c.slug) + '" aria-label="ابدأ مسابقة ' + esc(c.name) + '">' +
        ic('play') + '<span>ابدأ المسابقة</span></a></article>';
    }
    function countLabel(n) { return cnt(n, 'competition'); }
    /* البطاقات مجمعة: كل تصنيف قسم متقارب تحت عنوانه، بترتيب التصنيفات
       المعتمد، وداخل التصنيف بترتيب order. البحث والتصفية يُبقيان
       الأقسام التي فيها نتائج فقط، بعناوينها. */
    function drawGrid() {
      var list = visible.filter(function (c) {
        return (homeState.cat === 'الكل' || c.category === homeState.cat) &&
          (!homeState.q || normAr(c.name + ' ' + c.category).indexOf(normAr(homeState.q)) !== -1);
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
          .sort(function (a, b) {
            if (homeState.sort === 'most') return b.questions - a.questions;
            if (homeState.sort === 'fewest') return a.questions - b.questions;
            if (homeState.sort === 'name') return a.name.localeCompare(b.name, 'ar');
            return compOrder(a) - compOrder(b);
          });
        if (!items.length) return '';
        return '<section class="cat-section" style="--cat-color:' +
          esc(CATEGORY_COLORS[cat] || '#0e5a3c') + '">' +
          '<header class="cat-head"><span class="cat-star" aria-hidden="true">' + ic(CAT_ICONS[cat] || 'star8', 'ic-cat') + '</span>' +
          '<h2>' + esc(cat) + '</h2>' +
          '<span class="cat-count">' + countLabel(items.length) + '</span></header>' +
          '<div class="grid">' + items.map(compCard).join('') + '</div></section>';
      }).join('');
    }
    drawGrid();
    document.getElementById('searchBox').addEventListener('input', function (e) {
      homeState.q = e.target.value.trim(); drawGrid();
    });
    document.getElementById('homeCat').addEventListener('change', function (e) {
      homeState.cat = e.target.value; drawGrid();
    });
    document.getElementById('homeSort').addEventListener('change', function (e) {
      homeState.sort = e.target.value; drawGrid();
    });
    wireNoorButtons(app);
    var scrollBtn = app.querySelector('[data-scroll-comps]');
    if (scrollBtn) scrollBtn.addEventListener('click', function () {
      var grid = document.getElementById('compGrid');
      if (grid) grid.scrollIntoView({ block: 'start' });
    });
    document.getElementById('pathSuggestBtn').addEventListener('click', function () {
      var picks = Core.recommendPath(catalog,
        document.getElementById('pathGoal').value,
        document.getElementById('pathAudience').value,
        document.getElementById('pathMinutes').value);
      document.getElementById('pathResult').innerHTML = picks.length
        ? '<p><strong>مسارك المقترح:</strong></p><ul class="path-picks">' + picks.map(function (p) {
            return '<li><a class="btn small" href="' + esc(p.href) + '" aria-label="ابدأ تدريب ' +
              esc(p.name) + '">ابدأ التدريب</a> <strong>' + esc(p.name) + '</strong> ' +
              '<span class="badge">' + (p.hasLessons ? 'شرح وتدريب' : 'اختبار مباشر') + '</span></li>';
          }).join('') + '</ul>'
        : '<p class="muted">لا اقتراح متاحاً الآن؛ اختر من بطاقات المسابقات أسفل.</p>';
    });
  }

  /* ---------------- competition / levels ---------------- */
  function levelRow(comp, level, index, levelIds, best) {
    var pass = settings().passMark;
    var unlocked = Core.isUnlocked(index, best, levelIds, pass);
    var b = best[level.id];
    var html = '<div class="level' + (unlocked ? '' : ' locked') + '">' +
      '<div class="num">' + (unlocked ? num(index + 1) : icLabel('lock', 'مستوى مقفل', 'ic-lock')) + '</div>' +
      '<div class="info"><h3>' + esc(level.title) + '</h3>' +
      (level.subtitle ? '<p>' + esc(level.subtitle) + '</p>' : '') +
      (level.questionCount ? '<p>' + cnt(level.questionCount, 'question') + ' في هذا المستوى</p>' : '') +
      (typeof b === 'number' ? '<p class="best">أفضل نتيجة: ' + num(b) + '٪ — ' + esc(Core.gradeFor(b)) + '</p>' : '') +
      '</div>';
    if (unlocked) {
      html += '<a class="btn has-ic" href="#/play/' + esc(comp.slug) + '/' + encodeURIComponent(level.id) + '">' + ic('play') + '<span>' +
        (comp.hasLessons
          ? (typeof b === 'number' ? 'الشرح واللعب من جديد' : 'الشرح ثم الجولة')
          : (typeof b === 'number' ? 'العب من جديد' : 'ابدأ الجولة')) + '</span></a>';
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
    var head = '<h2 class="has-ic comp-head">' + compTitleIcon(comp) + '<span class="comp-name">' + esc(comp.name) + '</span></h2>' +
      (comp.hasLessons
        ? '<p class="panel center">شرح وتدريب: اقرأ دروس القاعدة أولاً، ثم أجب؛ ويمكنك مراجعة الشرح أثناء الجولة.</p>' : '') +
      '<p class="muted">' + cnt(comp.questions, 'question') + ' · ' + cnt(comp.levelsCount, 'level') + ' · ' +
      'حد النجاح ' + num(settings().passMark) + '٪ · الجولة ' + cnt(settings().roundSize, 'question') + '</p>' +
      preRoundNotice(user);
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
            var firsts = man.tracks.map(function (t) { return t.firstStageId; });
            return { levelTitle: level.title, questions: qs, isFirstLevel: firsts.indexOf(levelId) !== -1 };
          });
        })
      : Store.loadBank(comp).then(function (bank) {
          var level = (bank.levels || []).filter(function (l) { return l.id === levelId; })[0];
          return {
            levelTitle: level ? level.title : levelId,
            questions: bank.questions.filter(function (q) { return q.levelId === levelId; }),
            lessons: Core.lessonsForLevel(bank, levelId),
            isFirstLevel: !!(bank.levels && bank.levels[0] && bank.levels[0].id === levelId)
          };
        });
    load.then(function (data) {
      if (!data.questions.length) throw new Error('لا توجد أسئلة في هذا المستوى.');
      var user = Store.currentUser();
      /* حد تدريب الضيف: أول مستوى/محطة فقط، ولا حفظ ولا فتح ولا شهادة */
      if (!user && !data.isFirstLevel) {
        app.innerHTML = '<div class="panel center"><h2 class="comp-name">' + esc(comp.name) + '</h2>' +
          '<p class="guest-limit-note">' + GUEST_LIMIT_TEXT + '</p>' + preRoundNotice(null) +
          '<p class="row" style="justify-content:center"><a class="btn primary" href="#/login/register">إنشاء حساب كامل</a>' +
          '<a class="btn" href="#/comp/' + esc(comp.slug) + '">مستويات المسابقة</a></p></div>';
        return;
      }
      function beginRound() {
        var seen = user ? Store.getSeen(user, slug, levelId) : [];
        var picked = Core.pickRound(data.questions, Math.min(settings().roundSize, data.questions.length), seen);
        round = {
          comp: comp, levelId: levelId, levelTitle: data.levelTitle, user: user,
          lessons: data.lessons || [], pool: data.questions, answers: [],
          questions: picked.map(function (q) {
            var pq = Core.prepareQuestion(q);
            pq.refId = Core.questionRefId(comp.slug, levelId, q, data.questions.indexOf(q));
            return pq;
          }),
          index: 0, correct: 0, answered: false, revealed: comp.type !== 'quran',
          timerId: null, timeLeft: 0, timerPaused: false, startedAt: Date.now()
        };
        drawQuestion();
      }
      /* بنك فيه دروس لهذا المستوى: الشرح والأمثلة أولاً، ثم زر بدء الأسئلة */
      if (data.lessons && data.lessons.length) {
        viewLessons(comp, levelId, data.levelTitle, data.lessons, data.questions.length, beginRound, user);
      } else {
        /* بيان قبل بدء الجولة بما يُحفظ ومن يراه */
        app.innerHTML = '<div class="panel center pre-round"><h2 class="comp-name">' + esc(comp.name) + '</h2>' +
          '<p class="muted">' + esc(data.levelTitle) + ' · جولة من ' +
          cnt(Math.min(settings().roundSize, data.questions.length), 'question') + '</p>' +
          preRoundNotice(user) +
          '<p class="row" style="justify-content:center">' +
          '<button type="button" class="btn primary has-ic" id="startRoundBtn">' + ic('play') + '<span>ابدأ التدريب</span></button>' +
          '<a class="btn" href="#/comp/' + esc(comp.slug) + '">عودة إلى المستويات</a></p></div>';
        document.getElementById('startRoundBtn').addEventListener('click', beginRound);
      }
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
    var html = '<h2 class="comp-name">' + esc(round.comp.name) + '</h2>' +
      '<p class="muted">' + esc(round.levelTitle) + '</p>' +
      '<div class="quiz-box"><div class="progress-bar"><div style="width:' + pct + '%"></div></div>' +
      '<div class="q-meta"><span>السؤال ' + num(round.index + 1) + ' من ' + num(round.questions.length) + '</span>' +
      '<span>الإجابات الصحيحة: <span id="correctCounter">' + num(round.correct) + '</span></span>' +
      (s.timerSeconds > 0 ? '<span class="timer" id="timerBox"></span>' : '') + '</div>' +
      (round.lessons && round.lessons.length
        ? '<p class="row lessons-review-row"><button type="button" class="btn small" id="lessonsBtn">' +
          'راجع شرح القاعدة</button><span class="muted">لن تفقد جولتك، ويتوقف المؤقّت أثناء القراءة.</span></p>'
        : '') +
      '<div class="q-text">' + esc(q.question) + '</div><div id="optionsArea"></div>' +
      '<div id="feedbackArea"></div></div>';
    app.innerHTML = html;
    drawOptions();
    var lessonsBtn = document.getElementById('lessonsBtn');
    if (lessonsBtn) lessonsBtn.addEventListener('click', openLessonsOverlay);
    if (s.timerSeconds > 0) {
      round.timeLeft = s.timerSeconds;
      startQuestionTimer();
    }
  }

  function startQuestionTimer() {
    stopTimer();
    var box = document.getElementById('timerBox');
    if (!box || !round) return;
    box.textContent = 'الوقت: ' + num(Math.max(round.timeLeft, 0)) + ' ث';
    round.timerId = setInterval(function () {
      round.timeLeft--;
      box.textContent = 'الوقت: ' + num(Math.max(round.timeLeft, 0)) + ' ث';
      if (round.timeLeft <= 0) { stopTimer(); if (!round.answered) answer(-1); }
    }, 1000);
  }

  function drawOptions() {
    var q = round.questions[round.index];
    var area = document.getElementById('optionsArea');
    if (!round.revealed) {
      area.innerHTML = '<p class="muted">' +
        (round.comp.type === 'quran'
          ? 'سمّع الآية أو الإجابة في نفسك أولاً، ثم اكشف الخيارات.'
          : 'فكّر في الإجابة أولاً، ثم اكشف الخيارات.') + '</p>' +
        '<button type="button" class="btn primary has-ic" id="revealBtn">' + ic('eye') + '<span>كشف الخيارات</span></button>';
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


  /* ---------------- أكورديون الشرح الموحد ----------------
     نقر زر شرح يقفل أي شرح مفتوح آخر في المجموعة نفسها ويفتح
     شرح الزر المضغوط وحده، ونقره ثانية يقفله. حالة نشطة واضحة
     على الزر نفسه وسهم ونص إظهار/إخفاء وaria-expanded. */
  var accSeq = 0;
  function accItem(group, title, bodyHTML, open) {
    accSeq++;
    var pid = 'accPanel' + accSeq, bid = 'accBtn' + accSeq;
    return '<div class="acc-item' + (open ? ' open' : '') + '" data-acc-group="' + esc(group) + '">' +
      '<button type="button" class="acc-btn' + (open ? ' active' : '') + '" id="' + bid +
      '" aria-expanded="' + (open ? 'true' : 'false') + '" aria-controls="' + pid + '">' +
      '<span class="acc-title">' + esc(title) + '</span>' +
      '<span class="acc-state">' + (open ? 'إخفاء الشرح' : 'إظهار الشرح') + '</span>' +
      '<span class="acc-arrow' + (open ? ' open' : '') + '" aria-hidden="true">' + ic('chevDown') + '</span></button>' +
      '<div class="acc-panel" id="' + pid + '" role="region" aria-labelledby="' + bid + '"' +
      (open ? '' : ' hidden') + '>' + bodyHTML + '</div></div>';
  }
  function wireAccordion(root) {
    if (!root || root.getAttribute('data-acc-wired')) return;
    root.setAttribute('data-acc-wired', '1');
    root.addEventListener('click', function (e) {
      if (e.__accHandled) return; /* منع المعالجة المزدوجة عند تداخل الجذور */
      var btn = e.target.closest ? e.target.closest('.acc-btn') : null;
      if (!btn || !root.contains(btn)) return;
      e.__accHandled = true;
      var item = btn.parentElement;
      var group = item.getAttribute('data-acc-group');
      var wasOpen = item.classList.contains('open');
      /* اقفل كل مفتوح في المجموعة نفسها أولاً */
      Array.prototype.forEach.call(root.querySelectorAll('.acc-item.open'), function (it) {
        if (it.getAttribute('data-acc-group') !== group) return;
        it.classList.remove('open');
        var b = it.querySelector('.acc-btn'), p = it.querySelector('.acc-panel');
        if (b) { b.classList.remove('active'); b.setAttribute('aria-expanded', 'false');
          var st = b.querySelector('.acc-state'); if (st) st.textContent = 'إظهار الشرح';
          var ar = b.querySelector('.acc-arrow'); if (ar) ar.classList.remove('open'); }
        if (p) p.hidden = true;
      });
      if (!wasOpen) {
        item.classList.add('open');
        btn.classList.add('active'); btn.setAttribute('aria-expanded', 'true');
        var st2 = btn.querySelector('.acc-state'); if (st2) st2.textContent = 'إخفاء الشرح';
        var ar2 = btn.querySelector('.acc-arrow'); if (ar2) ar2.classList.add('open');
        var panel = item.querySelector('.acc-panel');
        if (panel) panel.hidden = false;
        /* مرّر الشرح المفتوح لموضع ظاهر بهدوء دون قفز مزعج */
        var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        try { btn.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' }); } catch (err) { /* تجاهل */ }
      }
    });
  }


  /* ---------------- بلّغ عن سؤال ----------------
     برقم سؤال ثابت، وسبب وتصحيح مقترح، وحفظ محلي ونسخ وإرسال
     واتساب لمركز المبتكرون باختيار المستخدم فقط، دون بيانات زائدة
     (لا اسم ولا نتيجة ولا منطقة). */
  var reportSeq = 0;
  function reportText(ctx, reason, correction) {
    return 'بلاغ عن سؤال في منصة نور الإيمان والمعرفة\n' +
      'المسابقة: ' + ctx.compName + '\nالمستوى: ' + ctx.levelTitle +
      '\nرقم السؤال: ' + ctx.refId + '\nالسبب: ' + reason +
      (correction ? '\nالتصحيح المقترح: ' + correction : '');
  }
  function reportHTML(ctx) {
    reportSeq++;
    var id = 'report' + reportSeq;
    return '<div class="question-report" data-report data-comp="' + esc(ctx.compName) +
      '" data-level="' + esc(ctx.levelTitle) + '" data-ref="' + esc(ctx.refId) + '">' +
      '<p class="muted">رقم السؤال الثابت: <strong dir="ltr">' + esc(ctx.refId) + '</strong></p>' +
      '<button type="button" class="btn small report-toggle" aria-expanded="false" aria-controls="' + id + '">بلّغ عن سؤال</button>' +
      '<div class="report-form" id="' + id + '" hidden>' +
      '<div class="field"><label class="path-label" for="' + id + 'Reason">سبب البلاغ</label>' +
      '<select id="' + id + 'Reason" class="report-reason">' +
      '<option>إجابة صحيحة أخرى</option><option>خطأ في نص السؤال أو الخيارات</option>' +
      '<option>مرجع غير دقيق</option><option>شرح غير واضح</option><option>سبب آخر</option>' +
      '</select></div>' +
      '<div class="field"><label class="path-label" for="' + id + 'Fix">التصحيح المقترح (اختياري)</label>' +
      '<textarea id="' + id + 'Fix" class="report-fix" rows="3" placeholder="اكتب التصحيح الذي تقترحه"></textarea></div>' +
      '<p class="muted">يُحفظ البلاغ على جهازك فقط، ولا يُرسل شيء إلا إن ضغطت زر واتساب بنفسك. ' +
      'لا يتضمن البلاغ اسمك ولا نتيجتك ولا منطقتك.</p>' +
      '<p class="row"><button type="button" class="btn small report-save">حفظ البلاغ محلياً</button>' +
      '<button type="button" class="btn small report-copy">نسخ البلاغ</button>' +
      '<a class="btn small report-whatsapp" target="_blank" rel="noopener" href="https://wa.me/201152673101">إرسال واتساب لمركز المبتكرون</a></p>' +
      '<p class="report-status ok" aria-live="polite"></p></div></div>';
  }
  function wireReports(root) {
    if (!root) return;
    Array.prototype.forEach.call(root.querySelectorAll('[data-report]'), function (box) {
      if (box.getAttribute('data-wired')) return;
      box.setAttribute('data-wired', '1');
      var ctx = { compName: box.getAttribute('data-comp'), levelTitle: box.getAttribute('data-level'),
        refId: box.getAttribute('data-ref') };
      var form = box.querySelector('.report-form');
      var reason = box.querySelector('.report-reason');
      var fix = box.querySelector('.report-fix');
      var wa = box.querySelector('.report-whatsapp');
      var status = box.querySelector('.report-status');
      function currentText() { return reportText(ctx, reason.value, fix.value.trim()); }
      function refreshWa() {
        wa.href = 'https://wa.me/201152673101?text=' + encodeURIComponent(currentText());
      }
      box.querySelector('.report-toggle').addEventListener('click', function () {
        form.hidden = !form.hidden;
        this.setAttribute('aria-expanded', form.hidden ? 'false' : 'true');
        refreshWa();
      });
      reason.addEventListener('change', refreshWa);
      fix.addEventListener('input', refreshWa);
      box.querySelector('.report-save').addEventListener('click', function () {
        try {
          var list = JSON.parse(localStorage.getItem('nurquiz:question-reports') || '[]');
          list.push({ compName: ctx.compName, levelTitle: ctx.levelTitle, refId: ctx.refId,
            reason: reason.value, correction: fix.value.trim(), at: new Date().toISOString() });
          localStorage.setItem('nurquiz:question-reports', JSON.stringify(list));
          status.textContent = 'حُفظ البلاغ على جهازك فقط.';
        } catch (e) { status.textContent = 'تعذّر الحفظ المحلي في هذا المتصفح.'; }
      });
      box.querySelector('.report-copy').addEventListener('click', function () {
        var text = currentText();
        function done() { status.textContent = 'نُسخ البلاغ، الصقه أين تشاء.'; }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(function () { status.textContent = text; });
        } else status.textContent = text;
      });
      refreshWa();
    });
  }

  /* شرح إجابة مفيد من بيانات السؤال نفسه: لماذا صحيحة، ومقارنة
     البدائل، والقاعدة/الفائدة، والمصدر — بلا اختلاق حقائق جديدة. */
  function explanationHTML(q, choice, isCorrect) {
    var correct = q.options[q.answerIndex];
    var chosen = choice >= 0 ? q.options[choice] : null;
    var why = '<p><strong>الإجابة الصحيحة:</strong> «' + esc(correct) + '»</p>' +
      (q.explanation ? '<p>' + esc(q.explanation) + '</p>'
        : '<p>هذه هي الإجابة المطابقة لما يطلبه السؤال في موضوع «' + esc(q.topic || round.levelTitle) + '».</p>') +
      (chosen && !isCorrect
        ? '<p><strong>إجابتك:</strong> «' + esc(chosen) + '» — لا تطابق المطلوب هنا؛ قارنها بالإجابة الصحيحة ولاحظ الفرق الدقيق بينهما، فهو موضع التعلم في هذا السؤال.</p>'
        : (isCorrect ? '<p>أصبت لأن اختيارك يطابق المطلوب تماماً؛ ثبّت السبب في ذهنك قبل الانتقال، فتكرار السبب هو ما يحوّل الإجابة الصحيحة إلى معرفة راسخة.</p>' : ''));
    var compare = '<ul class="acc-compare">' + q.options.map(function (opt, i) {
      var mark = i === q.answerIndex ? '✓ الصحيحة' : (i === choice ? '✗ اختيارك' : '✗ ليست المطلوبة');
      var cls = i === q.answerIndex ? 'ok' : (i === choice ? 'bad' : '');
      return '<li class="' + cls + '"><strong>' + mark + ':</strong> ' + esc(opt) + '</li>';
    }).join('') + '</ul>' +
      '<p class="muted">عند مراجعة سؤال مشابه، استبعد أولاً ما لا يطابق المطلوب، ثم قارن بين الباقي بالفرق الدقيق الذي بيّنه الشرح أعلاه.</p>';
    var lesson = (round.lessons || []).filter(function (l) { return l.id === q.lessonId; })[0] ||
      (round.lessons || [])[0];
    var rule = (q.topic ? '<p><strong>الموضوع:</strong> ' + esc(q.topic) + '</p>' : '') +
      '<p><strong>القاعدة / الفائدة:</strong> ' +
      esc(q.explanation || ('ثبّت إجابة هذا السؤال في موضوع «' + (q.topic || round.levelTitle) + '» واربطها بمرجعها أدناه.')) + '</p>' +
      (lesson ? '<p>هذا السؤال من درس «' + esc(lesson.title) + '»؛ راجع شرحه وأمثلته من زر «راجع شرح القاعدة» أعلى السؤال، ثم أعد حل سؤال مشابه لتثبيت القاعدة.</p>' : '') +
      '<p><strong>خطأ شائع يُتجنب:</strong> اختيار أول إجابة تبدو مألوفة دون قراءة السؤال كاملاً ومقارنة البدائل؛ اقرأ المطلوب بدقة، ثم استبعد، ثم اختر.</p>';
    var detail = Core.referenceDetail(q);
    var source = (detail.length
        ? '<ul class="reference-detail">' + detail.map(function (d) {
            return '<li><strong>' + esc(d.label) + ':</strong> ' + esc(d.text) + '</li>';
          }).join('') + '</ul>'
        : '<p>لا مرجع مفصّلاً في بيانات هذا السؤال؛ مصادر مسابقة «' + esc(round.comp.name) +
          '» في صفحة <a href="#/sources">المصادر</a>.</p>') +
      (q.sourceUrl ? '<p><strong>المصدر:</strong> <a href="' + esc(q.sourceUrl) + '" target="_blank" rel="noopener">' + esc(q.sourceUrl) + '</a></p>' : '') +
      '<p class="muted">تنبيه: الشرح تعليمي موجز؛ في مسائل الدين ارجع إلى المصحف والكتب الموثوقة وأهل العلم، ولا يُبنى حكم أو فتوى على سؤال مسابقة.</p>' +
      reportHTML({ compName: round.comp.name, levelTitle: round.levelTitle, refId: q.refId || q.id || '' });
    return '<div class="acc-group" data-acc-root>' +
      accItem('explain', 'لماذا هذه الإجابة صحيحة؟', why, true) +
      accItem('explain', 'مقارنة البدائل: لماذا ليست البقية؟', compare, false) +
      accItem('explain', 'القاعدة والفائدة المستفادة', rule, false) +
      accItem('explain', 'المصدر والمرجع', source, false) +
      '</div>';
  }

  function answer(choice) {
    if (round.answered) return;
    round.answered = true;
    stopTimer();
    if (!round.revealed) { round.revealed = true; drawOptions(); }
    var q = round.questions[round.index];
    var isCorrect = choice === q.answerIndex;
    /* النتيجة تُحسب من المحاولة الأولى فقط؛ إعادة محاولة التسميع
       للتدريب ولا تضيف إلى العداد ولا تغيّر النتيجة أو الشهادة. */
    var firstAttempt = !round.answers[round.index];
    if (isCorrect && firstAttempt) round.correct++;
    if (firstAttempt) {
      round.answers[round.index] = { q: q, choice: choice, isCorrect: isCorrect };
    }
    /* تحديث العداد الظاهر فوراً؛ كان يُرسم عند عرض السؤال فقط
       فيبقى «صحيحة: 0» بعد إجابة صحيحة حتى السؤال التالي. */
    var counter = document.getElementById('correctCounter');
    if (counter) counter.textContent = num(round.correct);
    Array.prototype.forEach.call(document.querySelectorAll('.option'), function (btn, i) {
      btn.disabled = true;
      if (i === q.answerIndex) btn.classList.add('correct');
      else if (i === choice) btn.classList.add('wrong');
    });
    var last = round.index === round.questions.length - 1;
    var fb = '<div class="feedback' + (isCorrect ? '' : ' bad') + '">' +
      '<p><strong>' + (isCorrect ? 'أحسنت، إجابة صحيحة.' :
        (choice === -1 ? 'انتهى الوقت. الإجابة الصحيحة مظللة بالأخضر.' : 'ليست الإجابة الصحيحة، والصحيحة مظللة بالأخضر.')) + '</strong></p>' +
      explanationHTML(q, choice, isCorrect) +
      '<p class="row"><button type="button" class="btn primary has-ic" id="nextBtn">' +
      ic(last ? 'trophy' : 'arrowNext') + '<span>' + (last ? 'عرض النتيجة' : 'السؤال التالي') + '</span></button>' +
      (round.comp.type === 'quran' && !isCorrect
        ? '<button type="button" class="btn" id="retryBtn">إعادة محاولة التسميع</button>' : '') +
      '</p></div>';
    document.getElementById('feedbackArea').innerHTML = fb;
    wireAccordion(document.getElementById('feedbackArea'));
    wireReports(document.getElementById('feedbackArea'));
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

  /* مراجعة أخطاء الجولة: ذاكرة جلسة فقط (للضيف والملف معاً)، بلا حفظ دائم */
  var lastReview = null;
  function saveReviewForSession(review) {
    lastReview = review;
    try { sessionStorage.setItem('nurquiz:last-review', JSON.stringify(review)); } catch (e) { /* الذاكرة تكفي */ }
  }
  function loadReview() {
    if (lastReview) return lastReview;
    try { return JSON.parse(sessionStorage.getItem('nurquiz:last-review') || 'null'); }
    catch (e) { return null; }
  }
  function viewReview() {
    var review = loadReview();
    if (!review) {
      app.innerHTML = '<div class="panel center"><h2>مراجعة أخطائي</h2>' +
        '<p>لا جولة في ذاكرة هذه الجلسة بعد. العب جولة تدريبية أولاً، ثم عد لمراجعة أخطائها هنا.</p>' +
        '<p><a class="btn primary" href="#/">اختر مسابقة وابدأ التدريب</a></p></div>';
      return;
    }
    var mistakes = review.answers.filter(function (a) { return a && !a.isCorrect; });
    var html = '<h2>مراجعة أخطائي</h2><p class="muted">' + esc(review.compName) + ' · ' +
      esc(review.levelTitle) + ' — مراجعة من ذاكرة جلسة التصفح فقط، لا تُحفظ دائماً ولا يراها غيرك.</p>';
    if (!mistakes.length) {
      html += '<div class="panel center"><p class="ok">لا أخطاء في هذه الجولة، أحسنت. واصل التدريب في مستوى آخر.</p>' +
        '<p><a class="btn primary" href="#/comp/' + esc(review.compSlug) + '">مستويات المسابقة</a></p></div>';
      app.innerHTML = html; return;
    }
    html += Core.groupMistakes(mistakes).map(function (g) {
      return '<section class="panel mistake-group"><h3>' + esc(g.topic) + ' — ' +
        cnt(g.items.length, 'question') + '</h3>' + g.items.map(function (a) {
          var q = a.q;
          var sim = a.similar;
          return '<article class="mistake-item"><p class="q-text">' + esc(q.question) + '</p>' +
            '<p class="muted">رقم السؤال الثابت: <strong dir="ltr">' + esc(q.refId || q.id || '') + '</strong></p>' +
            '<p>' + (a.choice >= 0
              ? '<span class="error">إجابتك: ' + esc(q.options[a.choice]) + '</span><br>' : '<span class="error">لم تُجب في الوقت.</span><br>') +
            '<span class="ok"><strong>الإجابة الصحيحة:</strong> ' + esc(q.options[q.answerIndex]) + '</span></p>' +
            (q.explanation ? '<p>' + esc(q.explanation) + '</p>' : '') +
            (Core.referenceDetail(q).length
              ? '<ul class="reference-detail">' + Core.referenceDetail(q).map(function (d) {
                  return '<li><strong>' + esc(d.label) + ':</strong> ' + esc(d.text) + '</li>';
                }).join('') + '</ul>' : '') +
            (sim
              ? '<div class="similar-exercise"><p><strong>تمرين مشابه:</strong> ' + esc(sim.question) + '</p>' +
                '<ol class="similar-options">' + sim.options.map(function (o) {
                  return '<li>' + esc(o) + '</li>';
                }).join('') + '</ol>' +
                '<button type="button" class="btn small similar-reveal">اكشف إجابة التمرين</button>' +
                '<p class="similar-answer ok" hidden><strong>الإجابة:</strong> ' +
                esc(sim.options[sim.answerIndex]) +
                (sim.explanation ? ' — ' + esc(sim.explanation) : '') + '</p></div>'
              : '<p class="muted">لا تمرين مشابهاً متاحاً من الموضوع نفسه في هذا المستوى.</p>') +
            reportHTML({ compName: review.compName, levelTitle: review.levelTitle, refId: q.refId || q.id || '' }) +
            '</article>';
        }).join('') + '</section>';
    }).join('') +
      '<p class="row"><a class="btn primary" href="#/play/' + esc(review.compSlug) + '/' +
      encodeURIComponent(review.levelId) + '">جولة تدريبية جديدة</a>' +
      '<a class="btn" href="#/comp/' + esc(review.compSlug) + '">مستويات المسابقة</a>' +
      '<a class="btn" href="#/">كل المسابقات</a></p>';
    app.innerHTML = html;
    wireReports(app);
    Array.prototype.forEach.call(app.querySelectorAll('.similar-reveal'), function (btn) {
      btn.addEventListener('click', function () {
        var ans = btn.parentElement.querySelector('.similar-answer');
        if (ans) ans.hidden = false;
        btn.hidden = true;
      });
    });
  }

  function finishRound() {
    var total = round.questions.length;
    var percent = Core.percentOf(round.correct, total);
    var pass = settings().passMark;
    var passed = percent >= pass;
    var isGuest = !round.user;
    var cert = null;
    /* مراجعة الأخطاء بذاكرة جلسة، مع تمرين مشابه لكل خطأ */
    var roundIds = round.questions.map(function (q) { return q.id; });
    saveReviewForSession({
      compSlug: round.comp.slug, compName: round.comp.name,
      levelId: round.levelId, levelTitle: round.levelTitle,
      answers: round.answers.filter(Boolean).map(function (a) {
        var sim = a.isCorrect ? null : Core.similarQuestion(round.pool, a.q, roundIds);
        return { q: a.q, choice: a.choice, isCorrect: a.isCorrect,
          similar: sim ? Core.prepareQuestion(sim) : null };
      })
    });
    if (round.user) {
      Store.saveRoundResult(round.user, {
        comp: round.comp.slug, compName: round.comp.name, levelId: round.levelId,
        levelTitle: round.levelTitle, correct: round.correct, total: total,
        percent: percent, at: Date.now()
      });
      Store.markSeen(round.user, round.comp.slug, round.levelId, roundIds);
      if (passed) {
        cert = Store.addCertificate(round.user, {
          /* الرقم الدولي التسلسلي تصدره طبقة البيانات */ comp: round.comp.slug, compName: round.comp.name,
          levelId: round.levelId, levelTitle: round.levelTitle, percent: percent,
          grade: Core.gradeFor(percent), date: new Date().toISOString().slice(0, 10)
        });
      }
    }
    /* مشاركة تحدٍّ للضيف: سؤال بلا جواب ورابط مباشر، بلا اسم ولا درجة */
    var challengeQ = round.questions[0];
    var challengeUrl = location.origin + location.pathname + '#/comp/' + round.comp.slug;
    var challengeText = 'تحدٍّ من منصة نور الإيمان والمعرفة — ' + round.comp.name + '\n' +
      challengeQ.question + '\n' +
      challengeQ.options.map(function (o, i) { return (i + 1) + '. ' + o; }).join('\n') +
      '\nجرّب بنفسك: ' + challengeUrl;
    var verdict;
    if (isGuest) {
      verdict = '<p class="' + (passed ? 'ok' : 'error') + '">' +
        (passed ? 'أحسنت، بلغت حد النجاح (' + num(pass) + '٪) في هذه الجولة التدريبية.'
                : 'لم تبلغ حد النجاح (' + num(pass) + '٪) بعد. راجع أخطاءك وحاول من جديد.') + '</p>' +
        '<p class="guest-limit-note">' + GUEST_LIMIT_TEXT + '</p>' +
        '<p class="muted">للحفظ وفتح المستويات التالية وشهادة برقم دولي، أنشئ ' +
        '<a href="#/login">حساباً كاملاً على المنصة</a>.</p>';
    } else {
      verdict = '<p class="' + (passed ? 'ok' : 'error') + '">' +
        (passed ? 'مبارك! اجتزت المستوى بتقدير: ' + esc(Core.gradeFor(percent)) + '، وفُتح لك المستوى التالي إن وجد.'
                : 'لم تبلغ حد النجاح (' + num(pass) + '٪) بعد. راجع أخطاءك وحاول من جديد.') + '</p>';
    }
    app.innerHTML = '<div class="panel center result-panel"><h2>نتيجة الجولة</h2>' +
      '<p class="muted">' + esc(round.comp.name) + ' · ' + esc(round.levelTitle) + '</p>' +
      '<div class="result-score">' + num(percent) + '٪</div>' +
      '<p>أجبت عن ' + num(round.correct) + ' من ' + cnt(total, 'question') + ' إجابة صحيحة.</p>' +
      verdict +
      '<p class="row result-actions">' +
      '<a class="btn primary has-ic" href="#/review">' + ic('review') + '<span>مراجعة أخطائي</span></a>' +
      (cert ? '<a class="btn primary has-ic" href="#/cert/' + esc(cert.code) + '">' + ic('cert') + '<span>عرض الشهادة برقمها الدولي</span></a>' : '') +
      '<a class="btn has-ic" href="#/play/' + esc(round.comp.slug) + '/' + encodeURIComponent(round.levelId) + '">' + ic('refresh') + '<span>جولة جديدة</span></a>' +
      '<a class="btn has-ic" href="#/comp/' + esc(round.comp.slug) + '">' + ic('grid') + '<span>مستويات المسابقة</span></a>' +
      '<a class="btn has-ic" href="#/">' + ic('trophy') + '<span>كل المسابقات</span></a></p>' +
      (isGuest
        ? '<section class="challenge-share"><h3>شارك تحدّياً</h3>' +
          '<p class="muted">سؤال واحد بلا جواب ورابط مباشر للمسابقة، بلا اسمك ولا درجتك.</p>' +
          '<div class="challenge-card"><p><strong>' + esc(round.comp.name) + '</strong></p>' +
          '<p>' + esc(challengeQ.question) + '</p><ol>' +
          challengeQ.options.map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') +
          '</ol><p dir="ltr">' + esc(challengeUrl) + '</p></div>' +
          '<p class="row" style="justify-content:center">' +
          '<button type="button" class="btn has-ic" id="challengeCopy">' + ic('copy') + '<span>نسخ التحدي</span></button>' +
          '<button type="button" class="btn has-ic" id="challengeShare">' + ic('share') + '<span>مشاركة التحدي</span></button></p>' +
          '<p class="challenge-status ok" aria-live="polite"></p></section>'
        : '') +
      '</div>';
    if (isGuest) {
      var status = app.querySelector('.challenge-status');
      document.getElementById('challengeCopy').addEventListener('click', function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(challengeText)
            .then(function () { status.textContent = 'نُسخ التحدي، الصقه أين تشاء.'; })
            .catch(function () { status.textContent = challengeText; });
        } else status.textContent = challengeText;
      });
      document.getElementById('challengeShare').addEventListener('click', function () {
        if (navigator.share) {
          navigator.share({ title: 'تحدٍّ من نور الإيمان والمعرفة', text: challengeText, url: challengeUrl })
            .catch(function () { /* ألغى المستخدم المشاركة */ });
        } else if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(challengeText)
            .then(function () { status.textContent = 'لا مشاركة ويب في هذا المتصفح، فنُسخ التحدي بدلاً منها.'; })
            .catch(function () { status.textContent = challengeText; });
        } else status.textContent = challengeText;
      });
    }
    round = null;
  }

  /* ---------------- login / register (full account) ---------------- */
  var ACCOUNT_COUNTRIES = ['مصر','السعودية','الإمارات','الكويت','قطر','البحرين','عُمان','الأردن','فلسطين','لبنان','سوريا','العراق','اليمن','ليبيا','تونس','الجزائر','المغرب','السودان','موريتانيا','الصومال','جيبوتي','جزر القمر','دولة أخرى'];
  var ACCOUNT_STAGES = ['ابتدائي','إعدادي','ثانوي','جامعي','خريج / باحث','معلّم','ولي أمر','أخرى'];
  function viewLogin(mode) {
    mode = mode === 'register' ? 'register' : 'login';
    var isReg = mode === 'register';
    var central = Store.centralConfigured();
    var fields = isReg
      ? '<div class="field"><label for="nameInput">الاسم الكامل</label>' +
        '<input id="nameInput" required autocomplete="name"></div>' +
        '<div class="field"><label for="emailInput">البريد الإلكتروني</label>' +
        '<input id="emailInput" type="email" required autocomplete="email" dir="ltr"></div>' +
        '<div class="field"><label for="passInput">كلمة المرور (8 أحرف على الأقل)</label>' +
        '<input id="passInput" type="password" required minlength="8" autocomplete="new-password"></div>' +
        '<div class="field"><label for="pass2Input">تأكيد كلمة المرور</label>' +
        '<input id="pass2Input" type="password" required autocomplete="new-password"></div>' +
        '<div class="field"><label for="countryInput">الدولة</label><select id="countryInput" required>' +
        '<option value="">اختر الدولة</option>' +
        ACCOUNT_COUNTRIES.map(function (c) { return '<option>' + c + '</option>'; }).join('') +
        '</select></div>' +
        '<div class="field"><label for="cityInput">المدينة</label>' +
        '<input id="cityInput" autocomplete="address-level2"></div>' +
        '<div class="field"><label for="stageInput">المرحلة / العمر الدراسي</label><select id="stageInput">' +
        '<option value="">اختر المرحلة</option>' +
        ACCOUNT_STAGES.map(function (c) { return '<option>' + c + '</option>'; }).join('') +
        '</select></div>' +
        '<div class="field"><label for="genderInput">الجنس (اختياري)</label><select id="genderInput">' +
        '<option value="">لا أفضّل الذكر</option><option>ذكر</option><option>أنثى</option></select></div>' +
        '<div class="field"><label><input type="checkbox" id="consentInput" required> ' +
        'أوافق على حفظ بياناتي وتقدّمي وشهاداتي في قاعدة بيانات المنصة لتشغيل حسابي، ' +
        'كما في <a href="#/privacy">صفحة الخصوصية</a>.</label></div>'
      : '<div class="field"><label for="nameInput">البريد الإلكتروني أو الاسم</label>' +
        '<input id="nameInput" required autocomplete="username"></div>' +
        '<div class="field"><label for="passInput">كلمة المرور</label>' +
        '<input id="passInput" type="password" required autocomplete="current-password"></div>';
    app.innerHTML = '<div class="panel" style="max-width:560px;margin-inline:auto">' +
      '<h2>' + (isReg ? 'تسجيل حساب كامل على المنصة' : 'دخول لحساب مسجل سابقاً') + '</h2>' +
      '<p class="muted">' + (central
        ? 'حسابك ومعلوماتك تُحفظ في قاعدة بيانات المنصة، وكلمة المرور لا تُحفظ بصيغتها الأصلية أبداً.'
        : 'حسابك كامل البيانات ومجهّز للحفظ في قاعدة بيانات المنصة؛ وحتى اكتمال ربطها تُحفظ بياناتك على هذا الجهاز فقط وتُرحَّل تلقائياً عند الربط، وكلمة المرور تُحفظ كبصمة مملّحة لا بصيغتها الأصلية. استخدم اسماً مستعاراً إن شئت، ولا سيما للأطفال.') +
      ' تفاصيل ما يُجمع في <a href="#/privacy">صفحة الخصوصية</a>.</p>' +
      '<form id="loginForm">' + fields +
      '<p class="error" id="loginError" hidden></p>' +
      '<p class="row"><button type="submit" class="btn primary" data-mode="' + mode + '">' +
      (isReg ? 'إنشاء الحساب الكامل' : 'تسجيل الدخول') + '</button></p>' +
      '<p class="center">' + (isReg
        ? 'عندك حساب مسجل سابقاً؟ <a href="#/login/login">ادخل لحسابك</a>'
        : 'ليس عندك حساب بعد؟ <a href="#/login/register">سجّل حساباً كاملاً</a>') +
      ' · أو <a href="#/play/quran/part_30">ادخل كضيف</a></p></form></div>';
    document.getElementById('loginForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var pass = document.getElementById('passInput').value;
      var job;
      if (mode === 'register') {
        if (pass !== document.getElementById('pass2Input').value) {
          var box0 = document.getElementById('loginError');
          box0.hidden = false; box0.textContent = 'كلمتا المرور غير متطابقتين.';
          return;
        }
        job = Store.registerFull({
          name: document.getElementById('nameInput').value,
          email: document.getElementById('emailInput').value,
          country: document.getElementById('countryInput').value,
          city: document.getElementById('cityInput').value,
          stage: document.getElementById('stageInput').value,
          gender: document.getElementById('genderInput').value,
          consent: document.getElementById('consentInput').checked
        }, pass);
      } else {
        job = Store.login(document.getElementById('nameInput').value.trim().toLowerCase(), pass)
          .catch(function () {
            return Store.login(document.getElementById('nameInput').value, pass);
          });
      }
      job.then(function () {
          try { localStorage.removeItem('noureleman:visitor-name'); } catch (e) { /* ignore */ }
          Store.flushCentral();
          renderNav(); location.hash = '#/dashboard';
        })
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
    var html = '<h2>ملفي: ' + esc(Store.displayName(user)) + '</h2>' +
      '<p class="muted">تقدمك وشهاداتك في حسابك؛ تُحفظ على هذا الجهاز حتى ربط قاعدة بيانات المنصة ثم تُرحَّل إليها.</p>' +
      '<div class="stats-strip">' +
      '<div class="stat-chip"><b>' + num(p.rounds.length) + '</b>' + cntWord(p.rounds.length, 'round') + '</div>' +
      '<div class="stat-chip"><b>' + num(totalQ ? Math.round(totalCorrect / totalQ * 100) : 0) + '٪</b>الدقة</div>' +
      '<div class="stat-chip"><b>' + num(best) + '٪</b>أفضل نتيجة</div>' +
      '<div class="stat-chip"><b>' + num(passedKeys.length) + '</b>' + cntWord(passedKeys.length, 'level') + ' مجتاز</div>' +
      '<div class="stat-chip"><b>' + num(certs.length) + '</b>' + cntWord(certs.length, 'certificate') + '</div></div>';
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
      html += '<div class="panel"><h3>شهاداتي بأرقامها الدولية</h3><table><thead><tr>' +
        '<th>المسابقة</th><th>المستوى</th><th>النتيجة</th><th>التقدير</th><th></th></tr></thead><tbody>' +
        certs.map(function (c) {
          return '<tr><td>' + esc(c.compName) + '</td><td>' + esc(c.levelTitle) + '</td>' +
            '<td>' + num(c.percent) + '٪</td><td>' + esc(c.grade) + '</td>' +
            '<td><a class="btn small" href="#/cert/' + esc(c.code) + '">عرض وطباعة</a></td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    html += '<p class="row"><a class="btn has-ic" href="#/review">' + ic('review') + '<span>مراجعة أخطائي</span></a>' +
      '<a class="btn has-ic" href="#/verify">' + ic('cert') + '<span>التحقق من شهادة</span></a>' +
      '<button type="button" class="btn has-ic" id="logoutBtn">' + ic('arrowNext') + '<span>تسجيل الخروج</span></button></p>';
    app.innerHTML = html;
    document.getElementById('logoutBtn').addEventListener('click', function () {
      Store.logout(); renderNav(); location.hash = '#/';
    });
  }

  /* ---------------- leaderboard ---------------- */
  function viewLeaderboard() {
    if (!settings().leaderboardVisible) {
      app.innerHTML = '<p class="panel">لوحة الصدارة مخفية حالياً من إعدادات الإدارة.</p>'; return;
    }
    var rows = Store.getLeaderboard();
    app.innerHTML = '<h2>لوحة الصدارة' + localBadge() + '</h2><p class="muted">ترتيب ملفات هذا الجهاز فقط؛ ' +
      'لا تُنشر أسماء أو نتائج خارج جهازك، ولا سيما أسماء الأطفال ونتائجهم.</p>' +
      (rows.length
        ? '<div class="panel"><table><thead><tr><th>#</th><th>المتسابق</th><th>مستويات مجتازة</th>' +
          '<th>الدقة</th><th>أفضل نتيجة</th><th>جولات</th></tr></thead><tbody>' +
          rows.map(function (r, i) {
            return '<tr><td>' + num(i + 1) + '</td><td>' + esc(r.name) + '</td><td>' + num(r.passedLevels) +
              '</td><td>' + num(r.accuracy) + '٪</td><td>' + num(r.best) + '٪</td><td>' + num(r.rounds) + '</td></tr>';
          }).join('') + '</tbody></table></div>'
        : '<p class="panel">لا توجد ملفات متسابقين على هذا الجهاز بعد.</p>');
  }


  /* ---------------- الخصوصية ----------------
     وصف دقيق لما تجمعه ملفات العداد وسجل الزيارات فعلاً
     (js/visitor-counter.js وjs/visitor-log.js، قراءة وفحص). */
  function privacyHTML() {
    return '<section class="panel privacy-panel" id="privacy"><h2>الخصوصية: ما يُجمع، ولماذا، ومن يراه</h2>' +
      '<h3>جولة الضيف والملف المحلي</h3>' +
      '<p>جولة الضيف في ذاكرة جلسة التصفح فقط وتزول بإغلاقها: لا تُحفظ نتيجتها ولا تفتح مستوى ولا تصدر شهادة. ' +
      'الملف المحلي ونتائجه وشهاداته على هذا الجهاز فقط، ولا يراها أحد غير من يستخدم هذا الجهاز، ' +
      'ولا تُرفع إلى خادم في هذه النسخة. مراجعة الأخطاء وبلاغات الأسئلة المحفوظة محلية أيضاً على جهازك.</p>' +
      '<h3>عداد الزوار وسجل الزيارات</h3>' +
      '<p>يُعدّ كل متصفح مرة واحدة في جلسة التصفح عبر خدمة عدّ خارجية (Abacus) تزيد رقماً إجمالياً فقط. ' +
      'ويُسجَّل مرة واحدة في الجلسة سجل زيارة للإدارة فيه: وقت الزيارة، والدولة والمنطقة/المحافظة والمدينة ' +
      '<strong>بتقدير تقريبي</strong> من عنوان الاتصال عبر خدمتي ipwho.is ثم ipapi.co بديلاً، ولغة المتصفح، ' +
      'ونوع الجهاز (هاتف/لوحي/كمبيوتر)، ومسار الصفحة. عنوان IP نفسه لا يُحفظ في سجل الزيارة، ' +
      'وإن كانت خدمتا التقدير تستقبلانه تقنياً لإجراء التقدير كما في أي طلب ويب. ' +
      'يُحفظ السجل حالياً في عقدة مستقلة بقاعدة بيانات Firebase خاصة بمنصة مدينة نصر مؤقتاً حتى يُربط ' +
      'Firebase خاص بهذه المنصة، ويراه مشرف المنصة لغرض إحصاء الزيارات وتحسين الخدمة فقط.</p>' +
      '<p><strong>الاسم:</strong> لا نمرّر اسم ملفك المحلي إلى سجل الزيارات من واجهة المنصة. ' +
      'ولا يُربط اسم المتسابق بسجل الزيارات، ويُمسح أي اسم محفوظ من تسجيل سابق؛ ' +
      'لذلك ننصح باسم مستعار، ولا سيما للأطفال، وبطلب حذف أي سجل يخصك من الإدارة.</p>' +
      '<h3>المدة والحذف</h3>' +
      '<p>لا حذف تلقائياً مجدولاً لسجل الزيارات حالياً؛ تبقى السجلات حتى يحذفها المشرف يدوياً. ' +
      'لطلب حذف سجل زيارة أو تصحيحه تواصل مع مركز المبتكرون واتساب <span dir="ltr">01152673101</span> ' +
      'أو بريد <a href="mailto:mobtker@gmail.com">mobtker@gmail.com</a>، واذكر وقت الزيارة التقريبي والدولة/المنطقة. ' +
      'بيانات جهازك المحلية تحذفها أنت من إعدادات المتصفح (بيانات الموقع) في أي وقت.</p>' +
      '<h3>الأطفال والشهادات</h3>' +
      '<p>لا تنشر المنصة أسماء الأطفال أو صورهم أو نتائجهم؛ الصدارة والتحقق والحساب تُحفظ على الجهاز حتى ربط قاعدة بيانات المنصة ثم تُرحَّل إليها، ' +
      'ويُنصح باسم مستعار للطفل ومتابعة ولي الأمر. ' +
      'الشهادة الصادرة <strong>شهادة تدريب برقم تسلسلي دولي</strong> تعليمية من المنصة ومركز المبتكرون، ' +
      'وليست اعتماداً رسمياً حكومياً أو أكاديمياً، والتحقق منها يكون على جهاز إصدارها.</p>' +
      '<h3>خدمات خارجية أخرى</h3>' +
      '<p>تشغيل إذاعة القرآن أو تلاوات المصحف المعلم يتصل بمصادر صوت خارجية، فتصلها بيانات الاتصال المعتادة ' +
      'لأي طلب ويب. وإرسال بلاغ سؤال عبر واتساب اختياري بضغطك الزر، ويتضمن رقم السؤال وسببه وتصحيحك فقط.</p></section>';
  }
  function viewPrivacy() { app.innerHTML = privacyHTML(); }

  /* ---------------- sources ---------------- */
  function viewSources() {
    app.innerHTML = privacyHTML() + '<h2>المصادر والتراخيص والتنبيهات</h2>' +
      '<p class="muted">حُفظت المصادر والتراخيص والتنبيهات كما وردت في ملفات البنوك الأصلية.</p>' +
      catalog.competitions.map(function (c) {
        var html = '<div class="panel"><h3 class="has-ic">' + compTitleIcon(c, 'ic-comp-title ic-comp-title-sm') + '<span class="comp-name">' + esc(c.name) + '</span></h3>';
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
      cnt(catalog.competitions.length, 'competition') + ' و' + cnt(catalog.totalQuestions, 'question') + ' في مستويات متدرجة. ' +
      'تُفتح المستويات تباعاً عند اجتياز السابق بنسبة ' + num(settings().passMark) + '٪ فأكثر، ' +
      'وتصدر شهادة تدريب قابلة للطباعة برقم تسلسلي دولي يُسجَّل مركزياً فور ربط قاعدة بيانات المنصة.</p>' +
      '<h3>الجهة المعدّة</h3><p>' + esc(CENTER.name) + '<br>تصميم وإعداد وترجمة المسابقات: ' +
      esc(CENTER.designer) + '<br>' + esc(CENTER.address) + '<br>' + esc(CENTER.phones) + '<br>' +
      '<a href="mailto:' + esc(CENTER.email) + '">' + esc(CENTER.email) + '</a></p>' +
      '<h3>تنبيهات</h3><p>المحتوى تعليمي عام؛ أسئلة الفقه ليست فتاوى، ونص القرآن الكريم بالرسم العثماني ' +
      'من مصدره المذكور في صفحة المصادر ويُرجع فيه إلى المصحف والتلقي عن معلّم متقن. ' +
      'الشهادات شهادات تدريب محلية تعليمية من المسابقة ومركز المبتكرون وليست اعتماداً حكومياً أو أكاديمياً رسمياً، ولا تنشر المنصة أسماء الأطفال أو صورهم أو نتائجهم.</p></div>';
  }

  /* ---------------- certificate + verify ---------------- */
  function certificateHTML(cert, userName) {
    return '<div class="certificate">' +
      '<div class="cert-brand">' +
      '<img class="cert-logo" src="assets/logo.svg" width="92" height="92" ' +
      'alt="لوجو نور الإيمان والمعرفة: كتاب مفتوح تعلوه ومضة نور داخل نجمة ثمانية خفيفة">' +
      '<div class="cert-brand-text"><p class="cert-platform">نور الإيمان والمعرفة</p>' +
      '<p class="cert-slogan">افهم، تدرّب، وارتقِ</p></div>' +
      '<span class="cert-badge">' + ic('cert') + '<span>شهادة تدريب برقم دولي</span></span></div>' +
      '<h2>شهادة تدريب</h2>' +
      '<p>تشهد منصة «اختبر معلوماتك — نور الإيمان والمعرفة» بأن</p>' +
      '<p class="name">' + esc(userName) + '</p>' +
      '<p>قد اجتاز مستوى «' + esc(cert.levelTitle) + '» في ' + esc(cert.compName) + '<br>' +
      'بنتيجة ' + num(cert.percent) + '٪ وتقدير: <strong>' + esc(cert.grade) + '</strong></p>' +
      '<p>بتاريخ ' + esc(cert.date) + ' · رقم التحقق: <strong dir="ltr">' + esc(cert.code) + '</strong></p>' +
      '<div class="cert-seal" aria-hidden="true"><img src="assets/logo.svg" alt="" width="64" height="64"></div>' +
      '<p class="cert-center"><strong>' + esc(CENTER.name) + '</strong><br>' +
      'تصميم وإعداد وترجمة المسابقات: ' + esc(CENTER.designer) + '<br>' +
      esc(CENTER.address) + '<br>واتساب: <strong dir="ltr">01152673101</strong> · ' +
      '<span dir="ltr">01096494219</span> · ' + esc(CENTER.email) + '</p>' +
      '<p class="muted cert-note">شهادة تدريب تعليمية صادرة عن منصة نور الإيمان والمعرفة ومركز المبتكرون برقم تسلسلي دولي خاص بالمنصة، وليست اعتماداً حكومياً أو أكاديمياً رسمياً؛ ويُسجَّل رقمها مركزياً في قاعدة بيانات المنصة فور ربطها.</p></div>' +
      '<p class="row cert-actions no-print">' +
      '<button type="button" class="btn primary has-ic" onclick="window.print()">' + ic('print') + '<span>طباعة / حفظ PDF</span></button>' +
      '<a class="btn has-ic" href="#/dashboard">' + ic('user') + '<span>ملفي وشهاداتي</span></a>' +
      '<a class="btn has-ic" href="#/">' + ic('trophy') + '<span>كل المسابقات</span></a></p>';
  }
  function viewCert(code) {
    var user = Store.currentUser();
    var cert = user ? Store.getCertificates(user).filter(function (c) { return c.code === code; })[0] : null;
    if (!cert) {
      var found = Store.findCertificate(code);
      if (!found) { app.innerHTML = '<p class="panel error">لم تُوجد شهادة بهذا الرقم.</p>'; return; }
      app.innerHTML = certificateHTML(found, found.user);
      return;
    }
    app.innerHTML = certificateHTML(cert, user);
  }
  function viewVerify() {
    app.innerHTML = '<div class="panel" style="max-width:520px;margin-inline:auto"><h2>التحقق من شهادة' + localBadge() + '</h2>' +
      '<form id="verifyForm"><div class="field"><label for="codeInput">رقم التحقق</label>' +
      '<input id="codeInput" dir="ltr" placeholder="NUR-INT-2026-000001-0" required></div>' +
      '<button type="submit" class="btn primary">تحقق</button></form><div id="verifyResult"></div>' +
      '<p class="muted">أدخل الرقم الدولي التسلسلي كما هو مطبوع على الشهادة؛ والتحقق المركزي من أي جهاز يكتمل بربط قاعدة بيانات المنصة.</p></div>';
    document.getElementById('verifyForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var code = document.getElementById('codeInput').value;
      var found = Store.findCertificate(code);
      document.getElementById('verifyResult').innerHTML = found
        ? '<p class="ok">شهادة صحيحة: ' + esc(found.user) + ' — ' + esc(found.compName) +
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

  /* ---------------- lessons (شرح القاعدة قبل التدريب) ---------------- */
  function lessonsHTML(lessons) {
    return '<div class="lessons-list" data-acc-root>' + lessons.map(function (lesson, i) {
      var paras = String(lesson.explanation || '').split(/\n+/).filter(Boolean);
      var parasHTML = paras.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
      var examples = (lesson.examples || []).map(function (ex) {
        var main = ex.en || '', note = ex.ar || '';
        var latin = Core.isLatinText(main);
        return '<div class="lesson-example">' +
          '<p class="ex-main"' + (latin ? ' dir="ltr" lang="en"' : '') + '>' + esc(main) + '</p>' +
          (note ? '<p class="ex-note">' + esc(note) + '</p>' : '') + '</div>';
      }).join('');
      /* إغناء الدرس من نصه وأمثلته: خلاصة وتطبيق وخطأ شائع عام */
      var firstSentence = (paras[0] || '').split(/(?<=[.。!؟?])\s+/)[0] || '';
      var enrich = '<h4>خلاصة عملية</h4><p>' + esc(firstSentence) + '</p>' +
        '<h4>كيف تطبّق في الأسئلة؟</h4><ol class="acc-steps">' +
        '<li>اقرأ السؤال كاملاً وحدّد المطلوب بدقة قبل النظر إلى الخيارات.</li>' +
        '<li>طبّق قاعدة «' + esc(lesson.title || 'هذا الدرس') + '» كما في الشرح والأمثلة أعلاه، وقارن كل خيار بها.</li>' +
        '<li>استبعد ما يخالف القاعدة، ثم اختر المطابق، وراجع شرح الإجابة بعد الحل لتثبيت السبب.</li></ol>' +
        '<h4>خطأ شائع يُتجنب</h4><p>الاعتماد على الشبه أو الألفة دون تطبيق القاعدة خطوة خطوة؛ ' +
        'فأكثر الأخطاء في هذا الباب تأتي من التسرع وترك مقارنة البدائل، لا من جهل القاعدة نفسها.</p>';
      var body = '<div class="lesson-body">' + parasHTML +
        (examples ? '<h4>أمثلة محللة</h4><div class="lesson-examples">' + examples + '</div>' : '') +
        enrich + '</div>';
      return '<article class="lesson-card">' +
        accItem('lessons', num(i + 1) + ' — ' + (lesson.title || ('درس ' + (i + 1))), body, i === 0) +
        '</article>';
    }).join('') + '</div>';
  }

  function viewLessons(comp, levelId, levelTitle, lessons, questionCount, startRound, user) {
    app.innerHTML = '<h2 class="has-ic comp-head">' + compTitleIcon(comp) + '<span class="comp-name">' + esc(comp.name) + '</span></h2>' +
      '<p class="muted center">' + esc(levelTitle) + ' · ' + cnt(questionCount, 'question') + ' في هذا المستوى · ' +
      cnt(lessons.length, 'lesson') + ' شرح قبل التدريب</p>' +
      preRoundNotice(user) +
      '<p class="panel center">اقرأ شرح القاعدة وأمثلتها أولاً على مهل، ثم ابدأ الأسئلة. ' +
      'ويمكنك إعادة قراءة الشرح أثناء الجولة من زر «راجع شرح القاعدة» دون أن تفقد جولتك' +
      (user ? '، واجتز المستوى بنسبة ' + num(settings().passMark) + '٪ فأكثر ليُفتح المستوى التالي.' : '.') + '</p>' +
      lessonsHTML(lessons) +
      '<p class="row lessons-actions">' +
      '<button type="button" class="btn primary has-ic" id="startRoundBtn">' + ic('play') + '<span>ابدأ أسئلة القاعدة / المستوى</span></button>' +
      '<a class="btn" href="#/comp/' + esc(comp.slug) + '">عودة إلى المستويات</a></p>';
    wireAccordion(app);
    document.getElementById('startRoundBtn').addEventListener('click', startRound);
    window.scrollTo(0, 0);
  }

  /* شرح أثناء الجولة: طبقة فوق السؤال، والمؤقّت يتوقف حتى الإغلاق */
  function openLessonsOverlay() {
    if (!round || !round.lessons || !round.lessons.length) return;
    if (document.getElementById('lessonsOverlay')) return;
    round.timerPaused = !round.answered && settings().timerSeconds > 0;
    stopTimer();
    var overlay = document.createElement('div');
    overlay.id = 'lessonsOverlay';
    overlay.className = 'lessons-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'شرح القاعدة');
    overlay.innerHTML = '<div class="lessons-dialog">' +
      '<div class="lessons-dialog-head"><h2>شرح القاعدة — ' + esc(round.levelTitle) + '</h2>' +
      '<button type="button" class="btn small" id="closeLessonsBtn">إغلاق والعودة للسؤال ×</button></div>' +
      '<p class="muted">جولتك محفوظة كما هي، والمؤقّت متوقف حتى تغلق الشرح.</p>' +
      lessonsHTML(round.lessons) +
      '<p class="row lessons-actions"><button type="button" class="btn primary" id="closeLessonsBtn2">' +
      'إغلاق والعودة للسؤال</button></p></div>';
    document.body.appendChild(overlay);
    document.body.classList.add('overlay-open');
    function close() {
      overlay.remove();
      document.body.classList.remove('overlay-open');
      if (round && round.timerPaused && !round.answered) startQuestionTimer();
      if (round) round.timerPaused = false;
    }
    wireAccordion(overlay);
    document.getElementById('closeLessonsBtn').addEventListener('click', close);
    document.getElementById('closeLessonsBtn2').addEventListener('click', close);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
    document.getElementById('closeLessonsBtn').focus();
  }

  /* الشريط الإخباري أعلى الهيدر: مسميات حمراء وشرح أزرق وخط عريض،
     يتحرك من يسار المستخدم إلى يمينه بسرعة متوسطة، ويقف عند المرور
     أو اللمس، وله زر إخفاء للجلسة. حل محل شريط اللمحات القديم. */
  function buildTicker() {
    var host = document.getElementById('newsTicker');
    if (!host || !catalog) return;
    var closed = false;
    try { closed = sessionStorage.getItem('nurquiz:newsTickerClosed') === '1'; } catch (e) { /* ignore */ }
    if (closed) { host.hidden = true; return; }
    var items = Core.tickerItems(catalog);
    function half(hidden) {
      return '<div class="tick-half"' + (hidden ? ' aria-hidden="true"' : '') + '>' +
        items.map(function (it) {
          var ext = /^https:/.test(it.href);
          return '<a class="tick-item" href="' + esc(it.href) + '"' +
            (it.noor ? ' data-noor-open' : '') +
            (ext ? ' target="_blank" rel="noopener"' : '') +
            (hidden ? ' tabindex="-1"' : '') + '>' +
            '<strong class="tick-name-label">' + esc(it.label) + ':</strong> ' +
            '<span class="tick-desc">' + esc(it.text) + '</span></a>' +
            '<span class="tick-sep" aria-hidden="true">◆</span>';
        }).join('') + '</div>';
    }
    host.hidden = false;
    host.setAttribute('role', 'region');
    host.setAttribute('aria-label', 'الشريط الإخباري: معلومات عن محتوى المنصة');
    host.innerHTML =
      '<span class="tick-badge">أخبار المنصة</span>' +
      '<div class="tick-viewport"><div class="tick-track">' + half(false) + half(true) + '</div></div>' +
      '<button type="button" class="tick-hide" aria-label="إخفاء الشريط الإخباري">إخفاء</button>';
    wireNoorButtons(host);
    host.querySelector('.tick-hide').addEventListener('click', function () {
      host.hidden = true;
      try { sessionStorage.setItem('nurquiz:newsTickerClosed', '1'); } catch (e) { /* ignore */ }
    });
    var viewport = host.querySelector('.tick-viewport');
    var resumeTimer = null;
    viewport.addEventListener('touchstart', function () {
      if (resumeTimer) clearTimeout(resumeTimer);
      host.classList.add('tick-paused');
    }, { passive: true });
    function resumeTicker() {
      if (resumeTimer) clearTimeout(resumeTimer);
      resumeTimer = setTimeout(function () { host.classList.remove('tick-paused'); }, 1200);
    }
    viewport.addEventListener('touchend', resumeTicker, { passive: true });
    viewport.addEventListener('touchcancel', resumeTicker, { passive: true });
  }

  /* ---------------- useful tools (أدوات مفيدة) ---------------- */
  var toolTimerId = null;
  function stopToolTimer() { if (toolTimerId) { clearInterval(toolTimerId); toolTimerId = null; } }
  var HIJRI_MONTHS = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة',
    'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
  var GREG_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس',
    'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var PRAYER_CITIES = [
    { name: 'القاهرة', lat: 30.0444, lng: 31.2357, tz: 2 },
    { name: 'الإسكندرية', lat: 31.2001, lng: 29.9187, tz: 2 },
    { name: 'المنصورة', lat: 31.0409, lng: 31.3785, tz: 2 },
    { name: 'أسيوط', lat: 27.1809, lng: 31.1837, tz: 2 },
    { name: 'أسوان', lat: 24.0889, lng: 32.8998, tz: 2 },
    { name: 'مكة المكرمة', lat: 21.4225, lng: 39.8262, tz: 3 },
    { name: 'المدينة المنورة', lat: 24.4672, lng: 39.6111, tz: 3 },
    { name: 'الرياض', lat: 24.7136, lng: 46.6753, tz: 3 },
    { name: 'القدس', lat: 31.7683, lng: 35.2137, tz: 2 },
    { name: 'عمّان', lat: 31.9454, lng: 35.9284, tz: 3 },
    { name: 'بغداد', lat: 33.3152, lng: 44.3661, tz: 3 },
    { name: 'الجزائر', lat: 36.7538, lng: 3.0588, tz: 1 },
    { name: 'الدار البيضاء', lat: 33.5731, lng: -7.5898, tz: 1 }
  ];

  function viewTools() {
    stopToolTimer();
    var today = new Date();
    var todayISO = today.getFullYear() + '-' + ('0' + (today.getMonth() + 1)).slice(-2) +
      '-' + ('0' + today.getDate()).slice(-2);
    var pass = settings().passMark;
    app.innerHTML = '<h2 class="has-ic">' + ic('tools', 'ic-head-lg') + '<span>أدوات مفيدة</span></h2>' +
      '<p class="muted center">أدوات تعمل مباشرة في متصفحك، بلا حساب.</p>' +
      '<div class="tools-grid">' +

      '<h3 class="tools-group-title">أدوات إسلامية وعلمية</h3>' +
      (window.NourLearn && window.NourLearn.toolsHTML ? window.NourLearn.toolsHTML() : '') +

      '<h3 class="tools-group-title">أدوات دراسية</h3>' +
      /* 1 — نسبة النجاح والتقدير */
      '<section class="tool-card"><h3 class="has-ic">' + ic('percent', 'ic-head') + '<span>حاسبة نسبة النجاح والتقدير</span></h3>' +
      '<p class="muted">احسب نسبتك وتقديرك، وكم إجابة صحيحة تحتاج لاجتياز حد النجاح.</p>' +
      '<div class="field"><label for="toolCorrect">الإجابات الصحيحة</label>' +
      '<input id="toolCorrect" type="number" min="0" inputmode="numeric" value="17"></div>' +
      '<div class="field"><label for="toolTotal">مجموع الأسئلة</label>' +
      '<input id="toolTotal" type="number" min="1" inputmode="numeric" value="20"></div>' +
      '<div class="field"><label for="toolPass">حد النجاح ٪</label>' +
      '<input id="toolPass" type="number" min="1" max="100" inputmode="numeric" value="' + pass + '"></div>' +
      '<button type="button" class="btn primary" id="toolScoreBtn">احسب النسبة والتقدير</button>' +
      '<div class="tool-out" id="toolScoreOut" aria-live="polite"></div></section>' +

      /* 2 — مؤقّت مذاكرة */
      '<section class="tool-card"><h3 class="has-ic">' + ic('timer', 'ic-head') + '<span>مؤقّت المذاكرة والتركيز</span></h3>' +
      '<p class="muted">جلسة تركيز واحدة بهدوء، مع تنبيه صوتي خفيف عند الانتهاء.</p>' +
      '<div class="chips tool-presets">' +
      [15, 25, 50].map(function (m) {
        return '<button type="button" class="chip focus-preset" data-min="' + m + '">' + num(m) + ' دقيقة</button>';
      }).join('') + '</div>' +
      '<div class="field"><label for="focusMinutes">المدة بالدقائق</label>' +
      '<input id="focusMinutes" type="number" min="1" max="240" inputmode="numeric" value="25"></div>' +
      '<div class="focus-display" id="focusDisplay" aria-live="polite">٢٥:٠٠</div>' +
      '<div class="progress-bar"><div id="focusBar" style="width:0%"></div></div>' +
      '<p class="row"><button type="button" class="btn primary" id="focusStart">ابدأ</button>' +
      '<button type="button" class="btn" id="focusPause">إيقاف مؤقت</button>' +
      '<button type="button" class="btn" id="focusReset">تصفير</button></p>' +
      '<div class="tool-out" id="focusOut" aria-live="polite"></div></section>' +

      /* 3 — خطة مراجعة */
      '<section class="tool-card tool-wide" id="reviewPlanTool"><h3 class="has-ic">' + ic('plan', 'ic-head') + '<span>مولّد خطة المراجعة الأسبوعية</span></h3>' +
      '<p class="muted">اكتب موضوعاتك (كل موضوع في سطر) وعدد الأيام ودقائق كل يوم، وتُبنى لك خطة بيوم مراجعة شاملة كل أسبوع.</p>' +
      '<div class="field"><label for="planTopics">الموضوعات</label>' +
      '<textarea id="planTopics" rows="4">قواعد اللغة العربية\nقواعد اللغة الإنجليزية\nالحديث النبوي\nالتاريخ والحضارة الإسلامية</textarea></div>' +
      '<div class="field"><label for="planDays">عدد الأيام</label>' +
      '<input id="planDays" type="number" min="1" max="365" inputmode="numeric" value="14"></div>' +
      '<div class="field"><label for="planMinutes">دقائق كل يوم</label>' +
      '<input id="planMinutes" type="number" min="5" max="600" inputmode="numeric" value="45"></div>' +
      '<p class="row"><button type="button" class="btn primary" id="planBtn">ابنِ الخطة</button>' +
      '<button type="button" class="btn" id="planCopy" hidden>نسخ الخطة</button></p>' +
      '<div class="tool-out" id="planOut" aria-live="polite"></div></section>' +

      /* 4 — زكاة */
      '<section class="tool-card"><h3 class="has-ic">' + ic('coins', 'ic-head') + '<span>حاسبة زكاة المال</span></h3>' +
      '<p class="muted">الزكاة ربع العشر (٢٫٥٪) إذا بلغ المال النصاب وحال عليه الحول. أدخل سعر جرام الذهب اليوم لحساب النصاب (٨٥ جراماً).</p>' +
      '<div class="field"><label for="zakatAmount">المال الخاضع للزكاة</label>' +
      '<input id="zakatAmount" type="number" min="0" inputmode="decimal" placeholder="مثال: 200000"></div>' +
      '<div class="field"><label for="zakatGold">سعر جرام الذهب اليوم (اختياري)</label>' +
      '<input id="zakatGold" type="number" min="0" inputmode="decimal" placeholder="مثال: 4000"></div>' +
      '<button type="button" class="btn primary" id="zakatBtn">احسب الزكاة</button>' +
      '<div class="tool-out" id="zakatOut" aria-live="polite"></div>' +
      '<p class="muted">حساب تقريبي للاسترشاد، ولا يغني عن سؤال أهل العلم في الحالات الخاصة.</p></section>' +

      /* 5 — هجري / ميلادي */
      '<section class="tool-card"><h3 class="has-ic">' + ic('dateConvert', 'ic-head') + '<span>تحويل التاريخ الهجري والميلادي</span></h3>' +
      '<p class="muted">تحويل حسابي تقريبي بالتقويم الهجري الحسابي، وقد يختلف عن رؤية الهلال أو تقويم أم القرى بيوم أو يومين.</p>' +
      '<div class="field"><label for="gregDate">من الميلادي إلى الهجري</label>' +
      '<input id="gregDate" type="date" value="' + todayISO + '"></div>' +
      '<button type="button" class="btn" id="gregBtn">حوّل إلى هجري</button>' +
      '<div class="tool-out" id="gregOut" aria-live="polite"></div>' +
      '<div class="field"><label for="hijriY">من الهجري إلى الميلادي (اليوم / الشهر / السنة)</label>' +
      '<div class="row tool-inline">' +
      '<input id="hijriD" type="number" min="1" max="30" inputmode="numeric" value="1" aria-label="اليوم الهجري">' +
      '<input id="hijriM" type="number" min="1" max="12" inputmode="numeric" value="9" aria-label="الشهر الهجري">' +
      '<input id="hijriY" type="number" min="1" inputmode="numeric" value="1448" aria-label="السنة الهجرية"></div></div>' +
      '<button type="button" class="btn" id="hijriBtn">حوّل إلى ميلادي</button>' +
      '<div class="tool-out" id="hijriOut" aria-live="polite"></div></section>' +

      /* 6 — عدّاد تسبيح */
      '<section class="tool-card"><h3 class="has-ic">' + ic('beads', 'ic-head') + '<span>عدّاد التسبيح</span></h3>' +
      '<p class="muted">اضغط الزر الكبير مع كل تسبيحة، ويُحفظ عدّك على جهازك.</p>' +
      '<div class="field"><label for="tasbihPhrase">الذكر</label><select id="tasbihPhrase">' +
      ['سبحان الله', 'الحمد لله', 'الله أكبر', 'لا إله إلا الله', 'أستغفر الله',
       'سبحان الله وبحمده', 'لا حول ولا قوة إلا بالله', 'اللهم صلِّ على محمد']
        .map(function (p) { return '<option>' + esc(p) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="tasbihTarget">الهدف</label><select id="tasbihTarget">' +
      [33, 99, 100, 500, 1000].map(function (t) {
        return '<option value="' + t + '">' + num(t) + '</option>';
      }).join('') + '</select></div>' +
      '<button type="button" class="tasbih-btn" id="tasbihBtn" aria-label="عدّ تسبيحة">' +
      '<span id="tasbihCount">٠</span><small id="tasbihOf">من ٣٣</small></button>' +
      '<p class="row" style="justify-content:center"><button type="button" class="btn" id="tasbihReset">تصفير العدّاد</button></p>' +
      '<div class="tool-out" id="tasbihOut" aria-live="polite"></div></section>' +

      /* 7 — مواقيت الصلاة */
      '<section class="tool-card tool-wide"><h3 class="has-ic">' + ic('prayerSun', 'ic-head') + '<span>مواقيت الصلاة الحسابية</span></h3>' +
      '<p class="muted">حساب فلكي داخل متصفحك بلا أي خدمة خارجية، بزوايا الهيئة المصرية العامة للمساحة افتراضياً. ' +
      'المواقيت تقريبية في حدود دقائق، فراجع تقويم مدينتك المحلي للاعتماد، وعدّل فرق التوقيت عند التوقيت الصيفي.</p>' +
      '<div class="field"><label for="prayerCity">المدينة</label><select id="prayerCity">' +
      PRAYER_CITIES.map(function (c, i) { return '<option value="' + i + '">' + esc(c.name) + '</option>'; }).join('') +
      '<option value="custom">مدينة أخرى (إدخال يدوي)</option></select></div>' +
      '<div class="row tool-inline">' +
      '<div class="field"><label for="prayerLat">خط العرض</label><input id="prayerLat" type="number" step="0.0001" inputmode="decimal"></div>' +
      '<div class="field"><label for="prayerLng">خط الطول</label><input id="prayerLng" type="number" step="0.0001" inputmode="decimal"></div>' +
      '<div class="field"><label for="prayerTz">فرق التوقيت عن جرينتش (ساعات)</label><input id="prayerTz" type="number" step="0.5" inputmode="decimal"></div>' +
      '<div class="field"><label for="prayerDate">التاريخ</label><input id="prayerDate" type="date" value="' + todayISO + '"></div></div>' +
      '<div class="row tool-inline">' +
      '<div class="field"><label for="prayerMethod">طريقة الحساب</label><select id="prayerMethod">' +
      '<option value="19.5,17.5">الهيئة المصرية العامة للمساحة</option>' +
      '<option value="18,17">رابطة العالم الإسلامي</option>' +
      '<option value="18,18">كراتشي</option>' +
      '<option value="15,15">أمريكا الشمالية ISNA</option></select></div>' +
      '<div class="field"><label for="prayerAsr">مذهب العصر</label><select id="prayerAsr">' +
      '<option value="1">الجمهور (الشافعي والمالكي والحنبلي)</option>' +
      '<option value="2">الحنفي</option></select></div></div>' +
      '<button type="button" class="btn primary" id="prayerBtn">احسب المواقيت</button>' +
      '<div class="tool-out" id="prayerOut" aria-live="polite"></div></section>' +
      (window.NourToolsExtra ? window.NourToolsExtra.html() : '') +
      (window.NourTashkeel ? window.NourTashkeel.html() : '') +
      '</div>';
    if (window.NourLearn && window.NourLearn.wireTools) window.NourLearn.wireTools(app);
    wireTools();
    if (window.NourToolsExtra) window.NourToolsExtra.wire(app);
    if (window.NourTashkeel) window.NourTashkeel.wire(app);
    buildToolPicker();
  }

  function toolNum(id) { return Number(document.getElementById(id).value); }
  function money(n) { return window.NourNum ? window.NourNum.money(n) : Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 }); }


  /* واجهة الأدوات: زر لكل أداة في الأعلى، ولا تظهر إلا الأداة المضغوطة
     مع شرح مبسط لفائدتها وكيفية استخدامها في أعلاها. */
  function buildToolPicker() {
    var cards = Array.prototype.slice.call(app.querySelectorAll('.tool-card'));
    if (!cards.length) return;
    var grid = app.querySelector('.tools-grid');
    var bar = document.createElement('div');
    bar.className = 'tool-picker';
    bar.innerHTML = '<div class="tool-picker-top">' +
      '<div class="field combo-field"><label for="toolCombo">اختر أداة</label>' +
      '<select id="toolCombo" class="combo"></select></div>' +
      '<div class="field tool-picker-search"><label for="toolSearch">ابحث عن أداة</label>' +
      '<input type="search" id="toolSearch" placeholder="مثال: تشكيل، مواريث، معدل…"></div></div>' +
      '<div class="tool-picker-btns" role="tablist" aria-label="أزرار الأدوات"></div>';
    var stage = document.createElement('div');
    stage.className = 'tool-stage';
    grid.parentNode.insertBefore(bar, grid);
    grid.parentNode.insertBefore(stage, grid);
    /* إخفاء هياكل الأكورديون والعناوين القديمة بعد نقل البطاقات */
    Array.prototype.forEach.call(app.querySelectorAll('.lt-acc, .tools-group-title, .lt-wrap'), function (el) {
      el.style.display = 'none';
    });
    grid.style.display = 'none';
    var btnsHost = bar.querySelector('.tool-picker-btns');
    var items = cards.map(function (card, i) {
      var h = card.querySelector('h3');
      var title = h ? h.textContent.replace(/\s+/g, ' ').replace(/^[۞٪%\s]+/, '').trim() : ('أداة ' + (i + 1));
      var descEl = card.querySelector('p.muted');
      var desc = descEl ? descEl.textContent.replace(/\s+/g, ' ').trim() : '';
      if (!card.querySelector('.tool-explain')) {
        var ex = document.createElement('div');
        ex.className = 'tool-explain';
        ex.innerHTML = '<p><b>فائدتها:</b> ' + esc(desc || title) + '</p>' +
          '<p><b>كيفية استخدامها:</b> املأ الحقول الظاهرة ثم اضغط زر الأداة، ' +
          'وتظهر النتيجة أسفلها مباشرة. حدود الاستخدام مذكورة في نهاية الأداة.</p>';
        card.insertBefore(ex, card.children[1] || null);
      }
      stage.appendChild(card);
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn tool-picker-btn';
      btn.setAttribute('role', 'tab');
      /* مسمى مختصر لزر المنتقي حتى يبقى أيقونة+مسمى في سطر واحد
         بلا التفاف، والعنوان الكامل في القائمة والبحث وaria-label */
      var SHORT_TITLES = {
        'حاسبة نسبة النجاح والتقدير': 'حاسبة النجاح',
        'مؤقّت المذاكرة والتركيز': 'مؤقّت المذاكرة',
        'مولّد خطة المراجعة الأسبوعية': 'خطة المراجعة',
        'تحويل التاريخ الهجري والميلادي': 'تحويل التاريخ',
        'مواقيت الصلاة الحسابية': 'مواقيت الصلاة',
        'أذكار الصباح والمساء': 'الأذكار',
        'حاسبة المعدل التراكمي GPA': 'المعدل GPA',
        'مخطط مراجعة متباعدة': 'مراجعة متباعدة',
        'حاسبة خصم وضريبة قيمة مضافة': 'خصم وضريبة',
        'تكرار الكلمات والكلمات المفتاحية': 'تكرار الكلمات',
        'فروق تواريخ وموعد تسليم': 'فروق التواريخ',
        'محوّل عملات بسعر يدوي': 'محوّل العملات',
        'تشكيل النصوص العربية': 'تشكيل النصوص',
        'خطة الختمة والحفظ': 'خطة الختمة'
      };
      btn.setAttribute('aria-label', title);
      btn.title = title;
      var svg = h ? h.querySelector('svg') : null;
      btn.innerHTML = (svg ? svg.outerHTML : '') + '<span>' +
        esc(SHORT_TITLES[title] || title) + '</span>';
      btnsHost.appendChild(btn);
      return { card: card, btn: btn, title: title };
    });
    var combo = bar.querySelector('#toolCombo');
    items.forEach(function (it, i) {
      var opt = document.createElement('option');
      opt.value = String(i); opt.textContent = it.title;
      combo.appendChild(opt);
    });
    combo.addEventListener('change', function () { show(Number(combo.value) || 0, true); });
    function show(idx, push) {
      combo.value = String(idx);
      items.forEach(function (it, j) {
        it.card.style.display = j === idx ? '' : 'none';
        it.btn.classList.toggle('primary', j === idx);
        it.btn.classList.toggle('active', j === idx);
        it.btn.setAttribute('aria-selected', j === idx ? 'true' : 'false');
      });
      if (push && window.history && history.replaceState) {
        history.replaceState(null, '', '#/tools/t' + idx);
      }
    }
    items.forEach(function (it, i) {
      it.btn.addEventListener('click', function () { show(i, true); });
    });
    var search = bar.querySelector('#toolSearch');
    search.addEventListener('input', function () {
      var q = normAr(search.value || '');
      items.forEach(function (it) {
        it.btn.style.display = !q || normAr(it.title).indexOf(q) !== -1 ? '' : 'none';
      });
    });
    var start = 0;
    var m = (location.hash || '').match(/^#\/tools\/t(\d+)$/);
    if (m) start = Math.min(parseInt(m[1], 10) || 0, items.length - 1);
    else if (/^#\/tools\/plan$/.test(location.hash || '')) {
      items.forEach(function (it, i) { if (/خطة المراجعة/.test(it.title)) start = i; });
    }
    show(start, false);
  }

  function wireTools() {
    /* نسبة النجاح */
    document.getElementById('toolScoreBtn').addEventListener('click', function () {
      var correct = toolNum('toolCorrect'), total = toolNum('toolTotal'), pass = toolNum('toolPass');
      var out = document.getElementById('toolScoreOut');
      var pct = Core.scorePercent(correct, total);
      if (pct === null || !(pass > 0 && pass <= 100)) {
        out.innerHTML = '<p class="error">أدخل أرقاماً صحيحة: الصحيحة لا تتجاوز المجموع، والمجموع أكبر من صفر.</p>';
        return;
      }
      var need = Core.neededForPass(total, pass);
      out.innerHTML = '<p class="tool-big">' + num(pct) + '٪ — ' + esc(Core.gradeFor(Math.round(pct))) + '</p>' +
        '<p>' + (pct >= pass
          ? 'مبارك، بلغت حد النجاح (' + num(pass) + '٪).'
          : 'لم تبلغ حد النجاح (' + num(pass) + '٪) بعد؛ تحتاج ' + num(need) +
            ' إجابة صحيحة من ' + num(total) + '، أي ' + num(need - correct) + ' إجابة إضافية.') + '</p>';
    });

    /* مؤقّت التركيز */
    var focusTotal = 25 * 60, focusLeft = focusTotal;
    var display = document.getElementById('focusDisplay');
    var bar = document.getElementById('focusBar');
    function drawFocus() {
      var m = Math.floor(focusLeft / 60), s = focusLeft % 60;
      display.textContent = num(m) + ':' + ('0' + s).slice(-2).replace(/\d/g, function (d) {
        return '٠١٢٣٤٥٦٧٨٩'[d];
      });
      bar.style.width = (focusTotal ? (focusTotal - focusLeft) / focusTotal * 100 : 0) + '%';
    }
    function setFocus(minutes) {
      stopToolTimer();
      focusTotal = Math.max(60, Math.min(240 * 60, Math.round(minutes) * 60));
      focusLeft = focusTotal;
      document.getElementById('focusOut').innerHTML = '';
      drawFocus();
    }
    Array.prototype.forEach.call(document.querySelectorAll('.focus-preset'), function (b) {
      b.addEventListener('click', function () {
        document.getElementById('focusMinutes').value = b.getAttribute('data-min');
        setFocus(Number(b.getAttribute('data-min')));
      });
    });
    document.getElementById('focusMinutes').addEventListener('change', function () {
      setFocus(toolNum('focusMinutes') || 25);
    });
    document.getElementById('focusStart').addEventListener('click', function () {
      if (toolTimerId) return;
      if (focusLeft <= 0) setFocus(toolNum('focusMinutes') || 25);
      toolTimerId = setInterval(function () {
        focusLeft--;
        drawFocus();
        if (focusLeft <= 0) {
          stopToolTimer();
          document.getElementById('focusOut').innerHTML =
            '<p class="ok">انتهت جلسة التركيز، أحسنت. خذ استراحة قصيرة ثم تابع.</p>';
          try {
            var ctx = new (window.AudioContext || window.webkitAudioContext)();
            var osc = ctx.createOscillator(), gain = ctx.createGain();
            osc.frequency.value = 880; gain.gain.value = 0.08;
            osc.connect(gain); gain.connect(ctx.destination);
            osc.start(); osc.stop(ctx.currentTime + 0.6);
          } catch (e) { /* الصوت اختياري */ }
          if (navigator.vibrate) navigator.vibrate(200);
        }
      }, 1000);
    });
    document.getElementById('focusPause').addEventListener('click', stopToolTimer);
    document.getElementById('focusReset').addEventListener('click', function () {
      setFocus(toolNum('focusMinutes') || 25);
    });
    drawFocus();

    /* خطة المراجعة */
    var planText = '';
    document.getElementById('planBtn').addEventListener('click', function () {
      var topics = document.getElementById('planTopics').value.split('\n');
      var plan = Core.reviewPlan(topics, toolNum('planDays'), toolNum('planMinutes'));
      var out = document.getElementById('planOut');
      if (!plan) {
        out.innerHTML = '<p class="error">اكتب موضوعاً واحداً على الأقل، وأياماً من ١ إلى ٣٦٥، ودقائق لا تقل عن ٥.</p>';
        return;
      }
      var totalMin = plan.reduce(function (a, p) { return a + p.minutes; }, 0);
      planText = plan.map(function (p) {
        return 'اليوم ' + p.day + ': ' + p.topic + ' (' + p.minutes + ' دقيقة)';
      }).join('\n');
      out.innerHTML = '<p>خطة من ' + num(plan.length) + ' يوماً بمجموع ' + num(totalMin) +
        ' دقيقة (' + num(Math.round(totalMin / 60 * 10) / 10) + ' ساعة تقريباً).</p>' +
        '<table><thead><tr><th>اليوم</th><th>الموضوع</th><th>الدقائق</th></tr></thead><tbody>' +
        plan.map(function (p) {
          return '<tr' + (p.review ? ' class="plan-review"' : '') + '><td>' + num(p.day) + '</td><td>' +
            esc(p.topic) + '</td><td>' + num(p.minutes) + '</td></tr>';
        }).join('') + '</tbody></table>';
      document.getElementById('planCopy').hidden = false;
    });
    document.getElementById('planCopy').addEventListener('click', function () {
      var done = function () {
        document.getElementById('planOut').insertAdjacentHTML('beforeend',
          '<p class="ok">نُسخت الخطة، الصقها أين تشاء.</p>');
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(planText).then(done).catch(function () { /* ignore */ });
      }
    });

    /* الزكاة */
    document.getElementById('zakatBtn').addEventListener('click', function () {
      var out = document.getElementById('zakatOut');
      var r = Core.zakat(toolNum('zakatAmount'), toolNum('zakatGold'), 85);
      if (!r || !(r.amount > 0)) {
        out.innerHTML = '<p class="error">أدخل مبلغ المال أولاً.</p>'; return;
      }
      out.innerHTML =
        (r.nisab !== null
          ? '<p>النصاب بسعر الذهب المدخل: ' + money(r.nisab) + ' — مالك ' +
            (r.reached ? 'بلغ النصاب.' : 'لم يبلغ النصاب، فلا زكاة فيه بهذا الحساب.') + '</p>'
          : '<p>لم تدخل سعر الذهب، فالحساب على افتراض بلوغ النصاب وحولان الحول.</p>') +
        '<p class="tool-big">الزكاة المستحقة: ' + money(r.due) + '</p>';
    });

    /* التاريخ */
    document.getElementById('gregBtn').addEventListener('click', function () {
      var v = document.getElementById('gregDate').value.split('-').map(Number);
      var out = document.getElementById('gregOut');
      if (v.length !== 3 || !v[0]) { out.innerHTML = '<p class="error">اختر تاريخاً ميلادياً.</p>'; return; }
      var h = Core.gregorianToHijri(v[0], v[1], v[2]);
      out.innerHTML = '<p class="tool-big">' + num(h.day) + ' ' + HIJRI_MONTHS[h.month - 1] +
        ' ' + num(h.year) + 'هـ</p><p class="muted">تقريبي بالتقويم الحسابي، وقد يختلف بيوم أو يومين عن الرؤية.</p>';
    });
    document.getElementById('hijriBtn').addEventListener('click', function () {
      var d = toolNum('hijriD'), m = toolNum('hijriM'), y = toolNum('hijriY');
      var out = document.getElementById('hijriOut');
      if (!(d >= 1 && d <= 30 && m >= 1 && m <= 12 && y >= 1)) {
        out.innerHTML = '<p class="error">أدخل يوماً هجرياً صحيحاً (١–٣٠) وشهراً (١–١٢) وسنة.</p>'; return;
      }
      var g = Core.hijriToGregorian(y, m, d);
      out.innerHTML = '<p class="tool-big">' + num(g.day) + ' ' + GREG_MONTHS[g.month - 1] +
        ' ' + num(g.year) + 'م</p><p class="muted">تقريبي بالتقويم الحسابي، وقد يختلف بيوم أو يومين عن الرؤية.</p>';
    });

    /* التسبيح */
    var tasbih = { count: 0, total: 0, phrase: 0, target: 33 };
    try {
      var saved = JSON.parse(localStorage.getItem('nurquiz:tasbih') || 'null');
      if (saved) tasbih = saved;
    } catch (e) { /* ignore */ }
    var phraseSel = document.getElementById('tasbihPhrase');
    var targetSel = document.getElementById('tasbihTarget');
    phraseSel.selectedIndex = Math.min(tasbih.phrase || 0, phraseSel.options.length - 1);
    targetSel.value = String(tasbih.target || 33);
    function drawTasbih() {
      document.getElementById('tasbihCount').textContent = num(tasbih.count);
      document.getElementById('tasbihOf').textContent = 'من ' + num(tasbih.target) +
        ' · المجموع ' + num(tasbih.total);
      try { localStorage.setItem('nurquiz:tasbih', JSON.stringify(tasbih)); } catch (e) { /* ignore */ }
    }
    document.getElementById('tasbihBtn').addEventListener('click', function () {
      tasbih.count++; tasbih.total++;
      if (tasbih.count >= tasbih.target) {
        document.getElementById('tasbihOut').innerHTML =
          '<p class="ok">أتممت ' + num(tasbih.target) + ' من «' + esc(phraseSel.value) +
          '»، تقبل الله. يبدأ العدّ من جديد.</p>';
        tasbih.count = 0;
        if (navigator.vibrate) navigator.vibrate(120);
      }
      drawTasbih();
    });
    phraseSel.addEventListener('change', function () {
      tasbih.phrase = phraseSel.selectedIndex; tasbih.count = 0;
      document.getElementById('tasbihOut').innerHTML = ''; drawTasbih();
    });
    targetSel.addEventListener('change', function () {
      tasbih.target = Number(targetSel.value); tasbih.count = 0; drawTasbih();
    });
    document.getElementById('tasbihReset').addEventListener('click', function () {
      tasbih.count = 0; tasbih.total = 0;
      document.getElementById('tasbihOut').innerHTML = ''; drawTasbih();
    });
    drawTasbih();

    /* مواقيت الصلاة */
    var citySel = document.getElementById('prayerCity');
    function fillCity() {
      if (citySel.value === 'custom') return;
      var c = PRAYER_CITIES[Number(citySel.value)];
      document.getElementById('prayerLat').value = c.lat;
      document.getElementById('prayerLng').value = c.lng;
      document.getElementById('prayerTz').value = c.tz;
    }
    citySel.addEventListener('change', fillCity);
    fillCity();
    document.getElementById('prayerBtn').addEventListener('click', function () {
      var out = document.getElementById('prayerOut');
      var dv = document.getElementById('prayerDate').value.split('-').map(Number);
      var angles = document.getElementById('prayerMethod').value.split(',').map(Number);
      if (dv.length !== 3 || !dv[0]) { out.innerHTML = '<p class="error">اختر التاريخ.</p>'; return; }
      var times = Core.prayerTimes(new Date(dv[0], dv[1] - 1, dv[2]),
        toolNum('prayerLat'), toolNum('prayerLng'), toolNum('prayerTz'),
        angles[0], angles[1], Number(document.getElementById('prayerAsr').value));
      if (!times) {
        out.innerHTML = '<p class="error">تعذّر الحساب بهذه الإحداثيات (خط عرض شديد الارتفاع أو قيم ناقصة).</p>';
        return;
      }
      var names = [['fajr', 'الفجر'], ['sunrise', 'الشروق'], ['dhuhr', 'الظهر'],
        ['asr', 'العصر'], ['maghrib', 'المغرب'], ['isha', 'العشاء']];
      out.innerHTML = '<div class="prayer-grid">' + names.map(function (n) {
        return '<div class="prayer-cell"><b>' + n[1] + '</b><span>' +
          esc(Core.formatMinutes(times[n[0]])) + '</span></div>';
      }).join('') + '</div>' +
      '<p class="muted">مواقيت حسابية تقريبية؛ اعتمد تقويم مدينتك المحلي عند الاختلاف.</p>';
    });
  }


  /* ---------------- الدليل (#/guide): خطوات قصيرة + فيديو ---------------- */
  function viewGuide() {
    var steps = [
      ['ابدأ كضيف', 'جرّب جولة فوراً بلا ملف. نتيجة الضيف لا تُحفظ.',
        '#/play/quran/part_30', 'جرّب جولة كضيف'],
      ['اختر مسابقة ومستوى', 'ابحث بالاسم أو صفِّ بالتصنيف، ثم اختر المستوى الأول. المستوى التالي يُفتح بعد اجتياز السابق.',
        '#/', 'كل المسابقات'],
      ['الشرح قبل التدريب', 'في مسابقات الشرح والتدريب تقرأ دروس القاعدة وأمثلتها أولاً، ثم تجيب. يمكنك مراجعة الشرح أثناء الجولة.',
        '#/comp/english_grammar', 'مثال: قواعد الإنجليزية'],
      ['راجع أخطاءك', 'بعد كل جولة راجع شرح إجاباتك، وبلّغ عن أي سؤال تراه خاطئاً. بحسابك الكامل تجد «مراجعة أخطائي» في ملفك.',
        '#/review', 'مراجعة أخطائي'],
      ['المكتبة والبحث فيها', 'ابحث بعنوان الكتاب أو المؤلف، وصفِّ بالتصنيف والقرن والمستوى. القراءة والتحميل من مصادر مشروعة خارجية.',
        '#/library', 'افتح المكتبة'],
      ['المصاحف الثلاثة', 'المصحف المعلم: اختر الشيخ والسورة والآيات والتكرار واستمع وكرّر. مصحف المدينة الورقي: اختر سورة وآيات واضغط «عرض» فتظهر صفحات الطبعة وبأسفلها التفسير الميسر. تسميع مصحف مكة: أخفِ النص وسمّع واكشف وصحّح.',
        '#/masahif', 'افتح المصاحف'],
      ['إذاعة القرآن', 'استمع للبث المباشر لإذاعة القرآن الكريم من القاهرة، وتحكّم في مستوى الصوت.',
        '#/radio', 'استمع للإذاعة'],
      ['الأدوات', 'في أعلى صفحة الأدوات زر لكل أداة: اضغط زرها فتظهر وحدها مع شرح فائدتها وكيفية استخدامها. منها تشكيل النصوص العربية وحاسبة المواريث والمعدل التراكمي.',
        '#/tools', 'افتح الأدوات'],
      ['ترجمات القرآن ولغة المنصة', 'ترجمات معاني القرآن المعتمدة لعدة لغات منها يوسف علي للإنجليزية، ويمكنك تبديل لغة واجهة المنصة من أعلى الصفحة.',
        '#/translations', 'افتح الترجمات'],
      ['حسابك الكامل وشهادتك الدولية', 'سجّل حساباً كاملاً ببياناتك لحفظ تقدمك وشهاداتك، وشهادتك برقم تسلسلي دولي خاص بالمنصة وليست اعتماداً حكومياً أو أكاديمياً.',
        '#/login', 'دخول / حساب كامل'],
      ['اسأل نور', 'اضغط «اسأل نور» واسأل عن أي قسم أو خطوة في المنصة.',
        null, 'اسأل نور']
    ];
    var welcome = '<aside class="guide-welcome" aria-label="تنبيه ترحيبي لضيوف المنصة">' +
      '<span class="guide-welcome-star" aria-hidden="true">' + ic('noor', 'ic-star') + '</span>' +
      '<p>نتمنى لضيوف المنصة الفائدة والمتعة، ويسعدنا تلقي مقترحاتكم وتساؤلاتكم على الواتساب ' +
      '<span dir="ltr">01152673101</span>.</p>' +
      '<a class="btn guide-whatsapp" target="_blank" rel="noopener" ' +
      'href="https://wa.me/201152673101?text=' +
      encodeURIComponent('السلام عليكم، لدي مقترح/تساؤل عن منصة نور الإيمان والمعرفة: ') +
      '">' + ic('phone') + '<span>مقترحاتكم وتساؤلاتكم على واتساب <span dir="ltr">01152673101</span></span></a></aside>';
    app.innerHTML = '<section class="guide panel"><h2 class="has-ic">' + ic('guide', 'ic-head-lg') + '<span>الدليل</span></h2>' +
      '<p class="muted center">إحدى عشرة خطوة قصيرة، وفيديو تعريفي.</p>' + welcome +
      '<div class="guide-video-wrap">' +
      '<video class="guide-video" controls preload="none" poster="assets/og-image.png" ' +
      'src="assets/guide-video.mp4" aria-label="فيديو تعريفي بالمنصة">' +
      'متصفحك لا يدعم تشغيل الفيديو؛ اقرأ الخطوات أسفل.</video>' +
      '<button type="button" class="guide-play has-ic" id="guidePlayBtn" aria-label="تشغيل الفيديو التعريفي">' + ic('play') + '<span>تشغيل الفيديو</span></button>' +
      '</div>' +
      '<ol class="guide-steps">' + steps.map(function (st, i) {
        var stepIcons = ['play', 'trophy', 'review', 'refresh', 'library',
          'mushaf', 'radio', 'tools', 'globe', 'cert', 'noor'];
        return '<li class="guide-step"><h3 class="has-ic">' + ic(stepIcons[i] || 'guide', 'ic-head') +
          '<span>' + esc(st[0]) + '</span></h3><p>' + esc(st[1]) + '</p>' +
          (st[2]
            ? '<a class="btn has-ic" href="' + esc(st[2]) + '">' + ic(stepIcons[i] || 'arrowNext') + '<span>' + esc(st[3]) + '</span></a>'
            : '<button type="button" class="btn primary has-ic" data-noor-open>' + ic('noor') + '<span>' + esc(st[3]) + '</span></button>') +
          '</li>';
      }).join('') + '</ol>' + welcome + '</section>';
    wireNoorButtons(app);
    var video = app.querySelector('.guide-video');
    var playBtn = document.getElementById('guidePlayBtn');
    if (video && playBtn) {
      playBtn.addEventListener('click', function () {
        playBtn.hidden = true;
        var p = video.play();
        if (p && p.catch) p.catch(function () { playBtn.hidden = false; });
      });
      video.addEventListener('play', function () { playBtn.hidden = true; });
      video.addEventListener('pause', function () { playBtn.hidden = false; });
    }
  }

  /* ---------------- router ---------------- */
  function route() {
    stopTimer();
    stopToolTimer();
    if (tickerCleanup) tickerCleanup();
    if (window.QuranAudio) window.QuranAudio.stopAll();
    var hash = location.hash || '#/';
    var parts = hash.replace(/^#\//, '').split('/').map(decodeURIComponent);
    /* إخفاء الزخارف من شاشة السؤال والنتيجة والنماذج (تنسيقها في CSS) */
    var focusView = ['play', 'login', 'verify', 'cert', 'review'].indexOf(parts[0]) !== -1;
    document.body.classList.toggle('focus-view', focusView);
    window.scrollTo(0, 0);
    if (!catalog) return;
    if (parts[0] === '' ) viewHome();
    else if (parts[0] === 'comp') viewComp(parts[1]);
    else if (parts[0] === 'play') viewPlay(parts[1], parts[2]);
    else if (parts[0] === 'login') viewLogin(parts[1]);
    else if (parts[0] === 'dashboard') viewDashboard();
    else if (parts[0] === 'leaderboard') viewLeaderboard();
    else if (parts[0] === 'tools') { viewTools(); }
    else if (parts[0] === 'review') viewReview();
    else if (parts[0] === 'privacy') viewPrivacy();
    else if (parts[0] === 'guide') viewGuide();
    else if (parts[0] === 'learn') {
      /* روابط قديمة: لا تنكسر، تُوجَّه للمكتبة (ودليل المنصة للدليل) */
      var target = parts[1] === 'platform-guide' ? '#/guide' : '#/library';
      if (location.hash !== target) location.hash = target;
      if (target === '#/guide') viewGuide();
      else if (window.NourLibrary) window.NourLibrary.render(app);
      else app.innerHTML = '<p class="error">المكتبة غير متاحة حالياً.</p>';
    }
    else if (parts[0] === 'library') {
      if (window.NourLibrary) window.NourLibrary.render(app);
      else app.innerHTML = '<p class="error">المكتبة غير متاحة حالياً.</p>';
    }
    else if (parts[0] === 'masahif') { if (window.NourMasahif) window.NourMasahif.render(app); }
    else if (parts[0] === 'translations') { if (window.NourTranslations) window.NourTranslations.render(app); }
    else if (parts[0] === 'madinah') { if (window.NourMadinah) window.NourMadinah.render(app); }
    else if (parts[0] === 'tasmee') { if (window.NourTasmee) window.NourTasmee.render(app); }
    else if (parts[0] === 'radio') window.QuranAudio.viewRadio(app);
    else if (parts[0] === 'mushaf') window.QuranAudio.viewMushaf(app);
    else if (parts[0] === 'sources') viewSources();
    else if (parts[0] === 'about') viewAbout();
    else if (parts[0] === 'cert') viewCert(parts[1]);
    else if (parts[0] === 'verify') viewVerify();
    else viewHome();
    if (window.NourI18n) window.NourI18n.apply(app);
    if (window.NourNum && window.NourNum.fixTextNodes) window.NourNum.fixTextNodes(app);
    queueDecorate(); /* أيقونات عناوين الوحدات الأخرى بعد كل عرض */
  }

  (function initLangSwitcher() {
    var host = document.getElementById('langSwitcher');
    if (host && window.NourI18n) {
      host.innerHTML = window.NourI18n.switcherHTML();
      window.NourI18n.wireSwitcher(host);
      window.addEventListener('noureleman:langchange', function () { renderNav(); route(); });
    }
  })();
  Store.loadCatalog().then(function (data) {
    catalog = data;
    buildTicker();
    renderNav();
    route();
    window.addEventListener('hashchange', function () { renderNav(); route(); });
  }).catch(showError);
})();
