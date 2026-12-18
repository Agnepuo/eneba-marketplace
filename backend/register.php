<?php

require __DIR__ . '/helpers.php';

requireMethod('POST');
$data = readJson();

$name = trim($data['name'] ?? '');
$email = strtolower(trim($data['email'] ?? ''));
$password = $data['password'] ?? '';

if ($name === '') {
    respond(['error' => 'Please enter your name'], 400);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(['error' => 'Please enter a valid email address'], 400);
}
if (strlen($password) < 6) {
    respond(['error' => 'Password must be at least 6 characters'], 400);
}

$statement = db()->prepare('SELECT id FROM users WHERE email = ?');
$statement->execute([$email]);
if ($statement->fetch()) {
    respond(['error' => 'This email is already registered'], 409);
}

db()->prepare('INSERT INTO users (email, name, password_hash) VALUES (?, ?, ?)')
    ->execute([$email, $name, password_hash($password, PASSWORD_DEFAULT)]);
$userId = (int) db()->lastInsertId();

respond([
    'token' => createToken($userId),
    'user' => ['id' => $userId, 'email' => $email, 'name' => $name],
], 201);
