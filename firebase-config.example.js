/* firebase-config.example.js — قالب إعداد Firebase (بلا أي أسرار).
 *
 * عند إنشاء مشروع Firebase الخاص بالمنصة:
 * 1) انسخ هذا الملف إلى firebase-config.js وضع قيم مشروعك العامة الخاصة بالمتصفح.
 * 2) إعداد الويب العام ليس سراً ولا يحمي البيانات وحده؛ الحماية تكون بقواعد
 *    Firestore Security Rules وبوظائف Cloud Functions وبـ App Check.
 * 3) لا تضع هنا أبداً مفتاح حساب خدمة (service account) أو أي سر خادم.
 */
window.FIREBASE_CONFIG = {
  apiKey: "REPLACE_WITH_WEB_API_KEY",
  authDomain: "REPLACE_WITH_PROJECT.firebaseapp.com",
  projectId: "REPLACE_WITH_PROJECT_ID",
  storageBucket: "REPLACE_WITH_PROJECT.appspot.com",
  messagingSenderId: "REPLACE_WITH_SENDER_ID",
  appId: "REPLACE_WITH_APP_ID"
};
