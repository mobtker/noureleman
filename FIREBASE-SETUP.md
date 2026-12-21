# خطوات إنشاء قاعدة بيانات منصة نور الإيمان والمعرفة وتفعيل التسجيل المركزي

الحالة الحالية بصدق: لا مشروع Firebase للمنصة بعد؛ الحسابات الكاملة والشهادات
بأرقامها الدولية تعمل الآن على جهاز المستخدم وتُرحَّل تلقائياً عند الربط.
لا تُستخدم قاعدة أي منصة أخرى لحسابات هذه المنصة.

## الخطوات (بحساب realmobtker@gmail.com وحده)
1. ادخل https://console.firebase.google.com بحساب realmobtker@gmail.com
   وأنشئ مشروعاً باسم noureleman (أو الاسم المتاح الأقرب) دون تفعيل فوترة.
2. من Project settings > Your apps أضف تطبيق ويب باسم noureleman، وانسخ
   قيم الإعدادات العامة (apiKey, authDomain, projectId, storageBucket,
   messagingSenderId, appId) — ليست أسراراً — وسلّمها للوكيل الرئيسي.
3. فعّل Authentication > Sign-in method > Email/Password.
4. أنشئ Cloud Firestore في وضع Production واختر أقرب منطقة.
5. الوكيل الرئيسي: ينشئ firebase-config.js من القالب بالقيم العامة، وينشر
   firestore.rules بعد اختبارها في Emulator، ويربط طبقة البيانات
   (flushCentral في js/data-layer.js) بـ Firebase Auth + Firestore:
   users/{uid} للملف، وprogress وcertificates، وعدّاد
   counters/certificates داخل Transaction لرقم الشهادة الدولي.
6. قبل أي خطة مدفوعة أو بطاقة: تقدير استهلاك وموافقة صريحة من صلاح.
7. كلمات المرور لا تُحفظ بنص صريح أبداً؛ Firebase Auth يديرها، وقبل الربط
   تُحفظ كبصمة مملّحة على الجهاز فقط.
