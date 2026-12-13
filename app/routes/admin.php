<?php
// لوحة التحكم: كل المسارات هنا للمدير فقط
declare(strict_types=1);

const ORDER_STATUSES = ['جديد', 'قيد التجهيز', 'تم التوصيل', 'ملغي'];

return [
    'GET admin' => function () {
        requireAdmin();
        $orders = query('SELECT * FROM orders ORDER BY id DESC LIMIT 100')->fetchAll();
        send([
            'statuses' => ORDER_STATUSES,
            'stats' => [
                'orders' => (int) query('SELECT COUNT(*) FROM orders')->fetchColumn(),
                'revenue' => (int) query('SELECT COALESCE(SUM(total), 0) FROM orders WHERE status <> ?', ['ملغي'])->fetchColumn(),
                'messages' => (int) query('SELECT COUNT(*) FROM messages')->fetchColumn(),
            ],
            'orders' => array_map(fn ($o) => [
                'id' => (int) $o['id'],
                'number' => orderNumber((int) $o['id']),
                'name' => $o['name'],
                'phone' => $o['phone'],
                'city' => $o['city'],
                'address' => $o['address'],
                'total' => $o['total'],
                'status' => $o['status'],
                'date' => $o['created_at'],
                'items' => query('SELECT name, qty FROM order_items WHERE order_id = ?', [$o['id']])->fetchAll(),
            ], $orders),
            'products' => query('SELECT id, name, layout, price FROM products ORDER BY id')->fetchAll(),
            'messages' => query('SELECT name, email, body, created_at FROM messages ORDER BY id DESC LIMIT 100')->fetchAll(),
        ]);
    },

    'POST admin/status' => function () {
        requireAdmin();
        $in = body();
        $id = $in['id'] ?? null;
        $status = $in['status'] ?? null;
        if (!is_int($id) || !in_array($status, ORDER_STATUSES, true)) fail(400, 'حالة غير صالحة');
        query('UPDATE orders SET status = ? WHERE id = ?', [$status, $id]);
        send(['ok' => true]);
    },

    'POST admin/price' => function () {
        requireAdmin();
        $in = body();
        $id = $in['id'] ?? null;
        $price = $in['price'] ?? null;
        if (!is_int($id) || !is_int($price) || $price < 1 || $price > 100000) fail(400, 'السعر رقم صحيح من 1 إلى 100000');
        query('UPDATE products SET price = ? WHERE id = ?', [$price, $id]);
        send(['ok' => true]);
    },
];
