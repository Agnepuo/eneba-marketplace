<?php

require __DIR__ . '/helpers.php';

requireMethod('POST');
$data = readJson();

$email = strtolower(trim($data['email'] ?? ''));
$password = $data['password'] ?? '';

$statement = db()->prepare('SELECT id, email, name, password_hash FROM users WHERE email = ?');
$statement->execute([$email]);
$user = $statement->fetch();

if (!$user || !password_verify($password, $user['password_hash'])) {
    respond(['error' => 'Incorrect email or password'], 401);
}

$userId = (int) $user['id'];

respond([
    'token' => createToken($userId),
    'user' => ['id' => $userId, 'email' => $user['email'], 'name' => $user['name']],
]);
