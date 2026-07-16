<?php
require_once 'config.php';

// Handle Add to Cart
if (isset($_GET['add_to_cart'])) {
    if (!isset($_SESSION['user'])) {
        header("Location: login.php");
        exit;
    }
    if ($_SESSION['user']['role'] !== 'pembeli') {
        header("Location: index.php?error=Hanya+akun+Pembeli+yang+dapat+menambahkan+barang+ke+keranjang");
        exit;
    }
    
    $product_id = intval($_GET['add_to_cart']);
    // Check if product exists and is active
    $check_stmt = $pdo->prepare("SELECT p.*, u.username as seller_name FROM products p JOIN users u ON p.seller_id = u.id WHERE p.id = :id AND p.status = 'active'");
    $check_stmt->execute(['id' => $product_id]);
    $prod = $check_stmt->fetch();
    
    if ($prod) {
        if (!isset($_SESSION['cart'])) {
            $_SESSION['cart'] = [];
        }
        
        // Since each thrift item is unique (stock = 1), quantity is always 1
        $_SESSION['cart'][$product_id] = [
            'id' => $prod['id'],
            'title' => $prod['title'],
            'price' => $prod['price'],
            'image' => $prod['image'],
            'size' => $prod['size'],
            'condition' => $prod['condition'],
            'seller_id' => $prod['seller_id'],
            'seller_name' => $prod['seller_name'],
            'quantity' => 1
        ];
        header("Location: pembeli_cart.php");
        exit;
    } else {
        header("Location: index.php?error=Produk+tidak+tersedia+atau+sudah+terjual");
        exit;
    }
}

// Fetch categories for filter
$cat_stmt = $pdo->query("SELECT * FROM categories");
$categories = $cat_stmt->fetchAll();

// Handle search and filters
$search = isset($_GET['search']) ? trim($_GET['search']) : '';
$category = isset($_GET['category']) ? trim($_GET['category']) : '';
$condition = isset($_GET['condition']) ? trim($_GET['condition']) : '';

// Build query
$query = "SELECT p.*, u.store_name FROM products p JOIN users u ON p.seller_id = u.id WHERE p.status = 'active'";
$params = [];

if ($search !== '') {
    $query .= " AND (p.title LIKE :search OR p.description LIKE :search)";
    $params['search'] = '%' . $search . '%';
}
if ($category !== '' && $category !== 'all') {
    $query .= " AND p.category_slug = :category";
    $params['category'] = $category;
}
if ($condition !== '' && $condition !== 'all') {
    $query .= " AND p.condition = :condition";
    $params['condition'] = $condition;
}

$query .= " ORDER BY p.id DESC";
$prod_stmt = $pdo->prepare($query);
$prod_stmt->execute($params);
$products = $prod_stmt->fetchAll();
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ThriftifyKu - Marketplace Pakaian Bekas Pilihan</title>
    <!-- Bootstrap 5 CSS -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <!-- Google Font Poppins -->
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <!-- Bootstrap Icons -->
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
        .border-thrift-emerald {
            border-color: #2d6a4f !important;
        }
        .btn-thrift {
            background-color: #1e3f20;
            color: #ffffff;
            border-radius: 6px;
        }
        .btn-thrift:hover {
            background-color: #2d6a4f;
            color: #ffffff;
        }
        .product-card {
            background-color: #ffffff;
            border: 1px solid #dee2e6;
            border-radius: 8px;
            transition: all 0.2s ease-in-out;
            cursor: pointer;
        }
        .product-card:hover {
            box-shadow: 0 4px 12px rgba(0,0,0,0.05);
            transform: translateY(-2px);
        }
        .badge-cond-baru { background-color: #e8f5e9; color: #2e7d32; border: 1px solid #c8e6c9; }
        .badge-cond-sangatbaik { background-color: #e0f2f1; color: #00695c; border: 1px solid #b2dfdb; }
        .badge-cond-baik { background-color: #e3f2fd; color: #1565c0; border: 1px solid #bbdefb; }
        .badge-cond-layak { background-color: #fff8e1; color: #f57f17; border: 1px solid #ffe082; }
    </style>
</head>
<body>

    <!-- Simulative Switcher for XAMPP -->
    <div class="bg-dark text-white text-xs py-2 px-3 d-flex justify-content-between align-items-center">
        <div>
            <span class="badge bg-success"></span>
            <span class="ms-2 d-none d-sm-inline"></span>
        </div>
        <div>
            <?php if (isset($_SESSION['user'])): ?>
                <span>Masuk sebagai: <strong><?= htmlspecialchars($_SESSION['user']['username']) ?></strong> (<?= ucfirst($_SESSION['user']['role']) ?>)</span>
                <a href="logout.php" class="btn btn-outline-light btn-sm py-0 px-2 ms-2 text-decoration-none">Keluar</a>
            <?php else: ?>
                <a href="login.php" class="btn btn-outline-light btn-sm py-0 px-2 text-decoration-none">Login Simulasi</a>
            <?php endif; ?>
        </div>
    </div>

    <!-- Main Navigation Header -->
    <nav class="navbar navbar-expand-lg navbar-light bg-white border-bottom sticky-top shadow-xs py-2.5">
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
                <ul class="navbar-nav ms-auto mb-2 mb-lg-0 align-items-center gap-2">
                    <li class="nav-item">
                        <a class="nav-link active text-xs font-medium" href="index.php">Jelajah</a>
                    </li>
                    <?php if (isset($_SESSION['user']) && $_SESSION['user']['role'] === 'pembeli'): ?>
                        <li class="nav-item">
                            <a class="nav-link text-xs position-relative" href="pembeli_cart.php">
                                <i class="bi bi-cart3"></i> Keranjang
                            </a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link text-xs" href="pembeli_orders.php">Pesanan Saya</a>
                        </li>
                    <?php elseif (isset($_SESSION['user']) && $_SESSION['user']['role'] === 'penjual'): ?>
                        <li class="nav-item">
                            <a class="btn btn-thrift btn-sm font-medium py-1.5 px-3" href="penjual_dashboard.php">Dashboard Toko</a>
                        </li>
                    <?php elseif (isset($_SESSION['user']) && $_SESSION['user']['role'] === 'admin'): ?>
                        <li class="nav-item">
                            <a class="btn btn-warning btn-sm font-medium py-1.5 px-3" href="admin_dashboard.php">Control Panel</a>
                        </li>
                    <?php else: ?>
                        <li class="nav-item">
                            <a class="nav-link text-xs" href="login.php">Masuk</a>
                        </li>
                        <li class="nav-item">
                            <a class="btn btn-thrift btn-sm font-medium py-1.5 px-3" href="register.php">Daftar</a>
                        </li>
                    <?php endif; ?>
                </ul>
            </div>
        </div>
    </nav>

    <!-- Main Container -->
    <div class="container py-4">
        <?php if (isset($_GET['error'])): ?>
            <div class="alert alert-danger d-flex align-items-center gap-2 alert-dismissible fade show" role="alert" style="font-size: 0.85rem;">
                <i class="bi bi-exclamation-triangle-fill"></i>
                <div><?= htmlspecialchars($_GET['error']) ?></div>
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
            </div>
        <?php endif; ?>

        <?php if (isset($_GET['success'])): ?>
            <div class="alert alert-success d-flex align-items-center gap-2 alert-dismissible fade show" role="alert" style="font-size: 0.85rem;">
                <i class="bi bi-check-circle-fill"></i>
                <div><?= htmlspecialchars($_GET['success']) ?></div>
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
            </div>
        <?php endif; ?>

        <!-- Promo Banner -->
        <div class="p-4 p-md-5 mb-4 text-white rounded bg-thrift-dark d-flex flex-column flex-md-row align-items-center justify-content-between gap-4">
            <div class="col-md-7 px-0">
                <span class="badge bg-white text-dark mb-2 px-3 py-1.5 rounded-pill font-weight-bold" style="font-size: 0.75rem;"><i class="bi bi-patch-check"></i> 100% Preloved Terbaik</span>
                <h1 class="display-6 fw-bold">Gaya Keren, Hemat Dompet, Peduli Bumi</h1>
                <p class="lead my-3 text-secondary" style="font-size: 0.95rem; color: #cbd5e1 !important;">Temukan pakaian branded bekas terpilih yang sudah disuci bersih dan wangi dari pelapak terpercaya se-Indonesia.</p>
            </div>
            <div class="col-md-4 rounded overflow-hidden" style="max-height: 180px;">
                <img src="https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=400&auto=format&fit=crop&q=80" alt="Banner" class="img-fluid w-full object-cover">
            </div>
        </div>

        <!-- Filter Form -->
        <form method="GET" action="index.php" class="bg-white p-3 rounded-3 border mb-4 shadow-sm row g-2 align-items-center">
            <div class="col-12 col-md-4">
                <div class="input-group">
                    <span class="input-group-text bg-light text-muted border-end-0"><i class="bi bi-search"></i></span>
                    <input type="text" name="search" value="<?= htmlspecialchars($search) ?>" class="form-control bg-light border-start-0" placeholder="Cari jaket, kaos, sneakers...">
                </div>
            </div>
            <div class="col-12 col-md-3">
                <select name="category" class="form-select bg-light">
                    <option value="all">Semua Kategori</option>
                    <?php foreach ($categories as $cat): ?>
                        <option value="<?= $cat['slug'] ?>" <?= $category === $cat['slug'] ? 'selected' : '' ?>><?= htmlspecialchars($cat['name']) ?></option>
                    <?php endforeach; ?>
                </select>
            </div>
            <div class="col-12 col-md-3">
                <select name="condition" class="form-select bg-light">
                    <option value="all">Semua Kondisi</option>
                    <option value="Baru" <?= $condition === 'Baru' ? 'selected' : '' ?>>Baru</option>
                    <option value="Sangat Baik" <?= $condition === 'Sangat Baik' ? 'selected' : '' ?>>Sangat Baik</option>
                    <option value="Baik" <?= $condition === 'Baik' ? 'selected' : '' ?>>Baik</option>
                    <option value="Layak Pakai" <?= $condition === 'Layak Pakai' ? 'selected' : '' ?>>Layak Pakai</option>
                </select>
            </div>
            <div class="col-12 col-md-2">
                <button type="submit" class="btn btn-thrift w-100 py-2">Filter</button>
            </div>
        </form>

        <!-- Product Grid -->
        <h3 class="fw-bold mb-3" style="color: #1e3f20;">Koleksi Preloved Unggulan</h3>
        <div class="row g-3">
            <?php if (count($products) === 0): ?>
                <div class="col-12 text-center py-5 bg-white border rounded">
                    <i class="bi bi-search text-muted display-4"></i>
                    <p class="mt-2 fw-semibold text-muted">Produk preloved tidak ditemukan</p>
                </div>
            <?php else: ?>
                <?php foreach ($products as $p): ?>
                    <?php
                    $cond_class = '';
                    if ($p['condition'] === 'Baru') $cond_class = 'badge-cond-baru';
                    elseif ($p['condition'] === 'Sangat Baik') $cond_class = 'badge-cond-sangatbaik';
                    elseif ($p['condition'] === 'Baik') $cond_class = 'badge-cond-baik';
                    else $cond_class = 'badge-cond-layak';
                    ?>
                    <div class="col-6 col-md-3">
                        <div class="product-card h-100 d-flex flex-column justify-content-between p-3">
                            <div class="aspect-ratio overflow-hidden bg-light rounded mb-2" style="height: 180px;">
                                <img src="<?= htmlspecialchars($p['image']) ?>" alt="Product" class="w-100 h-100 object-fit-cover">
                            </div>
                            <div>
                                <div class="d-flex justify-content-between align-items-center mb-1">
                                    <span class="badge <?= $cond_class ?> px-2 py-1 rounded-sm" style="font-size:0.65rem;"><?= $p['condition'] ?></span>
                                    <span class="text-muted" style="font-size: 0.7rem;"><i class="bi bi-shop"></i> <?= htmlspecialchars(explode(' ', $p['store_name'])[0]) ?></span>
                                </div>
                                <h6 class="fw-bold text-dark text-truncate mb-1"><?= htmlspecialchars($p['title']) ?></h6>
                                <p class="text-muted mb-2" style="font-size:0.75rem;">Size: <strong><?= htmlspecialchars($p['size']) ?></strong></p>
                            </div>
                            <div class="d-flex justify-content-between align-items-center mt-2 pt-2 border-top">
                                <span class="fw-bold text-dark" style="font-size:0.9rem;"><?= formatRupiah($p['price']) ?></span>
                                <a href="index.php?add_to_cart=<?= $p['id'] ?>" class="btn btn-light btn-sm px-2 text-thrift-dark" title="Beli"><i class="bi bi-cart-plus"></i></a>
                            </div>
                        </div>
                    </div>
                <?php endforeach; ?>
            <?php endif; ?>
        </div>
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
