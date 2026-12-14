/* data-layer.js — abstract data layer.
 *
 * The UI talks only to `Store`. Today `Store` is backed by localStorage and
 * static JSON files, so the platform runs with no server. To connect
 * Firebase later, implement the same method surface with Firebase Auth +
 * Firestore (see README.md and firebase-config.example.js) and swap the
 * implementation — the UI does not change.
 *
 * Method surface:
 *   settings:  getSettings(), saveSettings(patch)
 *   catalog:   loadCatalog(), getCatalogOverrides(), saveCatalogOverrides(map)
 *   banks:     loadBank(comp), loadQuranManifest(), loadQuranLevel(level)
 *   auth:      register(name, password), login(name, password), logout(), currentUser()
 *   progress:  getProgress(user), saveRoundResult(user, result), getSeen(user, key), markSeen(...)
 *   boards:    getLeaderboard(), getCertificates(user), addCertificate(user, cert), findCertificate(code)
 *   admin:     adminIsSet(), adminSetPassword(pw), adminCheck(pw), exportAll(), importAll(data)
 */
(function (root) {
  'use strict';
  var Core = root.QuizCore;
  var LS = root.localStorage;
  var PREFIX = 'nurquiz:';

  var DEFAULT_SETTINGS = {
    passMark: 70,          /* percent needed to pass a level */
    roundSize: 10,         /* questions per round */
    timerSeconds: 0,       /* 0 = timer off; otherwise per-question seconds */
    showOptionsDefault: true, /* Quran quiz still hides until reveal */
    leaderboardVisible: true,
    siteTitle: 'اختبر معلوماتك — نور الإيمان والمعرفة'
  };

  function read(key, fallback) {
    try {
      var raw = LS.getItem(PREFIX + key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { LS.setItem(PREFIX + key, JSON.stringify(value)); return true; }
    catch (e) { return false; }
  }
  function fetchJSON(path) {
    return fetch(path).then(function (r) {
      if (!r.ok) throw new Error('تعذّر تحميل ' + path + ' (' + r.status + ')');
      return r.json();
    });
  }

  var bankCache = {};
  var quranManifestPromise = null;

  var Store = {
    DEFAULT_SETTINGS: DEFAULT_SETTINGS,

    /* ---------- settings ---------- */
    getSettings: function () {
      var s = read('settings', {});
      var out = {};
      Object.keys(DEFAULT_SETTINGS).forEach(function (k) {
        out[k] = (k in s) ? s[k] : DEFAULT_SETTINGS[k];
      });
      return out;
    },
    saveSettings: function (patch) {
      var s = Store.getSettings();
      Object.keys(patch).forEach(function (k) { s[k] = patch[k]; });
      write('settings', s);
      return s;
    },

    /* ---------- catalog ---------- */
    loadCatalog: function () {
      return fetchJSON('data/catalog.json').then(function (data) {
        var overrides = Store.getCatalogOverrides();
        var comps = data.competitions.map(function (c) {
          var o = overrides[c.slug] || {};
          var copy = {};
          Object.keys(c).forEach(function (k) { copy[k] = c[k]; });
          if ('visible' in o) copy.visible = o.visible;
          if ('order' in o) copy.order = o.order;
          return copy;
        });
        comps.sort(function (a, b) { return a.order - b.order; });
        return { competitions: comps, totalQuestions: data.totalQuestions };
      });
    },
    getCatalogOverrides: function () { return read('catalogOverrides', {}); },
    saveCatalogOverrides: function (map) { write('catalogOverrides', map); },

    /* ---------- question banks ---------- */
    loadBank: function (comp) {
      if (!bankCache[comp.slug]) bankCache[comp.slug] = fetchJSON(comp.bank);
      return bankCache[comp.slug];
    },
    loadQuranManifest: function () {
      if (!quranManifestPromise) quranManifestPromise = fetchJSON('data/quran/manifest.json');
      return quranManifestPromise;
    },
    /* Loads only the chosen station's chunks, never the whole Quran bank. */
    loadQuranLevel: function (level) {
      var jobs = level.chunks.map(function (ch) {
        return fetchJSON('data/quran/' + ch.path);
      });
      return Promise.all(jobs).then(function (parts) {
        var questions = [];
        parts.forEach(function (p) { questions = questions.concat(p.questions || []); });
        return questions;
      });
    },

    /* ---------- local user profiles ---------- */
    _users: function () { return read('users', {}); },
    register: function (name, password) {
      name = (name || '').trim();
      if (!name || !password) return Promise.reject(new Error('أدخل الاسم وكلمة المرور.'));
      var users = Store._users();
      if (users[name]) return Promise.reject(new Error('هذا الاسم مسجل من قبل، سجّل الدخول.'));
      var salt = Core.makeSalt();
      return Core.hashPassword(password, salt).then(function (hash) {
        users[name] = { salt: salt, hash: hash, createdAt: Date.now() };
        write('users', users);
        write('session', name);
        return name;
      });
    },
    login: function (name, password) {
      name = (name || '').trim();
      var users = Store._users();
      var u = users[name];
      if (!u) return Promise.reject(new Error('لا يوجد ملف بهذا الاسم على هذا الجهاز.'));
      return Core.hashPassword(password, u.salt).then(function (hash) {
        if (hash !== u.hash) throw new Error('كلمة المرور غير صحيحة.');
        write('session', name);
        return name;
      });
    },
    logout: function () { LS.removeItem(PREFIX + 'session'); },
    currentUser: function () { return read('session', null); },

    /* ---------- progress ---------- */
    _progressKey: function (user) { return 'progress:' + user; },
    getProgress: function (user) {
      return read(Store._progressKey(user), { rounds: [], best: {}, seen: {} });
    },
    saveRoundResult: function (user, result) {
      var p = Store.getProgress(user);
      p.rounds.push(result);
      var key = result.comp + '/' + result.levelId;
      if (!(key in p.best) || result.percent > p.best[key]) p.best[key] = result.percent;
      write(Store._progressKey(user), p);
      return p;
    },
    getSeen: function (user, comp, levelId) {
      var p = Store.getProgress(user);
      return (p.seen && p.seen[comp + '/' + levelId]) || [];
    },
    markSeen: function (user, comp, levelId, ids) {
      var p = Store.getProgress(user);
      if (!p.seen) p.seen = {};
      var key = comp + '/' + levelId;
      var set = {};
      (p.seen[key] || []).forEach(function (id) { set[id] = true; });
      ids.forEach(function (id) { set[id] = true; });
      p.seen[key] = Object.keys(set).slice(-2000);
      write(Store._progressKey(user), p);
    },
    bestByLevel: function (user, comp) {
      var p = Store.getProgress(user);
      var out = {};
      Object.keys(p.best).forEach(function (k) {
        if (k.indexOf(comp + '/') === 0) out[k.slice(comp.length + 1)] = p.best[k];
      });
      return out;
    },

    /* ---------- leaderboard (local, this device) ---------- */
    getLeaderboard: function () {
      var users = Store._users();
      var rows = Object.keys(users).map(function (name) {
        var p = Store.getProgress(name);
        var totalQ = 0, totalCorrect = 0, best = 0;
        p.rounds.forEach(function (r) {
          totalQ += r.total; totalCorrect += r.correct;
          if (r.percent > best) best = r.percent;
        });
        var passed = Object.keys(p.best).filter(function (k) {
          return p.best[k] >= Store.getSettings().passMark;
        }).length;
        return {
          name: name, rounds: p.rounds.length, passedLevels: passed, best: best,
          accuracy: totalQ ? Math.round(totalCorrect / totalQ * 100) : 0
        };
      });
      rows.sort(function (a, b) {
        return (b.passedLevels - a.passedLevels) || (b.accuracy - a.accuracy) || (b.rounds - a.rounds);
      });
      return rows;
    },

    /* ---------- certificates ---------- */
    getCertificates: function (user) { return read('certs:' + user, []); },
    addCertificate: function (user, cert) {
      var list = Store.getCertificates(user);
      var existing = list.filter(function (c) {
        return c.comp === cert.comp && c.levelId === cert.levelId;
      })[0];
      if (existing && existing.percent >= cert.percent) return existing;
      if (existing) list = list.filter(function (c) { return c !== existing; });
      list.push(cert);
      write('certs:' + user, list);
      var index = read('certIndex', {});
      index[cert.code] = { user: user, comp: cert.comp, compName: cert.compName,
        levelTitle: cert.levelTitle, percent: cert.percent, grade: cert.grade, date: cert.date };
      write('certIndex', index);
      return cert;
    },
    findCertificate: function (code) {
      var index = read('certIndex', {});
      return index[(code || '').trim().toUpperCase()] || null;
    },

    /* ---------- admin (local gate only; real security comes with Firebase) ---------- */
    adminIsSet: function () { return !!read('admin', null); },
    adminSetPassword: function (password) {
      var salt = Core.makeSalt();
      return Core.hashPassword(password, salt).then(function (hash) {
        write('admin', { salt: salt, hash: hash });
      });
    },
    adminCheck: function (password) {
      var a = read('admin', null);
      if (!a) return Promise.resolve(false);
      return Core.hashPassword(password, a.salt).then(function (h) { return h === a.hash; });
    },

    /* ---------- backup / restore (local data) ---------- */
    exportAll: function () {
      var out = {};
      for (var i = 0; i < LS.length; i++) {
        var k = LS.key(i);
        if (k && k.indexOf(PREFIX) === 0) out[k.slice(PREFIX.length)] = LS.getItem(k);
      }
      return { app: 'nur-quiz-platform', version: 1, exportedAt: new Date().toISOString(), data: out };
    },
    importAll: function (payload) {
      if (!payload || payload.app !== 'nur-quiz-platform' || !payload.data) {
        throw new Error('ملف النسخة الاحتياطية غير صالح.');
      }
      var count = 0;
      Object.keys(payload.data).forEach(function (k) {
        LS.setItem(PREFIX + k, payload.data[k]); count++;
      });
      return count;
    }
  };

  root.Store = Store;
})(window);
