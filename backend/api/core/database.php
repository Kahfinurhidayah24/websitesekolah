<?php
/**
 * Koneksi database PDO dan utilitas tabel konten situs.
 */

function db(): PDO {
    static $pdo = null;
    if ($pdo === null) {
        try {
            $pdo = new PDO(
                'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4',
                DB_USER,
                DB_PASS,
                [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                    PDO::ATTR_EMULATE_PREPARES => false,
                ]
            );
        } catch (PDOException $e) {
            error_log('[SDN04] DB: ' . $e->getMessage());
            $code = (int)$e->getCode();
            if ($code === 1049) {
                $msg = 'Database "' . DB_NAME . '" belum ada. Import database.sql lewat phpMyAdmin.';
            } elseif ($code === 1045) {
                $msg = 'Username/password MySQL salah. Sesuaikan DB_USER dan DB_PASS di api/config.php.';
            } else {
                $msg = 'Tidak bisa terhubung ke MySQL. Pastikan MySQL di XAMPP sudah Start.';
            }
            respond(['error' => $msg], 500);
        }
    }
    return $pdo;
}

/** Pastikan tabel konten situs ada (dipakai content.php dan pengecekan status PPDB). */
function ensure_site_content_table(): void {
    db()->exec('CREATE TABLE IF NOT EXISTS `site_content` (
      `content_key` VARCHAR(50) NOT NULL,
      `content_json` LONGTEXT NOT NULL,
      `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (`content_key`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');
}

/** Ambil satu bagian konten (JSON) dari site_content; null jika belum pernah disimpan. */
function get_site_content(string $key) {
    ensure_site_content_table();
    $stmt = db()->prepare('SELECT content_json FROM site_content WHERE content_key = ?');
    $stmt->execute([$key]);
    $raw = $stmt->fetchColumn();
    return $raw === false ? null : json_decode($raw, true);
}
