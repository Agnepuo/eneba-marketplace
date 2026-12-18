<?php

require __DIR__ . '/helpers.php';

$products = db()->query('
    SELECT
        products.id,
        products.name,
        products.platform,
        products.region,
        products.image,
        MIN(offers.price) AS price,
        MAX(offers.price) AS old_price
    FROM products
    JOIN offers ON offers.product_id = products.id
        AND EXISTS (SELECT 1 FROM game_keys WHERE game_keys.offer_id = offers.id AND game_keys.order_item_id IS NULL)
    GROUP BY products.id
    HAVING COUNT(offers.id) > 1
    ORDER BY (MAX(offers.price) - MIN(offers.price)) / MAX(offers.price) DESC
    LIMIT 6
')->fetchAll();

respond(array_map('castProduct', $products));
