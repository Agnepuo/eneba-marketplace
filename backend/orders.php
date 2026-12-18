<?php

require __DIR__ . '/helpers.php';

$user = requireUser();

$sql = 'SELECT id, total, created_at FROM orders WHERE user_id = ?';
$params = [$user['id']];
if (isset($_GET['id'])) {
    $sql .= ' AND id = ?';
    $params[] = (int) $_GET['id'];
}
$sql .= ' ORDER BY id DESC';

$statement = db()->prepare($sql);
$statement->execute($params);
$orders = $statement->fetchAll();

$findItems = db()->prepare('
    SELECT
        order_items.id,
        order_items.price,
        order_items.game_key,
        products.id AS product_id,
        products.name,
        products.platform,
        products.image,
        sellers.name AS seller
    FROM order_items
    JOIN products ON products.id = order_items.product_id
    JOIN sellers ON sellers.id = order_items.seller_id
    WHERE order_items.order_id = ?
');

foreach ($orders as &$order) {
    $order['id'] = (int) $order['id'];
    $order['total'] = (float) $order['total'];

    $findItems->execute([$order['id']]);
    $order['items'] = array_map(function ($item) {
        $item['id'] = (int) $item['id'];
        $item['product_id'] = (int) $item['product_id'];
        $item['price'] = (float) $item['price'];
        return $item;
    }, $findItems->fetchAll());
}

respond($orders);
