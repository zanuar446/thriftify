import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Product, ProductCondition, Order, OrderStatus } from '../types';
import { 
  Plus, Edit, Trash2, Package, Check, X, ShieldAlert,
  Calendar, MapPin, Store, Settings, Save, Sparkles, LogOut, FileText
} from 'lucide-react';

export const PenjualView: React.FC = () => {
  const { 
    products, categories, orders, currentUser, 
    addProduct, updateProduct, deleteProduct, updateOrderStatus, updateUser, logout
  } = useApp();

  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'orders' | 'shop'>('dashboard');
  
  // Create / Edit product states
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form states
  const [pTitle, setPTitle] = useState('');
  const [pPrice, setPPrice] = useState('');
  const [pDescription, setPDescription] = useState('');
  const [pSize, setPSize] = useState('');
  const [pCondition, setPCondition] = useState<ProductCondition>('Sangat Baik');
  const [pCategory, setPCategory] = useState('');
  const [pImage, setPImage] = useState('');

  // Shop Edit states
  const [shopName, setShopName] = useState(currentUser?.storeName || '');
  const [shopDesc, setShopDesc] = useState(currentUser?.storeDesc || '');
  const [shopLogo, setShopLogo] = useState(currentUser?.storeLogo || '');
  const [isEditingShop, setIsEditingShop] = useState(false);

  // Filter products for this specific seller
  const sellerProducts = products.filter(p => p.sellerId === currentUser?.id);
  const sellerOrders = orders.filter(o => o.sellerId === currentUser?.id);

  // Statistics calculation
  const totalActiveProducts = sellerProducts.filter(p => p.status === 'active').length;
  const totalSoldProducts = sellerProducts.filter(p => p.status === 'sold').length;
  const totalEarnings = sellerOrders.filter(o => o.status === 'selesai').reduce((sum, o) => sum + o.totalPrice, 0);
  const pendingOrdersCount = sellerOrders.filter(o => o.status === 'pending').length;

  const handleOpenAddForm = () => {
    setEditingProduct(null);
    setPTitle('');
    setPPrice('');
    setPDescription('');
    setPSize('');
    setPCondition('Sangat Baik');
    setPCategory(categories[0]?.slug || '');
    // Random vintage shirt/jacket image as template
    const placeholderImages = [
      'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=500&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?w=500&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=500&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1554412933-514a83d2f3c8?w=500&auto=format&fit=crop&q=80'
    ];
    setPImage(placeholderImages[Math.floor(Math.random() * placeholderImages.length)]);
    setShowAddForm(true);
  };

  const handleOpenEditForm = (p: Product) => {
    setEditingProduct(p);
    setPTitle(p.title);
    setPPrice(p.price.toString());
    setPDescription(p.description);
    setPSize(p.size);
    setPCondition(p.condition);
    setPCategory(p.category);
    setPImage(p.image);
    setShowAddForm(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = parseInt(pPrice);
    if (!pTitle || !priceNum || !pSize || !pCategory) {
      alert('Mohon lengkapi kolom yang wajib diisi!');
      return;
    }

    if (editingProduct) {
      // Update
      updateProduct(editingProduct.id, {
        title: pTitle,
        price: priceNum,
        description: pDescription,
        size: pSize,
        condition: pCondition,
        category: pCategory,
        image: pImage || 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=500&auto=format&fit=crop&q=80'
      });
      alert('Produk berhasil diperbarui!');
    } else {
      // Create
      addProduct({
        title: pTitle,
        price: priceNum,
        description: pDescription,
        size: pSize,
        condition: pCondition,
        category: pCategory,
        image: pImage || 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=500&auto=format&fit=crop&q=80',
        stock: 1
      });
      alert('Produk berhasil ditambahkan!');
    }

    setShowAddForm(false);
    setEditingProduct(null);
  };

  const handleDeleteProduct = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus produk preloved ini?')) {
      deleteProduct(id);
      alert('Produk berhasil dihapus!');
    }
  };

  const handleUpdateShop = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    updateUser({
      ...currentUser,
      storeName: shopName,
      storeDesc: shopDesc,
      storeLogo: shopLogo
    });
    
    setIsEditingShop(false);
    alert('Informasi toko berhasil disimpan!');
  };

  // Helper status color
  const getOrderStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'selesai': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'dibatalkan': return 'bg-red-50 text-red-700 border-red-100';
      case 'dikirim': return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'diproses': return 'bg-indigo-50 text-indigo-700 border-indigo-100';
      default: return 'bg-amber-50 text-amber-700 border-amber-100';
    }
  };

  return (
    <div className="min-h-screen bg-[#f3f6f4] flex flex-col md:flex-row">
      {/* Sidebar Seller */}
      <aside className="w-full md:w-64 bg-thrift-dark text-white p-5 flex flex-col justify-between border-r border-white/10 shrink-0">
        <div className="space-y-6">
          {/* Brand/Store Name */}
          <div className="pb-4 border-b border-white/10 flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-thrift-accent text-thrift-dark flex items-center justify-center font-bold text-lg">
              S
            </div>
            <div>
              <span className="text-[9px] uppercase tracking-wider font-semibold text-thrift-accent">Seller Panel</span>
              <h2 className="font-sans font-bold text-sm tracking-tight leading-none text-white truncate max-w-[150px]">
                {currentUser?.storeName || 'Toko Thrift Saya'}
              </h2>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1 text-xs">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full text-left px-3.5 py-2.5 rounded-md font-medium transition-colors flex items-center gap-2.5 ${
                activeTab === 'dashboard' ? 'bg-[#2d6a4f] text-white' : 'text-gray-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <FileText size={14} />
              Ikhtisar Toko
            </button>

            <button
              onClick={() => setActiveTab('products')}
              className={`w-full text-left px-3.5 py-2.5 rounded-md font-medium transition-colors flex items-center gap-2.5 ${
                activeTab === 'products' ? 'bg-[#2d6a4f] text-white' : 'text-gray-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <Package size={14} />
              Kelola Produk Preloved
            </button>

            <button
              onClick={() => setActiveTab('orders')}
              className={`w-full text-left px-3.5 py-2.5 rounded-md font-medium transition-colors flex items-center gap-2.5 ${
                activeTab === 'orders' ? 'bg-[#2d6a4f] text-white' : 'text-gray-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <Calendar size={14} />
              Kelola Pesanan
              {pendingOrdersCount > 0 && (
                <span className="ml-auto w-4 h-4 bg-red-500 text-white rounded-full text-[9px] flex items-center justify-center font-bold">
                  {pendingOrdersCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('shop')}
              className={`w-full text-left px-3.5 py-2.5 rounded-md font-medium transition-colors flex items-center gap-2.5 ${
                activeTab === 'shop' ? 'bg-[#2d6a4f] text-white' : 'text-gray-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <Store size={14} />
              Profil Toko
            </button>
          </nav>
        </div>

        {/* Small credit bottom */}
        <div className="pt-4 border-t border-white/10 space-y-2">
          <div className="text-[10px] text-gray-400 space-y-1">
            <p>Login sebagai Penjual</p>
            <p className="font-semibold text-white truncate">{currentUser?.username}</p>
          </div>
          <button 
            onClick={() => logout()}
            id="btn-seller-logout"
            className="w-full mt-1.5 flex items-center justify-center gap-2 py-1.5 px-3 rounded-md text-xs font-semibold text-red-200 bg-red-950/40 hover:bg-red-950/60 hover:text-white transition-all border border-red-800/30"
          >
            <LogOut size={12} />
            Keluar Akun
          </button>
        </div>
      </aside>

      {/* Main Seller Panels */}
      <main className="flex-1 p-4 md:p-6 space-y-6 overflow-y-auto">
        
        {/* DASHBOARD TAB */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-lg font-bold text-thrift-dark">Ikhtisar Kinerja Toko</h1>
              <p className="text-gray-500 text-xs">Statistik performa penjualan produk preloved Anda</p>
            </div>

            {/* Quick Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="bg-white border border-gray-200 p-4 rounded-lg flex items-center justify-between">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400">Total Produk Aktif</span>
                  <div className="text-xl font-bold text-gray-900">{totalActiveProducts} item</div>
                </div>
                <div className="p-2.5 rounded-md bg-thrift-pale text-thrift-emerald">
                  <Package size={20} />
                </div>
              </div>

              <div className="bg-white border border-gray-200 p-4 rounded-lg flex items-center justify-between">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400">Terjual (Sold Out)</span>
                  <div className="text-xl font-bold text-[#2d6a4f]">{totalSoldProducts} item</div>
                </div>
                <div className="p-2.5 rounded-md bg-green-50 text-[#2d6a4f]">
                  <Check size={20} />
                </div>
              </div>

              <div className="bg-white border border-gray-200 p-4 rounded-lg flex items-center justify-between">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400">Pesanan Baru</span>
                  <div className="text-xl font-bold text-amber-700">{pendingOrdersCount} Order</div>
                </div>
                <div className="p-2.5 rounded-md bg-amber-50 text-amber-700">
                  <Calendar size={20} />
                </div>
              </div>

              <div className="bg-white border border-gray-200 p-4 rounded-lg flex items-center justify-between">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400">Pendapatan Bersih</span>
                  <div className="text-lg font-bold text-gray-900 font-mono">Rp {totalEarnings.toLocaleString('id-ID')}</div>
                </div>
                <div className="p-2.5 rounded-md bg-blue-50 text-blue-600">
                  <Sparkles size={20} />
                </div>
              </div>
            </div>

            {/* Quick action section */}
            <div className="bg-white rounded-lg border border-gray-200 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1 text-center sm:text-left">
                <h3 className="font-bold text-xs text-gray-900">Siap melisting pakaian preloved baru?</h3>
                <p className="text-gray-400 text-[11px]">Unggah kaos vintage, sneakers, kemeja flanel, atau celana denim Anda sekarang.</p>
              </div>
              <button
                onClick={() => { setActiveTab('products'); handleOpenAddForm(); }}
                className="px-4 py-2 bg-thrift-emerald text-white rounded-md text-xs font-semibold hover:bg-opacity-95 transition-all shadow-xs flex items-center gap-1.5 shrink-0"
              >
                <Plus size={14} />
                Tambah Produk Baru
              </button>
            </div>

            {/* Recent Incoming Orders table */}
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider">
                  Daftar Pesanan Terbaru
                </h3>
                <button 
                  onClick={() => setActiveTab('orders')}
                  className="text-[11px] text-thrift-emerald hover:underline font-medium"
                >
                  Kelola Semua
                </button>
              </div>

              {sellerOrders.length === 0 ? (
                <div className="p-6 text-center text-xs text-gray-400">
                  Belum ada pesanan masuk untuk toko Anda.
                </div>
              ) : (
                <div className="overflow-x-auto text-xs">
                  <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-100 text-gray-500 font-semibold uppercase text-[10px]">
                      <tr>
                        <th className="p-3">Order ID</th>
                        <th className="p-3">Pembeli</th>
                        <th className="p-3">Total Tagihan</th>
                        <th className="p-3">Metode Bayar</th>
                        <th className="p-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-gray-700">
                      {sellerOrders.slice(0, 5).map((order) => (
                        <tr key={order.id} className="hover:bg-gray-50/50">
                          <td className="p-3 font-semibold">{order.id}</td>
                          <td className="p-3">{order.buyerName}</td>
                          <td className="p-3 font-mono font-medium">Rp {order.totalPrice.toLocaleString('id-ID')}</td>
                          <td className="p-3">{order.paymentMethod}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border capitalize ${getOrderStatusBadge(order.status)}`}>
                              {order.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* PRODUCTS MANAGEMENT TAB */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <h1 className="text-lg font-bold text-thrift-dark">Katalog Produk Preloved Anda</h1>
                <p className="text-gray-500 text-xs">Daftar pakaian bekas yang dipublikasikan di Thriftify</p>
              </div>

              <button
                onClick={handleOpenAddForm}
                className="px-3.5 py-1.5 bg-thrift-dark text-white rounded-md text-xs font-semibold hover:bg-opacity-95 transition-all shadow-xs flex items-center gap-1"
              >
                <Plus size={14} />
                Tambah Produk
              </button>
            </div>

            {/* Add / Edit Form Modal (inline representation for clarity) */}
            {showAddForm && (
              <form onSubmit={handleSaveProduct} className="bg-white border-2 border-thrift-emerald rounded-lg p-5 space-y-4 shadow-sm">
                <h2 className="text-xs font-bold uppercase tracking-wider text-thrift-emerald border-b border-gray-100 pb-2">
                  {editingProduct ? '✏️ Edit Produk Preloved' : '👕 Tambah Produk Preloved Baru'}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  {/* Title */}
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700 block">Nama Produk *</label>
                    <input 
                      type="text" 
                      placeholder="Contoh: Crewneck Champion Vintage Grey" 
                      value={pTitle}
                      onChange={(e) => setPTitle(e.target.value)}
                      className="w-full p-2 border border-gray-200 rounded-md focus:outline-none focus:border-thrift-emerald bg-gray-50"
                      required
                    />
                  </div>

                  {/* Price */}
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700 block">Harga Jual (Rupiah) *</label>
                    <input 
                      type="number" 
                      placeholder="Contoh: 180000" 
                      value={pPrice}
                      onChange={(e) => setPPrice(e.target.value)}
                      className="w-full p-2 border border-gray-200 rounded-md focus:outline-none focus:border-thrift-emerald bg-gray-50"
                      required
                    />
                  </div>

                  {/* Size */}
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700 block">Ukuran (Size) *</label>
                    <input 
                      type="text" 
                      placeholder="Contoh: L, XL, 32, All Size" 
                      value={pSize}
                      onChange={(e) => setPSize(e.target.value)}
                      className="w-full p-2 border border-gray-200 rounded-md focus:outline-none focus:border-thrift-emerald bg-gray-50"
                      required
                    />
                  </div>

                  {/* Condition */}
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700 block">Kondisi Barang *</label>
                    <select 
                      value={pCondition}
                      onChange={(e) => setPCondition(e.target.value as ProductCondition)}
                      className="w-full p-2 border border-gray-200 rounded-md focus:outline-none focus:border-thrift-emerald bg-gray-50"
                    >
                      <option value="Baru">Baru (BNWT)</option>
                      <option value="Sangat Baik">Sangat Baik (Sangat Minim Pemakaian)</option>
                      <option value="Baik">Baik (Ada Pemakaian Wajar)</option>
                      <option value="Layak Pakai">Layak Pakai (Ada Minus Halus/Pudar)</option>
                    </select>
                  </div>

                  {/* Category */}
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700 block">Kategori Produk *</label>
                    <select 
                      value={pCategory}
                      onChange={(e) => setPCategory(e.target.value)}
                      className="w-full p-2 border border-gray-200 rounded-md focus:outline-none focus:border-thrift-emerald bg-gray-50"
                      required
                    >
                      {categories.map(c => (
                        <option key={c.id} value={c.slug}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Image URL */}
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700 block">Foto Produk (URL Gambar) *</label>
                    <input 
                      type="text" 
                      placeholder="Masukkan URL Gambar..." 
                      value={pImage}
                      onChange={(e) => setPImage(e.target.value)}
                      className="w-full p-2 border border-gray-200 rounded-md focus:outline-none focus:border-thrift-emerald bg-gray-50"
                    />
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-1 text-xs">
                  <label className="font-semibold text-gray-700 block">Deskripsi & Minus Barang</label>
                  <textarea 
                    rows={3}
                    placeholder="Sebutkan detail bahan, kecacatan, noda tipis, dll..." 
                    value={pDescription}
                    onChange={(e) => setPDescription(e.target.value)}
                    className="w-full p-2 border border-gray-200 rounded-md focus:outline-none focus:border-thrift-emerald bg-gray-50 font-sans"
                  />
                </div>

                <div className="flex gap-2 justify-end text-xs">
                  <button 
                    type="button" 
                    onClick={() => { setShowAddForm(false); setEditingProduct(null); }}
                    className="px-4 py-2 border border-gray-200 text-gray-700 rounded-md font-medium hover:bg-gray-50 transition-colors"
                  >
                    Batal
                  </button>
                  <button 
                    type="submit"
                    className="px-5 py-2 bg-thrift-emerald text-white rounded-md font-semibold hover:bg-opacity-95 transition-colors"
                  >
                    Simpan Produk
                  </button>
                </div>
              </form>
            )}

            {/* Products Grid list */}
            {sellerProducts.length === 0 ? (
              <div className="bg-white border border-gray-200 p-12 text-center rounded-lg">
                <Package size={32} className="mx-auto text-gray-300 mb-2" />
                <p className="text-gray-700 font-medium text-sm">Belum ada barang terdaftar</p>
                <p className="text-gray-400 text-xs">Ayo melisting produk pertama Anda hari ini!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {sellerProducts.map(p => (
                  <div key={p.id} className="bg-white border border-gray-200 rounded-lg overflow-hidden flex flex-col justify-between shadow-xs">
                    <div className="flex gap-3 p-3">
                      <div className="w-20 h-20 bg-gray-100 rounded overflow-hidden flex-shrink-0 border border-gray-100">
                        <img src={p.image} alt={p.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      </div>
                      <div className="text-xs space-y-1">
                        <span className={`px-1.5 py-0.5 rounded-sm text-[9px] font-bold border capitalize ${
                          p.status === 'sold' ? 'bg-red-50 text-red-700 border-red-100' : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                        }`}>
                          {p.status === 'sold' ? 'Terjual (Sold Out)' : 'Aktif (Disewa/Dijual)'}
                        </span>
                        <h3 className="font-semibold text-gray-800 line-clamp-2">{p.title}</h3>
                        <p className="text-gray-400 text-[10px]">Size: {p.size} • {p.condition}</p>
                        <p className="font-bold text-gray-900">Rp {p.price.toLocaleString('id-ID')}</p>
                      </div>
                    </div>

                    <div className="bg-gray-50 border-t border-gray-100 px-3 py-2.5 flex justify-end gap-2 text-xs">
                      <button
                        onClick={() => handleOpenEditForm(p)}
                        className="px-2.5 py-1 border border-gray-200 text-gray-700 hover:bg-white rounded-md text-[11px] font-semibold transition-colors flex items-center gap-1"
                      >
                        <Edit size={12} />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(p.id)}
                        className="px-2.5 py-1 border border-red-100 text-red-600 hover:bg-red-50 rounded-md text-[11px] font-semibold transition-colors flex items-center gap-1"
                      >
                        <Trash2 size={12} />
                        Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ORDERS MANAGEMENT TAB */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-lg font-bold text-thrift-dark">Manajemen Pesanan Masuk</h1>
              <p className="text-gray-500 text-xs">Kelola proses pengepakan, pengiriman, dan pembatalan pesanan konsumen</p>
            </div>

            {sellerOrders.length === 0 ? (
              <div className="bg-white border border-gray-200 p-12 text-center rounded-lg">
                <Calendar size={32} className="mx-auto text-gray-300 mb-2" />
                <p className="text-gray-700 font-medium text-sm">Belum ada pesanan masuk</p>
                <p className="text-gray-400 text-xs">Ketika pembeli melakukan checkout, detail pesanan akan muncul di sini.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {sellerOrders.map(order => (
                  <div key={order.id} className="bg-white border border-gray-200 rounded-lg p-4 space-y-3 shadow-xs">
                    {/* Header bar */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-2 text-xs">
                      <div>
                        Order ID: <strong className="text-gray-900 font-bold">{order.id}</strong>
                        <span className="text-gray-400 mx-2">|</span>
                        Tanggal: <span className="text-gray-600 font-medium">{order.date}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border capitalize ${getOrderStatusBadge(order.status)}`}>
                        {order.status}
                      </span>
                    </div>

                    {/* Customer info */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-gray-600 bg-gray-50 p-3 rounded border border-gray-100">
                      <div>
                        <span className="text-gray-400 block text-[10px]">Nama Pembeli</span>
                        <strong className="text-gray-800 block font-semibold">{order.buyerName}</strong>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[10px] flex items-center gap-0.5">
                          <MapPin size={10} />
                          Alamat Pengiriman
                        </span>
                        <p className="text-gray-800 block font-medium leading-relaxed">{order.shippingAddress}</p>
                      </div>
                    </div>

                    {/* Items */}
                    <div className="space-y-2 text-xs">
                      <h4 className="font-semibold text-gray-800">Detail Pakaian Preloved:</h4>
                      {order.items.map(item => (
                        <div key={item.productId} className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded overflow-hidden bg-gray-50 border border-gray-100 flex-shrink-0">
                            <img src={item.image} alt={item.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          </div>
                          <div>
                            <h5 className="font-semibold text-gray-800">{item.title}</h5>
                            <p className="text-gray-500 text-[10px]">Rp {item.price.toLocaleString('id-ID')} x {item.quantity} pcs</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Lower summary & update button */}
                    <div className="pt-2 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div>
                        Total Pendapatan: <strong className="text-gray-900 font-bold font-mono text-sm">Rp {order.totalPrice.toLocaleString('id-ID')}</strong>
                      </div>

                      {/* Action trigger states */}
                      <div className="flex gap-1.5">
                        {order.status === 'pending' && (
                          <>
                            <button
                              onClick={() => {
                                updateOrderStatus(order.id, 'diproses');
                                alert('Pesanan disetujui! Segera kemas dan siapkan barang untuk dikirim.');
                              }}
                              className="px-3 py-1.5 bg-thrift-emerald text-white font-semibold rounded-md hover:bg-opacity-95 transition-colors text-[11px]"
                            >
                              Terima & Proses Pesanan
                            </button>
                            <button
                              onClick={() => {
                                if (confirm('Apakah Anda yakin ingin menolak pesanan ini? Saldo pembeli akan dikembalikan.')) {
                                  updateOrderStatus(order.id, 'dibatalkan');
                                  alert('Pesanan dibatalkan.');
                                }
                              }}
                              className="px-3 py-1.5 border border-red-200 text-red-600 hover:bg-red-50 rounded-md text-[11px] font-semibold transition-colors"
                            >
                              Tolak
                            </button>
                          </>
                        )}

                        {order.status === 'diproses' && (
                          <button
                            onClick={() => {
                              updateOrderStatus(order.id, 'dikirim');
                              alert('Pesanan berhasil diubah ke status DIKIRIM. Berikan resi ke pembeli.');
                            }}
                            className="px-3 py-1.5 bg-blue-600 text-white font-semibold rounded-md hover:bg-opacity-95 transition-colors text-[11px]"
                          >
                            Kirim Barang (Isi Resi)
                          </button>
                        )}

                        {order.status === 'dikirim' && (
                          <button
                            onClick={() => {
                              updateOrderStatus(order.id, 'selesai');
                              alert('Pesanan telah diselesaikan! Dana sebesar Rp ' + order.totalPrice.toLocaleString('id-ID') + ' telah ditambahkan ke Saldo Penjualan Anda.');
                            }}
                            className="px-3 py-1.5 bg-emerald-600 text-white font-semibold rounded-md hover:bg-opacity-95 transition-colors text-[11px]"
                          >
                            Selesaikan Pesanan (Konfirmasi Sampai)
                          </button>
                        )}

                        {order.status === 'selesai' && (
                          <span className="text-emerald-600 font-semibold flex items-center gap-1 text-[11px]">
                            <Check size={14} />
                            Dana Sudah Masuk Ke Dompet Toko
                          </span>
                        )}

                        {order.status === 'dibatalkan' && (
                          <span className="text-red-500 font-semibold flex items-center gap-1 text-[11px]">
                            <X size={14} />
                            Order Dibatalkan (Dana Dikembalikan)
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SHOP PROFILE TAB */}
        {activeTab === 'shop' && currentUser && (
          <div className="space-y-6 max-w-2xl">
            <div>
              <h1 className="text-lg font-bold text-thrift-dark">Pengaturan Toko Thriftify</h1>
              <p className="text-gray-500 text-xs">Kelola profil usaha preloved yang dilihat oleh jutaan pembeli</p>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-5 space-y-4 shadow-xs">
              {!isEditingShop ? (
                <div className="space-y-4">
                  {/* Banner Logo display */}
                  <div className="flex items-center gap-4 pb-4 border-b border-gray-100">
                    <div className="w-16 h-16 rounded-md bg-gray-100 overflow-hidden border border-gray-200">
                      <img 
                        src={currentUser.storeLogo || 'https://images.unsplash.com/photo-1479064555552-3ef4979f8908?w=150&auto=format&fit=crop&q=60'} 
                        alt="Store logo banner" 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="space-y-1">
                      <h2 className="font-bold text-gray-900 text-base">{currentUser.storeName || 'Toko Thrift Saya'}</h2>
                      <p className="text-gray-400 text-xs">Penjual Terpercaya • Malang, Jawa Timur</p>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div>
                      <span className="text-gray-400 font-medium block">Deskripsi Profil Toko</span>
                      <p className="text-gray-700 bg-gray-50 p-3 rounded border border-gray-100 leading-relaxed font-sans">
                        {currentUser.storeDesc || 'Belum ada deskripsi profil toko. Berikan deskripsi menarik agar calon pembeli percaya.'}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                      <div>
                        <span className="text-gray-400 font-medium block">Nomor HP Toko</span>
                        <strong className="text-gray-800">{currentUser.phone || '08xx-xxxx-xxxx'}</strong>
                      </div>
                      <div>
                        <span className="text-gray-400 font-medium block">Email Toko</span>
                        <strong className="text-gray-800">{currentUser.email}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={() => {
                        setShopName(currentUser.storeName || '');
                        setShopDesc(currentUser.storeDesc || '');
                        setShopLogo(currentUser.storeLogo || '');
                        setIsEditingShop(true);
                      }}
                      className="px-3.5 py-1.5 border border-thrift-dark text-thrift-dark hover:bg-thrift-pale rounded-md text-xs font-semibold transition-all flex items-center gap-1"
                    >
                      <Settings size={13} />
                      Ubah Informasi Toko
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleUpdateShop} className="space-y-4 text-xs">
                  {/* Store Name input */}
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700 block">Nama Toko *</label>
                    <input 
                      type="text" 
                      value={shopName}
                      onChange={(e) => setShopName(e.target.value)}
                      placeholder="Masukkan nama thrift shop..."
                      className="w-full p-2 border border-gray-200 rounded-md focus:outline-none focus:border-thrift-emerald bg-gray-50"
                      required
                    />
                  </div>

                  {/* Store Logo input */}
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700 block">URL Logo / Sampul Toko</label>
                    <input 
                      type="text" 
                      value={shopLogo}
                      onChange={(e) => setShopLogo(e.target.value)}
                      placeholder="Masukkan URL foto profil/logo..."
                      className="w-full p-2 border border-gray-200 rounded-md focus:outline-none focus:border-thrift-emerald bg-gray-50"
                    />
                  </div>

                  {/* Store description */}
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700 block">Deskripsi Toko</label>
                    <textarea 
                      rows={4}
                      value={shopDesc}
                      onChange={(e) => setShopDesc(e.target.value)}
                      placeholder="Contoh: Kami menjual sneakers Nike, Adidas, Converse preloved original dari kolektor luar negeri dengan kondisi 90% ke atas..."
                      className="w-full p-2 border border-gray-200 rounded-md focus:outline-none focus:border-thrift-emerald bg-gray-50 font-sans"
                    />
                  </div>

                  <div className="flex gap-2 justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => setIsEditingShop(false)}
                      className="px-4 py-1.5 border border-gray-200 text-gray-700 rounded-md font-medium hover:bg-gray-50 transition-colors"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-thrift-emerald text-white rounded-md font-semibold hover:bg-opacity-95 transition-colors flex items-center gap-1"
                    >
                      <Save size={13} />
                      Simpan Perubahan
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
