import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Product, ProductCondition } from '../types';
import { 
  Search, ShoppingCart, User, Package, Calendar, MapPin, 
  CreditCard, CheckCircle2, Star, Eye, Trash2, ArrowLeft,
  ChevronRight, Sparkles, Store, Phone, Plus, Minus, LogOut
} from 'lucide-react';

export const PembeliView: React.FC = () => {
  const { 
    products, categories, cart, orders, currentUser, 
    addToCart, removeFromCart, updateCartQuantity, checkout, updateUser, cancelOrder, clearCart, logout
  } = useApp();

  const [activeTab, setActiveTab] = useState<'home' | 'detail' | 'cart' | 'orders' | 'profile'>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  // Search and filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedCondition, setSelectedCondition] = useState<string>('all');

  // Checkout states
  const [shippingAddress, setShippingAddress] = useState(currentUser?.address || '');
  const [paymentMethod, setPaymentMethod] = useState('Saldo Thriftify');
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'shipping' | 'success'>('cart');
  const [checkoutError, setCheckoutError] = useState('');

  // Top Up states
  const [topUpAmount, setTopUpAmount] = useState('');
  const [showTopUp, setShowTopUp] = useState(false);

  // Filtered products
  const filteredProducts = products.filter(p => {
    if (p.status !== 'active') return false;
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    const matchesCondition = selectedCondition === 'all' || p.condition === selectedCondition;
    return matchesSearch && matchesCategory && matchesCondition;
  });

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
    setActiveTab('detail');
  };

  const handleAddToCart = (product: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product);
    // Visual feedback
    alert(`Berhasil menambahkan "${product.title}" ke keranjang!`);
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError('');

    if (!shippingAddress.trim()) {
      setCheckoutError('Alamat pengiriman wajib diisi.');
      return;
    }

    const res = checkout(shippingAddress, paymentMethod);
    if (res.success) {
      setCheckoutStep('success');
    } else {
      setCheckoutError(res.error || 'Terjadi kesalahan saat checkout.');
    }
  };

  const handleTopUp = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseInt(topUpAmount);
    if (!amount || amount <= 0) return;

    if (currentUser) {
      updateUser({
        ...currentUser,
        balance: currentUser.balance + amount
      });
      alert(`Berhasil mengisi saldo sebesar Rp ${amount.toLocaleString('id-ID')}!`);
      setTopUpAmount('');
      setShowTopUp(false);
    }
  };

  const totalCartPrice = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);

  // Condition Badge Color helper
  const getConditionColor = (cond: ProductCondition) => {
    switch (cond) {
      case 'Baru': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Sangat Baik': return 'bg-teal-50 text-teal-700 border-teal-200';
      case 'Baik': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Layak Pakai': return 'bg-amber-50 text-amber-700 border-amber-200';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-[#f3f6f4] flex flex-col">
      {/* Buyer Header */}
      <header className="bg-white border-b border-gray-200 sticky top-[41px] z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div 
            onClick={() => { setActiveTab('home'); setSelectedProduct(null); }}
            className="flex items-center gap-2 cursor-pointer"
          >
            <div className="w-8 h-8 rounded-md bg-thrift-dark flex items-center justify-center text-white font-bold text-lg">
              T
            </div>
            <span className="font-sans font-bold text-lg tracking-tight text-thrift-dark">
              ThriftifyKu
            </span>
          </div>

          {/* Quick Nav */}
          <nav className="flex items-center gap-1">
            <button 
              onClick={() => { setActiveTab('home'); setSelectedProduct(null); }}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                activeTab === 'home' || activeTab === 'detail'
                  ? 'bg-thrift-pale text-thrift-dark'
                  : 'text-gray-600 hover:text-thrift-dark hover:bg-gray-100'
              }`}
            >
              Jelajah
            </button>
            <button 
              onClick={() => { setActiveTab('cart'); setCheckoutStep('cart'); }}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors relative flex items-center gap-1.5 ${
                activeTab === 'cart'
                  ? 'bg-thrift-pale text-thrift-dark'
                  : 'text-gray-600 hover:text-thrift-dark hover:bg-gray-100'
              }`}
            >
              <ShoppingCart size={14} />
              <span className="hidden sm:inline">Keranjang</span>
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full text-[9px] flex items-center justify-center font-bold">
                  {cart.length}
                </span>
              )}
            </button>
            <button 
              onClick={() => setActiveTab('orders')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors relative flex items-center gap-1.5 ${
                activeTab === 'orders'
                  ? 'bg-thrift-pale text-thrift-dark'
                  : 'text-gray-600 hover:text-thrift-dark hover:bg-gray-100'
              }`}
            >
              <Package size={14} />
              <span className="hidden sm:inline">Pesanan Saya</span>
              {orders.filter(o => o.buyerId === currentUser?.id && o.status !== 'selesai' && o.status !== 'dibatalkan').length > 0 && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-thrift-accent rounded-full"></span>
              )}
            </button>
            <button 
              onClick={() => setActiveTab('profile')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 ${
                activeTab === 'profile'
                  ? 'bg-thrift-pale text-thrift-dark'
                  : 'text-gray-600 hover:text-thrift-dark hover:bg-gray-100'
              }`}
            >
              <User size={14} />
              <span className="hidden sm:inline">Profil</span>
            </button>
            <button 
              onClick={() => logout()}
              id="btn-buyer-logout"
              className="px-3 py-1.5 rounded-md text-xs font-medium text-red-600 hover:text-red-700 hover:bg-red-50 transition-colors flex items-center gap-1.5"
            >
              <LogOut size={14} />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6">
        
        {/* HOMEPAGE VIEW */}
        {activeTab === 'home' && (
          <div className="space-y-6">
            {/* Promo Banner / Hero Section */}
            <div className="bg-thrift-dark text-white rounded-lg p-6 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative">
              <div className="space-y-3 max-w-xl z-10">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-thrift-accent text-xs font-medium">
                  <Sparkles size={12} />
                  100% Produk Preloved Pilihan
                </div>
                <h1 className="text-2xl md:text-4xl font-bold tracking-tight leading-tight">
                  Tampil Keren & Ramah Lingkungan dengan Thriftify
                </h1>
                <p className="text-gray-300 text-xs md:text-sm">
                  Temukan ribuan pakaian bekas berkualitas tinggi langsung dari kolektor dan penjual terpercaya se-Indonesia. Bersih, wangi, original, dan siap pakai.
                </p>
                <div className="pt-2 flex flex-wrap gap-2 text-xs">
                  <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-sm text-gray-200">✨ Disortir Manual</span>
                  <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-sm text-gray-200">👕 Kondisi Terbaik</span>
                  <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-sm text-gray-200">🌿 Kurangi Jejak Karbon</span>
                </div>
              </div>
              
              <div className="w-full md:w-80 h-40 md:h-52 bg-white/5 border border-white/15 rounded-lg overflow-hidden flex items-center justify-center relative">
                <img 
                  src="https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=400&auto=format&fit=crop&q=80" 
                  alt="Thrift clothes hanger banner" 
                  className="object-cover w-full h-full opacity-80"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-thrift-dark via-thrift-dark/30 to-transparent"></div>
                <span className="absolute bottom-3 left-3 text-[10px] uppercase tracking-wider font-mono bg-thrift-accent text-thrift-dark font-semibold px-2 py-0.5 rounded-xs">
                  #WearPreloved
                </span>
              </div>
            </div>

            {/* Filter and Search Section */}
            <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
              {/* Search input */}
              <div className="relative w-full md:max-w-md">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                  <Search size={16} />
                </span>
                <input 
                  type="text" 
                  placeholder="Cari jaket vintage, kemeja flanel, Levi's..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-md text-sm focus:outline-none focus:border-thrift-emerald focus:ring-1 focus:ring-thrift-emerald bg-gray-50"
                />
              </div>

              {/* Filters dropdown */}
              <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end">
                <div className="flex items-center gap-1.5 text-xs text-gray-500 pr-2">
                  <span>Kategori:</span>
                  <select 
                    value={selectedCategory} 
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="border border-gray-200 rounded-md py-1 px-2.5 bg-white text-gray-700 font-medium text-xs focus:outline-none focus:border-thrift-emerald"
                  >
                    <option value="all">Semua Kategori</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.slug}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                  <span>Kondisi:</span>
                  <select 
                    value={selectedCondition} 
                    onChange={(e) => setSelectedCondition(e.target.value)}
                    className="border border-gray-200 rounded-md py-1 px-2.5 bg-white text-gray-700 font-medium text-xs focus:outline-none focus:border-thrift-emerald"
                  >
                    <option value="all">Semua Kondisi</option>
                    <option value="Baru">Baru (BNWT)</option>
                    <option value="Sangat Baik">Sangat Baik</option>
                    <option value="Baik">Baik</option>
                    <option value="Layak Pakai">Layak Pakai</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Product Section Title */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-thrift-dark">Koleksi Terkini</h2>
                <p className="text-gray-500 text-xs">Pakaian preloved terbaik yang baru saja ditambahkan</p>
              </div>
              <span className="text-xs text-thrift-emerald font-medium">
                {filteredProducts.length} Produk ditemukan
              </span>
            </div>

            {/* Product Grid */}
            {filteredProducts.length === 0 ? (
              <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                <Search size={32} className="mx-auto text-gray-300 mb-2" />
                <p className="text-gray-600 font-medium text-sm">Produk tidak ditemukan</p>
                <p className="text-gray-400 text-xs mt-1">Coba sesuaikan kata kunci pencarian atau ganti filter kategori.</p>
                <button 
                  onClick={() => { setSearchQuery(''); setSelectedCategory('all'); setSelectedCondition('all'); }}
                  className="mt-4 px-4 py-2 bg-thrift-pale text-thrift-dark text-xs font-semibold rounded-md hover:bg-gray-100 transition-colors"
                >
                  Reset Semua Filter
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {filteredProducts.map((p) => (
                  <div 
                    key={p.id}
                    onClick={() => handleProductClick(p)}
                    className="bg-white rounded-lg border border-gray-200 overflow-hidden cursor-pointer hover:shadow-md transition-shadow flex flex-col group"
                  >
                    {/* Product Image */}
                    <div className="aspect-[4/3] bg-gray-100 relative overflow-hidden">
                      <img 
                        src={p.image} 
                        alt={p.title} 
                        className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                        referrerPolicy="no-referrer"
                      />
                      <span className="absolute bottom-2 left-2 bg-black/60 text-white text-[10px] font-semibold px-2 py-0.5 rounded-sm">
                        Size {p.size}
                      </span>
                    </div>

                    {/* Product Details */}
                    <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className={`text-[9px] font-semibold px-2 py-0.5 border rounded-xs ${getConditionColor(p.condition)}`}>
                            {p.condition}
                          </span>
                          <span className="text-[10px] text-gray-400 flex items-center gap-0.5">
                            <Store size={10} />
                            {p.sellerName.split(' ')[0]}
                          </span>
                        </div>
                        <h3 className="text-xs font-semibold text-gray-800 line-clamp-2 pt-1 group-hover:text-thrift-emerald">
                          {p.title}
                        </h3>
                      </div>

                      <div className="pt-2 flex items-center justify-between">
                        <span className="text-xs font-bold text-gray-900">
                          Rp {p.price.toLocaleString('id-ID')}
                        </span>
                        
                        <button
                          onClick={(e) => handleAddToCart(p, e)}
                          className="p-1.5 rounded-md bg-thrift-pale text-thrift-dark hover:bg-thrift-emerald hover:text-white transition-colors"
                          title="Tambah ke Keranjang"
                        >
                          <ShoppingCart size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* DETAIL PRODUK VIEW */}
        {activeTab === 'detail' && selectedProduct && (
          <div className="space-y-6">
            <button 
              onClick={() => setActiveTab('home')}
              className="flex items-center gap-1.5 text-xs text-gray-600 hover:text-thrift-dark font-medium cursor-pointer"
            >
              <ArrowLeft size={14} />
              Kembali ke Jelajah
            </button>

            <div className="bg-white rounded-lg border border-gray-200 shadow-xs p-4 md:p-6 grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
              {/* Image side */}
              <div className="space-y-3">
                <div className="aspect-[4/3] rounded-md overflow-hidden bg-gray-100 border border-gray-200">
                  <img 
                    src={selectedProduct.image} 
                    alt={selectedProduct.title} 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="flex gap-2">
                  <div className="w-20 h-16 rounded border border-thrift-emerald overflow-hidden bg-gray-50 p-0.5">
                    <img src={selectedProduct.image} alt="thumb" className="w-full h-full object-cover rounded-xs" referrerPolicy="no-referrer" />
                  </div>
                </div>
              </div>

              {/* Text side */}
              <div className="flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-semibold px-2 py-0.5 border rounded-xs ${getConditionColor(selectedProduct.condition)}`}>
                      Kondisi: {selectedProduct.condition}
                    </span>
                    <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-xs border border-gray-200 font-medium">
                      Ukuran: {selectedProduct.size}
                    </span>
                  </div>

                  <h1 className="text-lg md:text-xl font-bold text-gray-900 leading-snug">
                    {selectedProduct.title}
                  </h1>

                  <div className="text-xl font-bold text-thrift-dark">
                    Rp {selectedProduct.price.toLocaleString('id-ID')}
                  </div>

                  <div className="border-t border-b border-gray-100 py-3 my-2 space-y-2">
                    <h3 className="text-xs font-semibold text-gray-800">Deskripsi Barang:</h3>
                    <p className="text-gray-600 text-xs leading-relaxed whitespace-pre-wrap">
                      {selectedProduct.description}
                    </p>
                  </div>

                  {/* Seller info */}
                  <div className="flex items-center gap-3 bg-thrift-pale/50 p-3 rounded-md border border-gray-100">
                    <div className="w-10 h-10 rounded-full bg-thrift-emerald text-white font-bold flex items-center justify-center text-sm shadow-xs">
                      {selectedProduct.sellerName.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-gray-900 flex items-center gap-1">
                        <Store size={12} className="text-thrift-emerald" />
                        {selectedProduct.sellerName}
                      </h4>
                      <p className="text-[10px] text-gray-500">Penjual Terverifikasi • Jakarta</p>
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    onClick={() => {
                      addToCart(selectedProduct);
                      setActiveTab('cart');
                      setCheckoutStep('cart');
                    }}
                    className="flex-1 py-2.5 px-4 bg-thrift-dark text-white rounded-md text-xs font-semibold hover:bg-opacity-95 transition-colors shadow-xs"
                  >
                    Beli Langsung
                  </button>
                  <button
                    onClick={(e) => handleAddToCart(selectedProduct, e)}
                    className="py-2.5 px-4 border border-thrift-dark text-thrift-dark hover:bg-thrift-pale rounded-md text-xs font-semibold transition-colors flex items-center gap-1"
                  >
                    <ShoppingCart size={14} />
                    Masukkan Keranjang
                  </button>
                </div>
              </div>
            </div>

            {/* Additional Safe shopping guidelines */}
            <div className="bg-amber-50 text-amber-900 p-4 rounded-md border border-amber-100 text-xs space-y-1">
              <strong className="font-semibold flex items-center gap-1 text-amber-950">
                💡 Panduan Belanja Aman di Thriftify
              </strong>
              <p className="text-gray-700">
                Setiap barang di Thriftify hanya tersedia 1 buah (one of a kind). Segera lakukan checkout sebelum diambil pembeli lain. Saldo Anda aman dan hanya akan diteruskan ke penjual setelah Anda mengonfirmasi bahwa pesanan telah sampai dan sesuai.
              </p>
            </div>
          </div>
        )}

        {/* CART / CHECKOUT VIEW */}
        {activeTab === 'cart' && (
          <div className="space-y-6">
            <h1 className="text-lg font-bold text-thrift-dark flex items-center gap-2">
              <ShoppingCart size={20} className="text-thrift-emerald" />
              Keranjang Belanja
            </h1>

            {cart.length === 0 && checkoutStep !== 'success' ? (
              <div className="bg-white border border-gray-200 p-12 rounded-lg text-center space-y-4">
                <ShoppingCart size={32} className="mx-auto text-gray-300" />
                <div>
                  <p className="text-gray-700 font-medium text-sm">Keranjang Anda masih kosong</p>
                  <p className="text-gray-400 text-xs mt-1">Isi keranjang Anda dengan berbagai pakaian preloved menawan.</p>
                </div>
                <button 
                  onClick={() => setActiveTab('home')}
                  className="px-4 py-2 bg-thrift-dark text-white text-xs font-semibold rounded-md hover:bg-opacity-95 transition-colors"
                >
                  Mulai Jelajah
                </button>
              </div>
            ) : (
              <div>
                {/* CHECKOUT STEP: CART LIST */}
                {checkoutStep === 'cart' && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Items list */}
                    <div className="lg:col-span-2 space-y-3">
                      {cart.map((item) => (
                        <div 
                          key={item.productId}
                          className="bg-white border border-gray-200 p-3 rounded-lg flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-16 h-16 rounded overflow-hidden bg-gray-50 border border-gray-100 flex-shrink-0">
                              <img src={item.product.image} alt={item.product.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            </div>
                            <div>
                              <span className="text-[9px] font-medium text-gray-400 bg-gray-50 border border-gray-100 px-1.5 py-0.5 rounded-sm">
                                {item.product.condition}
                              </span>
                              <h3 className="text-xs font-semibold text-gray-800 line-clamp-1 mt-0.5">
                                {item.product.title}
                              </h3>
                              <p className="text-[10px] text-gray-500">Size: {item.product.size} • {item.product.sellerName}</p>
                              <p className="text-xs font-bold text-gray-900 mt-0.5">
                                Rp {item.product.price.toLocaleString('id-ID')}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="text-xs text-gray-500 font-medium">Qty: {item.quantity}</span>
                            <button
                              onClick={() => removeFromCart(item.productId)}
                              className="p-1.5 text-red-500 hover:bg-red-50 rounded-md transition-colors"
                              title="Hapus"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Order summary */}
                    <div className="bg-white border border-gray-200 p-4 rounded-lg space-y-4 self-start shadow-xs">
                      <h2 className="text-xs font-bold text-gray-800 uppercase tracking-wider pb-2 border-b border-gray-100">
                        Ringkasan Belanja
                      </h2>
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between text-gray-600">
                          <span>Total Harga ({cart.length} barang)</span>
                          <span>Rp {totalCartPrice.toLocaleString('id-ID')}</span>
                        </div>
                        <div className="flex justify-between text-gray-600">
                          <span>Biaya Layanan</span>
                          <span className="text-emerald-600 font-medium">Gratis</span>
                        </div>
                        <div className="border-t border-gray-100 pt-2 flex justify-between font-bold text-gray-900 text-sm">
                          <span>Total Tagihan</span>
                          <span>Rp {totalCartPrice.toLocaleString('id-ID')}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => setCheckoutStep('shipping')}
                        className="w-full py-2 bg-thrift-dark text-white rounded-md text-xs font-semibold hover:bg-opacity-95 transition-all shadow-xs"
                      >
                        Lanjut ke Pengiriman
                      </button>
                    </div>
                  </div>
                )}

                {/* CHECKOUT STEP: SHIPPING & PAYMENT */}
                {checkoutStep === 'shipping' && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Shipping Address & Payment form */}
                    <div className="lg:col-span-2 bg-white border border-gray-200 p-5 rounded-lg space-y-4">
                      <h2 className="text-sm font-bold text-gray-800 pb-2 border-b border-gray-100">
                        Detail Pengiriman & Pembayaran
                      </h2>
                      
                      <form onSubmit={handleCheckout} className="space-y-4 text-xs">
                        {/* Address */}
                        <div className="space-y-1.5">
                          <label className="font-semibold text-gray-700 block">Alamat Lengkap Pengiriman</label>
                          <textarea 
                            rows={3}
                            value={shippingAddress}
                            onChange={(e) => setShippingAddress(e.target.value)}
                            placeholder="Tuliskan alamat lengkap beserta kode pos..."
                            className="w-full p-2.5 border border-gray-200 rounded-md focus:outline-none focus:border-thrift-emerald bg-gray-50 font-sans"
                            required
                          />
                        </div>

                        {/* Payment selection */}
                        <div className="space-y-2">
                          <label className="font-semibold text-gray-700 block">Metode Pembayaran</label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div 
                              onClick={() => setPaymentMethod('Saldo Thriftify')}
                              className={`p-3 border rounded-lg cursor-pointer flex items-center justify-between transition-all ${
                                paymentMethod === 'Saldo Thriftify' 
                                  ? 'border-thrift-emerald bg-thrift-pale/30 text-thrift-dark' 
                                  : 'border-gray-200 hover:bg-gray-50'
                              }`}
                            >
                              <div className="space-y-0.5">
                                <span className="font-bold block text-xs">Saldo Thriftify</span>
                                <span className="text-[10px] text-gray-500">Saldo aktif Anda: Rp {currentUser?.balance.toLocaleString('id-ID')}</span>
                              </div>
                              <CreditCard size={16} className={paymentMethod === 'Saldo Thriftify' ? 'text-thrift-emerald' : 'text-gray-400'} />
                            </div>

                            <div 
                              onClick={() => setPaymentMethod('Transfer Bank')}
                              className={`p-3 border rounded-lg cursor-pointer flex items-center justify-between transition-all ${
                                paymentMethod === 'Transfer Bank' 
                                  ? 'border-thrift-emerald bg-thrift-pale/30 text-thrift-dark' 
                                  : 'border-gray-200 hover:bg-gray-50'
                              }`}
                            >
                              <div className="space-y-0.5">
                                <span className="font-bold block text-xs">Manual Transfer Bank</span>
                                <span className="text-[10px] text-gray-500">BCA, Mandiri, BNI (dicek otomatis)</span>
                              </div>
                              <Sparkles size={16} className={paymentMethod === 'Transfer Bank' ? 'text-thrift-emerald' : 'text-gray-400'} />
                            </div>
                          </div>
                        </div>

                        {checkoutError && (
                          <div className="p-3 bg-red-50 text-red-700 rounded-md border border-red-100 font-medium">
                            ⚠️ {checkoutError}
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                          <button
                            type="button"
                            onClick={() => setCheckoutStep('cart')}
                            className="text-gray-600 hover:text-thrift-dark font-medium flex items-center gap-1"
                          >
                            <ArrowLeft size={14} />
                            Kembali ke Keranjang
                          </button>
                          
                          <button
                            type="submit"
                            className="px-6 py-2.5 bg-thrift-emerald text-white rounded-md font-semibold hover:bg-opacity-95 transition-all shadow-xs"
                          >
                            Selesaikan Pembayaran
                          </button>
                        </div>
                      </form>
                    </div>

                    {/* Side bill summary */}
                    <div className="bg-white border border-gray-200 p-4 rounded-lg space-y-4 self-start shadow-xs">
                      <h2 className="text-xs font-bold text-gray-800 uppercase tracking-wider pb-2 border-b border-gray-100">
                        Total Pembayaran
                      </h2>
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between text-gray-600">
                          <span>Total {cart.length} barang</span>
                          <span>Rp {totalCartPrice.toLocaleString('id-ID')}</span>
                        </div>
                        <div className="flex justify-between text-gray-600">
                          <span>Biaya Pengiriman</span>
                          <span className="text-green-600 font-medium">Gratis Ongkir</span>
                        </div>
                        <div className="border-t border-gray-100 pt-2 flex justify-between font-bold text-gray-900 text-sm">
                          <span>Harus Dibayar</span>
                          <span>Rp {totalCartPrice.toLocaleString('id-ID')}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* CHECKOUT STEP: SUCCESS */}
                {checkoutStep === 'success' && (
                  <div className="max-w-md mx-auto bg-white border border-gray-200 p-8 rounded-lg text-center space-y-4 shadow-sm">
                    <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto border border-emerald-100 shadow-xs">
                      <CheckCircle2 size={24} />
                    </div>
                    <div className="space-y-1">
                      <h2 className="text-base font-bold text-gray-900">Pesanan Berhasil Dibuat!</h2>
                      <p className="text-gray-500 text-xs leading-relaxed">
                        Terima kasih telah berbelanja di Thriftify. Penjual akan segera memproses barang Anda.
                      </p>
                    </div>

                    <div className="bg-gray-50 p-3 rounded-md border border-gray-100 text-left text-xs space-y-1">
                      <div className="flex justify-between"><span className="text-gray-500">Metode</span><strong className="font-semibold text-gray-800">{paymentMethod}</strong></div>
                      <div className="flex justify-between"><span className="text-gray-500">Status</span><strong className="font-semibold text-amber-700">Pending (Diproses Penjual)</strong></div>
                    </div>

                    <div className="pt-2 flex flex-col gap-2">
                      <button
                        onClick={() => setActiveTab('orders')}
                        className="w-full py-2 bg-thrift-dark text-white rounded-md text-xs font-semibold hover:bg-opacity-95 transition-colors"
                      >
                        Pantau Status Pesanan
                      </button>
                      <button
                        onClick={() => { setActiveTab('home'); clearCart(); }}
                        className="w-full py-2 border border-gray-200 text-gray-700 rounded-md text-xs font-medium hover:bg-gray-50 transition-colors"
                      >
                        Lanjut Belanja Pakaian Lain
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* PESANAN SAYA VIEW */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <h1 className="text-lg font-bold text-thrift-dark flex items-center gap-2">
              <Package size={20} className="text-thrift-emerald" />
              Riwayat Pesanan Saya
            </h1>

            {orders.filter(o => o.buyerId === currentUser?.id).length === 0 ? (
              <div className="bg-white border border-gray-200 p-12 rounded-lg text-center space-y-2">
                <Package size={32} className="mx-auto text-gray-300" />
                <p className="text-gray-700 font-medium text-sm">Belum ada pesanan aktif</p>
                <p className="text-gray-400 text-xs">Mulai pesan barang impian Anda dan pantau statusnya di sini.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders
                  .filter(o => o.buyerId === currentUser?.id)
                  .map((order) => (
                    <div 
                      key={order.id}
                      className="bg-white border border-gray-200 rounded-lg p-4 space-y-3.5 shadow-xs"
                    >
                      {/* Top metadata */}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-2.5 text-xs">
                        <div className="flex items-center gap-2.5">
                          <span className="font-bold text-gray-800">{order.id}</span>
                          <span className="text-gray-400">•</span>
                          <span className="text-gray-500 flex items-center gap-1">
                            <Calendar size={12} />
                            {order.date}
                          </span>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border capitalize ${
                          order.status === 'selesai' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                          order.status === 'dibatalkan' ? 'bg-red-50 text-red-700 border-red-100' :
                          order.status === 'dikirim' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                          order.status === 'diproses' ? 'bg-indigo-50 text-indigo-700 border-indigo-100' :
                          'bg-amber-50 text-amber-700 border-amber-100'
                        }`}>
                          {order.status === 'pending' ? 'Menunggu Konfirmasi Penjual' : order.status}
                        </span>
                      </div>

                      {/* Items details */}
                      <div className="space-y-2">
                        {order.items.map((item) => (
                          <div key={item.productId} className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded overflow-hidden bg-gray-50 border border-gray-100 flex-shrink-0">
                              <img src={item.image} alt={item.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            </div>
                            <div className="text-xs">
                              <h4 className="font-semibold text-gray-800 line-clamp-1">{item.title}</h4>
                              <p className="text-gray-500 text-[10px]">Rp {item.price.toLocaleString('id-ID')} • {item.quantity} pcs</p>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Address & price summary */}
                      <div className="flex flex-wrap items-end justify-between gap-4 pt-2.5 border-t border-gray-100 text-xs">
                        <div className="max-w-md space-y-1">
                          <span className="text-gray-500 flex items-center gap-1 text-[10px]">
                            <MapPin size={10} />
                            Alamat Pengiriman
                          </span>
                          <p className="text-gray-700 text-[11px] line-clamp-1">{order.shippingAddress}</p>
                        </div>

                        <div className="text-right space-y-1">
                          <span className="text-[10px] text-gray-500">Total Belanja:</span>
                          <div className="font-bold text-gray-900 text-sm">
                            Rp {order.totalPrice.toLocaleString('id-ID')}
                          </div>
                        </div>
                      </div>

                      {/* Buyer side actions */}
                      {order.status === 'pending' && (
                        <div className="pt-2 flex justify-end">
                          <button
                            onClick={() => {
                              if (confirm('Apakah Anda yakin ingin membatalkan pesanan ini?')) {
                                cancelOrder(order.id);
                              }
                            }}
                            className="px-3 py-1.5 border border-red-200 text-red-600 hover:bg-red-50 rounded-md text-[11px] font-semibold transition-colors"
                          >
                            Batalkan Pesanan
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* PROFIL VIEW */}
        {activeTab === 'profile' && currentUser && (
          <div className="space-y-6 max-w-2xl mx-auto">
            <h1 className="text-lg font-bold text-thrift-dark flex items-center gap-2">
              <User size={20} className="text-thrift-emerald" />
              Profil Akun Saya
            </h1>

            <div className="bg-white rounded-lg border border-gray-200 shadow-xs p-5 space-y-5">
              {/* User Identity */}
              <div className="flex items-center gap-4 pb-4 border-b border-gray-100">
                <div className="w-14 h-14 rounded-full bg-thrift-dark text-thrift-accent text-lg font-bold flex items-center justify-center border-2 border-thrift-pale shadow-xs">
                  {currentUser.username.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <h2 className="font-bold text-gray-900 text-sm">{currentUser.username}</h2>
                  <p className="text-gray-400 text-xs">{currentUser.email}</p>
                  <span className="inline-block mt-1 bg-thrift-pale text-thrift-dark border border-gray-100 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider">
                    {currentUser.role}
                  </span>
                </div>
              </div>

              {/* Wallet/Balance block */}
              <div className="bg-thrift-dark text-white rounded-lg p-4 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] text-gray-300 block font-medium uppercase tracking-wider">Saldo Thriftify</span>
                  <strong className="text-lg font-bold text-thrift-accent font-mono">
                    Rp {currentUser.balance.toLocaleString('id-ID')}
                  </strong>
                </div>

                <button
                  onClick={() => setShowTopUp(true)}
                  className="px-3.5 py-1.5 bg-white text-thrift-dark rounded-md text-xs font-semibold hover:bg-gray-50 transition-colors shadow-xs flex items-center gap-1"
                >
                  <Plus size={14} />
                  Isi Saldo
                </button>
              </div>

              {/* Top Up Form (Conditionally rendered inline) */}
              {showTopUp && (
                <form onSubmit={handleTopUp} className="p-4 bg-gray-50 border border-gray-100 rounded-lg space-y-3">
                  <h3 className="text-xs font-bold text-gray-800">Top Up Saldo Simulasi</h3>
                  <div className="flex gap-2">
                    <input 
                      type="number" 
                      placeholder="Masukkan nominal, contoh: 200000" 
                      value={topUpAmount}
                      onChange={(e) => setTopUpAmount(e.target.value)}
                      className="flex-1 p-1.5 border border-gray-200 rounded-md text-xs focus:outline-none focus:border-thrift-emerald bg-white"
                      required
                    />
                    <button 
                      type="submit"
                      className="px-4 bg-thrift-emerald text-white rounded-md text-xs font-semibold hover:bg-opacity-95 transition-colors"
                    >
                      Top Up
                    </button>
                    <button 
                      type="button" 
                      onClick={() => setShowTopUp(false)}
                      className="px-3 border border-gray-200 text-gray-600 rounded-md text-xs font-medium hover:bg-white transition-colors"
                    >
                      Batal
                    </button>
                  </div>
                  <p className="text-[10px] text-gray-400">Gunakan angka penuh tanpa titik. Dana ini bersifat simulasi.</p>
                </form>
              )}

              {/* Profile Fields */}
              <div className="space-y-3.5 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <span className="text-gray-400 block font-medium">Nomor Handphone</span>
                    <strong className="text-gray-800 block">{currentUser.phone || 'Belum diatur'}</strong>
                  </div>
                  <div className="space-y-1">
                    <span className="text-gray-400 block font-medium">Email Terdaftar</span>
                    <strong className="text-gray-800 block">{currentUser.email}</strong>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-gray-400 block font-medium">Alamat Default Pengiriman</span>
                  <p className="text-gray-800 leading-relaxed bg-gray-50 p-2.5 rounded border border-gray-100">
                    {currentUser.address || 'Alamat belum dikonfigurasi. Lengkapi alamat Anda saat melakukan pemesanan.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-thrift-dark text-white border-t border-white/10 py-6 mt-12 text-xs">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-thrift-accent text-sm tracking-tight">ThriftifyKu</span>
            <span className="text-gray-400">|</span>
            <p className="text-gray-400">© 2026 ThriftifyKu Preloved Indonesia. All rights reserved.</p>
          </div>
          <div className="flex items-center gap-4 text-gray-400">
            <span className="hover:text-white cursor-pointer">Syarat & Ketentuan</span>
            <span>•</span>
            <span className="hover:text-white cursor-pointer">Kebijakan Privasi</span>
            <span>•</span>
            <span className="hover:text-white cursor-pointer">Hubungi Kami</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
