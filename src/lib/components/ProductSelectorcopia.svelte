<!-- src/lib/components/ProductSelector.svelte -->
<script>
  import { onMount } from 'svelte';
  import PocketBase from 'pocketbase';

  export let visibleValue = '';
  export let selectedId = null;
  export let onSelect;
  export let disabled = false;

  let products = [];
  let filtered = [];
  let isLoading = false;
  let isOpen = false;
  let searchQuery = '';
  let pb = new PocketBase('http://127.0.0.1:8090');
  let errorMessage = '';

  onMount(async () => {
    isLoading = true;
    try {
      // ✅ Cargar todos los productos
      const productsRaw = await pb.collection('productos').getFullList({
        sort: 'nombre',
        batch: 200
      });

      products = productsRaw.map(p => ({
        id: p.id,
        nombre: p.nombre || 'Sin nombre',
        marca: p.marca || 'N/A',
        costo: p.costo_unitario ?? 0,
        precio: p.precio_unitario ?? 0,
        stock: p.stock ?? 0,
        referencia: p.referencia || ''
      }));
      errorMessage = '';
    } catch (err) {
      console.error('Error cargando productos:', err);
      errorMessage = `Error: ${err.message}`;
      products = [];
    } finally {
      isLoading = false;
    }
  });

  // ✅ Reactive seguro: se actualiza cuando `products` cambia
  $: {
    if (products.length > 0) {
      if (searchQuery.trim() === '') {
        filtered = [...products];
      } else {
        const q = searchQuery.toLowerCase();
        filtered = products.filter(p =>
          p.nombre.toLowerCase().includes(q) ||
          p.marca.toLowerCase().includes(q) ||
          p.referencia.toLowerCase().includes(q) ||
          p.id.includes(q)
        );
      }
    } else {
      filtered = [];
    }
  }

  function handleSelect(product) {
    visibleValue = product.nombre;
    selectedId = product.id;
    onSelect?.(product);
    isOpen = false;
    searchQuery = '';
  }

  function clear() {
    visibleValue = '';
    selectedId = null;
    onSelect?.(null);
    isOpen = false;
    searchQuery = '';
  }

  function toggleDropdown() {
    if (!disabled) isOpen = !isOpen;
  }
</script>

<div class="product-selector">
  <div 
    class="selector-input"
    role="combobox"
    aria-expanded={isOpen}
    on:click={toggleDropdown}
  >
    {#if visibleValue}
      <span>{visibleValue}</span>
      <button type="button" on:click|preventDefault={clear} class="clear-btn">×</button>
    {:else}
      <span class="placeholder">Buscar producto...</span>
    {/if}
    <span class="arrow">▼</span>
  </div>

  {#if isOpen}
    <div class="dropdown">
      <input
        type="text"
        bind:value={searchQuery}
        placeholder="Escriba para filtrar..."
        autofocus
      />
      
      {#if isLoading}
        <div class="loading">Cargando productos...</div>
      {:else if errorMessage}
        <div class="error">{errorMessage}</div>
      {:else if filtered.length === 0}
        <div class="no-results">No se encontraron productos</div>
      {:else}
        <ul class="options">
          {#each filtered as product}
            <li
              role="option"
              on:click={() => handleSelect(product)}
              class="option"
            >
              <div class="row">
                <div class="col id"><strong>[{product.id}]</strong></div>
                <div class="col name">{product.nombre}</div>
                <div class="col marca">{product.marca}</div>
                <div class="col costo">$ {product.costo.toFixed(2)}</div>
                <div class="col precio">$ {product.precio.toFixed(2)}</div>
              </div>
            </li>
          {/each}
        </ul>
      {/if}
    </div>
  {/if}
</div>

<style>
  .product-selector { position: relative; width: 100%; }
  .selector-input {
    display: flex; align-items: center; padding: 10px 12px;
    border: 1px solid #ced4da; border-radius: 4px;
    background: white; cursor: pointer;
  }
  .arrow { margin-left: auto; font-size: 0.8rem; color: #6c757d; }
  .clear-btn { background: none; border: none; font-size: 1.2rem; color: #6c757d; }
  .dropdown {
    position: absolute; z-index: 100; width: 100%;
    background: white; border: 1px solid #dee2e6; border-radius: 4px;
    box-shadow: 0 4px 8px rgba(0,0,0,0.1); max-height: 300px; overflow-y: auto; margin-top: 4px;
  }
  .loading, .error, .no-results {
    padding: 12px;
    text-align: center;
    color: #6c757d;
    font-size: 0.9rem;
  }
  .error { color: #dc3545; }
  .options { list-style: none; margin: 0; padding: 0; }
  .option { padding: 10px 12px; cursor: pointer; border-bottom: 1px solid #f1f3f4; }
  .option:hover { background: #f8f9fa; }
  .row { display: grid; grid-template-columns: 1fr 2fr 1fr 1fr 1fr; gap: 8px; font-size: 0.85rem; }
  .col.id { font-weight: bold; }
</style>