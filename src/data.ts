import { User, Product, Category, Order } from './types';

export const INITIAL_USERS: User[] = [
  {
    id: 'usr_admin',
    username: 'Admin Thriftify',
    email: 'admin@thriftify.com',
    password: 'admin123',
    role: 'admin',
    balance: 0,
    phone: '081234567890',
    address: 'HQ Thriftify, Jakarta Pusat'
  },
  {
    id: 'usr_seller1',
    username: 'Budi Vintage',
    email: 'vintage@thriftify.com',
    password: 'seller123',
    role: 'penjual',
    storeName: 'Retro & Vintage Thrift',
    storeDesc: 'Menjual pakaian vintage berkualitas tinggi dari tahun 80-an dan 90-an. Semua barang dicuci bersih, wangi, dan siap pakai!',
    storeLogo: 'https://images.unsplash.com/photo-1479064555552-3ef4979f8908?w=150&auto=format&fit=crop&q=60',
    balance: 750000,
    phone: '087788991122',
    address: 'Kec. Lowokwaru, Kota Malang'
  },
  {
    id: 'usr_seller2',
    username: 'Rizky Urban',
    email: 'urban@thriftify.com',
    password: 'seller123',
    role: 'penjual',
    storeName: 'Urban Preloved Store',
    storeDesc: 'Thrift shop pakaian casual, streetwear, dan outerwear modern ternama dengan harga terjangkau. 100% Original.',
    storeLogo: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=150&auto=format&fit=crop&q=60',
    balance: 320000,
    phone: '085522334455',
    address: 'Kec. Coblong, Kota Bandung'
  },
  {
    id: 'usr_buyer1',
    username: 'Yanu',
    email: 'bukanyanu24@gmail.com',
    password: 'buyer123',
    role: 'pembeli',
    balance: 1000000, // Rp 1.000.000 starting budget to make checkout testable easily!
    phone: '081398765432',
    address: 'Jl. Merdeka No. 12, Sleman, Yogyakarta'
  }
];

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat_tshirt', name: 'Kaos & T-Shirt', slug: 'kaos-tshirt' },
  { id: 'cat_kemeja', name: 'Kemeja', slug: 'kemeja' },
  { id: 'cat_outerwear', name: 'Jaket & Outerwear', slug: 'jaket-outerwear' },
  { id: 'cat_celana', name: 'Celana & Denim', slug: 'celana-denim' },
  { id: 'cat_sepatu', name: 'Sepatu & Sneakers', slug: 'sepatu-sneakers' },
  { id: 'cat_aksesoris', name: 'Aksesoris', slug: 'aksesoris' }
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod_1',
    title: 'Jaket Kulit Vintage Harajuku',
    price: 345000,
    description: 'Jaket kulit asli vintage model Harajuku style. Kulit tebal, puring dalam aman dan dingin, ritsleting YKK lancar jaya. Ada kikis tipis di bagian lipatan kerah belakang wajar karena usia, menambah estetika vintage.',
    size: 'L',
    condition: 'Sangat Baik',
    category: 'jaket-outerwear',
    stock: 1,
    image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&auto=format&fit=crop&q=80',
    sellerId: 'usr_seller1',
    sellerName: 'Retro & Vintage Thrift',
    dateAdded: '2026-07-01',
    status: 'active'
  },
  {
    id: 'prod_2',
    title: 'Flannel Shirt Patagonia Green',
    price: 180000,
    description: 'Kemeja flanel Patagonia warna hijau hutan kotak-kotak. Bahan katun tebal, sangat nyaman dipakai untuk harian maupun naik gunung. No minus, warna masih pekat, kancing lengkap.',
    size: 'M',
    condition: 'Sangat Baik',
    category: 'kemeja',
    stock: 1,
    image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=80',
    sellerId: 'usr_seller1',
    sellerName: 'Retro & Vintage Thrift',
    dateAdded: '2026-07-03',
    status: 'active'
  },
  {
    id: 'prod_3',
    title: 'Denim Levi\'s 501 Original USA',
    price: 420000,
    description: 'Celana denim jeans Levi\'s 501 kancing (button fly). Made in USA, warna medium wash, kikis alami di ujung kaki khas denim vintage. Potongan straight cut leguler yang timeless.',
    size: '32',
    condition: 'Baik',
    category: 'celana-denim',
    stock: 1,
    image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&auto=format&fit=crop&q=80',
    sellerId: 'usr_seller1',
    sellerName: 'Retro & Vintage Thrift',
    dateAdded: '2026-07-05',
    status: 'active'
  },
  {
    id: 'prod_4',
    title: 'Crewneck Champion Reverse Weave',
    price: 195000,
    description: 'Crewneck Champion Reverse Weave warna abu-abu misty. Bordir logo dada kecil dan logo C di lengan aman. Karet pergelangan tangan dan pinggang masih sangat kencang, no noda no bolong.',
    size: 'XL',
    condition: 'Sangat Baik',
    category: 'jaket-outerwear',
    stock: 1,
    image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&auto=format&fit=crop&q=80',
    sellerId: 'usr_seller2',
    sellerName: 'Urban Preloved Store',
    dateAdded: '2026-07-10',
    status: 'active'
  },
  {
    id: 'prod_5',
    title: 'Sneakers Converse 70s Parchment',
    price: 285000,
    description: 'Sepatu Converse Chuck Taylor 70s warna parchment / broken white high top. Sol masih tebal, heel patch terbaca jelas, insole empuk bawaan. Box original sudah hilang, nanti dikirim pakai box pengganti.',
    size: '42',
    condition: 'Baik',
    category: 'sepatu-sneakers',
    stock: 1,
    image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&auto=format&fit=crop&q=80',
    sellerId: 'usr_seller2',
    sellerName: 'Urban Preloved Store',
    dateAdded: '2026-07-11',
    status: 'active'
  },
  {
    id: 'prod_6',
    title: 'Kaos Vintage Band Nirvana 1993',
    price: 150000,
    description: 'Kaos band Nirvana vintage print, tag Anvil (reprint tahun awal 2000an). Kain katun lembut berbulu tipis karena pemakaian wajar (fade to grey aesthetic). Single stitch bagian lengan dan bawah.',
    size: 'L',
    condition: 'Layak Pakai',
    category: 'kaos-tshirt',
    stock: 1,
    image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600&auto=format&fit=crop&q=80',
    sellerId: 'usr_seller2',
    sellerName: 'Urban Preloved Store',
    dateAdded: '2026-07-12',
    status: 'active'
  },
  {
    id: 'prod_7',
    title: 'Kemeja Corduroy Carhartt Cokelat',
    price: 260000,
    description: 'Kemeja bahan corduroy merek Carhartt warna cokelat bata. Kain corduroy halus bermotif garis kecil khas. Logo Carhartt bordir di saku dada kiri masih sempurna, warna pekat tidak ada pudar.',
    size: 'XL',
    condition: 'Sangat Baik',
    category: 'kemeja',
    stock: 1,
    image: 'https://images.unsplash.com/photo-1611312449412-6cefac5dc3e4?w=600&auto=format&fit=crop&q=80',
    sellerId: 'usr_seller1',
    sellerName: 'Retro & Vintage Thrift',
    dateAdded: '2026-07-13',
    status: 'active'
  },
  {
    id: 'prod_8',
    title: 'Tas Tote Bag Canvas Filson',
    price: 135000,
    description: 'Tas jinjing kanvas tebal merek Filson. Sangat kuat untuk membawa laptop dan buku kuliah. Warna navy blue agak pudar cantik di sudut-sudut lipatan luar (patina kanvas alami). No sobek.',
    size: 'All Size',
    condition: 'Baik',
    category: 'aksesoris',
    stock: 1,
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&auto=format&fit=crop&q=80',
    sellerId: 'usr_seller2',
    sellerName: 'Urban Preloved Store',
    dateAdded: '2026-07-14',
    status: 'active'
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord_1',
    buyerId: 'usr_buyer1',
    buyerName: 'Yanu',
    items: [
      {
        productId: 'prod_6',
        title: 'Kaos Vintage Band Nirvana 1993',
        price: 150000,
        quantity: 1,
        sellerId: 'usr_seller2',
        image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600&auto=format&fit=crop&q=80'
      }
    ],
    totalPrice: 150000,
    status: 'selesai',
    shippingAddress: 'Jl. Merdeka No. 12, Sleman, Yogyakarta',
    paymentMethod: 'Saldo Thriftify',
    date: '2026-07-14',
    sellerId: 'usr_seller2'
  },
  {
    id: 'ord_2',
    buyerId: 'usr_buyer1',
    buyerName: 'Yanu',
    items: [
      {
        productId: 'prod_4',
        title: 'Crewneck Champion Reverse Weave',
        price: 195000,
        quantity: 1,
        sellerId: 'usr_seller2',
        image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&auto=format&fit=crop&q=80'
      }
    ],
    totalPrice: 195000,
    status: 'diproses',
    shippingAddress: 'Jl. Merdeka No. 12, Sleman, Yogyakarta',
    paymentMethod: 'Transfer Bank',
    date: '2026-07-15',
    sellerId: 'usr_seller2'
  }
];
