import React from 'react';
import { useApp } from '../context/AppContext';
import { Shield, ShoppingBag, Store, SwitchCamera } from 'lucide-react';

export const RoleSelector: React.FC = () => {
  const { currentRole, switchRole, currentUser, users } = useApp();

  return (
    <div className="bg-thrift-dark text-white text-xs py-2 px-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 sticky top-0 z-50 shadow-sm">
      <div className="flex items-center gap-2">
        <span className="font-semibold tracking-wider text-thrift-accent text-[10px] uppercase bg-white/10 px-2 py-0.5 rounded-sm">
          Simulator Mode
        </span>
        <span className="hidden sm:inline opacity-75">Ganti role untuk menguji seluruh alur Thriftify:</span>
      </div>

      <div className="flex items-center gap-1 bg-black/30 p-1 rounded-md">
        <button
          onClick={() => switchRole('pembeli', 'usr_buyer1')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-sm font-medium transition-all ${
            currentRole === 'pembeli'
              ? 'bg-[#1e3f20] text-white shadow-xs'
              : 'text-gray-300 hover:text-white hover:bg-white/5'
          }`}
        >
          <ShoppingBag size={12} />
          Pembeli
        </button>

        <button
          onClick={() => switchRole('penjual', 'usr_seller1')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-sm font-medium transition-all ${
            currentRole === 'penjual'
              ? 'bg-[#2d6a4f] text-white shadow-xs'
              : 'text-gray-300 hover:text-white hover:bg-white/5'
          }`}
        >
          <Store size={12} />
          Penjual
        </button>

        <button
          onClick={() => switchRole('admin', 'usr_admin')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-sm font-medium transition-all ${
            currentRole === 'admin'
              ? 'bg-amber-700 text-white shadow-xs'
              : 'text-gray-300 hover:text-white hover:bg-white/5'
          }`}
        >
          <Shield size={12} />
          Admin
        </button>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-[11px] opacity-90 hidden md:inline">
          Aktif: <strong className="text-white">{currentUser?.username}</strong>
        </span>
        <span className="bg-white/10 px-2 py-1 rounded-xs text-[11px] font-mono text-thrift-accent">
          {currentUser?.role === 'pembeli' ? 'Saldo' : 'Saldo Penjualan'}: Rp {currentUser?.balance.toLocaleString('id-ID')}
        </span>
      </div>
    </div>
  );
};
