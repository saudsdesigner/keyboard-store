<?php
// الطلبات: إنشاء طلب، وعرض طلبات المستخدم
declare(strict_types=1);

function orderNumber(int $id): string
{
    return 'KB-' . (10000 + $id);
}

// الأسعار تُحسب من قاعدة البيانات، لا نثق بأي سعر يرسله المتصفح
function cartItems(mixed $cart): array
{
    if (!is_array($cart) || !$cart || count($cart) > 50) fail(400, 'السلة فارغة');
    $items = [];
    foreach ($cart as $line) {
        $id = $line['id'] ?? null;
        $qty = $line['qty'] ?? null;
        if (!is_int($id) || isset($items[$id])) fail(400, 'أحد المنتجات في السلة غير متوفر');
        if (!is_int($qty) || $qty < 1 || $qty > 20) fail(400, 'الكمية من 1 إلى 20');
        $product = query('SELECT id, name, price FROM products WHERE id = ?', [$id])->fetch();
        if (!$product) fail(400, 'أحد المنتجات في السلة غير متوفر');
        $items[$id] = $product + ['qty' => $qty];
    }
    return array_values($items);
}

return [
    'POST orders' => function () {
        $in = body();
        $order = [
            'name' => text($in['name'] ?? null, 'الاسم', 2, 60),
            'phone' => phone($in['phone'] ?? null),
            'city' => text($in['city'] ?? null, 'المدينة', 2, 40),
            'address' => text($in['address'] ?? null, 'العنوان', 8, 300),
        ];
        $items = cartItems($in['items'] ?? null);
        $total = array_sum(array_map(fn ($i) => $i['price'] * $i['qty'], $items));

        db()->beginTransaction();
        query('INSERT INTO orders (user_id, name, phone, city, address, total) VALUES (?, ?, ?, ?, ?, ?)',
            [currentUser()['id'] ?? null, ...array_values($order), $total]);
        $id = (int) db()->lastInsertId();
        foreach ($items as $i) {
            query('INSERT INTO order_items (order_id, product_id, name, price, qty) VALUES (?, ?, ?, ?, ?)',
                [$id, $i['id'], $i['name'], $i['price'], $i['qty']]);
        }
        db()->commit();

        send($order + [
            'number' => orderNumber($id),
            'total' => $total,
            'items' => array_map(fn ($i) => ['name' => $i['name'], 'price' => $i['price'], 'qty' => $i['qty']], $items),
        ], 201);
    },

    'GET orders' => function () {
        $user = currentUser() ?? fail(401, 'سجّل دخولك لعرض طلباتك');
        $orders = query('SELECT id, total, status, created_at FROM orders WHERE user_id = ? ORDER BY id DESC', [$user['id']])->fetchAll();
        send(array_map(fn ($o) => [
            'number' => orderNumber((int) $o['id']),
            'total' => $o['total'],
            'status' => $o['status'],
            'date' => $o['created_at'],
            'items' => query('SELECT name, price, qty FROM order_items WHERE order_id = ?', [$o['id']])->fetchAll(),
        ], $orders));
    },
];
