<?php
/**
 * Utilitas HTTP request/response, autentikasi admin, dan sanitasi input.
 */

function respond(array $data, int $code = 200): void {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function body(): array {
    $raw = file_get_contents('php://input');
    $json = json_decode($raw ?: '', true);
    return is_array($json) ? $json : [];
}

function require_admin(): void {
    if (empty($_SESSION['admin_id'])) {
        respond(['error' => 'Sesi admin tidak valid. Silakan login kembali.'], 401);
    }
}

/** Potong teks sesuai panjang kolom database (aman untuk UTF-8). */
function clip(?string $s, int $max): string {
    $s = trim((string)$s);
    return function_exists('mb_substr') ? mb_substr($s, 0, $max) : substr($s, 0, $max);
}

function valid_date(string $d): bool {
    $x = DateTime::createFromFormat('Y-m-d', $d);
    return $x !== false && $x->format('Y-m-d') === $d;
}
