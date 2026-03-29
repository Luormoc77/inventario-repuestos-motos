<!-- src/routes/reportes/inventario/+page.svelte -->
<script>
  import { onMount } from 'svelte';
  import PocketBase from 'pocketbase';

  const pb = new PocketBase('http://127.0.0.1:8090');

  let loading = false;
  let productos = [];
  
  // Filtros
  let fechaCorte = new Date().toISOString().split('T')[0];
  let filtroMarca = 'todos';
  let busqueda = '';

  async function cargarDatos() {
    loading = true;
    try {
      // Cargamos productos activos
      const res = await pb.collection('productos').getFullList({ 
        sort: 'nombre',
        filter: 'activo = true'
      });
      productos = res;
    } catch (e) {
      console.error(e);
    } finally {
      loading = false;
    }
  }

  onMount(cargarDatos);

  // Listas para filtros dinámicos
  $: marcas = [...new Set(productos.map(p => p.marca).filter(Boolean))].sort();

  // Filtrado final para la tabla
  $: filtered = productos.filter(p => {
    const matchMarca = filtroMarca === 'todos' || p.marca === filtroMarca;
    const q = busqueda.toLowerCase();
    const matchBusq = !q || p.nombre.toLowerCase().includes(q) || (p.referencia || '').toLowerCase().includes(q);
    return matchMarca && matchBusq;
  }).map(p => ({
    ...p,
    valorTotal: (p.stock || 0) * (p.precio_unitario || 0)
  }));

  // Totales
  $: totalUnidades = filtered.reduce((acc, p) => acc + (p.stock || 0), 0);
  $: totalInversion = filtered.reduce((acc, p) => acc + (p.valorTotal || 0), 0);

  function fmt(v) {
    return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(v ?? 0);
  }
</script>

<div class="page-container">
  <!-- CABECERA DE IMPRESIÓN -->
  <div class="print-header only-print">
    <div class="header-top">
      <div class="brand">
        <h1>4AK MOTOS</h1>
        <p>REPORTE DE INVENTARIO VALORIZADO</p>
      </div>
      <div class="report-meta">
        <p>Fecha: {new Date().toLocaleDateString()}</p>
      </div>
    </div>
  </div>

  <div class="page-header no-print">
    <div class="title-sec">
      <h1>Inventario Valorizado</h1>
      <p class="subtitle">Estado actual de existencias y valor de reposición</p>
    </div>
    <div class="actions">
      <button class="btn btn-outline" on:click={() => window.print()}>🖨️ Imprimir</button>
      <button class="btn btn-primary" on:click={cargarDatos}>🔄 Actualizar</button>
    </div>
  </div>

  <!-- MÉTRICAS RÁPIDAS -->
  <div class="metrics-grid mt-6">
    <div class="metric-box">
      <span class="m-label">Productos en Catálogo</span>
      <span class="m-val">{productos.length}</span>
    </div>
    <div class="metric-box highlight-orange">
      <span class="m-label">Items con Stock Bajo</span>
      <span class="m-val">{productos.filter(p => p.stock <= 3).length} Refs</span>
    </div>
    <div class="metric-box highlight-blue">
      <span class="m-label">Valorización Total</span>
      <span class="m-val">{fmt(totalInversion)}</span>
    </div>
  </div>

  <div class="card filters-bar no-print mt-6">
    <div class="f-item">
      <label>Marca</label>
      <select bind:value={filtroMarca} class="modern-select">
        <option value="todos">Todas las Marcas</option>
        {#each marcas as m}<option value={m}>{m}</option>{/each}
      </select>
    </div>
    <div class="f-item grow">
      <label>Buscador Rápido</label>
      <input type="text" bind:value={busqueda} placeholder="🔍 Buscar por nombre o referencia..." class="modern-input" />
    </div>
  </div>

  <div class="card table-card mt-6">
    <table class="rep-table">
      <thead>
        <tr>
          <th width="150">Ref. / Código</th>
          <th>Descripción del Producto</th>
          <th width="150">Marca</th>
          <th class="text-center" width="120">Stock</th>
          <th class="text-right" width="140">V. Unitario</th>
          <th class="text-right" width="160">Total</th>
        </tr>
      </thead>
      <tbody>
        {#each filtered as p}
          <tr class:row-warning={p.stock <= 3}>
            <td><code class="ref-code">{p.referencia || 'SIN REF'}</code></td>
            <td>
              <div class="prod-info">
                <strong>{p.nombre}</strong>
                {#if p.stock <= 3}<span class="stock-warn">⚠️ Stock Crítico</span>{/if}
              </div>
            </td>
            <td><span class="brand-badge">{p.marca || 'N/A'}</span></td>
            <td class="text-center"><span class="stock-qty" class:red={p.stock <= 0}>{p.stock}</span></td>
            <td class="text-right">{fmt(p.precio_unitario)}</td>
            <td class="text-right"><strong class="total-line">{fmt(p.valorTotal)}</strong></td>
          </tr>
        {/each}
      </tbody>
      <tfoot>
        <tr class="final-row">
          <td colspan="3">VALOR TOTAL DE EXISTENCIAS</td>
          <td class="text-center"><strong>{totalUnidades}</strong></td>
          <td></td>
          <td class="text-right"><strong>{fmt(totalInversion)}</strong></td>
        </tr>
      </tfoot>
    </table>
  </div>
</div>

<style>
  .page-container { max-width: 1300px; margin: 0 auto; padding: 20px; }
  .page-header h1 { font-size: 2rem; font-weight: 950; color: #1e293b; margin: 0; }
  .subtitle { color: #64748b; font-size: 1.1rem; }
  
  .card { background: white; border-radius: 12px; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); }
  .mt-6 { margin-top: 24px; }
  
  .metrics-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
  .metric-box { background: white; padding: 24px; border-radius: 16px; border: 1px solid #e2e8f0; }
  .metric-box.highlight-orange { border-bottom: 4px solid #f59e0b; }
  .metric-box.highlight-blue { border-bottom: 4px solid #3b82f6; }
  .m-label { font-size: 0.75rem; font-weight: 800; color: #64748b; text-transform: uppercase; }
  .m-val { font-size: 1.8rem; font-weight: 950; color: #0f172a; margin-top: 5px; display: block; }
  
  .filters-bar { padding: 20px; display: flex; gap: 20px; align-items: flex-end; }
  .f-item { display: flex; flex-direction: column; gap: 6px; }
  .f-item.grow { flex-grow: 1; }
  .f-item label { font-size: 0.75rem; font-weight: 800; color: #475569; }
  .modern-input, .modern-select { padding: 10px 14px; border-radius: 8px; border: 1px solid #cbd5e1; font-size: 0.95rem; }

  .rep-table { width: 100%; border-collapse: collapse; }
  .rep-table th { background: #f8fafc; padding: 16px; text-align: left; font-size: 0.72rem; font-weight: 900; color: #475569; text-transform: uppercase; border-bottom: 2px solid #e2e8f0; }
  .rep-table td { padding: 16px; border-bottom: 1px solid #f1f5f9; font-size: 0.95rem; }
  
  .row-warning { background: #fffbeb; }
  .ref-code { background: #f1f5f9; padding: 3px 8px; border-radius: 6px; font-weight: 700; color: #475569; }
  .brand-badge { color: #3b82f6; font-weight: 700; font-size: 0.85rem; }
  .stock-qty { font-weight: 900; font-size: 1.1rem; }
  .stock-qty.red { color: #ef4444; }
  .stock-warn { background: #fee2e2; color: #b91c1c; font-size: 0.65rem; font-weight: 900; padding: 2px 6px; border-radius: 4px; margin-left: 10px; }
  
  .final-row td { background: #1e293b; color: white; padding: 20px; font-weight: 900; font-size: 1.1rem; }
  .total-line { color: #1e293b; }

  .text-right { text-align: right !important; }
  .text-center { text-align: center !important; }

  .btn { padding: 12px 24px; border-radius: 8px; font-weight: 800; cursor: pointer; border: none; }
  .btn-primary { background: #3b82f6; color: white; }
  .btn-outline { background: white; border: 1px solid #cbd5e1; color: #334155; }

  .only-print { display: none; }
  @media print {
    .no-print { display: none !important; }
    .only-print { display: block; border-bottom: 2px solid #000; margin-bottom: 30px; text-align: center; }
  }
</style>
