<script>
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
  let marcas = ['Honda', 'Yamaha', 'Suzuki', 'Kawasaki', 'Ducati'];

  const pb = new PocketBase('http://127.0.0.1:8090');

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
    <div class="title-section">
      <a href="/inventario/gestion" class="back-link">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
        Volver a Gestión
      </a>
      <h1>Crear Nuevo Repuesto</h1>
      <p class="subtitle">Agregue un nuevo producto al inventario del sistema</p>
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
            {#each marcas as marca}
              <option value={marca}>{marca}</option>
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