<?php

require __DIR__ . '/helpers.php';

requireMethod('POST');
requireUser();

$token = substr($_SERVER['HTTP_AUTHORIZATION'], 7);
db()->prepare('DELETE FROM tokens WHERE token = ?')->execute([$token]);

respond(['ok' => true]);
