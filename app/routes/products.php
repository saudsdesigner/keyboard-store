<?php
declare(strict_types=1);

return [
    'GET products' => fn () => send(query('SELECT * FROM products ORDER BY id')->fetchAll()),
];
