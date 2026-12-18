<?php

require __DIR__ . '/db.php';

header('Content-Type: application/json; charset=utf-8');

$id = (int) ($_GET['id'] ?? 0);

$statement = db()->prepare('SELECT id, name, platform, region, image, description, genre, release_year FROM products WHERE id = ?');
$statement->execute([$id]);
$product = $statement->fetch();

if (!$product) {
    http_response_code(404);
    echo json_encode(['error' => 'Product not found']);
    exit;
}

$statement = db()->prepare('
    SELECT
        offers.id,
        offers.price,
        sellers.name AS seller,
        sellers.rating,
        COUNT(game_keys.id) AS stock
    FROM offers
    JOIN sellers ON sellers.id = offers.seller_id
    JOIN game_keys ON game_keys.offer_id = offers.id AND game_keys.order_item_id IS NULL
    WHERE offers.product_id = ?
    GROUP BY offers.id
    ORDER BY offers.price ASC, sellers.rating DESC
');
$statement->execute([$id]);
$offers = $statement->fetchAll();

$product['id'] = (int) $product['id'];
$product['release_year'] = (int) $product['release_year'];
foreach ($offers as &$offer) {
    $offer['id'] = (int) $offer['id'];
    $offer['price'] = (float) $offer['price'];
    $offer['rating'] = (float) $offer['rating'];
    $offer['stock'] = (int) $offer['stock'];
}

$product['offers'] = $offers;

echo json_encode($product);
