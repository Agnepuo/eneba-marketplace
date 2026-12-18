<?php

$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

if (preg_match('#^/([a-z_]+)\.php$#', $path, $match)) {
    $file = __DIR__ . '/backend/' . $match[1] . '.php';
    if (is_file($file) && $match[1] !== 'db' && $match[1] !== 'helpers' && $match[1] !== 'search') {
        require $file;
        return true;
    }
    http_response_code(404);
    header('Content-Type: application/json');
    echo json_encode(['error' => 'Not found']);
    return true;
}

if ($path !== '/' && is_file(__DIR__ . '/dist' . $path)) {
    return false;
}

header('Content-Type: text/html; charset=utf-8');
readfile(__DIR__ . '/dist/index.html');
return true;
