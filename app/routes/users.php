<?php
// الحساب: معرفة المستخدم، التسجيل، الدخول، الخروج
declare(strict_types=1);

return [
    'GET me' => function () {
        $user = currentUser();
        send(['user' => $user ? ['name' => $user['name'], 'email' => $user['email'], 'admin' => (bool) $user['is_admin']] : null]);
    },

    'POST register' => function () {
        $in = body();
        $name = text($in['name'] ?? null, 'الاسم', 2, 60);
        $email = email($in['email'] ?? null);
        $password = is_string($in['password'] ?? null) ? $in['password'] : '';
        // bcrypt يقرأ أول 72 بايت فقط
        if (mb_strlen($password) < 8 || strlen($password) > 72) fail(400, 'كلمة المرور من 8 إلى 72 خانة');
        try {
            query('INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
                [$name, $email, password_hash($password, PASSWORD_DEFAULT)]);
        } catch (PDOException $e) {
            if ($e->getCode() === '23000') fail(409, 'هذا البريد مسجّل من قبل، سجّل دخولك');
            throw $e;
        }
        signIn((int) db()->lastInsertId(), $name, $email, false);
    },

    'POST login' => function () {
        $in = body();
        limitLogin();
        $user = query('SELECT * FROM users WHERE email = ?', [email($in['email'] ?? null)])->fetch();
        $password = is_string($in['password'] ?? null) ? $in['password'] : '';
        if (!$user || !password_verify($password, $user['password'])) fail(401, 'البريد أو كلمة المرور غير صحيحة');
        signIn((int) $user['id'], $user['name'], $user['email'], ($in['remember'] ?? false) === true);
    },

    'POST logout' => function () {
        body();
        $_SESSION = [];
        session_destroy();
        send(['ok' => true]);
    },
];
