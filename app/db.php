<?php
// الاتصال بـ MySQL بإعدادات XAMPP الافتراضية. أول تشغيل ينشئ القاعدة تلقائياً
declare(strict_types=1);

const DB_HOST = '127.0.0.1';
const DB_NAME = 'keyboard_store';
const DB_USER = 'root';
const DB_PASS = '';

function db(): PDO
{
    static $pdo = null;
    if ($pdo) return $pdo;

    $options = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ];
    $server = 'mysql:host=' . DB_HOST . ';charset=utf8mb4';
    try {
        return $pdo = new PDO($server . ';dbname=' . DB_NAME, DB_USER, DB_PASS, $options);
    } catch (PDOException $e) {
        if ((int) $e->getCode() !== 1049) throw $e; // 1049 = القاعدة غير موجودة
    }

    $pdo = new PDO($server, DB_USER, DB_PASS, $options);
    $sql = str_replace("\r", '', file_get_contents(__DIR__ . '/../database/database.sql'));
    foreach (explode(";\n", $sql) as $statement) {
        if (trim($statement) !== '') $pdo->exec($statement);
    }
    return $pdo;
}

function query(string $sql, array $params = []): PDOStatement
{
    $statement = db()->prepare($sql);
    $statement->execute($params);
    return $statement;
}
