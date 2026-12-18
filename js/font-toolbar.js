/* font-toolbar.js — شريط عائم لتكبير خط الصفحة وتصغيره وإغلاق الشريط.
   يُحفظ حجم الخط في localStorage، وإخفاء الشريط لجلسة التصفح الحالية فقط
   حتى يعود في زيارة جديدة. يعمل في واجهة المنصة ولوحة الإدارة. */
(function () {
  'use strict';
  var Core = window.QuizCore;
  var KEY = 'nurquiz:fontScale';
  var HIDE_KEY = 'nurquiz:fontToolbarHidden';

  function storedScale() {
    try { return Core.clampFontScale(localStorage.getItem(KEY)); }
    catch (e) { return 1; }
  }
  function applyScale(scale) {
    var zoomOk = 'zoom' in document.body.style;
    if (zoomOk) {
      var targets = document.querySelectorAll(
        '#newsTicker, header.site, .orn-strip, main, footer.site');
      Array.prototype.forEach.call(targets, function (el) { el.style.zoom = scale; });
    } else {
      /* متصفح بلا zoom: تكبير أحجام الخطوط الأساسية بمتغير CSS */
      document.documentElement.classList.add('font-scaled');
      document.documentElement.style.setProperty('--font-scale', scale);
    }
  }

  function init() {
    if (document.getElementById('fontToolbar')) return;
    var scale = storedScale();
    applyScale(scale);
    var hidden = false;
    try { hidden = sessionStorage.getItem(HIDE_KEY) === '1'; } catch (e) { /* ignore */ }
    if (hidden) return;

    var bar = document.createElement('div');
    bar.id = 'fontToolbar';
    bar.className = 'font-toolbar no-print';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'أدوات حجم الخط');
    bar.innerHTML =
      '<button type="button" id="fontPlus" aria-label="تكبير الخط" title="تكبير الخط">' +
        '<span class="ft-sym" aria-hidden="true">+</span><span class="ft-label">تكبير</span></button>' +
      '<span class="ft-val" id="fontScaleVal" aria-live="polite"></span>' +
      '<button type="button" id="fontMinus" aria-label="تصغير الخط" title="تصغير الخط">' +
        '<span class="ft-sym" aria-hidden="true">−</span><span class="ft-label">تصغير</span></button>' +
      '<button type="button" id="fontClose" aria-label="إغلاق شريط حجم الخط" title="إغلاق">' +
        '<span class="ft-sym" aria-hidden="true">×</span><span class="ft-label">إغلاق</span></button>';
    document.body.appendChild(bar);

    var val = document.getElementById('fontScaleVal');
    var plus = document.getElementById('fontPlus');
    var minus = document.getElementById('fontMinus');
    function refresh() {
      /* نسبة لاتينية نصاً فقط (العزل عبر .num-ltr/bdi) */
      val.textContent = (window.NourNum
        ? window.NourNum.percent(Math.round(scale * 100))
        : Math.round(scale * 100).toLocaleString('en-US') + '%');
      plus.disabled = scale >= Core.FONT_SCALE_MAX;
      minus.disabled = scale <= Core.FONT_SCALE_MIN;
    }
    function setScale(next) {
      scale = Core.clampFontScale(next);
      applyScale(scale);
      try { localStorage.setItem(KEY, String(scale)); } catch (e) { /* ignore */ }
      refresh();
    }
    plus.addEventListener('click', function () { setScale(Core.stepFontScale(scale, 1)); });
    minus.addEventListener('click', function () { setScale(Core.stepFontScale(scale, -1)); });
    document.getElementById('fontClose').addEventListener('click', function () {
      bar.remove();
      try { sessionStorage.setItem(HIDE_KEY, '1'); } catch (e) { /* ignore */ }
    });
    refresh();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else { init(); }
})();
