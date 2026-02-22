<script>
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import PocketBase from 'pocketbase';

  export let data;
  let repuesto = {};
  let mensaje = '';
  let cargando = true;
  let error = '';

  const pb = new PocketBase('http://127.0.0.1:8090');

onMount(async () => {
  try {
    if (data?.producto) {
      repuesto = { 
        ...data.producto,
        porcentaje_iva: data.producto.porcentaje_iva ?? 19
      };
      return;
    }

    // Fallback: intentar cargar manualmente
    const url = new URL(window.location.href);
    const id = url.pathname.split('/').pop();
    
    if (!id) {
      throw new Error('ID no encontrado en la URL');
    }

    let producto;
    try {
      // Intentar método nuevo
      producto = await pb.collection('productos').get(id);
    } catch (e) {
      // Intentar método antiguo
      producto = await pb.collection('productos').getOne(id);
    }

    repuesto = { 
      ...producto,
      porcentaje_iva: producto.porcentaje_iva ?? 19
    };

  } catch (err) {
    console.error('Error al cargar producto:', err);
    error = '❌ No se pudo cargar el repuesto: ' + err.message;
  } finally {
    cargando = false;
  }
});  

  async function actualizarRepuesto() {
    if (!repuesto.id) {
      mensaje = '❌ ID del producto no disponible';
      return;
    }

    try {
      await pb.collection('productos').update(repuesto.id, repuesto);
      mensaje = '✅ Repuesto actualizado exitosamente';
      setTimeout(() => goto('/inventario/gestion'), 2000);
    } catch (err) {
      mensaje = '❌ Error: ' + err.message;
    }
  }
</script>

<div class="page-container">
  <div class="page-header">
    <div class="title-section">
      <a href="/inventario/gestion" class="back-link">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
        Volver a Gestión
      </a>
      <h1>Editar Repuesto</h1>
      <p class="subtitle">Modifique los detalles técnicos y financieros del producto</p>
    </div>
  </div>

  {#if cargando}
    <div class="loading-state">
      <div class="spinner"></div>
      <p>Cargando información del producto...</p>
    </div>
  {:else if error || (!repuesto.id && !cargando)}
    <div class="alert alert-error">
      {error || '⚠️ Producto no encontrado. Verifica la URL.'}
    </div>
  {:else}
    {#if mensaje}
      <div class="alert {mensaje.includes('Error') ? 'alert-error' : 'alert-success'}">
        {mensaje}
      </div>
    {/if}

    <div class="card form-card">
      <form on:submit|preventDefault={actualizarRepuesto}>
        
        <div class="form-section-title">Información Principal</div>
        <div class="form-grid">
          <div class="form-group full-width">
            <label>Nombre del Producto <span class="required">*</span></label>
            <input bind:value={repuesto.nombre} required class="modern-input" />
          </div>
          
          <div class="form-group">
            <label>Marca <span class="required">*</span></label>
            <select bind:value={repuesto.marca} required class="modern-select">
              <option value="">Seleccione...</option>
              <option value="Honda">Honda</option>
              <option value="Yamaha">Yamaha</option>
              <option value="Suzuki">Suzuki</option>
              <option value="Kawasaki">Kawasaki</option>
              <option value="Ducati">Ducati</option>
            </select>
          </div>
          
          <div class="form-group">
            <label>Categoría <span class="required">*</span></label>
            <select bind:value={repuesto.categoria} required class="modern-select">
              <option value="">Seleccione...</option>
              <option value="Motor">Motor</option>
              <option value="Frenos">Frenos</option>
              <option value="Suspensión">Suspensión</option>
              <option value="Transmisión">Transmisión</option>
              <option value="Eléctrico">Eléctrico</option>
            </select>
          </div>
        </div>

        <div class="divider"></div>
        <div class="form-section-title">Detalles Técnicos & Financieros</div>
        
        <div class="form-grid">
          <div class="form-group">
            <label>Modelo de Moto</label>
            <input bind:value={repuesto.modelo_moto} class="modern-input" />
          </div>
          
          <div class="form-group">
            <label>Cód. Referencia</label>
            <input bind:value={repuesto.referencia} class="modern-input" />
          </div>
          
          <div class="form-group">
            <label>Stock Actual</label>
            <div class="input-with-icon">
              <span class="prefix">📦</span>
              <input type="number" min="0" bind:value={repuesto.stock} class="modern-input pl-10" />
            </div>
          </div>
        </div>

        <div class="form-grid mt-4">
          <div class="form-group">
            <label>Costo Unitario <span class="text-xs font-normal text-muted">(Compra)</span></label>
            <div class="input-with-icon">
              <span class="prefix">$</span>
              <input type="number" min="0" step="0.01" bind:value={repuesto.costo_unitario} class="modern-input pl-8" />
            </div>
          </div>

          <div class="form-group">
            <label>Precio Unitario <span class="text-xs font-normal text-muted">(Venta)</span></label>
            <div class="input-with-icon">
              <span class="prefix">$</span>
              <input type="number" min="0" step="0.01" bind:value={repuesto.precio_unitario} class="modern-input pl-8" />
            </div>
          </div>

          <div class="form-group">
            <label>Impuesto (IVA)</label>
            <div class="input-with-icon right-icon">
              <input type="number" min="0" max="100" bind:value={repuesto.porcentaje_iva} class="modern-input pr-8" />
              <span class="suffix">%</span>
            </div>
          </div>
        </div>

        <div class="divider"></div>
        <div class="form-section-title">Información Adicional & Estado</div>

        <div class="form-grid">
          <div class="form-group full-width">
            <label>Descripción del Producto</label>
            <textarea bind:value={repuesto.descripcion} class="modern-textarea"></textarea>
          </div>
          
          <div class="form-group full-width">
            <label>URL de la Imagen</label>
            <input bind:value={repuesto.imagen_url} class="modern-input" />
          </div>

          <div class="form-group full-width">
            <label class="toggle-container">
              <span class="toggle-label">Estado del Producto (Activo/Inactivo)</span>
              <div class="toggle-switch">
                <input type="checkbox" bind:checked={repuesto.activo} class="sr-only" />
                <div class="toggle-bg {repuesto.activo ? 'bg-primary' : 'bg-muted'}"></div>
                <div class="toggle-knob {repuesto.activo ? 'knob-on' : 'knob-off'}"></div>
              </div>
            </label>
          </div>
        </div>

        <div class="form-actions">
          <button type="button" on:click={() => goto('/inventario/gestion')} class="btn btn-secondary">
            Cancelar
          </button>
          <button type="submit" class="btn btn-primary">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
            Guardar Cambios
          </button>
        </div>
      </form>
    </div>
  {/if}
</div>

<style>
  .page-container {
    max-width: 900px;
    margin: 0 auto;
    animation: fadeIn 0.3s ease-in-out;
  }

  .page-header {
    margin-bottom: 24px;
  }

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

  .form-card {
    padding: 32px;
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

  .form-grid { 
    display: grid; 
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); 
    gap: 20px; 
  }
  
  .full-width { grid-column: 1 / -1; }
  
  .form-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  label {
    font-size: 0.9rem;
    font-weight: 600;
    color: var(--text-secondary);
  }
  
  .required { color: var(--danger); font-weight: bold; }
  .text-xs { font-size: 0.75rem; }
  .font-normal { font-weight: 400; }
  .text-muted { color: var(--text-muted); }

  .modern-input, .modern-select, .modern-textarea {
    width: 100%;
    padding: 10px 14px;
    font-size: 0.95rem;
    line-height: 1.5;
    color: var(--text-primary);
    background-color: var(--bg-main);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    transition: all 0.2s ease-in-out;
  }
  
  .modern-input:hover, .modern-select:hover, .modern-textarea:hover {
    border-color: #cbd5e1;
  }

  .modern-input:focus, .modern-select:focus, .modern-textarea:focus {
    outline: none;
    border-color: var(--primary);
    background-color: var(--bg-surface);
    box-shadow: 0 0 0 3px var(--primary-light);
  }

  .modern-textarea {
    min-height: 100px;
    resize: vertical;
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

  .suffix {
    position: absolute;
    right: 12px;
    color: var(--text-muted);
    font-weight: 600;
    pointer-events: none;
  }

  .pl-8 { padding-left: 2rem !important; }
  .pl-10 { padding-left: 2.2rem !important; }
  .pr-8 { padding-right: 2rem !important; }

  .divider {
    height: 1px;
    background-color: var(--border);
    margin: 32px 0;
  }

  .mt-4 { margin-top: 16px; }

  /* Toggle Switch */
  .toggle-container {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 16px;
    background: var(--bg-main);
    border-radius: var(--radius-md);
    border: 1px solid var(--border);
    cursor: pointer;
    margin-top: 8px;
  }
  .toggle-label { font-weight: 600; color: var(--text-primary); }
  .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); border: 0; }
  .toggle-switch { position: relative; width: 44px; height: 24px; }
  .toggle-bg { position: absolute; inset: 0; border-radius: 999px; transition: background-color 0.2s; }
  .bg-primary { background-color: var(--success); }
  .bg-muted { background-color: #cbd5e1; }
  .toggle-knob { position: absolute; top: 2px; left: 2px; height: 20px; width: 20px; background: white; border-radius: 50%; box-shadow: 0 1px 2px rgba(0,0,0,0.2); transition: transform 0.2s; }
  .knob-on { transform: translateX(20px); }
  .knob-off { transform: translateX(0); }

  .form-actions { 
    display: flex; 
    justify-content: flex-end;
    gap: 12px; 
    margin-top: 32px; 
    padding-top: 24px;
    border-top: 1px solid var(--border);
  }

  .btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 20px;
    font-size: 0.95rem;
    font-weight: 600;
    border-radius: var(--radius-md);
    cursor: pointer;
    transition: all 0.2s;
    border: 1px solid transparent;
  }

  .btn-primary {
    background: var(--primary);
    color: white;
    box-shadow: 0 2px 4px rgba(59, 130, 246, 0.3);
  }

  .btn-primary:hover {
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

  .loading-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 64px;
    color: var(--text-muted);
  }
  .spinner {
    width: 32px;
    height: 32px;
    border: 3px solid var(--border);
    border-top-color: var(--primary);
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin-bottom: 16px;
  }

  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @media (max-width: 640px) {
    .form-card { padding: 20px; }
    .form-actions { flex-direction: column-reverse; }
    .btn { width: 100%; justify-content: center; }
  }
</style>