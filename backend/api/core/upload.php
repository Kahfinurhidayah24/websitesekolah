<?php
/**
 * Utilitas unggah berkas PPDB dengan pembersihan otomatis bila transaksi gagal.
 */

/** Berkas yang sudah tersimpan di request ini; dihapus lagi jika pendaftaran gagal disimpan ke database. */
$GLOBALS['uploaded_files'] = [];
$GLOBALS['keep_uploads'] = false;
register_shutdown_function(function () {
    if (!$GLOBALS['keep_uploads']) {
        foreach ($GLOBALS['uploaded_files'] as $f) {
            if (is_file($f)) @unlink($f);
        }
    }
});

/** Simpan satu berkas upload; kembalikan nama file atau null. */
function save_upload(string $field): ?string {
    if (empty($_FILES[$field]) || $_FILES[$field]['error'] === UPLOAD_ERR_NO_FILE) {
        return null;
    }
    $f = $_FILES[$field];
    if ($f['error'] !== UPLOAD_ERR_OK || $f['size'] > MAX_UPLOAD_BYTES) {
        respond(['error' => 'Berkas ' . strtoupper($field) . ' gagal diunggah atau lebih dari 3 MB.'], 422);
    }
    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']);
    $allowed = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'application/pdf' => 'pdf'];
    if (!isset($allowed[$mime])) {
        respond(['error' => 'Format berkas ' . strtoupper($field) . ' harus JPG, PNG, WEBP, atau PDF.'], 422);
    }
    $name = $field . '_' . bin2hex(random_bytes(8)) . '.' . $allowed[$mime];
    if (!move_uploaded_file($f['tmp_name'], UPLOAD_DIR . $name)) {
        respond(['error' => 'Tidak bisa menyimpan berkas. Cek izin folder api/uploads.'], 500);
    }
    $GLOBALS['uploaded_files'][] = UPLOAD_DIR . $name;
    return $name;
}
