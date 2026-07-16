-- SQL Script for ThriftifyKu Database
-- Import this file in phpMyAdmin (MySQL) under XAMPP


-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'penjual', 'pembeli') NOT NULL,
    store_name VARCHAR(100) NULL,
    store_desc TEXT NULL,
    store_logo VARCHAR(255) NULL,
    balance INT DEFAULT 0,
    phone VARCHAR(20) NULL,
    address TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Categories Table
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Products Table
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    price INT NOT NULL,
    description TEXT NULL,
    size VARCHAR(20) NOT NULL,
    `condition` ENUM('Baru', 'Sangat Baik', 'Baik', 'Layak Pakai') NOT NULL,
    category_slug VARCHAR(100) NOT NULL,
    stock INT DEFAULT 1,
    image VARCHAR(255) NOT NULL,
    seller_id INT NOT NULL,
    status ENUM('active', 'sold') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Orders Table
CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(50) PRIMARY KEY,
    buyer_id INT NOT NULL,
    seller_id INT NOT NULL,
    total_price INT NOT NULL,
    status ENUM('pending', 'diproses', 'dikirim', 'selesai', 'dibatalkan') DEFAULT 'pending',
    shipping_address TEXT NOT NULL,
    payment_method VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (buyer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id VARCHAR(50) NOT NULL,
    product_id INT NOT NULL,
    price INT NOT NULL,
    quantity INT NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed Initial Data
INSERT INTO users (id, username, email, password, role, store_name, store_desc, store_logo, balance, phone, address) VALUES
(1, 'Admin ThriftifyKu', 'admin@thriftify.com', 'admin123', 'admin', NULL, NULL, NULL, 0, '081234567890', 'HQ ThriftifyKu, Jakarta Pusat'),
(2, 'Budi Vintage', 'vintage@thriftify.com', 'seller123', 'penjual', 'Retro & Vintage Thrift', 'Menjual pakaian vintage berkualitas tinggi dari tahun 80-an dan 90-an.', 'https://images.unsplash.com/photo-1479064555552-3ef4979f8908?w=150&auto=format&fit=crop&q=60', 750000, '087788991122', 'Kec. Lowokwaru, Kota Malang'),
(3, 'Rizky Urban', 'urban@thriftify.com', 'seller123', 'penjual', 'Urban Preloved Store', 'Thrift shop pakaian casual, streetwear, dan outerwear modern ternama.', 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=150&auto=format&fit=crop&q=60', 320000, '085522334455', 'Kec. Coblong, Kota Bandung'),
(4, 'Yanu Pembeli', 'pembeli@thriftify.com', 'buyer123', 'pembeli', NULL, NULL, NULL, 1000000, '081398765432', 'Jl. Merdeka No. 12, Sleman, Yogyakarta');

INSERT INTO categories (id, name, slug) VALUES
(1, 'Kaos & T-Shirt', 'kaos-tshirt'),
(2, 'Kemeja', 'kemeja'),
(3, 'Jaket & Outerwear', 'jaket-outerwear'),
(4, 'Celana & Denim', 'celana-denim'),
(5, 'Sepatu & Sneakers', 'sepatu-sneakers'),
(6, 'Aksesoris', 'aksesoris');

INSERT INTO products (id, title, price, description, size, `condition`, category_slug, stock, image, seller_id, status) VALUES
(1, 'Jaket Kulit Vintage Harajuku', 345000, 'Jaket kulit asli vintage model Harajuku style. Kulit tebal.', 'L', 'Sangat Baik', 'jaket-outerwear', 1, 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&auto=format&fit=crop&q=80', 2, 'active'),
(2, 'Flannel Shirt Patagonia Green', 180000, 'Kemeja flanel Patagonia warna hijau hutan kotak-kotak.', 'M', 'Sangat Baik', 'kemeja', 1, 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=80', 2, 'active'),
(3, 'Denim Levi\'s 501 Original USA', 420000, 'Celana denim jeans Levi\'s 501 kancing (button fly).', '32', 'Baik', 'celana-denim', 1, 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&auto=format&fit=crop&q=80', 2, 'active'),
(4, 'Crewneck Champion Reverse Weave', 195000, 'Crewneck Champion Reverse Weave warna abu-abu misty.', 'XL', 'Sangat Baik', 'jaket-outerwear', 1, 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&auto=format&fit=crop&q=80', 3, 'active');
