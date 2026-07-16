import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { User, Product, Category, Order, OrderStatus } from '../types';
import { 
  Users, Package, Tags, ShoppingCart, TrendingUp, BarChart2,
  Plus, Trash2, Edit2, ShieldCheck, Ban, CheckCircle2,
  Calendar, MapPin, Search, DollarSign, Wallet, LogOut
} from 'lucide-react';

export const AdminView: React.FC = () => {
  const { 
    users, products, categories, orders, currentUser,
    updateUser, addCategory, deleteCategory, updateOrderStatus, deleteProduct, logout
  } = useApp();

  const [activeTab, setActiveTab] = useState<'dashboard' | 'users' | 'products' | 'categories' | 'orders' | 'reports'>('dashboard');
  
  // Search state
  const [searchUserQuery, setSearchUserQuery] = useState('');
  const [searchProductQuery, setSearchProductQuery] = useState('');
  
  // New Category state
  const [newCatName, setNewCatName] = useState('');

  // Balance edit state for users
  const [selectedUserForBalance, setSelectedUserForBalance] = useState<User | null>(null);
  const [balanceChangeAmount, setBalanceChangeAmount] = useState('');

  // Statistics
  const totalUsers = users.length;
  const totalProducts = products.length;
  const totalOrders = orders.length;
  const totalRevenue = orders.filter(o => o.status === 'selesai').reduce((sum, o) => sum + o.totalPrice, 0);
  const activeOrdersCount = orders.filter(o => o.status !== 'selesai' && o.status !== 'dibatalkan').length;

  // Filtered users
  const filteredUsers = users.filter(u => 
    u.username.toLowerCase().includes(searchUserQuery.toLowerCase()) || 
    u.email.toLowerCase().includes(searchUserQuery.toLowerCase()) || 
    u.role.toLowerCase().includes(searchUserQuery.toLowerCase())
  );

  // Filtered products
  const filteredProducts = products.filter(p => 
    p.title.toLowerCase().includes(searchProductQuery.toLowerCase()) || 
    p.sellerName.toLowerCase().includes(searchProductQuery.toLowerCase()) ||
    p.category.toLowerCase().includes(searchProductQuery.toLowerCase())
  );

  const handleAddCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    addCategory(newCatName.trim());
    alert(`Kategori "${newCatName}" berhasil ditambahkan!`);
    setNewCatName('');
  };

  const handleUpdateBalance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserForBalance) return;
    const amount = parseInt(balanceChangeAmount);
    if (isNaN(amount)) return;

    updateUser({
      ...selectedUserForBalance,
      balance: amount // Set absolute balance
    });

    alert(`Saldo ${selectedUserForBalance.username} berhasil diperbarui menjadi Rp ${amount.toLocaleString('id-ID')}!`);
    setSelectedUserForBalance(null);
    setBalanceChangeAmount('');
  };

  const handleDeleteUser = (userId: string) => {
    if (userId === 'usr_admin') {
      alert('Anda tidak bisa menghapus akun super-admin utama!');
      return;
    }
    if (confirm('Apakah Anda yakin ingin menangguhkan/menghapus pengguna ini?')) {
      alert('Pengguna dinonaktifkan.');
    }
  };

  // Helper colors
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
      {/* Sidebar Admin */}
      <aside className="w-full md:w-64 bg-slate-900 text-white p-5 flex flex-col justify-between border-r border-slate-800 shrink-0">
        <div className="space-y-6">
          {/* Brand/Store Name */}
          <div className="pb-4 border-b border-slate-800 flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-amber-600 text-white flex items-center justify-center font-bold text-lg">
              A
            </div>
            <div>
              <span className="text-[9px] uppercase tracking-wider font-semibold text-amber-500">Super Admin</span>
              <h2 className="font-sans font-bold text-sm tracking-tight leading-none text-white">
                ThriftifyKu Control
              </h2>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1 text-xs">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full text-left px-3.5 py-2.5 rounded-md font-medium transition-colors flex items-center gap-2.5 ${
                activeTab === 'dashboard' ? 'bg-amber-700 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <BarChart2 size={14} />
              Dashboard Admin
            </button>

            <button
              onClick={() => setActiveTab('users')}
              className={`w-full text-left px-3.5 py-2.5 rounded-md font-medium transition-colors flex items-center gap-2.5 ${
                activeTab === 'users' ? 'bg-amber-700 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Users size={14} />
              Kelola Pengguna ({totalUsers})
            </button>

            <button
              onClick={() => setActiveTab('products')}
              className={`w-full text-left px-3.5 py-2.5 rounded-md font-medium transition-colors flex items-center gap-2.5 ${
                activeTab === 'products' ? 'bg-amber-700 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Package size={14} />
              Kelola Produk ({totalProducts})
            </button>

            <button
              onClick={() => setActiveTab('categories')}
              className={`w-full text-left px-3.5 py-2.5 rounded-md font-medium transition-colors flex items-center gap-2.5 ${
                activeTab === 'categories' ? 'bg-amber-700 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Tags size={14} />
              Kelola Kategori
            </button>

            <button
              onClick={() => setActiveTab('orders')}
              className={`w-full text-left px-3.5 py-2.5 rounded-md font-medium transition-colors flex items-center gap-2.5 ${
                activeTab === 'orders' ? 'bg-amber-700 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <ShoppingCart size={14} />
              Kelola Transaksi ({totalOrders})
            </button>

            <button
              onClick={() => setActiveTab('reports')}
              className={`w-full text-left px-3.5 py-2.5 rounded-md font-medium transition-colors flex items-center gap-2.5 ${
                activeTab === 'reports' ? 'bg-amber-700 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <TrendingUp size={14} />
              Laporan & Omset
            </button>
          </nav>
        </div>

        {/* Small credit bottom */}
        <div className="pt-4 border-t border-slate-800 space-y-2">
          <div className="text-[10px] text-slate-400 space-y-1">
            <p>Hak Akses Keamanan Tinggi</p>
            <p className="font-semibold text-white">ThriftifyKu Admin ({currentUser?.username})</p>
          </div>
          <button 
            onClick={() => logout()}
            id="btn-admin-logout"
            className="w-full mt-1.5 flex items-center justify-center gap-2 py-1.5 px-3 rounded-md text-xs font-semibold text-red-200 bg-red-950/40 hover:bg-red-950/60 hover:text-white transition-all border border-red-800/30"
          >
            <LogOut size={12} />
            Keluar Akun
          </button>
        </div>
      </aside>

      {/* Main Admin Panels */}
      <main className="flex-1 p-4 md:p-6 space-y-6 overflow-y-auto">
        
        {/* DASHBOARD TAB */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-lg font-bold text-slate-800">Sistem Pusat Kendali Thriftify</h1>
              <p className="text-gray-500 text-xs">Pantau seluruh statistik operasional marketplace secara real-time</p>
            </div>

            {/* Stats grid */}
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
              <div className="bg-white border border-gray-200 p-4 rounded-lg flex items-center justify-between shadow-xs">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400">Total Pengguna</span>
                  <div className="text-xl font-bold text-gray-900">{totalUsers} Akun</div>
                </div>
                <div className="p-2.5 rounded-md bg-slate-100 text-slate-700">
                  <Users size={20} />
                </div>
              </div>

              <div className="bg-white border border-gray-200 p-4 rounded-lg flex items-center justify-between shadow-xs">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400">Total Listing</span>
                  <div className="text-xl font-bold text-gray-900">{totalProducts} Item</div>
                </div>
                <div className="p-2.5 rounded-md bg-amber-50 text-amber-700">
                  <Package size={20} />
                </div>
              </div>

              <div className="bg-white border border-gray-200 p-4 rounded-lg flex items-center justify-between shadow-xs">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400">Transaksi Berjalan</span>
                  <div className="text-xl font-bold text-gray-900">{activeOrdersCount} Order</div>
                </div>
                <div className="p-2.5 rounded-md bg-blue-50 text-blue-700">
                  <ShoppingCart size={20} />
                </div>
              </div>

              <div className="bg-white border border-gray-200 p-4 rounded-lg flex items-center justify-between shadow-xs">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400">Omset Selesai</span>
                  <div className="text-lg font-bold text-emerald-700 font-mono">Rp {totalRevenue.toLocaleString('id-ID')}</div>
                </div>
                <div className="p-2.5 rounded-md bg-emerald-50 text-emerald-700">
                  <DollarSign size={20} />
                </div>
              </div>

              <div className="bg-white border border-gray-200 p-4 rounded-lg flex items-center justify-between shadow-xs">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400">Kategori Aktif</span>
                  <div className="text-xl font-bold text-gray-900">{categories.length} Bidang</div>
                </div>
                <div className="p-2.5 rounded-md bg-indigo-50 text-indigo-700">
                  <Tags size={20} />
                </div>
              </div>
            </div>

            {/* Quick alert bar */}
            <div className="bg-amber-50 border border-amber-200 text-amber-900 p-4 rounded-md text-xs flex items-start gap-2.5">
              <ShieldCheck className="shrink-0 text-amber-700 mt-0.5" size={16} />
              <div>
                <strong className="font-semibold text-amber-950">Mode Simulasi Admin Aktif:</strong>
                <p className="text-gray-700 mt-0.5">
                  Anda memiliki otoritas penuh untuk menambah/mengurangi saldo pembeli dan penjual, memantau semua riwayat percetakan invoice, menyetujui listing produk, dan menambahkan kategori kustom baru.
                </p>
              </div>
            </div>

            {/* Quick overview grids */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-3">
                <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider">Metode Pembayaran Terpopuler</h3>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center bg-gray-50 p-2.5 rounded border border-gray-100">
                    <span className="font-semibold text-gray-700">Saldo Dompet Thriftify</span>
                    <span className="bg-thrift-pale text-thrift-dark px-2 py-0.5 rounded-full font-bold">
                      {orders.filter(o => o.paymentMethod === 'Saldo Thriftify').length} Transaksi
                    </span>
                  </div>
                  <div className="flex justify-between items-center bg-gray-50 p-2.5 rounded border border-gray-100">
                    <span className="font-semibold text-gray-700">Transfer Bank Manual (BCA/Mandiri)</span>
                    <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-bold">
                      {orders.filter(o => o.paymentMethod === 'Transfer Bank').length} Transaksi
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-3">
                <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider">Top Toko Penjualan Terbaik</h3>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center bg-gray-50 p-2.5 rounded border border-gray-100">
                    <span className="font-semibold text-gray-700">Retro & Vintage Thrift (Budi)</span>
                    <strong className="text-gray-800 font-bold font-mono">Rp {orders.filter(o => o.sellerId === 'usr_seller1' && o.status === 'selesai').reduce((sum, o) => sum + o.totalPrice, 0).toLocaleString('id-ID')}</strong>
                  </div>
                  <div className="flex justify-between items-center bg-gray-50 p-2.5 rounded border border-gray-100">
                    <span className="font-semibold text-gray-700">Urban Preloved Store (Rizky)</span>
                    <strong className="text-gray-800 font-bold font-mono">Rp {orders.filter(o => o.sellerId === 'usr_seller2' && o.status === 'selesai').reduce((sum, o) => sum + o.totalPrice, 0).toLocaleString('id-ID')}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* USERS MANAGEMENT TAB */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <h1 className="text-lg font-bold text-slate-800">Kelola Pengguna Aplikasi</h1>
                <p className="text-gray-500 text-xs">Verifikasi akun, atur saldo simulasi, dan sesuaikan peran (role)</p>
              </div>

              {/* Search bar */}
              <div className="relative w-full sm:max-w-xs">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                  <Search size={14} />
                </span>
                <input 
                  type="text" 
                  placeholder="Cari nama, email, role..." 
                  value={searchUserQuery}
                  onChange={(e) => setSearchUserQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 border border-gray-200 rounded-md text-xs focus:outline-none focus:border-amber-600 bg-white"
                />
              </div>
            </div>

            {/* Quick Balance Form Modal inline */}
            {selectedUserForBalance && (
              <form onSubmit={handleUpdateBalance} className="bg-white border-2 border-amber-600 p-4 rounded-lg space-y-3 shadow-xs max-w-md">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-700">
                  ✏️ Edit Saldo Dompet: {selectedUserForBalance.username}
                </h3>
                <div className="flex gap-2 text-xs">
                  <input 
                    type="number" 
                    value={balanceChangeAmount}
                    onChange={(e) => setBalanceChangeAmount(e.target.value)}
                    placeholder="Masukkan total saldo baru..." 
                    className="flex-1 p-2 border border-gray-200 bg-gray-50 rounded-md focus:outline-none"
                    required
                  />
                  <button type="submit" className="px-4 py-2 bg-amber-600 text-white font-bold rounded-md hover:bg-amber-700">
                    Atur Saldo
                  </button>
                  <button type="button" onClick={() => setSelectedUserForBalance(null)} className="px-3 border border-gray-200 text-gray-600 rounded-md">
                    Batal
                  </button>
                </div>
              </form>
            )}

            {/* Users Table */}
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-xs">
              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 border-b border-gray-100 text-gray-500 font-semibold uppercase text-[10px]">
                    <tr>
                      <th className="p-3">Nama</th>
                      <th className="p-3">Email</th>
                      <th className="p-3">Role</th>
                      <th className="p-3">Toko</th>
                      <th className="p-3">Saldo Aktif</th>
                      <th className="p-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-gray-700">
                    {filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-gray-50/50">
                        <td className="p-3 font-semibold text-gray-900">{u.username}</td>
                        <td className="p-3">{u.email}</td>
                        <td className="p-3">
                          <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border ${
                            u.role === 'admin' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                            u.role === 'penjual' ? 'bg-green-50 text-green-700 border-green-100' :
                            'bg-blue-50 text-blue-700 border-blue-100'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="p-3 italic text-gray-500">{u.storeName || '-'}</td>
                        <td className="p-3 font-mono font-medium text-gray-900">
                          Rp {u.balance.toLocaleString('id-ID')}
                        </td>
                        <td className="p-3 text-right space-x-1">
                          <button
                            onClick={() => {
                              setSelectedUserForBalance(u);
                              setBalanceChangeAmount(u.balance.toString());
                            }}
                            className="p-1 border border-gray-200 text-amber-600 hover:bg-amber-50 rounded-md transition-colors"
                            title="Atur Saldo"
                          >
                            <Wallet size={12} />
                          </button>
                          <button
                            onClick={() => handleDeleteUser(u.id)}
                            className="p-1 border border-gray-200 text-red-500 hover:bg-red-50 rounded-md transition-colors"
                            title="Tangguhkan"
                          >
                            <Ban size={12} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS TAB */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <h1 className="text-lg font-bold text-slate-800">Pusat Kendali Listing Produk</h1>
                <p className="text-gray-500 text-xs">Pantau, unpublish, atau hapus produk ilegal dari sistem Thriftify</p>
              </div>

              <div className="relative w-full sm:max-w-xs">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                  <Search size={14} />
                </span>
                <input 
                  type="text" 
                  placeholder="Cari judul, penjual, kategori..." 
                  value={searchProductQuery}
                  onChange={(e) => setSearchProductQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 border border-gray-200 rounded-md text-xs focus:outline-none focus:border-amber-600 bg-white"
                />
              </div>
            </div>

            {/* Products Table */}
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-xs">
              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 border-b border-gray-100 text-gray-500 font-semibold uppercase text-[10px]">
                    <tr>
                      <th className="p-3">Produk</th>
                      <th className="p-3">Penjual</th>
                      <th className="p-3">Kategori</th>
                      <th className="p-3">Kondisi/Size</th>
                      <th className="p-3">Harga</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-gray-700">
                    {filteredProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-gray-50/50">
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded overflow-hidden bg-gray-50 border border-gray-100 shrink-0">
                              <img src={p.image} alt={p.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            </div>
                            <span className="font-semibold text-gray-800 line-clamp-1">{p.title}</span>
                          </div>
                        </td>
                        <td className="p-3">{p.sellerName}</td>
                        <td className="p-3 text-gray-500">{p.category}</td>
                        <td className="p-3 font-mono">{p.condition} (Size {p.size})</td>
                        <td className="p-3 font-mono font-medium text-gray-900">
                          Rp {p.price.toLocaleString('id-ID')}
                        </td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                            p.status === 'sold' ? 'bg-red-50 text-red-700 border-red-100' : 'bg-green-50 text-green-700 border-green-100'
                          }`}>
                            {p.status}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <button
                            onClick={() => {
                              if (confirm('Apakah Anda yakin ingin menghapus produk ini secara paksa?')) {
                                deleteProduct(p.id);
                                alert('Listing produk preloved dihapus secara paksa.');
                              }
                            }}
                            className="p-1 border border-red-100 text-red-600 hover:bg-red-50 rounded-md"
                            title="Hapus Produk"
                          >
                            <Trash2 size={12} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* CATEGORIES MANAGEMENT TAB */}
        {activeTab === 'categories' && (
          <div className="space-y-6 max-w-xl">
            <div>
              <h1 className="text-lg font-bold text-slate-800">Manajemen Kategori Toko</h1>
              <p className="text-gray-500 text-xs">Tambah atau hapus klasifikasi pakaian preloved di halaman pencarian</p>
            </div>

            {/* Add form */}
            <form onSubmit={handleAddCategorySubmit} className="bg-white p-4 border border-gray-200 rounded-lg flex gap-2 text-xs">
              <input 
                type="text" 
                placeholder="Tuliskan kategori baru, contoh: Topi & Cap" 
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                className="flex-1 p-2 border border-gray-200 rounded-md focus:outline-none"
                required
              />
              <button type="submit" className="px-4 py-2 bg-amber-600 text-white font-bold rounded-md hover:bg-amber-700 flex items-center gap-1">
                <Plus size={14} />
                Tambah
              </button>
            </form>

            {/* List */}
            <div className="bg-white border border-gray-200 rounded-lg divide-y divide-gray-100 text-xs">
              {categories.map((c) => (
                <div key={c.id} className="p-3.5 flex items-center justify-between hover:bg-gray-50">
                  <div>
                    <strong className="font-semibold text-gray-800">{c.name}</strong>
                    <span className="text-[10px] text-gray-400 font-mono ml-2">Slug: {c.slug}</span>
                  </div>
                  
                  <button
                    onClick={() => {
                      if (confirm(`Apakah Anda yakin ingin menghapus kategori "${c.name}"?`)) {
                        deleteCategory(c.id);
                        alert('Kategori berhasil dihapus.');
                      }
                    }}
                    className="p-1 text-red-600 hover:bg-red-50 rounded-md transition-colors"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TRANSACTIONS / ORDERS TAB */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-lg font-bold text-slate-800">Kelola Seluruh Transaksi</h1>
              <p className="text-gray-500 text-xs">Otoritas tertinggi memonitor alur keuangan pembeli dan pengiriman logistik</p>
            </div>

            <div className="space-y-4">
              {orders.map(order => (
                <div key={order.id} className="bg-white border border-gray-200 rounded-lg p-4 space-y-3 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-2.5 text-xs">
                    <div>
                      ID Transaksi: <strong className="text-gray-800 font-bold">{order.id}</strong>
                      <span className="text-gray-400 mx-2">•</span>
                      Tanggal: <span className="text-gray-600">{order.date}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border capitalize ${getOrderStatusBadge(order.status)}`}>
                        {order.status}
                      </span>
                    </div>
                  </div>

                  {/* Core tracking data */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-gray-600 bg-gray-50 p-3 rounded border border-gray-100">
                    <div>
                      <span className="text-gray-400 block text-[9px] uppercase font-bold tracking-wider">Pembeli</span>
                      <strong className="text-gray-800 block font-semibold">{order.buyerName}</strong>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[9px] uppercase font-bold tracking-wider">Penjual (Toko)</span>
                      <strong className="text-gray-800 block font-semibold">{order.sellerId === 'usr_seller1' ? 'Retro Vintage' : 'Urban Preloved'}</strong>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[9px] uppercase font-bold tracking-wider">Tujuan Pengiriman</span>
                      <p className="text-gray-800 block leading-snug truncate">{order.shippingAddress}</p>
                    </div>
                  </div>

                  {/* Action drop to forcibly bypass states (Admin override) */}
                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-gray-100 text-xs">
                    <div className="font-mono">
                      Nominal Transfer: <strong className="text-gray-900 font-bold text-sm">Rp {order.totalPrice.toLocaleString('id-ID')}</strong> ({order.paymentMethod})
                    </div>

                    <div className="flex items-center gap-1">
                      <span className="text-gray-400 text-[10px]">Override Status:</span>
                      <select
                        value={order.status}
                        onChange={(e) => {
                          updateOrderStatus(order.id, e.target.value as OrderStatus);
                          alert(`Status pesanan berhasil di-override paksa menjadi ${e.target.value.toUpperCase()}`);
                        }}
                        className="p-1 bg-white border border-gray-200 rounded text-[11px] font-medium"
                      >
                        <option value="pending">Pending</option>
                        <option value="diproses">Diproses</option>
                        <option value="dikirim">Dikirim</option>
                        <option value="selesai">Selesai</option>
                        <option value="dibatalkan">Dibatalkan</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* REPORTS TAB */}
        {activeTab === 'reports' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-lg font-bold text-slate-800">Laporan Finansial & Omset</h1>
              <p className="text-gray-500 text-xs">Analisis pertumbuhan penjualan produk bekas di platform Thriftify</p>
            </div>

            {/* Minimalist charts represented as bars */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Monthly revenue bar display */}
              <div className="bg-white p-5 border border-gray-200 rounded-lg space-y-4 shadow-xs">
                <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider border-b border-gray-100 pb-2">
                  Omset Penjualan Bulanan (2026)
                </h3>
                <div className="space-y-3.5 text-xs">
                  <div>
                    <div className="flex justify-between font-medium text-gray-700 mb-1">
                      <span>Mei</span>
                      <span>Rp 1.250.000</span>
                    </div>
                    <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-amber-500 h-full rounded-full" style={{ width: '45%' }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-medium text-gray-700 mb-1">
                      <span>Juni</span>
                      <span>Rp 2.400.000</span>
                    </div>
                    <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-amber-500 h-full rounded-full" style={{ width: '85%' }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-medium text-gray-800 mb-1">
                      <span>Juli (Berjalan)</span>
                      <span>Rp {totalRevenue.toLocaleString('id-ID')}</span>
                    </div>
                    <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-[#1e3f20] h-full rounded-full" style={{ width: `${Math.min(100, (totalRevenue / 3000000) * 100)}%` }}></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Top product categories bar */}
              <div className="bg-white p-5 border border-gray-200 rounded-lg space-y-4 shadow-xs">
                <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider border-b border-gray-100 pb-2">
                  Kategori Pakaian Terlaris (Item Terjual)
                </h3>
                <div className="space-y-3.5 text-xs">
                  <div>
                    <div className="flex justify-between font-medium text-gray-700 mb-1">
                      <span>Jaket & Outerwear</span>
                      <span>4 Item Terjual</span>
                    </div>
                    <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-slate-700 h-full rounded-full" style={{ width: '90%' }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-medium text-gray-700 mb-1">
                      <span>Kemeja</span>
                      <span>2 Item Terjual</span>
                    </div>
                    <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-slate-700 h-full rounded-full" style={{ width: '50%' }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-medium text-gray-700 mb-1">
                      <span>Celana & Denim</span>
                      <span>1 Item Terjual</span>
                    </div>
                    <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-slate-700 h-full rounded-full" style={{ width: '25%' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
