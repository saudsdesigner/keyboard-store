# Keyboard Store

متجر لوحات مفاتيح: HTML وCSS وJavaScript، مع PHP وMySQL على XAMPP.

## التشغيل
1. افتح XAMPP Control Panel وشغّل **Apache** و **MySQL**.
2. افتح http://localhost/keyboard-store/

قاعدة البيانات `keyboard_store` تنشأ تلقائياً في أول زيارة.

## لوحة التحكم
ادخل من صفحة الحساب ثم اضغط "لوحة التحكم" (أو افتح `admin.html`).

ما فيه حساب مدير جاهز. سجّل حساب من صفحة الحساب، ثم شغّل هذا في phpMyAdmin ببريدك:

```sql
UPDATE users SET is_admin = 1 WHERE email = 'you@example.com';
```

منها تغيّر حالة الطلبات وأسعار المنتجات وتقرأ رسائل التواصل.

## الملفات
```
keyboard-store/
├── index.html        الرئيسية والمنتجات
├── checkout.html     بيانات الشحن
├── success.html      نجاح الطلب ورقمه
├── account.html      الدخول والتسجيل وطلباتي
├── admin.html        لوحة التحكم
├── api/index.php     نقطة دخول الـ API
├── app/              كود السيرفر (محمي من المتصفح)
│   └── routes/       products, users, orders, messages, admin
├── database/         تعريف الجداول والمنتجات
├── storage/          ملفات الجلسات
└── assets/
    ├── css/  img/
    └── js/core/      utils, cart, layout
        js/pages/     ملف لكل صفحة
```

## تعديلات شائعة
- **الأسعار:** من لوحة التحكم. **المنتجات:** من phpMyAdmin (http://localhost/phpmyadmin) ثم جدول `products`.
- **الطلبات والرسائل:** جداول `orders` و `order_items` و `messages`.
- **روابط التواصل:** `SOCIAL` في `assets/js/core/layout.js`.

## النشر على Vercel
المتجر يشتغل على Vercel بإضافة `vercel-php` (ملف `vercel.json`)، وقاعدة البيانات خارجية:
1. أضف [TiDB Cloud](https://vercel.com/marketplace/tidb-cloud) من سوق Vercel واربطه بالمشروع (الخطة المجانية، منطقة Frankfurt).
2. التكامل يضيف متغيرات `TIDB_HOST` و `TIDB_PORT` و `TIDB_USER` و `TIDB_PASSWORD` و `TIDB_DATABASE` تلقائياً.
3. أعد النشر. الجداول والمنتجات تنشأ من أول زيارة.

## قبل النشر على الإنترنت
إعدادات XAMPP الافتراضية للتجربة المحلية فقط: ضع كلمة مرور لمستخدم MySQL وحدّثها في `app/db.php`، وفعّل HTTPS.
