<!-- src/routes/entidades/+page.svelte -->
<script>
  import { onMount } from 'svelte';
  import PocketBase from 'pocketbase';

  const pb = new PocketBase('http://127.0.0.1:8090');

  let entidades = [];
  let loading = true;
  let showModal = false;
  let editingId = null;
  let filtroTipo = 'todos';
  let busqueda = '';

  const formDefault = {
    numero_identificacion: '',
    digito_verificacion: '',
    clase_identificacion: 'Nit',
    nombre_razon_social: '',
    tipo: 'Cliente',
    direccion: '',
    telefono: '',
    correo_electronico: '',
    ciudad: '',
    regimen_tributario: 'Comun',
    retiene_ica: false,
    codigo_ica: '',
    gran_contribuyente: false,
    auto_retenedor: false,
    retener_siempre: false,
    retiene_iva: false,
  };

  let form = { ...formDefault };

  async function load() {
    loading = true;
    try {
      const filter = '(activo = true || activo = null || activo = "")';
      entidades = await pb.collection('entidades').getFullList({ sort: 'nombre_razon_social', filter });
    } catch (e) {
      console.error(e);
    } finally {
      loading = false;
    }
  }

  onMount(load);

  function openCreate() {
    form = { ...formDefault };
    editingId = null;
    showModal = true;
  }

  function openEdit(e) {
    form = { ...e };
    editingId = e.id;
    showModal = true;
  }

  async function handleSubmit() {
    try {
      if (editingId) {
        await pb.collection('entidades').update(editingId, form);
      } else {
        await pb.collection('entidades').create(form);
      }
      showModal = false;
      await load();
    } catch (e) {
      alert('Error: ' + e.message);
    }
  }

  async function handleDelete(id) {
    if (confirm('¿Eliminar esta entidad?')) {
      await pb.collection('entidades').delete(id);
      await load();
    }
  }

  function calcularDV(nit) {
    if (!nit || isNaN(nit)) return '';
    const nitStr = String(nit);
    const vpri = [3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71];
    let x = 0;
    let y = 0;
    let z = nitStr.length;
    for (let i = 0; i < z; i++) {
      y = parseInt(nitStr.charAt(z - 1 - i));
      x += (y * vpri[i]);
    }
    y = x % 11;
    return y > 1 ? 11 - y : y;
  }

  $: if (form.clase_identificacion === 'Nit' && form.numero_identificacion) {
    form.digito_verificacion = calcularDV(form.numero_identificacion);
  } else if (form.clase_identificacion !== 'Nit') {
    form.digito_verificacion = '';
  }

  $: filtered = entidades.filter(e => {
    const matchTipo = filtroTipo === 'todos' || e.tipo === filtroTipo;
    const q = busqueda.toLowerCase();
    const matchBusqueda = !q || e.nombre_razon_social?.toLowerCase().includes(q) || String(e.numero_identificacion).includes(q);
    return matchTipo && matchBusqueda;
  });
</script>

<div class="page-container mt-6">
  <!-- BANNER CABECERA -->
  <div class="header-banner purple-theme shadow-premium">
    <div class="page-header">
      <div class="title-sec">
        <div class="icon-box">🏢</div>
        <div>
          <h1>Clientes & Proveedores</h1>
          <p>Gestión administrativa de entidades comerciales y tributarias</p>
        </div>
      </div>
      <button class="btn btn-white" on:click={openCreate}>+ Nueva Entidad</button>
    </div>
  </div>

  <!-- FILTROS -->
  <div class="filters-card card">
    <div class="inner-filters">
      <div class="tipo-chips">
        {#each ['todos','Cliente','Proveedor','Ambos'] as t}
          <button class="chip" class:active={filtroTipo === t} on:click={() => filtroTipo = t}>
            {t.toUpperCase()}
          </button>
        {/each}
      </div>
      <div class="search-input-box">
        <span class="s-icon">🔍</span>
        <input bind:value={busqueda} type="text" placeholder="Buscar por nombre o identificación..." />
      </div>
    </div>
  </div>

  <!-- LISTADO TABLA -->
  <div class="card table-container shadow-premium">
    {#if loading}
      <div class="loader">Consultando registros...</div>
    {:else}
      <table class="modern-table">
        <thead>
          <tr>
            <th>IDENTIFICACIÓN</th>
            <th>NOMBRE / RAZÓN SOCIAL</th>
            <th class="text-center">TIPO</th>
            <th>CIUDAD / TELÉFONO</th>
            <th class="text-center">RÉGIMEN</th>
            <th class="text-right">ACCIONES</th>
          </tr>
        </thead>
        <tbody>
          {#each filtered as e}
            <tr>
              <td>
                <div class="id-wrapper">
                  <span class="code-badge">{e.numero_identificacion}{e.digito_verificacion ? '-'+e.digito_verificacion : ''}</span>
                  <small class="id-sub">{e.clase_identificacion}</small>
                </div>
              </td>
              <td><strong class="name-text">{e.nombre_razon_social.toUpperCase()}</strong></td>
              <td class="text-center">
                <span class="type-badge {e.tipo.toLowerCase()}">{e.tipo}</span>
              </td>
              <td>
                <div class="loc-box">
                  <span class="city">{e.ciudad || '—'}</span>
                  <span class="tel">{e.telefono || '—'}</span>
                </div>
              </td>
              <td class="text-center"><span class="regime-tag">{e.regimen_tributario}</span></td>
              <td>
                <div class="actions-wrapper">
                  <button class="action-btn edit" on:click={() => openEdit(e)}>✎</button>
                  <button class="action-btn delete" on:click={() => handleDelete(e.id)}>✕</button>
                </div>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    {/if}
  </div>
</div>

<!-- MODAL REDISEÑADO (NUEVA ENTIDAD PREMIUM) -->
{#if showModal}
  <div class="modal-overlay">
    <div class="modal-premium-card fadeIn">
      <div class="modal-p-header">
        <div class="hdr-main">
          <div class="hdr-icon">🏢</div>
          <div>
            <h2>{editingId ? 'EDICIÓN DE ENTIDAD' : 'NUEVA ENTIDAD COMERCIAL'}</h2>
            <p>Complete la ficha tributaria y de contacto para el sistema</p>
          </div>
        </div>
        <button class="btn-close" on:click={() => showModal = false}>✕</button>
      </div>

      <div class="modal-p-body scroll-custom">
        <form on:submit|preventDefault={handleSubmit} id="entidadForm">
          
          <!-- SECCIÓN: IDENTIFICACIÓN -->
          <div class="form-section-group">
            <h3 class="section-hdr"><span>01</span> IDENTIFICACIÓN FISCAL</h3>
            <div class="f-grid-3">
              <div class="f-group">
                <label>TIPO IDENTIFICACIÓN</label>
                <select bind:value={form.clase_identificacion} class="p-select">
                  <option value="Nit">NIT (Persona Jurídica)</option>
                  <option value="Cedula">Cédula (Persona Natural)</option>
                </select>
              </div>
              <div class="f-group">
                <label>NÚMERO / NIT <span class="req">*</span></label>
                <input type="number" bind:value={form.numero_identificacion} required class="p-input" placeholder="Ej: 900123456" />
              </div>
              <div class="f-group">
                <label>DV</label>
                <input type="text" bind:value={form.digito_verificacion} class="p-input dv-input" readonly />
              </div>
            </div>
            <div class="f-group mt-4">
              <label>NOMBRE O RAZÓN SOCIAL <span class="req">*</span></label>
              <input type="text" bind:value={form.nombre_razon_social} required class="p-input" placeholder="Nombre completo o nombre legal de la empresa" />
            </div>
          </div>

          <!-- SECCIÓN: CONFIGURACIÓN COMERCIAL -->
          <div class="form-section-group mt-6">
            <h3 class="section-hdr"><span>02</span> PERFIL COMERCIAL & RÉGIMEN</h3>
            <div class="f-grid-2">
              <div class="f-group">
                <label>NATURALEZA DE LA ENTIDAD</label>
                <select bind:value={form.tipo} class="p-select">
                  <option value="Cliente">CLIENTE (Ventas)</option>
                  <option value="Proveedor">PROVEEDOR (Compras)</option>
                  <option value="Ambos">AMBOS (Mixto)</option>
                </select>
              </div>
              <div class="f-group">
                <label>RÉGIMEN TRIBUTARIO</label>
                <select bind:value={form.regimen_tributario} class="p-select">
                  <option value="Comun">Régimen Común / Responsable de IVA</option>
                  <option value="Simplificado">Régimen Simplificado / No Responsable</option>
                </select>
              </div>
            </div>
          </div>

          <!-- SECCIÓN: CONTACTO -->
          <div class="form-section-group mt-6">
            <h3 class="section-hdr"><span>03</span> CONTACTO & UBICACIÓN</h3>
            <div class="f-group">
              <label>DIRECCIÓN COMPLETA <span class="req">*</span></label>
              <input type="text" bind:value={form.direccion} required class="p-input" placeholder="Ej: Calle 100 # 15-20" />
            </div>
            <div class="f-grid-2 mt-4">
              <div class="f-group">
                <label>CIUDAD / MUNICIPIO <span class="req">*</span></label>
                <input type="text" bind:value={form.ciudad} required class="p-input" placeholder="Ej: Bogotá D.C." />
              </div>
              <div class="f-group">
                <label>TELÉFONO DE CONTACTO <span class="req">*</span></label>
                <input type="text" bind:value={form.telefono} required class="p-input" placeholder="Fijo o Celular" />
              </div>
            </div>
            <div class="f-group mt-4">
              <label>CORREO ELECTRÓNICO (Facturación) <span class="req">*</span></label>
              <input type="email" bind:value={form.correo_electronico} required class="p-input" placeholder="ejemplo@correo.com" />
            </div>
          </div>

          <!-- SECCIÓN: RESPONSABILIDADES -->
          <div class="form-section-group mt-6 no-border">
            <h3 class="section-hdr"><span>04</span> CONFIGURACIÓN TRIBUTARIA</h3>
            <div class="checks-premium-grid">
              <label class="p-check-card" class:active={form.gran_contribuyente}>
                <input type="checkbox" bind:checked={form.gran_contribuyente} />
                <div class="check-content">
                  <span class="icon">🏛️</span>
                  <strong>Gran Contribuyente</strong>
                </div>
              </label>
              <label class="p-check-card" class:active={form.auto_retenedor}>
                <input type="checkbox" bind:checked={form.auto_retenedor} />
                <div class="check-content">
                  <span class="icon">🛡️</span>
                  <strong>Auto-Retenedor</strong>
                </div>
              </label>
              <label class="p-check-card" class:active={form.retiene_iva}>
                <input type="checkbox" bind:checked={form.retiene_iva} />
                <div class="check-content">
                  <span class="icon">💰</span>
                  <strong>Retiene IVA</strong>
                </div>
              </label>
              <label class="p-check-card" class:active={form.retiene_ica}>
                <input type="checkbox" bind:checked={form.retiene_ica} />
                <div class="check-content">
                  <span class="icon">🏘️</span>
                  <strong>Retiene ICA</strong>
                </div>
              </label>
              <label class="p-check-card" class:active={form.retener_siempre}>
                <input type="checkbox" bind:checked={form.retener_siempre} />
                <div class="check-content">
                  <span class="icon">⚠️</span>
                  <strong>Retener Siempre</strong>
                </div>
              </label>
            </div>

            {#if form.retiene_ica}
              <div class="f-group mt-5 fadeIn">
                <label>CÓDIGO DE ACTIVIDAD ICA</label>
                <input type="text" bind:value={form.codigo_ica} class="p-input" placeholder="Código de actividad económica..." />
              </div>
            {/if}
          </div>
        </form>
      </div>

      <div class="modal-p-footer">
        <button type="button" class="btn-cancel" on:click={() => showModal = false}>DESCARTAR</button>
        <button type="submit" form="entidadForm" class="btn-submit-premium">
          {editingId ? 'ACTUALIZAR DATOS' : 'CREAR ENTIDAD COMERCIAL 🚀'}
        </button>
      </div>
    </div>
  </div>
{/if}

<style>
  .page-container { max-width: 1300px; margin: 0 auto; padding: 0 20px; }
  .shadow-premium { box-shadow: 0 10px 40px rgba(124, 58, 237, 0.08); }

  /* BANNER */
  .header-banner { padding: 24px 30px; color: white; border-radius: 20px 20px 0 0; }
  .purple-theme { background: linear-gradient(135deg, #7c3aed, #6d28d9); }
  .page-header { display: flex; justify-content: space-between; align-items: center; }
  .title-sec { display: flex; gap: 15px; align-items: center; }
  .title-sec h1 { font-size: 1.6rem; font-weight: 950; color: white; margin: 0; letter-spacing: -0.03em; }
  .title-sec p { color: rgba(255,255,255,0.85); font-weight: 600; margin: 4px 0 0; font-size: 0.85rem; }
  .icon-box { background: rgba(255,255,255,0.2); width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 1.3rem; }

  /* FILTROS */
  .filters-card { background: white; border: 1.5px solid #e2e8f0; border-top: none; border-bottom: none; padding: 15px 30px; }
  .inner-filters { display: flex; justify-content: space-between; align-items: center; gap: 20px; }
  .tipo-chips { display: flex; gap: 8px; }
  .chip { padding: 6px 14px; border-radius: 10px; background: #f8fafc; color: #64748b; font-weight: 900; border: 1.5px solid #f1f5f9; font-size: 0.65rem; cursor: pointer; transition: 0.2s; }
  .chip.active { background: #7c3aed; color: white; border-color: #7c3aed; box-shadow: 0 4px 10px rgba(124, 58, 237, 0.2); }
  
  .search-input-box { background: #f1f5f9; padding: 8px 15px; border-radius: 12px; display: flex; align-items: center; gap: 10px; min-width: 320px; border: 1.5px solid #e2e8f0; }
  .search-input-box input { border: none; background: transparent; width: 100%; font-weight: 700; color: #1e293b; outline: none; }
  .s-icon { font-size: 1rem; }

  /* TABLA */
  .table-container { background: white; border-radius: 0 0 24px 24px; border: 1.5px solid #e2e8f0; border-top: none; overflow: hidden; }
  .modern-table { width: 100%; border-collapse: collapse; }
  .modern-table th { background: #fdfbff; padding: 15px 20px; text-align: left; font-size: 0.65rem; font-weight: 950; color: #7c3aed; text-transform: uppercase; letter-spacing: 0.1em; border-bottom: 2.5px solid #f5f3ff; }
  .modern-table td { padding: 14px 20px; border-bottom: 1px solid #f8fafc; font-size: 0.92rem; vertical-align: middle; }

  .code-badge { background: #f5f3ff; color: #7c3aed; padding: 4px 10px; border-radius: 8px; font-weight: 950; font-family: monospace; font-size: 0.85rem; border: 1.5px solid #ede9fe; }
  .name-text { color: #1e293b; font-size: 0.95rem; }
  .type-badge { padding: 5px 12px; border-radius: 99px; font-size: 0.7rem; font-weight: 950; text-transform: uppercase; border: 1.5px solid transparent; }
  .type-badge.cliente { background: #ecfdf5; color: #059669; border-color: #d1fae5; }
  .type-badge.proveedor { background: #fff7ed; color: #d97706; border-color: #ffedd5; }
  .type-badge.ambos { background: #f5f3ff; color: #7c3aed; border-color: #ede9fe; }

  .action-btn { width: 34px; height: 34px; border-radius: 10px; border: none; cursor: pointer; transition: 0.2s; font-size: 0.9rem; color: white !important; font-weight: 950; display: flex; align-items: center; justify-content: center; }
  .action-btn.edit { background: #7c3aed; box-shadow: 0 4px 8px rgba(124, 58, 237, 0.2); }
  .action-btn.delete { background: #64748b; }
  .action-btn:hover { transform: translateY(-2px); filter: brightness(1.1); }

  /* MODAL PREMIUM (NUEVA ENTIDAD) */
  .modal-overlay { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.7); display: flex; align-items: center; justify-content: center; z-index: 1000; backdrop-filter: blur(8px); padding: 20px; }
  .modal-premium-card { background: white; width: 100%; max-width: 820px; border-radius: 32px; box-shadow: 0 30px 60px rgba(0,0,0,0.4); display: flex; flex-direction: column; max-height: 90vh; overflow: hidden; }
  
  .modal-p-header { background: linear-gradient(135deg, #2e1065, #6d28d9); padding: 30px 40px; display: flex; justify-content: space-between; align-items: flex-start; color: white; border-bottom: 4px solid #7c3aed; }
  .hdr-main { display: flex; gap: 20px; align-items: center; }
  .hdr-icon { background: rgba(255,255,255,0.2); width: 54px; height: 54px; border-radius: 16px; display: flex; align-items: center; justify-content: center; font-size: 1.8rem; }
  .hdr-main h2 { margin: 0; font-size: 1.4rem; font-weight: 950; letter-spacing: 0.05em; color: #fff; }
  .hdr-main p { margin: 5px 0 0; font-size: 0.85rem; color: rgba(255,255,255,0.7); font-weight: 600; }
  .btn-close { background: rgba(255,255,255,0.1); border: none; color: white; width: 36px; height: 36px; border-radius: 10px; font-weight: 950; cursor: pointer; }
  .btn-close:hover { background: #ef4444; }

  .modal-p-body { padding: 40px; overflow-y: auto; background: #fff; }
  .scroll-custom::-webkit-scrollbar { width: 6px; }
  .scroll-custom::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }

  .form-section-group { border-bottom: 2px solid #f8fafc; padding-bottom: 30px; }
  .no-border { border-bottom: none; }
  .section-hdr { font-size: 0.7rem; font-weight: 950; color: #7c3aed; letter-spacing: 0.15em; margin-bottom: 25px; display: flex; align-items: center; gap: 10px; }
  .section-hdr span { background: #f5f3ff; color: #7c3aed; width: 22px; height: 22px; border-radius: 6px; display: flex; align-items: center; justify-content: center; font-size: 0.65rem; }

  .f-grid-3 { display: grid; grid-template-columns: 1.5fr 1fr 60px; gap: 20px; }
  .f-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
  .f-group { display: flex; flex-direction: column; gap: 8px; }
  .f-group label { font-size: 0.65rem; font-weight: 950; color: #64748b; letter-spacing: 0.05em; }
  
  .p-input, .p-select { padding: 14px 18px; border-radius: 16px; border: 2.5px solid #f1f5f9; background: #f8fafc; font-size: 0.95rem; font-weight: 800; color: #1e293b; transition: 0.2s; box-sizing: border-box; }
  .p-input:focus, .p-select:focus { border-color: #7c3aed; background: #fff; outline: none; box-shadow: 0 0 0 4px rgba(124, 58, 237, 0.1); }
  .dv-input { text-align: center; background: #f1f5f9; color: #7c3aed; border-color: #e2e8f0; }

  /* SELECCIÓN TRIBUTARIA REDISEÑADA */
  .checks-premium-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 12px; }
  .p-check-card { border: 2.5px solid #f1f5f9; background: #fdfbff; padding: 18px 12px; border-radius: 20px; cursor: pointer; transition: 0.2s; position: relative; user-select: none; }
  .p-check-card input { display: none; }
  .check-content { display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; }
  .check-content .icon { font-size: 1.4rem; filter: grayscale(1); transition: 0.3s; }
  .check-content strong { font-size: 0.65rem; font-weight: 950; color: #94a3b8; text-transform: uppercase; line-height: 1.2; }
  
  .p-check-card.active { border-color: #7c3aed; background: #f5f3ff; transform: scale(1.03); }
  .p-check-card.active .icon { filter: grayscale(0); transform: scale(1.2); }
  .p-check-card.active strong { color: #7c3aed; }

  .modal-p-footer { padding: 25px 40px; background: #f8fafc; border-top: 2.5px solid #f1f5f9; display: flex; justify-content: space-between; align-items: center; }
  .btn-submit-premium { background: #7c3aed; color: white; border: none; padding: 16px 32px; border-radius: 18px; font-weight: 950; font-size: 0.9rem; cursor: pointer; transition: 0.25s; box-shadow: 0 10px 20px rgba(124, 58, 237, 0.3); letter-spacing: 0.05em; }
  .btn-submit-premium:hover { transform: translateY(-3px); filter: brightness(1.1); box-shadow: 0 15px 30px rgba(124, 58, 237, 0.4); }
  .btn-cancel { background: transparent; border: none; color: #94a3b8; font-weight: 900; letter-spacing: 0.1em; cursor: pointer; font-size: 0.75rem; }

  /* UTILS */
  .btn-white { background: white; color: #7c3aed; padding: 12px 24px; border-radius: 14px; border: none; font-weight: 950; cursor: pointer; transition: 0.2s; }
  .btn-white:hover { transform: scale(1.05); }
  
  .fadeIn { animation: fadeIn 0.4s ease-out; }
  @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }

  .mt-6 { margin-top: 24px; }
  .mt-5 { margin-top: 20px; }

  @media (max-width: 640px) {
    .f-grid-3, .f-grid-2 { grid-template-columns: 1fr; }
    .modal-p-header, .modal-p-body, .modal-p-footer { padding: 20px; }
    .hdr-icon { display: none; }
  }
</style>
