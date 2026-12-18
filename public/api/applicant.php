<?php
/**
 * Dashboard Pendaftar PPDB (untuk orang tua / calon siswa).
 *
 *   GET                       -> sesi pendaftar saat ini + data pendaftarannya
 *   GET ?stats=1              -> statistik agregat pendaftar (butuh sesi pendaftar)
 *   POST {action:'login'}     -> masuk dengan (Nomor Registrasi ATAU NIK siswa) + tanggal lahir siswa
 *   POST {action:'logout'}    -> keluar (sesi admin tidak ikut terhapus)
 *   POST {action:'update_contact', parentPhone} -> ubah nomor HP/WhatsApp orang tua (semua status)
 *   POST multipart action=reupload (kk/akta/foto) -> unggah ulang berkas
 *        (hanya saat status "Menunggu Verifikasi" atau "Ditolak")
 *
 * Sesi pendaftar memakai kunci $_SESSION['applicant_id'] sehingga terpisah dari sesi admin.
 */
require __DIR__ . '/config.php';

const MAX_LOGIN_FAILS = 5;
const LOGIN_LOCK_SECONDS = 300;

function applicant_row(int $id): ?array {
    $q = db()->prepare('SELECT * FROM ppdb_registrations WHERE id = ?');
    $q->execute([$id]);
    $row = $q->fetch();
    return $row ?: null;
}

function current_applicant(): ?array {
    $id = (int)($_SESSION['applicant_id'] ?? 0);
    if ($id <= 0) return null;
    $row = applicant_row($id);
    if (!$row) {
        unset($_SESSION['applicant_id']);
        return null;
    }
    return $row;
}

$method = $_SERVER['REQUEST_METHOD'];

/* ---------------- GET: cek sesi ---------------- */
if ($method === 'GET' && isset($_GET['stats'])) {
    if (!current_applicant()) respond(['error' => 'Sesi berakhir. Silakan masuk kembali.'], 401);
    // Hanya angka agregat (tanpa data pribadi). Nama kolom di bawah konstan, bukan input pengguna.
    $count = function (string $col): array {
        $out = [];
        foreach (db()->query("SELECT $col AS k, COUNT(*) AS n FROM ppdb_registrations GROUP BY $col") as $r) {
            $out[$r['k']] = (int)$r['n'];
        }
        return $out;
    };
    $byStatus = $count('status');
    respond(['total' => array_sum($byStatus), 'byStatus' => $byStatus, 'byPath' => $count('path'), 'byGender' => $count('gender')]);
}

if ($method === 'GET') {
    $row = current_applicant();
    respond(['loggedIn' => (bool)$row, 'registration' => $row ? row_to_reg($row) : null]);
}

if ($method !== 'POST') respond(['error' => 'Method tidak diizinkan.'], 405);

/* Unggah ulang berkas dikirim sebagai multipart/form-data; lainnya JSON. */
$isMultipart = stripos((string)($_SERVER['CONTENT_TYPE'] ?? ''), 'multipart/form-data') !== false;
$b = $isMultipart ? $_POST : body();
$action = (string)($b['action'] ?? '');

/* ---------------- Login ---------------- */
if ($action === 'login') {
    $lockUntil = (int)($_SESSION['applicant_lock_until'] ?? 0);
    if ($lockUntil > time()) {
        $min = (int)ceil(($lockUntil - time()) / 60);
        respond(['error' => "Terlalu banyak percobaan gagal. Coba lagi dalam $min menit."], 429);
    }

    // Buang spasi/karakter tak terlihat (mis. saat salin-tempel dari Bukti Pendaftaran).
    $ident = trim(preg_replace('/[\s\x{00A0}\x{200B}]+/u', '', (string)($b['identifier'] ?? '')) ?? '');
    $birth = trim((string)($b['birthDate'] ?? ''));
    if ($ident === '' || $birth === '') {
        respond(['error' => 'Isi Nomor Registrasi (atau NIK) dan Tanggal Lahir calon siswa.'], 422);
    }
    if (!valid_date($birth)) respond(['error' => 'Tanggal lahir tidak valid.'], 422);

    $q = db()->prepare(
        'SELECT * FROM ppdb_registrations
         WHERE (UPPER(registration_no) = UPPER(:ident1) OR nik = :ident2) AND birth_date = :birth
         LIMIT 1'
    );
    $q->execute(['ident1' => $ident, 'ident2' => $ident, 'birth' => $birth]);
    $row = $q->fetch();

    if (!$row) {
        $fails = (int)($_SESSION['applicant_fails'] ?? 0) + 1;
        $_SESSION['applicant_fails'] = $fails;
        if ($fails >= MAX_LOGIN_FAILS) {
            $_SESSION['applicant_lock_until'] = time() + LOGIN_LOCK_SECONDS;
            $_SESSION['applicant_fails'] = 0;
        }
        // Pesan sengaja umum agar tidak membocorkan apakah nomor/NIK terdaftar.
        respond(['error' => 'Data tidak cocok. Periksa Nomor Registrasi/NIK dan Tanggal Lahir calon siswa.'], 401);
    }

    session_regenerate_id(true);
    unset($_SESSION['applicant_fails'], $_SESSION['applicant_lock_until']);
    $_SESSION['applicant_id'] = (int)$row['id'];
    respond(['loggedIn' => true, 'registration' => row_to_reg($row)]);
}

/* ---------------- Logout ---------------- */
if ($action === 'logout') {
    unset($_SESSION['applicant_id']);
    respond(['ok' => true]);
}

/* ---------------- Unggah ulang berkas ---------------- */
if ($action === 'reupload') {
    $row = current_applicant();
    if (!$row) respond(['error' => 'Sesi berakhir. Silakan masuk kembali.'], 401);

    if (!in_array($row['status'], ['Menunggu Verifikasi', 'Ditolak'], true)) {
        respond(['error' => 'Berkas tidak dapat diubah karena pendaftaran sudah diproses panitia.'], 403);
    }

    // Jika total unggahan melebihi post_max_size PHP, $_POST kosong sama sekali.
    if (empty($_POST) && (int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) {
        respond(['error' => 'Total ukuran berkas terlalu besar (maks. 3 MB per berkas).'], 413);
    }

    $new = ['kk' => save_upload('kk'), 'akta' => save_upload('akta'), 'foto' => save_upload('foto')];
    $new = array_filter($new, fn($v) => $v !== null);
    if (!$new) respond(['error' => 'Pilih minimal satu berkas untuk diunggah.'], 422);

    $cols = ['kk' => 'doc_kk', 'akta' => 'doc_akta', 'foto' => 'doc_foto'];
    $sets = [];
    $vals = [];
    foreach ($new as $k => $file) {
        $sets[] = $cols[$k] . ' = ?';
        $vals[] = $file;
    }
    // Berkas yang diperbaiki otomatis kembali masuk antrean pemeriksaan.
    $sets[] = "status = 'Menunggu Verifikasi'";
    $sets[] = 'verified_at = NULL';
    $vals[] = (int)$row['id'];

    db()->prepare('UPDATE ppdb_registrations SET ' . implode(', ', $sets) . ' WHERE id = ?')->execute($vals);
    $GLOBALS['keep_uploads'] = true;

    // Hapus berkas lama yang sudah diganti.
    foreach ($new as $k => $file) {
        $old = (string)$row[$cols[$k]];
        if ($old !== '' && $old !== $file && preg_match('/^[A-Za-z0-9_.-]+$/', $old) && is_file(UPLOAD_DIR . $old)) {
            @unlink(UPLOAD_DIR . $old);
        }
    }

    respond(['registration' => row_to_reg(applicant_row((int)$row['id']))]);
}

/* ---------------- Ubah nomor HP/WhatsApp ---------------- */
if ($action === 'update_contact') {
    $row = current_applicant();
    if (!$row) respond(['error' => 'Sesi berakhir. Silakan masuk kembali.'], 401);

    $phone = preg_replace('/[\s\-().]+/', '', (string)($b['parentPhone'] ?? ''));
    if (!preg_match('/^\+?[0-9]{9,15}$/', (string)$phone)) {
        respond(['error' => 'Nomor HP/WhatsApp tidak valid. Contoh: 081234567890.'], 422);
    }
    db()->prepare('UPDATE ppdb_registrations SET parent_phone = ? WHERE id = ?')->execute([$phone, (int)$row['id']]);
    respond(['registration' => row_to_reg(applicant_row((int)$row['id']))]);
}

respond(['error' => 'Permintaan tidak valid.'], 422);
