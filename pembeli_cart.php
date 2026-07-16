<?php
require_once 'config.php';

// Check if user is buyer
if (!isset($_SESSION['user']) || $_SESSION['user']['role'] !== 'pembeli') {
    header("Location: login.php");
    exit;
}

$buyer = $_SESSION['user'];
$buyer_id = $buyer['id'];

$error = '';
$success = '';

// Refresh buyer user session data from db
$buyer_stmt = $pdo->prepare("SELECT * FROM users WHERE id = :id");
$buyer_stmt->execute(['id' => $buyer_id]);
$fetched_buyer = $buyer_stmt->fetch();

if ($fetched_buyer && $fetched_buyer['role'] === 'pembeli') {
    $_SESSION['user'] = $fetched_buyer;
    $buyer = $_SESSION['user'];
} else {
    unset($_SESSION['user']);
    header("Location: login.php");
    exit;
}

// Initialize cart if not set
if (!isset($_SESSION['cart'])) {
    $_SESSION['cart'] = [];
}

// 1. Handle Actions
// Remove item
if (isset($_GET['remove_cart_item'])) {
    $remove_id = intval($_GET['remove_cart_item']);
    if (isset($_SESSION['cart'][$remove_id])) {
        unset($_SESSION['cart'][$remove_id]);
        header("Location: pembeli_cart.php?success=Barang+berhasil+dihapus+dari+keranjang");
        exit;
    }
}

// Clear cart
if (isset($_GET['clear_cart'])) {
    $_SESSION['cart'] = [];
    header("Location: pembeli_cart.php?success=Keranjang+berhasil+dikosongkan");
    exit;
}

// Checkout Form submission
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'checkout') {
    $name = trim($_POST['name']);
    $phone = trim($_POST['phone']);
    $address = trim($_POST['address']);
    $payment_method = trim($_POST['payment_method']);

    if (count($_SESSION['cart']) === 0) {
        $error = 'Keranjang Anda kosong.';
    } elseif ($name === '' || $phone === '' || $address === '') {
        $error = 'Harap isi Nama Penerima, Nomor Telepon, dan Alamat Pengiriman.';
    } else {
        // Calculate total
        $total_amount = 0;
        foreach ($_SESSION['cart'] as $item) {
            $total_amount += $item['price'] * $item['quantity'];
        }

        // If paying with balance, check if balance is sufficient
        if ($payment_method === 'Saldo' && $buyer['balance'] < $total_amount) {
            $error = 'Saldo Anda tidak mencukupi untuk melakukan transaksi ini. Saldo saat ini: ' . formatRupiah($buyer['balance']) . '. Anda dapat melakukan pendaftaran ulang dengan akun baru untuk mendapatkan modal simulasi gratis, atau memilih opsi COD!';
        } else {
            try {
                // Begin transaction
                $pdo->beginTransaction();

                // 1. Deduct balance if using Saldo
                if ($payment_method === 'Saldo') {
                    $deduct_stmt = $pdo->prepare("UPDATE users SET balance = balance - :amount WHERE id = :id");
                    $deduct_stmt->execute(['amount' => $total_amount, 'id' => $buyer_id]);
                }

                // 2. Insert into orders table
                $order_status = 'pending'; // Start with pending, sellers can process it
                $insert_order_stmt = $pdo->prepare("
                    INSERT INTO orders (user_id, total_amount, status, payment_method, shipping_address, created_at)
                    VALUES (:user_id, :total_amount, :status, :payment_method, :shipping_address, NOW())
                ");
                $insert_order_stmt->execute([
                    'user_id' => $buyer_id,
                    'total_amount' => $total_amount,
                    'status' => $order_status,
                    'payment_method' => $payment_method,
                    'shipping_address' => "Penerima: $name, Telp: $phone, Alamat: $address"
                ]);
                $order_id = $pdo->lastInsertId();

                // 3. Insert items into order_items and update product status to 'sold'
                $insert_item_stmt = $pdo->prepare("
                    INSERT INTO order_items (order_id, product_id, price, quantity)
                    VALUES (:order_id, :product_id, :price, :quantity)
                ");
                $update_product_stmt = $pdo->prepare("UPDATE products SET status = 'sold' WHERE id = :id");

                foreach ($_SESSION['cart'] as $item) {
                    $insert_item_stmt->execute([
                        'order_id' => $order_id,
                        'product_id' => $item['id'],
                        'price' => $item['price'],
                        'quantity' => $item['quantity']
                    ]);

                    $update_product_stmt->execute(['id' => $item['id']]);
                }

                // Commit Transaction
                $pdo->commit();

                // Clear session cart
                $_SESSION['cart'] = [];

                header("Location: pembeli_orders.php?success=Checkout+Berhasil!+Pesanan+Anda+telah+tercatat+dan+sedang+menunggu+proses+penjual.");
                exit;

            } catch (PDOException $e) {
                $pdo->rollBack();
                $error = 'Gagal memproses Checkout: ' . $e->getMessage();
            }
        }
    }
}

// Calculate total cart price
$cart_total = 0;
foreach ($_SESSION['cart'] as $item) {
    $cart_total += $item['price'] * $item['quantity'];
}

?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Keranjang Belanja - ThriftifyKu</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/font/bootstrap-icons.css">
    <style>
        body {
            font-family: 'Poppins', sans-serif;
            background-color: #f3f6f4;
            color: #1a1a1a;
        }
        .bg-thrift-dark {
            background-color: #1e3f20;
        }
        .text-thrift-accent {
            color: #52b788;
        }
        .btn-thrift {
            background-color: #1e3f20;
            color: white;
        }
        .btn-thrift:hover {
            background-color: #2d6a4f;
            color: white;
        }
    </style>
</head>
<body>

    <!-- Navbar -->
    <nav class="navbar navbar-expand-lg navbar-light bg-white border-bottom py-3 shadow-sm sticky-top">
        <div class="container">
            <a class="navbar-brand d-flex align-items-center gap-2" href="index.php">
                <div class="d-flex align-items-center justify-content-center bg-thrift-dark text-white font-weight-bold rounded-2 text-center" style="width: 35px; height: 35px; font-weight:700;">
                    T
                </div>
                <span class="fw-bold tracking-tight text-thrift-dark" style="color: #1e3f20; font-size:1.15rem;">ThriftifyKu</span>
            </a>

            <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarContent">
                <span class="navbar-toggler-icon"></span>
            </button>

            <div class="collapse navbar-collapse" id="navbarContent">
                <ul class="navbar-nav ms-auto mb-2 mb-lg-0 align-items-center gap-3">
                    <li class="nav-item">
                        <a class="nav-link text-xs font-medium" href="index.php"><i class="bi bi-grid-3x3-gap"></i> Jelajah</a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link active text-xs font-semibold position-relative text-thrift-dark" href="pembeli_cart.php">
                            <i class="bi bi-cart3-fill"></i> Keranjang
                            <?php if (count($_SESSION['cart']) > 0): ?>
                                <span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style="font-size:0.6rem;"><?= count($_SESSION['cart']) ?></span>
                            <?php endif; ?>
                        </a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link text-xs font-medium" href="pembeli_orders.php"><i class="bi bi-bag-check"></i> Pesanan Saya</a>
                    </li>
                    <li class="nav-item ms-lg-2">
                        <div class="d-flex align-items-center gap-2 bg-light p-1.5 rounded-pill px-3 border">
                            <div class="bg-[#2d6a4f] text-white rounded-circle d-flex align-items-center justify-content-center text-xs" style="width:24px; height:24px; font-weight: bold;">
                                <?= strtoupper(substr($buyer['username'], 0, 1)) ?>
                            </div>
                            <span class="fw-semibold text-xs text-dark" style="font-size:0.75rem;"><?= htmlspecialchars(explode(' ', $buyer['username'])[0]) ?></span>
                        </div>
                    </li>
                </ul>
            </div>
        </div>
    </nav>

    <!-- Main Container -->
    <div class="container py-4">
        
        <!-- Messages -->
        <?php if (isset($_GET['success'])): ?>
            <div class="alert alert-success d-flex align-items-center gap-2 alert-dismissible fade show" role="alert" style="font-size: 0.85rem;">
                <i class="bi bi-check-circle-fill"></i>
                <div><?= htmlspecialchars($_GET['success']) ?></div>
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
            </div>
        <?php endif; ?>

        <?php if ($error !== ''): ?>
            <div class="alert alert-danger d-flex align-items-center gap-2 alert-dismissible fade show" role="alert" style="font-size: 0.85rem;">
                <i class="bi bi-exclamation-triangle-fill"></i>
                <div><?= htmlspecialchars($error) ?></div>
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
            </div>
        <?php endif; ?>

        <div class="row g-4">
            
            <!-- Left Side: List of Cart Items -->
            <div class="col-12 col-lg-8">
                <div class="card border border-slate-200 rounded-3 shadow-sm bg-white mb-3">
                    <div class="card-header bg-white d-flex justify-content-between align-items-center py-3">
                        <h5 class="mb-0 fw-bold"><i class="bi bi-cart3"></i> Keranjang Belanja Anda</h5>
                        <?php if (count($_SESSION['cart']) > 0): ?>
                            <a href="pembeli_cart.php?clear_cart=1" class="btn btn-outline-danger btn-sm" onclick="return confirm('Apakah Anda yakin ingin mengosongkan keranjang?')"><i class="bi bi-trash"></i> Kosongkan</a>
                        <?php endif; ?>
                    </div>
                    
                    <div class="card-body p-0">
                        <?php if (count($_SESSION['cart']) === 0): ?>
                            <div class="text-center py-5">
                                <i class="bi bi-cart-x text-muted display-3"></i>
                                <p class="mt-3 fw-semibold text-muted">Keranjang belanja Anda masih kosong</p>
                                <a href="index.php" class="btn btn-thrift btn-sm"><i class="bi bi-search"></i> Mulai Cari Pakaian Preloved</a>
                            </div>
                        <?php else: ?>
                            <div class="list-group list-group-flush">
                                <?php foreach ($_SESSION['cart'] as $id => $item): ?>
                                    <div class="list-group-item p-3">
                                        <div class="row align-items-center g-3">
                                            <div class="col-3 col-md-2">
                                                <img src="<?= htmlspecialchars($item['image']) ?>" class="img-fluid rounded border" style="max-height: 80px; object-fit: cover;" alt="">
                                            </div>
                                            <div class="col-6 col-md-6">
                                                <div class="text-muted text-xs mb-1"><i class="bi bi-shop"></i> Toko: <?= htmlspecialchars($item['seller_name'] ?? 'Penjual') ?></div>
                                                <h6 class="fw-bold text-dark mb-1"><?= htmlspecialchars($item['title']) ?></h6>
                                                <div class="d-flex gap-2 mb-1" style="font-size:0.75rem;">
                                                    <span class="badge bg-secondary">Size: <?= htmlspecialchars($item['size']) ?></span>
                                                    <span class="badge bg-light text-dark border">Kondisi: <?= htmlspecialchars($item['condition']) ?></span>
                                                </div>
                                            </div>
                                            <div class="col-12 col-md-4 text-md-end d-flex flex-row flex-md-column justify-content-between align-items-center">
                                                <div class="fw-bold text-[#1e3f20] h5 mb-2"><?= formatRupiah($item['price']) ?></div>
                                                <a href="pembeli_cart.php?remove_cart_item=<?= $item['id'] ?>" class="btn btn-sm btn-outline-danger" title="Hapus"><i class="bi bi-trash"></i> Hapus</a>
                                            </div>
                                        </div>
                                    </div>
                                <?php endforeach; ?>
                            </div>
                        <?php endif; ?>
                    </div>
                </div>
            </div>

            <!-- Right Side: Checkout Form & Total -->
            <?php if (count($_SESSION['cart']) > 0): ?>
                <div class="col-12 col-lg-4">
                    <!-- Billing Summary -->
                    <div class="card border border-slate-200 rounded-3 shadow-sm bg-white mb-3">
                        <div class="card-header bg-white py-3">
                            <h5 class="mb-0 fw-bold">Ringkasan Pesanan</h5>
                        </div>
                        <div class="card-body">
                            <div class="d-flex justify-content-between mb-2">
                                <span class="text-muted">Total Barang:</span>
                                <strong><?= count($_SESSION['cart']) ?> Pakaian</strong>
                            </div>
                            <div class="d-flex justify-content-between mb-2">
                                <span class="text-muted">Subtotal:</span>
                                <strong><?= formatRupiah($cart_total) ?></strong>
                            </div>
                            <div class="d-flex justify-content-between mb-3">
                                <span class="text-muted">Biaya Kirim:</span>
                                <strong class="text-success">Gratis Ongkir (Simulasi)</strong>
                            </div>
                            <hr>
                            <div class="d-flex justify-content-between align-items-center mb-3">
                                <h6 class="fw-bold mb-0">Total Pembayaran:</h6>
                                <h4 class="fw-extrabold text-[#1e3f20] mb-0"><?= formatRupiah($cart_total) ?></h4>
                            </div>
                        </div>
                    </div>

                    <!-- Checkout Form -->
                    <div class="card border border-slate-200 rounded-3 shadow-sm bg-white">
                        <div class="card-header bg-white py-3">
                            <h5 class="mb-0 fw-bold"><i class="bi bi-truck"></i> Informasi Pengiriman</h5>
                        </div>
                        <div class="card-body">
                            <form method="POST" action="pembeli_cart.php">
                                <input type="hidden" name="action" value="checkout">

                                <div class="mb-2">
                                    <label class="form-label text-xs fw-semibold" style="font-size:0.75rem;">Nama Lengkap Penerima <span class="text-danger">*</span></label>
                                    <input type="text" name="name" class="form-control form-control-sm" value="<?= htmlspecialchars($buyer['username']) ?>" required>
                                </div>

                                <div class="mb-2">
                                    <label class="form-label text-xs fw-semibold" style="font-size:0.75rem;">Nomor Telepon Penerima <span class="text-danger">*</span></label>
                                    <input type="tel" name="phone" class="form-control form-control-sm" value="<?= htmlspecialchars($buyer['phone'] ?? '') ?>" required>
                                </div>

                                <div class="mb-3">
                                    <label class="form-label text-xs fw-semibold" style="font-size:0.75rem;">Alamat Pengiriman <span class="text-danger">*</span></label>
                                    <textarea name="address" class="form-control form-control-sm" rows="2" required><?= htmlspecialchars($buyer['address'] ?? '') ?></textarea>
                                </div>

                                <div class="mb-4">
                                    <label class="form-label text-xs fw-semibold mb-2" style="font-size:0.75rem;">Metode Pembayaran <span class="text-danger">*</span></label>
                                    <div class="d-flex gap-3">
                                        <div class="form-check">
                                            <input class="form-check-input" type="radio" name="payment_method" id="pay-saldo" value="Saldo" checked>
                                            <label class="form-check-label text-xs" for="pay-saldo">
                                                💳 Saldo (<?= formatRupiah($buyer['balance']) ?>)
                                            </label>
                                        </div>
                                        <div class="form-check">
                                            <input class="form-check-input" type="radio" name="payment_method" id="pay-cod" value="COD">
                                            <label class="form-check-label text-xs" for="pay-cod">
                                                📦 COD (Bayar di Tempat)
                                            </label>
                                        </div>
                                    </div>
                                </div>

                                <button type="submit" class="btn btn-thrift w-100 py-2.5 fw-bold"><i class="bi bi-shield-check"></i> Bayar & Buat Pesanan</button>
                            </form>
                        </div>
                    </div>
                </div>
            <?php endif; ?>

        </div>
    </div>

    <!-- Footer -->
    <footer class="bg-thrift-dark text-white py-5 mt-5 border-top">
        <div class="container text-center text-md-start">
            <div class="row">
                <div class="col-md-6 mb-3 mb-md-0">
                    <h5 class="fw-bold text-thrift-accent">ThriftifyKu Indonesia</h5>
                    <p class="text-secondary" style="font-size: 0.8rem; color:#cbd5e1 !important;">Marketplace pakaian bekas terbaik yang mengutamakan kelestarian alam dan kualitas produk terbaik.</p>
                </div>
                <div class="col-md-6 text-md-end">
                    <p class="text-secondary mb-0" style="font-size:0.8rem;">&copy; 2026 ThriftifyKu. Made for academic & business needs.</p>
                </div>
            </div>
        </div>
    </footer>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>
