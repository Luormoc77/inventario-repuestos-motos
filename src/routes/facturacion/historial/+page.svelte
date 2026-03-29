<!-- src/routes/facturacion/historial/+page.svelte -->
<script>
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import PocketBase from 'pocketbase';

  const pb = new PocketBase('http://127.0.0.1:8090');

  let grupos = [];
  let loading = true;
  let expandedId = null;

  async function load() {
    loading = true;
    try {
      const records = await pb.collection('facturas').getFullList({
        sort: '-created',
        expand: 'entidad,producto,vendedor,sede'
      });

      const map = records.reduce((acc, r) => {
        const n = r.numero_factura;
        if (!acc[n]) {
          acc[n] = {
            id:         n,
            fecha:      r.fecha,
            entidad:    r.expand?.entidad?.nombre_razon_social || 'Consumidor Final',
            nit:        r.expand?.entidad?.numero_identificacion || '—',
            vendedor:   r.expand?.vendedor?.nombre_vendedor || 'General',
            sede:       r.expand?.sede?.nombre || 'Sede Principal',
            forma_pago: r.forma_pago,
            estado:     r.estado,
            items:      [],
            total:      0
          };
        }
        acc[n].items.push(r);
        acc[n].total += r.valor_total;
        return acc;
      }, {});

      grupos = Object.values(map).sort((a, b) => {
        return b.id.localeCompare(a.id, undefined, {numeric: true, sensitivity: 'base'});
      });
    } catch (e) { console.error(e); } finally { loading = false; }
  }

  onMount(load);

  function fmt(v) {
    return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(v ?? 0);
  }

  function toggle(id) { expandedId = expandedId === id ? null : id; }
</script>

<div class="page-container mt-6">
  <!-- BANNER CABECERA (ROSE THEME) -->
  <div class="header-banner rose-theme no-print">
    <div class="page-header">
      <div class="title-sec">
        <div class="icon-box">🧾</div>
        <div>
          <h1>Historial de Facturación</h1>
          <p>Documentos oficiales de venta, servicios y recaudo</p>
        </div>
      </div>
      <a href="/facturacion/nueva" class="btn btn-white">+ Nueva Factura</a>
    </div>
  </div>

  <div class="history-list">
    {#if loading}
      <div class="loader-card no-print">
        <div class="spinner"></div>
        <p>Procesando historial de facturación...</p>
      </div>
    {:else if grupos.length === 0}
      <div class="loader-card no-print">
        <p>No se han emitido facturas aún.</p>
        <a href="/facturacion/nueva" class="btn btn-primary mt-4">Generar Venta</a>
      </div>
    {:else}
      {#each grupos as g}
        <div class="invoice-card {expandedId === g.id ? 'active' : 'no-print'}" id="factura-{g.id}">
          <div class="invoice-main no-print" on:click={() => toggle(g.id)}>
            <div class="i-identity">
              <span class="i-badge">FAC-{String(g.id).slice(-6)}</span>
              <div class="i-info">
                <span class="i-client">{g.entidad}</span>
                <span class="i-meta">{g.fecha.substring(0,10)} &bull; {g.forma_pago}</span>
              </div>
            </div>
            
            <div class="i-value-section">
              <div class="i-status {g.estado === 'Pagada' ? 'paid' : 'pending'}">{g.estado}</div>
              <div class="i-total">
                <span class="label">TOTAL COBRADO</span>
                <span class="price">{fmt(g.total)}</span>
              </div>
              <div class="chevron-box">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
              </div>
            </div>
          </div>

          {#if expandedId === g.id}
            <div class="invoice-expanded">
              <!-- CABECERA DE IMPRESIÓN PREMIUM -->
              <div class="print-header only-print">
                <div class="print-brand-box">
                  <div class="print-id">
                    <h1>4AK MOTOS</h1>
                    <p>NIT: 123.456.789-1 &bull; Régimen Común</p>
                  </div>
                  <div class="print-doc-info">
                    <span class="doc-type">FACTURA DE VENTA</span>
                    <span class="doc-num">N° {g.id}</span>
                  </div>
                </div>
              </div>

              <div class="exp-grid no-print">
                <div class="exp-info">
                  <div class="info-row"><strong>NIT/CC:</strong> <span>{g.nit}</span></div>
                  <div class="info-row"><strong>VENDEDOR:</strong> <span>{g.vendedor}</span></div>
                  <div class="info-row"><strong>SEDE:</strong> <span>{g.sede}</span></div>
                </div>
                <div class="exp-actions">
                  <button class="action-btn print" on:click={() => window.print()}>🖨️ IMPRIMIR FACTURA</button>
                </div>
              </div>

              <div class="items-display">
                <table class="items-premium-table">
                  <thead>
                    <tr>
                      <th>PRODUCTO / SERVICIO</th>
                      <th class="text-right">BASE</th>
                      <th class="text-center">IVA</th>
                      <th class="text-right">DCTO</th>
                      <th class="text-right">TOTAL</th>
                    </tr>
                  </thead>
                  <tbody>
                    {#each g.items as it}
                      <tr>
                        <td>
                          <strong>{it.expand?.producto?.nombre || 'SERVICIO TÉCNICO'}</strong>
                          <span class="ref-sub">{it.expand?.producto?.referencia || 'S/R'} x {it.cantidad} Und</span>
                        </td>
                        <td class="text-right">{fmt(it.valor_total / (1 + it.porcentaje_iva/100))}</td>
                        <td class="text-center"><span class="iva-mark">{it.porcentaje_iva}%</span></td>
                        <td class="text-right text-red">{fmt(it.descuento_factura || 0)}</td>
                        <td class="text-right"><strong>{fmt(it.valor_total)}</strong></td>
                      </tr>
                    {/each}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colspan="4" class="text-right total-label">VALOR TOTAL PAGADO:</td>
                      <td class="text-right total-val">{fmt(g.total)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          {/if}
        </div>
      {/each}
    {/if}
  </div>
</div>

<style>
  .page-container { max-width: 1100px; margin: 0 auto; padding: 0 20px; }
  
  /* BANNER ROSE */
  .header-banner { padding: 24px 30px; color: white; border-radius: 20px 20px 0 0; }
  .rose-theme { background: #db2777; }
  .page-header { display: flex; justify-content: space-between; align-items: center; }
  .title-sec { display: flex; gap: 15px; align-items: center; }
  .title-sec h1 { font-size: 1.6rem; font-weight: 950; color: white; margin: 0; letter-spacing: -0.03em; }
  .title-sec p { color: rgba(255,255,255,0.8); font-weight: 600; margin: 0; font-size: 0.85rem; }
  .icon-box { background: rgba(255,255,255,0.2); width: 42px; height: 42px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; }

  /* LISTADO FACTURAS */
  .history-list { background: white; border-radius: 0 0 20px 20px; border: 1.5px solid #e2e8f0; border-top: none; padding: 20px; display: flex; flex-direction: column; gap: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.05); }
  
  .invoice-card { border: 1.5px solid #f1f5f9; border-radius: 16px; transition: 0.2s; overflow: hidden; background: white; }
  .invoice-card.active { border-color: #db2777; box-shadow: 0 10px 25px rgba(219, 39, 119, 0.08); }

  .invoice-main { padding: 16px 20px; display: flex; justify-content: space-between; align-items: center; cursor: pointer; user-select: none; }
  
  .i-identity { display: flex; align-items: center; gap: 15px; }
  .i-badge { background: #fdf2f8; color: #db2777; padding: 5px 12px; border-radius: 12px; font-weight: 950; font-size: 0.8rem; border: 1.5px solid #fce7f3; }
  .i-client { display: block; font-weight: 900; color: #1e293b; font-size: 1rem; }
  .i-meta { font-size: 0.75rem; font-weight: 700; color: #94a3b8; text-transform: uppercase; }

  .i-value-section { display: flex; align-items: center; gap: 20px; }
  .i-status { font-size: 0.65rem; font-weight: 950; padding: 4px 10px; border-radius: 99px; text-transform: uppercase; }
  .i-status.paid { background: #dcfce7; color: #15803d; }
  .i-status.pending { background: #fffbeb; color: #b45309; }

  .i-total { text-align: right; }
  .i-total .label { display: block; font-size: 0.6rem; font-weight: 950; color: #94a3b8; letter-spacing: 0.05em; }
  .i-total .price { font-size: 1.2rem; font-weight: 950; color: #db2777; }

  .chevron-box { color: #cbd5e1; transition: 0.3s; }
  .active .chevron-box { transform: rotate(180deg); color: #db2777; }

  /* EXPANDED CONTENT */
  .invoice-expanded { padding: 0 20px 20px 20px; border-top: 1.5px dashed #f1f5f9; background: #fafafa; }
  .exp-grid { display: flex; justify-content: space-between; align-items: center; padding: 20px 0; border-bottom: 1.5px solid #f1f5f9; margin-bottom: 20px; }
  
  .exp-info { display: flex; gap: 25px; }
  .info-row { font-size: 0.8rem; display: flex; flex-direction: column; }
  .info-row strong { font-size: 0.65rem; color: #94a3b8; letter-spacing: 0.05em; }
  .info-row span { font-weight: 800; color: #1e293b; }

  .action-btn { background: #db2777; color: white; border: none; padding: 10px 20px; border-radius: 12px; font-size: 0.75rem; font-weight: 950; cursor: pointer; box-shadow: 0 5px 15px rgba(219, 39, 119, 0.2); transition: 0.2s; }
  .action-btn:hover { transform: scale(1.05); filter: brightness(1.1); }

  /* ITEMS TABLE */
  .items-display { background: white; border-radius: 12px; border: 1.5px solid #f1f5f9; padding: 5px; }
  .items-premium-table { width: 100%; border-collapse: collapse; font-size: 0.82rem; }
  .items-premium-table th { text-align: left; padding: 12px; font-size: 0.65rem; font-weight: 950; color: #94a3b8; text-transform: uppercase; border-bottom: 2px solid #f1f5f9; }
  .items-premium-table td { padding: 12px; border-bottom: 1px solid #fcfcfc; color: #475569; }
  .iva-mark { background: #f1f5f9; padding: 2px 6px; border-radius: 5px; font-weight: 800; }
  .ref-sub { display: block; font-size: 0.7rem; font-weight: 800; color: #94a3b8; }
  
  .total-label { font-weight: 950; color: #1e293b; font-size: 0.9rem; border-top: 2px solid #f1f5f9 !important; }
  .total-val { font-size: 1.2rem; font-weight: 950; color: #db2777; border-top: 2px solid #f1f5f9 !important; }

  /* UTILS */
  .btn { padding: 10px 20px; border-radius: 12px; font-weight: 800; cursor: pointer; border: none; transition: 0.2s; font-size: 0.8rem; text-decoration: none; }
  .btn-white { background: white; color: #db2777; }
  .btn-white:hover { transform: scale(1.05); box-shadow: 0 5px 15px rgba(0,0,0,0.1); }
  .btn-primary { background: #db2777; color: white; }

  .loader-card { padding: 60px; text-align: center; color: #94a3b8; font-weight: 800; }
  .mt-6 { margin-top: 24px; }
  .mt-4 { margin-top: 16px; }
  .text-right { text-align: right; }
  .text-center { text-align: center; }
  .text-red { color: #db2777; }

  /* PRINT */
  .only-print { display: none; }
  @media print {
    .no-print { display: none !important; }
    .only-print { display: block !important; }
    .page-container { max-width: 100%; padding: 0; }
    .history-list { border: none; box-shadow: none; padding: 0; }
    .invoice-card { border: 1.5px solid black; border-radius: 0; }
    .print-header { border-bottom: 2px solid black; padding: 20px; }
    .print-brand-box { display: flex; justify-content: space-between; align-items: flex-end; }
    .print-id h1 { margin: 0; font-size: 2rem; font-weight: 950; }
    .print-doc-info { text-align: right; display: flex; flex-direction: column; }
    .doc-type { font-size: 1.4rem; font-weight: 950; }
    .doc-num { font-size: 1.8rem; font-weight: 950; color: #db2777; }
    .items-display { border: none !important; }
    .items-premium-table th { color: black !important; border-bottom: 2px solid black !important; }
  }
</style>
