// src/lib/stores/cart.js
import { writable } from 'svelte/store';

// Recuperar carrito guardado
const initialCart = typeof window !== 'undefined'
  ? JSON.parse(localStorage.getItem('cart') || '[]')
  : [];

// Store principal
export const cart = writable(initialCart);

// Bandera para saber si ya se cargó desde localStorage
export const cartInitialized = writable(false);

// Sincronizar con localStorage
cart.subscribe((value) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('cart', JSON.stringify(value));
    cartInitialized.set(true); // Marcar como inicializado
  }
});

// Funciones auxiliares
export function addToCart(repuesto) {
  cart.update(items => {
    const existing = items.find(i => i.id === repuesto.id);
    if (existing) {
      return items.map(i => 
        i.id === repuesto.id ? { ...i, cantidad: (i.cantidad || 1) + 1 } : i
      );
    }
    return [...items, { ...repuesto, cantidad: 1 }];
  });
}

export function updateQuantity(id, cantidad) {
  cart.update(items => 
    items.map(i => i.id === id ? { ...i, cantidad: Math.max(1, cantidad) } : i)
  );
}

export function removeFromCart(id) {
  cart.update(items => items.filter(i => i.id !== id));
}

export function clearCart() {
  cart.set([]);
}