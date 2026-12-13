<?php
// الجلسات وتسجيل الدخول
declare(strict_types=1);

const MONTH = 30 * 24 * 60 * 60;

// مسار الكوكي هو مجلد المتجر (المجلد الأعلى من api/)
function cookieOptions(): array
{
    $root = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'], 2)), '/') . '/';
    return ['path' => $root, 'httponly' => true, 'samesite' => 'Lax', 'secure' => hosted()];
}

function startSession(): void
{
    ini_set('session.gc_maxlifetime', (string) MONTH);
    ini_set('session.use_strict_mode', '1');
    if (hosted()) {
        session_set_save_handler(new DbSessions(), true);
    } else {
        $dir = __DIR__ . '/../storage/sessions';
        if (!is_dir($dir)) mkdir($dir, 0700, true);
        session_save_path($dir);
    }
    session_set_cookie_params(cookieOptions());
    session_start();
}

function currentUser(): ?array
{
    if (empty($_SESSION['uid'])) return null;
    return query('SELECT id, name, email, is_admin FROM users WHERE id = ?', [$_SESSION['uid']])->fetch() ?: null;
}

function signIn(int $id, string $name, string $email, bool $remember): never
{
    session_regenerate_id(true);
    $_SESSION['uid'] = $id;
    if ($remember) setcookie(session_name(), session_id(), ['expires' => time() + MONTH] + cookieOptions());
    send(['user' => ['name' => $name, 'email' => $email]]);
}

function requireAdmin(): void
{
    if (!(currentUser()['is_admin'] ?? false)) fail(403, 'هذه الصفحة للمدير فقط');
}

// 10 محاولات دخول كل 10 دقائق لكل عنوان
function limitLogin(): void
{
    $ip = (hosted() ? $_SERVER['HTTP_X_REAL_IP'] ?? null : null) ?? $_SERVER['REMOTE_ADDR'] ?? '';
    query('DELETE FROM login_attempts WHERE at < ?', [time() - 600]);
    $count = (int) query('SELECT COUNT(*) FROM login_attempts WHERE ip = ?', [$ip])->fetchColumn();
    if ($count >= 10) fail(429, 'محاولات كثيرة، جرّب بعد قليل');
    query('INSERT INTO login_attempts (ip, at) VALUES (?, ?)', [$ip, time()]);
}
