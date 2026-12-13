<?php
// نقطة دخول الـ API: api/index.php?r=اسم_المسار
declare(strict_types=1);

require __DIR__ . '/../app/bootstrap.php';

try {
    startSession();
    $routes = [];
    foreach (glob(__DIR__ . '/../app/routes/*.php') as $file) $routes += require $file;

    $handler = $routes[$_SERVER['REQUEST_METHOD'] . ' ' . ($_GET['r'] ?? '')] ?? fail(404, 'المسار غير موجود');
    $handler();
} catch (ApiError $e) {
    send(['error' => $e->getMessage()], $e->getCode());
} catch (Throwable $e) {
    error_log((string) $e);
    $mysqlDown = $e instanceof PDOException && (int) $e->getCode() === 2002;
    $down = hosted() ? 'قاعدة البيانات غير متصلة حالياً' : 'شغّل MySQL من لوحة XAMPP';
    send(['error' => $mysqlDown ? $down : 'صار خطأ في السيرفر، حاول مرة ثانية'], 500);
}
