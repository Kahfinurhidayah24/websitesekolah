<?php
/**
 * Konfigurasi koneksi database (phpMyAdmin / MySQL / MariaDB) & entry point utilitas API.
 * Default XAMPP: user "root", password kosong.
 * Sesuaikan jika hosting Anda berbeda.
 */
const DB_HOST = 'localhost';
const DB_NAME = 'sdn_lubang_buaya_04';
const DB_USER = 'root';
const DB_PASS = '';

const UPLOAD_DIR = __DIR__ . '/uploads/';
const MAX_UPLOAD_BYTES = 3 * 1024 * 1024; // 3 MB per berkas

require_once __DIR__ . '/core/bootstrap.php';
require_once __DIR__ . '/core/http.php';
require_once __DIR__ . '/core/database.php';
require_once __DIR__ . '/core/upload.php';
require_once __DIR__ . '/core/ppdb.php';
