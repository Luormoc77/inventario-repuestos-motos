<!-- src/routes/taller/ordenes/+page.svelte -->
<script>
  import { onMount } from 'svelte';
  import PocketBase from 'pocketbase';
  import { goto } from '$app/navigation';

  const pb = new PocketBase('http://127.0.0.1:8090');

  let ordenes = [];
  let loading = false;
  let filtroEstado = 'Activas';
  let busqueda = '';

  async function cargarOrdenes() {
    loading = true;
    try {
      const filterParts = [];
      
      if (filtroEstado === 'Activas') {
        filterParts.push(`(estado = "Abierta" || estado = "En Proceso" || estado = "Lista para Entrega")`);
      } else if (filtroEstado !== 'todas') {
        filterParts.push(`estado = "${filtroEstado}"`);
      }

      if (busqueda) {
        filterParts.push(`(vehiculo.placa ~ "${busqueda}" || numero_orden ~ "${busqueda}")`);
      }
      
      const filterString = filterParts.join(' && ');

      const res = await pb.collection('ordenes_servicio').getFullList({
        sort: '-numero_orden',
        filter: filterString,
        expand: 'vehiculo,vehiculo.marca,cliente,nombre_tecnico'
      });

      const logs = await pb.collection('items_orden_servicio').getFullList();
      
      ordenes = res.map(o => {
        const misItems = logs.filter(i => i.orden_servicio === o.id);
        const total = misItems.reduce((acc, i) => acc + i.valor_total, 0);
        return { ...o, totalAcumulado: total };
      });

    } catch (e) { console.error(e); } finally { loading = false; }
  }

  function getStatusClass(s) {
    if (s === 'Abierta') return 's-open';
    if (s === 'En Proceso') return 's-work';
    if (s === 'Lista para Entrega') return 's-ready';
    if (s === 'Facturada') return 's-paid';
    return 's-cancel';
  }

  function fmt(v) { return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(v); }

  onMount(cargarOrdenes);
</script>

<div class="page-container mt-6">
  <!-- BANNER CABECERA (RED THEME) -->
  <div class="header-banner red-theme">
    <div class="page-header">
      <div class="title-sec">
        <div class="icon-box">🛠️</div>
        <div>
          <h1>Monitor del Taller</h1>
          <p>Control de flujo, procesos técnicos y estados de entrega</p>
        </div>
      </div>
      <div class="actions-top">
        <a href="/taller/vehiculos" class="btn btn-outline-white">🔍 Buscar Placa</a>
        <a href="/taller/vehiculos" class="btn btn-white">+ Nueva Orden</a>
      </div>
    </div>
  </div>

  <div class="monitor-controls">
    <div class="status-filters">
      {#each ['Activas', 'Abierta', 'En Proceso', 'Lista para Entrega', 'Facturada', 'Cancelada', 'todas'] as s}
        <button class="filter-chip" class:active={filtroEstado === s} on:click={() => { filtroEstado = s; cargarOrdenes(); }}>
          {s === 'todas' ? 'TODAS' : s.toUpperCase()}
        </button>
      {/each}
    </div>
    <div class="search-input-box">
      <span class="s-icon">🔍</span>
      <input type="text" placeholder="Buscar placa u orden..." bind:value={busqueda} on:input={cargarOrdenes} />
    </div>
  </div>

  <div class="monitor-grid mt-4">
    {#if loading}
      <div class="loader-monitor">Actualizando estados del taller...</div>
    {:else if ordenes.length === 0}
      <div class="loader-monitor">No hay órdenes de servicio en este estado.</div>
    {:else}
      {#each ordenes as o}
        <div class="order-card {getStatusClass(o.estado)}">
          <div class="oc-header">
            <span class="oc-num"># {String(o.numero_orden).padStart(4, '0')}</span>
            <span class="oc-badge">{o.estado.toUpperCase()}</span>
          </div>

          <div class="oc-body">
            <div class="oc-veh">
              <span class="oc-placa">{o.expand?.vehiculo?.placa}</span>
              <div class="oc-veh-info">
                <strong>{o.expand?.vehiculo?.linea_modelo}</strong>
                <span>{o.expand?.vehiculo?.expand?.marca?.nombre_marca || 'N/A'}</span>
              </div>
            </div>
            
            <div class="oc-client">
              <span class="lbl">DUEÑO:</span>
              <span class="val">{o.expand?.cliente?.nombre_razon_social || 'Desconocido'}</span>
            </div>

            <div class="oc-tecnico">
              <span class="lbl">TÉCNICO:</span>
              <span class="val">{o.expand?.nombre_tecnico?.nombre_tecnico || 'NO ASIGNADO'}</span>
            </div>
          </div>

          <div class="oc-footer">
            <div class="oc-price">
              <span class="lbl">LIQUIDACIÓN</span>
              <span class="val">{fmt(o.totalAcumulado)}</span>
            </div>
            <div class="oc-btns">
              <button class="btn-manage" on:click={() => goto(`/taller/ordenes/editar/${o.id}`)}>
                {o.estado === 'Facturada' ? 'VER' : 'GESTIONAR'}
              </button>
              {#if o.estado === 'Lista para Entrega'}
                <button class="btn-cash" on:click={() => goto(`/facturacion/nueva?orden=${o.id}`)}>💰</button>
              {/if}
            </div>
          </div>
        </div>
      {/each}
    {/if}
  </div>
</div>

<style>
  .page-container { max-width: 1400px; margin: 0 auto; padding: 0 20px; }
  
  /* BANNER RED */
  .header-banner { padding: 24px 30px; color: white; border-radius: 20px 20px 0 0; }
  .red-theme { background: #ef4444; }
  .page-header { display: flex; justify-content: space-between; align-items: center; }
  .title-sec { display: flex; gap: 15px; align-items: center; }
  .title-sec h1 { font-size: 1.6rem; font-weight: 950; color: white; margin: 0; letter-spacing: -0.03em; }
  .title-sec p { color: rgba(255,255,255,0.8); font-weight: 600; margin: 0; font-size: 0.85rem; }
  .icon-box { background: rgba(255,255,255,0.2); width: 42px; height: 42px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; }
  
  .actions-top { display: flex; gap: 12px; }

  /* CONTROLS */
  .monitor-controls { background: white; padding: 15px 30px; border-left: 1.5px solid #e2e8f0; border-right: 1.5px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; gap: 20px; }
  .status-filters { display: flex; gap: 8px; flex-wrap: wrap; }
  .filter-chip { border: 1.5px solid #f1f5f9; background: #f8fafc; padding: 6px 14px; border-radius: 10px; font-size: 0.7rem; font-weight: 950; color: #64748b; cursor: pointer; transition: 0.2s; }
  .filter-chip:hover { border-color: #ef4444; color: #ef4444; }
  .filter-chip.active { background: #ef4444; color: white; border-color: #ef4444; box-shadow: 0 4px 10px rgba(239, 68, 68, 0.2); }

  .search-input-box { background: #f1f5f9; padding: 8px 15px; border-radius: 12px; display: flex; align-items: center; gap: 10px; min-width: 250px; border: 1.5px solid #e2e8f0; }
  .search-input-box input { border: none; background: transparent; font-weight: 700; color: #1e293b; outline: none; width: 100%; }

  /* GRID MONITOR */
  .monitor-grid { background: #fcfcfc; border-radius: 0 0 20px 20px; border: 1.5px solid #e2e8f0; border-top: none; padding: 25px; display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 20px; box-shadow: 0 10px 40px rgba(0,0,0,0.05); }
  
  .loader-monitor { grid-column: 1 / -1; padding: 80px; text-align: center; color: #94a3b8; font-weight: 800; }

  /* ORDER CARD */
  .order-card { background: white; border-radius: 18px; border: 1.5px solid #f1f5f9; padding: 18px; display: flex; flex-direction: column; gap: 15px; transition: 0.2s; position: relative; }
  .order-card:hover { transform: translateY(-4px); box-shadow: 0 15px 30px rgba(0,0,0,0.08); }

  .oc-header { display: flex; justify-content: space-between; align-items: center; }
  .oc-num { font-family: monospace; font-weight: 950; color: #1e293b; font-size: 1rem; }
  .oc-badge { font-size: 0.65rem; font-weight: 950; padding: 4px 10px; border-radius: 8px; }

  .s-open .oc-badge { background: #f1f5f9; color: #64748b; }
  .s-work .oc-badge { background: #eff6ff; color: #2563eb; }
  .s-ready .oc-badge { background: #dcfce7; color: #15803d; }
  .s-paid .oc-badge { background: #f5f3ff; color: #7c3aed; }
  .s-cancel .oc-badge { background: #fee2e2; color: #b91c1c; }

  .order-card::before { content: ''; position: absolute; left: 0; top: 20px; bottom: 20px; width: 4px; border-radius: 0 4px 4px 0; }
  .s-open::before { background: #94a3b8; }
  .s-work::before { background: #3b82f6; }
  .s-ready::before { background: #10b981; }
  .s-paid::before { background: #7c3aed; }
  .s-cancel::before { background: #ef4444; }

  .oc-veh { display: flex; align-items: center; gap: 12px; background: #f8fafc; padding: 10px; border-radius: 12px; border: 1px solid #f1f5f9; }
  .oc-placa { background: #fef08a; padding: 3px 10px; border-radius: 6px; font-weight: 950; color: #854d0e; border: 1.5px solid #eab308; font-family: monospace; }
  .oc-veh-info strong { display: block; font-size: 0.9rem; color: #1e293b; }
  .oc-veh-info span { font-size: 0.72rem; font-weight: 800; color: #ef4444; text-transform: uppercase; }

  .oc-client, .oc-tecnico { display: flex; justify-content: space-between; font-size: 0.8rem; }
  .lbl { font-weight: 800; color: #94a3b8; font-size: 0.65rem; letter-spacing: 0.05em; }
  .val { font-weight: 900; color: #475569; }

  .oc-footer { border-top: 1.5px dashed #f1f5f9; padding-top: 15px; display: flex; justify-content: space-between; align-items: flex-end; }
  .oc-price .price-lbl { font-size: 0.6rem; font-weight: 950; color: #94a3b8; }
  .oc-price .val { display: block; font-size: 1.15rem; font-weight: 950; color: #1e293b; }

  .oc-btns { display: flex; gap: 8px; }
  .btn-manage { background: #1e293b; color: white; border: none; padding: 8px 16px; border-radius: 10px; font-weight: 950; font-size: 0.7rem; cursor: pointer; transition: 0.2s; }
  .btn-manage:hover { background: #ef4444; transform: scale(1.05); }
  .btn-cash { background: #10b981; color: white; border: none; width: 34px; height: 34px; border-radius: 10px; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 1rem; transition: 0.2s; }
  .btn-cash:hover { transform: scale(1.1); box-shadow: 0 4px 10px rgba(16, 185, 129, 0.3); }

  /* UTILS */
  .btn { padding: 10px 20px; border-radius: 12px; font-weight: 800; cursor: pointer; border: none; transition: 0.2s; font-size: 0.8rem; text-decoration: none; }
  .btn-white { background: white; color: #ef4444; }
  .btn-outline-white { background: transparent; color: white; border: 1.5px solid rgba(255,255,255,0.4); }
  .btn-white:hover, .btn-outline-white:hover { transform: scale(1.05); filter: brightness(1.1); }

  .mt-4 { margin-top: 16px; }
  .mt-6 { margin-top: 24px; }

  @media (max-width: 640px) {
    .monitor-controls { flex-direction: column; align-items: stretch; }
    .page-header { flex-direction: column; gap: 15px; text-align: center; }
  }
</style>
