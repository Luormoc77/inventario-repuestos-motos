<!-- src/routes/taller/vehiculos/+page.svelte -->
<script>
  import { onMount } from 'svelte';
  import PocketBase from 'pocketbase';
  import { goto } from '$app/navigation';

  const pb = new PocketBase('http://127.0.0.1:8090');

  let busqueda = '';
  let vehiculos = [];
  let loading = false;
  let guardando = false;
  let showModal = false;
  let toastMsg = '';
  let toastType = 'error'; // 'error' o 'success'

  const user = pb.authStore.model;
  const isAdmin = user?.rol === 'admin' || user?.es_admin === true; 

  let marcas = [];
  let entidades = [];
  let editMode = false;
  let vehIdToEdit = null;
  let motivoCambio = '';

  let nuevoVehiculo = {
    placa: '', marca: '', linea_modelo: '', modelo_ano: new Date().getFullYear(),
    color: '', numero_chasis: '', numero_motor: '', cliente: '', kilometraje_actual: 0,
    activo: true, notas_administrador: ''
  };

  let busquedaCli = '';
  let cliFiltrados = [];
  let showCliSearch = false;
  
  let showModalNuevoCliente = false;
  const defaultCliente = {
    nombre_razon_social: '', numero_identificacion: '', digito_verificacion: '',
    clase_identificacion: 'Nit', tipo: 'Cliente', direccion: '', telefono: '',
    correo_electronico: '', ciudad: '', regimen_tributario: 'Comun',
    retiene_ica: false, retiene_iva: false, gran_contribuyente: false,
    auto_retenedor: false, retener_siempre: false
  };
  let nuevoCliData = { ...defaultCliente };

  function showToast(msg, type = 'error') {
    toastMsg = msg;
    toastType = type;
    setTimeout(() => { toastMsg = ''; }, 4000);
  }

  async function cargarVehiculos() {
    loading = true;
    try {
      const q = busqueda.trim().toUpperCase();
      const baseFilter = '(activo = true || activo = null || activo = "")';
      const filter = q ? `(placa ~ "${q}" || linea_modelo ~ "${q}") && ${baseFilter}` : baseFilter;
      vehiculos = await pb.collection('vehiculos').getFullList({ sort: '-created', filter, expand: 'cliente,marca' });
    } catch (e) {
      console.error(e);
    } finally {
      loading = false;
    }
  }

  async function prepararModal(v = null) {
    loading = true;
    try {
      marcas = await pb.collection('marcas').getFullList({ sort: 'nombre_marca' });
      entidades = await pb.collection('entidades').getFullList({ sort: 'nombre_razon_social' });
      if (v) {
        editMode = true; 
        vehIdToEdit = v.id; 
        nuevoVehiculo = { ...v, expand: null }; 
        busquedaCli = v.expand?.cliente?.nombre_razon_social || '';
      } else {
        editMode = false; 
        nuevoVehiculo = { placa: '', marca: '', linea_modelo: '', modelo_ano: new Date().getFullYear(), activo: true, color: '', kilometraje_actual: 0 }; 
        busquedaCli = '';
      }
      showModal = true;
    } catch(e) { 
      console.error(e); 
    } finally { 
      loading = false; 
    }
  }

  async function guardarVehiculo(abrirOrden = false) {
    if(!nuevoVehiculo.cliente || !nuevoVehiculo.placa) {
      return showToast("⚠️ Por favor complete Placa y Propietario.");
    }
    if(editMode && !motivoCambio) {
      return showToast("📋 Por favor indique el motivo del ajuste.");
    }

    guardando = true;
    try {
      const pLimpia = nuevoVehiculo.placa.toUpperCase().trim();
      let resVeh;
      if (!editMode) {
        resVeh = await pb.collection('vehiculos').create({ ...nuevoVehiculo, placa: pLimpia });
      } else {
        resVeh = await pb.collection('vehiculos').update(vehIdToEdit, { ...nuevoVehiculo, notas_administrador: (nuevoVehiculo.notas_administrador || '') + `\nModificado: ${motivoCambio}` });
      }
      
      showModal = false;
      showToast(editMode ? "Registro actualizado ✓" : "Vehículo registrado correctamente ✓", "success");
      
      if (abrirOrden) {
        goto(`/taller/ordenes/nueva?vehiculo=${resVeh.id}`);
      } else {
        await cargarVehiculos();
      }
    } catch (e) { 
      showToast("❌ Error: " + e.message);
    } finally { 
      guardando = false; 
    }
  }

  function filtrarClientes() {
    const q = busquedaCli.toLowerCase();
    cliFiltrados = entidades.filter(e => (e.nombre_razon_social||'').toLowerCase().includes(q) || String(e.numero_identificacion).includes(q)).slice(0, 5);
  }

  onMount(cargarVehiculos);
</script>

<div class="page-container mt-6">
  
  <!-- TOAST PREMIUM -->
  {#if toastMsg}
    <div class="premium-toast {toastType} slideInTop">
      <div class="toast-content">
        <span class="toast-icon">{toastType === 'error' ? '⚠️' : '✅'}</span>
        <p>{toastMsg}</p>
      </div>
      <button class="toast-close" on:click={() => toastMsg = ''}>✕</button>
    </div>
  {/if}

  <!-- BANNER CABECERA -->
  <div class="header-banner orange-theme shadow-premium">
    <div class="page-header">
      <div class="title-sec">
        <div class="icon-box">🏍️</div>
        <div>
          <h1>Gestión de Vehículos</h1>
          <p>Directorio técnico de motocicletas y propietarios registrados</p>
        </div>
      </div>
      
      <button class="btn-p-action-header" on:click={() => prepararModal()}>
        <div class="btn-p-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>
        </div>
        <span class="btn-p-text">REGISTRAR VEHÍCULO</span>
      </button>
    </div>
  </div>

  <div class="search-box">
    <div class="search-input-wrapper">
      <span class="search-icon">🔍</span>
      <input type="text" placeholder="Buscar por placa o marca..." bind:value={busqueda} on:input={cargarVehiculos} />
    </div>
  </div>

  <div class="table-container shadow-premium">
    {#if loading}
      <div class="loader">Actualizando registros de flota...</div>
    {:else}
      <table class="modern-table">
        <thead>
          <tr>
            <th>PLACA</th>
            <th>MARCA / LÍNEA</th>
            <th>PROPIETARIO</th>
            <th class="text-center">KM ACTUAL</th>
            <th class="text-right">GESTIÓN</th>
          </tr>
        </thead>
        <tbody>
          {#each vehiculos as v}
            <tr>
              <td><span class="placa-pill">{v.placa}</span></td>
              <td>
                <div class="v-info">
                  <strong>{v.linea_modelo.toUpperCase()}</strong>
                  <span class="brand-sub">{v.expand?.marca?.nombre_marca || 'N/A'}</span>
                </div>
              </td>
              <td>
                <div class="owner-info">
                  <span class="owner-name">{v.expand?.cliente?.nombre_razon_social || 'Desconocido'}</span>
                  <span class="owner-id">{v.expand?.cliente?.numero_identificacion || '—'}</span>
                </div>
              </td>
              <td class="text-center">
                <span class="km-badge">{v.kilometraje_actual || 0} km</span>
              </td>
              <td>
                <div class="actions-wrapper">
                  <button class="action-btn repair" title="Abrir Orden" on:click={() => goto(`/taller/ordenes/nueva?vehiculo=${v.id}`)}>🛠️</button>
                  {#if isAdmin}
                    <button class="action-btn edit" title="Editar Ficha" on:click={() => prepararModal(v)}>✎</button>
                  {/if}
                </div>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    {/if}
  </div>
</div>

<!-- MODAL VEHICULO -->
{#if showModal}
  <div class="modal-backdrop">
    <div class="modal-container fadeIn">
      <div class="modal-header orange-grad">
        <div class="hdr-content">
          <span class="icon">🏍️</span>
          <h2>{editMode ? 'AJUSTES DEL VEHÍCULO' : 'REGISTRO DE VEHÍCULO'}</h2>
        </div>
        <button class="close-btn" on:click={() => showModal = false}>✕</button>
      </div>
      
      <div class="modal-body-p">
        <div class="f-grid">
          <div class="f-group"><label>Placa *</label><input type="text" bind:value={nuevoVehiculo.placa} class="m-input upper" placeholder="ABC-123" /></div>
          <div class="f-group">
            <label>Marca *</label>
            <select bind:value={nuevoVehiculo.marca} class="m-select">
              <option value="">Seleccione...</option>
              {#each marcas as m}<option value={m.id}>{m.nombre_marca}</option>{/each}
            </select>
          </div>
          <div class="f-group span-2"><label>Línea / Modelo *</label><input type="text" bind:value={nuevoVehiculo.linea_modelo} class="m-input" placeholder="Ej: Pulsar NS 200" /></div>
          <div class="f-group span-2 relative">
            <label>Propietario *</label>
            <div class="search-mix">
              <input type="text" bind:value={busquedaCli} on:input={filtrarClientes} on:focus={() => showCliSearch = true} class="m-input" placeholder="Buscar por nombre o NIT..." />
              <button class="mix-btn" on:click={() => { nuevoCliData = { ...defaultCliente }; showModalNuevoCliente = true; }}>+</button>
            </div>
            {#if showCliSearch && busquedaCli}
              <div class="drop-list">
                {#each cliFiltrados as c}
                  <button class="drop-item" on:click={() => { nuevoVehiculo.cliente = c.id; busquedaCli = c.nombre_razon_social; showCliSearch = false; }}>{c.nombre_razon_social}</button>
                {/each}
              </div>
            {/if}
          </div>
          <div class="f-group"><label>Kilometraje</label><input type="number" bind:value={nuevoVehiculo.kilometraje_actual} class="m-input" /></div>
          <div class="f-group"><label>Color</label><input type="text" bind:value={nuevoVehiculo.color} class="m-input" /></div>
        </div>

        {#if editMode}
          <div class="audit-sec mt-5">
            <label>MOTIVO DEL AJUSTE *</label>
            <textarea bind:value={motivoCambio} rows="2" class="p-textarea" placeholder="Indique por qué se ajustan los datos..."></textarea>
          </div>
        {/if}
      </div>

      <div class="modal-footer">
        <button class="btn-cancel" on:click={() => showModal = false}>DESCARTAR</button>
        <div class="btn-stack">
          <button class="btn-save-only" on:click={() => guardarVehiculo(false)} disabled={guardando}>SOLO GUARDAR</button>
          <button class="btn-save-action pulse" on:click={() => guardarVehiculo(true)} disabled={guardando}>
            {editMode ? 'APLICAR CAMBIOS' : 'GUARDAR Y ABRIR ORDEN 🚀'}
          </button>
        </div>
      </div>
    </div>
  </div>
{/if}

<style>
  .page-container { max-width: 1250px; margin: 0 auto; padding: 0 20px; position: relative; }
  .shadow-premium { box-shadow: 0 10px 40px rgba(249, 115, 22, 0.08); }

  /* TOAST PREMIUM (PASTEL) */
  .premium-toast { position: fixed; top: 25px; left: 50%; transform: translateX(-50%); z-index: 2000; display: flex; align-items: center; justify-content: space-between; padding: 14px 28px; border-radius: 20px; min-width: 380px; box-shadow: 0 20px 40px rgba(0,0,0,0.12); border: 2.5px solid white; }
  .premium-toast.error { background: #fee2e2; color: #991b1b; }
  .premium-toast.success { background: #dcfce7; color: #166534; }
  .toast-content { display: flex; align-items: center; gap: 14px; }
  .toast-content p { margin: 0; font-weight: 900; font-size: 0.92rem; letter-spacing: -0.01em; }
  .toast-icon { font-size: 1.3rem; }
  .toast-close { background: rgba(0,0,0,0.05); border: none; color: currentColor; width: 28px; height: 28px; border-radius: 10px; cursor: pointer; font-weight: 900; transition: 0.2s; }
  .toast-close:hover { background: rgba(0,0,0,0.1); }

  /* CABECERA */
  .header-banner { padding: 24px 30px; color: white; border-radius: 20px 20px 0 0; }
  .orange-theme { background: linear-gradient(135deg, #f97316, #ea580c); }
  .page-header { display: flex; justify-content: space-between; align-items: center; }
  .title-sec { display: flex; gap: 15px; align-items: center; }
  .title-sec h1 { font-size: 1.6rem; font-weight: 950; color: white; margin: 0; letter-spacing: -0.03em; }
  .title-sec p { color: rgba(255,255,255,0.85); font-weight: 600; margin: 4px 0 0; font-size: 0.85rem; }
  .icon-box { background: rgba(255,255,255,0.2); width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 1.3rem; }

  .btn-p-action-header { background: white; color: #f97316; display: flex; align-items: center; gap: 12px; padding: 8px 24px 8px 8px; border-radius: 18px; border: none; cursor: pointer; transition: 0.25s; box-shadow: 0 10px 25px rgba(0,0,0,0.1); }
  .btn-p-action-header:hover { transform: translateY(-3px); box-shadow: 0 15px 35px rgba(0,0,0,0.15); }
  .btn-p-icon { background: #fee2e2; width: 44px; height: 44px; border-radius: 14px; display: flex; align-items: center; justify-content: center; color: #f97316; transition: 0.3s; }
  .btn-p-action-header:hover .btn-p-icon { background: #f97316; color: white; transform: rotate(90deg); }
  .btn-p-text { font-weight: 950; font-size: 0.82rem; letter-spacing: 0.05em; }

  /* TABLA */
  .table-container { background: white; border-radius: 0 0 24px 24px; border: 1.5px solid #e2e8f0; border-top: none; overflow: hidden; }
  .modern-table { width: 100%; border-collapse: collapse; }
  .modern-table th { background: #fff7ed; padding: 15px 25px; text-align: left; font-size: 0.7rem; font-weight: 950; text-transform: uppercase; color: #f97316; border-bottom: 2px solid #ffedd5; }
  .modern-table td { padding: 15px 25px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }

  .placa-pill { background: #fef08a; padding: 4px 12px; border-radius: 8px; font-weight: 950; color: #854d0e; border: 1.5px solid #eab308; font-family: monospace; }
  .brand-sub { font-size: 0.72rem; font-weight: 800; color: #f97316; text-transform: uppercase; }
  .owner-name { display: block; font-weight: 800; color: #1e293b; font-size: 0.9rem; }
  .km-badge { background: #f1f5f9; color: #64748b; padding: 4px 10px; border-radius: 8px; font-weight: 900; font-size: 0.75rem; }

  .action-btn { width: 34px; height: 34px; border-radius: 10px; border: none; cursor: pointer; transition: 0.2s; font-size: 0.95rem; color: white !important; }
  .action-btn.repair { background: #f97316; box-shadow: 0 4px 6px rgba(249, 115, 22, 0.2); }
  .action-btn.edit { background: #64748b; }
  .action-btn:hover { transform: translateY(-2px); filter: brightness(1.1); }

  /* SEARCH */
  .search-box { background: white; border-left: 1.5px solid #e2e8f0; border-right: 1.5px solid #e2e8f0; padding: 15px 30px; }
  .search-input-wrapper { display: flex; align-items: center; gap: 12px; background: #f8fafc; padding: 10px 15px; border-radius: 12px; border: 1.5px solid #e2e8f0; }
  .search-input-wrapper input { border: none; background: transparent; width: 100%; font-weight: 700; color: #1e293b; outline: none; }

  /* MODAL */
  .modal-backdrop { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.7); display: flex; align-items: center; justify-content: center; z-index: 1000; backdrop-filter: blur(5px); }
  .modal-container { background: white; width: 100%; max-width: 680px; border-radius: 32px; overflow: hidden; box-shadow: 0 30px 60px rgba(0,0,0,0.5); }
  .modal-header { padding: 30px 40px; display: flex; justify-content: space-between; align-items: center; color: white; }
  .orange-grad { background: linear-gradient(135deg, #f97316, #ea580c); }
  .hdr-content h2 { margin: 0; font-size: 1.2rem; font-weight: 950; letter-spacing: 0.05em; }
  .close-btn { background: rgba(255,255,255,0.2); border: none; width: 36px; height: 36px; border-radius: 10px; color: white; font-weight: 900; cursor: pointer; }

  .modal-body-p { padding: 40px; }
  .f-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
  .f-group label { font-size: 0.7rem; font-weight: 950; color: #64748b; letter-spacing: 0.05em; margin-bottom: 8px; display: block; }
  .m-input, .m-select, .p-textarea { padding: 14px 18px; border-radius: 14px; border: 2.5px solid #f1f5f9; background: #f8fafc; font-weight: 800; font-size: 0.95rem; transition: 0.2s; box-sizing: border-box; width: 100%; }
  .m-input:focus, .p-textarea:focus { outline: none; border-color: #f97316; background: white; box-shadow: 0 0 0 4px rgba(249, 115, 22, 0.1); }

  .modal-footer { padding: 30px 40px; background: #f8fafc; border-top: 2px solid #f1f5f9; display: flex; justify-content: space-between; align-items: center; }
  .btn-save-action { background: #f97316; color: white; padding: 14px 24px; border-radius: 16px; border: none; font-weight: 950; cursor: pointer; box-shadow: 0 8px 15px rgba(249, 115, 22, 0.3); }
  .btn-save-only { background: white; border: 2.5px solid #f1f5f9; padding: 14px 24px; border-radius: 16px; font-weight: 800; cursor: pointer; color: #64748b; }
  .btn-cancel { background: transparent; border: none; color: #94a3b8; font-weight: 900; cursor: pointer; font-size: 0.75rem; }

  .mix-btn { background: #f97316; color: white; width: 55px; border: none; border-radius: 14px; font-size: 1.6rem; font-weight: 950; cursor: pointer; }
  .search-mix { display: flex; gap: 12px; }

  .drop-list { position: absolute; top: 100%; left: 0; right: 0; background: white; border: 2px solid #f97316; border-radius: 12px; z-index: 100; box-shadow: 0 10px 20px rgba(0,0,0,0.1); margin-top: 5px; }
  .drop-item { width: 100%; padding: 12px; border: none; border-bottom: 1px solid #f1f5f9; text-align: left; background: none; font-weight: 800; cursor: pointer; }

  .loader { padding: 60px; text-align: center; color: #94a3b8; font-weight: 800; }
  .pulse { animation: pulse-shadow 2s infinite; }
  @keyframes pulse-shadow { 0% { box-shadow: 0 0 0 0 rgba(249, 115, 22, 0.5); } 70% { box-shadow: 0 0 0 10px rgba(249, 115, 22, 0); } 100% { box-shadow: 0 0 0 0 rgba(249, 115, 22, 0); } }

  .slideInTop { animation: slideInTop 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94) both; }
  @keyframes slideInTop { from { transform: translate(-50%, -40px); opacity: 0; } to { transform: translate(-50%, 0); opacity: 1; } }

  .fadeIn { animation: fadeIn 0.4s ease-out; }
  @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }

  @media (max-width: 640px) {
    .f-grid { grid-template-columns: 1fr; }
    .modal-footer { flex-direction: column-reverse; gap: 20px; }
    .btn-stack { flex-direction: column; width: 100%; }
    .premium-toast { width: 90%; min-width: auto; }
  }
</style>
