<!-- src/routes/reportes/ventas/+page.svelte -->
<script>
  import { onMount } from 'svelte';
  import PocketBase from 'pocketbase';

  const pb = new PocketBase('http://127.0.0.1:8090');

  let loading        = false;
  let facturas       = [];
  let vistaActual    = 'detalle'; // Cambiado a detalle por defecto
  let agrupacion     = 'mes';

  let fechaDesde = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
  let fechaHasta = new Date().toISOString().split('T')[0];

  function calcLinea(item) {
    const base = item.valor_unitario * item.cantidad - (item.descuento_factura || 0);
    const esGravado = (item.porcentaje_iva || 0) > 0;
    return {
      exento:  esGravado ? 0 : base,
      gravado: esGravado ? base : 0,
      iva:     esGravado ? base * (item.porcentaje_iva / 100) : 0,
      total:   item.valor_total || (base * (1 + (item.porcentaje_iva || 0) / 100))
    };
  }

  async function cargar() {
    loading = true;
    try {
      // Cargamos todas las facturas de venta del periodo
      const res = await pb.collection('facturas').getFullList({
        filter: `fecha >= "${fechaDesde} 00:00:00" && fecha <= "${fechaHasta} 23:59:59" && tipo_documento = "Venta"`,
        sort: 'fecha,numero_factura',
        expand: 'entidad'
      });
      
      // Cargamos los items de esas facturas
      const itemsAll = await pb.collection('items_factura').getFullList();
      
      facturas = res.map(f => {
        const misItems = itemsAll.filter(it => it.factura === f.id);
        const calculos = misItems.map(it => calcLinea(it));
        
        return {
          ...f,
          exento:  calculos.reduce((s, c) => s + c.exento, 0),
          gravado: calculos.reduce((s, c) => s + c.gravado, 0),
          iva:     calculos.reduce((s, c) => s + c.iva, 0),
          total:   calculos.reduce((s, c) => s + c.total, 0),
          lineas:  misItems
        };
      });

    } catch (e) {
      console.error(e);
    } finally {
      loading = false;
    }
  }

  onMount(cargar);

  $: totGlobal = facturas.reduce((acc, f) => ({
      exento:  acc.exento  + f.exento,
      gravado: acc.gravado + f.gravado,
      iva:     acc.iva     + f.iva,
      total:   acc.total   + f.total
    }), { exento: 0, gravado: 0, iva: 0, total: 0 });

  function fmt(v) {
    return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(v ?? 0);
  }

  let expandedFactura = null;
  function toggleExpand(id) { expandedFactura = expandedFactura === id ? null : id; }
</script>

<div class="page-container">
  <!-- PRINT HEADER -->
  <div class="print-only header-report">
    <div class="header-main">
      <div class="company-brand">
        <h1 class="brand-title">4AK MOTOS</h1>
        <p class="brand-sub">NIT: 123.456.789-1</p>
      </div>
      <div class="report-info">
        <h2 class="report-title">REPORTE DE VENTAS</h2>
        <p>Rango: {fechaDesde} / {fechaHasta}</p>
      </div>
    </div>
  </div>

  <div class="page-header no-print">
    <div class="title-sec">
      <h1>Reporte de Ventas</h1>
      <p class="subtitle">Consolidado de facturación y taller</p>
    </div>
    <button class="btn btn-outline" on:click={() => window.print()}>🖨️ Imprimir Reporte</button>
  </div>

  <div class="controls-bar card no-print mt-4">
    <div class="date-range">
      <div class="ctrl-group">
        <label>Desde</label>
        <input type="date" bind:value={fechaDesde} class="date-input" />
      </div>
      <div class="ctrl-group">
        <label>Hasta</label>
        <input type="date" bind:value={fechaHasta} class="date-input" />
      </div>
      <button class="btn btn-primary" on:click={cargar} disabled={loading}>
        {loading ? 'Consultando...' : '⚙️ Cargar Datos'}
      </button>
    </div>
    <div class="view-toggle">
        <button class="tgl-btn" class:active={vistaActual === 'resumen'} on:click={() => vistaActual = 'resumen'}>Resumen Tributario</button>
        <button class="tgl-btn" class:active={vistaActual === 'detalle'} on:click={() => vistaActual = 'detalle'}>Listado Detallado</button>
    </div>
  </div>

  <div class="metrics-grid mt-4">
    <div class="metric-box">
      <span class="m-label">Ventas Exentas</span>
      <span class="m-val">{fmt(totGlobal.exento)}</span>
    </div>
    <div class="metric-box">
      <span class="m-label">Base Gravable (BI)</span>
      <span class="m-val">{fmt(totGlobal.gravado)}</span>
    </div>
    <div class="metric-box">
      <span class="m-label">IVA Recaudado</span>
      <span class="m-val text-red">{fmt(totGlobal.iva)}</span>
    </div>
    <div class="metric-box highlight">
      <span class="m-label">Venta Total Bruta</span>
      <span class="m-val">{fmt(totGlobal.total)}</span>
    </div>
  </div>

  {#if vistaActual === 'detalle'}
    <div class="card table-card mt-6">
      <table class="rep-table">
        <thead>
          <tr>
            <th width="120">Factura</th>
            <th width="100">Fecha</th>
            <th>Cliente</th>
            <th class="text-right" width="130">Exento</th>
            <th class="text-right" width="130">Gravado</th>
            <th class="text-right" width="100">IVA</th>
            <th class="text-right" width="140">Total</th>
            <th class="no-print" width="50"></th>
          </tr>
        </thead>
        <tbody>
          {#each facturas as g}
            <tr class="main-row" on:click={() => toggleExpand(g.id)}>
              <td><span class="fac-pill">FAC-{g.numero_factura}</span></td>
              <td class="f-date">{g.fecha.substring(0,10)}</td>
              <td><span class="client-nm">{g.expand?.entidad?.nombre_razon_social || '---'}</span></td>
              <td class="text-right">{fmt(g.exento)}</td>
              <td class="text-right">{fmt(g.gravado)}</td>
              <td class="text-right text-iva">{fmt(g.iva)}</td>
              <td class="text-right"><strong>{fmt(g.total)}</strong></td>
              <td class="text-center no-print">
                <span class="arr" class:open={expandedFactura === g.id}>▾</span>
              </td>
            </tr>
            {#if expandedFactura === g.id}
              <tr class="expand-row no-print">
                <td colspan="8">
                  <div class="sub-list">
                    <table>
                      <thead>
                        <tr>
                          <th>Concepto / Producto</th>
                          <th class="text-right">Unitario</th>
                          <th class="text-center">Cant</th>
                          <th class="text-center">IVA</th>
                          <th class="text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {#each g.lineas as l}
                          <tr>
                            <td>{l.nombre_producto}</td>
                            <td class="text-right">{fmt(l.valor_unitario)}</td>
                            <td class="text-center">{l.cantidad}</td>
                            <td class="text-center">{l.porcentaje_iva}%</td>
                            <td class="text-right"><strong>{fmt(l.valor_total)}</strong></td>
                          </tr>
                        {/each}
                      </tbody>
                    </table>
                  </div>
                </td>
              </tr>
            {/if}
          {/each}
        </tbody>
      </table>
    </div>
  {:else}
    <div class="card p-8 mt-6 text-center">
       <h3 class="font-bold text-xl mb-4">Resumen Tributario Consolidado</h3>
       <div class="resumen-box">
          <div class="res-item"><span>Total Facturas:</span> <strong>{facturas.length}</strong></div>
          <hr/>
          <div class="res-item"><span>Ingresos No Gravados (Exento):</span> <strong>{fmt(totGlobal.exento)}</strong></div>
          <div class="res-item"><span>Ingresos Gravados (Base):</span> <strong>{fmt(totGlobal.gravado)}</strong></div>
          <div class="res-item"><span>Total IVA Generado:</span> <strong class="text-red">{fmt(totGlobal.iva)}</strong></div>
          <div class="res-item total-final"><span>Gran Total de Ventas:</span> <strong>{fmt(totGlobal.total)}</strong></div>
       </div>
    </div>
  {/if}
</div>

<style>
  .page-container { max-width: 1250px; margin: 0 auto; padding-bottom: 40px; }
  .page-header { display: flex; justify-content: space-between; align-items: flex-start; }
  .title-sec h1 { font-size: 2rem; font-weight: 950; color: #1e293b; margin: 0; }
  .subtitle { color: #64748b; margin: 4px 0 0; font-size: 1rem; }
  
  .card { background: white; border-radius: 12px; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); }
  .mt-4 { margin-top: 20px; }
  .mt-6 { margin-top: 24px; }
  
  .controls-bar { padding: 20px; display: flex; justify-content: space-between; align-items: flex-end; }
  .date-range { display: flex; align-items: flex-end; gap: 12px; }
  .ctrl-group { display: flex; flex-direction: column; gap: 4px; }
  .ctrl-group label { font-size: 0.75rem; font-weight: 800; color: #475569; text-transform: uppercase; }
  .date-input { padding: 10px 14px; border-radius: 8px; border: 1px solid #cbd5e1; font-size: 0.95rem; }
  
  .view-toggle { background: #f1f5f9; padding: 4px; border-radius: 10px; display: flex; }
  .tgl-btn { border: none; padding: 8px 20px; background: transparent; font-weight: 700; cursor: pointer; border-radius: 7px; color: #64748b; }
  .tgl-btn.active { background: white; color: #3b82f6; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }

  .metrics-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
  .metric-box { background: white; border-radius: 16px; padding: 24px; border-bottom: 4px solid #e2e8f0; }
  .metric-box.highlight { border-color: #3b82f6; background: #f0f9ff; }
  .m-label { font-size: 0.75rem; font-weight: 800; color: #64748b; text-transform: uppercase; }
  .m-val { font-size: 1.6rem; font-weight: 950; color: #0f172a; margin-top: 5px; display: block; }
  .text-red { color: #ef4444; }

  .rep-table { width: 100%; border-collapse: collapse; }
  .rep-table th { background: #f8fafc; padding: 16px; text-align: left; font-size: 0.72rem; font-weight: 900; color: #475569; text-transform: uppercase; border-bottom: 2px solid #e2e8f0; }
  .rep-table td { padding: 16px; border-bottom: 1px solid #f1f5f9; font-size: 0.9rem; color: #1e293b; }
  
  .main-row { cursor: pointer; transition: 0.2s; }
  .main-row:hover { background: #f8fafc; }
  
  .fac-pill { background: #dcfce7; color: #166534; font-weight: 900; font-size: 0.75rem; padding: 4px 10px; border-radius: 6px; border: 1px solid #bbf7d0; }
  .text-right { text-align: right !important; }
  .text-center { text-align: center !important; }
  .text-iva { font-weight: 700; color: #9a3412; }

  .sub-list { background: #f8fafc; padding: 16px; border-radius: 10px; margin: 0 16px 16px; border: 1px solid #e2e8f0; }
  .resumen-box { max-width: 500px; margin: 0 auto; display: flex; flex-direction: column; gap: 15px; }
  .res-item { display: flex; justify-content: space-between; font-size: 1.1rem; }
  .total-final { font-size: 1.6rem; color: #2563eb; margin-top: 10px; }

  .btn { padding: 12px 24px; border-radius: 8px; font-weight: 800; cursor: pointer; border: none; }
  .btn-primary { background: #2563eb; color: white; }
  .btn-outline { background: white; border: 1px solid #cbd5e1; color: #334155; }

  @media print {
    .no-print { display: none !important; }
    .print-only { display: block; }
    .header-main { text-align: center; border-bottom: 2px solid #000; margin-bottom: 20px; padding-bottom: 10px; }
    .rep-table th { background: #eee !important; color: #000; }
    .metric-box { border: 1px solid #000 !important; }
  }
</style>
