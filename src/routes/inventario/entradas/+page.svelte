<!-- src/routes/inventario/entradas/+page.svelte -->
<script>
  import { onMount } from 'svelte';
  import PocketBase from 'pocketbase';
  import ProductAutocomplete from '$lib/components/ProductAutocomplete.svelte';

  let productos = [];
  let nuevoMovimiento = {
    producto: '',
    cantidad: 1,
    costo_unitario: 0,
    nit_proveedor: '',
    nombre_proveedor: '',
    tipo_documento: 'Factura',
    numero_documento: '',
    porcentaje_iva: 19,
    valor_total: 0,
    motivo: 'Compra de proveedor',
    fecha: new Date().toISOString().split('T')[0],
    usuario: 'luormoc'
  };
  let mensaje = '';

  const pb = new PocketBase('http://127.0.0.1:8090');

  async function cargarProductos() {
    try {
      const res = await pb.collection('productos').getFullList({ sort: 'nombre' });
      productos = res;
    } catch (err) {
      mensaje = '❌ Error al cargar productos: ' + err.message;
    }
  }

  // Calcular valor total automáticamente
  $: {
    if (nuevoMovimiento.costo_unitario && nuevoMovimiento.cantidad) {
      const subtotal = nuevoMovimiento.costo_unitario * nuevoMovimiento.cantidad;
      const iva = subtotal * (nuevoMovimiento.porcentaje_iva / 100);
      nuevoMovimiento.valor_total = subtotal + iva;
    }
  }

  async function registrarEntrada() {
    try {
      if (!nuevoMovimiento.producto) {
        mensaje = '❌ Selecciona un producto';
        return;
      }
      if (!nuevoMovimiento.costo_unitario) {
        mensaje = '❌ El costo unitario es requerido';
        return;
      }

      // ✅ CORRECTO: producto como string ID (no objeto)
      await pb.collection('movimientos_inventario').create({
        ...nuevoMovimiento,
        tipo: 'Entrada'
      });

      // Actualizar stock y costo promedio
      const productoActual = productos.find(p => p.id === nuevoMovimiento.producto);
      if (!productoActual) {
        mensaje = '❌ Producto no encontrado para actualizar stock';
        return;
      }

      const stockActual = productoActual.stock || 0;
      const costoActual = productoActual.costo_unitario || 0;
      
      const nuevoStock = stockActual + nuevoMovimiento.cantidad;
      const nuevoCostoPromedio = ((costoActual * stockActual) + 
                                (nuevoMovimiento.costo_unitario * nuevoMovimiento.cantidad)) / nuevoStock;

      await pb.collection('productos').update(nuevoMovimiento.producto, {
        stock: nuevoStock,
        costo_unitario: nuevoCostoPromedio
      });

      mensaje = '✅ Entrada registrada y stock actualizado';
      
      // Reset form
      nuevoMovimiento = {
        producto: '',
        cantidad: 1,
        costo_unitario: 0,
        nit_proveedor: '',
        nombre_proveedor: '',
        tipo_documento: 'Factura',
        numero_documento: '',
        porcentaje_iva: 19,
        valor_total: 0,
        motivo: 'Compra de proveedor',
        fecha: new Date().toISOString().split('T')[0],
        usuario: 'luormoc'
      };
    } catch (err) {
      console.error('Error completo:', err);
      mensaje = '❌ Error: ' + (err.message || 'Desconocido');
    }
  }

  onMount(cargarProductos);
</script>

<div class="page-container">
  <div class="page-header">
    <div class="title-section">
      <a href="/inventario/gestion" class="back-link">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
        Volver a Gestión
      </a>
      <h1>Registrar Entrada</h1>
      <p class="subtitle">Ingrese nuevos lotes de repuestos al inventario</p>
    </div>
  </div>

  {#if mensaje}
    <div class="alert {mensaje.includes('Error') ? 'alert-error' : 'alert-success'}">
      {mensaje}
    </div>
  {/if}

  <form on:submit|preventDefault={registrarEntrada} class="form-layout">
    
    <!-- Left Column: Main Info -->
    <div class="form-col layout-main">
      <div class="card form-card">
        <div class="form-section-title">Detalles del Ítem</div>
        
        <div class="form-group full-width">
          <label>Producto a Ingresar <span class="required">*</span></label>
          <ProductAutocomplete 
            bind:value={nuevoMovimiento.producto} 
            {productos} 
            required 
          />
        </div>
        
        <div class="form-grid mt-4">
          <div class="form-group">
            <label>Cantidad <span class="required">*</span></label>
            <div class="input-with-icon">
              <span class="prefix">📦</span>
              <input type="number" min="1" bind:value={nuevoMovimiento.cantidad} required class="modern-input pl-10" />
            </div>
          </div>
          
          <div class="form-group">
            <label>Costo Unitario ($) <span class="required">*</span></label>
            <div class="input-with-icon">
              <span class="prefix">$</span>
              <input type="number" min="0" step="0.01" bind:value={nuevoMovimiento.costo_unitario} required class="modern-input pl-8" />
            </div>
          </div>
        </div>
      </div>

      <div class="card form-card mt-6">
        <div class="form-section-title">Documento Soporte</div>
        
        <div class="form-grid">
          <div class="form-group">
            <label>Tipo de Documento</label>
            <select bind:value={nuevoMovimiento.tipo_documento} class="modern-select">
              <option value="Factura">Factura de Compra</option>
              <option value="Remision">Remisión</option>
            </select>
          </div>
          
          <div class="form-group">
            <label>N° de Documento</label>
            <div class="input-with-icon">
              <span class="prefix">📄</span>
              <input type="text" bind:value={nuevoMovimiento.numero_documento} placeholder="Ej: FC-00123" class="modern-input pl-10" />
            </div>
          </div>
        </div>

        <div class="divider"></div>
        <div class="form-section-title">Datos del Proveedor</div>

        <div class="form-grid">
          <div class="form-group">
            <label>NIT del Proveedor</label>
            <input type="text" bind:value={nuevoMovimiento.nit_proveedor} placeholder="Ej: 901234567-8" class="modern-input" />
          </div>
          
          <div class="form-group">
            <label>Nombre Fiscal</label>
            <input type="text" bind:value={nuevoMovimiento.nombre_proveedor} placeholder="Razón social" class="modern-input" />
          </div>
        </div>
      </div>
    </div>

    <!-- Right Column: Financials & Submit -->
    <div class="form-col layout-sidebar">
      <div class="card form-card sticky-sidebar">
        <div class="form-section-title">Resumen Financiero</div>
        
        <div class="form-group">
          <label>Impuesto Aplicado (IVA)</label>
          <div class="input-with-icon right-icon">
            <input type="number" min="0" max="100" bind:value={nuevoMovimiento.porcentaje_iva} class="modern-input pr-8" />
            <span class="suffix">%</span>
          </div>
        </div>
        
        <div class="summary-box mt-4">
          <div class="summary-row">
            <span>Subtotal:</span>
            <span>${(nuevoMovimiento.costo_unitario * nuevoMovimiento.cantidad || 0).toFixed(2)}</span>
          </div>
          <div class="summary-row">
            <span>IVA ({nuevoMovimiento.porcentaje_iva || 0}%):</span>
            <span>${((nuevoMovimiento.costo_unitario * nuevoMovimiento.cantidad * (nuevoMovimiento.porcentaje_iva / 100)) || 0).toFixed(2)}</span>
          </div>
          <div class="summary-divider"></div>
          <div class="summary-row total">
            <span>Valor Total:</span>
            <span class="text-primary">${(nuevoMovimiento.valor_total || 0).toFixed(2)}</span>
          </div>
          
          <!-- Hidden input just to keep logic happy if it needs to be read -->
          <input type="hidden" bind:value={nuevoMovimiento.valor_total} />
        </div>

        <div class="divider"></div>
        
        <div class="form-group">
          <label>Motivo de Entrada <span class="required">*</span></label>
          <input type="text" bind:value={nuevoMovimiento.motivo} required placeholder="Ej: Compra, Ajuste positivo" class="modern-input" />
        </div>
        
        <div class="form-group mt-4">
          <label>Fecha de Registro <span class="required">*</span></label>
          <input type="date" bind:value={nuevoMovimiento.fecha} required class="modern-input" />
        </div>

        <div class="mt-6">
          <button type="submit" class="btn btn-primary w-full justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
            Confirmar Entrada
          </button>
        </div>
      </div>
    </div>

  </form>
</div>

<style>
  .page-container {
    max-width: 1100px;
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

  /* Form Layout */
  .form-layout {
    display: grid;
    grid-template-columns: 1fr 350px;
    gap: 24px;
    align-items: start;
  }

  .mt-6 { margin-top: 24px; }

  /* Components */
  .card {
    background: var(--bg-surface);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-sm);
    border: 1px solid var(--border);
  }

  .form-card { padding: 24px; }

  .form-section-title {
    font-size: 1.05rem;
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
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); 
    gap: 16px; 
  }
  
  .full-width { grid-column: 1 / -1; }
  
  .form-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  label {
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--text-secondary);
  }
  
  .required { color: var(--danger); font-weight: bold; }
  .text-xs { font-size: 0.75rem; }
  .font-normal { font-weight: 400; }
  .text-muted { color: var(--text-muted); }
  .text-primary { color: var(--primary); }

  .modern-input, .modern-select, .modern-textarea {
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
  
  .modern-input:hover, .modern-select:hover { border-color: #cbd5e1; }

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
    margin: 24px 0;
  }

  .mt-4 { margin-top: 16px; }

  /* Summary Box */
  .summary-box {
    background: var(--primary-light);
    border-radius: var(--radius-md);
    padding: 16px;
    border: 1px dashed var(--primary);
  }

  .summary-row {
    display: flex;
    justify-content: space-between;
    font-size: 0.9rem;
    color: var(--text-secondary);
    margin-bottom: 8px;
  }
  
  .summary-divider {
    height: 1px;
    background: rgba(59, 130, 246, 0.2);
    margin: 12px 0;
  }

  .summary-row.total {
    font-size: 1.2rem;
    font-weight: 800;
    color: var(--text-primary);
    margin-bottom: 0;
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

  .btn-primary {
    background: var(--success);
    color: white;
    box-shadow: 0 2px 4px rgba(16, 185, 129, 0.3);
  }

  .btn-primary:hover {
    background: #059669; /* darker emerald */
    box-shadow: 0 4px 6px rgba(16, 185, 129, 0.4);
    transform: translateY(-1px);
  }

  .w-full { width: 100%; }
  .justify-center { justify-content: center; }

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

  @media (max-width: 900px) {
    .form-layout { grid-template-columns: 1fr; }
  }
</style>