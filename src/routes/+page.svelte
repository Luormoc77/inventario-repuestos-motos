<!-- src/routes/+page.svelte -->
<script>
  import { onMount } from 'svelte';
  import { cart } from '$lib/stores/cart.js';
  import AddToQuoteButton from '$lib/components/AddToQuoteButton.svelte';

  export let data;

  // Filtros
  let filtroNombre = '';
  let filtroPrecioMin = 0;
  let filtroPrecioMax = 1000000;
  let filtroDisponible = true;

  // Filtrar productos (usando campos reales)
  $: repuestosFiltrados = data.repuestos?.filter(item => {
    const nombre = item.nombre || '';
    const marca = item.marca || '';
    const modelo = item.modelo_moto || '';
    const precio = item.precio_unitario ?? 0;
    const activo = item.activo ?? false;

    // Búsqueda por nombre, marca o modelo
    const busqueda = filtroNombre.trim().toLowerCase();
    const coincideNombre = !busqueda || 
      nombre.toLowerCase().includes(busqueda) ||
      marca.toLowerCase().includes(busqueda) ||
      modelo.toLowerCase().includes(busqueda);

    // Rango de precio
    const enRangoPrecio = precio >= filtroPrecioMin && precio <= filtroPrecioMax;

    // Disponibilidad
    const disponible = !filtroDisponible || activo;

    return coincideNombre && enRangoPrecio && disponible;
  }) || [];

  // Error desde +page.js
  $: error = data.error;
</script>

<div class="page-container">
  <!-- Header & Navigation -->
  <div class="header-actions">
    <div class="title-section">
      <h1>Dashboard de Inventario</h1>
      <p class="subtitle">Catálogo completo de repuestos y accesorios</p>
    </div>
    
    <div class="nav-links">
      <a href="/cotizacion" class="btn-quote">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
        Cotización Activa
        {#if $cart.length > 0}
          <span class="badge">{$cart.length}</span>
        {/if}
      </a>
    </div>
  </div>

  <!-- Estadísticas -->
  {#if data.stats}
    <div class="metrics-grid">
      <div class="metric-card">
        <div class="metric-icon bg-blue">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>
        </div>
        <div class="metric-info">
          <span class="metric-label">Total Repuestos</span>
          <span class="metric-value">{data.stats.total.toLocaleString()}</span>
        </div>
      </div>
      
      <div class="metric-card">
        <div class="metric-icon bg-green">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
        </div>
        <div class="metric-info">
          <span class="metric-label">En Stock</span>
          <span class="metric-value">{data.stats.disponibles.toLocaleString()}</span>
        </div>
      </div>
      
      <div class="metric-card">
        <div class="metric-icon bg-purple">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>
        </div>
        <div class="metric-info">
          <span class="metric-label">Categorías</span>
          <span class="metric-value">{data.stats.categorias}</span>
        </div>
      </div>
      
      <div class="metric-card">
        <div class="metric-icon bg-orange">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
        </div>
        <div class="metric-info">
          <span class="metric-label">Marcas</span>
          <span class="metric-value">{data.stats.marcas}</span>
        </div>
      </div>
    </div>
  {/if}

  <!-- Filtros -->
  <div class="filters-card">
    <div class="form-grid">
      <div class="form-group search-col">
        <label for="nombre">Buscar repuestos</label>
        <div class="input-with-icon">
          <span class="prefix">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          </span>
          <input
            id="nombre"
            type="text"
            placeholder="Ej: filtro de aceite, pastillas..."
            bind:value={filtroNombre}
            class="modern-input pl-10"
          />
        </div>
      </div>

      <div class="form-group">
        <label for="precio-min">Precio mínimo ($)</label>
        <div class="input-with-icon">
          <span class="prefix">$</span>
          <input id="precio-min" type="number" min="0" bind:value={filtroPrecioMin} class="modern-input pl-8" />
        </div>
      </div>

      <div class="form-group">
        <label for="precio-max">Precio máximo ($)</label>
        <div class="input-with-icon">
          <span class="prefix">$</span>
          <input id="precio-max" type="number" min="0" bind:value={filtroPrecioMax} class="modern-input pl-8" />
        </div>
      </div>

      <div class="form-group">
        <label for="disponible">Disponibilidad</label>
        <select bind:value={filtroDisponible} class="modern-select">
          <option value={true}>Solo en stock</option>
          <option value={false}>Todos (incl. agotados)</option>
        </select>
      </div>
    </div>
  </div>

  <!-- Resultados de Búsqueda -->
  <div class="results-header">
    <h2>Catálogo</h2>
    <span class="results-count">Mostrando {repuestosFiltrados.length} repuestos</span>
  </div>

  {#if !data.repuestos}
    <div class="state-message">
      <div class="spinner"></div>
      <p>Cargando catálogo...</p>
    </div>
  {:else if error}
    <div class="alert alert-error">{error}</div>
  {:else if repuestosFiltrados.length === 0}
    <div class="state-message empty-state">
      <span class="icon">🔍</span>
      <h3>No se encontraron resultados</h3>
      <p>Intenta ajustar o borrar los filtros de búsqueda.</p>
    </div>
  {:else}
    <div class="product-grid">
      {#each repuestosFiltrados as repuesto}
        <div class="product-card">
          <div class="product-image">
            <img src={repuesto.imagen_url || 'https://via.placeholder.com/400x300?text=Sin+imagen'} alt={repuesto.nombre} loading="lazy" />
            <div class="product-badges">
              {#if repuesto.activo && (repuesto.stock ?? 0) > 0}
                <span class="badge badge-success">En Stock</span>
              {:else}
                <span class="badge badge-danger">Agotado</span>
              {/if}
            </div>
          </div>
          
          <div class="product-info">
            <h3 class="product-title" title={repuesto.nombre}>{repuesto.nombre}</h3>
            
            <div class="product-meta">
              <span class="meta-item">{repuesto.marca || 'N/A'}</span>
              <span class="meta-separator">•</span>
              <span class="meta-item">{repuesto.categoria || 'Genérico'}</span>
            </div>

            <div class="product-details">
              <span class="model" title={repuesto.modelo_moto || 'Universal'}>🏍️ {repuesto.modelo_moto || 'Universal'}</span>
              <span class="stock-count">📦 {repuesto.stock ?? 0} und.</span>
            </div>

            <div class="product-price">
              ${(repuesto.precio_unitario ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            
            <div class="product-action">
              <AddToQuoteButton {repuesto} />
            </div>
          </div>
        </div>
      {/each}
    </div>
  {/if}
</div>

<style>
  .page-container {
    max-width: 1400px;
    margin: 0 auto;
    animation: fadeIn 0.3s ease-in-out;
  }

  /* Header Section */
  .header-actions {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-bottom: 24px;
    flex-wrap: wrap;
    gap: 16px;
  }

  .title-section h1 {
    font-size: 2rem;
    font-weight: 800;
    color: var(--text-primary);
    margin: 0 0 6px 0;
    letter-spacing: -0.025em;
  }

  .title-section .subtitle {
    font-size: 1.05rem;
    color: var(--text-muted);
    margin: 0;
  }

  .btn-quote {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 18px;
    background: var(--bg-surface);
    color: var(--text-primary);
    font-weight: 600;
    border-radius: 99px;
    border: 1px solid var(--border);
    text-decoration: none;
    box-shadow: var(--shadow-sm);
    transition: all 0.2s;
    font-size: 0.95rem;
  }

  .btn-quote:hover {
    border-color: var(--primary);
    color: var(--primary);
    transform: translateY(-2px);
    box-shadow: var(--shadow-md);
  }

  .btn-quote .badge {
    background: var(--primary);
    color: white;
    font-size: 0.75rem;
    font-weight: 800;
    padding: 2px 8px;
    border-radius: 12px;
    margin-left: 4px;
  }

  /* Metrics Grid */
  .metrics-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 16px;
    margin-bottom: 32px;
  }

  .metric-card {
    background: var(--bg-surface);
    border-radius: var(--radius-lg);
    border: 1px solid var(--border);
    padding: 20px;
    display: flex;
    align-items: center;
    gap: 16px;
    box-shadow: var(--shadow-sm);
    transition: transform 0.2s;
  }

  .metric-card:hover { transform: translateY(-2px); box-shadow: var(--shadow-md); }

  .metric-icon {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
  }

  .bg-blue { background: linear-gradient(135deg, #3b82f6, #2563eb); }
  .bg-green { background: linear-gradient(135deg, #10b981, #059669); }
  .bg-purple { background: linear-gradient(135deg, #8b5cf6, #6d28d9); }
  .bg-orange { background: linear-gradient(135deg, #f59e0b, #d97706); }

  .metric-info { display: flex; flex-direction: column; }
  .metric-label { font-size: 0.85rem; color: var(--text-muted); font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
  .metric-value { font-size: 1.5rem; font-weight: 800; color: var(--text-primary); margin-top: 2px; }

  /* Filters */
  .filters-card {
    background: var(--bg-surface);
    border-radius: var(--radius-lg);
    border: 1px solid var(--border);
    padding: 24px;
    margin-bottom: 32px;
    box-shadow: var(--shadow-sm);
  }

  .form-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 16px;
    align-items: end;
  }

  @media (min-width: 1024px) {
    .form-grid { grid-template-columns: 2fr 1fr 1fr 1fr; }
  }

  .form-group { display: flex; flex-direction: column; gap: 6px; }
  .filters-card label { font-size: 0.85rem; font-weight: 600; color: var(--text-secondary); }
  
  .modern-input, .modern-select {
    width: 100%;
    padding: 10px 14px;
    font-size: 0.95rem;
    color: var(--text-primary);
    background-color: var(--bg-main);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    transition: all 0.2s;
  }
  
  .modern-input:focus, .modern-select:focus {
    outline: none;
    border-color: var(--primary);
    background-color: var(--bg-surface);
    box-shadow: 0 0 0 3px var(--primary-light);
  }

  .input-with-icon { position: relative; display: flex; align-items: center; }
  .prefix { position: absolute; left: 12px; color: var(--text-muted); display: flex; align-items: center; }
  .pl-8 { padding-left: 1.8rem !important; }
  .pl-10 { padding-left: 2.2rem !important; }

  /* Results Grid */
  .results-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--border);
  }

  .results-header h2 { font-size: 1.4rem; font-weight: 700; color: var(--text-primary); margin: 0; }
  .results-count { font-size: 0.9rem; color: var(--text-muted); font-weight: 500; }

  .product-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 24px;
  }

  .product-card {
    background: var(--bg-surface);
    border-radius: var(--radius-lg);
    border: 1px solid var(--border);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    transition: all 0.2s;
  }

  .product-card:hover {
    transform: translateY(-4px);
    box-shadow: var(--shadow-lg);
    border-color: #cbd5e1;
  }

  .product-image {
    width: 100%;
    height: 200px;
    background: #f1f5f9;
    position: relative;
    border-bottom: 1px solid var(--border);
  }

  .product-image img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    padding: 16px;
  }

  .product-badges {
    position: absolute;
    top: 12px;
    right: 12px;
    display: flex;
    gap: 6px;
  }

  .badge {
    padding: 4px 10px;
    border-radius: 99px;
    font-size: 0.75rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  
  .badge-success { background: var(--success); color: white; box-shadow: 0 2px 4px rgba(16, 185, 129, 0.3);}
  .badge-danger { background: var(--danger); color: white; box-shadow: 0 2px 4px rgba(239, 68, 68, 0.3);}

  .product-info {
    padding: 20px;
    flex: 1;
    display: flex;
    flex-direction: column;
  }

  .product-title {
    font-size: 1.1rem;
    font-weight: 700;
    color: var(--text-primary);
    margin: 0 0 8px 0;
    line-height: 1.3;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .product-meta {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 0.85rem;
    color: var(--text-muted);
    font-weight: 500;
    margin-bottom: 12px;
  }

  .meta-separator { color: #cbd5e1; }

  .product-details {
    display: flex;
    justify-content: space-between;
    font-size: 0.85rem;
    color: var(--text-secondary);
    background: var(--bg-main);
    padding: 8px 12px;
    border-radius: var(--radius-sm);
    margin-bottom: 16px;
  }

  .model {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 60%;
  }

  .stock-count { font-weight: 600; }

  .product-price {
    font-size: 1.4rem;
    font-weight: 800;
    color: var(--success);
    margin-top: auto;
    margin-bottom: 4px;
    display: flex;
    align-items: baseline;
    gap: 2px;
  }

  .product-action {
    margin-top: 12px;
  }

  /* States */
  .state-message {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 64px;
    color: var(--text-muted);
    background: var(--bg-surface);
    border-radius: var(--radius-lg);
    border: 1px dashed var(--border);
  }
  
  .empty-state .icon { font-size: 3rem; margin-bottom: 16px; opacity: 0.8; }
  .empty-state h3 { color: var(--text-primary); margin: 0 0 8px 0; font-size: 1.25rem; }
  .empty-state p { margin: 0; }

  .spinner {
    width: 32px;
    height: 32px;
    border: 3px solid var(--border);
    border-top-color: var(--primary);
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin-bottom: 16px;
  }

  .alert { padding: 16px; border-radius: var(--radius-md); font-weight: 500; }
  .alert-error { background: var(--danger-light); color: var(--danger); border: 1px solid #fca5a5; }

  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @media (max-width: 768px) {
    .header-actions { flex-direction: column; align-items: flex-start; }
    .metrics-grid { grid-template-columns: 1fr 1fr; }
    .product-grid { grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); }
  }
</style>