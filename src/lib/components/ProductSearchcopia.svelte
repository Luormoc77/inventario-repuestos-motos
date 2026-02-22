<!-- src/lib/components/ProductSearch.svelte -->
<script>
  import { onMount, afterUpdate } from 'svelte';
  import PocketBase from 'pocketbase';

  export let value = '';
  export let onSelect;
  export let disabled = false;

  let suggestions = [];
  let isLoading = false;
  let pb = new PocketBase('http://127.0.0.1:8090');

  $: if (value && value.length >= 2 && !disabled) {
    buscarProductos();
  }

  async function buscarProductos() {
    isLoading = true;
    try {
      const res = await pb.collection('productos').getList(1, 10, {
        filter: `nombre ~ "${value}" || marca ~ "${value}" || referencia ~ "${value}"`,
        sort: 'nombre'
      });
      suggestions = res.items.map(p => ({
        id: p.id,
        nombre: p.nombre,
        marca: p.marca || 'N/A',
        costo: p.costo_unitario ?? 0,
        precio: p.precio_unitario ?? 0,
        stock: p.stock ?? 0
      }));
    } catch (err) {
      console.error('Error buscando productos:', err);
      suggestions = [];
    } finally {
      isLoading = false;
    }
  }

  function handleSelect(item) {
    value = `${item.id} ${item.nombre}`;
    onSelect?.(item);
    suggestions = [];
  }

  function clear() {
    value = '';
    suggestions = [];
    onSelect?.(null);
  }

  // Enfocar input al montar (opcional)
  let inputEl;
  onMount(() => {
    if (inputEl) inputEl.focus();
  });
</script>

<div class="product-search">
  <div class="input-wrapper">
    <input
      bind:value
      bind:this={inputEl}
      type="text"
      placeholder="Buscar producto por nombre, marca o referencia..."
      disabled={disabled}
      autocomplete="off"
    />
    {#if isLoading}
      <span class="spinner">🔍</span>
    {/if}
    {#if value}
      <button type="button" on:click={clear} class="clear-btn">×</button>
    {/if}
  </div>

  {#if suggestions.length > 0}
    <div class="suggestions">
      {#each suggestions as item}
        <div
          class="suggestion"
          on:click={() => handleSelect(item)}
          title="{item.nombre} - ID: {item.id}"
        >
          <strong>[{item.id}]</strong> {item.nombre}
          <br/>
          <small>
            🏷️ {item.marca} | 💰 Costo: ${item.costo.toFixed(2)} | 📈 Venta: ${item.precio.toFixed(2)} | 📦 Stock: {item.stock}
          </small>
        </div>
      {/each}
    </div>
  {/if}
</div>

<style>
  .product-search {
    position: relative;
    width: 100%;
  }

  .input-wrapper {
    position: relative;
  }

  input {
    width: 100%;
    padding: 10px 12px;
    border: 1px solid #ced4da;
    border-radius: 4px;
    font-size: 1rem;
    box-sizing: border-box;
  }

  .spinner {
    position: absolute;
    right: 30px;
    top: 50%;
    transform: translateY(-50%);
    color: #6c757d;
  }

  .clear-btn {
    position: absolute;
    right: 8px;
    top: 50%;
    transform: translateY(-50%);
    background: none;
    border: none;
    font-size: 1.2rem;
    cursor: pointer;
    color: #6c757d;
  }

  .suggestions {
    position: absolute;
    z-index: 100;
    background: white;
    border: 1px solid #dee2e6;
    border-radius: 4px;
    max-height: 200px;
    overflow-y: auto;
    width: 100%;
    box-shadow: 0 4px 6px rgba(0,0,0,0.1);
    margin-top: 4px;
  }

  .suggestion {
    padding: 10px 12px;
    cursor: pointer;
    border-bottom: 1px solid #f1f3f4;
    transition: background 0.2s;
  }

  .suggestion:last-child {
    border-bottom: none;
  }

  .suggestion:hover {
    background: #f8f9fa;
  }

  .suggestion small {
    display: block;
    font-size: 0.85rem;
    color: #6c757d;
    margin-top: 4px;
  }
</style>