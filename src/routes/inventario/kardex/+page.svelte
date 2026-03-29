<!-- src/routes/inventario/kardex/+page.svelte -->
<script>
  import { onMount } from 'svelte';
  import PocketBase from 'pocketbase';
  import ProductAutocomplete from '$lib/components/ProductAutocomplete.svelte';

  export let data;
  let productos = [];
  let seleccionado = '';
  let mensaje = '';
  
  let productoDetalle = null;
  let movimientos = [];
  
  let totalEntradas = 0;
  let totalSalidas  = 0;
  let totalFacturas = 0; // salidas via factura

  const pb = new PocketBase('http://127.0.0.1:8090');

  async function cargarProductos() {
    try {
      const res = await pb.collection('productos').getFullList({ sort: 'nombre' });
      productos = res;
    } catch (err) {
      mensaje = '❌ Error al cargar productos: ' + err.message;
    }
  }

  async function cargarMovimientosDelProducto(id) {
    if (!id) {
      productoDetalle = null;
      movimientos = [];
      return;
    }
    try {
      productoDetalle = productos.find(p => p.id === id);

      // 1. Movimientos clásicos (entradas/salidas de inventario)
      const resMovs = await pb.collection('movimientos_inventario').getFullList({
        filter: `producto = "${id}"`,
        sort: 'fecha,created'
      });

      // 2. Facturas que contienen este producto → se tratan como SALIDAS
      const resFact = await pb.collection('facturas').getFullList({
        filter: `producto = "${id}"`,
        expand: 'entidad',
        sort: 'fecha,created'
      });

      // Mapear facturas como movimientos sintéticos
      const movsFact = resFact.map(f => ({
        id:               'FAC-' + f.id,
        fecha:            f.fecha,
        tipo:             'salida',
        cantidad:         f.cantidad,
        costo_unitario:   f.valor_unitario,
        valor_total:      f.valor_total,
        numero_documento: 'FAC-' + String(f.numero_factura).slice(-8),
        motivo:           'VENTA ' + (f.tipo_documento || ''),
        nombre_proveedor: f.expand?.entidad?.nombre_razon_social || '—',
        _esFact:          true
      }));

      // 3. Unir y ordenar cronológicamente
      const todos = [...resMovs, ...movsFact].sort((a, b) => {
        const fa = new Date(a.fecha).getTime() || 0;
        const fb = new Date(b.fecha).getTime() || 0;
        return fa - fb;
      });

      movimientos = todos;
    } catch (err) {
      mensaje = '❌ Error al cargar kardex: ' + err.message;
    }
  }

  $: {
    if (seleccionado) {
      cargarMovimientosDelProducto(seleccionado);
    } else {
      productoDetalle = null;
      movimientos = [];
    }
  }

  // Calcular saldo acumulado de forma PROGRESIVA (cronológico)
  $: movimientosConSaldo = (() => {
    if (!movimientos || !Array.isArray(movimientos)) return [];

    // Recalculate going backwards from current stock to find saldo inicial
    let saldo = productoDetalle?.stock || 0;
    totalEntradas = 0;
    totalSalidas  = 0;
    totalFacturas = 0;

    // First pass backwards to tabulate
    const reversed = [...movimientos].reverse();
    for (const mov of reversed) {
      const esEntrada = mov.tipo?.toLowerCase() === 'entrada';
      if (esEntrada) {
        totalEntradas += mov.cantidad;
        saldo -= mov.cantidad;
      } else {
        totalSalidas += mov.cantidad;
        if (mov._esFact) totalFacturas += mov.cantidad;
        saldo += mov.cantidad;
      }
    }

    // Second pass forward to assign running balance
    let running = saldo; // this is now saldoInicial
    return movimientos.map(mov => {
      const esEntrada = mov.tipo?.toLowerCase() === 'entrada';
      if (esEntrada) {
        running += mov.cantidad;
      } else {
        running -= mov.cantidad;
      }
      return { ...mov, saldo_posterior: running };
    });
  })();

  $: saldoInicial    = (productoDetalle?.stock || 0) - totalEntradas + totalSalidas;
  $: valorUnitProm   = productoDetalle?.costo_unitario || 0;
  $: valorTotalHis   = (productoDetalle?.stock || 0) * valorUnitProm;
  $: hoy             = new Date();

  onMount(cargarProductos);
</script>

<div class="kardex-wrapper">
  
  {#if mensaje}
    <div class="mensaje">{mensaje}</div>
  {/if}

  <div class="selector-container">
    <h1>📋 Kardex de Productos</h1>
    <div class="selector">
      <label>Seleccionar producto:</label>
      <ProductAutocomplete 
        bind:value={seleccionado} 
        {productos} 
      />
    </div>
  </div>

  {#if seleccionado && productoDetalle}
    <div class="modern-kardex-card">
      
      <!-- Encabezado Moderno -->
      <div class="k-header-modern">
        <div class="k-brand">
          <div class="k-logo">🏪 4AK MOTOS</div>
          <div class="k-title">Reporte de Movimientos de Inventario</div>
        </div>
        <div class="k-meta">
          <div class="badge">Período: {hoy.getMonth() + 1} / {hoy.getFullYear()}</div>
          <div class="badge outline">Fecha Generación: {hoy.toISOString().split('T')[0]}</div>
        </div>
      </div>

      <!-- Sección de Resumen del Producto -->
      <div class="k-summary-grid">
        
        <!-- Tarjeta de Producto -->
        <div class="summary-box primary">
          <div class="box-label">Producto / Ítem</div>
          <div class="box-value main-product">
            {(productoDetalle?.nombre || '').toUpperCase()}<br/>
            <span class="sub-detail">{(productoDetalle?.marca || '').toUpperCase()} | {(productoDetalle?.modelo_moto || '').toUpperCase()}</span>
          </div>
          <div class="box-footer">ID: {(productoDetalle?.id || 'N/A').toUpperCase()} &nbsp;&bull;&nbsp; Bodega Principal</div>
        </div>

        <!-- Tarjeta de Resumen Financiero -->
        <div class="summary-box secondary">
          <div class="box-label">Resumen Financiero</div>
          <div class="fin-row">
            <span>Costo Unit. Promedio:</span>
            <strong>${valorUnitProm.toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2})}</strong>
          </div>
          <div class="fin-row">
            <span>Valor Total en Stock:</span>
            <strong>${valorTotalHis.toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2})}</strong>
          </div>
        </div>

        <!-- Tarjeta de Unidades y Flujo -->
        <div class="summary-box tertiary">
          <div class="box-label">Flujo de Unidades</div>
          <div class="flow-grid">
            <div class="flow-item">
              <span class="flow-lbl">Inicial</span>
              <span class="flow-val">{saldoInicial.toFixed(2)}</span>
            </div>
            <div class="flow-item">
              <span class="flow-lbl text-success">Entradas Inv.</span>
              <span class="flow-val text-success">+{(totalEntradas).toFixed(2)}</span>
            </div>
            <div class="flow-item">
              <span class="flow-lbl text-danger">Salidas Inv.</span>
              <span class="flow-val text-danger">-{(totalSalidas - totalFacturas).toFixed(2)}</span>
            </div>
            <div class="flow-item" style="background:#fff7ed; border:1px solid #fed7aa;">
              <span class="flow-lbl" style="color:#c2410c;">Ventas (Fact.)</span>
              <span class="flow-val" style="color:#c2410c;">-{totalFacturas.toFixed(2)}</span>
            </div>
            <div class="flow-item highlight" style="grid-column: 1/-1;">
              <span class="flow-lbl">Saldo HOY</span>
              <span class="flow-val">{(productoDetalle?.stock || 0).toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Tabla de Movimientos -->
      <div class="table-container">
        <table class="k-table-modern">
          <thead>
            <tr>
              <th>FECHA</th>
              <th>OPERACIÓN</th>
              <th>DOCUMENTO</th>
              <th class="text-right">COSTO UNIT.</th>
              <th class="text-right">VALOR TOTAL</th>
              <th class="text-center">ENTRADAS</th>
              <th class="text-center">SALIDAS</th>
              <th class="text-center">SALDO</th>
              <th>MOTIVO / DETALLE</th>
              <th>TERCERO / CLIENTE</th>
            </tr>
          </thead>
          <tbody>
            {#if !movimientosConSaldo || movimientosConSaldo.length === 0}
              <tr><td colspan="10" class="empty-state">No se registraron movimientos en este período.</td></tr>
            {:else}
              {#each movimientosConSaldo as mov}
                <tr class={mov.tipo?.toLowerCase() === 'entrada' ? 'row-entrada' : (mov._esFact ? 'row-factura' : 'row-salida')}>
                  <td>{(mov.fecha || '').substring(0, 10).replace(/-/g, '/')}</td>
                  <td>
                    {#if mov._esFact}
                      <span class="op-badge bg-factura">FACTURA</span>
                    {:else if mov.tipo?.toLowerCase() === 'entrada'}
                      <span class="op-badge bg-success">ENTRADA</span>
                    {:else}
                      <span class="op-badge bg-danger">SALIDA</span>
                    {/if}
                  </td>
                  <td class="doc-cell">{mov.numero_documento || '-'}</td>
                  <td class="text-right">${(mov.costo_unitario || 0).toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2})}</td>
                  <td class="text-right">${(mov.valor_total || 0).toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2})}</td>
                  
                  <td class="text-center font-bold text-success">{mov.tipo?.toLowerCase() === 'entrada' ? mov.cantidad.toFixed(2) : '-'}</td>
                  <td class="text-center font-bold text-danger">{mov.tipo?.toLowerCase() !== 'entrada' ? mov.cantidad.toFixed(2) : '-'}</td>
                  
                  <td class="text-center font-bold balance-cell">{mov.saldo_posterior.toFixed(2)}</td>
                  <td class="detail-cell">{(mov.motivo || '').toUpperCase()}</td>
                  <td class="user-cell">{(mov.nombre_proveedor || mov.usuario || '').toUpperCase()}</td>
                </tr>
              {/each}
              
              <tr class="totales-row-modern">
                <td colspan="5" class="text-right label-totales">TOTALES DEL PERÍODO:</td>
                <td class="text-center total-val text-success">+{totalEntradas.toFixed(2)}</td>
                <td class="text-center total-val text-danger">-{totalSalidas.toFixed(2)}</td>
                <td colspan="3"></td>
              </tr>
            {/if}
          </tbody>
        </table>
      </div>
    </div>
  {:else}
    <div class="selector-container" style="margin-top:20px; text-align:center; padding:40px;">
      <p>📊 Selecciona un producto para generar su reporte detallado.</p>
    </div>
  {/if}
</div>

<style>
  .kardex-wrapper {
    padding: 20px;
    background: #f4f7f6;
    min-height: 100vh;
    font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
  }

  .selector-container {
    max-width: 800px;
    margin: 0 auto 30px auto;
    background: white; 
    padding: 24px; 
    border-radius: 12px; 
    box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
  }

  .selector-container h1 { margin-top: 0; color: #1e293b; font-size: 1.5rem; }
  .selector { margin-bottom: 5px; }
  .selector label { display: block; margin-bottom: 8px; font-weight: 600; color: #475569; }
  .mensaje { max-width: 800px; margin: 0 auto 16px auto; padding: 12px; border-radius: 8px; background: #dcfce7; color: #166534; font-weight: 500;}
  
  /* Tarjeta Moderna */
  .modern-kardex-card {
    margin: 0 auto;
    max-width: 1300px;
    background: white;
    border-radius: 16px;
    box-shadow: 0 10px 15px -3px rgba(0,0,0,0.05), 0 4px 6px -4px rgba(0,0,0,0.05);
    overflow: hidden;
    color: #334155;
  }

  /* Encabezado */
  .k-header-modern {
    background: #0f172a;
    color: white;
    padding: 24px 32px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 4px solid #3b82f6;
  }

  .k-brand .k-logo {
    font-size: 1.2rem;
    color: #94a3b8;
    font-weight: 600;
    margin-bottom: 4px;
  }

  .k-brand .k-title {
    font-size: 1.7rem;
    font-weight: 700;
    letter-spacing: -0.5px;
  }

  .k-meta {
    display: flex;
    flex-direction: column;
    gap: 8px;
    align-items: flex-end;
  }

  .badge {
    background: rgba(255,255,255,0.15);
    padding: 4px 12px;
    border-radius: 999px;
    font-size: 0.85rem;
    font-weight: 600;
  }
  .badge.outline {
    background: transparent;
    border: 1px solid rgba(255,255,255,0.3);
  }

  /* Grilla de Resumen */
  .k-summary-grid {
    display: grid;
    grid-template-columns: 2fr 1fr 1.5fr;
    gap: 20px;
    padding: 24px 32px;
    background: #f8fafc;
    border-bottom: 1px solid #e2e8f0;
  }

  .summary-box {
    background: white;
    padding: 20px;
    border-radius: 12px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  .summary-box.primary {
    border-left: 4px solid #3b82f6;
  }

  .box-label {
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #64748b;
    font-weight: 700;
    margin-bottom: 12px;
  }

  .main-product {
    font-size: 1.2rem;
    font-weight: 800;
    color: #0f172a;
    line-height: 1.3;
  }
  .sub-detail {
    font-size: 0.9rem;
    font-weight: 500;
    color: #64748b;
  }

  .box-footer {
    margin-top: 16px;
    font-size: 0.8rem;
    color: #94a3b8;
    font-weight: 600;
  }

  .fin-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
    font-size: 0.95rem;
  }
  .fin-row strong {
    font-size: 1.1rem;
    color: #0f172a;
  }

  .flow-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }

  .flow-item {
    display: flex;
    flex-direction: column;
    background: #f1f5f9;
    padding: 8px 12px;
    border-radius: 8px;
  }

  .flow-item.highlight {
    background: #eff6ff;
    border: 1px solid #bfdbfe;
  }

  .flow-lbl {
    font-size: 0.7rem;
    text-transform: uppercase;
    font-weight: 700;
    color: #64748b;
  }
  .flow-val {
    font-size: 1.1rem;
    font-weight: 800;
    color: #1e293b;
    margin-top: 4px;
  }

  .text-success { color: #16a34a !important; }
  .text-danger { color: #dc2626 !important; }
  .font-bold { font-weight: 700; }
  .bg-success { background: #dcfce7; color: #166534; }
  .bg-danger { background: #fee2e2; color: #991b1b; }

  /* Tabla */
  .table-container {
    overflow-x: auto;
    padding: 0;
  }

  .k-table-modern {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.85rem;
  }

  .k-table-modern th {
    background: #f8fafc;
    padding: 14px 16px;
    text-align: left;
    font-weight: 700;
    color: #475569;
    text-transform: uppercase;
    font-size: 0.75rem;
    letter-spacing: 0.05em;
    border-bottom: 2px solid #e2e8f0;
    white-space: nowrap;
  }

  .k-table-modern td {
    padding: 12px 16px;
    border-bottom: 1px solid #f1f5f9;
    color: #334155;
    vertical-align: middle;
  }

  /* Colores de filas */
  .row-entrada  { background-color: #f7fdf9; }
  .row-salida   { background-color: #fffaf9; }
  .row-factura  { background-color: #fff7ed; }
  
  .row-entrada:hover  { background-color: #ecfdf3; }
  .row-salida:hover   { background-color: #fff1f0; }
  .row-factura:hover  { background-color: #ffedd5; }

  .op-badge {
    padding: 4px 8px;
    border-radius: 6px;
    font-size: 0.7rem;
    font-weight: 800;
    letter-spacing: 0.5px;
  }

  .bg-success  { background: #dcfce7; color: #166534; }
  .bg-danger   { background: #fee2e2; color: #991b1b; }
  .bg-factura  { background: #fed7aa; color: #9a3412; }

  .doc-cell { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; color: #64748b; }
  .balance-cell { background: rgba(0,0,0,0.02); font-size: 0.95rem;}
  .detail-cell, .user-cell { max-width: 150px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

  .empty-state {
    text-align: center;
    padding: 40px !important;
    color: #94a3b8;
    font-size: 1rem;
    font-style: italic;
  }

  .totales-row-modern td {
    background: #f8fafc;
    border-top: 2px solid #cbd5e1 !important;
    padding-top: 16px;
    padding-bottom: 16px;
  }

  .label-totales {
    font-weight: 800;
    color: #475569;
    font-size: 0.9rem;
  }

  .total-val {
    font-size: 1.1rem;
    font-weight: 800;
  }

  .text-right { text-align: right !important; }
  .text-center { text-align: center !important; }

  @media print {
    .kardex-wrapper { padding: 0; background: white; }
    .selector-container, .mensaje { display: none !important; }
    .modern-kardex-card { box-shadow: none; border: 1px solid #e2e8f0; max-width: 100%; }
    .k-summary-grid { grid-template-columns: 1fr; gap: 10px; }
  }
</style>