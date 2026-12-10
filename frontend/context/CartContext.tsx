"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { Product } from "@/lib/types";

export type CartItem = { product: Product; quantity: number };

type CartContextValue = {
  items: CartItem[];
  itemCount: number;
  total: number;
  drawerOpen: boolean;
  addItem: (product: Product, quantity?: number) => void;
  increaseQuantity: (productId: string) => void;
  decreaseQuantity: (productId: string) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
};

const STORAGE_KEY = "zenti-cart";
const EMPTY_SNAPSHOT = "[]";
const CartContext = createContext<CartContextValue | null>(null);
const listeners = new Set<() => void>();

function getSnapshot(): string {
  return typeof window === "undefined"
    ? EMPTY_SNAPSHOT
    : window.localStorage.getItem(STORAGE_KEY) ?? EMPTY_SNAPSHOT;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function notifyCartChange(): void {
  listeners.forEach((listener) => listener());
}

function isCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  if (!item.product || typeof item.product !== "object") return false;
  const product = item.product as Record<string, unknown>;

  return typeof item.quantity === "number"
    && Number.isInteger(item.quantity)
    && item.quantity > 0
    && typeof product.id === "string"
    && typeof product.stock === "number"
    && item.quantity <= product.stock;
}

function readItems(snapshot: string): CartItem[] {
  try {
    const saved: unknown = JSON.parse(snapshot);
    return Array.isArray(saved) ? saved.filter(isCartItem) : [];
  } catch (error) {
    console.error("No se pudo recuperar el carrito guardado.", error);
    return [];
  }
}

function updateStoredItems(updater: (items: CartItem[]) => CartItem[]): void {
  const updated = updater(readItems(getSnapshot()));
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  notifyCartChange();
}

export function CartProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY_SNAPSHOT);
  const items = useMemo(() => readItems(snapshot), [snapshot]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const addItem = useCallback((product: Product, quantity = 1) => {
    if (product.stock < 1 || quantity < 1) return;
    updateStoredItems((current) => {
      const existing = current.find((item) => item.product.id === product.id);
      if (!existing) {
        return [...current, { product, quantity: Math.min(quantity, product.stock) }];
      }
      return current.map((item) => item.product.id === product.id
        ? { product, quantity: Math.min(item.quantity + quantity, product.stock) }
        : item);
    });
  }, []);

  const increaseQuantity = useCallback((productId: string) => {
    updateStoredItems((current) => current.map((item) => item.product.id === productId
      ? { ...item, quantity: Math.min(item.quantity + 1, item.product.stock) }
      : item));
  }, []);

  const decreaseQuantity = useCallback((productId: string) => {
    updateStoredItems((current) => current
      .map((item) => item.product.id === productId
        ? { ...item, quantity: item.quantity - 1 }
        : item)
      .filter((item) => item.quantity > 0));
  }, []);

  const removeItem = useCallback((productId: string) => {
    updateStoredItems((current) => current.filter((item) => item.product.id !== productId));
  }, []);
  const clearCart = useCallback(() => updateStoredItems(() => []), []);
  const openCart = useCallback(() => setDrawerOpen(true), []);
  const closeCart = useCallback(() => setDrawerOpen(false), []);

  const value = useMemo<CartContextValue>(() => ({
    items,
    itemCount: items.reduce((count, item) => count + item.quantity, 0),
    total: items.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0),
    drawerOpen,
    addItem,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
    clearCart,
    openCart,
    closeCart,
  }), [
    items,
    drawerOpen,
    addItem,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
    clearCart,
    openCart,
    closeCart,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart debe usarse dentro de CartProvider.");
  }
  return context;
}
