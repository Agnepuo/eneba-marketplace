<?php

require __DIR__ . '/helpers.php';

requireMethod('POST');
$user = requireUser();
$data = readJson();

$offerIds = array_map('intval', $data['offer_ids'] ?? []);
if (count($offerIds) === 0) {
    respond(['error' => 'Your cart is empty'], 400);
}
if (count($offerIds) > 50) {
    respond(['error' => 'Too many items in one order'], 400);
}

$db = db();

$findOffer = $db->prepare('
    SELECT offers.id, offers.price, offers.product_id, offers.seller_id, products.name
    FROM offers
    JOIN products ON products.id = offers.product_id
    WHERE offers.id = ?
');
$findFreeKey = $db->prepare('
    SELECT id, key_code FROM game_keys WHERE offer_id = ? AND order_item_id IS NULL LIMIT 1
');
$insertItem = $db->prepare('
    INSERT INTO order_items (order_id, product_id, seller_id, price, game_key) VALUES (?, ?, ?, ?, ?)
');
$markKeySold = $db->prepare('UPDATE game_keys SET order_item_id = ? WHERE id = ?');
$addSale = $db->prepare('UPDATE products SET sales = sales + 1 WHERE id = ?');

try {
    $db->beginTransaction();

    $db->prepare('INSERT INTO orders (user_id, total, created_at) VALUES (?, 0, ?)')
        ->execute([$user['id'], date('c')]);
    $orderId = (int) $db->lastInsertId();

    $total = 0;
    foreach ($offerIds as $offerId) {
        $findOffer->execute([$offerId]);
        $offer = $findOffer->fetch();
        if (!$offer) {
            throw new RuntimeException('This offer is no longer available');
        }

        $findFreeKey->execute([$offerId]);
        $key = $findFreeKey->fetch();
        if (!$key) {
            throw new RuntimeException('Not enough keys in stock for ' . $offer['name']);
        }

        $insertItem->execute([$orderId, $offer['product_id'], $offer['seller_id'], $offer['price'], $key['key_code']]);
        $markKeySold->execute([(int) $db->lastInsertId(), $key['id']]);
        $addSale->execute([$offer['product_id']]);
        $total += (float) $offer['price'];
    }

    $db->prepare('UPDATE orders SET total = ? WHERE id = ?')->execute([round($total, 2), $orderId]);

    $db->commit();
} catch (RuntimeException $error) {
    $db->rollBack();
    respond(['error' => $error->getMessage()], 409);
}

respond(['order_id' => $orderId], 201);
