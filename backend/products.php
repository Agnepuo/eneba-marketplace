<?php

require __DIR__ . '/db.php';
require __DIR__ . '/search.php';

header('Content-Type: application/json; charset=utf-8');

$where = [];
$params = [];

if (!empty($_GET['platform'])) {
    $where[] = 'products.platform = ?';
    $params[] = $_GET['platform'];
}

if (!empty($_GET['region'])) {
    $where[] = 'products.region = ?';
    $params[] = $_GET['region'];
}

$having = [];
if (isset($_GET['min_price']) && is_numeric($_GET['min_price'])) {
    $having[] = 'MIN(offers.price) >= CAST(? AS REAL)';
    $params[] = (float) $_GET['min_price'];
}
if (isset($_GET['max_price']) && is_numeric($_GET['max_price'])) {
    $having[] = 'MIN(offers.price) <= CAST(? AS REAL)';
    $params[] = (float) $_GET['max_price'];
}

$sortOptions = [
    'name' => 'products.name ASC',
    'price_asc' => 'price ASC',
    'price_desc' => 'price DESC',
];
$sort = $sortOptions[$_GET['sort'] ?? 'name'] ?? $sortOptions['name'];

$sql = '
    SELECT
        products.id,
        products.name,
        products.platform,
        products.region,
        products.image,
        MIN(offers.price) AS price
    FROM products
    JOIN offers ON offers.product_id = products.id
        AND EXISTS (SELECT 1 FROM game_keys WHERE game_keys.offer_id = offers.id AND game_keys.order_item_id IS NULL)
';
if ($where) {
    $sql .= ' WHERE ' . implode(' AND ', $where);
}
$sql .= ' GROUP BY products.id';
if ($having) {
    $sql .= ' HAVING ' . implode(' AND ', $having);
}
$sql .= ' ORDER BY ' . $sort;

$statement = db()->prepare($sql);
$statement->execute($params);
$products = $statement->fetchAll();

$query = $_GET['q'] ?? '';
$products = searchProducts($products, $query, ($_GET['sort'] ?? 'name') === 'name');

foreach ($products as &$product) {
    $product['id'] = (int) $product['id'];
    $product['price'] = (float) $product['price'];
}

echo json_encode($products);
