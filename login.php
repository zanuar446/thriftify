<?php
require_once 'config.php';

$error = '';

if (isset($_SESSION['user'])) {
    // Redirect if already logged in
    if ($_SESSION['user']['role'] === 'admin') {
        header("Location: admin_dashboard.php");
    } elseif ($_SESSION['user']['role'] === 'penjual') {
        header("Location: penjual_dashboard.php");
    } else {
        header("Location: index.php");
    }
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = trim($_POST['email']);
    $password = trim($_POST['password']);

    // Auth check for local development and simulation
    $stmt = $pdo->prepare("SELECT * FROM users WHERE email = :email");
    $stmt->execute(['email' => $email]);
    $user = $stmt->fetch();

    if ($user && $user['password'] === $password) {
        $_SESSION['user'] = $user;
        
        if ($user['role'] === 'admin') {
            header("Location: admin_dashboard.php");
        } elseif ($user['role'] === 'penjual') {
            header("Location: penjual_dashboard.php");
        } else {
            header("Location: index.php");
        }
        exit;
    } else {
        $error = 'Email atau password salah. Silakan coba lagi!';
    }
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Login - ThriftifyKu Marketplace</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/font/bootstrap-icons.css">
    <style>
        body {
            font-family: 'Poppins', sans-serif;
            background-color: #f3f6f4;
        }
        .login-card {
            max-width: 450px;
            background: white;
            border: 1px solid #dee2e6;
            border-radius: 8px;
        }
        .btn-thrift {
            background-color: #1e3f20;
            color: #ffffff;
        }
        .btn-thrift:hover {
            background-color: #2d6a4f;
            color: #ffffff;
        }
    </style>
</head>
<body class="d-flex align-items-center justify-content-center min-vh-100 py-4">

    <div class="container d-flex flex-column align-items-center">
        <!-- Logo -->
        <a href="index.php" class="d-flex align-items-center gap-2 mb-4 text-decoration-none">
            <div class="d-flex align-items-center justify-content-center bg-thrift-dark text-white rounded-2" style="width: 40px; height: 40px; font-weight:700; font-size: 1.25rem; background-color: #1e3f20;">
                T
            </div>
            <span class="fw-bold h4 mb-0 text-dark" style="color: #1e3f20 !important;">ThriftifyKu</span>
        </a>

        <!-- Login Form -->
        <div class="login-card p-4 w-100 shadow-sm">
            <h5 class="fw-bold text-center mb-3">Selamat Datang Kembali</h5>
            <p class="text-muted text-center mb-4" style="font-size:0.8rem;">Silakan masuk ke akun ThriftifyKu Anda untuk mulai bertransaksi.</p>

            <?php if ($error !== ''): ?>
                <div class="alert alert-danger text-xs p-2.5 rounded" style="font-size: 0.8rem;"><i class="bi bi-exclamation-triangle"></i> <?= htmlspecialchars($error) ?></div>
            <?php endif; ?>

            <form method="POST" action="login.php">
                <div class="mb-3">
                    <label class="form-label text-xs fw-semibold" style="font-size: 0.8rem;">Email Terdaftar</label>
                    <input type="email" name="email" class="form-control" placeholder="nama@email.com" required>
                </div>
                <div class="mb-3">
                    <label class="form-label text-xs fw-semibold" style="font-size: 0.8rem;">Password</label>
                    <input type="password" name="password" class="form-control" placeholder="••••••••" required>
                </div>

                <button type="submit" class="btn btn-thrift w-100 py-2.5 fw-semibold text-xs rounded-2 mb-3">Masuk Sekarang</button>
            </form>

            <div class="text-center mt-3 pt-3 border-top" style="font-size:0.85rem;">
                <span class="text-muted">Belum punya akun?</span> 
                <a href="register.php" class="text-decoration-none fw-bold" style="color: #2d6a4f;">Daftar Akun Baru</a>
            </div>
        </div>
    </div>

</body>
</html>
