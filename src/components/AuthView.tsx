import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Mail, Lock, User, Store, Phone, MapPin, ArrowRight, ShieldCheck, ShoppingBag } from 'lucide-react';

export const AuthView: React.FC = () => {
  const { login, register } = useApp();
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<'pembeli' | 'penjual' | 'admin'>('pembeli');
  
  // Form fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [storeName, setStoreName] = useState('');
  const [storeDesc, setStoreDesc] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  
  // Feedback
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email || !password) {
      setError('Silakan isi email dan password.');
      return;
    }

    const res = login(email, password);
    if (!res.success) {
      setError(res.error || 'Terjadi kesalahan saat masuk.');
    } else {
      setSuccess('Login Berhasil! Mengalihkan...');
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email || !password || !username) {
      setError('Silakan isi semua kolom wajib (Nama, Email, Password).');
      return;
    }

    if (role === 'penjual' && !storeName) {
      setError('Sebagai Penjual, nama toko wajib diisi.');
      return;
    }

    const newUserFields: any = {
      username,
      email,
      password,
      role,
      phone: phone || undefined,
      address: address || undefined,
    };

    if (role === 'penjual') {
      newUserFields.storeName = storeName;
      newUserFields.storeDesc = storeDesc || undefined;
      newUserFields.storeLogo = 'https://images.unsplash.com/photo-1479064555552-3ef4979f8908?w=150&auto=format&fit=crop&q=60';
    }

    const res = register(newUserFields);
    if (!res.success) {
      setError(res.error || 'Pendaftaran gagal.');
    } else {
      setSuccess('Pendaftaran Berhasil! Mengalihkan ke dashboard...');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Brand Logo */}
        <div className="flex justify-center items-center gap-3">
          <div className="flex items-center justify-center bg-[#1e3f20] text-white font-bold rounded-xl text-center w-12 h-12 text-2xl shadow-md">
            T
          </div>
          <span className="font-extrabold text-3xl tracking-tight text-[#1e3f20]">ThriftifyKu</span>
        </div>
        <h2 className="mt-6 text-center text-2xl font-bold tracking-tight text-slate-900">
          {isLogin ? 'Masuk ke akun Anda' : 'Buat akun baru gratis'}
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          {isLogin ? 'Atau ' : 'Sudah punya akun? '}
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
              setSuccess('');
            }}
            className="font-semibold text-emerald-700 hover:text-emerald-800 focus:outline-none"
          >
            {isLogin ? 'daftar akun baru sekarang' : 'masuk di sini'}
          </button>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 border border-slate-150">
          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-sm flex gap-2 items-start" id="auth-error-alert">
              <span className="font-bold">⚠️</span>
              <div>{error}</div>
            </div>
          )}

          {success && (
            <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-lg text-sm flex gap-2 items-start" id="auth-success-alert">
              <span className="font-bold">✅</span>
              <div>{success}</div>
            </div>
          )}

          {isLogin ? (
            /* LOGIN FORM */
            <form onSubmit={handleLoginSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Email
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Mail size={18} />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 block w-full rounded-md border-slate-300 focus:border-emerald-500 focus:ring-emerald-500 sm:text-sm p-2.5 border"
                    placeholder="nama@email.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Password
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Lock size={18} />
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 block w-full rounded-md border-slate-300 focus:border-emerald-500 focus:ring-emerald-500 sm:text-sm p-2.5 border"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  id="btn-login-submit"
                  className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#1e3f20] hover:bg-[#2d6a4f] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-colors"
                >
                  Masuk Sekarang
                </button>
              </div>
            </form>
          ) : (
            /* REGISTER FORM */
            <form onSubmit={handleRegisterSubmit} className="space-y-5">
              {/* Role Selector Tabs */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Daftar Sebagai:
                </label>
                <div className="grid grid-cols-3 gap-2 bg-slate-100 p-1 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setRole('pembeli')}
                    className={`py-1.5 text-xs font-semibold rounded-md transition-colors ${
                      role === 'pembeli'
                        ? 'bg-white text-[#1e3f20] shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    🛍️ Pembeli
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('penjual')}
                    className={`py-1.5 text-xs font-semibold rounded-md transition-colors ${
                      role === 'penjual'
                        ? 'bg-white text-[#1e3f20] shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    🏪 Penjual
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('admin')}
                    className={`py-1.5 text-xs font-semibold rounded-md transition-colors ${
                      role === 'admin'
                        ? 'bg-white text-[#1e3f20] shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    🛡️ Admin
                  </button>
                </div>
              </div>

              {/* Shared Fields */}
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Nama Lengkap <span className="text-red-500">*</span>
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <User size={18} />
                  </div>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="pl-10 block w-full rounded-md border-slate-300 focus:border-emerald-500 focus:ring-emerald-500 sm:text-sm p-2.5 border"
                    placeholder="Contoh: Budi Susanto"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Email <span className="text-red-500">*</span>
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Mail size={18} />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 block w-full rounded-md border-slate-300 focus:border-emerald-500 focus:ring-emerald-500 sm:text-sm p-2.5 border"
                    placeholder="nama@email.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Lock size={18} />
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 block w-full rounded-md border-slate-300 focus:border-emerald-500 focus:ring-emerald-500 sm:text-sm p-2.5 border"
                    placeholder="Minimal 6 karakter"
                  />
                </div>
              </div>

              {/* Conditional Role-Specific Fields */}
              {role === 'penjual' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">
                      Nama Toko <span className="text-red-500">*</span>
                    </label>
                    <div className="mt-1 relative rounded-md shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        <Store size={18} />
                      </div>
                      <input
                        type="text"
                        required
                        value={storeName}
                        onChange={(e) => setStoreName(e.target.value)}
                        className="pl-10 block w-full rounded-md border-slate-300 focus:border-emerald-500 focus:ring-emerald-500 sm:text-sm p-2.5 border"
                        placeholder="Contoh: Thrift & Vintage Corner"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700">
                      Deskripsi Toko
                    </label>
                    <textarea
                      value={storeDesc}
                      onChange={(e) => setStoreDesc(e.target.value)}
                      rows={2}
                      className="mt-1 block w-full rounded-md border-slate-300 focus:border-emerald-500 focus:ring-emerald-500 sm:text-sm p-2 border"
                      placeholder="Menjual pakaian preloved berkualitas..."
                    />
                  </div>
                </>
              )}

              {(role === 'pembeli' || role === 'penjual') && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">
                      Nomor Telepon
                    </label>
                    <div className="mt-1 relative rounded-md shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        <Phone size={18} />
                      </div>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="pl-10 block w-full rounded-md border-slate-300 focus:border-emerald-500 focus:ring-emerald-500 sm:text-sm p-2.5 border"
                        placeholder="Contoh: 08123456789"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700">
                      Alamat Lengkap Pengiriman / Toko
                    </label>
                    <div className="mt-1 relative rounded-md shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3 pt-2.5 flex items-start pointer-events-none text-slate-400">
                        <MapPin size={18} />
                      </div>
                      <textarea
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        rows={2}
                        className="pl-10 block w-full rounded-md border-slate-300 focus:border-emerald-500 focus:ring-emerald-500 sm:text-sm p-2 border"
                        placeholder="Jl. Merpati No. 10, Kecamatan Coblong, Bandung"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <button
                  type="submit"
                  id="btn-register-submit"
                  className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#1e3f20] hover:bg-[#2d6a4f] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-colors"
                >
                  Daftar Sekarang
                </button>
              </div>
            </form>
          )}

          {/* Guide Quick Access */}
          <div className="mt-6 border-t border-slate-200 pt-6">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Akun Default Sistem:</h4>
            <div className="space-y-1.5 text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100">
              <div className="flex justify-between">
                <span>🛍️ <strong>Pembeli:</strong> bukanyanu24@gmail.com</span>
                <span className="text-slate-400">buyer123</span>
              </div>
              <div className="flex justify-between">
                <span>🏪 <strong>Penjual:</strong> vintage@thriftify.com</span>
                <span className="text-slate-400">seller123</span>
              </div>
              <div className="flex justify-between">
                <span>🛡️ <strong>Admin:</strong> admin@thriftify.com</span>
                <span className="text-slate-400">admin123</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
