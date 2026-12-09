<?php
/**
 * Mapper data pendaftaran dan pengecekan status buka/tutup PPDB.
 */

/** Ubah baris DB menjadi format yang dipakai front-end (camelCase). */
function row_to_reg(array $r): array {
    $file = fn($v) => $v ? 'api/uploads/' . $v : '';
    return [
        'id' => (string)$r['id'],
        'registrationNo' => $r['registration_no'],
        'studentName' => $r['student_name'],
        'nik' => $r['nik'],
        'birthPlace' => $r['birth_place'],
        'birthDate' => $r['birth_date'],
        'gender' => $r['gender'],
        'religion' => $r['religion'],
        'address' => $r['address'],
        'rt' => $r['rt'],
        'rw' => $r['rw'],
        'kelurahan' => $r['kelurahan'],
        'previousSchool' => $r['previous_school'],
        'parentName' => $r['parent_name'],
        'parentNik' => $r['parent_nik'],
        'parentPhone' => $r['parent_phone'],
        'parentJob' => $r['parent_job'],
        'path' => $r['path'],
        'distanceKm' => (float)$r['distance_km'],
        'documents' => [
            'kk' => $file($r['doc_kk']),
            'akta' => $file($r['doc_akta']),
            'foto' => $file($r['doc_foto']),
        ],
        'status' => $r['status'],
        'createdAt' => $r['created_at'],
        'verifiedAt' => $r['verified_at'],
        'verifierNotes' => $r['verifier_notes'],
    ];
}

/**
 * Status pendaftaran PPDB menurut Pengaturan PPDB di panel admin.
 * Terbuka bila saklar "Buka" aktif DAN hari ini (WIB) berada di antara tanggal buka & tutup (jika diisi).
 * Mengembalikan [bool terbuka, string pesan].
 */
function ppdb_open_state(): array {
    $s = get_site_content('ppdbSettings');
    if (!is_array($s)) return [true, ''];           // belum pernah diatur => dianggap buka
    $today = date('Y-m-d');
    $start = (string)($s['startDate'] ?? '');
    $end = (string)($s['endDate'] ?? '');
    if (array_key_exists('isOpen', $s) && !$s['isOpen']) {
        $msg = trim((string)($s['closedMessage'] ?? ''));
        return [false, $msg !== '' ? $msg : 'Pendaftaran PPDB sedang ditutup.'];
    }
    if ($start !== '' && $today < $start) return [false, 'Pendaftaran PPDB belum dibuka. Dibuka mulai ' . $start . '.'];
    if ($end !== '' && $today > $end) return [false, 'Pendaftaran PPDB sudah ditutup sejak ' . $end . '.'];
    return [true, ''];
}
