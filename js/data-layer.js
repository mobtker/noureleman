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

    /* ---------- central database readiness ----------
     * No Firebase project exists for this platform yet (only
     * firebase-config.example.js). Accounts/progress/certificates are
     * therefore stored on this device today, in exactly the shape the
     * central layer will use, and every write is queued in a sync outbox.
     * When a real firebase-config.js (project on realmobtker@gmail.com)
     * is added, centralConfigured() turns true and flushCentral() is the
     * single place that pushes the outbox to Firebase Auth + Firestore.
     * Never use another platform's database for these accounts. */
    centralConfigured: function () {
      var c = root.FIREBASE_CONFIG;
      return !!(c && c.apiKey && c.projectId &&
        String(c.apiKey).indexOf('REPLACE') === -1 &&
        String(c.projectId).indexOf('REPLACE') === -1);
    },
    _outbox: function () { return read('syncOutbox', []); },
    queueSync: function (op) {
      var box = Store._outbox();
      box.push({ op: op, at: Date.now(), synced: false });
      write('syncOutbox', box.slice(-500));
      return box.length;
    },
    pendingSyncCount: function () {
      return Store._outbox().filter(function (i) { return !i.synced; }).length;
    },
    flushCentral: function () {
      if (!Store.centralConfigured()) {
        return Promise.resolve({ configured: false, pending: Store.pendingSyncCount() });
      }
      /* Real Firebase push is wired here once the project exists; until
       * then this branch is unreachable and nothing is claimed synced. */
      return Promise.resolve({ configured: true, pending: Store.pendingSyncCount() });
    },

    /* ---------- user profiles (full account, central-ready) ---------- */
    _users: function () { return read('users', {}); },
    displayName: function (user) {
      var u = Store._users()[user];
      return (u && u.profile && u.profile.name) || user;
    },
    currentProfile: function () {
      var user = Store.currentUser();
      var u = user ? Store._users()[user] : null;
      return u ? (u.profile || { name: user }) : null;
    },
    registerFull: function (profile, password) {
      profile = profile || {};
      var name = String(profile.name || '').trim();
      var email = String(profile.email || '').trim().toLowerCase();
      if (name.length < 2) return Promise.reject(new Error('أدخل الاسم الكامل.'));
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        return Promise.reject(new Error('أدخل بريداً إلكترونياً صحيحاً.'));
      }
      if (!password || password.length < 8) {
        return Promise.reject(new Error('كلمة المرور 8 أحرف على الأقل.'));
      }
      if (!profile.country) return Promise.reject(new Error('اختر الدولة.'));
      if (!profile.consent) {
        return Promise.reject(new Error('وافق على حفظ بياناتك في قاعدة بيانات المنصة لإتمام التسجيل.'));
      }
      var users = Store._users();
      if (users[email]) return Promise.reject(new Error('هذا البريد مسجل من قبل، سجّل الدخول.'));
      var salt = Core.makeSalt();
      return Core.hashPassword(password, salt).then(function (hash) {
        users[email] = {
          salt: salt, hash: hash, createdAt: Date.now(),
          profile: {
            name: name, email: email,
            country: String(profile.country || ''),
            city: String(profile.city || '').trim(),
            stage: String(profile.stage || ''),
            gender: String(profile.gender || ''),
            consentAt: Date.now()
          }
        };
        write('users', users);
        /* migrate an older local profile with the same display name */
        if (users[name] && name !== email) {
          if (!read(Store._progressKey(email), null)) {
            write(Store._progressKey(email), Store.getProgress(name));
          }
          if (!read('certs:' + email, null)) {
            write('certs:' + email, Store.getCertificates(name));
          }
        }
        write('session', email);
        Store.queueSync({ type: 'profile', user: email });
        return email;
      });
    },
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
      if (!u) return Promise.reject(new Error('لا يوجد حساب بهذا البريد أو الاسم. إن كان حسابك على جهاز آخر فسيظهر بعد ربط قاعدة بيانات المنصة.'));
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
      Store.queueSync({ type: 'progress', user: user });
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

    /* ---------- certificates: international serial ----------
     * Format NUR-INT-YYYY-NNNNNN-C (platform, international register,
     * year, zero-padded sequence, check digit). The sequence is reserved
     * from a counter; once the central database is linked the counter
     * lives in Firestore (counters/certificates) inside a transaction so
     * numbers never repeat across devices. Until then the counter is on
     * this device and the certificate says so honestly. */
    issueCertificateSerial: function () {
      var year = new Date().getFullYear();
      var key = 'certSerial:' + year;
      var next = (read(key, 0) || 0) + 1;
      write(key, next);
      var seq = ('000000' + next).slice(-6);
      var base = 'NURINT' + year + seq;
      var sum = 0;
      for (var i = 0; i < base.length; i++) sum += base.charCodeAt(i) * (i + 1);
      return 'NUR-INT-' + year + '-' + seq + '-' + (sum % 10);
    },
    validCertificateSerial: function (code) {
      var m = /^NUR-INT-(\d{4})-(\d{6})-(\d)$/.exec(String(code || '').trim().toUpperCase());
      if (!m) return false;
      var base = 'NURINT' + m[1] + m[2];
      var sum = 0;
      for (var i = 0; i < base.length; i++) sum += base.charCodeAt(i) * (i + 1);
      return String(sum % 10) === m[3];
    },
    getCertificates: function (user) { return read('certs:' + user, []); },
    addCertificate: function (user, cert) {
      if (!cert.code || !/^NUR-INT-/.test(cert.code)) {
        cert.code = Store.issueCertificateSerial();
        cert.serial = cert.code;
        cert.centralRegistered = Store.centralConfigured();
      }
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
      Store.queueSync({ type: 'certificate', user: user, code: cert.code });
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
