export type UserRole = 'admin' | 'penjual' | 'pembeli';

export interface User {
  id: string;
  username: string;
  email: string;
  password?: string;
  role: UserRole;
  storeName?: string;
  storeDesc?: string;
  storeLogo?: string;
  balance: number;
  phone?: string;
  address?: string;
}

export type ProductCondition = 'Baru' | 'Sangat Baik' | 'Baik' | 'Layak Pakai';

export interface Product {
  id: string;
  title: string;
  price: number;
  description: string;
  size: string;
  condition: ProductCondition;
  category: string;
  stock: number;
  image: string;
  sellerId: string;
  sellerName: string;
  dateAdded: string;
  status: 'active' | 'sold';
}

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface CartItem {
  productId: string;
  product: Product;
  quantity: number;
}

export type OrderStatus = 'pending' | 'diproses' | 'dikirim' | 'selesai' | 'dibatalkan';

export interface OrderItem {
  productId: string;
  title: string;
  price: number;
  quantity: number;
  sellerId: string;
  image: string;
}

export interface Order {
  id: string;
  buyerId: string;
  buyerName: string;
  items: OrderItem[];
  totalPrice: number;
  status: OrderStatus;
  shippingAddress: string;
  paymentMethod: string;
  date: string;
  sellerId: string; // for direct seller tracking
}

export interface Review {
  id: string;
  productId: string;
  buyerName: string;
  rating: number;
  comment: string;
  date: string;
}
