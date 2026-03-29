<!-- src/routes/taller/ordenes/nueva/+page.svelte -->
<script>
  import { onMount } from 'svelte';
  import { page } from '$app/stores';
  import { goto } from '$app/navigation';
  import PocketBase from 'pocketbase';
  import { fade, fly } from 'svelte/transition';

  const pb = new PocketBase('http://127.0.0.1:8090');

  let loading = false;
  let showSuccess = false;
  let orderNumberCreated = '';
  let consecutivoDoc = null;
  let consecutivoSiguienteNum = 1;
  
  let vehiculo = null;
  let tecnicos = [];
  
  const getLocalDatetime = () => {
    const d = new Date();
    const pad = n => n.toString().padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  // Datos de la orden
  let ord = {
    numero_orden: '......', 
    fecha_ingreso: getLocalDatetime(),
    fecha_posible_entrega: '',
    vehiculo: '',
    cliente: '',
    nombre_tecnico: '',
    kilometraje_ingreso: 0,
    diagnostico_inicial: '',
    observaciones_estado: '',
    estado: 'Abierta'
  };

  let items = [];
  let busquedaProd = '';
  let prodsFiltrados = [];
  let showProdSearch = false;
  let productosDB = [];

  async function init() {
    loading = true;
    try {
      const vId = $page.url.searchParams.get('vehiculo');
      if (vId) {
        vehiculo = await pb.collection('vehiculos').getOne(vId, { expand: 'cliente,marca' });
        ord.vehiculo = vehiculo.id;
        ord.cliente = vehiculo.cliente;
        ord.kilometraje_ingreso = vehiculo.kilometraje_actual;
      }
      tecnicos = await pb.collection('tecnicos_vehiculos').getFullList({ 
        filter: 'estado_tecnico = "Activo"',
        sort: 'nombre_tecnico' 
      });
      productosDB = await pb.collection('productos').getFullList({ filter: 'activo = true' });
    } catch (e) { console.error(e); } finally { loading = false; }
  }

  function filtrarProd() {
    const q = busquedaProd.toLowerCase();
    prodsFiltrados = q ? productosDB.filter(p => (p.nombre||'').toLowerCase().includes(q) || (p.referencia||'').toLowerCase().includes(q)).slice(0, 8) : [];
  }

  function agregarItem(tipo, p = null) {
    const newItem = {
      tipo,
      producto: p ? p.id : '',
      descripcion_servicio: p ? p.nombre : (tipo === 'Mano de Obra' ? 'Servicio de Mano de Obra' : ''),
      cantidad: 1,
      valor_unitario: p ? p.precio_unitario : 0,
      porcentaje_iva: p ? p.porcentaje_iva : 19,
      valor_total: p ? p.precio_unitario : 0
    };
    items = [...items, newItem];
    recalcularTotal(items.length - 1);
    busquedaProd = '';
    showProdSearch = false;
  }

  function recalcularTotal(idx) {
    const it = items[idx];
    it.valor_total = (it.cantidad * it.valor_unitario);
    items = [...items];
  }

  async function guardarOrden() {
    if (!ord.nombre_tecnico) return alert("⚠️ Seleccione un técnico responsable.");
    if (ord.kilometraje_ingreso === null || ord.kilometraje_ingreso === '') return alert("⚠️ El kilometraje es obligatorio.");
    if (!ord.fecha_ingreso) return alert("⚠️ La fecha y hora de entrada es obligatoria.");
    if (!ord.fecha_posible_entrega) return alert("⚠️ La fecha posible de entrega es obligatoria.");
    if (!ord.diagnostico_inicial.trim()) return alert("⚠️ El diagnóstico inicial o motivo es obligatorio.");
    
    guardando = true;
    try {
      let prefijo = '';
      try {
        const resCons = await pb.collection('consecutivos').getFirstListItem('tipo_documento="Orden de Servicio" && estado_consecutivo="Activo"', { requestKey: null });
        consecutivoDoc = resCons;
        consecutivoSiguienteNum = (resCons.consecutivo_actual || 0) + 1;
        if (resCons.prefijo_documento) prefijo = resCons.prefijo_documento;
      } catch (e) { 
        console.warn("Fallback de consecutivo");
        const ultimaOrden = await pb.collection('ordenes_servicio').getList(1, 1, { sort: '-numero_orden', requestKey: null });
        if (ultimaOrden.items.length > 0) consecutivoSiguienteNum = parseInt(ultimaOrden.items[0].numero_orden) + 1;
      }

      ord.numero_orden = prefijo + consecutivoSiguienteNum;
      const orderRecord = await pb.collection('ordenes_servicio').create(ord, { requestKey: null });
      orderNumberCreated = orderRecord.numero_orden;
      
      const promesas = items.map(it => pb.collection('items_orden_servicio').create({ ...it, orden_servicio: orderRecord.id }, { requestKey: null }));
      await Promise.all(promesas);

      await pb.collection('vehiculos').update(ord.vehiculo, { kilometraje_actual: ord.kilometraje_ingreso }, { requestKey: null });

      if (consecutivoDoc) {
        await pb.collection('consecutivos').update(consecutivoDoc.id, { consecutivo_actual: consecutivoSiguienteNum }, { requestKey: null });
      }

      showSuccess = true;
      setTimeout(() => goto('/taller/ordenes'), 2500);
    } catch (e) {
      if (e.name !== 'ClientResponseError' || !e.isAbort) alert("Error al guardar: " + e.message);
    } finally { guardando = false; }
  }

  function fmt(v) { return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(v); }
  onMount(init);
</script>

<div class="page-container" on:click={() => showProdSearch = false}>
  <!-- BANNER PREMIUM SLIM -->
  <div class="header-banner">
    <div class="banner-inner">
      <div class="title-group">
        <div class="icon-box">🔧</div>
        <div><h1>Nueva Orden de Servicio</h1><p>Registro de Entrada de Vehículo - 4AK MOTOS</p></div>
      </div>
      <div class="banner-hint">Registrando ingreso para: <strong>{vehiculo?.placa || '...'}</strong></div>
    </div>
  </div>

  <div class="main-layout mt-6">
    <div class="col-main">
      <!-- TARJETA DE INFORMACIÓN -->
      <div class="card mb-4 primary-border">
        <div class="card-hdr">DATOS DE INGRESO Y TÉCNICO</div>
        <div class="grid-2">
          <div class="field">
            <label>Técnico Responsable <span class="req">*</span></label>
            <select bind:value={ord.nombre_tecnico} class="modern-select">
              <option value="">-- Seleccione Técnico --</option>
              {#each tecnicos as t}<option value={t.id}>{t.nombre_tecnico}</option>{/each}
            </select>
          </div>
          <div class="field">
            <label>Kilometraje de Ingreso <span class="req">*</span></label>
            <div class="input-with-badge">
              <input type="number" bind:value={ord.kilometraje_ingreso} />
              <span class="p-badge">KM</span>
            </div>
          </div>
          <div class="field">
            <label>Fecha/Hora de Entrada <span class="req">*</span></label>
            <input type="datetime-local" bind:value={ord.fecha_ingreso} />
          </div>
          <div class="field">
            <label>Fecha Posible Entrega <span class="req">*</span></label>
            <input type="datetime-local" bind:value={ord.fecha_posible_entrega} />
          </div>
          <div class="field full-width">
            <label>Diagnóstico Inicial / Motivo de Ingreso <span class="req">*</span></label>
            <textarea bind:value={ord.diagnostico_inicial} rows="3" placeholder="Escriba aquí los ruidos, fallas o servicios solicitados..."></textarea>
          </div>
        </div>
      </div>

      <!-- TARJETA DE REPUESOT Y MANO DE OBRA -->
      <div class="card">
        <div class="card-hdr">REPEUESTOS Y MANO DE OBRA ESTIMADA</div>
        <div class="search-bar-premium mb-4">
          <div class="relative flex-1">
            <input type="text" placeholder="🔍 Buscar repuesto por nombre o referencia..." bind:value={busquedaProd} on:input={filtrarProd} on:click|stopPropagation={() => showProdSearch = true} class="search-field-main" />
            {#if showProdSearch && prodsFiltrados.length > 0}
              <div class="p-drop-premium">
                {#each prodsFiltrados as p}
                  <button on:click={() => agregarItem('Repuesto', p)}>
                    <div class="p-info"><strong>{p.nombre}</strong><span>Ref: {p.referencia}</span></div>
                    <div class="p-price">{fmt(p.precio_unitario)}</div>
                  </button>
                {/each}
              </div>
            {/if}
          </div>
          <button class="btn-add-hand" on:click={() => agregarItem('Mano de Obra')}>+ Mano de Obra</button>
        </div>
        
        <table class="premium-table">
          <thead>
            <tr><th style="width: 12%;">TIPO</th><th style="width: 50%;">DESCRIPCIÓN</th><th class="txt-center">CANT.</th><th class="txt-center">Vr. UNITARIO</th><th class="txt-center">Vr. TOTAL</th><th></th></tr>
          </thead>
          <tbody>
            {#each items as item, idx}
              <tr transition:fly={{y: 5}}>
                <td><span class="badge-v2 {item.tipo === 'Repuesto' ? 'blue' : 'orange'}">{item.tipo}</span></td>
                <td><input type="text" bind:value={item.descripcion_servicio} class="table-input-premium" /></td>
                <td class="txt-center"><input type="number" bind:value={item.cantidad} on:input={() => recalcularTotal(idx)} class="qty-f" /></td>
                <td class="txt-center"><input type="number" bind:value={item.valor_unitario} on:input={() => recalcularTotal(idx)} class="price-f" /></td>
                <td class="txt-center"><strong>{fmt(item.valor_total)}</strong></td>
                <td class="txt-center"><button class="btn-del-premium" on:click={() => items = items.filter((_, i) => i !== idx)}>✕</button></td>
              </tr>
            {/each}
            {#if items.length === 0}<tr><td colspan="6" class="empty-state">No hay repuestos o servicios añadidos aún.</td></tr>{/if}
          </tbody>
        </table>

        <!-- BOTÓN DE GUARDADO FINAL -->
        <div class="footer-save mt-10">
          <p class="disclaimer">Al abrir la orden, el vehículo ingresará oficialmente al taller.</p>
          <button class="btn-main-open" on:click={guardarOrden} disabled={guardando}>
            {guardando ? '🚀 PROCESANDO...' : '🔥 ABRIR ORDEN DE SERVICIO'}
          </button>
        </div>
      </div>
    </div>

    <!-- SIDEBAR DE VEHÍCULO -->
    <div class="col-side">
      {#if vehiculo}
        <div class="card sidebar-capsule sticky">
          <div class="v-placa-premium">{vehiculo.placa}</div>
          <div class="v-details">
            <h3 class="v-model">{vehiculo.expand?.marca?.nombre_marca} {vehiculo.linea_modelo}</h3>
            <div class="v-owner"><span>PROPIETARIO</span><strong>{vehiculo.expand?.cliente?.nombre_razon_social}</strong></div>
          </div>
          <div class="divider"></div>
          <div class="order-summary-box">
             <div class="lbl-total">VALOR ESTIMADO</div>
             <div class="val-total">{fmt(items.reduce((s, i) => s + i.valor_total, 0))}</div>
          </div>
        </div>
      {/if}
    </div>
  </div>

  {#if showSuccess}
    <div class="overlay-success" transition:fade>
      <div class="card-success" transition:fly={{y: 20}}>
        <div class="success-check">✅</div>
        <h2>¡Orden de Servicio #{(orderNumberCreated||'').toString().padStart(6,'0')}!</h2>
        <p>El vehículo se ha registrado correctamente en el sistema.</p>
        <div class="progress-bar"></div>
      </div>
    </div>
  {/if}
</div>

<style>
  :global(:root) { --p-blue: #2563eb; --p-soft: #eff6ff; --p-border: #bfdbfe; }
  .page-container { max-width: 1400px; margin: 0 auto; padding: 25px; background: #f8fafc; min-height: 100vh; }
  
  /* CABECERA ESTILO FACTURACIÓN */
  .header-banner { background: var(--p-blue); border-radius: 20px; padding: 15px 35px; color: white; box-shadow: 0 10px 25px rgba(37, 99, 235, 0.2); }
  .banner-inner { display: flex; justify-content: space-between; align-items: center; }
  .title-group { display: flex; gap: 12px; align-items: center; }
  .icon-box { background: rgba(255,255,255,0.2); width: 45px; height: 45px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; }
  .header-banner h1 { margin: 0; font-size: 1.6rem; font-weight: 950; }
  .banner-hint { font-weight: 800; background: rgba(255,255,255,0.15); padding: 8px 20px; border-radius: 12px; font-size: 0.9rem; }

  .main-layout { display: grid; grid-template-columns: 1fr 340px; gap: 20px; }
  .card { background: white; border-radius: 24px; padding: 25px; border: 1.5px solid #e2e8f0; box-shadow: 0 4px 15px rgba(0,0,0,0.02); }
  .primary-border { border-color: var(--p-border); background: var(--p-soft); }
  .card-hdr { font-size: 0.8rem; font-weight: 950; color: #64748b; margin-bottom: 20px; border-bottom: 2px solid #f1f5f9; padding-bottom: 8px; }

  /* FORMULARIO */
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
  .full-width { grid-column: 1 / -1; }
  .field label { display: block; font-size: 0.75rem; font-weight: 900; color: #475569; margin-bottom: 6px; }
  .req { color: #ef4444; font-weight: 950; margin-left: 2px; }
  input, select, textarea { width: 100%; padding: 12px; border-radius: 12px; border: 1.5px solid #cbd5e1; background: white; font-weight: 700; box-sizing: border-box; }
  .input-with-badge { position: relative; }
  .p-badge { position: absolute; right: 12px; top: 12px; background: #e2e8f0; padding: 2px 8px; border-radius: 6px; font-size: 0.65rem; font-weight: 950; }

  /* BÚSQUEDA */
  .search-bar-premium { display: flex; gap: 15px; align-items: center; }
  .flex-1 { flex: 1; }
  .search-field-main { width: 100%; border: 2.5px solid var(--p-blue) !important; background: var(--p-soft); padding: 15px; border-radius: 15px; font-weight: 800; font-size: 1rem; }
  .btn-add-hand { background: #fef3c7; color: #d97706; border: 2.5px solid #fde68a; padding: 12px 20px; border-radius: 15px; font-weight: 950; cursor: pointer; transition: 0.2s; white-space: nowrap; height: 100%; }
  .p-drop-premium { position: absolute; top: 100%; left: 0; min-width: 100%; right: auto; width: 600px; max-width: 90vw; background: white; border: 2.1px solid var(--p-blue); border-radius: 15px; z-index: 1000; box-shadow: 0 15px 35px rgba(0,0,0,0.15); overflow: hidden; margin-top: 5px; }
  .p-drop-premium button { width: 100%; padding: 12px 20px; display: flex; justify-content: space-between; align-items: center; border: none; border-bottom: 1.5px solid #f1f5f9; background: white; cursor: pointer; transition: background 0.2s; }
  .p-drop-premium button:hover { background: #f8fafc; }
  .p-info { display: flex; flex-direction: column; text-align: left; line-height: 1.3; }
  .p-info strong { font-size: 0.95rem; color: #1e293b; font-weight: 900; }
  .p-info span { font-size: 0.75rem; color: #64748b; font-weight: 700; }
  .p-price { background: var(--p-blue); color: white; padding: 6px 12px; border-radius: 8px; font-weight: 950; font-size: 0.95rem; white-space: nowrap; }

  /* TABLA */
  .premium-table { width: 100%; border-collapse: collapse; }
  .premium-table th { text-align: left; padding: 12px; font-size: 0.7rem; color: #94a3b8; font-weight: 950; text-transform: uppercase; border-bottom: 2px solid #f1f5f9; }
  .premium-table td { padding: 12px; border-bottom: 1px solid #f8fafc; font-size: 0.95rem; }
  .badge-v2 { padding: 4px 12px; border-radius: 99px; font-size: 0.65rem; font-weight: 950; text-transform: uppercase; border: 1.5px solid transparent; }
  .badge-v2.blue { background: #dbeafe; color: #1e40af; border-color: #bfdbfe; }
  .badge-v2.orange { background: #ffedd5; color: #9a3412; border-color: #fed7aa; }
  .table-input-premium { border: 1.5px solid transparent; background: #f8fafc; padding: 6px 10px; border-radius: 8px; font-weight: 700; width: 100%; box-sizing: border-box; }
  .qty-f { border: 1.5px solid #e2e8f0; border-radius: 8px; width: 70px; text-align: center; padding: 6px; box-sizing: border-box; }
  .price-f { border: 1.5px solid #e2e8f0; border-radius: 8px; width: 130px; text-align: center; padding: 6px; box-sizing: border-box; }
  .btn-del-premium { background: #fee2e2; color: #ef4444; border: none; width: 30px; height: 30px; border-radius: 10px; cursor: pointer; font-weight: 950; }

  /* SIDEBAR PLACA PREMIUIM */
  .v-placa-premium { background: linear-gradient(135deg, #fde047, #facc15); border: 3px solid #ca8a04; border-radius: 15px; padding: 15px; font-weight: 950; font-size: 2.2rem; text-align: center; box-shadow: 0 8px 25px rgba(250, 204, 21, 0.3); font-family: 'Outfit', sans-serif; letter-spacing: 2px; color: #1e293b; margin-bottom: 25px; }
  .sidebar-capsule { text-align: center; display: flex; flex-direction: column; gap: 10px; position: sticky; top: 20px; }
  .v-model { font-size: 1.1rem; font-weight: 950; color: #1e293b; margin: 0; }
  .v-owner { background: #f8fafc; padding: 12px; border-radius: 15px; border: 1.5px solid #e2e8f0; margin-top: 10px; }
  .v-owner span { font-size: 0.6rem; font-weight: 950; color: #94a3b8; display: block; }
  .v-owner strong { font-size: 0.9rem; color: #475569; }
  .divider { height: 2px; background: #f1f5f9; margin: 15px 0; }
  .order-summary-box { background: #2563eb; padding: 25px; border-radius: 25px; color: white; box-shadow: 0 10px 25px rgba(37, 99, 235, 0.3); }
  .lbl-total { font-size: 0.7rem; font-weight: 800; opacity: 0.8; }
  .val-total { font-size: 2rem; font-weight: 950; }

  /* GUARDADO */
  .footer-save { border-top: 2px solid #f1f5f9; padding-top: 25px; text-align: center; }
  .disclaimer { font-size: 0.82rem; font-weight: 800; color: #94a3b8; margin-bottom: 15px; }
  .btn-main-open { background: linear-gradient(135deg, #2563eb, #1e40af); color: white; border: none; padding: 18px 45px; border-radius: 20px; font-weight: 950; font-size: 1.1rem; cursor: pointer; box-shadow: 0 10px 25px rgba(37, 99, 235, 0.4); transition: transform 0.2s; width: 100%; }
  .btn-main-open:hover { transform: translateY(-3px); }

  /* OVERLAY ÉXITO */
  .overlay-success { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.9); display: flex; align-items: center; justify-content: center; z-index: 10000; backdrop-filter: blur(10px); }
  .card-success { background: white; border-radius: 35px; padding: 50px; text-align: center; max-width: 450px; }
  .success-check { font-size: 5rem; margin-bottom: 20px; }
  .progress-bar { height: 6px; background: #2563eb; border-radius: 10px; margin-top: 30px; animation: progress 2.5s linear forwards; }
  @keyframes progress { from { width: 0; } to { width: 100%; } }

  .mt-6 { margin-top: 25px; }
  .mb-4 { margin-bottom: 25px; }
  .relative { position: relative; }
  .txt-center { text-align: center; }
  .txt-right { text-align: right; }
</style>
