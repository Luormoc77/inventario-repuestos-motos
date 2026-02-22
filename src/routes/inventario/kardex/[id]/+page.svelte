<!-- src/routes/inventario/kardex/[id]/+page.svelte -->
<script>
  export let data;
  
  let totalEntradas = 0;
  let totalSalidas = 0;

  $: movimientosConSaldo = (() => {
    if (!data.movimientos || !Array.isArray(data.movimientos)) return [];
    
    let saldo = data.producto?.stock || 0;
    totalEntradas = 0;
    totalSalidas = 0;
    
    const movsList = data.movimientos.map(mov => {
      const movimiento = { ...mov };
      // El saldo que se muestra es el saldo DESPUÉS de este movimiento
      movimiento.saldo_posterior = saldo;
      
      const esEntrada = mov.tipo?.toLowerCase() === 'entrada';
      if (esEntrada) {
        totalEntradas += mov.cantidad;
        saldo -= mov.cantidad; // Al ir hacia atrás, una entrada reduce el saldo anterior
      } else {
        totalSalidas += mov.cantidad;
        saldo += mov.cantidad; // Una salida aumenta el saldo anterior
      }
      return movimiento;
    });

    // Revertir lista para mostrar cronológicamente (opcional, dependiendo del formato deseado)
    return movsList.reverse();
  })();
  
  // Como evaluamos desde el hoy hacia atrás, al quitar las entradas y sumar salidas del stock actual, hallamos el inicial.
  $: saldoInicial = (data.producto?.stock || 0) - totalEntradas + totalSalidas;
  $: valorUnitProm = data.producto?.costo_unitario || 0;
  $: valorTotalHis = (data.producto?.stock || 0) * valorUnitProm;
  $: hoy = new Date();
</script>

<div class="kardex-wrapper">
  <div class="kardex-card">
    <!-- Header -->
    <div class="k-header-box">
      <div class="k-row">
        <div class="k-col left">
          SISTEMA DE INFORMACION 4AK MOTOS<br/>
          PERIODO: {hoy.getMonth() + 1} &nbsp;&nbsp;&nbsp; AÑO: {hoy.getFullYear()}
        </div>
        <div class="k-col center">
          MOVIMIENTO DE INVENTARIOS<br/>
          TARJETA DE KARDEX (IPT)
        </div>
        <div class="k-col right">
          FECHA: {hoy.toISOString().split('T')[0].replace(/-/g, '.')}<br/>
          PTKARDEX
        </div>
      </div>
      <hr class="k-divider"/>
      
      <div class="k-body-row">
        <div class="k-body-col col-1">
          <div>** BOD: 000 BODEGA PRINCIPAL</div>
          <div>* ITEM: {(data.producto?.id || 'N/A').toUpperCase()} - UNID</div>
          <div>{(data.producto?.nombre || '').toUpperCase()} ({(data.producto?.marca || '').toUpperCase()}) {(data.producto?.modelo_moto || '').toUpperCase()}</div>
        </div>
        
        <div class="k-body-col col-2">
          <div class="k-val-row header-lbl">
            <span class="lbl-center">VR.UNIT.PROM</span>
            <span class="lbl-center">VR.TOT.HIS:</span>
          </div>
          <div class="k-val-row">
            <span class="lbl-center lbl-val">{valorUnitProm.toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2})}</span>
            <span class="lbl-center lbl-val">{valorTotalHis.toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2})}</span>
          </div>
        </div>
        
        <div class="k-body-col col-3">
          <div class="k-val-row"><span class="lbl">Q.PPIO.MES :</span> <span class="val">{saldoInicial.toFixed(2)}</span></div>
          <div class="k-val-row"><span class="lbl">Q.SALDO    :</span> <span class="val">{(data.producto?.stock || 0).toFixed(2)}</span></div>
        </div>
        
        <div class="k-body-col col-4">
          <div class="k-val-row"><span class="lbl">Q.ENTRA :</span> <span class="val">{totalEntradas.toFixed(2)}</span></div>
          <div class="k-val-row"><span class="lbl">Q.SALE  :</span> <span class="val">{totalSalidas.toFixed(2)}</span></div>
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="table-container">
      <table class="k-table">
        <thead>
          <tr>
            <th>FECHA</th>
            <th>DOCN</th>
            <th>SERIE</th>
            <th>TD</th>
            <th>DOCRUCE</th>
            <th class="text-right">C.HISTOR UNIT</th>
            <th class="text-right">VR.TOTAL HISTOR</th>
            <th class="text-right">-- Q.ENTRA --</th>
            <th class="text-right">-- Q.SALE --</th>
            <th class="text-right">-- Q.SALDO --</th>
            <th>DETALLE</th>
            <th>NOMBRE DEL TERCERO</th>
          </tr>
        </thead>
        <tbody>
          {#if !movimientosConSaldo || movimientosConSaldo.length === 0}
            <tr><td colspan="12" style="text-align:center;">No hay movimientos registrados.</td></tr>
          {:else}
            {#each movimientosConSaldo as mov}
              <tr>
                <td>{mov.fecha.split('T')[0].replace(/-/g, '.')}</td>
                <td>{mov.id.slice(-6).toUpperCase()}</td>
                <td>000</td>
                <td>{mov.tipo?.toLowerCase() === 'entrada' ? 'ENT' : 'SAL'}</td>
                <td>{mov.numero_documento || '-'}</td>
                <td class="text-right">{(mov.costo_unitario || 0).toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2})}</td>
                <td class="text-right">{(mov.valor_total || 0).toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2})}</td>
                <td class="text-right">{mov.tipo?.toLowerCase() === 'entrada' ? mov.cantidad.toFixed(2) : '0.00'}</td>
                <td class="text-right">{mov.tipo?.toLowerCase() !== 'entrada' ? mov.cantidad.toFixed(2) : '0.00'}</td>
                <td class="text-right">{mov.saldo_posterior.toFixed(2)}</td>
                <td>{(mov.motivo || '').toUpperCase()}</td>
                <td>{(mov.nombre_proveedor || mov.usuario || '').toUpperCase()}</td>
              </tr>
            {/each}
            
            <tr class="totales-row">
              <td colspan="7" class="text-right"><strong>TOTALES......................</strong></td>
              <td class="text-right"><strong>{totalEntradas.toFixed(2)}</strong></td>
              <td class="text-right"><strong>{totalSalidas.toFixed(2)}</strong></td>
              <td colspan="3"></td>
            </tr>
          {/if}
        </tbody>
      </table>
    </div>
  </div>
</div>

<style>
  .kardex-wrapper {
    padding: 20px;
    background: #f0f2f5;
    min-height: 100vh;
  }
  
  .kardex-card {
    font-family: "Courier New", Courier, monospace;
    margin: 0 auto;
    max-width: 1200px;
    background: white;
    padding: 25px;
    border: 1px solid #ccc;
    box-shadow: 0 4px 6px rgba(0,0,0,0.1);
    font-size: 11px;
    color: #000;
  }

  .k-header-box {
    border: 1px solid #000;
    padding: 8px 12px;
    margin-bottom: 20px;
  }

  .k-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
  }
  
  .k-col { flex: 1; }
  .k-col.left { text-align: left; }
  .k-col.center { text-align: center; font-weight: bold; }
  .k-col.right { text-align: right; }

  .k-divider {
    border: 0;
    border-top: 1px solid #000;
    margin: 8px 0;
  }

  .k-body-row {
    display: flex;
    justify-content: space-between;
    gap: 15px;
  }
  
  .col-1 { flex: 3; display: flex; flex-direction: column; justify-content: space-between;}
  .col-2 { flex: 2; text-align: center; }
  .col-3 { flex: 1.5; }
  .col-4 { flex: 1.5; }

  .k-val-row {
    display: flex;
    justify-content: space-between;
    margin-bottom: 2px;
  }
  
  .header-lbl {
    font-weight: bold;
    margin-bottom: 6px;
    justify-content: space-around;
  }
  
  .lbl-center { flex: 1; text-align: center; }
  .lbl-val { font-size: 1.1em; }
  
  .lbl { font-weight: bold; }
  .val { text-align: right; width: 60px; display: inline-block; }

  .table-container {
    overflow-x: auto;
    border: 1px solid #000;
    border-radius: 4px;
    padding: 2px;
  }

  .k-table {
    width: 100%;
    border-collapse: collapse;
  }

  .k-table th, .k-table td {
    padding: 6px 4px;
  }
  
  .k-table th {
    text-align: left;
    font-weight: bold;
    white-space: nowrap;
    border-top: 1px solid #000;
    border-bottom: 1px solid #000;
  }

  .k-table tbody tr {
    border-bottom: 1px solid #f0f0f0;
  }

  .k-table tbody tr:last-child {
    border-bottom: none;
  }
  
  .totales-row td {
    border-top: 1px solid #000 !important;
    padding-top: 10px;
  }

  .text-right { text-align: right !important; }
  .text-center { text-align: center !important; }

  @media print {
    .kardex-wrapper { padding: 0; background: white; }
    .kardex-card { box-shadow: none; border: none; padding: 0; max-width: 100%; }
  }
</style>