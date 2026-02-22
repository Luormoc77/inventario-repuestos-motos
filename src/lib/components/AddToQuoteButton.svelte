<!-- src/lib/components/AddToQuoteButton.svelte -->
<script>
  import { addToCart } from '$lib/stores/cart.js';
  
  export let repuesto;
  
  function handleClick() {
    addToCart(repuesto);
    alert(`✅ "${repuesto.nombre}" agregado a la cotización`);
  }
</script>

<button on:click={handleClick} class="btn btn-primary w-full">
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
  Agregar a Cotización
</button>

<style>
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 10px 16px;
    font-size: 0.9rem;
    font-weight: 600;
    border-radius: var(--radius-md);
    cursor: pointer;
    transition: all 0.2s;
    border: 1px solid transparent;
    margin-top: 12px;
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
  
  .w-full { width: 100%; }
</style>