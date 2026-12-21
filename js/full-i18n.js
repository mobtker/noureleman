/* full-i18n.js — ترجمة كل محتوى المنصة عند اختيار لغة غير العربية.
   الواجهة والمسابقات والمكتبة والأدوات والدليل وبوت نور والشهادة تُترجم
   عند العرض بترجمة آلية (Google Translate gtx أساسياً وMyMemory بديلاً)،
   مع تخزين مؤقت على الجهاز وزر إظهار الأصل العربي.
   حدود بصدق: الترجمة آلية وقد تخطئ في المصطلحات الشرعية، والأصل العربي
   هو المعتمد. نص القرآن العثماني والأذكار تبقى عربية دائماً. */
(function (root) {
  'use strict';
  if (root.NourFullI18n) return;
  var document=root.document, NodeFilter=root.NodeFilter, MutationObserver=root.MutationObserver, fetch=root.fetch.bind(root);
  var ARABIC = /[\u0600-\u06FF]/;
  var SKIP = 'script,style,noscript,textarea,[data-no-translate],' +
    '.qa-quran-text,.qa-ayah,.nm-ayah,.nt-ayah-text,.nour-tr-arabic,' +
    '.lt-adhkar-text,.mushaf-ayah,.uthmani,.asma-name,select.nour-lang-select';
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
  var originals = new WeakMap();   /* textNode -> النص العربي الأصلي */
  var attrOriginals = new WeakMap(); /* element -> {attr: original} */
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
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error('gtx ' + r.status);
      return r.json();
    }).then(function (d) {
      return (d[0] || []).map(function (x) { return x[0] || ''; }).join('');
    });
  }
  function mymemory(text, tl) {
    var url = 'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(text) +
      '&langpair=' + encodeURIComponent('ar|' + tl);
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error('mm ' + r.status);
      return r.json();
    }).then(function (d) {
      if (!d.responseData || !d.responseData.translatedText) throw new Error('mm empty');
      return d.responseData.translatedText;
    });
  }
  /* ترجمة قائمة نصوص فريدة على دفعات، مع كاش وبديل عند الفشل */
  function translateList(list, tl) {
    var todo = list.filter(function (s) { return cache[tl + '|' + s] == null; });
    var chunks = [], cur = [], len = 0;
    todo.forEach(function (s) {
      if (len + s.length > 1400 && cur.length) { chunks.push(cur); cur = []; len = 0; }
      cur.push(s); len += s.length + 8;
    });
    if (cur.length) chunks.push(cur);
    var chain = Promise.resolve();
    chunks.forEach(function (chunk) {
      chain = chain.then(function () {
        var joined = chunk.map(function (s) { return protect(s).text; }).join('\n@@@\n');
        return gtx(joined, tl).then(function (out) {
          var parts = out.split(/\s*@@@\s*/);
          if (parts.length !== chunk.length) throw new Error('split mismatch');
          chunk.forEach(function (s, i) {
            cache[tl + '|' + s] = unprotect(parts[i], protect(s).tokens);
          });
        }).catch(function () {
          /* بديل: MyMemory نصاً نصاً */
          var c2 = Promise.resolve();
          chunk.forEach(function (s) {
            c2 = c2.then(function () {
              return mymemory(protect(s).text, tl).then(function (out) {
                cache[tl + '|' + s] = unprotect(out, protect(s).tokens);
              }).catch(function () { /* يبقى العربي بديلاً واضحاً */ });
            });
          });
          return c2;
        });
      });
    });
    return chain.then(saveCache);
  }
  function collect() {
    var nodes = [], attrs = [], seen = {};
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (!ARABIC.test(n.nodeValue)) return NodeFilter.FILTER_REJECT;
        var p = n.parentElement;
        if (!p || p.closest(SKIP)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var n;
    while ((n = walker.nextNode())) {
      if (!originals.has(n)) originals.set(n, n.nodeValue);
      var orig = originals.get(n).trim();
      if (orig && ARABIC.test(orig)) { nodes.push(n); seen[orig] = 1; }
    }
    document.body.querySelectorAll('[placeholder],[title],[aria-label],[alt]').forEach(function (el) {
      if (el.closest(SKIP)) return;
      ['placeholder', 'title', 'aria-label', 'alt'].forEach(function (a) {
        var v = el.getAttribute(a);
        if (!v || !ARABIC.test(v)) return;
        var rec = attrOriginals.get(el) || {};
        if (rec[a] == null) { rec[a] = v; attrOriginals.set(el, rec); }
        attrs.push([el, a]); seen[rec[a].trim()] = 1;
      });
    });
    return { nodes: nodes, attrs: attrs, strings: Object.keys(seen) };
  }
  function restore() {
    applying = true;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    var n;
    while ((n = walker.nextNode())) if (originals.has(n)) n.nodeValue = originals.get(n);
    document.body.querySelectorAll('[placeholder],[title],[aria-label],[alt]').forEach(function (el) {
      var rec = attrOriginals.get(el); if (!rec) return;
      Object.keys(rec).forEach(function (a) { el.setAttribute(a, rec[a]); });
    });
    applying = false;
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
    var tl = lang();
    noticeBar(tl);
    if (tl === 'ar' || showOriginal) { if (tl === 'ar') restore(); return Promise.resolve(); }
    if (translating) { pending = true; return Promise.resolve(); }
    translating = true;
    var c = collect();
    return translateList(c.strings, tl).then(function () {
      if (lang() !== tl || showOriginal) return;
      applying = true;
      c.nodes.forEach(function (node) {
        var orig = originals.get(node), key = orig.trim();
        var tr = cache[tl + '|' + key];
        if (tr) node.nodeValue = orig.replace(key, tr);
      });
      c.attrs.forEach(function (pair) {
        var rec = attrOriginals.get(pair[0]);
        var tr = cache[tl + '|' + rec[pair[1]].trim()];
        if (tr) pair[0].setAttribute(pair[1], tr);
      });
      applying = false;
    }).catch(function () { applying = false; }).then(function () {
      translating = false;
      if (pending) { pending = false; return run(); }
    });
  }
  var timer = null;
  var observer = new MutationObserver(function () {
    if (applying || lang() === 'ar' || showOriginal) return;
    clearTimeout(timer); timer = setTimeout(run, 350);
  });
  function init() {
    if (!document.body) return;
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    document.addEventListener('noureleman:langchange', function () { showOriginal = false; setTimeout(run, 60); });
    if (lang() !== 'ar') setTimeout(run, 60);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  root.NourFullI18n = { run: run, restore: restore, _cache: cache,
    _test: function () { return { langs: Object.keys(NOTICE), skip: SKIP }; } };
})(typeof window !== 'undefined' ? window : globalThis);
