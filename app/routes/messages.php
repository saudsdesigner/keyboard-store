<?php
// رسائل "تواصل معنا"
declare(strict_types=1);

return [
    'POST messages' => function () {
        $in = body();
        query('INSERT INTO messages (name, email, body) VALUES (?, ?, ?)', [
            text($in['name'] ?? null, 'الاسم', 2, 60),
            email($in['email'] ?? null),
            text($in['body'] ?? null, 'الرسالة', 5, 1000),
        ]);
        send(['ok' => true], 201);
    },
];
