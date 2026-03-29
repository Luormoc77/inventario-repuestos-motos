<!-- src/routes/cotizacion/+page.svelte -->
<script>
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import PocketBase from 'pocketbase';
  import { fade, fly } from 'svelte/transition';

  export const ssr = false;

  const pb = new PocketBase('http://127.0.0.1:8090');

  let showModalNuevoCliente = false;
  let showSuccess = false;
  let vendedores = [];
  let sedes      = [];
  let listaEntidades  = [];
  let listaProductos = [];
  let items = [];
  
  let form = {
    numero_cotizacion: '......',
    fecha: new Date().toISOString().split('T')[0],
    forma_pago: 'Contado',
    vendedor: '',
    sede: 'Principal',
    entidad_id: '',
    nombre_cliente: '',
    nit_cliente: '',
    observaciones: '',
    direccion_envio: '',
    ciudad: 'Medellín',
    descuento_global: 0
  };

  const formDefaultCliente = {
    numero_identificacion: '',
    digito_verificacion: '',
    clase_identificacion: 'NIT',
    nombre_razon_social: '',
    tipo: 'Cliente',
    regimen_tributario: 'Común',
    direccion: '',
    telefono: '',
    correo_electronico: '',
    ciudad: 'Medellín',
    gran_contribuyente: false,
    auto_retenedor: false,
    retiene_iva: false,
    retiene_ica: false,
    retener_siempre: false
  };
  let nuevoCliente = { ...formDefaultCliente };

  let busquedaCliente = '';
  let entidadesFiltradas = [];
  let showEntidadSearch = false;

  let busquedaProd = '';
  let prodsFiltrados = [];
  let showProdSearch = false;

  let guardando = false;
  let consecutivoDoc = null;
  let consecutivoSiguienteNum = 1;

  function fmt(v) { return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(v); }

  $: sumSubtotalBruto = items.reduce((s, i) => s + (i.valor_unitario * i.cantidad), 0);
  $: sumDescuentosItems = items.reduce((s, i) => {
    const descP = (i.valor_unitario * i.cantidad * (i.descuento_p / 100));
    const descV = Number(i.descuento_v) || 0;
    return s + descP + descV;
  }, 0);

  $: subtotalNeto = sumSubtotalBruto - sumDescuentosItems;
  
  // ✅ IVA ítem por ítem según ficha del producto
  $: totalIva = items.reduce((acc, it) => {
    const netoItem = (it.valor_unitario * it.cantidad) - (it.valor_unitario * it.cantidad * it.descuento_p / 100) - (Number(it.descuento_v) || 0);
    return acc + (netoItem * (it.porcentaje_iva / 100));
  }, 0);

  $: totalFinal = (subtotalNeto + totalIva) - Number(form.descuento_global);

  onMount(async () => {
    try {
      const [vRes, sRes, eRes, pRes, lastCot] = await Promise.all([
        pb.collection('vendedores').getFullList({ sort: 'nombre_vendedor' }),
        pb.collection('sedes').getFullList({ sort: 'nombre' }),
        pb.collection('entidades').getFullList({ sort: 'nombre_razon_social', filter: 'activo != false' }),
        pb.collection('productos').getFullList({ filter: 'activo != false' }),
        pb.collection('cotizaciones').getList(1, 1, { sort: '-numero_cotizacion' })
      ]);
      vendedores = vRes; sedes = sRes; listaEntidades = eRes; listaProductos = pRes;
      
      try {
        const resCons = await pb.collection('consecutivos').getFirstListItem('tipo_documento="Cotizacion" && estado_consecutivo="Activo"');
        consecutivoDoc = resCons;
        consecutivoSiguienteNum = (resCons.consecutivo_actual || 0) + 1;
        form.numero_cotizacion = (resCons.prefijo_documento || 'COT-') + String(consecutivoSiguienteNum).padStart(6, '0');
      } catch (e) {
        let nextNum = 1; 
        if (lastCot.items.length > 0) {
          const lastNumStr = lastCot.items[0].numero_cotizacion.replace('COT-', '');
          if (!isNaN(lastNumStr)) nextNum = parseInt(lastNumStr) + 1;
        }
        form.numero_cotizacion = 'COT-' + String(nextNum).padStart(6, '0');
      }
    } catch (e) { console.warn(e); }
  });

  function handleOpenNuevoCliente() {
    const q = busquedaCliente.trim();
    nuevoCliente = { ...formDefaultCliente };
    if (q && !isNaN(q)) nuevoCliente.numero_identificacion = q;
    showModalNuevoCliente = true;
  }

  function seleccionarCliente(e) {
    form.entidad_id = e.id; form.nombre_cliente = e.nombre_razon_social; form.nit_cliente = e.numero_identificacion;
    busquedaCliente = e.nombre_razon_social; showEntidadSearch = false; form.direccion_envio = e.direccion || ''; form.ciudad = e.ciudad || 'Medellín';
  }

  function agregarProducto(p) {
    const precio = Number(p.precio_unitario || 0);
    const ivaProd = Number(p.porcentaje_iva || 0);
    items = [...items, { 
      producto_id: p.id, 
      nombre: p.nombre, 
      referencia: p.referencia || 'N/A', 
      cantidad: 1, 
      valor_unitario: precio, 
      porcentaje_iva: ivaProd,
      descuento_p: 0,
      descuento_v: 0
    }];
    busquedaProd = ''; showProdSearch = false;
  }

  function calcularDV() {
    const nit = nuevoCliente.numero_identificacion;
    if (!nit || isNaN(nit)) return;
    const vpri = [3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71];
    let x = 0; let y = 0; let z = String(nit).length;
    for (let i = 0; i < z; i++) { y = parseInt(String(nit).charAt(z - 1 - i)); x += (y * vpri[i]); }
    y = x % 11; nuevoCliente.digito_verificacion = y > 1 ? 11 - y : y;
  }

  async function registrarNuevoCliente() {
    if (!nuevoCliente.nombre_razon_social || !nuevoCliente.numero_identificacion || !nuevoCliente.telefono) {
      alert('⚠️ Nombre, Identificación y Teléfono son obligatorios.'); return;
    }
    try {
      const created = await pb.collection('entidades').create({ ...nuevoCliente, activo: true });
      listaEntidades = [created, ...listaEntidades]; seleccionarCliente(created); showModalNuevoCliente = false;
    } catch (e) { alert('Error: ' + e.message); }
  }

  async function guardarCotizacion() {
    if (!form.nombre_cliente || items.length === 0) return alert("Seleccione cliente e ítems.");
    guardando = true;
    try {
      if (consecutivoDoc) {
        try {
          const resCons = await pb.collection('consecutivos').getFirstListItem('tipo_documento="Cotizacion" && estado_consecutivo="Activo"', { requestKey: null });
          consecutivoSiguienteNum = (resCons.consecutivo_actual || 0) + 1;
          form.numero_cotizacion = (resCons.prefijo_documento || 'COT-') + String(consecutivoSiguienteNum).padStart(6, '0');
          consecutivoDoc = resCons;
        } catch(e) {}
      }

      // En cotizaciones, la estructura existente es un registro por ítem
      const promesas = items.map(it => {
        // Cálculo de prorrateo local para el valor_total final persistido
        const item_bruto = (it.cantidad * it.valor_unitario);
        const item_neto  = item_bruto - (item_bruto * it.descuento_p/100) - (Number(it.descuento_v) || 0);
        const ratio_global = Number(form.descuento_global) / (items.length || 1);

        return pb.collection('cotizaciones').create({
          numero_cotizacion: form.numero_cotizacion,
          fecha: form.fecha,
          nit_cliente: Number(form.nit_cliente) || 0,
          nombre_cliente: form.nombre_cliente,
          codigo_vendedor: form.vendedor,
          sede: form.sede,
          direccion_envio: form.direccion_envio,
          forma_pago: form.forma_pago,
          producto: it.producto_id,
          cantidad: it.cantidad,
          valor_unitario: it.valor_unitario,
          porcentaje_iva: it.porcentaje_iva,
          descuento_p: it.descuento_p,
          descuento_v: it.descuento_v,
          valor_total: (item_neto * (1 + it.porcentaje_iva/100)) - ratio_global,
          observaciones: form.observaciones
        });
      });
      await Promise.all(promesas);

      if (consecutivoDoc) {
        await pb.collection('consecutivos').update(consecutivoDoc.id, { consecutivo_actual: consecutivoSiguienteNum }, { requestKey: null });
      }

      showSuccess = true; setTimeout(() => goto('/cotizacion/historial'), 2500);
    } catch (e) { alert(e.message); } finally { guardando = false; }
  }
</script>

<div class="page-container" on:click={() => { showEntidadSearch = false; showProdSearch = false; }}>
  <!-- BANNER UNIFICADO (ESTILO FACTURA) -->
  <div class="header-banner purple-theme">
    <div class="banner-inner">
      <div class="title-group">
        <div class="icon-box">📄</div>
        <div><h1>Nueva Cotización</h1><p>4AK MOTOS - Comercial & Cotizaciones</p></div>
      </div>
      <button class="btn-premium-registrar" on:click={guardarCotizacion} disabled={guardando}>
        {guardando ? '🚀 Procesando...' : '💾 Registrar Documento'}
      </button>
    </div>
  </div>

  <div class="main-layout">
    <div class="form-column">
      <div class="card mb-3 secondary-purple">
        <div class="card-hdr">DATOS DEL DOCUMENTO</div>
        <div class="grid-3">
          <div class="field"><label>N° Cotización</label><input type="text" bind:value={form.numero_cotizacion} class="doc-num" readonly /></div>
          <div class="field"><label>Fecha</label><input type="date" bind:value={form.fecha} /></div>
          <div class="field"><label>Sede</label><select bind:value={form.sede}>{#each sedes as s}<option value={s.nombre}>{s.nombre}</option>{/each}</select></div>
        </div>
      </div>

      <div class="card mb-3">
        <div class="card-hdr">IDENTIFICACIÓN DEL CLIENTE <button class="btn-new-client" on:click|stopPropagation={handleOpenNuevoCliente}>+ Nuevo Cliente</button></div>
        <div class="grid-2">
          <div class="field relative"><label>Nombre o Identificación</label><input type="text" bind:value={busquedaCliente} on:input={() => { const q = busquedaCliente.toLowerCase().trim(); entidadesFiltradas = listaEntidades.filter(e => e.nombre_razon_social.toLowerCase().includes(q) || String(e.numero_identificacion).includes(q)).slice(0,8); showEntidadSearch = true; }} on:click|stopPropagation placeholder="🔍 Buscar cliente..." class="search-input" />
            {#if showEntidadSearch}<div class="drop-p" transition:fade>{#each entidadesFiltradas as e}<button class="drop-item" on:click={() => seleccionarCliente(e)}><strong>{e.nombre_razon_social}</strong><span>{e.numero_identificacion}</span></button>{/each}</div>{/if}
          </div>
          <div class="field"><label>NIT / CC (Protegido)</label><input type="text" value={form.nit_cliente} readonly class="readonly" /></div>
          <div class="field"><label>Dirección</label><input type="text" bind:value={form.direccion_envio} /></div>
          <div class="field"><label>Ciudad</label><input type="text" bind:value={form.ciudad} /></div>
        </div>
      </div>

      <div class="card">
        <div class="card-hdr">PRODUCTOS Y SERVICIOS</div>
        <div class="relative mb-3"><input type="text" bind:value={busquedaProd} on:input={() => { prodsFiltrados = listaProductos.filter(p => p.nombre.toLowerCase().includes(busquedaProd.toLowerCase()) || (p.referencia || '').toLowerCase().includes(busquedaProd.toLowerCase())).slice(0,10); showProdSearch=true; }} on:click|stopPropagation placeholder="🔍 Buscar repuestos..." class="search-input" />
            {#if showProdSearch}<div class="drop-p" transition:fade>{#each prodsFiltrados as p}<button class="drop-item" on:click={() => agregarProducto(p)}><strong>{p.nombre}</strong><div class="price-tag">${fmt(p.precio_unitario || 0)}</div></button>{/each}</div>{/if}
        </div>
        <table class="grid-table">
          <thead>
            <tr>
              <th style="width: 15%;">REF</th><th style="width: 30%;">DESCRIPCIÓN</th><th class="txt-center" style="width: 10%;">CANT.</th><th class="txt-right" style="width: 12%;">P. UNIT.</th>
              <th class="txt-center" style="width: 8%;">DESC %</th><th class="txt-center" style="width: 12%;">DESC ($)</th><th class="txt-right" style="width: 12%;">TOTAL</th><th style="width: 3%;"></th>
            </tr>
          </thead>
          <tbody>
            {#each items as it, idx}
              <tr>
                <td><span class="ref-badge">{it.referencia}</span></td>
                <td><strong>{it.nombre}</strong></td>
                <td class="txt-center"><input type="number" bind:value={it.cantidad} class="qty-f txt-center" /></td>
                <td class="txt-right font-900">{fmt(it.valor_unitario)}</td>
                <td class="txt-center"><input type="number" bind:value={it.descuento_p} class="desc-f txt-center" /></td>
                <td class="txt-center"><input type="number" bind:value={it.descuento_v} class="desc-f txt-right" style="width: 80px;" /></td>
                <td class="txt-right font-black">{fmt((it.valor_unitario * it.cantidad) - (it.valor_unitario * it.cantidad * it.descuento_p/100) - (Number(it.descuento_v) || 0))}</td>
                <td><button class="btn-del" on:click={() => items = items.filter((_, i) => i !== idx)}>✕</button></td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </div>

    <!-- SIDEBAR PREMIUM (ESTILO FACTURA) -->
    <div class="sidebar">
      <div id="sidebar-premium-container" class="sticky">
        <h2 class="p-ls-hdr">RESUMEN DE LIQUIDACIÓN</h2>
        
        <div class="p-ls-body">
          <div class="p-ls-field">
            <label>Vendedor</label>
            <select bind:value={form.vendedor}><option value="">Seleccione...</option>{#each vendedores as v}<option value={v.codigo_vendedor}>{v.nombre_vendedor}</option>{/each}</select>
          </div>
          <div class="p-ls-field">
            <label>Forma de Pago</label>
            <select bind:value={form.forma_pago}><option>Contado</option><option>Crédito</option></select>
          </div>
          <div class="p-ls-field">
            <label>% IVA (Automático)</label>
            <div class="p-ls-green-box">Sincronizado con Productos ✅</div>
          </div>

          <div class="p-ls-divider"></div>
          <div class="p-ls-row"><span>Subtotal:</span><span class="p-ls-val">{fmt(sumSubtotalBruto)}</span></div>
          <div class="p-ls-row p-ls-red"><span>Desc. Global ($):</span><input type="number" bind:value={form.descuento_global} class="p-ls-pill" /></div>
          <div class="p-ls-row"><span>IVA Estimado:</span><span class="p-ls-val">{fmt(totalIva)}</span></div>

          <div class="p-ls-total-box">
             <div class="p-ls-total-lbl">TOTAL COTIZACIÓN</div>
             <div class="p-ls-total-val">{fmt(totalFinal)}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- MODAL PREMIUM RESTAURADO -->
{#if showModalNuevoCliente}
  <div class="m-overlay-v2" on:click={() => showModalNuevoCliente = false}>
    <div id="modal-premium" on:click|stopPropagation transition:fly={{ y: 20, duration: 300 }}>
      <div class="p-sect">
        <h3 class="p-dot-title"><span></span> DATOS DEL NUEVO CLIENTE</h3>
        <div class="p-grid-top">
          <div class="p-field"><label>Tipo Identificación</label><select bind:value={nuevoCliente.clase_identificacion}><option>NIT</option><option>CC</option></select></div>
          <div class="p-field"><label>Número *</label><input type="number" bind:value={nuevoCliente.numero_identificacion} on:input={calcularDV} placeholder="Ej: 123456789" /></div>
          <div class="p-field p-dv-box"><label>Dígito de Verificación</label><input type="text" value={nuevoCliente.digito_verificacion} readonly placeholder="0-9" /></div>
        </div>
      </div>
      <div class="p-sect">
        <h3 class="p-dot-title"><span></span> DATOS GENERALES</h3>
        <div class="p-field full"><label>Nombre / Razón Social *</label><input type="text" bind:value={nuevoCliente.nombre_razon_social} /></div>
        <div class="p-grid-2">
          <div class="p-field"><label>Tipo</label><select bind:value={nuevoCliente.tipo}><option>Cliente</option><option>Proveedor</option></select></div>
          <div class="p-field"><label>Régimen Tributario</label><select bind:value={nuevoCliente.regimen_tributario}><option>Común</option><option>Simplificado</option></select></div>
        </div>
      </div>
      <div class="p-sect">
        <h3 class="p-dot-title"><span></span> CONTACTO & UBICACIÓN</h3>
        <div class="p-field full"><label>Dirección *</label><input type="text" bind:value={nuevoCliente.direccion} /></div>
        <div class="p-grid-2">
          <div class="p-field"><label>Ciudad *</label><input type="text" bind:value={nuevoCliente.ciudad} /></div>
          <div class="p-field"><label>Teléfono *</label><input type="text" bind:value={nuevoCliente.telefono} placeholder="Ej: 3001234567" /></div>
        </div>
        <div class="p-field full"><label>Correo Electrónico *</label><input type="email" bind:value={nuevoCliente.correo_electronico} placeholder="ejemplo@correo.com" /></div>
      </div>
      <div class="p-sect">
        <h3 class="p-dot-title"><span></span> CONFIGURACIÓN TRIBUTARIA</h3>
        <div class="p-pills-container">
          <label class="p-check-card"><input type="checkbox" bind:checked={nuevoCliente.gran_contribuyente} /> Gran Contribuyente</label>
          <label class="p-check-card"><input type="checkbox" bind:checked={nuevoCliente.auto_retenedor} /> Auto-retenedor</label>
          <label class="p-check-card"><input type="checkbox" bind:checked={nuevoCliente.retiene_iva} /> Retiene IVA</label>
          <label class="p-check-card"><input type="checkbox" bind:checked={nuevoCliente.retiene_ica} /> Retiene ICA</label>
        </div>
      </div>
      <div class="p-footer-actions">
        <button class="p-btn-ghost" on:click={() => showModalNuevoCliente = false}>Cancelar</button>
        <button class="p-btn-action" on:click={registrarNuevoCliente}>Crear Cliente</button>
      </div>
    </div>
  </div>
{/if}

{#if showSuccess}<div class="overlay-p fade-in"><div class="card-success">✅ ¡Cotización Registrada!</div></div>{/if}

<style>
  :global(:root) { --p: #7c3aed; --p-soft: #f5f3ff; --p-border: #ddd6fe; }
  .page-container { max-width: 1400px; margin: 0 auto; padding: 25px; background: #f8fafc; min-height: 100vh; }
  .header-banner { background: var(--p) !important; border-radius: 20px; padding: 12px 30px; color: white; margin-bottom: 20px; }
  .banner-inner { display: flex; justify-content: space-between; align-items: center; }
  .title-group { display: flex; gap: 12px; align-items: center; }
  .icon-box { background: rgba(255,255,255,0.2); width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 1.3rem; }
  
  .main-layout { display: grid; grid-template-columns: 1fr 380px; gap: 20px; }
  .card { background: white; border-radius: 24px; padding: 20px; border: 1.5px solid #e2e8f0; }
  .secondary-purple { border-color: var(--p-border); background: var(--p-soft); }
  .card-hdr { font-size: 0.8rem; font-weight: 950; color: #64748b; margin-bottom: 15px; border-bottom: 1px solid #f1f5f9; padding-bottom: 8px; display: flex; justify-content: space-between; align-items: center; }

  .relative { position: relative; }
  .search-input { width: 100%; border: 2.5px solid var(--p) !important; background: var(--p-soft); padding: 12px; border-radius: 12px; font-weight: 700; height: 45px; }
  .drop-p { position: absolute; top: 100%; left: 0; right: 0; background: white; border: 2.1px solid var(--p); border-radius: 15px; z-index: 1000; overflow: hidden; box-shadow: 0 10px 20px rgba(0,0,0,0.1); }
  .drop-item { width: 100%; padding: 10px 15px; text-align: left; background: none; border: none; border-bottom: 1px solid #f1f5f9; font-weight: 800; cursor: pointer; display: flex; justify-content: space-between; }
  .price-tag { background: var(--p); color: white; padding: 4px 8px; border-radius: 8px; font-size: 0.8rem; }
  .btn-new-client { background: var(--p-soft); border: 2px solid var(--p-border); color: var(--p); font-size: 0.75rem; padding: 6px 15px; border-radius: 10px; cursor: pointer; font-weight: 950; }
  
  .grid-table { width: 100%; border-collapse: collapse; }
  .grid-table th { padding: 10px; font-size: 0.65rem; font-weight: 950; color: #94a3b8; border-bottom: 2px solid #f8fafc; text-transform: uppercase; }
  .grid-table td { padding: 10px; border-bottom: 1px solid #f8fafc; font-size: 0.9rem; }
  .grid-table th.txt-center, .grid-table td.txt-center { text-align: center; }
  .grid-table th.txt-right, .grid-table td.txt-right { text-align: right; }
  
  .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 15px; }
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }
  .field label { font-size: 0.75rem; font-weight: 800; color: #94a3b8; margin-bottom: 4px; display: block; }
  input, select { padding: 9px; border-radius: 10px; border: 1.5px solid #f1f5f9; background: #f8fafc; font-weight: 700; width: 100%; box-sizing: border-box; }

  /* --- SIDEBAR PREMIUM (ESTILO FACTURA) --- */
  #sidebar-premium-container { background: white; border-radius: 35px; padding: 25px; border: 1.5px solid #e2e8f0; box-shadow: 0 15px 35px rgba(0,0,0,0.05); }
  .p-ls-hdr { font-size: 0.85rem; font-weight: 950; color: #64748b; margin-bottom: 12px; border-bottom: 1.5px solid #f1f5f9; padding-bottom: 10px; }
  .p-ls-body { display: flex; flex-direction: column; gap: 12px; }
  .p-ls-field { display: flex; flex-direction: column; gap: 5px; }
  .p-ls-field label { font-size: 0.75rem; font-weight: 900; color: #94a3b8; }
  .p-ls-field select { background: #f8fafc !important; border: 2px solid #f1f5f9 !important; padding: 10px !important; font-weight: 900 !important; font-size: 1rem !important; }
  .p-ls-divider { height: 1.5px; background: #f1f5f9; margin: 5px 0; }
  .p-ls-row { display: flex; justify-content: space-between; align-items: center; color: #64748b; font-weight: 900; }
  .p-ls-val { color: #1e293b; font-weight: 950; font-size: 1.05rem; }
  .p-ls-red span { color: #ee5d5d; font-weight: 950; }
  .p-ls-pill { width: 100px !important; text-align: right; background: #fff8f8 !important; border-color: #fee2e2 !important; padding: 5px 12px !important; border-radius: 20px !important; height: 35px !important; }
  .p-ls-total-box { background: #ee5d5d; border-radius: 25px; padding: 18px; color: white; text-align: center; box-shadow: 0 10px 20px rgba(238,93,93,0.3); margin-top: 8px; }
  .p-ls-total-lbl { font-size: 0.72rem; font-weight: 950; opacity: 0.9; }
  .p-ls-total-val { font-size: 2rem; font-weight: 950; }
  .p-ls-green-box { background: #e6f9f1; border: 1.5px solid #c1f0d8; color: #065f46; padding: 10px; border-radius: 10px; font-weight: 950; font-size: 0.85rem; text-align: center; }

  /* --- MODAL RESTAURADO --- */
  .m-overlay-v2 { position: fixed; inset: 0; background: rgba(15,22,43,0.7); display: flex; align-items: center; justify-content: center; z-index: 10000; backdrop-filter: blur(8px); }
  #modal-premium { background: var(--p-soft); width: 95%; max-width: 600px; border-radius: 35px; padding: 25px; border: 3px solid white; box-shadow: 0 40px 80px rgba(0,0,0,0.4); max-height: 94vh; overflow-y: auto; }
  #modal-premium .p-sect { margin-bottom: 12px; }
  #modal-premium .p-dot-title { font-size: 0.82rem; font-weight: 950; color: var(--p); display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
  #modal-premium .p-dot-title span { width: 8px; height: 8px; background: var(--p); border-radius: 50%; display: block; }
  #modal-premium .p-grid-top { display: grid; grid-template-columns: 1fr 1fr 100px; gap: 12px; }
  #modal-premium .p-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  #modal-premium .p-field { display: flex; flex-direction: column; gap: 4px; margin-bottom: 8px; }
  #modal-premium .p-field label { font-size: 0.8rem; font-weight: 900; color: #475569; }
  #modal-premium input, #modal-premium select { padding: 9px !important; border-radius: 12px !important; border: 2.1px solid #e2e8f0 !important; background: white !important; font-weight: 800 !important; }
  #modal-premium .p-pills-container { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 8px; }
  #modal-premium .p-check-card { background: white; padding: 6px 10px; border-radius: 10px; display: flex; align-items: center; gap: 8px; font-size: 0.7rem; font-weight: 900; color: #475569; cursor: pointer; border: 1.5px solid transparent; }
  #modal-premium .p-footer-actions { display: flex; justify-content: flex-end; align-items: center; gap: 20px; margin-top: 25px; border-top: 1.5px solid #e2e8f0; padding-top: 15px; }
  #modal-premium .p-btn-ghost { background: transparent; border: none; color: #64748b; font-weight: 950; cursor: pointer; font-size: 1rem; }
  #modal-premium .p-btn-action { background: var(--p); color: white; border: none; padding: 12px 40px; border-radius: 15px; font-weight: 950; font-size: 0.9rem; cursor: pointer; box-shadow: 0 8px 20px rgba(124,58,237,0.25); }
  
  .font-900 { font-weight: 900; }
  .font-black { font-weight: 950; color: #1e3a8a; }
  .btn-premium-registrar { background: linear-gradient(135deg, #7c3aed, #5b21b6); color: white; padding: 12px 28px; border-radius: 15px; border: none; font-weight: 950; cursor: pointer; box-shadow: 0 6px 15px rgba(124,58,237,0.3); transition: all 0.2s; font-size: 0.95rem; }
  .btn-premium-registrar:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(124,58,237,0.4); }
  .btn-del { color: #ef4444; background: #fef2f2; border: none; width: 30px; height: 30px; border-radius: 8px; cursor: pointer; }
  .ref-badge { background: var(--p-soft); color: var(--p); padding: 4px 8px; border-radius: 8px; font-weight: 950; font-family: monospace; font-size: 0.75rem; }
  .qty-f { width: 45px; border: 1.5px solid #e2e8f0; border-radius: 8px; padding: 5px; font-weight: 800; }
  .desc-f { border: 1.5px solid #fecaca; background: #fff5f5; color: #ef4444; border-radius: 8px; padding: 5px; font-weight: 800; width: 45px; }

  /* OVERLAYS */
  .overlay-p { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 10000; }
  .card-success { background: white; padding: 40px; border-radius: 30px; font-size: 1.5rem; font-weight: 900; color: #10b981; box-shadow: 0 20px 50px rgba(0,0,0,0.2); }
</style>