/* admin.js — لوحة إدارة محلية (بوابة على الجهاز فقط؛ الحماية الحقيقية مع Firebase) */
(function () {
  'use strict';
  var Store = window.Store;
  var app = document.getElementById('adminApp');
  var catalog = null;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function num(n) { return Number(n).toLocaleString('ar-EG'); }
  function download(name, text) {
    var blob = new Blob([text], { type: 'application/json;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function readFile(input) {
    return new Promise(function (resolve, reject) {
      var f = input.files && input.files[0];
      if (!f) return reject(new Error('اختر ملفاً أولاً.'));
      var r = new FileReader();
      r.onload = function () { resolve({ name: f.name, text: String(r.result) }); };
      r.onerror = function () { reject(new Error('تعذّرت قراءة الملف.')); };
      r.readAsText(f, 'utf-8');
    });
  }

  /* ---------- gate ---------- */
  function viewGate() {
    var isSet = Store.adminIsSet();
    app.innerHTML = '<div class="panel" style="max-width:520px;margin-inline:auto">' +
      '<h2>' + (isSet ? 'دخول الإدارة' : 'تعيين كلمة مرور الإدارة') + '</h2>' +
      '<p class="muted">' + (isSet
        ? 'أدخل كلمة مرور الإدارة المحلية لهذا الجهاز.'
        : 'هذه أول مرة: عيّن كلمة مرور لبوابة الإدارة على هذا الجهاز. تُحفظ كبصمة مملّحة، ولا تُرسل لأي خادم.') + '</p>' +
      '<form id="gateForm"><div class="field"><label for="adminPass">كلمة المرور</label>' +
      '<input id="adminPass" type="password" required autocomplete="current-password"></div>' +
      '<p class="error" id="gateError" hidden></p>' +
      '<button type="submit" class="btn primary">' + (isSet ? 'دخول' : 'تعيين ودخول') + '</button></form></div>';
    document.getElementById('gateForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var pass = document.getElementById('adminPass').value;
      var job = isSet
        ? Store.adminCheck(pass).then(function (ok) { if (!ok) throw new Error('كلمة المرور غير صحيحة.'); })
        : Store.adminSetPassword(pass);
      job.then(viewAdmin).catch(function (err) {
        var box = document.getElementById('gateError');
        box.hidden = false; box.textContent = err.message;
      });
    });
  }

  /* ---------- bank validation / import preview ---------- */
  function validateBank(data) {
    var report = { levels: 0, questions: 0, errors: [], duplicates: 0, missingFields: 0 };
    if (!data || !Array.isArray(data.levels) || !Array.isArray(data.questions)) {
      report.errors.push('الصيغة المطلوبة: {levels: [...], questions: [...]}');
      return report;
    }
    report.levels = data.levels.length;
    report.questions = data.questions.length;
    var levelIds = {};
    data.levels.forEach(function (l) { levelIds[l.id] = true; });
    var seen = {};
    data.questions.forEach(function (q, i) {
      if (seen[q.id]) report.duplicates++; seen[q.id] = true;
      if (!q.id || !q.question || !Array.isArray(q.options) || q.options.length < 2 ||
          typeof q.answerIndex !== 'number' || q.answerIndex < 0 || q.answerIndex >= q.options.length ||
          !levelIds[q.levelId]) {
        report.missingFields++;
        if (report.errors.length < 5) report.errors.push('سجل ناقص أو غير صالح عند الفهرس ' + i + ' (' + (q.id || 'بلا معرّف') + ')');
      }
    });
    return report;
  }

  /* ---------- تقرير الزوار: دول ومناطق وأسماء مسجلة فعلاً ---------- */
  function vrTable(title, rows, headLabel) {
    if (!rows.length) return '<div><h4>' + esc(title) + '</h4><p class="muted">لا بيانات بعد.</p></div>';
    return '<div><h4>' + esc(title) + '</h4><table><thead><tr><th>' + esc(headLabel) +
      '</th><th>زيارات</th></tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr><td>' + esc(r.label) + '</td><td>' + num(r.count) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  function loadVisitorReport() {
    var box = document.getElementById('visitorReportBody');
    if (!box || !window.VisitorLog) return;
    Promise.all([
      window.VisitorLog.fetchReport(fetch),
      window.VisitorLog.fetchTotal(fetch)
    ]).then(function (res) {
      var rep = res[0], total = res[1];
      var fmt = function (ts) {
        return ts ? new Date(ts).toLocaleString('ar-EG') : '—';
      };
      var html = '<div class="stats-strip">' +
        '<div class="stat-chip"><b>' + (total === null ? '—' : num(total)) + '</b>إجمالي العداد</div>' +
        '<div class="stat-chip"><b>' + num(rep.total) + '</b>زيارة مفصلة مسجلة</div>' +
        '<div class="stat-chip"><b>' + num(rep.byCountry.length) + '</b>دولة</div>' +
        '<div class="stat-chip"><b>' + num(rep.names.length) + '</b>اسم مسجل</div></div>' +
        '<p class="muted">التسجيل المفصل بالدول والمناطق بدأ ' +
        (rep.firstTs ? 'في ' + esc(fmt(rep.firstTs)) : 'مع تفعيل هذه الميزة') +
        '، فأعداده من ذلك التاريخ، وإجمالي العداد أعلاه هو الرقم الكلي منذ بدء العد. ' +
        'الأسماء تظهر فقط لمن سجّل اسمه فعلاً في المنصة (ملف متسابق أو شهادة)؛ ' +
        'الزائر المجهول لا يُعرف اسمه. لا يُحفظ عنوان IP أي زائر.</p>';
      if (!rep.total) {
        html += '<p>لا زيارات مفصلة مسجلة بعد؛ ستظهر هنا الدول والمناطق والمدن والأسماء المسجلة من أول زيارة بعد النشر.</p>';
      } else {
        html += '<div class="vr-grid">' +
          vrTable('حسب الدولة', rep.byCountry, 'الدولة') +
          vrTable('حسب المنطقة / المحافظة', rep.byRegion, 'المنطقة') +
          vrTable('حسب المدينة', rep.byCity, 'المدينة') +
          '</div>';
        html += '<h4>أسماء سجّلت فعلاً في المنصة (' + num(rep.names.length) + ')</h4>' +
          (rep.names.length
            ? '<div class="vr-scroll"><table><thead><tr><th>الاسم</th><th>زيارات</th><th>الدولة</th><th>المنطقة</th><th>المدينة</th><th>آخر زيارة</th></tr></thead><tbody>' +
              rep.names.map(function (n) {
                return '<tr><td>' + esc(n.name) + '</td><td>' + num(n.visits) + '</td><td>' +
                  esc(n.country) + '</td><td>' + esc(n.region) + '</td><td>' + esc(n.city) +
                  '</td><td>' + esc(fmt(n.lastTs)) + '</td></tr>';
              }).join('') + '</tbody></table></div>'
            : '<p class="muted">لا أسماء مسجلة بعد في سجل الزيارات.</p>');
        html += '<h4>أحدث الزيارات</h4><div class="vr-scroll"><table><thead><tr>' +
          '<th>الوقت</th><th>الاسم</th><th>الدولة</th><th>المنطقة</th><th>المدينة</th><th>الجهاز</th></tr></thead><tbody>' +
          rep.recent.map(function (r) {
            return '<tr><td>' + esc(fmt(r.ts)) + '</td><td>' + esc(r.name || 'زائر مجهول') +
              '</td><td>' + esc(r.country) + '</td><td>' + esc(r.region) + '</td><td>' +
              esc(r.city) + '</td><td>' + esc(r.device || '—') + '</td></tr>';
          }).join('') + '</tbody></table></div>';
      }
      html += '<p class="muted">تنبيه تخزين مؤقت: سجل الزيارات المفصل محفوظ حالياً في عقدة مستقلة ' +
        '(nourelemanVisitorLog) داخل قاعدة Firebase منصة مدينة نصر، لأن Firebase هذه المنصة ' +
        'لم يُربط بعد على realmobtker@gmail.com؛ يُنقل السجل إليه عند الربط.</p>';
      box.innerHTML = html;
    }).catch(function () {
      box.innerHTML = '<p class="error">تعذّر تحميل تقرير الزوار الآن؛ تحقق من الاتصال وحدّث الصفحة.</p>';
    });
  }

  /* ---------- admin main ---------- */
  function viewAdmin() {
    var s = Store.getSettings();
    var board = Store.getLeaderboard();
    var totalRounds = board.reduce(function (a, r) { return a + r.rounds; }, 0);
    var html = '<h2>لوحة الإدارة</h2>' +
      '<p class="panel muted">هذه اللوحة تعمل محلياً على هذا الجهاز في النسخة الثابتة. ' +
      'الإعدادات والظهور والترتيب تُحفظ في متصفح هذا الجهاز، والحماية والصلاحيات الحقيقية ' +
      'والمزامنة عبر الأجهزة تأتي مع ربط Firebase لاحقاً.</p>' +

      '<div class="stats-strip">' +
      '<div class="stat-chip"><b>' + num(catalog.competitions.length) + '</b>مسابقة</div>' +
      '<div class="stat-chip"><b>' + num(catalog.totalQuestions) + '</b>سؤال</div>' +
      '<div class="stat-chip"><b>' + num(board.length) + '</b>ملف متسابق محلي</div>' +
      '<div class="stat-chip"><b>' + num(totalRounds) + '</b>جولة محلية</div></div>' +

      '<div class="panel visitor-report"><h3>تقرير الزوار</h3>' +
      '<div id="visitorReportBody"><p class="muted">جارٍ تحميل تقرير الزوار…</p></div></div>' +

      '<div class="panel"><h3>إعدادات المسابقات</h3><form id="settingsForm">' +
      '<div class="field"><label>حد النجاح لاجتياز المستوى (٪)</label>' +
      '<input type="number" id="setPass" min="1" max="100" value="' + s.passMark + '"></div>' +
      '<div class="field"><label>عدد أسئلة الجولة</label>' +
      '<input type="number" id="setRound" min="1" max="50" value="' + s.roundSize + '"></div>' +
      '<div class="field"><label>المؤقت لكل سؤال بالثواني (0 = بلا مؤقت)</label>' +
      '<input type="number" id="setTimer" min="0" max="600" value="' + s.timerSeconds + '"></div>' +
      '<div class="field"><label><input type="checkbox" id="setShow"' + (s.showOptionsDefault ? ' checked' : '') +
      '> إظهار الخيارات مباشرة (عدا مسابقة القرآن، تُخفى دائماً حتى الكشف)</label></div>' +
      '<div class="field"><label><input type="checkbox" id="setBoard"' + (s.leaderboardVisible ? ' checked' : '') +
      '> إظهار لوحة الصدارة</label></div>' +
      '<button type="submit" class="btn primary">حفظ الإعدادات</button> ' +
      '<span class="ok" id="settingsMsg"></span></form></div>' +

      '<div class="panel"><h3>ظهور المسابقات وترتيبها</h3>' +
      '<p class="muted">رتّب بالأرقام الأصغر أولاً، وأخفِ ما لا تريد عرضه. يُحفظ على هذا الجهاز.</p>' +
      '<table><thead><tr><th>المسابقة</th><th>الأسئلة</th><th>المستويات</th><th>الترتيب</th><th>ظاهرة</th></tr></thead><tbody>' +
      catalog.competitions.map(function (c) {
        return '<tr><td>' + esc(c.icon) + ' ' + esc(c.name) + '</td><td>' + num(c.questions) + '</td>' +
          '<td>' + num(c.levelsCount) + '</td>' +
          '<td><input type="number" class="orderInput" data-slug="' + esc(c.slug) + '" value="' + c.order + '" style="width:80px"></td>' +
          '<td><input type="checkbox" class="visInput" data-slug="' + esc(c.slug) + '"' + (c.visible !== false ? ' checked' : '') + '></td></tr>';
      }).join('') +
      '</tbody></table><p><button type="button" class="btn primary" id="saveCatalogBtn">حفظ الظهور والترتيب</button> ' +
      '<span class="ok" id="catalogMsg"></span></p></div>' +

      '<div class="panel"><h3>استيراد وتصدير بنوك الأسئلة</h3>' +
      '<p class="muted">الاستيراد هنا معاينة وتحقق وتقرير فقط، ولا يستبدل بنوك الموقع المنشورة؛ ' +
      'استبدال البنوك يتم برفع الملف الجديد إلى المستودع، أو عبر Firebase لاحقاً.</p>' +
      '<div class="field"><label>تصدير بنك مسابقة (JSON)</label>' +
      '<select id="exportSelect">' + catalog.competitions.filter(function (c) { return c.type === 'bank'; })
        .map(function (c) { return '<option value="' + esc(c.slug) + '">' + esc(c.name) + '</option>'; }).join('') +
      '</select></div><p><button type="button" class="btn" id="exportBankBtn">تنزيل البنك</button></p>' +
      '<div class="field"><label>معاينة استيراد بنك JSON</label>' +
      '<input type="file" id="importBankFile" accept=".json,application/json"></div>' +
      '<p><button type="button" class="btn" id="importBankBtn">فحص ومعاينة</button></p>' +
      '<div id="importReport"></div></div>' +

      '<div class="panel"><h3>النسخ الاحتياطي للتقدم المحلي</h3>' +
      '<p class="muted">يشمل الإعدادات وملفات المتسابقين المحلية وتقدمهم وشهاداتهم على هذا الجهاز.</p>' +
      '<p class="row"><button type="button" class="btn" id="backupBtn">تنزيل نسخة احتياطية</button></p>' +
      '<div class="field"><label>استعادة نسخة احتياطية</label>' +
      '<input type="file" id="restoreFile" accept=".json,application/json"></div>' +
      '<p><button type="button" class="btn danger" id="restoreBtn">استعادة (تستبدل البيانات المحلية)</button> ' +
      '<span id="restoreMsg"></span></p></div>' +

      '<div class="panel"><h3>إحصاءات المتسابقين المحليين</h3>' +
      (board.length
        ? '<table><thead><tr><th>المتسابق</th><th>جولات</th><th>مستويات مجتازة</th><th>الدقة</th><th>أفضل نتيجة</th></tr></thead><tbody>' +
          board.map(function (r) {
            return '<tr><td>' + esc(r.name) + '</td><td>' + num(r.rounds) + '</td><td>' + num(r.passedLevels) +
              '</td><td>' + num(r.accuracy) + '٪</td><td>' + num(r.best) + '٪</td></tr>';
          }).join('') + '</tbody></table>'
        : '<p class="muted">لا توجد ملفات متسابقين على هذا الجهاز بعد.</p>') +
      '</div>';
    app.innerHTML = html;
    loadVisitorReport();

    document.getElementById('settingsForm').addEventListener('submit', function (e) {
      e.preventDefault();
      Store.saveSettings({
        passMark: Math.min(100, Math.max(1, Number(document.getElementById('setPass').value) || 70)),
        roundSize: Math.min(50, Math.max(1, Number(document.getElementById('setRound').value) || 10)),
        timerSeconds: Math.min(600, Math.max(0, Number(document.getElementById('setTimer').value) || 0)),
        showOptionsDefault: document.getElementById('setShow').checked,
        leaderboardVisible: document.getElementById('setBoard').checked
      });
      document.getElementById('settingsMsg').textContent = 'حُفظت الإعدادات.';
    });

    document.getElementById('saveCatalogBtn').addEventListener('click', function () {
      var overrides = {};
      Array.prototype.forEach.call(document.querySelectorAll('.orderInput'), function (inp) {
        var slug = inp.getAttribute('data-slug');
        overrides[slug] = overrides[slug] || {};
        overrides[slug].order = Number(inp.value) || 0;
      });
      Array.prototype.forEach.call(document.querySelectorAll('.visInput'), function (inp) {
        var slug = inp.getAttribute('data-slug');
        overrides[slug] = overrides[slug] || {};
        overrides[slug].visible = inp.checked;
      });
      Store.saveCatalogOverrides(overrides);
      document.getElementById('catalogMsg').textContent = 'حُفظ الظهور والترتيب على هذا الجهاز.';
    });

    document.getElementById('exportBankBtn').addEventListener('click', function () {
      var slug = document.getElementById('exportSelect').value;
      var comp = catalog.competitions.filter(function (c) { return c.slug === slug; })[0];
      Store.loadBank(comp).then(function (bank) {
        download(slug + '-questions.json', JSON.stringify(bank, null, 1));
      });
    });

    document.getElementById('importBankBtn').addEventListener('click', function () {
      var box = document.getElementById('importReport');
      readFile(document.getElementById('importBankFile')).then(function (file) {
        var data;
        try { data = JSON.parse(file.text); }
        catch (e) { throw new Error('الملف ليس JSON صالحاً: ' + e.message); }
        var r = validateBank(data);
        box.innerHTML = '<div class="feedback' + (r.errors.length || r.missingFields ? ' bad' : '') + '">' +
          '<p><strong>تقرير معاينة ' + esc(file.name) + '</strong></p>' +
          '<p>المستويات: ' + num(r.levels) + ' · الأسئلة: ' + num(r.questions) +
          ' · مكرر بالمعرّف: ' + num(r.duplicates) + ' · سجلات ناقصة/غير صالحة: ' + num(r.missingFields) + '</p>' +
          (r.errors.length ? '<ul>' + r.errors.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') + '</ul>' : '') +
          '<p class="muted">لم يُستبدل أي بنك منشور. لاعتماد هذا البنك ارفعه إلى المستودع مكان الملف الحالي، أو استورده عبر Firebase لاحقاً.</p></div>';
      }).catch(function (err) {
        box.innerHTML = '<p class="error">' + esc(err.message) + '</p>';
      });
    });

    document.getElementById('backupBtn').addEventListener('click', function () {
      download('nur-quiz-backup.json', JSON.stringify(Store.exportAll(), null, 1));
    });
    document.getElementById('restoreBtn').addEventListener('click', function () {
      var msg = document.getElementById('restoreMsg');
      readFile(document.getElementById('restoreFile')).then(function (file) {
        var payload = JSON.parse(file.text);
        var count = Store.importAll(payload);
        msg.innerHTML = '<span class="ok">استُعيدت ' + num(count) + ' مجموعة بيانات. حدّث الصفحة لرؤية النتيجة.</span>';
      }).catch(function (err) {
        msg.innerHTML = '<span class="error">' + esc(err.message) + '</span>';
      });
    });
  }

  Store.loadCatalog().then(function (data) {
    catalog = data;
    viewGate();
  }).catch(function (err) {
    app.innerHTML = '<p class="panel error">تعذّر تحميل فهرس المسابقات: ' + esc(err.message) +
      '<br>افتح اللوحة عبر خادم محلي أو من عنوان الموقع المنشور.</p>';
  });
})();
