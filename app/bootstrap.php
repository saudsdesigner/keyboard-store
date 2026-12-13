<?php
// يحمّل كل ما يحتاجه الـ API ويبدأ الجلسة
declare(strict_types=1);

ini_set('display_errors', '0');

require __DIR__ . '/http.php';
require __DIR__ . '/validation.php';
require __DIR__ . '/db.php';
require __DIR__ . '/sessions.php';
require __DIR__ . '/auth.php';
