<?php

require __DIR__ . '/helpers.php';

$banner = db()->query('SELECT title, subtitle, button_text, image, link FROM banners ORDER BY id DESC LIMIT 1')
    ->fetch();

respond($banner ?: null);
