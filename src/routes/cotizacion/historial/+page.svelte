<!-- src/routes/cotizacion/historial/+page.svelte -->
<script>
	import { onMount } from 'svelte';
	import PocketBase from 'pocketbase';
	import { goto } from '$app/navigation';

	const pb = new PocketBase('http://127.0.0.1:8090');

	let quotesGroups = [];
	let loading = true;
	let expandedQuoteId = null;

	async function loadHistory() {
		loading = true;
		try {
			const records = await pb.collection('cotizaciones').getFullList({
				sort: '-created',
				expand: 'producto'
			});

			const groups = records.reduce((acc, curr) => {
				const num = curr.numero_cotizacion;
				if (!acc[num]) {
					acc[num] = {
						id: num,
						fecha: curr.fecha,
						cliente: curr.nombre_cliente,
						nit: curr.nit_cliente,
						vendedor: curr.codigo_vendedor,
						forma_pago: curr.forma_pago,
						sede: curr.sede,
						items: [],
						total: 0
					};
				}
				acc[num].items.push(curr);
				acc[num].total += curr.valor_total;
				return acc;
			}, {});

			quotesGroups = Object.values(groups).sort((a, b) => {
        // Sort numerically if possible, otherwise string sort
        return b.id.localeCompare(a.id, undefined, {numeric: true, sensitivity: 'base'});
      });
		} catch (e) {
			console.error('Error loading quote history:', e);
		} finally {
			loading = false;
		}
	}

	onMount(loadHistory);

	function toggleExpand(id) {
		expandedQuoteId = expandedQuoteId === id ? null : id;
	}

	function formatCurrency(val) {
		return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
	}
</script>

<div class="page-container mt-6">
  <!-- BANNER CABECERA (PURPLE THEME) -->
  <div class="header-banner purple-theme">
    <div class="page-header">
      <div class="title-sec">
        <div class="icon-box">📋</div>
        <div>
          <h1>Historial de Cotizaciones</h1>
          <p>Consulte y gestione los documentos comerciales generados</p>
        </div>
      </div>
      <a href="/cotizacion" class="btn btn-white">+ Nueva Cotización</a>
    </div>
  </div>

  <div class="history-list">
    {#if loading}
      <div class="loader-card">
        <div class="spinner"></div>
        <p>Recuperando registros comerciales...</p>
      </div>
    {:else if quotesGroups.length === 0}
      <div class="loader-card">
        <p>No se han encontrado cotizaciones registradas.</p>
        <a href="/cotizacion" class="btn btn-primary mt-4">Generar Primera Cotización</a>
      </div>
    {:else}
      {#each quotesGroups as group}
        <div class="quote-card" class:expanded={expandedQuoteId === group.id}>
          <div class="quote-main" on:click={() => toggleExpand(group.id)}>
            <div class="q-identity">
              <span class="q-badge">#{group.id}</span>
              <div class="q-info">
                <span class="q-client">{group.cliente}</span>
                <span class="q-meta">{group.fecha} &bull; {group.sede}</span>
              </div>
            </div>
            
            <div class="q-value-section">
              <div class="q-total">
                <span class="label">VALOR TOTAL</span>
                <span class="price">{formatCurrency(group.total)}</span>
              </div>
              <div class="chevron-box">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
              </div>
            </div>
          </div>

          {#if expandedQuoteId === group.id}
            <div class="quote-expanded">
              <div class="exp-grid">
                <div class="exp-info">
                  <div class="info-row"><strong>NIT/CC:</strong> <span>{group.nit || '—'}</span></div>
                  <div class="info-row"><strong>VENDEDOR:</strong> <span>{group.vendedor}</span></div>
                  <div class="info-row"><strong>FORMA PAGO:</strong> <span>{group.forma_pago}</span></div>
                </div>
                <div class="exp-actions">
                  <button class="action-btn print" on:click={() => window.print()}>🖨️ IMPRIMIR</button>
                  <button class="action-btn invoice" on:click={() => goto(`/facturacion/nueva?cotizacion=${group.id}`)}>💰 FACTURAR</button>
                </div>
              </div>

              <div class="items-display">
                <table class="items-mini-table">
                  <thead>
                    <tr>
                      <th>PRODUCTO / REFERENCIA</th>
                      <th class="text-center">CANT.</th>
                      <th class="text-right">PRECIO</th>
                      <th class="text-right">TOTAL</th>
                    </tr>
                  </thead>
                  <tbody>
                    {#each group.items as item}
                      <tr>
                        <td>
                          <strong>{item.expand?.producto?.nombre || 'Ítem Personalizado'}</strong>
                          <span class="ref-sub">{item.expand?.producto?.referencia || 'SIN REF'}</span>
                        </td>
                        <td class="text-center"><strong>{item.cantidad}</strong></td>
                        <td class="text-right">{formatCurrency(item.valor_unitario)}</td>
                        <td class="text-right"><strong>{formatCurrency(item.valor_total)}</strong></td>
                      </tr>
                    {/each}
                  </tbody>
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
  
  /* BANNER PURPLE */
  .header-banner { padding: 24px 30px; color: white; border-radius: 20px 20px 0 0; }
  .purple-theme { background: #7c3aed; }
  .page-header { display: flex; justify-content: space-between; align-items: center; }
  .title-sec { display: flex; gap: 15px; align-items: center; }
  .title-sec h1 { font-size: 1.6rem; font-weight: 950; color: white; margin: 0; letter-spacing: -0.03em; }
  .title-sec p { color: rgba(255,255,255,0.8); font-weight: 600; margin: 0; font-size: 0.85rem; }
  .icon-box { background: rgba(255,255,255,0.2); width: 42px; height: 42px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; }

  /* LISTADO COTIZACIONES */
  .history-list { background: white; border-radius: 0 0 20px 20px; border: 1.5px solid #e2e8f0; border-top: none; padding: 20px; display: flex; flex-direction: column; gap: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.05); }
  
  .quote-card { border: 1.5px solid #f1f5f9; border-radius: 16px; transition: 0.2s; overflow: hidden; background: white; }
  .quote-card:hover { border-color: #7c3aed; transform: translateY(-2px); box-shadow: 0 5px 15px rgba(124, 58, 237, 0.05); }
  .quote-card.expanded { border-color: #7c3aed; box-shadow: 0 10px 25px rgba(124, 58, 237, 0.08); }

  .quote-main { padding: 16px 20px; display: flex; justify-content: space-between; align-items: center; cursor: pointer; user-select: none; }
  
  .q-identity { display: flex; align-items: center; gap: 15px; }
  .q-badge { background: #f5f3ff; color: #7c3aed; padding: 5px 12px; border-radius: 12px; font-weight: 950; font-size: 0.8rem; border: 1.5px solid #ddd6fe; }
  .q-client { display: block; font-weight: 900; color: #1e293b; font-size: 1rem; }
  .q-meta { font-size: 0.75rem; font-weight: 700; color: #94a3b8; text-transform: uppercase; }

  .q-value-section { display: flex; align-items: center; gap: 25px; }
  .q-total { text-align: right; }
  .q-total .label { display: block; font-size: 0.6rem; font-weight: 950; color: #94a3b8; letter-spacing: 0.05em; }
  .q-total .price { font-size: 1.2rem; font-weight: 950; color: #7c3aed; }

  .chevron-box { color: #cbd5e1; transition: 0.3s; }
  .expanded .chevron-box { transform: rotate(180deg); color: #7c3aed; }

  /* EXPANDED CONTENT */
  .quote-expanded { padding: 0 20px 20px 20px; border-top: 1.5px dashed #f1f5f9; background: #fafafa; }
  .exp-grid { display: flex; justify-content: space-between; align-items: center; padding: 20px 0; border-bottom: 1.5px solid #f1f5f9; margin-bottom: 20px; }
  
  .exp-info { display: flex; gap: 25px; }
  .info-row { font-size: 0.8rem; display: flex; flex-direction: column; }
  .info-row strong { font-size: 0.65rem; color: #94a3b8; letter-spacing: 0.05em; }
  .info-row span { font-weight: 800; color: #1e293b; }

  .exp-actions { display: flex; gap: 10px; }
  .action-btn { border: none; padding: 8px 16px; border-radius: 10px; font-size: 0.75rem; font-weight: 900; cursor: pointer; transition: 0.2s; }
  .action-btn.print { background: #f1f5f9; color: #64748b; }
  .action-btn.invoice { background: #10b981; color: white; box-shadow: 0 4px 6px rgba(16, 185, 129, 0.2); }
  .action-btn:hover { transform: scale(1.05); filter: brightness(1.05); }

  /* ITEMS TABLE */
  .items-display { background: white; border-radius: 12px; border: 1.5px solid #f1f5f9; padding: 5px; }
  .items-mini-table { width: 100%; border-collapse: collapse; font-size: 0.8rem; }
  .items-mini-table th { text-align: left; padding: 10px; font-size: 0.65rem; font-weight: 950; color: #94a3b8; text-transform: uppercase; border-bottom: 1.5px solid #f1f5f9; }
  .items-mini-table td { padding: 12px 10px; border-bottom: 1px solid #fcfcfc; color: #475569; }
  .ref-sub { display: block; font-size: 0.7rem; font-weight: 800; color: #94a3b8; font-family: monospace; }

  /* UTILS */
  .btn { padding: 10px 20px; border-radius: 12px; font-weight: 800; cursor: pointer; border: none; transition: 0.2s; font-size: 0.8rem; text-decoration: none; }
  .btn-white { background: white; color: #7c3aed; }
  .btn-white:hover { transform: scale(1.05); box-shadow: 0 5px 15px rgba(0,0,0,0.1); }
  .btn-primary { background: #7c3aed; color: white; }

  .loader-card { padding: 60px; text-align: center; color: #94a3b8; font-weight: 800; }
  .mt-6 { margin-top: 24px; }
  .mt-4 { margin-top: 16px; }
  .text-right { text-align: right; }
  .text-center { text-align: center; }

  @media (max-width: 640px) {
    .q-value-section { display: none; }
    .exp-grid { flex-direction: column; gap: 20px; align-items: flex-start; }
    .page-header { flex-direction: column; gap: 15px; text-align: center; }
  }
</style>
