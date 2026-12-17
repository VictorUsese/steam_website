export type ProductCategory = "Men's Clothing" | "Women's Clothing" | 'Shoes' | 'Bags' | 'Watches' | 'Jewellery' | 'Accessories';

export interface Product {
  id: number;
  name: string;
  cat: ProductCategory;
  price: number;
  image: string;
  color: string;
  colors?: string[];
  sizes: string[];
  description: string;
  badge?: 'NEW' | 'SALE' | 'BESTSELLER';
  popularity: number;
  createdAt: string;
  featured?: boolean;
}

export interface CartItem {
  id: number;
  qty: number;
  size: string;
  color: string;
}

export interface OrderSummary {
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
}

export const categories = ['All', 'New Arrivals', "Men's Clothing", "Women's Clothing", 'Shoes', 'Bags', 'Watches', 'Jewellery', 'Accessories'] as const;
export type CategoryFilter = (typeof categories)[number];
