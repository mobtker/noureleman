/* core.js — pure quiz logic, shared by browser pages and Node tests. */
(function (root) {
  'use strict';

  function shuffle(arr, rnd) {
    var a = arr.slice();
    var r = rnd || Math.random;
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* Pick `count` questions from pool, preferring unseen ids, no repeats in round. */
  function pickRound(pool, count, seenIds, rnd) {
    var seen = {};
    (seenIds || []).forEach(function (id) { seen[id] = true; });
    var fresh = pool.filter(function (q) { return !seen[q.id]; });
    var old = pool.filter(function (q) { return seen[q.id]; });
    var picked = shuffle(fresh, rnd).slice(0, count);
    if (picked.length < count) {
      picked = picked.concat(shuffle(old, rnd).slice(0, count - picked.length));
    }
    return picked;
  }

  /* Shuffle a question's options, keeping the correct answer attached. */
  function prepareQuestion(q, rnd) {
    var idx = q.options.map(function (_, i) { return i; });
    var order = shuffle(idx, rnd);
    return {
      id: q.id,
      levelId: q.levelId,
      question: q.question,
      options: order.map(function (i) { return q.options[i]; }),
      answerIndex: order.indexOf(q.answerIndex),
      explanation: q.explanation || '',
      reference: q.reference || '',
      sourceUrl: q.sourceUrl || '',
      topic: q.topic || ''
    };
  }

  function gradeFor(percent) {
    if (percent >= 100) return 'امتياز مع مرتبة الشرف';
    if (percent >= 90) return 'ممتاز';
    if (percent >= 80) return 'جيد جداً';
    if (percent >= 70) return 'جيد';
    return 'لم يُجتز بعد';
  }

  function percentOf(correct, total) {
    if (!total) return 0;
    return Math.round((correct / total) * 100);
  }

  /* A level is unlocked when it is first, or previous level best >= passMark. */
  function isUnlocked(levelIndex, bestByLevel, levelIds, passMark) {
    if (levelIndex <= 0) return true;
    var prevBest = bestByLevel[levelIds[levelIndex - 1]];
    return typeof prevBest === 'number' && prevBest >= passMark;
  }

  function makeSalt() {
    var a = new Uint8Array(12);
    if (root.crypto && root.crypto.getRandomValues) root.crypto.getRandomValues(a);
    else for (var i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 256);
    return Array.prototype.map.call(a, function (b) {
      return ('0' + b.toString(16)).slice(-2);
    }).join('');
  }

  /* Salted SHA-256 password hash (hex). Never store the plain password. */
  function hashPassword(password, salt) {
    var text = salt + '::' + password;
    if (root.crypto && root.crypto.subtle && root.TextEncoder) {
      return root.crypto.subtle.digest('SHA-256', new root.TextEncoder().encode(text))
        .then(function (buf) {
          return Array.prototype.map.call(new Uint8Array(buf), function (b) {
            return ('0' + b.toString(16)).slice(-2);
          }).join('');
        });
    }
    /* Fallback (non-secure contexts): FNV-1a stretched — local demo only. */
    var h = 0x811c9dc5;
    for (var r = 0; r < 1000; r++) {
      for (var i = 0; i < text.length; i++) {
        h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0;
      }
      text = h.toString(16) + text;
    }
    return Promise.resolve('fnv' + h.toString(16));
  }

  function makeVerifyCode() {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var out = '';
    var a = new Uint8Array(10);
    if (root.crypto && root.crypto.getRandomValues) root.crypto.getRandomValues(a);
    else for (var i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 256);
    for (var j = 0; j < a.length; j++) out += chars[a[j] % chars.length];
    return 'NUR-' + out.slice(0, 5) + '-' + out.slice(5);
  }

  var api = {
    shuffle: shuffle, pickRound: pickRound, prepareQuestion: prepareQuestion,
    gradeFor: gradeFor, percentOf: percentOf, isUnlocked: isUnlocked,
    makeSalt: makeSalt, hashPassword: hashPassword, makeVerifyCode: makeVerifyCode
  };
  root.QuizCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
