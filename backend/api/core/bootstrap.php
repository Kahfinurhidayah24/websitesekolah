<?php
/**
 * Bootstrap runtime PHP: timezone, error handler JSON, session, dan header keamanan.
 */

date_default_timezone_set('Asia/Jakarta');

// Jangan pernah menampilkan error PHP (HTML) ke browser; selalu balas JSON.
ini_set('display_errors', '0');
error_reporting(E_ALL);
set_exception_handler(function (Throwable $e) {
    error_log('[SDN04] ' . get_class($e) . ': ' . $e->getMessage() . ' @ ' . $e->getFile() . ':' . $e->getLine());
    if (!headers_sent()) {
        header('Content-Type: application/json; charset=utf-8');
    }
    http_response_code(500);
    echo json_encode(['error' => 'Terjadi kesalahan pada server. Silakan coba lagi.'], JSON_UNESCAPED_UNICODE);
});

session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax']);
session_start();

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
