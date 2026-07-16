<?php
require_once 'config.php';

$error = '';
$success = '';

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
    $username = trim($_POST['username']);
    $email = trim($_POST['email']);
    $password = trim($_POST['password']);
    $role = trim($_POST['role']);
    
    // Optional / Conditional fields
    $store_name = isset($_POST['store_name']) ? trim($_POST['store_name']) : null;
    $store_desc = isset($_POST['store_desc']) ? trim($_POST['store_desc']) : null;
    $phone = isset($_POST['phone']) ? trim($_POST['phone']) : null;
    $address = isset($_POST['address']) ? trim($_POST['address']) : null;

    if ($username === '' || $email === '' || $password === '' || $role === '') {
        $error = 'Nama, Email, Password, dan Peran (Role) wajib diisi.';
    } else {
        // Check if email already exists
        $stmt = $pdo->prepare("SELECT id FROM users WHERE email = :email");
        $stmt->execute(['email' => $email]);
        if ($stmt->fetch()) {
            $error = 'Email sudah terdaftar. Silakan gunakan email lain atau login!';
        } else {
            // Validation for seller
            if ($role === 'penjual' && $store_name === '') {
                $error = 'Untuk pendaftaran Penjual, Nama Toko wajib diisi.';
            } else {
                // Determine starting balance: Pembeli gets Rp 1.000.000 for easy checkout simulation!
                $balance = ($role === 'pembeli') ? 1000000 : 0;
                $store_logo = ($role === 'penjual') ? 'https://images.unsplash.com/photo-1479064555552-3ef4979f8908?w=150&auto=format&fit=crop&q=60' : null;

                try {
                    $insert_stmt = $pdo->prepare("
                        INSERT INTO users (username, email, password, role, store_name, store_desc, store_logo, balance, phone, address)
                        VALUES (:username, :email, :password, :role, :store_name, :store_desc, :store_logo, :balance, :phone, :address)
                    ");
                    
                    $insert_stmt->execute([
                        'username' => $username,
                        'email' => $email,
                        'password' => $password,
                        'role' => $role,
                        'store_name' => ($role === 'penjual') ? $store_name : null,
                        'store_desc' => ($role === 'penjual') ? $store_desc : null,
                        'store_logo' => $store_logo,
                        'balance' => $balance,
                        'phone' => ($phone !== '') ? $phone : null,
                        'address' => ($address !== '') ? $address : null
                    ]);

                    // Automatically fetch user and set session
                    $login_stmt = $pdo->prepare("SELECT * FROM users WHERE email = :email");
                    $login_stmt->execute(['email' => $email]);
                    $new_user = $login_stmt->fetch();

                    if ($new_user) {
                        $_SESSION['user'] = $new_user;
                        $success = 'Pendaftaran Berhasil! Mengalihkan...';
                        
                        // Redirect after 1.5 seconds
                        if ($role === 'admin') {
                            header("refresh:1.5;url=admin_dashboard.php");
                        } elseif ($role === 'penjual') {
                            header("refresh:1.5;url=penjual_dashboard.php");
                        } else {
                            header("refresh:1.5;url=index.php");
                        }
                    }
                } catch (PDOException $e) {
                    $error = 'Gagal menyimpan data: ' . $e->getMessage();
                }
            }
        }
    }
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Pendaftaran Akun - ThriftifyKu</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/font/bootstrap-icons.css">
    <style>
        body {
            font-family: 'Poppins', sans-serif;
            background-color: #f3f6f4;
        }
        .register-card {
            max-width: 500px;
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
<body class="d-flex align-items-center justify-content-center min-vh-100 py-5">

    <div class="container d-flex flex-column align-items-center">
        <!-- Logo -->
        <a href="index.php" class="d-flex align-items-center gap-2 mb-4 text-decoration-none">
            <div class="d-flex align-items-center justify-content-center text-white rounded-2" style="width: 40px; height: 40px; font-weight:700; font-size: 1.25rem; background-color: #1e3f20;">
                T
            </div>
            <span class="fw-bold h4 mb-0 text-dark" style="color: #1e3f20 !important;">ThriftifyKu</span>
        </a>

        <!-- Register Form -->
        <div class="register-card p-4 w-100 shadow-sm">
            <h5 class="fw-bold text-center mb-1">Daftar Akun Baru</h5>
            <p class="text-muted text-center mb-4" style="font-size:0.8rem;">Bergabung dengan komunitas pakaian preloved ThriftifyKu.</p>

            <?php if ($error !== ''): ?>
                <div class="alert alert-danger p-2.5 rounded" style="font-size: 0.8rem;"><i class="bi bi-exclamation-triangle"></i> <?= htmlspecialchars($error) ?></div>
            <?php endif; ?>

            <?php if ($success !== ''): ?>
                <div class="alert alert-success p-2.5 rounded" style="font-size: 0.8rem;"><i class="bi bi-check-circle"></i> <?= htmlspecialchars($success) ?></div>
            <?php endif; ?>

            <form method="POST" action="register.php">
                <div class="mb-3">
                    <label class="form-label text-xs fw-semibold" style="font-size: 0.8rem;">Nama Lengkap <span class="text-danger">*</span></label>
                    <input type="text" name="username" class="form-control" placeholder="Contoh: Yanu Pratama" required>
                </div>
                
                <div class="mb-3">
                    <label class="form-label text-xs fw-semibold" style="font-size: 0.8rem;">Email Terdaftar <span class="text-danger">*</span></label>
                    <input type="email" name="email" class="form-control" placeholder="nama@email.com" required>
                </div>

                <div class="mb-3">
                    <label class="form-label text-xs fw-semibold" style="font-size: 0.8rem;">Password <span class="text-danger">*</span></label>
                    <input type="password" name="password" class="form-control" placeholder="Minimal 6 karakter" required>
                </div>

                <div class="mb-3">
                    <label class="form-label text-xs fw-semibold" style="font-size: 0.8rem;">Daftar Sebagai <span class="text-danger">*</span></label>
                    <select name="role" id="roleSelect" class="form-select" onchange="toggleSellerFields()" required>
                        <option value="pembeli" selected>🛍️ Pembeli (Buyer)</option>
                        <option value="penjual">🏪 Penjual (Seller)</option>
                        <option value="admin">🛡️ Admin (Control Panel)</option>
                    </select>
                </div>

                <!-- Conditional Seller Fields -->
                <div id="sellerFields" class="p-3 bg-light rounded border mb-3" style="display: none;">
                    <div class="mb-2">
                        <label class="form-label text-xs fw-semibold" style="font-size: 0.8rem;">Nama Toko <span class="text-danger">*</span></label>
                        <input type="text" name="store_name" id="store_name" class="form-control" placeholder="Contoh: Retro Vintage Corner">
                    </div>
                    <div class="mb-0">
                        <label class="form-label text-xs fw-semibold" style="font-size: 0.8rem;">Deskripsi Toko</label>
                        <textarea name="store_desc" class="form-control" rows="2" placeholder="Menjual kemeja, celana, jaket preloved pekat..."></textarea>
                    </div>
                </div>

                <!-- Address & Phone (Only for Buyer & Seller) -->
                <div id="commonFields">
                    <div class="mb-3">
                        <label class="form-label text-xs fw-semibold" style="font-size: 0.8rem;">Nomor Telepon</label>
                        <input type="tel" name="phone" class="form-control" placeholder="Contoh: 08123456789">
                    </div>

                    <div class="mb-3">
                        <label class="form-label text-xs fw-semibold" style="font-size: 0.8rem;">Alamat Lengkap Pengiriman</label>
                        <textarea name="address" class="form-control" rows="2" placeholder="Jl. Merdeka No. 12, Sleman, Yogyakarta"></textarea>
                    </div>
                </div>

                <button type="submit" class="btn btn-thrift w-100 py-2.5 fw-semibold text-xs rounded-2 mb-3">Daftar Akun Baru</button>
            </form>

            <div class="text-center mt-3 pt-3 border-top" style="font-size:0.85rem;">
                <span class="text-muted">Sudah punya akun?</span> 
                <a href="login.php" class="text-decoration-none fw-bold" style="color: #2d6a4f;">Masuk di sini</a>
            </div>
        </div>
    </div>

    <script>
        function toggleSellerFields() {
            var role = document.getElementById('roleSelect').value;
            var sellerFields = document.getElementById('sellerFields');
            var commonFields = document.getElementById('commonFields');
            var storeNameInput = document.getElementById('store_name');

            if (role === 'penjual') {
                sellerFields.style.display = 'block';
                commonFields.style.display = 'block';
                storeNameInput.setAttribute('required', 'required');
            } else if (role === 'admin') {
                sellerFields.style.display = 'none';
                commonFields.style.display = 'none';
                storeNameInput.removeAttribute('required');
            } else {
                sellerFields.style.display = 'none';
                commonFields.style.display = 'block';
                storeNameInput.removeAttribute('required');
            }
        }
        
        // Trigger on load
        toggleSellerFields();
    </script>
</body>
</html>
