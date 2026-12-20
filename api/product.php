<?php
declare(strict_types=1);
ini_set('display_errors','0');
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');
try {
    require dirname(__DIR__,2).'/mail-private/product.php';
    echo json_encode(findProduct(dirname(__DIR__), $_GET['id'] ?? null), JSON_THROW_ON_ERROR);
} catch (Throwable) {
    http_response_code(503);
    echo 'null';
}
