<!-- src/lib/components/Sidebar.svelte -->
<script>
  import { page } from '$app/stores';
  import { authStore } from '$lib/stores/auth.js';

  $: isAdmin = $authStore?.rol === 'Admin';
</script>

<aside class="sidebar">
  <div class="logo-area">
    <div class="logo-icon">🏪</div>
    <h2>4AK MOTOS</h2>
  </div>
  
  <nav class="nav-menu">
    <div class="nav-group">
      <div class="group-title">SISTEMA</div>
      <a href="/" class="nav-link" class:active={$page.url.pathname === '/'}>
        <span class="icon">🏠</span> <span>Dashboard</span>
      </a>
    </div>

    <!-- Inventario -->
    <details class="nav-group" open>
      <summary class="group-title interactive">📦 Inventario <span class="chevron"></span></summary>
      <ul class="sub-menu">
        <li>
          <a href="/inventario/gestion" class="nav-link sub" class:active={$page.url.pathname === '/inventario/gestion'}>
            <span class="dot"></span> Gestión
          </a>
        </li>
        <li>
          <a href="/inventario/gestion/crear" class="nav-link sub" class:active={$page.url.pathname.startsWith('/inventario/gestion/crear')}>
            <span class="dot"></span> Crear Ítem
          </a>
        </li>
        <li>
          <a href="/inventario/entradas" class="nav-link sub" class:active={$page.url.pathname === '/inventario/entradas'}>
            <span class="dot"></span> Entradas
          </a>
        </li>
        <li>
          <a href="/inventario/salidas" class="nav-link sub" class:active={$page.url.pathname === '/inventario/salidas'}>
            <span class="dot"></span> Salidas
          </a>
        </li>
      </ul>
    </details>

    <!-- Comercial -->
    <details class="nav-group" open>
      <summary class="group-title interactive">💼 Comercial <span class="chevron"></span></summary>
      <ul class="sub-menu">
        <li>
          <a href="/cotizacion" class="nav-link sub" class:active={$page.url.pathname === '/cotizacion'}>
            <span class="dot"></span> Nueva Cotización
          </a>
        </li>
        <li>
          <a href="/cotizacion/historial" class="nav-link sub" class:active={$page.url.pathname === '/cotizacion/historial'}>
            <span class="dot"></span> Historial Cotizaciones
          </a>
        </li>
        <li>
          <a href="/facturacion/nueva" class="nav-link sub" class:active={$page.url.pathname === '/facturacion/nueva'}>
            <span class="dot"></span> Nueva Factura
          </a>
        </li>
        <li>
          <a href="/facturacion/historial" class="nav-link sub" class:active={$page.url.pathname === '/facturacion/historial'}>
            <span class="dot"></span> Historial Facturas
          </a>
        </li>
      </ul>
    </details>

    <!-- Módulo de Taller -->
    <details class="nav-group" open>
      <summary class="group-title interactive">🏍️ Módulo de Taller <span class="chevron"></span></summary>
      <ul class="sub-menu">
        <li>
          <a href="/taller/vehiculos" class="nav-link sub" class:active={$page.url.pathname.startsWith('/taller/vehiculos')}>
            <span class="dot"></span> Maestro Vehículos
          </a>
        </li>
        <li>
          <a href="/taller/ordenes" class="nav-link sub" class:active={$page.url.pathname.startsWith('/taller/ordenes')}>
            <span class="dot"></span> Monitor Taller (O.S.)
          </a>
        </li>
        <li>
          <a href="/taller/marcas" class="nav-link sub" class:active={$page.url.pathname.startsWith('/taller/marcas')}>
            <span class="dot"></span> Gestión de Marcas
          </a>
        </li>
        <li>
          <a href="/taller/tecnicos" class="nav-link sub" class:active={$page.url.pathname.startsWith('/taller/tecnicos')}>
            <span class="dot"></span> Gestión de Técnicos
          </a>
        </li>
      </ul>
    </details>

    <!-- Maestros / Configuración -->
    <details class="nav-group" open>
      <summary class="group-title interactive">⚙️ Maestros <span class="chevron"></span></summary>
      <ul class="sub-menu">
        <li>
          <a href="/entidades" class="nav-link sub" class:active={$page.url.pathname.startsWith('/entidades')}>
            <span class="dot"></span> Clientes & Proveedores
          </a>
        </li>
        <li>
          <a href="/vendedores" class="nav-link sub" class:active={$page.url.pathname.startsWith('/vendedores')}>
            <span class="dot"></span> Vendedores
          </a>
        </li>
        <li>
          <a href="/sedes" class="nav-link sub" class:active={$page.url.pathname.startsWith('/sedes')}>
            <span class="dot"></span> Sedes
          </a>
        </li>
      </ul>
    </details>

    <!-- Reportes -->
    <details class="nav-group" open>
      <summary class="group-title interactive">📊 Reportes <span class="chevron"></span></summary>
      <ul class="sub-menu">
        <li>
          <a href="/inventario/kardex" class="nav-link sub" class:active={$page.url.pathname.startsWith('/inventario/kardex')}>
            <span class="dot"></span> Kardex (IPT)
          </a>
        </li>
        <li>
          <a href="/reportes/inventario" class="nav-link sub" class:active={$page.url.pathname.startsWith('/reportes/inventario')}>
            <span class="dot"></span> Inventario Valorizado
          </a>
        </li>
        <li>
          <a href="/reportes/ventas" class="nav-link sub" class:active={$page.url.pathname.startsWith('/reportes/ventas')}>
            <span class="dot"></span> Reporte de Ventas
          </a>
        </li>
      </ul>
    </details>

    <!-- Administración — solo visible para rol Admin -->
    {#if isAdmin}
      <details class="nav-group" open>
        <summary class="group-title interactive">🛡️ Administración <span class="chevron"></span></summary>
        <ul class="sub-menu">
          <li>
            <a href="/admin/usuarios" class="nav-link sub" class:active={$page.url.pathname.startsWith('/admin/usuarios')}>
              <span class="dot"></span> Gestión de Usuarios
            </a>
          </li>
        </ul>
      </details>
    {/if}
  </nav>
  
  <div class="sidebar-footer">
    <div class="version">v1.2.0 Pro</div>
  </div>
</aside>

<style>
  .sidebar {
    width: 280px;
    background: #0f172a; /* Slate 900 */
    border-right: 1px solid #1e293b;
    height: 100vh;
    position: fixed;
    left: 0;
    top: 0;
    display: flex;
    flex-direction: column;
    color: #cbd5e1; /* Slate 300 */
    font-family: var(--font-sans, system-ui, sans-serif);
    z-index: 50;
    transition: width 0.3s ease;
  }
  
  .logo-area {
    padding: 24px;
    display: flex;
    align-items: center;
    gap: 12px;
    border-bottom: 1px solid rgba(255,255,255,0.05);
  }
  
  .logo-icon {
    font-size: 1.8rem;
    background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    filter: drop-shadow(0 2px 4px rgba(59, 130, 246, 0.4));
  }
  
  .logo-area h2 {
    margin: 0;
    font-size: 1.25rem;
    font-weight: 800;
    color: #ffffff;
    letter-spacing: -0.02em;
  }
  
  .nav-menu {
    flex: 1;
    overflow-y: auto;
    padding: 24px 16px;
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  /* Custom scrollbar for webkit */
  .nav-menu::-webkit-scrollbar { width: 6px; }
  .nav-menu::-webkit-scrollbar-track { background: transparent; }
  .nav-menu::-webkit-scrollbar-thumb { background: #334155; border-radius: 4px; }
  .nav-menu::-webkit-scrollbar-thumb:hover { background: #475569; }
  
  .nav-group {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  details.nav-group summary {
    list-style: none; /* Hide default arrow */
  }
  details.nav-group summary::-webkit-details-marker {
    display: none;
  }
  
  .group-title {
    font-size: 0.75rem;
    font-weight: 700;
    color: #64748b; /* Slate 500 */
    text-transform: uppercase;
    letter-spacing: 0.1em;
    padding: 0 12px;
    margin-bottom: 8px;
  }

  .group-title.interactive {
    display: flex;
    justify-content: space-between;
    align-items: center;
    cursor: pointer;
    color: #94a3b8;
    padding: 8px 12px;
    border-radius: 8px;
    transition: all 0.2s ease;
  }

  .group-title.interactive:hover {
    color: #f8fafc;
    background: rgba(255,255,255,0.05);
  }

  .chevron {
    width: 6px;
    height: 6px;
    border-right: 2px solid currentColor;
    border-bottom: 2px solid currentColor;
    transform: rotate(-45deg);
    transition: transform 0.2s ease;
  }
  
  details[open] .chevron {
    transform: rotate(45deg);
  }

  .sub-menu {
    list-style: none;
    padding: 0;
    margin: 4px 0 0 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  
  .nav-link {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 12px;
    color: #94a3b8;
    text-decoration: none;
    font-size: 0.95rem;
    font-weight: 500;
    border-radius: 8px;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  }
  
  .nav-link .icon {
    font-size: 1.1rem;
    opacity: 0.8;
  }

  .nav-link.sub {
    padding-left: 20px;
    font-size: 0.9rem;
    color: #64748b;
  }

  .nav-link.sub .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #475569;
    margin-right: 6px;
    transition: all 0.2s ease;
  }

  .nav-link:hover:not(.disabled) {
    background: #1e293b;
    color: #f8fafc;
  }

  .nav-link.sub:hover:not(.disabled) .dot {
    background: #94a3b8;
    transform: scale(1.5);
  }

  .nav-link.active {
    background: #2563eb; /* Primary Blue */
    color: #ffffff;
    font-weight: 600;
    box-shadow: 0 4px 6px -1px rgba(37, 99, 235, 0.3);
  }

  .nav-link.active .icon {
    opacity: 1;
  }

  .nav-link.sub.active {
    background: rgba(37, 99, 235, 0.1);
    color: #60a5fa;
    box-shadow: none;
  }

  .nav-link.sub.active .dot {
    background: #60a5fa;
    box-shadow: 0 0 8px rgba(96, 165, 250, 0.8);
  }

  .nav-link.disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .sidebar-footer {
    padding: 16px 24px;
    border-top: 1px solid rgba(255,255,255,0.05);
    background: #0b1120;
  }

  .version {
    font-size: 0.75rem;
    color: #475569;
    font-weight: 600;
    text-align: center;
  }

  @media (max-width: 768px) {
    .sidebar { width: 80px; }
    .logo-area h2, .group-title, .nav-link span:not(.icon, .dot) { display: none; }
    .logo-area { justify-content: center; padding: 20px 0; }
    .nav-menu { padding: 20px 12px; }
    .nav-link { justify-content: center; padding: 12px; }
    .nav-link.sub { padding-left: 12px; }
    .nav-link.sub .dot { margin-right: 0; }
    .chevron { display: none; }
    .group-title.interactive { padding: 0; justify-content: center; }
  }

  @media print {
    .sidebar { display: none !important; }
  }
</style>