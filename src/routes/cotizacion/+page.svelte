<!-- src/routes/cotizacion/+page.svelte -->
<script>
  import { onMount } from 'svelte';
  import { cart, updateQuantity, removeFromCart, clearCart } from '$lib/stores/cart.js';
  import { goto } from '$app/navigation';
  import PocketBase from 'pocketbase';

  export let data;

  const pb = new PocketBase('http://127.0.0.1:8090');

  let showRestoredMessage = false;
  let vendedores = [];
  let guardando = false;
  let mensajeExito = '';
  let mensajeError = '';

  // Datos de la cotización
  let form = {
    sede: 'Principal',
    nit_cliente: '',
    nombre_cliente: '',
    codigo_vendedor: '',
    descuento_global: 0,
    direccion_envio: '',
    observaciones: '',
    forma_pago: 'Contado',
    bodega: 'Principal' // Aplicado a todos los items por ahora
  };

  // Calcular totales (considerando cantidad)
  $: subtotal = $cart.reduce((sum, item) => sum + ((item.precio_unitario ?? 0) * (item.cantidad || 1)), 0);
  $: ivaTotal = $cart.reduce((sum, item) => sum + (((item.precio_unitario ?? 0) * (item.cantidad || 1)) * (item.porcentaje_iva / 100 || 0)), 0);
  $: total = subtotal + ivaTotal - form.descuento_global;

  onMount(async () => {
    // Si hay cotización guardada, mostrar mensaje
    if ($cart.length > 0) {
      showRestoredMessage = true;
      setTimeout(() => {
        showRestoredMessage = false;
      }, 3000);
    }
    
    try {
      vendedores = await pb.collection('vendedores').getFullList({ sort: 'nombre_vendedor' });
    } catch (e) {
      console.warn('No se pudieron cargar los vendedores:', e.message);
    }
  });

  function handleClear() {
    if (confirm('¿Vaciar toda la cotización actual?')) {
      clearCart();
      showRestoredMessage = false;
    }
  }

  function handleContinueShopping() {
    goto('/');
  }

  function updateItemQty(id, qty) {
    updateQuantity(id, qty);
  }

  async function guardarCotizacion() {
    if ($cart.length === 0) return;
    if (!form.nombre_cliente || !form.codigo_vendedor) {
      mensajeError = "Por favor ingresa el nombre del cliente y selecciona un vendedor.";
      return;
    }

    guardando = true;
    mensajeError = '';
    mensajeExito = '';

    try {
      // Generar un número de cotización único (timestamp simple)
      const numero_cotizacion = Date.now();
      const fecha = new Date().toISOString().split('T')[0];
      
      // Distribuir descuento entre items (simple)
      const descuento_por_item = form.descuento_global / $cart.length;

      // Crear promesas para cada item en el carrito respetando la estructura plana
      const promesas = $cart.map(item => {
        const item_subtotal = (item.precio_unitario ?? 0) * (item.cantidad || 1);
        const item_iva = item_subtotal * (item.porcentaje_iva / 100 || 0);
        const item_total = item_subtotal + item_iva - descuento_por_item;

        return pb.collection('cotizaciones').create({
          fecha: fecha,
          sede: form.sede,
          numero_cotizacion: numero_cotizacion,
          nit_cliente: Number(form.nit_cliente) || 0,
          nombre_cliente: form.nombre_cliente,
          codigo_vendedor: form.codigo_vendedor,
          descuento: descuento_por_item,
          direccion_envio: form.direccion_envio,
          observaciones: form.observaciones,
          forma_pago: form.forma_pago,
          cantidad: item.cantidad || 1,
          bodega: form.bodega,
          valor_unitario: item.precio_unitario ?? 0,
          valor_total: item_total,
          porcentaje_iva: item.porcentaje_iva || 0,
          producto: item.id
        });
      });

      await Promise.all(promesas);

      mensajeExito = `✅ Cotización #${numero_cotizacion} generada exitosamente.`;
      setTimeout(() => {
        clearCart();
        goto('/');
      }, 3000);
      
    } catch (err) {
      mensajeError = `❌ Error al guardar cotización: ${err.message}`;
    } finally {
      guardando = false;
    }
  }
</script>

<div class="page-container">
  <div class="page-header">
    <div class="title-section">
      <a href="/" class="back-link">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
        Volver al Catálogo
      </a>
      <h1>Generar Cotización</h1>
      <p class="subtitle">Complete los detalles del cliente para finalizar el documento</p>
    </div>
  </div>

  {#if showRestoredMessage}
    <div class="alert alert-success fadeIn">
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
      ¡Cotización en progreso restaurada!
    </div>
  {/if}

  {#if mensajeError}
    <div class="alert alert-error fadeIn">{mensajeError}</div>
  {/if}
  
  {#if mensajeExito}
    <div class="alert alert-success fadeIn">{mensajeExito}</div>
  {/if}

  {#if $cart.length === 0}
    {#if !mensajeExito}
      <div class="card empty-state">
        <span class="icon">📭</span>
        <h3>Cotización Vacía</h3>
        <p>No has agregado ningún repuesto a la cotización aún.</p>
        <button class="btn btn-primary mt-4 mx-auto" on:click={handleContinueShopping}>
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          Explorar Repuestos
        </button>
      </div>
    {/if}
  {:else}
    <div class="quote-layout">
      <!-- Columna Izquierda: Productos e Info Cliente -->
      <div class="layout-main">
        <div class="card quote-list-card">
          <div class="form-section-title">Ítems Seleccionados</div>
          <div class="quote-items">
            {#each $cart as item, i}
              <div class="quote-item">
                <div class="item-details">
                  <span class="item-number">{i + 1}</span>
                  <div class="item-info">
                    <div class="item-name">{item.nombre}</div>
                    <div class="item-meta">{item.marca} {item.modelo_moto ? ` - ${item.modelo_moto}` : ''}</div>
                  </div>
                </div>
                
                <div class="item-actions">
                  <div class="qty-control">
                    <label>Cant:</label>
                    <input type="number" min="1" value={item.cantidad || 1} on:input={(e) => updateItemQty(item.id, parseInt(e.target.value) || 1)} class="modern-input short-input" />
                  </div>
                  
                  <div class="item-price">
                    ${((item.precio_unitario ?? 0) * (item.cantidad || 1)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>

                  <button class="btn-icon text-danger" on:click={() => removeFromCart(item.id)} title="Remover">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                  </button>
                </div>
              </div>
            {/each}
          </div>
          
          <button class="btn btn-secondary mt-4" on:click={handleContinueShopping}>
            + Agregar Más Repuestos
          </button>
        </div>

        <div class="card quote-form-card mt-6">
          <div class="form-section-title">Datos del Cliente y Operación</div>
          <form class="form-grid">
            <div class="form-group">
              <label>Cliente <span class="required">*</span></label>
              <input type="text" bind:value={form.nombre_cliente} required placeholder="Nombre o Razón Social" class="modern-input" />
            </div>
            
            <div class="form-group">
              <label>Identificación / NIT</label>
              <input type="text" bind:value={form.nit_cliente} placeholder="Ej: 900123456" class="modern-input" />
            </div>

            <div class="form-group">
              <label>Dirección Envío</label>
              <input type="text" bind:value={form.direccion_envio} placeholder="Dirección del cliente" class="modern-input" />
            </div>

            <div class="form-group">
              <label>Vendedor <span class="required">*</span></label>
              <select bind:value={form.codigo_vendedor} required class="modern-select">
                <option value="">Seleccione...</option>
                {#each vendedores as v}
                  <option value={v.codigo_vendedor}>{v.codigo_vendedor} - {v.nombre_vendedor}</option>
                {/each}
              </select>
            </div>

            <div class="form-group">
              <label>Sede</label>
              <input type="text" bind:value={form.sede} placeholder="Ej: Principal" class="modern-input" />
            </div>

            <div class="form-group">
              <label>Forma de Pago</label>
              <select bind:value={form.forma_pago} class="modern-select">
                <option value="Contado">Contado</option>
                <option value="Crédito">Crédito</option>
                <option value="Transferencia">Transferencia</option>
                <option value="Tarjeta">Tarjeta</option>
              </select>
            </div>

            <div class="form-group full-width">
              <label>Observaciones</label>
              <input type="text" bind:value={form.observaciones} placeholder="Notas adicionales..." class="modern-input" />
            </div>
          </form>
        </div>
      </div>

      <!-- Columna Derecha: Resumen Financiero -->
      <div class="layout-sidebar">
        <div class="card quote-summary-card sticky-sidebar">
          <div class="form-section-title">Resumen Financiero</div>
          
          <div class="form-group mb-4">
            <label>Descuento Global ($)</label>
            <div class="input-with-icon">
              <span class="prefix text-danger">-$</span>
              <input type="number" min="0" bind:value={form.descuento_global} class="modern-input pl-10" />
            </div>
          </div>
          
          <div class="summary-box">
            <div class="summary-row">
              <span>Subtotal:</span>
              <span>${subtotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
            <div class="summary-row">
              <span>IVA aprox:</span>
              <span>${ivaTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
            {#if form.descuento_global > 0}
              <div class="summary-row text-danger">
                <span>Descuento:</span>
                <span>-${form.descuento_global.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
            {/if}

            <div class="summary-divider"></div>
            <div class="summary-row total">
              <span>Total:</span>
              <span class="text-primary">${total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
          </div>

          <div class="actions mt-6">
            <button class="btn btn-primary w-full justify-center" on:click={guardarCotizacion} disabled={guardando}>
              {#if guardando}
                Guardando...
              {:else}
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
                Generar Cotización
              {/if}
            </button>
            <button class="btn btn-outline-danger w-full justify-center" on:click={handleClear} disabled={guardando}>
              Vaciar Carrito
            </button>
          </div>
        </div>
      </div>
    </div>
  {/if}
</div>

<style>
  .page-container {
    max-width: 1200px;
    margin: 0 auto;
    animation: fadeIn 0.3s ease-in-out;
  }

  .page-header { margin-bottom: 24px; }

  .back-link {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--text-muted);
    text-decoration: none;
    margin-bottom: 12px;
    transition: color 0.2s;
  }
  .back-link:hover { color: var(--primary); }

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

  .card {
    background: var(--bg-surface);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-sm);
    border: 1px solid var(--border);
  }

  .form-section-title {
    font-size: 1.1rem;
    font-weight: 700;
    color: var(--text-primary);
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  
  .form-section-title::before {
    content: '';
    display: block;
    width: 6px;
    height: 18px;
    background: var(--primary);
    border-radius: 4px;
  }

  .quote-layout {
    display: grid;
    grid-template-columns: 1fr 350px;
    gap: 24px;
    align-items: start;
  }

  .quote-list-card, .quote-form-card {
    padding: 24px;
  }

  .quote-summary-card {
    padding: 24px;
    position: sticky;
    top: 24px;
  }

  .quote-items {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .quote-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px;
    background: var(--bg-main);
    border-radius: var(--radius-md);
    border: 1px solid var(--border);
    transition: all 0.2s;
    flex-wrap: wrap;
    gap: 16px;
  }

  .quote-item:hover {
    border-color: #cbd5e1;
    background: var(--bg-surface);
  }

  .item-details {
    display: flex;
    align-items: center;
    gap: 16px;
    flex: 1;
    min-width: 200px;
  }

  .item-actions {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .item-number {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    background: var(--primary-light);
    color: var(--primary);
    font-size: 0.8rem;
    font-weight: 700;
    border-radius: 50%;
  }

  .item-name {
    font-weight: 600;
    color: var(--text-primary);
    font-size: 0.95rem;
  }

  .item-meta {
    font-size: 0.8rem;
    color: var(--text-muted);
    margin-top: 2px;
  }

  .qty-control {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  
  .qty-control label {
    font-size: 0.8rem;
    font-weight: 600;
    color: var(--text-secondary);
  }

  .short-input {
    width: 70px !important;
    text-align: center;
    padding: 6px 10px !important;
  }

  .item-price {
    font-weight: 700;
    color: var(--text-primary);
    font-size: 1.05rem;
    min-width: 90px;
    text-align: right;
  }

  /* Form Elements */
  .form-grid { 
    display: grid; 
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); 
    gap: 16px; 
  }
  
  .full-width { grid-column: 1 / -1; }
  
  .form-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .form-group label {
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--text-secondary);
  }

  .modern-input, .modern-select {
    width: 100%;
    padding: 10px 14px;
    font-size: 0.95rem;
    line-height: 1.5;
    color: var(--text-primary);
    background-color: var(--bg-main);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    transition: all 0.2s;
  }

  .modern-input:focus, .modern-select:focus {
    outline: none;
    border-color: var(--primary);
    background-color: var(--bg-surface);
    box-shadow: 0 0 0 3px var(--primary-light);
  }

  .input-with-icon {
    position: relative;
    display: flex;
    align-items: center;
  }

  .prefix {
    position: absolute;
    left: 12px;
    color: var(--text-muted);
    font-weight: 600;
    pointer-events: none;
  }

  .pl-10 { padding-left: 2.2rem !important; }

  /* Summary Box */
  .summary-box {
    background: var(--bg-main);
    border-radius: var(--radius-md);
    padding: 16px;
  }

  .summary-row {
    display: flex;
    justify-content: space-between;
    font-size: 0.9rem;
    color: var(--text-secondary);
    margin-bottom: 12px;
  }
  
  .summary-divider {
    height: 1px;
    background: var(--border);
    margin: 16px 0;
  }

  .summary-row.total {
    font-size: 1.25rem;
    font-weight: 800;
    color: var(--text-primary);
    margin-bottom: 0;
  }

  .text-primary { color: var(--primary); }
  .text-danger { color: var(--danger); font-weight: 600; }

  .actions {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  /* Buttons */
  .btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 12px 20px;
    font-size: 0.95rem;
    font-weight: 600;
    border-radius: var(--radius-md);
    cursor: pointer;
    transition: all 0.2s;
    border: 1px solid transparent;
  }

  .btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .btn-primary {
    background: var(--primary);
    color: white;
    box-shadow: 0 2px 4px rgba(59, 130, 246, 0.3);
  }

  .btn-primary:hover:not(:disabled) {
    background: var(--primary-hover);
    box-shadow: 0 4px 6px rgba(59, 130, 246, 0.4);
    transform: translateY(-1px);
  }

  .btn-secondary {
    background: var(--bg-main);
    color: var(--text-secondary);
    border-color: var(--border);
  }

  .btn-secondary:hover {
    background: #e2e8f0;
    color: var(--text-primary);
  }

  .btn-outline-danger {
    background: transparent;
    color: var(--danger);
    border-color: var(--danger);
  }

  .btn-outline-danger:hover:not(:disabled) {
    background: var(--danger-light);
  }

  .btn-icon {
    background: none;
    border: none;
    cursor: pointer;
    padding: 6px;
    border-radius: 4px;
    transition: background 0.2s;
    display: flex;
  }

  .btn-icon:hover { background: var(--danger-light); }

  .w-full { width: 100%; }
  .justify-center { justify-content: center; }
  .mx-auto { margin-left: auto; margin-right: auto; }
  .mt-4 { margin-top: 16px; }
  .mt-6 { margin-top: 24px; }
  .mb-4 { margin-bottom: 16px; }
  .required { color: var(--danger); font-weight: bold; }

  .empty-state {
    text-align: center;
    padding: 64px 24px;
    max-width: 600px;
    margin: 0 auto;
  }
  .empty-state .icon { font-size: 4rem; display: block; margin-bottom: 16px; opacity: 0.8; }
  .empty-state h3 { font-size: 1.25rem; color: var(--text-primary); margin: 0 0 8px 0; }
  .empty-state p { color: var(--text-muted); margin: 0; }

  .alert {
    padding: 16px;
    border-radius: var(--radius-md);
    margin-bottom: 24px;
    font-weight: 500;
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .alert-success { background: var(--success-light); color: var(--success); border: 1px solid #a7f3d0; }
  .alert-error { background: var(--danger-light); color: var(--danger); border: 1px solid #fca5a5; }

  .fadeIn { animation: fadeIn 0.4s ease-out; }

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @media (max-width: 900px) {
    .quote-layout { grid-template-columns: 1fr; }
  }
</style>