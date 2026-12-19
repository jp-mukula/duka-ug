"use client";
// ─────────────────────────────────────────────────────────────
// SHOPPING CART
//
// The cart is saved in the browser's localStorage, so it is
// kept when the customer closes the page or loses network.
// No login or database is needed for the cart.
//
// Each line keeps a copy of the name, price and picture taken when
// the item was added, so the cart page works without asking the
// database. (In Milestone c the server re-checks prices before an
// order is saved, so nobody can cheat by editing their cart.)
//
// useCart() gives any component the cart items plus functions
// to add, change and remove items.
// ─────────────────────────────────────────────────────────────

import { useSyncExternalStore } from "react";

export type CartItem = {
  slug: string;
  name: string;
  price: number;
  emoji: string;
  imageUrl: string | null;
};
export type CartLine = CartItem & { qty: number };

const STORAGE_KEY = "duka-cart-v2"; // v2: lines now include name and price
const EMPTY: CartLine[] = [];

let lines: CartLine[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (Array.isArray(saved)) {
      lines = saved.filter((l) => l && typeof l.slug === "string" && typeof l.price === "number");
    }
  } catch {
    lines = EMPTY;
  }
}

function save(next: CartLine[]) {
  lines = next;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  listeners.forEach((fn) => fn());
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  // Keep several open tabs in step with each other.
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      loaded = false;
      load();
      fn();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot() {
  load();
  return lines;
}

// On the server there is no localStorage, so the cart is empty.
function getServerSnapshot() {
  return EMPTY;
}

export function addToCart(item: CartItem, qty = 1) {
  load();
  const existing = lines.find((l) => l.slug === item.slug);
  save(
    existing
      ? lines.map((l) => (l.slug === item.slug ? { ...l, ...item, qty: l.qty + qty } : l))
      : [...lines, { ...item, qty }],
  );
}

export function setQty(slug: string, qty: number) {
  load();
  if (qty <= 0) return removeFromCart(slug);
  save(lines.map((l) => (l.slug === slug ? { ...l, qty } : l)));
}

export function removeFromCart(slug: string) {
  load();
  save(lines.filter((l) => l.slug !== slug));
}

export function clearCart() {
  save(EMPTY);
}

export function useCart() {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const count = items.reduce((sum, l) => sum + l.qty, 0);
  const subtotal = items.reduce((sum, l) => sum + l.price * l.qty, 0);
  return { items, count, subtotal };
}
