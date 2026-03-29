<!-- src/routes/+layout.svelte -->
<script>
  import { page } from '$app/stores';
  import { onMount }  from 'svelte';
  import { goto }     from '$app/navigation';
  import Sidebar      from '$lib/components/Sidebar.svelte';
  import { authStore, isAuthenticated } from '$lib/stores/auth.js';

  // Redirigir al login si no hay sesión activa
  // (excepto si ya estamos en /login para evitar loop)
  $: if (typeof window !== 'undefined' && !$isAuthenticated && $page.url.pathname !== '/login') {
    goto('/login');
  }

  function handleLogout() {
    authStore.logout();
    goto('/login');
  }

  // Nombre visible del usuario
  $: userName = $authStore?.nombre_completo || $authStore?.username || $authStore?.email || 'Usuario';
  $: userRol  = $authStore?.rol || '';
  $: isLogin  = $page.url.pathname === '/login';
</script>

{#if isLogin}
  <!-- Página de login sin layout -->
  <slot />
{:else if $isAuthenticated}
  <div class="app">
    <Sidebar />
    <main class="main-content">
      <header class="header">
        <h1>{$page.data?.title || '4AK MOTOS - Inventario'}</h1>
        <div class="user-actions">
          <div class="user-badge">
            <div class="user-avatar">{userName.charAt(0).toUpperCase()}</div>
            <div class="user-info">
              <span class="user-name">{userName}</span>
              {#if userRol}<span class="user-rol">{userRol}</span>{/if}
            </div>
          </div>
          <button class="btn-logout" on:click={handleLogout} title="Cerrar sesión">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            Salir
          </button>
        </div>
      </header>
      <div class="content">
        <slot />
      </div>
    </main>
  </div>
{:else}
  <!-- Estado de carga inicial mientras verifica sesión -->
  <div class="auth-loading">
    <div class="loading-spinner"></div>
    <span>Verificando sesión…</span>
  </div>
{/if}


<style>
  :global(:root) {
    /* Color Palette - Modern Slate & Blue */
    --bg-main: #f4f7f6;
    --bg-surface: #ffffff;
    --text-primary: #1e293b;
    --text-secondary: #475569;
    --text-muted: #94a3b8;
    
    --primary: #3b82f6;
    --primary-hover: #2563eb;
    --primary-light: #eff6ff;
    
    --success: #10b981;
    --success-light: #d1fae5;
    --danger: #ef4444;
    --danger-light: #fee2e2;
    --warning: #f59e0b;
    --warning-light: #fef3c7;
    
    --border: #e2e8f0;
    
    /* Shadows & Border Radius */
    --radius-sm: 6px;
    --radius-md: 10px;
    --radius-lg: 16px;
    --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
    --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
    --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
    
    /* Typography */
    --font-sans: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  }

  :global(body) {
    margin: 0;
    font-family: var(--font-sans);
    background-color: var(--bg-main);
    color: var(--text-primary);
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  :global(*), :global(*::before), :global(*::after) {
    box-sizing: border-box;
  }

  .app {
    display: flex;
    min-height: 100vh;
  }

  /* Main Content Area */
  .main-content {
    flex: 1;
    margin-left: 280px; /* Width of new sidebar */
    padding: 32px 40px;
    background-color: var(--bg-main);
    min-height: 100vh;
    display: flex;
    flex-direction: column;
  }

  /* Header Modernization */
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 32px;
    padding-bottom: 20px;
    border-bottom: 1px solid var(--border);
  }

  .header h1 {
    font-size: 1.75rem;
    color: var(--text-primary);
    font-weight: 700;
    margin: 0;
    letter-spacing: -0.025em;
  }

  .user-actions {
    display: flex;
    align-items: center;
    gap: 14px;
  }

  .user-badge {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 6px 14px 6px 8px;
    background: var(--bg-surface);
    border-radius: 999px;
    border: 1px solid var(--border);
    box-shadow: var(--shadow-sm);
  }

  .user-avatar {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    background: linear-gradient(135deg, var(--primary), #6366f1);
    color: white;
    font-size: 0.95rem;
    font-weight: 800;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .user-info {
    display: flex;
    flex-direction: column;
  }

  .user-name {
    font-size: 0.88rem;
    font-weight: 700;
    color: var(--text-primary);
    line-height: 1.2;
  }

  .user-rol {
    font-size: 0.72rem;
    font-weight: 600;
    color: var(--text-muted);
    line-height: 1.2;
  }

  .btn-logout {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 8px 16px;
    background: var(--bg-surface);
    border: 1px solid var(--border);
    border-radius: 10px;
    color: var(--text-secondary);
    font-size: 0.85rem;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.2s;
    box-shadow: var(--shadow-sm);
  }
  .btn-logout:hover {
    background: var(--danger-light);
    border-color: var(--danger);
    color: var(--danger);
  }

  /* Auth loading screen */
  .auth-loading {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
    gap: 16px;
    background: #0f172a;
    color: #94a3b8;
    font-size: 0.95rem;
    font-weight: 600;
  }

  .loading-spinner {
    width: 40px;
    height: 40px;
    border: 3px solid rgba(59,130,246,0.2);
    border-top-color: #3b82f6;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin { to { transform: rotate(360deg); } }

  .content {
    flex: 1;
    max-width: 1400px;
    width: 100%;
    margin: 0 auto;
  }

  @media (max-width: 1024px) {
    .main-content { padding: 24px; }
  }

  @media (max-width: 768px) {
    .main-content { margin-left: 80px; padding: 20px 16px; }
    .header h1 { font-size: 1.25rem; }
    .user-name, .user-rol { display: none; }
  }

  @media print {
    .app { display: block; }
    .main-content { margin-left: 0 !important; padding: 0 !important; background: white; }
    .header { display: none !important; }
  }
</style>