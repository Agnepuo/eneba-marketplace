<?php

function db(): PDO
{
    static $pdo = null;
    if ($pdo !== null) {
        return $pdo;
    }

    $file = __DIR__ . '/shop.sqlite';
    $isNew = !file_exists($file);

    $pdo = new PDO('sqlite:' . $file);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);

    if ($isNew) {
        createTables($pdo);
        seed($pdo);
    }

    return $pdo;
}

function createTables(PDO $pdo): void
{
    $pdo->exec("
        CREATE TABLE products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            platform TEXT NOT NULL,
            region TEXT NOT NULL,
            image TEXT NOT NULL,
            description TEXT NOT NULL,
            genre TEXT NOT NULL,
            release_year INTEGER NOT NULL,
            sales INTEGER NOT NULL DEFAULT 0
        );

        CREATE TABLE sellers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            rating REAL NOT NULL
        );

        CREATE TABLE offers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            product_id INTEGER NOT NULL REFERENCES products(id),
            seller_id INTEGER NOT NULL REFERENCES sellers(id),
            price REAL NOT NULL
        );

        CREATE TABLE users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT NOT NULL UNIQUE,
            name TEXT NOT NULL,
            password_hash TEXT NOT NULL
        );

        CREATE TABLE tokens (
            token TEXT PRIMARY KEY,
            user_id INTEGER NOT NULL REFERENCES users(id),
            created_at TEXT NOT NULL
        );

        CREATE TABLE orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL REFERENCES users(id),
            total REAL NOT NULL,
            created_at TEXT NOT NULL
        );

        CREATE TABLE order_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id INTEGER NOT NULL REFERENCES orders(id),
            product_id INTEGER NOT NULL REFERENCES products(id),
            seller_id INTEGER NOT NULL REFERENCES sellers(id),
            price REAL NOT NULL,
            game_key TEXT NOT NULL
        );

        CREATE TABLE game_keys (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            offer_id INTEGER NOT NULL REFERENCES offers(id),
            key_code TEXT NOT NULL UNIQUE,
            order_item_id INTEGER REFERENCES order_items(id)
        );

        CREATE TABLE banners (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            subtitle TEXT NOT NULL,
            button_text TEXT NOT NULL,
            image TEXT NOT NULL,
            link TEXT NOT NULL
        );
    ");
}

function generateKey(): string
{
    $letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    $parts = [];
    for ($part = 0; $part < 3; $part++) {
        $chunk = '';
        for ($i = 0; $i < 5; $i++) {
            $chunk .= $letters[random_int(0, strlen($letters) - 1)];
        }
        $parts[] = $chunk;
    }
    return implode('-', $parts);
}

function imageFor(string $name): string
{
    return '/images/' . preg_replace('/[^a-z0-9]/', '', strtolower($name)) . '.jpg';
}

function seed(PDO $pdo): void
{
    $games = json_decode(file_get_contents(__DIR__ . '/games.json'), true);

    $sellers = [
        ['NovaKeys', 4.9],
        ['PixelVault', 4.7],
        ['ByteMarket', 4.5],
        ['LootStop', 4.2],
        ['QuickDrop Games', 3.8],
    ];

    $insert = $pdo->prepare('INSERT INTO sellers (name, rating) VALUES (?, ?)');
    foreach ($sellers as $row) {
        $insert->execute($row);
    }

    $insertProduct = $pdo->prepare('
        INSERT INTO products (name, platform, region, image, description, genre, release_year, sales)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ');
    $insertOffer = $pdo->prepare('INSERT INTO offers (product_id, seller_id, price) VALUES (?, ?, ?)');
    $insertKey = $pdo->prepare('INSERT INTO game_keys (offer_id, key_code) VALUES (?, ?)');

    mt_srand(42);

    foreach ($games as $game) {
        $insertProduct->execute([
            $game['name'],
            $game['platform'],
            $game['region'],
            imageFor($game['name']),
            $game['description'],
            $game['genre'],
            $game['year'],
            mt_rand(50, 5000),
        ]);
        $productId = (int) $pdo->lastInsertId();

        $age = 2026 - $game['year'];
        $basePrice = max(5, 60 - $age * 7) + mt_rand(0, 900) / 100;

        $sellerIds = range(1, count($sellers));
        shuffle($sellerIds);
        $offerCount = mt_rand(1, 4);

        for ($i = 0; $i < $offerCount; $i++) {
            $price = round($basePrice * (0.85 + mt_rand(0, 30) / 100), 2);
            $insertOffer->execute([$productId, $sellerIds[$i], $price]);
            $offerId = (int) $pdo->lastInsertId();

            $keyCount = mt_rand(1, 8);
            for ($k = 0; $k < $keyCount; $k++) {
                $insertKey->execute([$offerId, generateKey()]);
            }
        }
    }

    $insertBanner = $pdo->prepare('
        INSERT INTO banners (title, subtitle, button_text, image, link) VALUES (?, ?, ?, ?, ?)
    ');
    $insertBanner->execute([
        'Winter Sale',
        'Top games at their lowest prices. Compare offers from trusted sellers.',
        'Shop deals',
        '/images/cyberpunk2077.jpg',
        '/store?sort=price_asc',
    ]);
}
