import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Product, Category, CartItem, Order, OrderStatus, ProductCondition } from '../types';
import { INITIAL_USERS, INITIAL_CATEGORIES, INITIAL_PRODUCTS, INITIAL_ORDERS } from '../data';

interface AppContextType {
  users: User[];
  currentUser: User | null;
  products: Product[];
  categories: Category[];
  cart: CartItem[];
  orders: Order[];
  currentRole: 'admin' | 'penjual' | 'pembeli';
  activeRoleUser: User | null; // Keep track of active profile per role
  
  // Actions
  switchRole: (role: 'admin' | 'penjual' | 'pembeli', userId?: string) => void;
  updateUser: (updatedUser: User) => void;
  login: (email: string, password: string) => { success: boolean; error?: string };
  register: (newUser: Omit<User, 'id' | 'balance'> & { password?: string }) => { success: boolean; error?: string };
  logout: () => void;
  
  // Product actions
  addProduct: (product: Omit<Product, 'id' | 'sellerId' | 'sellerName' | 'dateAdded' | 'status'>) => void;
  updateProduct: (id: string, updatedProduct: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  
  // Category actions
  addCategory: (name: string) => void;
  deleteCategory: (id: string) => void;
  
  // Cart actions
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  
  // Order actions
  checkout: (shippingAddress: string, paymentMethod: string) => { success: boolean; error?: string };
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  cancelOrder: (orderId: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load from LocalStorage if available, otherwise use initial seed data
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('thriftify_users');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('thriftify_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('thriftify_categories');
    return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('thriftify_orders');
    return saved ? JSON.parse(saved) : INITIAL_ORDERS;
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('thriftify_cart');
    return saved ? JSON.parse(saved) : [];
  });

  // Current user role state (buyer is default)
  const [currentRole, setCurrentRole] = useState<'admin' | 'penjual' | 'pembeli'>(() => {
    const saved = localStorage.getItem('thriftify_role');
    return (saved as 'admin' | 'penjual' | 'pembeli') || 'pembeli';
  });

  // Find active authenticated user
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('thriftify_current_user');
    if (saved) return JSON.parse(saved);
    // On first visit, let's auto-login the buyer 'Yanu' for an amazing first impression,
    // but allow registering new ones, logging in, or logging out anytime!
    const usersListStr = localStorage.getItem('thriftify_users');
    const usersList = usersListStr ? JSON.parse(usersListStr) : INITIAL_USERS;
    const defaultUser = usersList.find((u: any) => u.email === 'bukanyanu24@gmail.com');
    return defaultUser || null;
  });

  // Sync state to local storage when it changes
  useEffect(() => {
    localStorage.setItem('thriftify_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('thriftify_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('thriftify_categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('thriftify_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('thriftify_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('thriftify_current_user', JSON.stringify(currentUser));
      localStorage.setItem('thriftify_role', currentUser.role);
      setCurrentRole(currentUser.role);
    } else {
      localStorage.removeItem('thriftify_current_user');
    }
  }, [currentUser]);

  const switchRole = (role: 'admin' | 'penjual' | 'pembeli', userId?: string) => {
    setCurrentRole(role);
    if (userId) {
      const match = users.find(u => u.id === userId && u.role === role);
      if (match) setCurrentUser(match);
    } else {
      const firstRoleUser = users.find(u => u.role === role);
      setCurrentUser(firstRoleUser || null);
    }
  };

  const updateUser = (updatedUser: User) => {
    setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
    if (currentUser && currentUser.id === updatedUser.id) {
      setCurrentUser(updatedUser);
    }
  };

  const login = (email: string, password: string) => {
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      return { success: false, error: 'Email tidak terdaftar.' };
    }
    if (user.password !== password) {
      return { success: false, error: 'Password salah.' };
    }
    setCurrentUser(user);
    setCurrentRole(user.role);
    return { success: true };
  };

  const register = (newUser: Omit<User, 'id' | 'balance'> & { password?: string }) => {
    const exists = users.some(u => u.email.toLowerCase() === newUser.email.toLowerCase());
    if (exists) {
      return { success: false, error: 'Email sudah terdaftar.' };
    }

    const createdUser: User = {
      ...newUser,
      id: `usr_${Date.now()}`,
      balance: newUser.role === 'pembeli' ? 1000000 : 0, // Pembeli gets Rp 1.000.000, others start at 0
    };

    setUsers(prev => [...prev, createdUser]);
    setCurrentUser(createdUser);
    setCurrentRole(createdUser.role);
    return { success: true };
  };

  const logout = () => {
    setCurrentUser(null);
  };

  // Product CRUD
  const addProduct = (p: Omit<Product, 'id' | 'sellerId' | 'sellerName' | 'dateAdded' | 'status'>) => {
    if (!currentUser || currentUser.role !== 'penjual') return;

    const newProd: Product = {
      ...p,
      id: `prod_${Date.now()}`,
      sellerId: currentUser.id,
      sellerName: currentUser.storeName || currentUser.username,
      dateAdded: new Date().toISOString().split('T')[0],
      status: 'active'
    };

    setProducts(prev => [newProd, ...prev]);
  };

  const updateProduct = (id: string, updatedFields: Partial<Product>) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updatedFields } as Product : p));
  };

  const deleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    // Remove from cart if deleted
    setCart(prev => prev.filter(c => c.productId !== id));
  };

  // Categories
  const addCategory = (name: string) => {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const newCat: Category = {
      id: `cat_${Date.now()}`,
      name,
      slug
    };
    setCategories(prev => [...prev, newCat]);
  };

  const deleteCategory = (id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
  };

  // Cart operations
  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === product.id);
      if (existing) {
        return prev; // Thrift items usually have stock = 1, so no point increasing quantity
      }
      return [...prev, { productId: product.id, product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.productId !== productId));
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    setCart(prev => prev.map(item => item.productId === productId ? { ...item, quantity } : item));
  };

  const clearCart = () => {
    setCart([]);
  };

  // Order logic (Buyer side checkout)
  const checkout = (shippingAddress: string, paymentMethod: string) => {
    if (!currentUser || currentUser.role !== 'pembeli') {
      return { success: false, error: 'Hanya pembeli yang bisa melakukan pemesanan.' };
    }

    if (cart.length === 0) {
      return { success: false, error: 'Keranjang belanja kosong.' };
    }

    // Calculate total
    const total = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);

    // If payment method is balance (Saldo), check balance
    if (paymentMethod === 'Saldo Thriftify' && currentUser.balance < total) {
      return { success: false, error: 'Saldo Thriftify tidak mencukupi. Hubungi Admin atau gunakan Metode Pembayaran lain.' };
    }

    // Process payment and stock updates
    const newOrders: Order[] = [];
    const timestamp = Date.now();

    // Group items by seller so each seller gets a separate order (realistic marketplace behavior)
    const sellerGroups: { [sellerId: string]: CartItem[] } = {};
    cart.forEach(item => {
      const sId = item.product.sellerId;
      if (!sellerGroups[sId]) {
        sellerGroups[sId] = [];
      }
      sellerGroups[sId].push(item);
    });

    // For each seller group, create an order
    let groupIndex = 1;
    Object.entries(sellerGroups).forEach(([sellerId, items]) => {
      const orderTotal = items.reduce((sum, i) => sum + (i.product.price * i.quantity), 0);

      const newOrder: Order = {
        id: `ord_${timestamp}_${groupIndex++}`,
        buyerId: currentUser.id,
        buyerName: currentUser.username,
        items: items.map(i => ({
          productId: i.product.id,
          title: i.product.title,
          price: i.product.price,
          quantity: i.quantity,
          sellerId: i.product.sellerId,
          image: i.product.image
        })),
        totalPrice: orderTotal,
        status: 'pending',
        shippingAddress,
        paymentMethod,
        date: new Date().toISOString().split('T')[0],
        sellerId
      };

      newOrders.push(newOrder);

      // Deduct product stock / mark as sold
      items.forEach(i => {
        updateProduct(i.productId, { stock: 0, status: 'sold' });
      });
    });

    // Deduct buyer balance if paid via Saldo
    if (paymentMethod === 'Saldo Thriftify') {
      updateUser({
        ...currentUser,
        balance: currentUser.balance - total
      });
    }

    setOrders(prev => [...newOrders, ...prev]);
    clearCart();

    return { success: true };
  };

  // Order state update (Seller/Admin side)
  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders(prev => prev.map(order => {
      if (order.id !== orderId) return order;

      const previousStatus = order.status;
      
      // If order is completed (selesai) and it wasn't finished before, add money to the seller's balance
      if (status === 'selesai' && previousStatus !== 'selesai') {
        const seller = users.find(u => u.id === order.sellerId);
        if (seller) {
          updateUser({
            ...seller,
            balance: seller.balance + order.totalPrice
          });
        }
      }

      // If order is canceled (dibatalkan) and buyer paid with Saldo, refund the buyer
      if (status === 'dibatalkan' && previousStatus !== 'dibatalkan') {
        // Refund products stock
        order.items.forEach(item => {
          updateProduct(item.productId, { stock: 1, status: 'active' });
        });

        // Refund money if paid via Saldo Thriftify
        if (order.paymentMethod === 'Saldo Thriftify') {
          const buyer = users.find(u => u.id === order.buyerId);
          if (buyer) {
            updateUser({
              ...buyer,
              balance: buyer.balance + order.totalPrice
            });
          }
        }
      }

      return { ...order, status };
    }));
  };

  const cancelOrder = (orderId: string) => {
    updateOrderStatus(orderId, 'dibatalkan');
  };

  return (
    <AppContext.Provider
      value={{
        users,
        currentUser,
        products,
        categories,
        cart,
        orders,
        currentRole,
        activeRoleUser: currentUser,
        switchRole,
        updateUser,
        login,
        register,
        logout,
        addProduct,
        updateProduct,
        deleteProduct,
        addCategory,
        deleteCategory,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        checkout,
        updateOrderStatus,
        cancelOrder
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
