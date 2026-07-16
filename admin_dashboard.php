<?php
require_once 'config.php';

// Check if user is admin
if (!isset($_SESSION['user']) || $_SESSION['user']['role'] !== 'admin') {
    header("Location: login.php");
    exit;
}

// Refresh admin session data from db
$admin_id = $_SESSION['user']['id'];
$admin_stmt = $pdo->prepare("SELECT * FROM users WHERE id = :id");
$admin_stmt->execute(['id' => $admin_id]);
$fetched_admin = $admin_stmt->fetch();

if ($fetched_admin && $fetched_admin['role'] === 'admin') {
    $_SESSION['user'] = $fetched_admin;
    $admin = $_SESSION['user'];
} else {
    unset($_SESSION['user']);
    header("Location: login.php");
    exit;
}

$error = '';
$success = '';

// 1. Handle Admin POST Actions
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = isset($_POST['action']) ? trim($_POST['action']) : '';

    if ($action === 'add_category') {
        $name = trim($_POST['name']);
        $slug = trim($_POST['slug']);
        $icon = trim($_POST['icon']);

        if ($name === '' || $slug === '') {
            $error = 'Nama Kategori dan Slug wajib diisi.';
        } else {
            try {
                // Ensure unique slug
                $check_slug = $pdo->prepare("SELECT * FROM categories WHERE slug = :slug");
                $check_slug->execute(['slug' => $slug]);
                if ($check_slug->fetch()) {
                    $error = 'Kategori dengan Slug tersebut sudah terdaftar.';
                } else {
                    $insert_stmt = $pdo->prepare("INSERT INTO categories (slug, name, icon) VALUES (:slug, :name, :icon)");
                    $insert_stmt->execute(['slug' => $slug, 'name' => $name, 'icon' => $icon]);
                    $success = 'Kategori baru berhasil ditambahkan!';
                }
            } catch (PDOException $e) {
                $error = 'Gagal menambah kategori: ' . $e->getMessage();
            }
        }
    }

    elseif ($action === 'edit_balance') {
        $user_id = intval($_POST['user_id']);
        $new_balance = intval($_POST['balance']);

        if ($new_balance < 0) {
            $error = 'Saldo tidak boleh negatif.';
        } else {
            try {
                $bal_stmt = $pdo->prepare("UPDATE users SET balance = :balance WHERE id = :id");
                $bal_stmt->execute(['balance' => $new_balance, 'id' => $user_id]);
                $success = 'Saldo pengguna berhasil dimodifikasi!';
            } catch (PDOException $e) {
                $error = 'Gagal mengedit saldo: ' . $e->getMessage();
            }
        }
    }
}

// 2. Handle Admin GET Actions (Deletions)
if (isset($_GET['delete_user'])) {
    $user_id = intval($_GET['delete_user']);
    if ($user_id === $admin['id']) {
        $error = 'Anda tidak dapat menghapus akun Anda sendiri!';
    } else {
        try {
            $del_user = $pdo->prepare("DELETE FROM users WHERE id = :id");
            $del_user->execute(['id' => $user_id]);
            $success = 'Pengguna berhasil dihapus!';
        } catch (PDOException $e) {
            $error = 'Gagal menghapus pengguna (kemungkinan memiliki produk/pesanan terkait): ' . $e->getMessage();
        }
    }
}

if (isset($_GET['delete_category'])) {
    $slug = trim($_GET['delete_category']);
    try {
        $del_cat = $pdo->prepare("DELETE FROM categories WHERE slug = :slug");
        $del_cat->execute(['slug' => $slug]);
        $success = 'Kategori berhasil dihapus!';
    } catch (PDOException $e) {
        $error = 'Gagal menghapus kategori: ' . $e->getMessage();
    }
}

if (isset($_GET['delete_product'])) {
    $product_id = intval($_GET['delete_product']);
    try {
        $del_prod = $pdo->prepare("DELETE FROM products WHERE id = :id");
        $del_prod->execute(['id' => $product_id]);
        $success = 'Produk berhasil dihapus!';
    } catch (PDOException $e) {
        $error = 'Gagal menghapus produk: ' . $e->getMessage();
    }
}

// 3. Fetch Data for Admin Dashboard
// Users List
$users_stmt = $pdo->query("SELECT * FROM users ORDER BY role, id DESC");
$users = $users_stmt->fetchAll();

// Categories List
$cats_stmt = $pdo->query("SELECT * FROM categories ORDER BY name");
$categories = $cats_stmt->fetchAll();

// Products List
$prods_stmt = $pdo->query("SELECT p.*, u.store_name FROM products p JOIN users u ON p.seller_id = u.id ORDER BY p.id DESC");
$products = $prods_stmt->fetchAll();

// Orders List
$ords_stmt = $pdo->query("SELECT o.*, u.username as buyer_name FROM orders o JOIN users u ON o.user_id = u.id ORDER BY o.id DESC");
$orders = $ords_stmt->fetchAll();

// Statistics Calculation
$total_users_count = count($users);
$total_buyers_count = 0;
$total_sellers_count = 0;
foreach ($users as $u) {
    if ($u['role'] === 'pembeli') $total_buyers_count++;
    elseif ($u['role'] === 'penjual') $total_sellers_count++;
}

$active_prod_count = 0;
$sold_prod_count = 0;
foreach ($products as $p) {
    if ($p['status'] === 'active') $active_prod_count++;
    else $sold_prod_count++;
}

$total_sales_val = 0;
$total_admin_omzet = 0;
foreach ($orders as $o) {
    if ($o['status'] === 'selesai') {
        $total_sales_val += $o['total_amount'];
        $total_admin_omzet += round($o['total_amount'] * 0.05);
    }
}

?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Control Panel Admin - ThriftifyKu</title>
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
            background-color: #0f172a;
            min-height: 100vh;
            color: #ecf0f1;
        }
        .sidebar .nav-link {
            color: #94a3b8;
            font-size: 0.9rem;
            border-radius: 6px;
            margin-bottom: 5px;
            transition: all 0.2s;
        }
        .sidebar .nav-link.active, .sidebar .nav-link:hover {
            background-color: #1e293b;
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
            width: 45px;
            height: 45px;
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
                    <span class="fw-bold h5 mb-0 text-white">ThriftifyKu <span class="badge bg-danger text-xs" style="font-size:0.55rem;">Admin</span></span>
                </div>

                <ul class="nav flex-column mb-auto">
                    <li>
                        <a href="index.php" class="nav-link">
                            <i class="bi bi-house-door me-2"></i> Jelajah Toko
                        </a>
                    </li>
                    <li>
                        <a href="#stats" class="nav-link active" data-bs-toggle="tab" data-bs-target="#tab-stats">
                            <i class="bi bi-speedometer2 me-2"></i> Statistik Global
                        </a>
                    </li>
                    <li>
                        <a href="#users" class="nav-link" data-bs-toggle="tab" data-bs-target="#tab-users">
                            <i class="bi bi-people me-2"></i> Pengguna / Users
                        </a>
                    </li>
                    <li>
                        <a href="#categories" class="nav-link" data-bs-toggle="tab" data-bs-target="#tab-categories">
                            <i class="bi bi-tags me-2"></i> Kategori Barang
                        </a>
                    </li>
                    <li>
                        <a href="#products" class="nav-link" data-bs-toggle="tab" data-bs-target="#tab-products">
                            <i class="bi bi-box-seam me-2"></i> Moderasi Produk
                        </a>
                    </li>
                    <li>
                        <a href="#orders" class="nav-link" data-bs-toggle="tab" data-bs-target="#tab-orders">
                            <i class="bi bi-cart-check me-2"></i> Semua Transaksi
                        </a>
                    </li>
                </ul>

                <hr class="text-secondary my-4">

                <div class="p-2 bg-dark rounded text-xs mb-3">
                    <div style="font-size: 0.75rem; color:#a3b899;">Admin Aktif:</div>
                    <div class="fw-bold text-white text-truncate" style="font-size: 0.8rem;"><?= htmlspecialchars($admin['username']) ?></div>
                    <div class="text-success mt-1 font-monospace animate-pulse" style="font-size: 0.75rem;"><i class="bi bi-wallet2 text-success me-1"></i> <?= formatRupiah($admin['balance']) ?></div>
                    <div class="text-danger mt-1" style="font-size: 0.75rem;"><i class="bi bi-shield-lock-fill"></i> Level: Super Admin</div>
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
                <div class="tab-content" id="adminTabContent">
                    
                    <!-- TAB 1: STATISTICS -->
                    <div class="tab-pane fade show active" id="tab-stats" role="tabpanel">
                        <div class="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center pt-2 pb-2 mb-4 border-bottom">
                            <h2 class="h3 fw-bold">Dashboard Admin ThriftifyKu</h2>
                            <p class="text-muted text-sm mb-0">Pemantauan global aktivitas, omzet, dan pendaftaran marketplace.</p>
                        </div>

                        <!-- Stats Cards -->
                        <div class="row row-cols-2 row-cols-md-3 row-cols-lg-5 g-3 mb-4">
                            <div class="col">
                                <div class="stats-card d-flex align-items-center gap-3 h-100">
                                    <div class="p-2 bg-success-subtle text-success rounded-3"><i class="bi bi-cart-check h4 mb-0"></i></div>
                                    <div>
                                        <div class="text-muted" style="font-size: 0.75rem;">Omzet Bruto (Sales)</div>
                                        <h5 class="fw-bold mb-0 text-truncate" style="font-size: 1.05rem;"><?= formatRupiah($total_sales_val) ?></h5>
                                    </div>
                                </div>
                            </div>
                            <div class="col">
                                <div class="stats-card d-flex align-items-center gap-3 h-100 border-warning-subtle">
                                    <div class="p-2 bg-warning-subtle text-warning rounded-3"><i class="bi bi-percent h4 mb-0"></i></div>
                                    <div>
                                        <div class="text-muted" style="font-size: 0.75rem;">Omzet Platform (5%)</div>
                                        <h5 class="fw-bold mb-0 text-truncate text-warning" style="font-size: 1.05rem;"><?= formatRupiah($total_admin_omzet) ?></h5>
                                    </div>
                                </div>
                            </div>
                            <div class="col">
                                <div class="stats-card d-flex align-items-center gap-3 h-100 border-info-subtle">
                                    <div class="p-2 bg-info-subtle text-info rounded-3"><i class="bi bi-wallet2 h4 mb-0"></i></div>
                                    <div>
                                        <div class="text-muted" style="font-size: 0.75rem;">Saldo Dompet Admin</div>
                                        <h5 class="fw-bold mb-0 text-truncate text-info" style="font-size: 1.05rem;"><?= formatRupiah($admin['balance']) ?></h5>
                                    </div>
                                </div>
                            </div>
                            <div class="col">
                                <div class="stats-card d-flex align-items-center gap-3 h-100">
                                    <div class="p-2 bg-primary-subtle text-primary rounded-3"><i class="bi bi-people h4 mb-0"></i></div>
                                    <div>
                                        <div class="text-muted" style="font-size: 0.75rem;">Total User</div>
                                        <h5 class="fw-bold mb-0" style="font-size: 1.05rem;"><?= $total_users_count ?> <span class="text-muted" style="font-size:0.7rem;">orang</span></h5>
                                    </div>
                                </div>
                            </div>
                            <div class="col">
                                <div class="stats-card d-flex align-items-center gap-3 h-100">
                                    <div class="p-2 bg-secondary-subtle text-secondary rounded-3"><i class="bi bi-box-seam h4 mb-0"></i></div>
                                    <div>
                                        <div class="text-muted" style="font-size: 0.75rem;">Pakaian Aktif</div>
                                        <h5 class="fw-bold mb-0" style="font-size: 1.05rem;"><?= $active_prod_count ?> <span class="text-muted" style="font-size:0.7rem;">item</span></h5>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- System Breakdown Grid -->
                        <div class="row g-4">
                            <div class="col-12 col-md-6">
                                <div class="card border border-slate-200 rounded-3 shadow-sm h-100">
                                    <div class="card-header bg-white py-3">
                                        <h5 class="mb-0 fw-bold"><i class="bi bi-people-fill me-1"></i> Detail Distribusi Pengguna</h5>
                                    </div>
                                    <div class="card-body">
                                        <ul class="list-group list-group-flush text-xs">
                                            <li class="list-group-item d-flex justify-content-between px-0">
                                                <span class="text-muted">Super Admin:</span>
                                                <strong class="text-dark">1 Akun</strong>
                                            </li>
                                            <li class="list-group-item d-flex justify-content-between px-0">
                                                <span class="text-muted">Akun Penjual (Sellers):</span>
                                                <strong class="text-dark"><?= $total_sellers_count ?> Akun</strong>
                                            </li>
                                            <li class="list-group-item d-flex justify-content-between px-0">
                                                <span class="text-muted">Akun Pembeli (Buyers):</span>
                                                <strong class="text-dark"><?= $total_buyers_count ?> Akun</strong>
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                            <div class="col-12 col-md-6">
                                <div class="card border border-slate-200 rounded-3 shadow-sm h-100">
                                    <div class="card-header bg-white py-3">
                                        <h5 class="mb-0 fw-bold"><i class="bi bi-truck me-1"></i> Detail Transaksi Sistem</h5>
                                    </div>
                                    <div class="card-body">
                                        <ul class="list-group list-group-flush text-xs">
                                            <li class="list-group-item d-flex justify-content-between px-0">
                                                <span class="text-muted">Total Pembelian:</span>
                                                <strong class="text-dark"><?= count($orders) ?> Transaksi</strong>
                                            </li>
                                            <li class="list-group-item d-flex justify-content-between px-0">
                                                <span class="text-muted">Rata-rata Nilai Order:</span>
                                                <strong class="text-dark">
                                                    <?php
                                                    if (count($orders) > 0) {
                                                        $sum = 0;
                                                        foreach ($orders as $o) $sum += $o['total_amount'];
                                                        echo formatRupiah($sum / count($orders));
                                                    } else {
                                                        echo 'Rp 0';
                                                    }
                                                    ?>
                                                </strong>
                                            </li>
                                            <li class="list-group-item d-flex justify-content-between px-0">
                                                <span class="text-muted">Pakaian Terjual:</span>
                                                <strong class="text-dark"><?= $sold_prod_count ?> Barang</strong>
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- TAB 2: USERS MANAGEMENT -->
                    <div class="tab-pane fade" id="tab-users" role="tabpanel">
                        <div class="pt-2 pb-2 mb-4 border-bottom">
                            <h2 class="h3 fw-bold">Manajemen Akun Terdaftar</h2>
                            <p class="text-muted">Lihat seluruh pengguna, modifikasi saldo stimulasi, atau hapus akun bermasalah.</p>
                        </div>

                        <div class="card border border-slate-200 rounded-3 shadow-sm">
                            <div class="card-body p-0">
                                <div class="table-responsive">
                                    <table class="table table-hover align-middle mb-0 text-xs">
                                        <thead class="table-light">
                                            <tr>
                                                <th>ID</th>
                                                <th>Nama Pengguna</th>
                                                <th>Email</th>
                                                <th>Role / Akses</th>
                                                <th>Nama Toko / Info</th>
                                                <th>Saldo Dompet</th>
                                                <th>Aksi</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <?php foreach ($users as $u): ?>
                                                <tr>
                                                    <td><strong><?= $u['id'] ?></strong></td>
                                                    <td class="fw-bold"><?= htmlspecialchars($u['username']) ?></td>
                                                    <td><?= htmlspecialchars($u['email']) ?></td>
                                                    <td>
                                                        <?php if ($u['role'] === 'admin'): ?>
                                                            <span class="badge bg-danger">Admin</span>
                                                        <?php elseif ($u['role'] === 'penjual'): ?>
                                                            <span class="badge bg-success">Penjual</span>
                                                        <?php else: ?>
                                                            <span class="badge bg-primary">Pembeli</span>
                                                        <?php endif; ?>
                                                    </td>
                                                    <td>
                                                        <?php if ($u['role'] === 'penjual'): ?>
                                                            <i class="bi bi-shop text-success"></i> <?= htmlspecialchars($u['store_name']) ?>
                                                        <?php else: ?>
                                                            <span class="text-muted">Bukan Penjual</span>
                                                        <?php endif; ?>
                                                    </td>
                                                    <td class="fw-bold font-monospace">
                                                        <?= formatRupiah($u['balance']) ?>
                                                        <?php if ($u['role'] !== 'admin'): ?>
                                                            <button class="btn btn-link btn-xs p-0 ms-2" onclick="showBalanceModal(<?= $u['id'] ?>, <?= $u['balance'] ?>)" title="Ubah Saldo"><i class="bi bi-pencil-square text-success"></i></button>
                                                        <?php endif; ?>
                                                    </td>
                                                    <td>
                                                        <?php if ($u['id'] !== $admin['id']): ?>
                                                            <a href="admin_dashboard.php?delete_user=<?= $u['id'] ?>" class="btn btn-outline-danger btn-xs" onclick="return confirm('Apakah Anda yakin ingin menghapus user ini?')"><i class="bi bi-trash"></i></a>
                                                        <?php else: ?>
                                                            <span class="text-muted">Self (Login)</span>
                                                        <?php endif; ?>
                                                    </td>
                                                </tr>
                                            <?php endforeach; ?>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- TAB 3: CATEGORIES MANAGEMENT -->
                    <div class="tab-pane fade" id="tab-categories" role="tabpanel">
                        <div class="d-flex justify-content-between align-items-center pt-2 pb-2 mb-4 border-bottom">
                            <div>
                                <h2 class="h3 fw-bold">Manajemen Kategori Barang</h2>
                                <p class="text-muted mb-0">Tambah atau hapus filter kategori pakaian preloved.</p>
                            </div>
                            <button class="btn btn-thrift" data-bs-toggle="modal" data-bs-target="#addCategoryModal"><i class="bi bi-plus-circle"></i> Kategori Baru</button>
                        </div>

                        <div class="card border border-slate-200 rounded-3 shadow-sm">
                            <div class="card-body p-0">
                                <div class="table-responsive">
                                    <table class="table table-hover align-middle mb-0 text-xs">
                                        <thead class="table-light">
                                            <tr>
                                                <th>Icon</th>
                                                <th>Nama Kategori</th>
                                                <th>Slug (URL)</th>
                                                <th class="text-center">Aksi</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <?php foreach ($categories as $cat): ?>
                                                <tr>
                                                    <td><i class="bi <?= htmlspecialchars($cat['icon']) ?> h5 mb-0"></i></td>
                                                    <td class="fw-bold text-dark"><?= htmlspecialchars($cat['name']) ?></td>
                                                    <td class="font-monospace"><?= htmlspecialchars($cat['slug']) ?></td>
                                                    <td class="text-center">
                                                        <a href="admin_dashboard.php?delete_category=<?= urlencode($cat['slug']) ?>" class="btn btn-outline-danger btn-xs" onclick="return confirm('Apakah Anda yakin ingin menghapus kategori ini?')"><i class="bi bi-trash"></i> Hapus</a>
                                                    </td>
                                                </tr>
                                            <?php endforeach; ?>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- TAB 4: PRODUCTS MODERATION -->
                    <div class="tab-pane fade" id="tab-products" role="tabpanel">
                        <div class="pt-2 pb-2 mb-4 border-bottom">
                            <h2 class="h3 fw-bold">Moderasi Konten & Produk</h2>
                            <p class="text-muted">Pantau semua pakaian preloved terdaftar dan hapus barang ilegal / spam.</p>
                        </div>

                        <div class="card border border-slate-200 rounded-3 shadow-sm">
                            <div class="card-body p-0">
                                <div class="table-responsive">
                                    <table class="table table-hover align-middle mb-0 text-xs">
                                        <thead class="table-light">
                                            <tr>
                                                <th>Foto</th>
                                                <th>Judul</th>
                                                <th>Toko Penjual</th>
                                                <th>Harga</th>
                                                <th>Size</th>
                                                <th>Kondisi</th>
                                                <th>Status</th>
                                                <th class="text-center">Moderasi</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <?php foreach ($products as $p): ?>
                                                <tr>
                                                    <td>
                                                        <img src="<?= htmlspecialchars($p['image']) ?>" class="product-img-mini" alt="">
                                                    </td>
                                                    <td class="fw-bold"><?= htmlspecialchars($p['title']) ?></td>
                                                    <td><i class="bi bi-shop text-success"></i> <?= htmlspecialchars($p['store_name']) ?></td>
                                                    <td class="fw-bold font-monospace"><?= formatRupiah($p['price']) ?></td>
                                                    <td><span class="badge bg-secondary"><?= htmlspecialchars($p['size']) ?></span></td>
                                                    <td><?= htmlspecialchars($p['condition']) ?></td>
                                                    <td>
                                                        <span class="badge <?= $p['status'] === 'active' ? 'bg-success' : 'bg-secondary' ?>">
                                                            <?= $p['status'] === 'active' ? 'Aktif' : 'Terjual' ?>
                                                        </span>
                                                    </td>
                                                    <td class="text-center">
                                                        <a href="admin_dashboard.php?delete_product=<?= $p['id'] ?>" class="btn btn-xs btn-outline-danger" onclick="return confirm('Apakah Anda yakin ingin menghapus barang ini secara paksa?')"><i class="bi bi-trash-fill"></i> Hapus Paksa</a>
                                                    </td>
                                                </tr>
                                            <?php endforeach; ?>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- TAB 5: ALL ORDERS -->
                    <div class="tab-pane fade" id="tab-orders" role="tabpanel">
                        <div class="pt-2 pb-2 mb-4 border-bottom">
                            <h2 class="h3 fw-bold">Semua Transaksi Sistem</h2>
                            <p class="text-muted">Pantau status, metode pembayaran, dan aliran dana antar pengguna.</p>
                        </div>

                        <div class="card border border-slate-200 rounded-3 shadow-sm">
                            <div class="card-body p-0">
                                <div class="table-responsive">
                                    <table class="table table-hover align-middle mb-0 text-xs">
                                        <thead class="table-light">
                                            <tr>
                                                <th>ID</th>
                                                <th>Pembeli</th>
                                                <th>Total Nominal</th>
                                                <th>Komisi Platform (5%)</th>
                                                <th>Metode</th>
                                                <th>Alamat Pengiriman</th>
                                                <th>Status</th>
                                                <th>Tanggal</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <?php foreach ($orders as $o): ?>
                                                <tr>
                                                    <td><strong class="font-monospace">#<?= $o['id'] ?></strong></td>
                                                    <td class="fw-bold"><?= htmlspecialchars($o['buyer_name']) ?></td>
                                                    <td class="fw-bold text-dark font-monospace"><?= formatRupiah($o['total_amount']) ?></td>
                                                    <td class="fw-bold text-success font-monospace">
                                                        <?php
                                                        if ($o['status'] === 'selesai') {
                                                            echo formatRupiah(round($o['total_amount'] * 0.05));
                                                        } else {
                                                            echo '<span class="text-muted" style="font-size:0.75rem;">(Menunggu Selesai)</span>';
                                                        }
                                                        ?>
                                                    </td>
                                                    <td><span class="badge bg-light text-dark border"><?= htmlspecialchars($o['payment_method']) ?></span></td>
                                                    <td><span class="text-truncate d-inline-block" style="max-width:250px;" title="<?= htmlspecialchars($o['shipping_address']) ?>"><?= htmlspecialchars($o['shipping_address']) ?></span></td>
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
                                                    <td><?= date('d/m/y H:i', strtotime($o['created_at'])) ?></td>
                                                </tr>
                                            <?php endforeach; ?>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>

            </main>
        </div>
    </div>

    <!-- MODAL: ADD CATEGORY -->
    <div class="modal fade" id="addCategoryModal" tabindex="-1" aria-labelledby="addCategoryModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <form method="POST" action="admin_dashboard.php">
                    <input type="hidden" name="action" value="add_category">
                    <div class="modal-header">
                        <h5 class="modal-title fw-bold" id="addCategoryModalLabel">Tambah Kategori Baru</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>
                    <div class="modal-body text-xs">
                        <div class="mb-3">
                            <label class="form-label fw-semibold">Nama Kategori <span class="text-danger">*</span></label>
                            <input type="text" name="name" class="form-control form-control-sm" placeholder="Contoh: Outerwear" required>
                        </div>
                        <div class="mb-3">
                            <label class="form-label fw-semibold">Slug (Gunakan huruf kecil & strip) <span class="text-danger">*</span></label>
                            <input type="text" name="slug" class="form-control form-control-sm" placeholder="Contoh: outerwear" required>
                        </div>
                        <div class="mb-3">
                            <label class="form-label fw-semibold">Bootstrap Icon Class (opsional)</label>
                            <input type="text" name="icon" class="form-control form-control-sm" placeholder="Contoh: bi-sunglasses" value="bi-tags">
                            <small class="text-muted" style="font-size:0.7rem;">Gunakan class Bootstrap Icon seperti bi-jacket, bi-watch, dll.</small>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Batal</button>
                        <button type="submit" class="btn btn-thrift btn-sm"><i class="bi bi-save"></i> Simpan Kategori</button>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <!-- MODAL: EDIT BALANCE -->
    <div class="modal fade" id="editBalanceModal" tabindex="-1" aria-labelledby="editBalanceModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered modal-sm">
            <div class="modal-content">
                <form method="POST" action="admin_dashboard.php">
                    <input type="hidden" name="action" value="edit_balance">
                    <input type="hidden" name="user_id" id="bal-user-id">
                    <div class="modal-header">
                        <h5 class="modal-title fw-bold" id="editBalanceModalLabel">Modifikasi Saldo</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>
                    <div class="modal-body text-xs">
                        <div class="mb-3">
                            <label class="form-label fw-semibold">Jumlah Saldo Baru (Rupiah)</label>
                            <input type="number" name="balance" id="bal-amount" class="form-control form-control-sm" min="0" required>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Batal</button>
                        <button type="submit" class="btn btn-thrift btn-sm"><i class="bi bi-check-circle"></i> Ubah Saldo</button>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
    <script>
        function showBalanceModal(userId, currentBalance) {
            document.getElementById('bal-user-id').value = userId;
            document.getElementById('bal-amount').value = currentBalance;

            var balModal = new bootstrap.Modal(document.getElementById('editBalanceModal'));
            balModal.show();
        }
    </script>
</body>
</html>
