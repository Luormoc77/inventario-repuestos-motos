<!-- src/routes/reportes/cartera/+page.svelte -->
<script>
  import { onMount } from 'svelte';
  import PocketBase from 'pocketbase';

  const pb = new PocketBase('http://127.0.0.1:8090');

  let loading = false;
  let facturasPendientes = [];
  let busqueda = '';

  async function cargarCartera() {
    loading = true;
    try {
      // Filtrar por facturas con estado Pendiente (que representan la deuda)
      const res = await pb.collection('facturas').getFullList({
        filter: 'estado = "Pendiente"',
        sort: 'fecha',
        expand: 'entidad'
      });
      facturasPendientes = res;
    } catch (e) {
      console.error(e);
    } finally {
      loading = false;
    }
  }

  onMount(cargarCartera);

  // Lógica para detectar mora (ej: más de 30 días)
  const HOY = new Date();
  $: itemsCalculados = facturasPendientes.map(f => {
    const fechaF = new Date(f.fecha);
    const diasVence = Math.floor((HOY - fechaF) / (1000 * 60 * 60 * 24));
    return {
      ...f,
      diasAntiguedad: diasVence,
      enMora: diasVence > 30 // Alerta si tiene más de un mes sin pagar
    };
  });

  // Filtrado por buscador
  $: filtered = itemsCalculados.filter(f => {
    const q = busqueda.toLowerCase();
    const clienteNm = f.expand?.entidad?.nombre_razon_social?.toLowerCase() || '';
    return !q || clienteNm.includes(q) || f.numero_factura.includes(q);
  });

  // Totales
  $: totalCartera = itemsCalculados.reduce((acc, f) => acc + (f.total_factura || 0), 0);
  $: totalEnMora  = itemsCalculados.filter(f => f.enMora).reduce((acc, f) => acc + (f.total_factura || 0), 0);

  function fmt(v) {
    return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(v ?? 0);
  }
</script>

<div class="page-container">
  <!-- PRINT HEADER -->
  <div class="print-header only-print">
    <div class="header-top">
      <h1>4AK MOTOS</h1>
      <p>ESTADO DE CUENTAS POR COBRAR (CARTERA)</p>
      <p>Generado: {new Date().toLocaleDateString()}</p>
    </div>
  </div>

  <div class="page-header no-print">
    <div class="title-sec">
      <h1>Reporte de Cartera</h1>
      <p class="subtitle">Gestión de créditos y cobranzas pendientes</p>
    </div>
    <div class="actions">
      <button class="btn btn-outline" on:click={() => window.print()}>🖨️ Imprimir</button>
      <button class="btn btn-primary" on:click={cargarCartera}>🔄 Refrescar Datos</button>
    </div>
  </div>

  <!-- MÉTRICAS DE COBRO -->
  <div class="metrics-grid mt-6">
    <div class="metric-box">
      <span class="m-label">Total Cartera Pendiente</span>
      <span class="m-val">{fmt(totalCartera)}</span>
    </div>
    <div class="metric-box highlight-red">
      <span class="m-label">Cartera Vencida (>30 días)</span>
      <span class="m-val">{fmt(totalEnMora)}</span>
    </div>
    <div class="metric-box highlight-blue">
      <span class="m-label">Facturas por Cobrar</span>
      <span class="m-val">{facturasPendientes.length} Items</span>
    </div>
  </div>

  <!-- BARRA DE BÚSQUEDA EXCLUSIVA -->
  <div class="card search-bar no-print mt-6">
    <div class="search-label">🔍 Buscar Deudor o Factura:</div>
    <input type="text" bind:value={busqueda} placeholder="Ej: Luis Moreno o FAC-001..." class="modern-input" />
  </div>

  <div class="card table-card mt-6">
    <table class="rep-table">
      <thead>
        <tr>
          <th width="120">Factura</th>
          <th width="110">Fecha Emisión</th>
          <th>Cliente / Deudor</th>
          <th width="100" class="text-center">Antigüedad</th>
          <th width="160" class="text-right">Monto Pendiente</th>
          <th width="120" class="text-center">Prioridad</th>
        </tr>
      </thead>
      <tbody>
        {#each filtered as f}
          <tr class:row-mora={f.enMora}>
            <td><span class="fac-pill">#{f.numero_factura}</span></td>
            <td class="f-date">{f.fecha.substring(0,10)}</td>
            <td>
              <div class="client-box">
                <strong>{f.expand?.entidad?.nombre_razon_social || 'Desconocido'}</strong>
                <p>📞 {f.expand?.entidad?.telefono || 'Sin Tel.'}</p>
              </div>
            </td>
            <td class="text-center">
              <span class="days-tag" class:high={f.enMora}>{f.diasAntiguedad} Días</span>
            </td>
            <td class="text-right"><strong class="amount">{fmt(f.total_factura)}</strong></td>
            <td class="text-center">
              <span class="prio-badge {f.enMora ? 'p-alta' : 'p-baja'}">
                {f.enMora ? '🚨 Cobro Urgente' : '✓ Normal'}
              </span>
            </td>
          </tr>
        {/each}
        {#if filtered.length === 0}
          <tr><td colspan="6" class="empty-state">No hay deudas registradas con esos filtros.</td></tr>
        {/if}
      </tbody>
      <tfoot>
        <tr class="final-row">
          <td colspan="4">TOTAL CONSOLIDADO CARTERA</td>
          <td class="text-right"><strong>{fmt(totalCartera)}</strong></td>
          <td></td>
        </tr>
      </tfoot>
    </table>
  </div>
</div>

<style>
  .page-container { max-width: 1250px; margin: 0 auto; padding: 20px; }
  .page-header h1 { font-size: 2rem; font-weight: 950; color: #1e293b; margin: 0; }
  .subtitle { color: #64748b; font-size: 1.1rem; }
  
  .card { background: white; border-radius: 12px; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); }
  .mt-6 { margin-top: 24px; }
  
  .metrics-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
  .metric-box { background: white; padding: 24px; border-radius: 16px; border: 1px solid #e2e8f0; }
  .metric-box.highlight-red { border-bottom: 4px solid #ef4444; background: #fff1f2; }
  .metric-box.highlight-blue { border-bottom: 4px solid #3b82f6; background: #eff6ff; }
  .m-label { font-size: 0.75rem; font-weight: 800; color: #64748b; text-transform: uppercase; }
  .m-val { font-size: 1.8rem; font-weight: 950; color: #0f172a; margin-top: 5px; display: block; }
  
  .search-bar { padding: 20px; display: flex; align-items: center; gap: 15px; }
  .search-label { font-size: 0.85rem; font-weight: 800; color: #475569; white-space: nowrap; }
  .modern-input { flex-grow: 1; padding: 12px 16px; border-radius: 8px; border: 1px solid #cbd5e1; font-size: 1rem; }

  .rep-table { width: 100%; border-collapse: collapse; }
  .rep-table th { background: #f8fafc; padding: 16px; text-align: left; font-size: 0.72rem; font-weight: 900; color: #475569; text-transform: uppercase; border-bottom: 2px solid #e2e8f0; }
  .rep-table td { padding: 16px; border-bottom: 1px solid #f1f5f9; font-size: 0.95rem; }
  
  .row-mora { background: #fff8f8; }
  .fac-pill { background: #f1f5f9; color: #475569; font-weight: 900; font-size: 0.85rem; padding: 4px 10px; border-radius: 6px; border: 1px solid #cbd5e1; }
  .f-date { color: #64748b; font-size: 0.82rem; font-weight: 600; }
  .client-box p { font-size: 0.75rem; color: #64748b; margin: 2px 0 0; }
  
  .days-tag { font-weight: 800; font-size: 0.85rem; color: #1e293b; background: #f1f5f9; padding: 3px 8px; border-radius: 99px; }
  .days-tag.high { background: #fee2e2; color: #b91c1c; }
  
  .prio-badge { padding: 4px 10px; border-radius: 99px; font-size: 0.68rem; font-weight: 900; text-transform: uppercase; }
  .p-alta { background: #ef4444; color: white; }
  .p-baja { background: #dcfce7; color: #15803d; }
  
  .final-row td { background: #1e293b; color: white; padding: 20px; font-weight: 900; font-size: 1.1rem; }
  .amount { color: #1e293b; }
  .empty-state { text-align: center; padding: 40px; color: #94a3b8; font-weight: 700; }

  .text-right { text-align: right !important; }
  .text-center { text-align: center !important; }

  .btn { padding: 12px 24px; border-radius: 8px; font-weight: 800; cursor: pointer; border: none; }
  .btn-primary { background: #2563eb; color: white; }
  .btn-outline { background: white; border: 1px solid #cbd5e1; color: #334155; }

  .only-print { display: none; }
  @media print {
    .no-print { display: none !important; }
    .only-print { display: block; border-bottom: 2px solid #000; margin-bottom: 30px; text-align: center; }
  }
</style>
