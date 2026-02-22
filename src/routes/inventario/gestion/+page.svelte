<script>
  import { onMount } from 'svelte';
  import PocketBase from 'pocketbase';

  export let data;
  let productos = [];
  let mensaje = '';

  const pb = new PocketBase('http://127.0.0.1:8090');

  async function cargarProductos() {
    try {
      const res = await pb.collection('productos').getList(1, 5000, { sort: 'nombre' });
      productos = res.items;
    } catch (err) {
      mensaje = '❌ Error al cargar productos: ' + err.message;
    }
  }

  onMount(cargarProductos);
</script>

<div class="page-container">
  <div class="page-header">
    <div class="title-section">
      <h1>Gestión de Repuestos</h1>
      <p class="subtitle">Administre el catálogo completo de productos e inventario</p>
    </div>
    <div class="actions-section">
      <a href="/inventario/gestion/crear" class="btn btn-primary">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        Crear Ítem
      </a>
    </div>
  </div>

  {#if mensaje}
    <div class="alert alert-error">{mensaje}</div>
  {/if}

  <div class="card">
    {#if productos.length === 0}
      <div class="empty-state">
        <span class="icon">📦</span>
        <h3>No hay repuestos registrados</h3>
        <p>Aún no has agregado ningún ítem al catálogo de inventario.</p>
        <a href="/inventario/gestion/crear" class="btn btn-primary mt-4">Comenzar ahora</a>
      </div>
    {:else}
      <div class="table-responsive">
        <table class="modern-table">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Marca & Categoría</th>
              <th class="text-center">Stock</th>
              <th class="text-center">Estado</th>
              <th class="text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {#each productos as producto}
              <tr>
                <td>
                  <div class="item-name">{producto.nombre}</div>
                  <div class="item-id">ID: {producto.id.substring(0,8)}...</div>
                </td>
                <td>
                  <div class="item-brand">{producto.marca || 'N/A'}</div>
                  <div class="item-category">{producto.categoria || 'N/A'}</div>
                </td>
                <td class="text-center">
                  <span class="badge stock-badge" class:low={producto.stock <= 5}>
                    {producto.stock || 0} Unds
                  </span>
                </td>
                <td class="text-center">
                  {#if producto.activo}
                    <span class="badge status-active">Activo</span>
                  {:else}
                    <span class="badge status-inactive">Inactivo</span>
                  {/if}
                </td>
                <td class="text-right actions-cell">
                  <a href="/inventario/gestion/editar/{producto.id}" class="btn-icon btn-edit" aria-label="Editar" title="Editar">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                  </a>
                  <a href="/inventario/kardex" class="btn-icon btn-view" title="Ver Kardex">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                  </a>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}
  </div>
</div>

<style>
  .page-container {
    max-width: 1200px;
    margin: 0 auto;
    animation: fadeIn 0.3s ease-in-out;
  }

  /* Header Styles */
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-bottom: 24px;
  }

  .title-section h1 {
    font-size: 1.8rem;
    font-weight: 800;
    color: var(--text-primary);
    margin: 0 0 4px 0;
    letter-spacing: -0.025em;
  }

  .title-section .subtitle {
    font-size: 0.95rem;
    color: var(--text-muted);
    margin: 0;
  }

  /* Components */
  .card {
    background: var(--bg-surface);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-sm);
    border: 1px solid var(--border);
    overflow: hidden;
  }

  .btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 18px;
    font-size: 0.95rem;
    font-weight: 600;
    border-radius: var(--radius-md);
    cursor: pointer;
    text-decoration: none;
    transition: all 0.2s;
    border: 1px solid transparent;
  }

  .btn-primary {
    background: var(--primary);
    color: white;
    box-shadow: 0 2px 4px rgba(59, 130, 246, 0.3);
  }

  .btn-primary:hover {
    background: var(--primary-hover);
    box-shadow: 0 4px 6px rgba(59, 130, 246, 0.4);
    transform: translateY(-1px);
  }

  .badge {
    display: inline-flex;
    align-items: center;
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.025em;
    text-transform: uppercase;
  }

  .status-active { background: var(--success-light); color: var(--success); }
  .status-inactive { background: var(--danger-light); color: var(--danger); }
  
  .stock-badge { background: var(--bg-main); color: var(--text-secondary); border: 1px solid var(--border); }
  .stock-badge.low { background: var(--warning-light); color: #b45309; border-color: #fcd34d; }

  .alert {
    padding: 16px;
    border-radius: var(--radius-md);
    margin-bottom: 24px;
    font-weight: 500;
  }
  .alert-error { background: var(--danger-light); color: var(--danger); border: 1px solid #fca5a5; }

  /* Table Styles */
  .table-responsive {
    width: 100%;
    overflow-x: auto;
  }

  .modern-table {
    width: 100%;
    border-collapse: collapse;
    white-space: nowrap;
  }

  .modern-table th {
    background: var(--bg-main);
    color: var(--text-secondary);
    font-size: 0.75rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 14px 20px;
    text-align: left;
    border-bottom: 1px solid var(--border);
  }

  .modern-table td {
    padding: 16px 20px;
    border-bottom: 1px solid var(--border);
    vertical-align: middle;
  }

  .modern-table tbody tr {
    transition: background-color 0.15s ease;
  }
  .modern-table tbody tr:hover { background-color: var(--bg-main); }
  .modern-table tbody tr:last-child td { border-bottom: none; }

  .item-name { font-weight: 600; color: var(--text-primary); font-size: 0.95rem; margin-bottom: 4px;}
  .item-id { font-size: 0.75rem; color: var(--text-muted); font-family: monospace; }
  
  .item-brand { font-weight: 500; color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 2px;}
  .item-category { font-size: 0.8rem; color: var(--text-muted); }

  /* Icon Buttons */
  .actions-cell {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
  }

  .btn-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: var(--radius-sm);
    color: var(--text-muted);
    transition: all 0.2s;
    background: transparent;
    border: 1px solid transparent;
  }

  .btn-icon:hover {
    background: var(--bg-surface);
    border-color: var(--border);
    box-shadow: var(--shadow-sm);
    color: var(--text-primary);
  }

  .btn-edit:hover { color: var(--primary); border-color: var(--primary-light); background: var(--primary-light); }
  .btn-view:hover { color: var(--success); border-color: var(--success-light); background: var(--success-light); }

  .empty-state {
    text-align: center;
    padding: 64px 24px;
  }
  .empty-state .icon { font-size: 4rem; display: block; margin-bottom: 16px; opacity: 0.5; }
  .empty-state h3 { font-size: 1.25rem; color: var(--text-primary); margin: 0 0 8px 0; }
  .empty-state p { color: var(--text-muted); margin: 0; }
  
  .mt-4 { margin-top: 16px; }
  .text-center { text-align: center !important; }
  .text-right { text-align: right !important; }

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }
</style>