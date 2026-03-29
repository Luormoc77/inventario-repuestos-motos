// src/lib/stores/auth.js
// ── Instancia de PocketBase compartida en toda la app ──────────────────────
import PocketBase from 'pocketbase';
import { writable, derived } from 'svelte/store';

export const pb = new PocketBase('http://127.0.0.1:8090');

// Store reactivo sincronizado con el authStore de PocketBase
function createAuth() {
  const { subscribe, set } = writable(pb.authStore.model);

  // PocketBase notifica cada cambio de sesión
  pb.authStore.onChange((_token, model) => {
    set(model);
  }, true); // true → ejecuta inmediatamente

  return {
    subscribe,

    /** Iniciar sesión con usuario/email + contraseña */
    async login(usernameOrEmail /** @type {string} */, password /** @type {string} */) {
      await pb.collection('usuarios').authWithPassword(usernameOrEmail, password);
      set(pb.authStore.model);
    },

    /** Cerrar sesión */
    logout() {
      pb.authStore.clear();
      set(null);
    }
  };
}

export const authStore = createAuth();

// Booleano reactivo de conveniencia
export const isAuthenticated = derived(authStore, $u => !!$u && pb.authStore.isValid);
