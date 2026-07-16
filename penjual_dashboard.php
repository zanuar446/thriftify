<?php
require_once 'config.php';

// Check if user is seller
if (!isset($_SESSION['user']) || $_SESSION['user']['role'] !== 'penjual') {
    header("Location: login.php");
    exit;
}

$seller = $_SESSION['user'];
$seller_id = $seller['id'];

$error = '';
$success = '';

// Refresh seller user session data from db
$seller_stmt = $pdo->prepare("SELECT * FROM users WHERE id = :id");
$seller_stmt->execute(['id' => $seller_id]);
$fetched_seller = $seller_stmt->fetch();

if ($fetched_seller && $fetched_seller['role'] === 'penjual') {
    $_SESSION['user'] = $fetched_seller;
    $seller = $_SESSION['user'];
} else {
    unset($_SESSION['user']);
    header("Location: login.php");
    exit;
}

// 1. Handle POST Actions
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = isset($_POST['action']) ? trim($_POST['action']) : '';

    if ($action === 'add_product') {
        $title = trim($_POST['title']);
        $category_slug = trim($_POST['category_slug']);
        $price = intval($_POST['price']);
        $size = trim($_POST['size']);
        $condition = trim($_POST['condition']);
        $description = trim($_POST['description']);
        $image = trim($_POST['image']);

        // Default beautiful mockup images if left empty
        if ($image === '') {
            $image = 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400&auto=format&fit=crop&q=80';
        }

        if ($title === '' || $category_slug === '' || $price <= 0 || $size === '' || $condition === '') {
            $error = 'Harap isi semua kolom wajib dengan benar.';
        } else {
            try {
                $insert_stmt = $pdo->prepare("
                    INSERT INTO products (seller_id, category_slug, title, price, size, `condition`, description, image, status)
                    VALUES (:seller_id, :category_slug, :title, :price, :size, :condition, :description, :image, 'active')
                ");
                $insert_stmt->execute([
                    'seller_id' => $seller_id,
                    'category_slug' => $category_slug,
                    'title' => $title,
                    'price' => $price,
                    'size' => $size,
                    'condition' => $condition,
                    'description' => $description,
                    'image' => $image
                ]);
                $success = 'Produk preloved baru berhasil diposting!';
            } catch (PDOException $e) {
                $error = 'Gagal menambah produk: ' . $e->getMessage();
            }
        }
    }

    elseif ($action === 'edit_product') {
        $product_id = intval($_POST['product_id']);
        $title = trim($_POST['title']);
        $category_slug = trim($_POST['category_slug']);
        $price = intval($_POST['price']);
        $size = trim($_POST['size']);
        $condition = trim($_POST['condition']);
        $description = trim($_POST['description']);
        $image = trim($_POST['image']);

        if ($title === '' || $category_slug === '' || $price <= 0 || $size === '' || $condition === '') {
            $error = 'Harap isi semua kolom wajib dengan benar.';
        } else {
            try {
                $update_stmt = $pdo->prepare("
                    UPDATE products 
                    SET title = :title, category_slug = :category_slug, price = :price, size = :size, 
                        `condition` = :condition, description = :description, image = :image
                    WHERE id = :id AND seller_id = :seller_id
                ");
                $update_stmt->execute([
                    'title' => $title,
                    'category_slug' => $category_slug,
                    'price' => $price,
                    'size' => $size,
                    'condition' => $condition,
                    'description' => $description,
                    'image' => $image,
                    'id' => $product_id,
                    'seller_id' => $seller_id
                ]);
                $success = 'Detail produk berhasil diperbarui!';
            } catch (PDOException $e) {
                $error = 'Gagal memperbarui produk: ' . $e->getMessage();
            }
        }
    }

    elseif ($action === 'update_order_status') {
        $order_id = intval($_POST['order_id']);
        $new_status = trim($_POST['status']);

        try {
            // Update order status
            $status_stmt = $pdo->prepare("UPDATE orders SET status = :status WHERE id = :id");
            $status_stmt->execute(['status' => $new_status, 'id' => $order_id]);

            // If status is 'selesai', add funds (minus platform fee) to seller's balance and platform fee to admin
            if ($new_status === 'selesai') {
                // Get order total to add to seller balance
                $total_stmt = $pdo->prepare("SELECT total_amount FROM orders WHERE id = :id");
                $total_stmt->execute(['id' => $order_id]);
                $ord = $total_stmt->fetch();
                if ($ord) {
                    $total_amount = $ord['total_amount'];
                    $commission = round($total_amount * 0.05); // 5% platform fee
                    $seller_net = $total_amount - $commission; // 95% seller net

                    // Update seller balance
                    $add_bal_stmt = $pdo->prepare("UPDATE users SET balance = balance + :amount WHERE id = :seller_id");
                    $add_bal_stmt->execute(['amount' => $seller_net, 'seller_id' => $seller_id]);

                    // Update admin balance
                    $admin_stmt = $pdo->query("SELECT id FROM users WHERE role = 'admin' LIMIT 1");
                    $admin_user = $admin_stmt->fetch();
                    if ($admin_user) {
                        $add_admin_bal_stmt = $pdo->prepare("UPDATE users SET balance = balance + :amount WHERE id = :admin_id");
                        $add_admin_bal_stmt->execute(['amount' => $commission, 'admin_id' => $admin_user['id']]);
                    }
                }
            }
            $success = 'Status pesanan berhasil diperbarui!';
        } catch (PDOException $e) {
            $error = 'Gagal memperbarui status pesanan: ' . $e->getMessage();
        }
    }

    elseif ($action === 'update_profile') {
        $store_name = trim($_POST['store_name']);
        $store_desc = trim($_POST['store_desc']);
        $phone = trim($_POST['phone']);
        $address = trim($_POST['address']);

        if ($store_name === '') {
            $error = 'Nama Toko wajib diisi.';
        } else {
            try {
                $profile_stmt = $pdo->prepare("
                    UPDATE users 
                    SET store_name = :store_name, store_desc = :store_desc, phone = :phone, address = :address
                    WHERE id = :id
                ");
                $profile_stmt->execute([
                    'store_name' => $store_name,
                    'store_desc' => $store_desc,
                    'phone' => $phone,
                    'address' => $address,
                    'id' => $seller_id
                ]);
                $success = 'Profil toko Anda berhasil disimpan!';
            } catch (PDOException $e) {
                $error = 'Gagal memperbarui profil: ' . $e->getMessage();
            }
        }
    }
}

// 2. Handle GET Actions
if (isset($_GET['delete_product'])) {
    $prod_id = intval($_GET['delete_product']);
    try {
        $del_stmt = $pdo->prepare("DELETE FROM products WHERE id = :id AND seller_id = :seller_id");
        $del_stmt->execute(['id' => $prod_id, 'seller_id' => $seller_id]);
        $success = 'Produk berhasil dihapus!';
    } catch (PDOException $e) {
        $error = 'Gagal menghapus produk: ' . $e->getMessage();
    }
}

// 3. Fetch Data for Dashboard
// Fetch categories for forms
$cat_stmt = $pdo->query("SELECT * FROM categories");
$categories = $cat_stmt->fetchAll();

// Fetch seller's products
$prod_stmt = $pdo->prepare("SELECT * FROM products WHERE seller_id = :seller_id ORDER BY id DESC");
$prod_stmt->execute(['seller_id' => $seller_id]);
$products = $prod_stmt->fetchAll();

// Count active & sold products
$active_count = 0;
$sold_count = 0;
foreach ($products as $p) {
    if ($p['status'] === 'active') $active_count++;
    else $sold_count++;
}

// Fetch seller's incoming orders
// Any order that contains item belonging to this seller
$orders_stmt = $pdo->prepare("
    SELECT DISTINCT o.*, u.username as buyer_name, u.email as buyer_email
    FROM orders o
    JOIN order_items oi ON o.id = oi.order_id
    JOIN products p ON oi.product_id = p.id
    JOIN users u ON o.user_id = u.id
    WHERE p.seller_id = :seller_id
    ORDER BY o.id DESC
");
$orders_stmt->execute(['seller_id' => $seller_id]);
$orders = $orders_stmt->fetchAll();

// Calculate total revenue from 'selesai' orders
$revenue = 0;
$rev_stmt = $pdo->prepare("
    SELECT SUM(o.total_amount) as total
    FROM orders o
    JOIN order_items oi ON o.id = oi.order_id
    JOIN products p ON oi.product_id = p.id
    WHERE p.seller_id = :seller_id AND o.status = 'selesai'
");
$rev_stmt->execute(['seller_id' => $seller_id]);
$rev_res = $rev_stmt->fetch();
if ($rev_res && $rev_res['total']) {
    $revenue = $rev_res['total'];
}

?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard Penjual - ThriftifyKu</title>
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
        .sidebar {
            background-color: #112512;
            min-height: 100vh;
            color: #ecf0f1;
        }
        .sidebar .nav-link {
            color: #a3b899;
            font-size: 0.9rem;
            border-radius: 6px;
            margin-bottom: 5px;
            transition: all 0.2s;
        }
        .sidebar .nav-link.active, .sidebar .nav-link:hover {
            background-color: #1e3f20;
            color: #ffffff;
        }
        .stats-card {
            background: white;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            padding: 1.5rem;
            box-shadow: 0 1px 3px rgba(0,0,0,0.05);
        }
        .product-img-mini {
            width: 50px;
            height: 50px;
            object-fit: cover;
            border-radius: 6px;
        }
    </style>
</head>
<body>

    <div class="container-fluid">
        <div class="row">
            <!-- Sidebar Navigation -->
            <nav class="col-md-3 col-lg-2 d-md-block sidebar collapse p-3">
                <div class="d-flex align-items-center gap-2 mb-4 mt-2 px-2">
                    <div class="d-flex align-items-center justify-content-center bg-thrift-dark text-white rounded-2" style="width: 35px; height: 35px; font-weight:700;">
                        T
                    </div>
                    <span class="fw-bold h5 mb-0 text-white">ThriftifyKu</span>
                </div>

                <ul class="nav flex-column mb-auto">
                    <li>
                        <a href="index.php" class="nav-link">
                            <i class="bi bi-house-door me-2"></i> Jelajah Toko
                        </a>
                    </li>
                    <li>
                        <a href="#dashboard" class="nav-link active" data-bs-toggle="tab" data-bs-target="#tab-dashboard">
                            <i class="bi bi-speedometer2 me-2"></i> Ringkasan
                        </a>
                    </li>
                    <li>
                        <a href="#products" class="nav-link" data-bs-toggle="tab" data-bs-target="#tab-products">
                            <i class="bi bi-box-seam me-2"></i> Produk Saya
                        </a>
                    </li>
                    <li>
                        <a href="#orders" class="nav-link" data-bs-toggle="tab" data-bs-target="#tab-orders">
                            <i class="bi bi-receipt me-2"></i> Pesanan Masuk
                        </a>
                    </li>
                    <li>
                        <a href="#profile" class="nav-link" data-bs-toggle="tab" data-bs-target="#tab-profile">
                            <i class="bi bi-gear me-2"></i> Pengaturan Toko
                        </a>
                    </li>
                </ul>

                <hr class="text-secondary my-4">

                <div class="p-2 bg-dark rounded text-xs mb-3">
                    <div style="font-size: 0.75rem; color:#a3b899;">Penjual aktif:</div>
                    <div class="fw-bold text-white text-truncate" style="font-size: 0.8rem;"><?= htmlspecialchars($seller['username']) ?></div>
                    <div class="text-white mt-1 font-monospace" style="font-size: 0.75rem;"><i class="bi bi-wallet2"></i> <?= formatRupiah($seller['balance']) ?></div>
                </div>

                <a href="logout.php" class="btn btn-outline-danger w-100 btn-sm"><i class="bi bi-box-arrow-left"></i> Keluar</a>
            </nav>

            <!-- Main Content Section -->
            <main class="col-md-9 ms-sm-auto col-lg-10 px-md-4 py-4">
                
                <!-- Success / Error messages -->
                <?php if ($success !== ''): ?>
                    <div class="alert alert-success alert-dismissible fade show shadow-sm" role="alert">
                        <i class="bi bi-check-circle-fill me-2"></i> <?= htmlspecialchars($success) ?>
                        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                    </div>
                <?php endif; ?>

                <?php if ($error !== ''): ?>
                    <div class="alert alert-danger alert-dismissible fade show shadow-sm" role="alert">
                        <i class="bi bi-exclamation-triangle-fill me-2"></i> <?= htmlspecialchars($error) ?>
                        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                    </div>
                <?php endif; ?>

                <!-- Tab Content -->
                <div class="tab-content" id="myTabContent">
                    
                    <!-- TAB 1: DASHBOARD OVERVIEW -->
                    <div class="tab-pane fade show active" id="tab-dashboard" role="tabpanel">
                        <div class="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center pt-2 pb-2 mb-4 border-bottom">
                            <h2 class="h3 fw-bold">Ringkasan Toko: <?= htmlspecialchars($seller['store_name'] ?? 'Toko Thrift') ?></h2>
                            <p class="text-muted text-sm mb-0">Kelola dagangan preloved Anda dengan mudah.</p>
                        </div>

                        <!-- Stats Grid -->
                        <div class="row g-3 mb-4">
                            <div class="col-12 col-md-4">
                                <div class="stats-card d-flex align-items-center gap-3">
                                    <div class="p-3 bg-success-subtle text-success rounded-3"><i class="bi bi-wallet2 h3 mb-0"></i></div>
                                    <div>
                                        <div class="text-muted" style="font-size: 0.8rem;">Pendapatan Bersih</div>
                                        <?php 
                                        $net_revenue = round($revenue * 0.95);
                                        ?>
                                        <h4 class="fw-bold mb-0 text-success"><?= formatRupiah($net_revenue) ?></h4>
                                        <div class="text-muted mt-1" style="font-size: 0.75rem;">
                                            <span class="badge bg-success-subtle text-success">Fee Platform: 5%</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="col-6 col-md-4">
                                <div class="stats-card d-flex align-items-center gap-3">
                                    <div class="p-3 bg-primary-subtle text-primary rounded-3"><i class="bi bi-box-seam h3 mb-0"></i></div>
                                    <div>
                                        <div class="text-muted" style="font-size: 0.8rem;">Produk Aktif</div>
                                        <h4 class="fw-bold mb-0"><?= $active_count ?> <span class="text-muted" style="font-size:0.8rem;">barang</span></h4>
                                    </div>
                                </div>
                            </div>
                            <div class="col-6 col-md-4">
                                <div class="stats-card d-flex align-items-center gap-3">
                                    <div class="p-3 bg-warning-subtle text-warning rounded-3"><i class="bi bi-bag-check h3 mb-0"></i></div>
                                    <div>
                                        <div class="text-muted" style="font-size: 0.8rem;">Produk Terjual</div>
                                        <h4 class="fw-bold mb-0"><?= $sold_count ?> <span class="text-muted" style="font-size:0.8rem;">barang</span></h4>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Recent Sales / Active Products Split -->
                        <div class="row g-4">
                            <!-- Left: Recent Active Products -->
                            <div class="col-12 col-lg-7">
                                <div class="card border border-slate-200 rounded-3 shadow-sm">
                                    <div class="card-header bg-white d-flex justify-content-between align-items-center py-3">
                                        <h5 class="mb-0 fw-bold"><i class="bi bi-grid-3x3-gap me-1"></i> Produk Preloved Terbaru</h5>
                                        <button class="btn btn-thrift btn-sm font-medium" data-bs-toggle="modal" data-bs-target="#addProductModal"><i class="bi bi-plus"></i> Tambah Produk</button>
                                    </div>
                                    <div class="card-body p-0">
                                        <div class="table-responsive">
                                            <table class="table table-hover align-middle mb-0">
                                                <thead class="table-light">
                                                    <tr>
                                                        <th>Produk</th>
                                                        <th>Harga</th>
                                                        <th>Ukuran</th>
                                                        <th>Kondisi</th>
                                                        <th>Status</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    <?php if (count($products) === 0): ?>
                                                        <tr>
                                                            <td colspan="5" class="text-center py-4 text-muted">Belum ada produk terdaftar.</td>
                                                        </tr>
                                                    <?php else: ?>
                                                        <?php foreach (array_slice($products, 0, 5) as $p): ?>
                                                            <tr>
                                                                <td>
                                                                    <div class="d-flex align-items-center gap-2">
                                                                        <img src="<?= htmlspecialchars($p['image']) ?>" class="product-img-mini" alt="">
                                                                        <div class="fw-semibold text-truncate" style="max-width: 150px;"><?= htmlspecialchars($p['title']) ?></div>
                                                                    </div>
                                                                </td>
                                                                <td><?= formatRupiah($p['price']) ?></td>
                                                                <td><span class="badge bg-secondary"><?= htmlspecialchars($p['size']) ?></span></td>
                                                                <td><span class="badge bg-light text-dark border"><?= htmlspecialchars($p['condition']) ?></span></td>
                                                                <td>
                                                                    <span class="badge <?= $p['status'] === 'active' ? 'bg-success' : 'bg-secondary' ?>">
                                                                        <?= $p['status'] === 'active' ? 'Aktif' : 'Terjual' ?>
                                                                    </span>
                                                                </td>
                                                            </tr>
                                                        <?php endforeach; ?>
                                                    <?php endif; ?>
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- Right: Store Info Info -->
                            <div class="col-12 col-lg-5">
                                <div class="card border border-slate-200 rounded-3 shadow-sm mb-4">
                                    <div class="card-header bg-white py-3">
                                        <h5 class="mb-0 fw-bold"><i class="bi bi-shop me-1"></i> Info Profil Toko</h5>
                                    </div>
                                    <div class="card-body">
                                        <div class="text-center mb-3">
                                            <img src="<?= htmlspecialchars($seller['store_logo'] ?? 'https://images.unsplash.com/photo-1479064555552-3ef4979f8908?w=150&auto=format&fit=crop&q=60') ?>" class="rounded-circle border p-1" style="width: 80px; height: 80px; object-fit: cover;" alt="Logo">
                                            <h5 class="fw-bold mt-2 mb-0"><?= htmlspecialchars($seller['store_name'] ?? 'Toko Belum Disetel') ?></h5>
                                            <p class="text-muted text-xs font-monospace mt-1"><i class="bi bi-wallet2 text-success"></i> Saldo: <?= formatRupiah($seller['balance']) ?></p>
                                        </div>
                                        <ul class="list-group list-group-flush text-xs">
                                            <li class="list-group-item d-flex justify-content-between px-0">
                                                <span class="text-muted">Pemilik:</span>
                                                <strong class="text-dark"><?= htmlspecialchars($seller['username']) ?></strong>
                                            </li>
                                            <li class="list-group-item d-flex justify-content-between px-0">
                                                <span class="text-muted">No. Telepon:</span>
                                                <strong class="text-dark"><?= htmlspecialchars($seller['phone'] ?? '-') ?></strong>
                                            </li>
                                            <li class="list-group-item d-flex justify-content-between px-0">
                                                <span class="text-muted">Alamat Toko:</span>
                                                <span class="text-dark text-end truncate" style="max-width: 200px;"><?= htmlspecialchars($seller['address'] ?? '-') ?></span>
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- TAB 2: PRODUCTS MANAGEMENT -->
                    <div class="tab-pane fade" id="tab-products" role="tabpanel">
                        <div class="d-flex justify-content-between align-items-center pt-2 pb-2 mb-4 border-bottom">
                            <div>
                                <h2 class="h3 fw-bold">Kelola Pakaian Preloved</h2>
                                <p class="text-muted mb-0">Total produk terdaftar Anda: <?= count($products) ?></p>
                            </div>
                            <button class="btn btn-thrift" data-bs-toggle="modal" data-bs-target="#addProductModal"><i class="bi bi-plus-circle"></i> Tambah Produk Baru</button>
                        </div>

                        <div class="card border border-slate-200 rounded-3 shadow-sm">
                            <div class="card-body p-0">
                                <div class="table-responsive">
                                    <table class="table table-hover align-middle mb-0">
                                        <thead class="table-light">
                                            <tr>
                                                <th>Foto</th>
                                                <th>Nama Produk</th>
                                                <th>Kategori</th>
                                                <th>Harga</th>
                                                <th>Size</th>
                                                <th>Kondisi</th>
                                                <th>Status</th>
                                                <th class="text-center">Aksi</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <?php if (count($products) === 0): ?>
                                                <tr>
                                                    <td colspan="8" class="text-center py-5 text-muted">Belum ada barang terdaftar. Klik "Tambah Produk" untuk mulai menjual.</td>
                                                </tr>
                                            <?php else: ?>
                                                <?php foreach ($products as $p): ?>
                                                    <tr>
                                                        <td>
                                                            <img src="<?= htmlspecialchars($p['image']) ?>" class="product-img-mini" alt="">
                                                        </td>
                                                        <td class="fw-bold text-dark"><?= htmlspecialchars($p['title']) ?></td>
                                                        <td><span class="badge bg-secondary-subtle text-secondary px-2 py-1"><?= htmlspecialchars($p['category_slug']) ?></span></td>
                                                        <td class="fw-bold text-[#1e3f20]"><?= formatRupiah($p['price']) ?></td>
                                                        <td><span class="badge bg-secondary"><?= htmlspecialchars($p['size']) ?></span></td>
                                                        <td><?= htmlspecialchars($p['condition']) ?></td>
                                                        <td>
                                                            <span class="badge <?= $p['status'] === 'active' ? 'bg-success' : 'bg-secondary' ?>">
                                                                <?= $p['status'] === 'active' ? 'Tersedia' : 'Terjual' ?>
                                                            </span>
                                                        </td>
                                                        <td class="text-center">
                                                            <div class="btn-group btn-group-sm">
                                                                <button class="btn btn-outline-primary" onclick="showEditModal(<?= htmlspecialchars(json_encode($p)) ?>)"><i class="bi bi-pencil"></i></button>
                                                                <a href="penjual_dashboard.php?delete_product=<?= $p['id'] ?>" class="btn btn-outline-danger" onclick="return confirm('Apakah Anda yakin ingin menghapus produk ini?')"><i class="bi bi-trash"></i></a>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                <?php endforeach; ?>
                                            <?php endif; ?>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- TAB 3: INCOMING ORDERS -->
                    <div class="tab-pane fade" id="tab-orders" role="tabpanel">
                        <div class="pt-2 pb-2 mb-4 border-bottom">
                            <h2 class="h3 fw-bold">Pesanan Masuk dari Pembeli</h2>
                            <p class="text-muted">Proses pesanan yang masuk ke produk preloved Anda.</p>
                        </div>

                        <div class="card border border-slate-200 rounded-3 shadow-sm">
                            <div class="card-body p-0">
                                <div class="table-responsive">
                                    <table class="table table-hover align-middle mb-0">
                                        <thead class="table-light">
                                            <tr>
                                                <th>ID Pesanan</th>
                                                <th>Pembeli</th>
                                                <th>Metode Pembayaran</th>
                                                <th>Total Pembayaran</th>
                                                <th>Status Pengiriman</th>
                                                <th class="text-center">Ubah Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <?php if (count($orders) === 0): ?>
                                                <tr>
                                                    <td colspan="6" class="text-center py-5 text-muted">Belum ada pesanan masuk untuk produk Anda.</td>
                                                </tr>
                                            <?php else: ?>
                                                <?php foreach ($orders as $o): ?>
                                                    <tr>
                                                        <td><strong class="font-monospace text-xs">#<?= $o['id'] ?></strong></td>
                                                        <td>
                                                            <div class="fw-bold"><?= htmlspecialchars($o['buyer_name']) ?></div>
                                                            <div class="text-muted text-xs"><?= htmlspecialchars($o['buyer_email']) ?></div>
                                                        </td>
                                                        <td><span class="badge bg-info-subtle text-info px-2 py-1"><?= htmlspecialchars($o['payment_method']) ?></span></td>
                                                        <td class="fw-bold"><?= formatRupiah($o['total_amount']) ?></td>
                                                        <td>
                                                            <?php
                                                            $st = $o['status'];
                                                            $badge_class = 'bg-warning';
                                                            if ($st === 'diproses') $badge_class = 'bg-info';
                                                            elseif ($st === 'dikirim') $badge_class = 'bg-primary';
                                                            elseif ($st === 'selesai') $badge_class = 'bg-success';
                                                            elseif ($st === 'dibatalkan') $badge_class = 'bg-danger';
                                                            ?>
                                                            <span class="badge <?= $badge_class ?>"><?= ucfirst($st) ?></span>
                                                        </td>
                                                        <td class="text-center">
                                                            <form method="POST" action="penjual_dashboard.php" class="d-flex align-items-center gap-1 justify-content-center">
                                                                <input type="hidden" name="action" value="update_order_status">
                                                                <input type="hidden" name="order_id" value="<?= $o['id'] ?>">
                                                                <select name="status" class="form-select form-select-sm w-auto" onchange="this.form.submit()">
                                                                    <option value="pending" <?= $o['status'] === 'pending' ? 'selected' : '' ?>>Pending</option>
                                                                    <option value="diproses" <?= $o['status'] === 'diproses' ? 'selected' : '' ?>>Diproses</option>
                                                                    <option value="dikirim" <?= $o['status'] === 'dikirim' ? 'selected' : '' ?>>Dikirim</option>
                                                                    <option value="selesai" <?= $o['status'] === 'selesai' ? 'selected' : '' ?>>Selesai</option>
                                                                    <option value="dibatalkan" <?= $o['status'] === 'dibatalkan' ? 'selected' : '' ?>>Batalkan</option>
                                                                </select>
                                                            </form>
                                                        </td>
                                                    </tr>
                                                <?php endforeach; ?>
                                            <?php endif; ?>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- TAB 4: STORE PROFILE -->
                    <div class="tab-pane fade" id="tab-profile" role="tabpanel">
                        <div class="pt-2 pb-2 mb-4 border-bottom">
                            <h2 class="h3 fw-bold">Pengaturan Toko & Profil Penjual</h2>
                            <p class="text-muted">Sesuaikan identitas toko Anda agar menarik pembeli.</p>
                        </div>

                        <div class="row">
                            <div class="col-12 col-md-8">
                                <div class="card border border-slate-200 rounded-3 shadow-sm">
                                    <div class="card-body p-4">
                                        <form method="POST" action="penjual_dashboard.php">
                                            <input type="hidden" name="action" value="update_profile">

                                            <div class="mb-3">
                                                <label class="form-label fw-bold">Nama Toko <span class="text-danger">*</span></label>
                                                <input type="text" name="store_name" class="form-control" value="<?= htmlspecialchars($seller['store_name'] ?? '') ?>" required>
                                            </div>

                                            <div class="mb-3">
                                                <label class="form-label fw-bold">Deskripsi Toko</label>
                                                <textarea name="store_desc" class="form-control" rows="3"><?= htmlspecialchars($seller['store_desc'] ?? '') ?></textarea>
                                            </div>

                                            <div class="row mb-3">
                                                <div class="col-md-6">
                                                    <label class="form-label fw-bold">Nomor Telepon</label>
                                                    <input type="tel" name="phone" class="form-control" value="<?= htmlspecialchars($seller['phone'] ?? '') ?>">
                                                </div>
                                                <div class="col-md-6">
                                                    <label class="form-label fw-bold">Email (Tidak dapat diubah)</label>
                                                    <input type="email" class="form-control bg-light" value="<?= htmlspecialchars($seller['email']) ?>" readonly>
                                                </div>
                                            </div>

                                            <div class="mb-3">
                                                <label class="form-label fw-bold">Alamat Lengkap Toko</label>
                                                <textarea name="address" class="form-control" rows="3"><?= htmlspecialchars($seller['address'] ?? '') ?></textarea>
                                            </div>

                                            <button type="submit" class="btn btn-thrift px-4 py-2"><i class="bi bi-save me-1"></i> Simpan Profil Toko</button>
                                        </form>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>

            </main>
        </div>
    </div>

    <!-- MODAL: ADD PRODUCT -->
    <div class="modal fade" id="addProductModal" tabindex="-1" aria-labelledby="addProductModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <form method="POST" action="penjual_dashboard.php">
                    <input type="hidden" name="action" value="add_product">
                    <div class="modal-header">
                        <h5 class="modal-title fw-bold" id="addProductModalLabel">Tambah Pakaian Preloved</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>
                    <div class="modal-body">
                        <div class="mb-3">
                            <label class="form-label fw-semibold">Nama Produk <span class="text-danger">*</span></label>
                            <input type="text" name="title" class="form-control" placeholder="Contoh: Jaket Denim Levi's Vintage" required>
                        </div>

                        <div class="row">
                            <div class="col-md-6 mb-3">
                                <label class="form-label fw-semibold">Kategori <span class="text-danger">*</span></label>
                                <select name="category_slug" class="form-select" required>
                                    <?php foreach ($categories as $cat): ?>
                                        <option value="<?= htmlspecialchars($cat['slug']) ?>"><?= htmlspecialchars($cat['name']) ?></option>
                                    <?php endforeach; ?>
                                </select>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label fw-semibold">Harga (Rupiah) <span class="text-danger">*</span></label>
                                <input type="number" name="price" class="form-control" placeholder="Contoh: 150000" min="5000" required>
                            </div>
                        </div>

                        <div class="row">
                            <div class="col-md-6 mb-3">
                                <label class="form-label fw-semibold">Ukuran (Size) <span class="text-danger">*</span></label>
                                <select name="size" class="form-select" required>
                                    <option value="S">S</option>
                                    <option value="M" selected>M</option>
                                    <option value="L">L</option>
                                    <option value="XL">XL</option>
                                    <option value="XXL">XXL</option>
                                    <option value="All Size">All Size</option>
                                </select>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label fw-semibold">Kondisi <span class="text-danger">*</span></label>
                                <select name="condition" class="form-select" required>
                                    <option value="Baru">Baru (Sertifikat / Tag)</option>
                                    <option value="Sangat Baik" selected>Sangat Baik (Mulus pekat)</option>
                                    <option value="Baik">Baik (Ada bekas pemakaian tipis)</option>
                                    <option value="Layak Pakai">Layak Pakai (Ada minus kecil/faded)</option>
                                </select>
                            </div>
                        </div>

                        <div class="mb-3">
                            <label class="form-label fw-semibold">Link Foto Produk (Image URL)</label>
                            <input type="url" name="image" class="form-control" placeholder="https://example.com/foto.jpg">
                            <small class="text-muted" style="font-size:0.7rem;">Gunakan link URL Unsplash, Imgur, atau biarkan kosong untuk menggunakan gambar default.</small>
                        </div>

                        <div class="mb-3">
                            <label class="form-label fw-semibold">Deskripsi / Detail Minus</label>
                            <textarea name="description" class="form-control" rows="3" placeholder="Sebutkan panjang x lebar ketiak, warna asli pekat atau luntur, ada robek/noda, dll."></textarea>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Batal</button>
                        <button type="submit" class="btn btn-thrift"><i class="bi bi-plus-circle"></i> Posting Barang</button>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <!-- MODAL: EDIT PRODUCT -->
    <div class="modal fade" id="editProductModal" tabindex="-1" aria-labelledby="editProductModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <form method="POST" action="penjual_dashboard.php">
                    <input type="hidden" name="action" value="edit_product">
                    <input type="hidden" name="product_id" id="edit-id">
                    <div class="modal-header">
                        <h5 class="modal-title fw-bold" id="editProductModalLabel">Edit Produk Preloved</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>
                    <div class="modal-body">
                        <div class="mb-3">
                            <label class="form-label fw-semibold">Nama Produk <span class="text-danger">*</span></label>
                            <input type="text" name="title" id="edit-title" class="form-control" required>
                        </div>

                        <div class="row">
                            <div class="col-md-6 mb-3">
                                <label class="form-label fw-semibold">Kategori <span class="text-danger">*</span></label>
                                <select name="category_slug" id="edit-category" class="form-select" required>
                                    <?php foreach ($categories as $cat): ?>
                                        <option value="<?= htmlspecialchars($cat['slug']) ?>"><?= htmlspecialchars($cat['name']) ?></option>
                                    <?php endforeach; ?>
                                </select>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label fw-semibold">Harga (Rupiah) <span class="text-danger">*</span></label>
                                <input type="number" name="price" id="edit-price" class="form-control" min="5000" required>
                            </div>
                        </div>

                        <div class="row">
                            <div class="col-md-6 mb-3">
                                <label class="form-label fw-semibold">Ukuran (Size) <span class="text-danger">*</span></label>
                                <select name="size" id="edit-size" class="form-select" required>
                                    <option value="S">S</option>
                                    <option value="M">M</option>
                                    <option value="L">L</option>
                                    <option value="XL">XL</option>
                                    <option value="XXL">XXL</option>
                                    <option value="All Size">All Size</option>
                                </select>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label fw-semibold">Kondisi <span class="text-danger">*</span></label>
                                <select name="condition" id="edit-condition" class="form-select" required>
                                    <option value="Baru">Baru (Sertifikat / Tag)</option>
                                    <option value="Sangat Baik">Sangat Baik (Mulus pekat)</option>
                                    <option value="Baik">Baik (Ada bekas pemakaian tipis)</option>
                                    <option value="Layak Pakai">Layak Pakai (Ada minus kecil/faded)</option>
                                </select>
                            </div>
                        </div>

                        <div class="mb-3">
                            <label class="form-label fw-semibold">Link Foto Produk (Image URL)</label>
                            <input type="url" name="image" id="edit-image" class="form-control">
                        </div>

                        <div class="mb-3">
                            <label class="form-label fw-semibold">Deskripsi / Detail Minus</label>
                            <textarea name="description" id="edit-description" class="form-control" rows="3"></textarea>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Batal</button>
                        <button type="submit" class="btn btn-thrift"><i class="bi bi-save"></i> Simpan Perubahan</button>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
    <script>
        function showEditModal(prod) {
            document.getElementById('edit-id').value = prod.id;
            document.getElementById('edit-title').value = prod.title;
            document.getElementById('edit-category').value = prod.category_slug;
            document.getElementById('edit-price').value = prod.price;
            document.getElementById('edit-size').value = prod.size;
            document.getElementById('edit-condition').value = prod.condition;
            document.getElementById('edit-image').value = prod.image;
            document.getElementById('edit-description').value = prod.description;

            var editModal = new bootstrap.Modal(document.getElementById('editProductModal'));
            editModal.show();
        }
    </script>
</body>
</html>
