<!-- src/routes/inventario/entradas/+page.svelte -->
<script>
  import { onMount } from 'svelte';
  import PocketBase from 'pocketbase';
  import { goto } from '$app/navigation';
  import { fade, fly } from 'svelte/transition';

  const pb = new PocketBase('http://127.0.0.1:8090');

  let loading = false;
  let guardando = false;
  let showSuccess = false;
  let numeroCreado = '';

  let productosDB = [];
  let busquedaProd = '';
  let prodsFiltrados = [];
  let showProdSearch = false;

  let proveedoresDB = [];
  let busquedaProv = '';
  let provsFiltrados = [];
  let showProvSearch = false;

  let showModalNuevoProveedor = false;
  let showModalNuevoProducto = false;
  let consecutivoDoc = null;

  const formDefaultProveedor = {
    numero_identificacion: '',
    digito_verificacion: '',
    clase_identificacion: 'NIT',
    nombre_razon_social: '',
    tipo: 'Proveedor',
    regimen_tributario: 'Común',
    direccion: '',
    telefono: '',
    correo_electronico: '',
    ciudad: 'Medellín',
    gran_contribuyente: false,
    auto_retenedor: false,
    retiene_iva: false,
    retiene_ica: false
  };
  let nuevoProveedor = { ...formDefaultProveedor };

  function calcularDVProv() {
    const nit = nuevoProveedor.numero_identificacion;
    if (!nit || isNaN(nit)) return;
    const vpri = [3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71];
    let x = 0; let y = 0; let z = String(nit).length;
    for (let i = 0; i < z; i++) { y = parseInt(String(nit).charAt(z - 1 - i)); x += (y * vpri[i]); }
    y = x % 11; nuevoProveedor.digito_verificacion = y > 1 ? 11 - y : y;
  }

  async function registrarNuevoProveedor() {
    if (!nuevoProveedor.nombre_razon_social || !nuevoProveedor.numero_identificacion) return alert('Datos obligatorios faltantes');
    guardando = true;
    try {
      const created = await pb.collection('entidades').create({ ...nuevoProveedor, activo: true });
      ent.nit_proveedor = String(created.numero_identificacion) + (created.digito_verificacion ? '-' + created.digito_verificacion : '');
      ent.nombre_proveedor = created.nombre_razon_social;
      proveedoresDB = [created, ...proveedoresDB];
      showModalNuevoProveedor = false;
      nuevoProveedor = { ...formDefaultProveedor };
    } catch(e) { alert(e.message); } finally { guardando = false; }
  }

  let categoriasLocales = ['Motor', 'Frenos', 'Suspensión', 'Transmisión', 'Eléctrico'];
  let marcasDisponibles = [];
  
  const formDefaultProducto = {
    nombre: '', descripcion: '', precio_unitario: 0, costo_unitario: 0, stock: 0, 
    categoria: '', marca: '', modelo_moto: '', referencia: '', imagen_url: '',
    porcentaje_iva: 19, activo: true
  };
  let nuevoProducto = { ...formDefaultProducto };

  async function registrarNuevoProducto() {
    if (!nuevoProducto.nombre || !nuevoProducto.costo_unitario) return alert('Nombre y costo de compra son obligatorios');
    guardando = true;
    try {
      const created = await pb.collection('productos').create(nuevoProducto);
      productosDB = [created, ...productosDB]; // update list
      agregarItem(created); // auto-fill to cart
      showModalNuevoProducto = false;
      nuevoProducto = { ...formDefaultProducto };
    } catch(e) { alert(e.message); } finally { guardando = false; }
  }

  const getLocalDatetime = () => {
    const d = new Date();
    const pad = n => n.toString().padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  };

  let ent = {
    numero_entrada: '......',
    tipo_documento: 'Factura',
    numero_documento: '',
    nit_proveedor: '',
    nombre_proveedor: '',
    motivo: 'Compra de proveedor',
    observaciones: '',
    fecha: getLocalDatetime(),
    usuario: 'Admin'
  };

  let items = [];

  async function init() {
    loading = true;
    try {
      try { marcasDisponibles = await pb.collection('marcas').getFullList({ sort: 'nombre_marca' }); } catch(err) { console.warn('Marcas error', err); }
      productosDB = await pb.collection('productos').getFullList({ filter: 'activo = true', sort: 'nombre' });
      proveedoresDB = await pb.collection('entidades').getFullList({ filter: "(tipo='Proveedor' || tipo='Ambos') && activo=true", sort: 'nombre_razon_social' });
      
      // Obtener consecutivo de la nueva tabla de PocketBase
      try {
        const resCons = await pb.collection('consecutivos').getFirstListItem('tipo_documento="Entrada" && estado_consecutivo="Activo"');
        consecutivoDoc = resCons;
        ent.numero_entrada = (resCons.consecutivo_actual || 0) + 1;
      } catch (e) {
        console.error("Error obteniendo consecutivo oficial:", e);
        // Fallback local por si la tabla no está configurada
        const result = await pb.collection('movimientos_inventario').getList(1, 1, { sort: '-created', filter: "tipo='Entrada'" });
        ent.numero_entrada = result.items.length > 0 ? (parseInt(result.items[0].numero_entrada) + 1) : 1;
      }

    } catch (e) { 
      console.error(e); 
    } finally { 
      loading = false; 
    }
  }

  $: {
    const q = busquedaProd.toLowerCase();
    prodsFiltrados = q ? productosDB.filter(p => String(p.nombre||'').toLowerCase().includes(q) || String(p.referencia||'').toLowerCase().includes(q)).slice(0, 8) : [];
  }

  $: {
    const q = busquedaProv.toLowerCase();
    provsFiltrados = q ? proveedoresDB.filter(p => String(p.nombre_razon_social||'').toLowerCase().includes(q) || String(p.numero_identificacion||'').toLowerCase().includes(q)).slice(0, 6) : [];
  }

  function seleccionarProveedor(p) {
    ent.nit_proveedor = String(p.numero_identificacion) + (p.digito_verificacion ? '-' + p.digito_verificacion : '');
    ent.nombre_proveedor = p.nombre_razon_social;
    busquedaProv = '';
    showProvSearch = false;
  }

  function agregarItem(p) {
    items = [...items, {
      producto: p.id,
      nombre: p.nombre,
      referencia: p.referencia || 'N/A',
      cantidad: 1,
      costo_unitario: p.costo_unitario || 0,
      porcentaje_iva: p.porcentaje_iva || 19,
      descuento_p: 0,
      descuento_v: 0,
      stock_actual: p.stock || 0
    }];
    busquedaProd = '';
    showProdSearch = false;
  }

  $: totalSubtotal = items.reduce((acc, it) => acc + (it.costo_unitario * it.cantidad), 0);
  
  $: totalDescuentos = items.reduce((acc, it) => {
    const descP = (it.costo_unitario * it.cantidad) * (it.descuento_p / 100);
    const descV = Number(it.descuento_v) || 0;
    return acc + descP + descV;
  }, 0);
  
  $: totalIva = items.reduce((acc, it) => {
    const base = (it.costo_unitario * it.cantidad) - ((it.costo_unitario * it.cantidad) * (it.descuento_p / 100)) - (Number(it.descuento_v) || 0);
    return acc + (base * (it.porcentaje_iva / 100));
  }, 0);

  $: granTotal = totalSubtotal - totalDescuentos + totalIva;

  async function registrarEntrada() {
    if (items.length === 0) return alert("⚠️ Agregue al menos un producto a la entrada.");
    if (!ent.numero_documento && ent.tipo_documento) return alert("⚠️ Ingrese el número del documento soporte.");
    if (!ent.nombre_proveedor) return alert("⚠️ Ingrese el nombre del proveedor.");

    guardando = true;
    try {
      for (const it of items) {
        const descP = (it.costo_unitario * it.cantidad) * (it.descuento_p / 100);
        const descV = Number(it.descuento_v) || 0;
        const subNeto = (it.costo_unitario * it.cantidad) - descP - descV;
        const ivaValue = subNeto * (it.porcentaje_iva / 100);
        const valTotal = subNeto + ivaValue;

        // Registrar movimiento
        await pb.collection('movimientos_inventario').create({
          numero_entrada: ent.numero_entrada,
          tipo: 'Entrada',
          producto: it.producto,
          cantidad: it.cantidad,
          costo_unitario: it.costo_unitario,
          descuento_p: it.descuento_p,
          descuento_v: it.descuento_v,
          porcentaje_iva: it.porcentaje_iva,
          valor_total: valTotal,
          nit_proveedor: ent.nit_proveedor,
          nombre_proveedor: ent.nombre_proveedor,
          tipo_documento: ent.tipo_documento,
          numero_documento: ent.numero_documento,
          motivo: ent.motivo,
          observaciones: ent.observaciones,
          fecha: ent.fecha + " 12:00:00.000Z", // Para compatibilidad
          usuario: ent.usuario
        }, { requestKey: null });

        // Actualizar stock y costo promedio ponderado
        const nuevoStock = it.stock_actual + it.cantidad;
        const costoTotalAntiguo = it.stock_actual * it.costo_unitario; // idealmente buscamos el producto original, pero esto aproxima
        // Usamos costo_unitario nuevo para simplificar, o se puede ponderar:
        const prodDb = productosDB.find(p => p.id === it.producto);
        const costoActualDb = prodDb ? (prodDb.costo_unitario || 0) : 0;
        const nuevoCostoPonderado = ((costoActualDb * it.stock_actual) + (subNeto)) / (nuevoStock > 0 ? nuevoStock : 1);

        await pb.collection('productos').update(it.producto, {
          stock: nuevoStock,
          costo_unitario: nuevoCostoPonderado
        }, { requestKey: null });
      }

      // 3. Actualizar el consecutivo oficial en la tabla centralizada
      if (consecutivoDoc) {
        await pb.collection('consecutivos').update(consecutivoDoc.id, {
          consecutivo_actual: ent.numero_entrada
        });
      }

      numeroCreado = ent.numero_entrada;
      showSuccess = true;
      setTimeout(() => goto('/inventario/kardex'), 2500);

    } catch (err) {
      console.error(err);
      alert('❌ Error: ' + err.message);
    } finally {
      guardando = false;
    }
  }

  function fmt(v) { 
    return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(v); 
  }
  
  onMount(init);
</script>

<div class="page-container" on:click={() => { showProdSearch = false; showProvSearch = false; }}>
  <!-- HEADER BANNER -->
  <div class="page-header">
    <a href="/inventario/gestion" class="back-link">← Volver a Gestión</a>
    <div class="header-banner green-theme">
      <div class="banner-inner">
        <div class="title-group">
          <div class="icon-box">📥</div>
          <div><h1>Registrar Entrada #{(ent.numero_entrada||'').toString().padStart(5,'0')}</h1><p>Ingreso múltiple de inventario por compras</p></div>
        </div>
      </div>
    </div>
  </div>

  <div class="main-layout mt-6">
    <div class="col-main">
      
      <!-- CARD DOCUMENTO & PROVEEDOR -->
      <div class="card mb-4 primary-border">
        <div class="card-hdr flex justify-between">
          <span>DATOS DEL REGISTRO Y PROVEEDOR</span>
          <button type="button" on:click={() => showModalNuevoProveedor = true} class="shortcut-link border-none cursor-pointer">+ Crear Proveedor Nuevo</button>
        </div>
        
        <div class="grid-3 mb-4">
          <div class="field">
            <label>N° Entrada Interna <span class="req">*</span></label>
            <div class="input-with-badge">
              <input type="text" value={(ent.numero_entrada||'').toString().padStart(5,'0')} readonly style="background-color: var(--inv-border-light); cursor: not-allowed; font-weight: 950;" />
              <span class="p-badge" style="background:var(--inv-primary);color:white;">AUTO</span>
            </div>
          </div>
          <div class="field">
            <label>Tipo de Documento</label>
            <select bind:value={ent.tipo_documento} class="modern-select">
              <option value="Factura">Factura de Compra</option>
              <option value="Remision">Remisión</option>
            </select>
          </div>
          <div class="field">
            <label>Factura / Soporte Proveedor <span class="req">*</span></label>
            <div class="input-with-badge">
              <input type="text" bind:value={ent.numero_documento} placeholder="Ej: FC-00123" />
              <span class="p-badge">DOC</span>
            </div>
          </div>
        </div>

        <div class="grid-2">
          <div class="field relative" on:click|stopPropagation={() => showProvSearch = true}>
            <label>Buscar Proveedor 🔍</label>
            <input type="text" bind:value={busquedaProv} placeholder="Nombre o NIT..." autocomplete="off" />
            {#if showProvSearch && busquedaProv}
              <div class="p-drop-premium" style="width: 100%; top: calc(100% + 4px);">
                {#each provsFiltrados as p}
                  <button type="button" on:click={() => seleccionarProveedor(p)}>
                    <div class="p-info"><strong>{p.nombre_razon_social}</strong><span>NIT: {p.numero_identificacion}{p.digito_verificacion ? '-'+p.digito_verificacion : ''}</span></div>
                    <div class="p-price" style="background:var(--inv-primary-hover);"><span style="font-size:0.75rem;">AÑADIR</span></div>
                  </button>
                {/each}
                {#if provsFiltrados.length === 0}
                   <div style="padding: 15px; text-align:center; color: var(--inv-text-muted); font-size: 0.8rem; font-weight: 800;">
                     No se encontró el proveedor. <br><button type="button" class="shortcut-link border-none cursor-pointer mt-2" on:click={() => { showProvSearch=false; showModalNuevoProveedor=true; }}>+ Crear Nuevo</button>
                   </div>
                {/if}
              </div>
            {/if}
          </div>
          <div class="field">
            <label>Proveedor Asignado <span class="req">*</span></label>
            <div style="display:flex; gap:10px;">
              <input type="text" bind:value={ent.nit_proveedor} placeholder="NIT" style="width: 130px;" />
              <input type="text" bind:value={ent.nombre_proveedor} placeholder="Razón social" style="flex:1;" />
            </div>
          </div>
        </div>
      </div>

      <!-- CARD PRODUCTOS GRID -->
      <div class="card mb-4">
        <div class="card-hdr flex justify-between">
          <span>PRODUCTOS A INGRESAR</span>
          <button type="button" on:click={() => showModalNuevoProducto = true} class="shortcut-link border-none cursor-pointer">+ Crear Nuevo Producto</button>
        </div>
        
        <div class="search-bar-premium mb-4">
          <div class="relative flex-1">
            <input type="text" placeholder="🔍 Buscar repuesto por nombre o referencia..." bind:value={busquedaProd} on:click|stopPropagation={() => showProdSearch = true} class="search-field-main" />
            {#if showProdSearch && prodsFiltrados.length > 0}
              <div class="p-drop-premium">
                {#each prodsFiltrados as p}
                  <button on:click={() => agregarItem(p)}>
                    <div class="p-info"><strong>{p.nombre}</strong><span>Ref: {p.referencia} | Stock: {p.stock}</span></div>
                    <div class="p-price">{fmt(p.costo_unitario)} (Costo)</div>
                  </button>
                {/each}
              </div>
            {/if}
          </div>
        </div>
        
        <div class="table-container">
          <table class="premium-table">
            <thead>
              <tr>
                <th style="width: 25%;">PRODUCTO</th>
                <th class="txt-center">CANT.</th>
                <th class="txt-center">COSTO UNIT.</th>
                <th class="txt-center">DESC %</th>
                <th class="txt-center">DESC $</th>
                <th class="txt-center">IVA %</th>
                <th class="txt-center">TOTAL LINEA</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {#each items as item, idx}
                <tr transition:fly={{y: 5}}>
                  <td>
                    <div class="item-name"><strong>{item.nombre}</strong></div>
                    <div class="item-ref">Ref: {item.referencia}</div>
                  </td>
                  <td class="txt-center"><input type="number" min="1" bind:value={item.cantidad} class="qty-f" /></td>
                  <td class="txt-center"><input type="number" min="0" step="0.01" bind:value={item.costo_unitario} class="price-f" /></td>
                  <td class="txt-center"><input type="number" min="0" max="100" bind:value={item.descuento_p} class="qty-f" /></td>
                  <td class="txt-center"><input type="number" min="0" bind:value={item.descuento_v} class="price-f mx-auto" /></td>
                  <td class="txt-center"><input type="number" min="0" max="100" bind:value={item.porcentaje_iva} class="qty-f" /></td>
                  <td class="txt-center">
                    <strong>
                      {fmt(
                        ((item.costo_unitario * item.cantidad) - ((item.costo_unitario * item.cantidad) * (item.descuento_p / 100)) - (Number(item.descuento_v) || 0)) * (1 + (item.porcentaje_iva / 100))
                      )}
                    </strong>
                  </td>
                  <td class="txt-center"><button class="btn-del-premium" on:click={() => items = items.filter((_, i) => i !== idx)}>✕</button></td>
                </tr>
              {/each}
              {#if items.length === 0}<tr><td colspan="8" class="empty-state">Busque y agregue los productos adquiridos.</td></tr>{/if}
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- SIDEBAR RESUMEN -->
    <div class="col-side">
      <div class="card sidebar-capsule sticky">
        <div class="order-summary-box">
           <div class="lbl-total">VALOR TOTAL ENTRADA</div>
           <div class="val-total">{fmt(granTotal)}</div>
        </div>
        <div class="summary-details mt-4">
          <div class="s-row"><span>Subtotal Bruto:</span> <strong>{fmt(totalSubtotal)}</strong></div>
          <div class="s-row text-danger"><span>Descuentos:</span> <strong>-{fmt(totalDescuentos)}</strong></div>
          <div class="s-row text-blue"><span>Total IVA:</span> <strong>{fmt(totalIva)}</strong></div>
        </div>
        <div class="divider"></div>
        
        <div class="field mb-4">
          <label>Motivo de Entrada</label>
          <input type="text" bind:value={ent.motivo} />
        </div>

        <div class="field mb-4">
          <label>Observaciones</label>
          <textarea bind:value={ent.observaciones} rows="2" placeholder="Notas adicionales..."></textarea>
        </div>

        <div class="field mb-4">
          <label>Fecha de Registro</label>
          <input type="date" bind:value={ent.fecha} />
        </div>

        <button class="btn-main-open mt-4" on:click={registrarEntrada} disabled={guardando}>
          {guardando ? 'PROCESANDO...' : '📥 REGISTRAR ENTRADA'}
        </button>
      </div>
    </div>
  </div>

  {#if showSuccess}
    <div class="overlay-success" transition:fade>
      <div class="card-success" transition:fly={{y: 20}}>
        <div class="icon-big">📥✅</div>
        <h2>¡Entrada #{(numeroCreado||'').toString().padStart(5,'0')} Registrada!</h2>
        <p>Los productos han ingresado al inventario con éxito.</p>
        <div class="progress-bar"></div>
      </div>
    </div>
  {/if}

  <!-- MODAL NUEVO PROVEEDOR -->
  {#if showModalNuevoProveedor}
    <div class="m-overlay-v2" on:click={() => showModalNuevoProveedor = false}>
      <div id="modal-premium" on:click|stopPropagation transition:fly={{ y: 20, duration: 300 }}>
        <div class="p-sect">
          <h3 class="p-dot-title"><span></span> DATOS GENERALES E IDENTIFICACIÓN</h3>
          <div style="display:flex; gap:10px; margin-bottom: 8px;">
            <div class="p-field" style="flex: 1.2;"><label>Tipo Identificación</label><select bind:value={nuevoProveedor.clase_identificacion}><option>NIT</option><option>CC</option></select></div>
            <div class="p-field" style="flex: 2.2;"><label>Número *</label><input type="text" bind:value={nuevoProveedor.numero_identificacion} on:input={calcularDVProv} placeholder="Ej: 123456789" /></div>
            <div class="p-field" style="flex: 0.8;"><label>DV</label><input type="text" value={nuevoProveedor.digito_verificacion} readonly placeholder="0-9" style="text-align: center;"/></div>
            <div class="p-field" style="flex: 1.4;"><label>Régimen</label><select bind:value={nuevoProveedor.regimen_tributario}><option>Común</option><option>Simplificado</option></select></div>
          </div>
          <div style="display:flex; gap:10px;">
            <div class="p-field" style="flex: 3;"><label>Razón Social / Nombre *</label><input type="text" bind:value={nuevoProveedor.nombre_razon_social} /></div>
            <div class="p-field" style="flex: 1;"><label>Tipo Entidad</label><select bind:value={nuevoProveedor.tipo} disabled><option>Proveedor</option></select></div>
          </div>
        </div>
        <div class="p-sect">
          <h3 class="p-dot-title"><span></span> CONTACTO & UBICACIÓN</h3>
          <div style="display:flex; gap:10px; margin-bottom: 8px;">
            <div class="p-field" style="flex: 1;"><label>Ciudad *</label><input type="text" bind:value={nuevoProveedor.ciudad} /></div>
            <div class="p-field" style="flex: 2;"><label>Dirección *</label><input type="text" bind:value={nuevoProveedor.direccion} /></div>
          </div>
          <div style="display:flex; gap:10px;">
            <div class="p-field" style="flex: 1.2;"><label>Teléfono *</label><input type="text" bind:value={nuevoProveedor.telefono} placeholder="Ej: 3001234567" /></div>
            <div class="p-field" style="flex: 2;"><label>Correo Electrónico *</label><input type="email" bind:value={nuevoProveedor.correo_electronico} placeholder="ejemplo@correo.com" /></div>
          </div>
        </div>
        <div class="p-sect">
          <h3 class="p-dot-title"><span></span> CONFIGURACIÓN TRIBUTARIA</h3>
          <div class="p-pills-container">
            <label class="p-check-card"><input type="checkbox" bind:checked={nuevoProveedor.gran_contribuyente} /> Gran Contribuyente</label>
            <label class="p-check-card"><input type="checkbox" bind:checked={nuevoProveedor.auto_retenedor} /> Auto-retenedor</label>
            <label class="p-check-card"><input type="checkbox" bind:checked={nuevoProveedor.retiene_iva} /> Retiene IVA</label>
            <label class="p-check-card"><input type="checkbox" bind:checked={nuevoProveedor.retiene_ica} /> Retiene ICA</label>
          </div>
        </div>
        <div class="p-footer-actions">
          <button class="p-btn-ghost" on:click={() => showModalNuevoProveedor = false}>Cancelar</button>
          <button class="p-btn-action" on:click={registrarNuevoProveedor} disabled={guardando}>{guardando ? 'Creando...' : 'Crear Proveedor'}</button>
        </div>
      </div>
    </div>
  {/if}

  <!-- MODAL NUEVO PRODUCTO -->
  {#if showModalNuevoProducto}
    <div class="m-overlay-v2" on:click={() => showModalNuevoProducto = false}>
      <div id="modal-premium" on:click|stopPropagation transition:fly={{ y: 20, duration: 300 }}>
        <div class="p-sect">
          <h3 class="p-dot-title"><span></span> INFORMACIÓN PRINCIPAL</h3>
          <div class="p-field full" style="margin-bottom: 8px;"><label>NOMBRE DEL PRODUCTO *</label><input type="text" bind:value={nuevoProducto.nombre} placeholder="Ej. Alternador Bajaj Pulsar 200 NS" /></div>
          <div style="display:flex; gap:10px;">
            <div class="p-field" style="flex: 1;"><label>MARCA *</label><select bind:value={nuevoProducto.marca}><option value="">Seleccione una marca...</option>{#each marcasDisponibles as m}<option value={m.id}>{m.nombre_marca}</option>{/each}</select></div>
            <div class="p-field" style="flex: 1;"><label>CATEGORÍA *</label><select bind:value={nuevoProducto.categoria}><option value="">Seleccione una categoría...</option>{#each categoriasLocales as c}<option value={c}>{c}</option>{/each}</select></div>
          </div>
        </div>
        <div class="p-sect">
          <h3 class="p-dot-title"><span></span> DETALLES TÉCNICOS & FINANCIEROS</h3>
          <div style="display:flex; gap:10px; margin-bottom: 8px;">
            <div class="p-field" style="flex: 1;"><label>MODELO DE MOTO COMPATIBLE</label><input type="text" bind:value={nuevoProducto.modelo_moto} placeholder="Ej: NMAX, R15" /></div>
            <div class="p-field" style="flex: 1;"><label>CÓD. REFERENCIA</label><input type="text" bind:value={nuevoProducto.referencia} placeholder="Ej: REF-00123" /></div>
            <div class="p-field" style="flex: 1;"><label>STOCK INICIAL</label>
              <div class="relative"><span class="pf-icon">📦</span><input type="number" bind:value={nuevoProducto.stock} min="0" style="padding-left: 32px !important; width: 100%;" /></div>
            </div>
          </div>
          <div style="display:flex; gap:10px;">
            <div class="p-field" style="flex: 1;"><label>COSTO UNITARIO <span style="font-size: 8px; font-weight: normal; color: #94a3b8;">(COMPRA)</span></label>
              <div class="relative"><span class="pf-icon" style="color:#ef4444;">$</span><input type="number" bind:value={nuevoProducto.costo_unitario} min="0" step="0.01" style="padding-left: 28px !important; width: 100%;" /></div>
            </div>
            <div class="p-field" style="flex: 1;"><label>PRECIO UNITARIO <span style="font-size: 8px; font-weight: normal; color: #94a3b8;">(VENTA)</span></label>
              <div class="relative"><span class="pf-icon" style="color:#ef4444;">$</span><input type="number" bind:value={nuevoProducto.precio_unitario} min="0" step="0.01" style="padding-left: 28px !important; width: 100%;" /></div>
            </div>
            <div class="p-field" style="flex: 1;"><label>IMPUESTO (IVA)</label>
              <div class="relative"><input type="number" bind:value={nuevoProducto.porcentaje_iva} min="0" max="100" style="padding-right: 28px !important; width: 100%;" /><span class="sf-icon" style="color:#ef4444;">%</span></div>
            </div>
          </div>
        </div>
        <div class="p-sect" style="margin-bottom: 0;">
          <h3 class="p-dot-title"><span></span> INFORMACIÓN ADICIONAL</h3>
          <div class="p-field full" style="margin-bottom: 8px;"><label>DESCRIPCIÓN DEL PRODUCTO</label><textarea bind:value={nuevoProducto.descripcion} placeholder="Breve descripción del repuesto y sus características principales..." style="width: 100%; padding: 8px 12px; border-radius: 10px; border: 2.1px solid var(--inv-border-light); font-weight: 800; font-family: inherit; resize: vertical; min-height: 50px; font-size: 0.85rem; color: var(--inv-text-primary); outline: none; transition: 0.2s;" on:focus={(e)=>e.target.style.borderColor='var(--inv-primary)'} on:blur={(e)=>e.target.style.borderColor='var(--inv-border-light)'}></textarea></div>
          <div class="p-field full"><label>URL DE LA IMAGEN <span style="font-size: 8px; font-weight: normal; color: #94a3b8;">(OPCIONAL)</span></label><input type="text" bind:value={nuevoProducto.imagen_url} placeholder="https://ejemplo.com/imagen.jpg" /></div>
        </div>
        <div class="p-footer-actions">
          <button class="p-btn-ghost" on:click={() => showModalNuevoProducto = false}>Cancelar</button>
          <button class="p-btn-action" on:click={registrarNuevoProducto} disabled={guardando}>{guardando ? 'Creando...' : 'Añadir Producto'}</button>
        </div>
      </div>
    </div>
  {/if}
</div>

<style>
  :global(:root) {
    --inv-primary: #10b981;
    --inv-primary-light: #ecfdf5;
    --inv-primary-hover: #047857;
    --inv-border: #a7f3d0;
    --inv-border-light: #e2e8f0;
    --inv-bg-surface: #ffffff;
    --inv-bg-main: #f8fafc;
    --inv-text-primary: #1e293b;
    --inv-text-secondary: #475569;
    --inv-text-muted: #94a3b8;
    --inv-danger: #ef4444;
  }

  .page-container { max-width: 1400px; margin: 0 auto; padding: 25px; background: var(--inv-bg-main); min-height: 100vh; animation: fadeIn 0.3s;}
  
  .header-banner { background: linear-gradient(135deg, #10b981, #059669); border-radius: 20px; padding: 15px 35px; color: white; box-shadow: 0 10px 25px rgba(16, 185, 129, 0.25); }
  .banner-inner { display: flex; justify-content: space-between; align-items: center; }
  .title-group { display: flex; gap: 15px; align-items: center; }
  .icon-box { background: rgba(255,255,255,0.25); width: 45px; height: 45px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; }
  .header-banner h1 { margin: 0 0 4px 0; font-size: 1.6rem; font-weight: 950; }
  .header-banner p { margin: 0; font-weight: 800; font-size: 0.85rem; opacity: 0.9; }

  .back-link { display: inline-flex; align-items: center; gap: 6px; font-size: 0.8rem; font-weight: 900; color: var(--inv-primary-hover); text-decoration: none; margin-bottom: 12px; }
  .back-link:hover { color: #064e3b; }

  .main-layout { display: grid; grid-template-columns: 1fr 360px; gap: 20px; }
  .card { background: white; border-radius: 20px; padding: 25px; border: 2px solid var(--inv-border-light); box-shadow: 0 4px 15px rgba(0,0,0,0.02); }
  .primary-border { border-color: var(--inv-border); background: var(--inv-primary-light); }
  
  .card-hdr { font-size: 0.85rem; font-weight: 950; color: var(--inv-primary); margin-bottom: 20px; border-bottom: 2px solid var(--inv-border-light); padding-bottom: 10px; }
  
  .shortcut-link { font-size: 0.75rem; color: #2563eb; text-decoration: none; font-weight: 800; background: #eff6ff; padding: 4px 10px; border-radius: 8px; }
  .shortcut-link:hover { background: #dbeafe; }
  
  .flex { display: flex; }
  .justify-between { justify-content: space-between; align-items: center; }

  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
  .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
  .field label { display: block; font-size: 0.75rem; font-weight: 900; color: var(--inv-text-secondary); margin-bottom: 6px; text-transform: uppercase;}
  .req { color: var(--inv-danger); font-weight: 950; margin-left: 2px; }
  
  input, select, textarea { width: 100%; padding: 12px; border-radius: 12px; border: 2px solid var(--inv-border-light); background: white; font-weight: 700; box-sizing: border-box; font-size: 0.9rem; color: var(--inv-text-primary); transition: border-color 0.2s;}
  input:focus, select:focus { outline: none; border-color: var(--inv-primary); box-shadow: 0 0 0 3px rgba(16,185,129,0.15); }
  
  .input-with-badge { position: relative; }
  .p-badge { position: absolute; right: 12px; top: 12px; background: var(--inv-border-light); padding: 2px 8px; border-radius: 6px; font-size: 0.65rem; font-weight: 950; color: var(--inv-text-secondary); }

  /* BUSQUEDA */
  .search-bar-premium { display: flex; gap: 15px; align-items: center; }
  .relative { position: relative; }
  .flex-1 { flex: 1; }
  .search-field-main { width: 100%; border: 2.5px solid var(--inv-primary) !important; background: var(--inv-primary-light); padding: 15px; border-radius: 15px; font-weight: 800; font-size: 0.95rem; }
  .p-drop-premium { position: absolute; top: 100%; left: 0; min-width: 100%; width: 600px; background: white; border: 2.5px solid var(--inv-primary); border-radius: 15px; z-index: 1000; box-shadow: 0 15px 35px rgba(0,0,0,0.15); overflow: hidden; margin-top: 5px; }
  .p-drop-premium button { width: 100%; padding: 12px 20px; display: flex; justify-content: space-between; align-items: center; border: none; border-bottom: 2px solid var(--inv-border-light); background: white; cursor: pointer; transition: background 0.2s; }
  .p-drop-premium button:hover { background: var(--inv-bg-main); }
  .p-info { display: flex; flex-direction: column; text-align: left; line-height: 1.3; }
  .p-info strong { font-size: 0.95rem; color: var(--inv-text-primary); font-weight: 900; }
  .p-info span { font-size: 0.75rem; color: var(--inv-text-muted); font-weight: 800; }
  .p-price { background: var(--inv-primary); color: white; padding: 6px 12px; border-radius: 8px; font-weight: 950; font-size: 0.85rem; white-space: nowrap; }

  /* TABLA */
  .table-container { overflow-x: auto; }
  .premium-table { width: 100%; border-collapse: collapse; min-width: 800px; }
  .premium-table th { text-align: left; padding: 12px; font-size: 0.7rem; color: var(--inv-text-muted); font-weight: 950; text-transform: uppercase; border-bottom: 2px solid var(--inv-border-light); }
  .premium-table td { padding: 12px 8px; border-bottom: 1px solid var(--inv-bg-main); font-size: 0.9rem; vertical-align: middle; }
  
  .item-name strong { display: block; color: var(--inv-text-primary); font-weight: 850;}
  .item-ref { font-size: 0.75rem; color: var(--inv-text-muted); font-weight: 700; margin-top: 2px;}
  
  .qty-f { width: 65px; text-align: center; padding: 8px; }
  .price-f { width: 110px; text-align: right; padding: 8px; }
  .mx-auto { margin: 0 auto; display: block; }
  
  .btn-del-premium { background: #fee2e2; color: #ef4444; border: none; width: 32px; height: 32px; border-radius: 10px; cursor: pointer; font-weight: 950; transition: background 0.2s; }
  .btn-del-premium:hover { background: #fca5a5; }
  .empty-state { text-align: center; padding: 40px !important; color: var(--inv-text-muted); font-weight: 800; font-size: 0.95rem; }

  /* SIDEBAR RESUMEN */
  .sidebar-capsule { position: sticky; top: 20px; padding: 30px; }
  .order-summary-box { background: var(--inv-primary); padding: 25px; border-radius: 20px; color: white; box-shadow: 0 10px 25px rgba(16, 185, 129, 0.3); text-align: center; }
  .lbl-total { font-size: 0.8rem; font-weight: 900; opacity: 0.9; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px; }
  .val-total { font-size: 2.2rem; font-weight: 950; text-shadow: 0 2px 5px rgba(0,0,0,0.1); }
  
  .summary-details { background: var(--inv-bg-main); padding: 20px; border-radius: 15px; border: 2px dashed var(--inv-border-light); }
  .s-row { display: flex; justify-content: space-between; font-size: 0.9rem; margin-bottom: 12px; }
  .s-row:last-child { margin-bottom: 0; }
  .s-row span { font-weight: 800; color: var(--inv-text-secondary); }
  .s-row strong { font-weight: 900; color: var(--inv-text-primary); }
  
  .text-danger strong { color: var(--inv-danger); }
  .text-blue strong { color: #2563eb; }

  .divider { height: 2px; background: var(--inv-border-light); margin: 20px 0; border-radius: 2px;}
  .mt-4 { margin-top: 15px; }
  .mt-6 { margin-top: 25px; }
  .mb-4 { margin-bottom: 20px; }
  
  .btn-main-open { background: linear-gradient(135deg, var(--inv-primary), var(--inv-primary-hover)); color: white; border: none; padding: 18px 25px; border-radius: 15px; font-weight: 950; font-size: 1.05rem; cursor: pointer; box-shadow: 0 10px 25px rgba(16, 185, 129, 0.4); transition: transform 0.2s; width: 100%; text-transform: uppercase; letter-spacing: 0.5px;}
  .btn-main-open:hover:not(:disabled) { transform: translateY(-3px); }
  .btn-main-open:disabled { opacity: 0.7; cursor: not-allowed; }

  /* OVERLAY ÉXITO */
  .overlay-success { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.9); display: flex; align-items: center; justify-content: center; z-index: 10000; backdrop-filter: blur(10px); }
  .card-success { background: white; border-radius: 35px; padding: 50px; text-align: center; max-width: 480px; box-shadow: 0 25px 50px rgba(0,0,0,0.25); }
  .icon-big { font-size: 5rem; margin-bottom: 20px; }
  .card-success h2 { font-size: 1.8rem; font-weight: 950; color: var(--inv-primary-hover); margin-bottom: 10px;}
  .card-success p { font-size: 1rem; font-weight: 700; color: var(--inv-text-secondary); }
  .progress-bar { height: 8px; background: var(--inv-primary); border-radius: 10px; margin-top: 30px; animation: progress 2.5s linear forwards; }
  @keyframes progress { from { width: 0; } to { width: 100%; } }

  /* --- MODALES PREMIUM ESTILO COTIZACION --- */
  .m-overlay-v2 { position: fixed; inset: 0; background: rgba(15,22,43,0.7); display: flex; align-items: center; justify-content: center; z-index: 10000; backdrop-filter: blur(8px); }
  #modal-premium { background: var(--inv-primary-light); width: 95%; max-width: 650px; border-radius: 25px; padding: 20px 25px; border: 3px solid white; box-shadow: 0 40px 80px rgba(0,0,0,0.4); max-height: 96vh; overflow-y: auto; text-align: left; }
  #modal-premium .p-sect { margin-bottom: 12px; }
  #modal-premium .p-dot-title { font-size: 0.8rem; font-weight: 950; color: var(--inv-primary); display: flex; align-items: center; gap: 8px; margin-bottom: 8px; text-transform: uppercase; }
  #modal-premium .p-dot-title span { width: 6px; height: 6px; background: var(--inv-primary); border-radius: 50%; display: block; }
  #modal-premium .p-grid-top { display: grid; grid-template-columns: 1fr 1fr 90px; gap: 10px; }
  #modal-premium .p-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  #modal-premium .p-field { display: flex; flex-direction: column; gap: 4px; margin-bottom: 0px; }
  #modal-premium .p-field.full { grid-column: 1 / -1; }
  #modal-premium .p-field label { font-size: 0.75rem; font-weight: 900; color: var(--inv-text-secondary); text-transform: none; display: block; margin: 0; }
  #modal-premium .p-pills-container { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-top: 5px; }
  #modal-premium .p-check-card { background: white; padding: 6px 8px; border-radius: 8px; display: flex; align-items: center; justify-content: center; gap: 6px; font-size: 0.7rem; font-weight: 900; color: var(--inv-text-secondary); cursor: pointer; border: 2px solid var(--inv-border-light); transition: 0.2s; white-space: nowrap; }
  #modal-premium .p-check-card:hover { border-color: var(--inv-primary); background: var(--inv-primary-light); }
  #modal-premium .p-check-card input { margin: 0; padding: 0 !important; cursor: pointer; }
  #modal-premium input, #modal-premium select { padding: 8px 12px !important; border-radius: 10px !important; border: 2.1px solid var(--inv-border-light) !important; background: white !important; font-weight: 800 !important; font-size: 0.85rem !important; color: var(--inv-text-primary); transition: 0.2s; box-sizing: border-box;}
  #modal-premium input:focus, #modal-premium select:focus { border-color: var(--inv-primary) !important; outline: none; box-shadow: 0 0 0 3px rgba(16,185,129,0.15); }
  #modal-premium .relative { position: relative; display: flex; align-items: center; }
  #modal-premium .pf-icon { position: absolute; left: 10px; font-size: 0.9rem; font-weight: 950; pointer-events: none; z-index: 2;}
  #modal-premium .sf-icon { position: absolute; right: 10px; font-size: 0.9rem; font-weight: 950; pointer-events: none; z-index: 2; }
  #modal-premium .p-footer-actions { display: flex; justify-content: flex-end; align-items: center; gap: 20px; margin-top: 20px; border-top: 1.5px solid var(--inv-border-light); padding-top: 15px; }
  #modal-premium .p-btn-ghost { background: transparent; border: none; color: var(--inv-text-muted); font-weight: 950; cursor: pointer; font-size: 1rem; }
  #modal-premium .p-btn-ghost:hover { color: var(--inv-text-primary); }
  #modal-premium .p-btn-action { background: var(--inv-primary); color: white; border: none; padding: 12px 40px; border-radius: 15px; font-weight: 950; font-size: 1rem; cursor: pointer; box-shadow: 0 8px 20px rgba(16,185,129,0.25); text-transform: uppercase; transition: 0.2s;}
  #modal-premium .p-btn-action:hover:not(:disabled) { background: var(--inv-primary-hover); transform: translateY(-2px); }
  #modal-premium .p-btn-action:disabled { opacity: 0.6; cursor: not-allowed; }
  
  .border-none { border: none !important; }
  .cursor-pointer { cursor: pointer !important; }

  .txt-center { text-align: center; }
  .txt-right { text-align: right; }
</style>