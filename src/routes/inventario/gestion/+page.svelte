<script>
  import { onMount } from 'svelte';
  import PocketBase from 'pocketbase';

  export let data;
  let productos = [];
  let mensaje = '';
  let loading = false;

  const pb = new PocketBase('http://127.0.0.1:8090');

  async function cargarProductos() {
    loading = true;
    try {
      const filter = '(activo = true || activo = null || activo = "")';
      const res = await pb.collection('productos').getList(1, 5000, { 
        sort: 'nombre',
        expand: 'marca',
        filter
      });
      productos = res.items;
    } catch (err) {
      mensaje = '❌ Error al cargar productos: ' + err.message;
    } finally {
      loading = false;
    }
  }

  onMount(cargarProductos);
</script>

<div class="page-container mt-6">
  <!-- BANNER CABECERA (BLUE THEME) -->
  <div class="header-banner blue-theme">
    <div class="page-header">
      <div class="title-sec">
        <div class="icon-box">📦</div>
        <div>
          <h1>Gestión de Repuestos</h1>
          <p>Administre el catálogo completo de ítems, marcas y niveles de inventario</p>
        </div>
      </div>
      <a href="/inventario/gestion/crear" class="btn btn-white">+ Crear Nuevo Ítem</a>
    </div>
  </div>

  {#if mensaje}
    <div class="alert alert-error">{mensaje}</div>
  {/if}

  <div class="card table-container">
    {#if loading}
      <div class="loader">Consultando existencias y catálogo...</div>
    {:else if productos.length === 0}
      <div class="loader">
        <p>No hay repuestos registrados en el sistema.</p>
        <a href="/inventario/gestion/crear" class="btn btn-primary mt-4">Comenzar Inventario</a>
      </div>
    {:else}
      <table class="modern-table">
        <thead>
          <tr>
            <th>Info Repuesto</th>
            <th>Marca / Origen</th>
            <th class="text-center">Existencias</th>
            <th class="text-center">Estado</th>
            <th class="text-right" style="width: 140px; padding-right: 15px;">GESTIÓN</th>
          </tr>
        </thead>
        <tbody>
          {#each productos as producto}
            <tr>
              <td>
                <div class="item-block">
                  <strong>{producto.nombre}</strong>
                  <span class="code-badge">{producto.id.substring(0,8)}</span>
                </div>
              </td>
              <td>
                <div class="brand-info">
                  <span class="brand-tag">{producto.expand?.marca?.nombre_marca || 'Genérico'}</span>
                  <span class="category-sub">{producto.categoria || 'Sin Categoría'}</span>
                </div>
              </td>
              <td class="text-center">
                <span class="stock-pill" class:low-stock={producto.stock <= 5}>
                  {producto.stock || 0} Und
                </span>
              </td>
              <td class="text-center">
                <span class="status-chip {producto.activo ? 'active' : 'inactive'}">
                  {producto.activo ? 'Activo' : 'Baja'}
                </span>
              </td>
              <td>
                <div class="actions-wrapper">
                  <a href="/inventario/gestion/editar/{producto.id}" class="edit-btn-custom" title="Editar Ficha">✎</a>
                  <a href="/inventario/kardex" class="view-btn-custom" title="Movimientos">📋</a>
                </div>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    {/if}
  </div>
</div>

<style>
  .page-container { max-width: 1250px; margin: 0 auto; padding: 0 20px; }
  
  .header-banner { padding: 24px 30px; color: white; border-radius: 20px 20px 0 0; }
  .blue-theme { background: #3b82f6; }
  
  .page-header { display: flex; justify-content: space-between; align-items: center; }
  .title-sec { display: flex; gap: 15px; align-items: center; }
  .title-sec h1 { font-size: 1.6rem; font-weight: 950; color: white; margin: 0; letter-spacing: -0.03em; }
  .title-sec p { color: rgba(255,255,255,0.8); font-weight: 600; margin: 0; font-size: 0.85rem; }
  .icon-box { background: rgba(255,255,255,0.2); width: 42px; height: 42px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; }

  .table-container { background: white; border-radius: 0 0 20px 20px; border: 1.5px solid #e2e8f0; border-top: none; padding: 0; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.05); }
  .modern-table { width: 100%; border-collapse: collapse; }
  .modern-table th { background: #eff6ff; padding: 14px 20px; text-align: left; font-size: 0.72rem; font-weight: 950; text-transform: uppercase; color: #3b82f6; border-bottom: 1.5px solid #dbeafe; }
  .modern-table td { padding: 14px 20px; border-bottom: 1px solid #f8fafc; font-size: 0.95rem; vertical-align: middle; }

  .item-block { display: flex; flex-direction: column; gap: 2px; }
  .item-block strong { color: #1e293b; font-size: 0.92rem; }
  .code-badge { background: #f8fafc; color: #64748b; padding: 2px 6px; border-radius: 6px; font-weight: 800; font-family: monospace; font-size: 0.7rem; border: 1px solid #e2e8f0; width: fit-content; }
  .brand-tag { font-size: 0.8rem; font-weight: 900; color: #3b82f6; }
  .category-sub { display: block; font-size: 0.68rem; font-weight: 700; color: #94a3b8; text-transform: uppercase; }

  .stock-pill { padding: 4px 12px; border-radius: 99px; font-size: 0.75rem; font-weight: 950; background: #f1f5f9; color: #475569; border: 1.5px solid #e2e8f0; }
  .low-stock { background: #fff7ed; color: #c2410c; border-color: #ffedd5; }

  .status-chip { padding: 4px 10px; border-radius: 8px; font-size: 0.7rem; font-weight: 950; text-transform: uppercase; }
  .status-chip.active { background: #dcfce7; color: #15803d; }
  .status-chip.inactive { background: #fee2e2; color: #b91c1c; }

  .actions-wrapper { display: flex; justify-content: flex-end; gap: 10px; }
  .edit-btn-custom, .view-btn-custom { text-decoration: none; width: 32px; height: 32px; border-radius: 10px; display: flex; align-items: center; justify-content: center; border: none; cursor: pointer; font-size: 0.9rem; font-weight: 950; transition: 0.2s; color: white !important; }
  .edit-btn-custom { background: #3b82f6 !important; box-shadow: 0 4px 6px rgba(59, 130, 246, 0.2); }
  .view-btn-custom { background: #6366f1 !important; box-shadow: 0 4px 6px rgba(99, 102, 241, 0.2); }
  .edit-btn-custom:hover, .view-btn-custom:hover { transform: translateY(-2px); filter: brightness(1.1); box-shadow: 0 6px 12px rgba(0,0,0,0.15); }

  .btn { padding: 10px 20px; border-radius: 12px; font-weight: 800; cursor: pointer; border: none; transition: 0.2s; font-size: 0.8rem; text-decoration: none; }
  .btn-white { background: white; color: #3b82f6; }
  .btn-white:hover { transform: scale(1.05); box-shadow: 0 5px 15px rgba(0,0,0,0.1); }
  .btn-primary { background: #3b82f6; color: white; }

  .alert { padding: 15px; border-radius: 12px; margin-bottom: 20px; font-weight: 700; }
  .alert-error { background: #fee2e2; color: #b91c1c; border: 1.5px solid #fecaca; }

  .loader { padding: 64px; text-align: center; color: #64748b; font-weight: 700; }
  .mt-6 { margin-top: 24px; }
  .mt-4 { margin-top: 16px; }

  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  @media (max-width: 640px) {
    .page-header { flex-direction: column; gap: 15px; text-align: center; }
  }
</style>