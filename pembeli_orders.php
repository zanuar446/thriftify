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

// Refresh session buyer data from db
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

// 1. Handle Order Cancellation
if (isset($_GET['cancel_order'])) {
    $order_id = intval($_GET['cancel_order']);

    try {
        // Fetch order detail to confirm ownership & status is 'pending'
        $order_stmt = $pdo->prepare("SELECT * FROM orders WHERE id = :id AND user_id = :user_id");
        $order_stmt->execute(['id' => $order_id, 'user_id' => $buyer_id]);
        $ord = $order_stmt->fetch();

        if ($ord) {
            if ($ord['status'] === 'pending') {
                $pdo->beginTransaction();

                // a. Set order status to 'dibatalkan'
                $cancel_stmt = $pdo->prepare("UPDATE orders SET status = 'dibatalkan' WHERE id = :id");
                $cancel_stmt->execute(['id' => $order_id]);

                // b. Revert product statuses back to 'active'
                $items_stmt = $pdo->prepare("SELECT product_id FROM order_items WHERE order_id = :order_id");
                $items_stmt->execute(['order_id' => $order_id]);
                $items = $items_stmt->fetchAll();

                $reactivate_stmt = $pdo->prepare("UPDATE products SET status = 'active' WHERE id = :id");
                foreach ($items as $item) {
                    $reactivate_stmt->execute(['id' => $item['product_id']]);
                }

                // c. Refund buyer balance if paid via Saldo
                if ($ord['payment_method'] === 'Saldo') {
                    $refund_stmt = $pdo->prepare("UPDATE users SET balance = balance + :amount WHERE id = :id");
                    $refund_stmt->execute(['amount' => $ord['total_amount'], 'id' => $buyer_id]);
                }

                $pdo->commit();
                header("Location: pembeli_orders.php?success=Pesanan+Anda+berhasil+dibatalkan+dan+dana+telah+dikembalikan.");
                exit;
            } else {
                $error = 'Pesanan tidak dapat dibatalkan karena sudah diproses atau dikirim oleh penjual.';
            }
        } else {
            $error = 'Pesanan tidak ditemukan.';
        }
    } catch (PDOException $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        $error = 'Gagal membatalkan pesanan: ' . $e->getMessage();
    }
}

// 2. Fetch Buyer's Orders
$orders_stmt = $pdo->prepare("
    SELECT o.*, 
           (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) as total_items
    FROM orders o
    WHERE o.user_id = :user_id
    ORDER BY o.id DESC
");
$orders_stmt->execute(['user_id' => $buyer_id]);
$orders = $orders_stmt->fetchAll();

// For each order, fetch items with product detail and store names
$order_items_cache = [];
foreach ($orders as $o) {
    $items_stmt = $pdo->prepare("
        SELECT oi.*, p.title, p.image, p.size, p.condition, u.store_name 
        FROM order_items oi
        JOIN products p ON oi.product_id = p.id
        JOIN users u ON p.seller_id = u.id
        WHERE oi.order_id = :order_id
    ");
    $items_stmt->execute(['order_id' => $o['id']]);
    $order_items_cache[$o['id']] = $items_stmt->fetchAll();
}

?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Pesanan Saya - ThriftifyKu</title>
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
                        <a class="nav-link text-xs font-medium position-relative" href="pembeli_cart.php">
                            <i class="bi bi-cart3"></i> Keranjang
                            <?php if (isset($_SESSION['cart']) && count($_SESSION['cart']) > 0): ?>
                                <span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style="font-size:0.6rem;"><?= count($_SESSION['cart']) ?></span>
                            <?php endif; ?>
                        </a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link active text-xs font-semibold text-thrift-dark" href="pembeli_orders.php"><i class="bi bi-bag-check-fill"></i> Pesanan Saya</a>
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
        <div class="d-flex justify-content-between align-items-center mb-4">
            <div>
                <h3 class="fw-bold mb-1" style="color: #1e3f20;">Riwayat Pesanan Anda</h3>
                <p class="text-muted text-xs mb-0">Pantau status pengiriman pakaian preloved impian Anda.</p>
            </div>
            <div class="bg-white p-2 rounded-3 border d-flex align-items-center gap-2">
                <i class="bi bi-wallet2 text-success"></i>
                <span class="text-xs text-muted">Saldo Dompet: <strong class="text-dark"><?= formatRupiah($buyer['balance']) ?></strong></span>
            </div>
        </div>

        <!-- Success / Error Messages -->
        <?php if (isset($_GET['success'])): ?>
            <div class="alert alert-success d-flex align-items-center gap-2 alert-dismissible fade show shadow-sm" role="alert" style="font-size: 0.85rem;">
                <i class="bi bi-check-circle-fill"></i>
                <div><?= htmlspecialchars($_GET['success']) ?></div>
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
            </div>
        <?php endif; ?>

        <?php if ($error !== ''): ?>
            <div class="alert alert-danger d-flex align-items-center gap-2 alert-dismissible fade show shadow-sm" role="alert" style="font-size: 0.85rem;">
                <i class="bi bi-exclamation-triangle-fill"></i>
                <div><?= htmlspecialchars($error) ?></div>
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
            </div>
        <?php endif; ?>

        <!-- Orders Stack -->
        <?php if (count($orders) === 0): ?>
            <div class="text-center py-5 bg-white border rounded-3 shadow-sm">
                <i class="bi bi-bag-x text-muted display-3"></i>
                <h5 class="fw-bold text-muted mt-3">Belum ada pesanan terdaftar</h5>
                <p class="text-muted text-xs">Ayo telusuri toko dan temukan gaya vintage impianmu hari ini!</p>
                <a href="index.php" class="btn btn-thrift btn-sm px-4 mt-2"><i class="bi bi-grid-3x3-gap"></i> Belanja Sekarang</a>
            </div>
        <?php else: ?>
            <div class="row g-3">
                <?php foreach ($orders as $o): ?>
                    <div class="col-12">
                        <div class="card border border-slate-200 rounded-3 shadow-sm bg-white overflow-hidden">
                            <!-- Order Header -->
                            <div class="card-header bg-light py-3 px-4 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 border-bottom">
                                <div class="d-flex align-items-center gap-3">
                                    <div>
                                        <div class="text-xs text-muted">ID Transaksi</div>
                                        <strong class="font-monospace text-xs text-dark">#<?= $o['id'] ?></strong>
                                    </div>
                                    <div class="border-start ps-3">
                                        <div class="text-xs text-muted">Tanggal Pembelian</div>
                                        <strong class="text-xs text-dark"><?= date('d M Y - H:i', strtotime($o['created_at'])) ?> WIB</strong>
                                    </div>
                                    <div class="border-start ps-3">
                                        <div class="text-xs text-muted">Metode</div>
                                        <span class="badge bg-secondary-subtle text-dark" style="font-size:0.65rem;"><?= htmlspecialchars($o['payment_method']) ?></span>
                                    </div>
                                </div>
                                <div>
                                    <?php
                                    $st = $o['status'];
                                    $badge_class = 'bg-warning';
                                    $status_desc = 'Menunggu Konfirmasi Penjual';
                                    
                                    if ($st === 'diproses') {
                                        $badge_class = 'bg-info';
                                        $status_desc = 'Sedang Disiapkan & Dipacking';
                                    } elseif ($st === 'dikirim') {
                                        $badge_class = 'bg-primary';
                                        $status_desc = 'Dalam Perjalanan Kurir';
                                    } elseif ($st === 'selesai') {
                                        $badge_class = 'bg-success';
                                        $status_desc = 'Paket Selesai / Diterima';
                                    } elseif ($st === 'dibatalkan') {
                                        $badge_class = 'bg-danger';
                                        $status_desc = 'Pesanan Dibatalkan';
                                    }
                                    ?>
                                    <span class="badge <?= $badge_class ?> px-3 py-1.5 rounded-pill" style="font-size:0.7rem;">
                                        <i class="bi bi-dot"></i> <?= $status_desc ?>
                                    </span>
                                </div>
                            </div>

                            <!-- Order Body (Items) -->
                            <div class="card-body p-0">
                                <div class="list-group list-group-flush">
                                    <?php foreach ($order_items_cache[$o['id']] as $item): ?>
                                        <div class="list-group-item p-3 px-4">
                                            <div class="row align-items-center g-3">
                                                <div class="col-3 col-md-1">
                                                    <img src="<?= htmlspecialchars($item['image']) ?>" class="img-fluid rounded border object-fit-cover" style="height: 60px; width:60px;" alt="">
                                                </div>
                                                <div class="col-6 col-md-8">
                                                    <div class="text-muted text-xs mb-1"><i class="bi bi-shop"></i> Toko: <?= htmlspecialchars($item['store_name']) ?></div>
                                                    <h6 class="fw-semibold text-dark mb-1"><?= htmlspecialchars($item['title']) ?></h6>
                                                    <div class="d-flex gap-2" style="font-size: 0.7rem;">
                                                        <span class="badge bg-light text-muted border">Size: <?= htmlspecialchars($item['size']) ?></span>
                                                        <span class="badge bg-light text-muted border">Kondisi: <?= htmlspecialchars($item['condition']) ?></span>
                                                    </div>
                                                </div>
                                                <div class="col-3 col-md-3 text-end">
                                                    <div class="fw-bold text-dark"><?= formatRupiah($item['price']) ?></div>
                                                    <div class="text-muted text-xs">Qty: 1</div>
                                                </div>
                                            </div>
                                        </div>
                                    <?php endforeach; ?>
                                </div>
                            </div>

                            <!-- Order Footer -->
                            <div class="card-footer bg-white py-3 px-4 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 border-top">
                                <div>
                                    <div class="text-muted text-xs"><i class="bi bi-geo-alt"></i> Alamat Pengiriman:</div>
                                    <div class="text-dark fw-medium text-xs mt-0.5" style="font-size: 0.8rem;"><?= htmlspecialchars($o['shipping_address']) ?></div>
                                </div>
                                <div class="d-flex align-items-center gap-3">
                                    <div class="text-md-end">
                                        <span class="text-muted text-xs">Total Pembayaran:</span>
                                        <h5 class="fw-bold mb-0 text-[#1e3f20]"><?= formatRupiah($o['total_amount']) ?></h5>
                                    </div>
                                    <?php if ($o['status'] === 'pending'): ?>
                                        <a href="pembeli_orders.php?cancel_order=<?= $o['id'] ?>" class="btn btn-outline-danger btn-sm py-1.5 px-3" onclick="return confirm('Apakah Anda yakin ingin membatalkan pesanan ini?')"><i class="bi bi-x-circle"></i> Batalkan</a>
                                    <?php endif; ?>
                                </div>
                            </div>

                        </div>
                    </div>
                <?php endforeach; ?>
            </div>
        <?php endif; ?>

    </div>

    <!-- Footer -->
    <footer class="bg-thrift-dark text-white py-5 mt-5 border-top border-secondary">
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
