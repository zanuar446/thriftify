<?php
/**
 * Configuration and Database Connection File
 * ThriftifyKu Preloved Marketplace
 */

// Start session to persist user logins
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Database Credentials (Adjust to your XAMPP settings if different)
$db_host = 'localhost';
$db_user = 'root';
$db_pass = '';
$db_name = 'thriftify';

try {
    // Create PDO connection
    $pdo = new PDO("mysql:host=$db_host;dbname=$db_name;charset=utf8mb4", $db_user, $db_pass, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ]);
} catch (PDOException $e) {
    die("Database connection failed: " . $e->getMessage());
}

// Helper function to format prices to Indonesian Rupiah
function formatRupiah($number) {
    return 'Rp ' . number_format($number, 0, ',', '.');
}

// Helper to check user authorization roles
function checkRole($allowed_roles) {
    if (!isset($_SESSION['user'])) {
        header("Location: login.php");
        exit;
    }
    
    if (!in_array($_SESSION['user']['role'], $allowed_roles)) {
        die("Akses ditolak: Anda tidak memiliki wewenang untuk melihat halaman ini.");
    }
}
?>
