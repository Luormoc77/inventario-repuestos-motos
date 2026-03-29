<!-- src/routes/taller/ordenes/editar/[id]/+page.svelte -->
<script>
  import { onMount } from 'svelte';
  import { page } from '$app/stores';
  import { goto } from '$app/navigation';
  import PocketBase from 'pocketbase';

  const pb = new PocketBase('http://127.0.0.1:8090');
  const orderId = $page.params.id;

  let loading = true;
  let guardando = false;
  let vehiculo = null;
  let tecnicos = [];
  
  let ord = {
    numero_orden: '',
    fecha_ingreso: '',
    fecha_posible_entrega: '',
    vehiculo: '',
    cliente: '',
    nombre_tecnico: '',
    kilometraje_ingreso: 0,
    diagnostico_inicial: '',
    observaciones_estado: '',
    estado: ''
  };

  let items = [];
  let busquedaProd = '';
  let prodsFiltrados = [];
  let showProdSearch = false;
  let productosDB = [];

  async function init() {
    loading = true;
    try {
      // 1. Cargar Orden
      const o = await pb.collection('ordenes_servicio').getOne(orderId, { expand: 'vehiculo,vehiculo.cliente,vehiculo.marca' });
      ord = { ...o };
      vehiculo = o.expand.vehiculo;

      // 2. Cargar Items existentes
      const its = await pb.collection('items_orden_servicio').getFullList({ 
        filter: `orden_servicio = "${orderId}"`,
        expand: 'producto'
      });
      items = its.map(it => ({
        id: it.id,
        tipo: it.tipo,
        producto: it.producto,
        descripcion_servicio: it.descripcion_servicio,
        cantidad: it.cantidad,
        valor_unitario: it.valor_unitario,
        porcentaje_iva: it.porcentaje_iva,
        valor_total: it.valor_total
      }));

      // 3. Maestros
      tecnicos = await pb.collection('tecnicos_vehiculos').getFullList({ sort: 'nombre_tecnico' });
      productosDB = await pb.collection('productos').getFullList({ filter: 'activo = true' });

    } catch (e) {
      alert("Error cargando orden: " + e.message);
      goto('/taller/ordenes');
    } finally {
      loading = false;
    }
  }

  function filtrarProd() {
    const q = busquedaProd.toLowerCase();
    prodsFiltrados = q ? productosDB.filter(p => p.nombre.toLowerCase().includes(q) || p.referencia.toLowerCase().includes(q)).slice(0, 8) : [];
  }

  function agregarItem(tipo, p = null) {
    const newItem = {
      tipo,
      producto: p ? p.id : '',
      descripcion_servicio: p ? p.nombre : '',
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
    it.valor_total = (it.cantidad * it.valor_unitario) * (1 + (it.porcentaje_iva / 100));
    items = [...items];
  }

  async function actualizarOrden() {
    guardando = true;
    try {
      // 1. Actualizar Cabecera
      await pb.collection('ordenes_servicio').update(orderId, ord);
      
      // 2. Sincronizar Items (Borrar y Re-crear para simplificar)
      const existingItems = await pb.collection('items_orden_servicio').getFullList({ filter: `orden_servicio = "${orderId}"` });
      for (const ei of existingItems) {
        await pb.collection('items_orden_servicio').delete(ei.id);
      }
      
      const promesas = items.map(it => pb.collection('items_orden_servicio').create({
        ...it,
        id: undefined, // No usar el ID viejo del mapeo si existe
        orden_servicio: orderId
      }));
      await Promise.all(promesas);

      alert("Orden actualizada correctamente.");
      goto('/taller/ordenes');
    } catch (e) {
      alert("Error: " + e.message);
    } finally {
      guardando = false;
    }
  }

  function fmt(v) { return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(v); }

  onMount(init);
</script>

<div class="page-container">
  {#if loading}
    <div class="loader">Cargando datos de la orden...</div>
  {:else}
    <div class="page-header">
      <div class="title-sec">
        <a href="/taller/ordenes" class="back">← Volver al Monitor</a>
        <h1>Editar Orden #{ord.numero_orden.toString().slice(-6)}</h1>
        <p>Actualizando servicio para placa: <strong>{vehiculo?.placa || '...'}</strong></p>
      </div>
      <div class="actions">
        <button class="btn btn-primary" on:click={actualizarOrden} disabled={guardando}>
          {guardando ? 'Guardando cambios...' : '💾 Guardar Cambios'}
        </button>
      </div>
    </div>

    <div class="layout mt-6">
      <div class="col-main">
        <div class="card info-grid">
          <div class="form-group">
            <label>Técnico Responsable</label>
            <select bind:value={ord.nombre_tecnico} class="modern-select">
              {#each tecnicos as t}
                <option value={t.id}>{t.nombre_tecnico}</option>
              {/each}
            </select>
          </div>
          <div class="form-group">
            <label>Estado del Trabajo</label>
            <select bind:value={ord.estado} class="modern-select highlight">
              <option value="Abierta">Abierta (Ingresada)</option>
              <option value="En Proceso">En Proceso (Trabajando)</option>
              <option value="Lista para Entrega">Lista para Entrega (Finalizada)</option>
              <option value="Facturada" disabled>Facturada (Cerrada)</option>
              <option value="Cancelada">❌ Cancelada / Anulada</option>
            </select>
          </div>
          <div class="form-group">
            <label>Fecha Ingreso</label>
            <input type="datetime-local" bind:value={ord.fecha_ingreso} class="modern-input" />
          </div>
          <div class="form-group">
            <label>Kilometraje Ingreso</label>
            <input type="number" bind:value={ord.kilometraje_ingreso} class="modern-input" />
          </div>

          <div class="form-group col-full">
            <label>Diagnóstico / Reporte Técnico</label>
            <textarea bind:value={ord.diagnostico_inicial} rows="4" class="modern-input" placeholder="Describa el trabajo realizado y estado técnico..."></textarea>
          </div>
        </div>

        <!-- ITEMS AREA -->
        <div class="card mt-4">
          <div class="card-header">
            <h3>📦 Repuestos y Mano de Obra</h3>
            <div class="search-wrap">
              <input 
                type="text" 
                placeholder="🔍 Añadir más repuestos..." 
                bind:value={busquedaProd} 
                on:input={filtrarProd}
                on:focus={() => showProdSearch = true}
                class="search-mini"
              />
              {#if showProdSearch && prodsFiltrados.length > 0}
                <div class="p-drop">
                  {#each prodsFiltrados as p}
                    <button on:click={() => agregarItem('Repuesto', p)}>{p.nombre} ({fmt(p.precio_unitario)})</button>
                  {/each}
                </div>
              {/if}
              <button class="btn btn-secondary btn-sm" on:click={() => agregarItem('Mano de Obra')}>+ Añadir Mano Obra</button>
            </div>
          </div>
          
          <table class="items-table">
            <thead>
              <tr>
                <th>Tipo</th>
                <th>Descripción</th>
                <th class="text-center">Cant.</th>
                <th class="text-right">Unitario</th>
                <th class="text-right">Total</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {#each items as item, idx}
                <tr>
                  <td><span class="badge {item.tipo === 'Repuesto' ? 'blue' : 'orange'}">{item.tipo}</span></td>
                  <td><input type="text" bind:value={item.descripcion_servicio} class="table-input" /></td>
                  <td><input type="number" bind:value={item.cantidad} on:input={() => recalcularTotal(idx)} class="table-input text-center" /></td>
                  <td><input type="number" bind:value={item.valor_unitario} on:input={() => recalcularTotal(idx)} class="table-input text-right" /></td>
                  <td class="text-right"><strong>{fmt(item.valor_total)}</strong></td>
                  <td class="text-center">
                    <button class="btn-del" on:click={() => items = items.filter((_, i) => i !== idx)}>✕</button>
                  </td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      </div>

      <div class="col-side">
        <div class="card summary-v">
          <div class="v-placa">{vehiculo?.placa}</div>
          <div class="v-info">
            <h4>{vehiculo?.expand?.marca?.nombre_marca} {vehiculo?.linea_modelo}</h4>
            <p><strong>Dueño:</strong> {vehiculo?.expand?.cliente?.nombre_razon_social}</p>
          </div>
          <hr/>
          <div class="totals-area">
            <div class="t-row"><span>Total O.S:</span> <strong>{fmt(items.reduce((s, i) => s + i.valor_total, 0))}</strong></div>
          </div>
        </div>
      </div>
    </div>
  {/if}
</div>

<style>
  .page-container { max-width: 1300px; margin: 0 auto; padding: 20px; }
  .back { font-size: 0.85rem; color: #3b82f6; text-decoration: none; font-weight: 700; margin-bottom: 5px; display: block; }
  .page-header { display: flex; justify-content: space-between; align-items: start; }
  .page-header h1 { margin: 0; font-size: 1.8rem; font-weight: 900; color: #1e293b; }
  
  .layout { display: grid; grid-template-columns: 1fr 320px; gap: 24px; }
  .card { background: white; border-radius: 12px; border: 1px solid #e2e8f0; padding: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
  
  .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .col-full { grid-column: 1 / -1; }
  
  .form-group label { display: block; font-size: 0.75rem; font-weight: 800; text-transform: uppercase; color: #64748b; margin-bottom: 6px; }
  .modern-input, .modern-select { width: 100%; padding: 10px 14px; border-radius: 8px; border: 1px solid #cbd5e1; font-size: 0.95rem; }
  .modern-select.highlight { border-color: #2563eb; border-width: 2px; }

  .card-header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #f1f5f9; padding-bottom: 15px; margin-bottom: 15px; }
  .card-header h3 { margin: 0; font-size: 1rem; font-weight: 800; color: #1e293b; }
  
  .search-wrap { display: flex; gap: 10px; position: relative; }
  .search-mini { padding: 6px 12px; border-radius: 8px; border: 1px solid #cbd5e1; font-size: 0.85rem; width: 220px; }
  .p-drop { position: absolute; top: 100%; left: 0; background: white; border: 1px solid #e2e8f0; border-radius: 8px; width: 300px; z-index: 50; box-shadow: 0 10px 20px rgba(0,0,0,0.1); }
  .p-drop button { width: 100%; padding: 10px; text-align: left; border: none; background: none; border-bottom: 1px solid #f1f5f9; cursor: pointer; }
  .p-drop button:hover { background: #eff6ff; }

  .items-table { width: 100%; border-collapse: collapse; font-size: 0.88rem; }
  .items-table th { padding: 8px; font-size: 0.7rem; font-weight: 800; text-transform: uppercase; color: #64748b; border-bottom: 2px solid #f1f5f9; text-align: left; }
  .items-table td { padding: 8px; border-bottom: 1px solid #f1f5f9; }
  .table-input { width: 100%; padding: 6px; border: 1px solid transparent; border-radius: 4px; font-size: 0.88rem; }
  .table-input:focus { border-color: #3b82f6; background: #f8fafc; outline: none; }
  
  .badge { padding: 2px 8px; border-radius: 99px; font-size: 0.65rem; font-weight: 800; text-transform: uppercase; }
  .badge.blue { background: #dbeafe; color: #1e40af; }
  .badge.orange { background: #ffedd5; color: #9a3412; }

  .summary-v { text-align: center; }
  .v-placa { background: #fde047; border: 2px solid #ca8a04; border-radius: 6px; padding: 10px; font-weight: 900; font-size: 1.5rem; display: inline-block; margin-bottom: 15px; font-family: monospace; }
  .v-info h4 { margin: 0; font-size: 1.1rem; font-weight: 800; color: #1e293b; }
  .v-info p { margin: 5px 0; font-size: 0.85rem; color: #64748b; }
  
  .totals-area { padding-top: 15px; }
  .t-row { display: flex; justify-content: space-between; font-size: 1.1rem; font-weight: 800; }
  .t-row strong { color: #2563eb; }

  .btn { padding: 10px 20px; border-radius: 8px; font-weight: 800; cursor: pointer; border: none; transition: 0.2s; }
  .btn-primary { background: #2563eb; color: white; }
  .btn-secondary { background: #f1f5f9; color: #475569; }
  .btn-sm { padding: 6px 12px; font-size: 0.8rem; }
  .btn-del { color: #94a3b8; background: none; border: none; cursor: pointer; font-size: 1.1rem; }
  .btn-del:hover { color: #ef4444; }

  .text-right { text-align: right; }
  .text-center { text-align: center; }
  .loader { padding: 50px; text-align: center; font-weight: 700; color: #64748b; }
</style>
