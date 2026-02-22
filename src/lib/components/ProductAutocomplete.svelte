<script>
  import { createEventDispatcher } from 'svelte';
  
  export let productos = [];
  export let value = ''; // ID del producto seleccionado
  export let required = false;
  
  const dispatch = createEventDispatcher();
  
  let searchTerm = '';
  let isOpen = false;
  let filteredProductos = [];
  let inputRef;
  
  // Encontrar el producto inicial si hay un valor preseleccionado
  $: if (value && productos.length > 0 && !searchTerm) {
    const selectedProd = productos.find(p => p.id === value);
    if (selectedProd) {
      searchTerm = `${selectedProd.nombre} (${selectedProd.marca})`;
    }
  }

  // Filtrar productos basados en el término de búsqueda
  // Limitamos a 50 resultados para no sobrecargar el navegador
  $: {
    if (!searchTerm) {
      filteredProductos = productos.slice(0, 50);
    } else {
      const term = searchTerm.toLowerCase();
      filteredProductos = productos.filter(p => 
        (p.nombre || '').toLowerCase().includes(term) ||
        (p.marca || '').toLowerCase().includes(term) ||
        (p.id || '').toLowerCase().includes(term)
      ).slice(0, 50);
    }
  }

  function handleSelect(producto) {
    value = producto.id;
    searchTerm = `${producto.nombre} (${producto.marca})`;
    isOpen = false;
    dispatch('change', producto);
  }

  function handleInput(e) {
    searchTerm = e.target.value;
    isOpen = true;
    if (!searchTerm) {
      value = '';
      dispatch('change', null);
    }
  }
  
  function handleClickOutside(e) {
    if (isOpen && inputRef && !inputRef.parentNode.contains(e.target)) {
      isOpen = false;
      // Si salió sin seleccionar nada, restaurar o limpiar
      if (value) {
        const selectedProd = productos.find(p => p.id === value);
        if (selectedProd) {
          searchTerm = `${selectedProd.nombre} (${selectedProd.marca})`;
        }
      } else {
        searchTerm = '';
      }
    }
  }
</script>

<svelte:window on:click={handleClickOutside} />

<div class="autocomplete-wrapper">
  <input 
    type="text"
    bind:this={inputRef}
    value={searchTerm}
    on:input={handleInput}
    on:focus={() => isOpen = true}
    placeholder="Buscar por nombre, marca o ID..."
    {required}
    class="autocomplete-input"
  />
  
  {#if isOpen}
    <ul class="autocomplete-dropdown">
      {#if filteredProductos.length === 0}
        <li class="no-results">No se encontraron productos</li>
      {:else}
        {#each filteredProductos as producto (producto.id)}
          <li 
            class="dropdown-item" 
            class:selected={value === producto.id}
            on:click={() => handleSelect(producto)}
          >
            <div class="prod-info">
              <span class="prod-name">{producto.nombre} ({producto.marca})</span>
              <span class="prod-id">[{producto.id}] - Costo: ${producto.costo_unitario || 0} | Venta: ${producto.precio_unitario || 0}</span>
            </div>
            <div class="prod-stock">
              <span class="stock-badge" class:low={producto.stock <= 5}>
                Stock: {producto.stock || 0}
              </span>
            </div>
          </li>
        {/each}
      {/if}
    </ul>
  {/if}
</div>

<style>
  .autocomplete-wrapper {
    position: relative;
    width: 100%;
  }

  .autocomplete-input {
    width: 100%;
    padding: 12px 16px;
    background-color: var(--bg-surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    font-size: 0.95rem;
    color: var(--text-primary);
    box-sizing: border-box;
    transition: all 0.2s ease;
    box-shadow: var(--shadow-sm);
  }
  
  .autocomplete-input:hover {
    border-color: #cbd5e1;
  }
  
  .autocomplete-input:focus {
    outline: none;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px var(--primary-light);
  }

  .autocomplete-dropdown {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    right: 0;
    max-height: 320px;
    overflow-y: auto;
    background: var(--bg-surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-lg);
    z-index: 1000;
    list-style: none;
    padding: 8px 0;
    margin: 0;
  }

  /* Custom scrollbar */
  .autocomplete-dropdown::-webkit-scrollbar { width: 6px; }
  .autocomplete-dropdown::-webkit-scrollbar-track { background: transparent; }
  .autocomplete-dropdown::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }

  .dropdown-item {
    padding: 10px 16px;
    cursor: pointer;
    display: flex;
    justify-content: space-between;
    align-items: center;
    transition: background-color 0.15s ease;
  }

  .dropdown-item:hover, .dropdown-item.selected {
    background-color: var(--primary-light);
  }

  .prod-info {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .prod-name {
    font-weight: 600;
    color: var(--text-primary);
    font-size: 0.95rem;
  }

  .prod-id {
    font-size: 0.8rem;
    color: var(--text-muted);
    font-weight: 500;
  }

  .stock-badge {
    background: var(--bg-main);
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 0.75rem;
    font-weight: 700;
    color: var(--text-secondary);
    border: 1px solid var(--border);
  }

  .stock-badge.low {
    background: var(--danger-light);
    color: var(--danger);
    border-color: #fca5a5;
  }

  .no-results {
    padding: 16px;
    text-align: center;
    color: var(--text-muted);
    font-size: 0.9rem;
  }
</style>
