<?php

require_once __DIR__ . '/db.php';

header('Content-Type: application/json; charset=utf-8');

function respond($data, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($data);
    exit;
}

function readJson(): array
{
    $data = json_decode(file_get_contents('php://input'), true);
    return is_array($data) ? $data : [];
}

function requireMethod(string $method): void
{
    if ($_SERVER['REQUEST_METHOD'] !== $method) {
        respond(['error' => 'Method not allowed'], 405);
    }
}

function currentUser(): ?array
{
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    if (!str_starts_with($header, 'Bearer ')) {
        return null;
    }
    $token = substr($header, 7);

    $statement = db()->prepare('
        SELECT users.id, users.email, users.name
        FROM tokens
        JOIN users ON users.id = tokens.user_id
        WHERE tokens.token = ?
    ');
    $statement->execute([$token]);
    $user = $statement->fetch();

    if (!$user) {
        return null;
    }
    $user['id'] = (int) $user['id'];
    return $user;
}

function requireUser(): array
{
    $user = currentUser();
    if ($user === null) {
        respond(['error' => 'Please log in'], 401);
    }
    return $user;
}

function createToken(int $userId): string
{
    $token = bin2hex(random_bytes(32));
    db()->prepare('INSERT INTO tokens (token, user_id, created_at) VALUES (?, ?, ?)')
        ->execute([$token, $userId, date('c')]);
    return $token;
}

function castProduct(array $product): array
{
    $product['id'] = (int) $product['id'];
    if (isset($product['price'])) $product['price'] = (float) $product['price'];
    if (isset($product['old_price'])) $product['old_price'] = (float) $product['old_price'];
    return $product;
}
