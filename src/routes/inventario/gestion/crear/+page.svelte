<script>
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import PocketBase from 'pocketbase';

  let nuevoRepuesto = {
    nombre: '',
    descripcion: '',
    precio_unitario: 0,
    costo_unitario: 0,
    stock: 0,
    categoria: '',
    marca: '',
    modelo_moto: '',
    referencia: '',
    imagen_url: '',
    porcentaje_iva: 19, // ✅ Campo IVA agregado
    activo: true
  };
  let mensaje = '';
  let categorias = ['Motor', 'Frenos', 'Suspensión', 'Transmisión', 'Eléctrico'];
  let listaMarcas = [];

  const pb = new PocketBase('http://127.0.0.1:8090');

  onMount(async () => {
    try {
      listaMarcas = await pb.collection('marcas').getFullList({ sort: 'nombre_marca' });
    } catch (e) {
      console.error('Error al cargar marcas:', e);
    }
  });

  async function crearRepuesto() {
    try {
      await pb.collection('productos').create(nuevoRepuesto);
      mensaje = '✅ Repuesto creado exitosamente';
      setTimeout(() => goto('/inventario/gestion'), 2000);
    } catch (err) {
      mensaje = '❌ Error: ' + err.message;
    }
  }
</script>

<div class="page-container">
  <div class="page-header">
    <a href="/inventario/gestion" class="back-link">← Volver a Gestión</a>
    <div class="header-banner green-theme">
      <div class="banner-inner">
        <div class="title-group">
          <div class="icon-box">📦</div>
          <div><h1>Nuevo Repuesto</h1><p>Inventario y Gestión de Productos</p></div>
        </div>
      </div>
    </div>
  </div>

  {#if mensaje}
    <div class="alert {mensaje.includes('Error') ? 'alert-error' : 'alert-success'}">
      {mensaje}
    </div>
  {/if}

  <div class="card form-card">
    <form on:submit|preventDefault={crearRepuesto}>
      
      <div class="form-section-title">Información Principal</div>
      <div class="form-grid">
        <div class="form-group full-width">
          <label>Nombre del Producto <span class="required">*</span></label>
          <input bind:value={nuevoRepuesto.nombre} required placeholder="Ej. Alternador Bajaj Pulsar 200 NS" class="modern-input" />
        </div>
        
        <div class="form-group">
          <label>Marca <span class="required">*</span></label>
          <select bind:value={nuevoRepuesto.marca} required class="modern-select">
            <option value="">Seleccione una marca...</option>
            {#each listaMarcas as m}
              <option value={m.id}>{m.nombre_marca}</option>
            {/each}
          </select>
        </div>
        
        <div class="form-group">
          <label>Categoría <span class="required">*</span></label>
          <select bind:value={nuevoRepuesto.categoria} required class="modern-select">
            <option value="">Seleccione una categoría...</option>
            {#each categorias as cat}
              <option value={cat}>{cat}</option>
            {/each}
          </select>
        </div>
      </div>

      <div class="divider"></div>
      <div class="form-section-title">Detalles Técnicos & Financieros</div>
      
      <div class="form-grid">
        <div class="form-group">
          <label>Modelo de Moto Compatible</label>
          <input bind:value={nuevoRepuesto.modelo_moto} placeholder="Ej: NMAX, R15" class="modern-input" />
        </div>
        
        <div class="form-group">
          <label>Cód. Referencia</label>
          <input bind:value={nuevoRepuesto.referencia} placeholder="Ej: REF-00123" class="modern-input" />
        </div>
        
        <div class="form-group">
          <label>Stock Inicial</label>
          <div class="input-with-icon">
            <span class="prefix">📦</span>
            <input type="number" min="0" bind:value={nuevoRepuesto.stock} class="modern-input pl-10" />
          </div>
        </div>
      </div>

      <div class="form-grid mt-4">
        <div class="form-group">
          <label>Costo Unitario <span class="text-xs font-normal text-muted">(Compra)</span></label>
          <div class="input-with-icon">
            <span class="prefix">$</span>
            <input type="number" min="0" step="0.01" bind:value={nuevoRepuesto.costo_unitario} class="modern-input pl-8" />
          </div>
        </div>

        <div class="form-group">
          <label>Precio Unitario <span class="text-xs font-normal text-muted">(Venta)</span></label>
          <div class="input-with-icon">
            <span class="prefix">$</span>
            <input type="number" min="0" step="0.01" bind:value={nuevoRepuesto.precio_unitario} class="modern-input pl-8" />
          </div>
        </div>

        <div class="form-group">
          <label>Impuesto (IVA)</label>
          <div class="input-with-icon right-icon">
            <input type="number" min="0" max="100" bind:value={nuevoRepuesto.porcentaje_iva} placeholder="19" class="modern-input pr-8" />
            <span class="suffix">%</span>
          </div>
        </div>
      </div>

      <div class="divider"></div>
      <div class="form-section-title">Información Adicional</div>

      <div class="form-grid">
        <div class="form-group full-width">
          <label>Descripción del Producto</label>
          <textarea bind:value={nuevoRepuesto.descripcion} class="modern-textarea" placeholder="Breve descripción del repuesto y sus características principales..."></textarea>
        </div>
        
        <div class="form-group full-width">
          <label>URL de la Imagen <span class="text-xs font-normal text-muted">(Opcional)</span></label>
          <input bind:value={nuevoRepuesto.imagen_url} placeholder="https://ejemplo.com/imagen.jpg" class="modern-input" />
        </div>
      </div>

      <div class="form-actions">
        <button type="button" on:click={() => goto('/inventario/gestion')} class="btn btn-secondary">
          Cancelar
        </button>
        <button type="submit" class="btn btn-primary">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
          Guardar Repuesto
        </button>
      </div>
    </form>
  </div>
</div>

<style>
  :global(:root) {
    --inv-primary: #10b981; /* Verde esmeralda (pastel fuerte) */
    --inv-primary-light: #ecfdf5; /* Verde pastel muy suave */
    --inv-primary-hover: #047857; /* Verde pino profundo */
    --inv-border: #a7f3d0;
    --inv-border-light: #e2e8f0;
    --inv-bg-surface: #ffffff;
    --inv-bg-main: #f8fafc;
    --inv-text-primary: #1e293b;
    --inv-text-secondary: #475569;
    --inv-text-muted: #94a3b8;
    --inv-danger: #ef4444;
  }

  .header-banner { background: linear-gradient(135deg, #10b981, #059669); border-radius: 20px; padding: 18px 35px; color: white; box-shadow: 0 8px 25px rgba(16, 185, 129, 0.25); margin-bottom: 24px; }
  .banner-inner { display: flex; justify-content: space-between; align-items: center; }
  .title-group { display: flex; gap: 15px; align-items: center; }
  .icon-box { background: rgba(255,255,255,0.25); width: 50px; height: 50px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 1.6rem; }
  .header-banner h1 { margin: 0 0 4px 0; font-size: 1.7rem; font-weight: 950; }
  .header-banner p { margin: 0; font-weight: 800; font-size: 0.9rem; opacity: 0.9; }

  .page-container {
    max-width: 900px;
    margin: 0 auto;
    padding: 20px;
    animation: fadeIn 0.3s ease-in-out;
  }

  .page-header { margin-bottom: 8px; }

  .back-link {
    display: inline-flex; align-items: center; gap: 6px; font-size: 0.85rem; font-weight: 950;
    color: var(--inv-primary-hover); text-decoration: none; margin-bottom: 12px; transition: color 0.2s;
  }
  .back-link:hover { color: #064e3b; }

  .card { background: var(--inv-bg-surface); border-radius: 20px; box-shadow: 0 10px 30px rgba(0,0,0,0.03); border: 2px solid var(--inv-border-light); }
  .form-card { padding: 35px; }

  .form-section-title { font-size: 1rem; font-weight: 900; color: var(--inv-primary); margin-bottom: 25px; display: flex; align-items: center; gap: 10px; }
  .form-section-title::before { content: ''; display: block; width: 6px; height: 16px; background: var(--inv-primary); border-radius: 6px; }

  .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 20px; }
  .full-width { grid-column: 1 / -1; }
  .form-group { display: flex; flex-direction: column; gap: 8px; }

  label { font-size: 0.72rem; font-weight: 800; color: var(--inv-text-secondary); text-transform: uppercase; letter-spacing: 0.5px; }
  .required { color: var(--inv-danger); font-weight: 950; font-size: 0.85rem; margin-left: 2px; }
  .text-xs { font-size: 0.65rem; font-weight: 800; letter-spacing: 0;}
  .font-normal { font-weight: 800; }
  .text-muted { color: var(--inv-text-muted); }

  .modern-input, .modern-select, .modern-textarea {
    width: 100%; padding: 12px 16px; font-size: 0.85rem; font-weight: 700; color: var(--inv-text-primary);
    background-color: var(--inv-bg-main); border: 2px solid var(--inv-border-light); border-radius: 12px; transition: all 0.2s ease-in-out;
    box-sizing: border-box;
  }
  
  .modern-input:hover, .modern-select:hover, .modern-textarea:hover { border-color: #cbd5e1; }

  .modern-input:focus, .modern-select:focus, .modern-textarea:focus {
    outline: none; border-color: var(--inv-primary); background-color: var(--inv-bg-surface);
    box-shadow: 0 0 0 4px rgba(37,99,235,0.15);
  }

  .modern-textarea { min-height: 120px; resize: vertical; }

  .input-with-icon { position: relative; display: flex; align-items: center; }
  .prefix { position: absolute; left: 14px; color: var(--inv-primary); font-weight: 950; pointer-events: none; font-size: 0.95rem; }
  .suffix { position: absolute; right: 14px; color: var(--inv-primary); font-weight: 950; pointer-events: none; font-size: 0.95rem; }

  .pl-8 { padding-left: 2.2rem !important; }
  .pl-10 { padding-left: 2.5rem !important; }
  .pr-8 { padding-right: 2.2rem !important; }

  .divider { height: 2px; background-color: var(--inv-primary-light); margin: 35px 0; border-radius: 2px; }
  .mt-4 { margin-top: 16px; }

  .form-actions { display: flex; justify-content: flex-end; gap: 15px; margin-top: 35px; padding-top: 25px; border-top: 2px solid var(--inv-border-light); }

  .btn { display: inline-flex; align-items: center; gap: 8px; padding: 12px 24px; font-size: 0.85rem; font-weight: 900; border-radius: 12px; cursor: pointer; transition: all 0.2s; border: none; }
  
  .btn-primary { background: linear-gradient(135deg, var(--inv-primary), var(--inv-primary-hover)); color: white; box-shadow: 0 8px 20px rgba(16, 185, 129, 0.25); border: none;}
  .btn-primary:hover { box-shadow: 0 10px 25px rgba(16, 185, 129, 0.4); transform: translateY(-2px); }

  .btn-secondary { background: var(--inv-bg-main); color: var(--inv-text-secondary); border: 2px solid var(--inv-border-light); }
  .btn-secondary:hover { background: #e2e8f0; color: var(--inv-text-primary); }

  .alert { padding: 18px 20px; border-radius: 15px; margin-bottom: 25px; font-weight: 800; display: flex; align-items: center; gap: 12px; }
  .alert-success { background: #ecfdf5; color: #059669; border: 2px solid #a7f3d0; }
  .alert-error { background: #fef2f2; color: #dc2626; border: 2px solid #fecaca; }

  @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

  @media (max-width: 640px) {
    .form-card { padding: 20px; }
    .form-actions { flex-direction: column-reverse; }
    .btn { width: 100%; justify-content: center; }
  }
</style>