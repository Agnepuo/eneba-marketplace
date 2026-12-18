<?php

require __DIR__ . '/db.php';

header('Content-Type: application/json; charset=utf-8');

$db = db();

echo json_encode([
    'platforms' => $db->query('SELECT DISTINCT platform FROM products ORDER BY platform')
        ->fetchAll(PDO::FETCH_COLUMN),
    'regions' => $db->query('SELECT DISTINCT region FROM products ORDER BY region')
        ->fetchAll(PDO::FETCH_COLUMN),
]);
