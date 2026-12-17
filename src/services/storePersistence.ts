import type { CartItem } from '../types/store';
import { getProductById } from './productService';

function readJson<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const loadCart = () => readJson<CartItem[]>('steam-cart', []).map((item) => ({
  ...item,
  color: item.color || getProductById(item.id)?.color || 'Default',
}));
export const saveCart = (cart: CartItem[]) => localStorage.setItem('steam-cart', JSON.stringify(cart));
export const loadWishlist = () => readJson<number[]>('steam-wishes', []);
export const saveWishlist = (wishlist: number[]) => localStorage.setItem('steam-wishes', JSON.stringify(wishlist));
