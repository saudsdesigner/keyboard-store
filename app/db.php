<?php
// الاتصال بقاعدة البيانات: على الاستضافة من متغيرات البيئة، وبدونها إعدادات XAMPP الافتراضية
declare(strict_types=1);

function env(string $key, string $default): string
{
    $value = getenv($key);
    return $value === false || $value === '' ? $default : $value;
}

// هل نشتغل على Vercel (أو أي بيئة Lambda) بدل XAMPP
function hosted(): bool
{
    return getenv('VERCEL') !== false || getenv('LAMBDA_TASK_ROOT') !== false;
}

function db(): PDO
{
    static $pdo = null;
    if ($pdo) return $pdo;

    $host = env('TIDB_HOST', '127.0.0.1');
    $name = env('TIDB_DATABASE', 'keyboard_store');
    $user = env('TIDB_USER', 'root');
    $pass = env('TIDB_PASSWORD', '');
    $options = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ];
    // القاعدة البعيدة تشترط اتصالاً مشفراً
    if (!in_array($host, ['127.0.0.1', 'localhost'], true)) {
        $bundles = ['/etc/pki/tls/certs/ca-bundle.crt', '/etc/ssl/certs/ca-certificates.crt'];
        $options[PDO::MYSQL_ATTR_SSL_CA] = current(array_filter($bundles, 'is_file')) ?: $bundles[0];
        $options[PDO::MYSQL_ATTR_SSL_VERIFY_SERVER_CERT] = true;
    }

    $server = "mysql:host=$host;port=" . env('TIDB_PORT', '3306') . ';charset=utf8mb4';
    try {
        return $pdo = new PDO("$server;dbname=$name", $user, $pass, $options);
    } catch (PDOException $e) {
        if ((int) $e->getCode() !== 1049) throw $e; // 1049 = القاعدة غير موجودة
    }

    $pdo = new PDO($server, $user, $pass, $options);
    createTables($pdo);
    return $pdo;
}

function createTables(PDO $pdo): void
{
    $name = env('TIDB_DATABASE', 'keyboard_store');
    $sql = str_replace(["\r", 'keyboard_store'], ['', "`$name`"], file_get_contents(__DIR__ . '/../database/database.sql'));
    foreach (explode(";\n", $sql) as $statement) {
        if (trim($statement) !== '') $pdo->exec($statement);
    }
}

function query(string $sql, array $params = []): PDOStatement
{
    $run = function () use ($sql, $params): PDOStatement {
        $statement = db()->prepare($sql);
        $statement->execute($params);
        return $statement;
    };
    try {
        return $run();
    } catch (PDOException $e) {
        if (($e->errorInfo[1] ?? 0) !== 1146) throw $e; // 1146 = قاعدة فاضية بدون جداول
        createTables(db());
        return $run();
    }
}
