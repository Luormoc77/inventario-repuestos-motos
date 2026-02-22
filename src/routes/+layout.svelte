<!-- src/routes/+layout.svelte -->
<script>
  import { page } from '$app/stores';
  import Sidebar from '$lib/components/Sidebar.svelte';
</script>

<div class="app">
  <Sidebar />
  <main class="main-content">
    <header class="header">
      <!-- Solo título de la página, NO logo duplicado -->
      <h1>{page.data?.title || '4AK MOTOS - Inventario'}</h1>
      <div class="user-actions">
        <span>👤 Admin</span>
      </div>
    </header>

    <div class="content">
      <slot />
    </div>
  </main>
</div>

<style>
  :global(:root) {
    /* Color Palette - Modern Slate & Blue */
    --bg-main: #f4f7f6;
    --bg-surface: #ffffff;
    --text-primary: #1e293b;
    --text-secondary: #475569;
    --text-muted: #94a3b8;
    
    --primary: #3b82f6;
    --primary-hover: #2563eb;
    --primary-light: #eff6ff;
    
    --success: #10b981;
    --success-light: #d1fae5;
    --danger: #ef4444;
    --danger-light: #fee2e2;
    --warning: #f59e0b;
    --warning-light: #fef3c7;
    
    --border: #e2e8f0;
    
    /* Shadows & Border Radius */
    --radius-sm: 6px;
    --radius-md: 10px;
    --radius-lg: 16px;
    --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
    --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
    --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
    
    /* Typography */
    --font-sans: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  }

  :global(body) {
    margin: 0;
    font-family: var(--font-sans);
    background-color: var(--bg-main);
    color: var(--text-primary);
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  :global(*), :global(*::before), :global(*::after) {
    box-sizing: border-box;
  }

  .app {
    display: flex;
    min-height: 100vh;
  }

  /* Main Content Area */
  .main-content {
    flex: 1;
    margin-left: 280px; /* Width of new sidebar */
    padding: 32px 40px;
    background-color: var(--bg-main);
    min-height: 100vh;
    display: flex;
    flex-direction: column;
  }

  /* Header Modernization */
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 32px;
    padding-bottom: 20px;
    border-bottom: 1px solid var(--border);
  }

  .header h1 {
    font-size: 1.75rem;
    color: var(--text-primary);
    font-weight: 700;
    margin: 0;
    letter-spacing: -0.025em;
  }

  .user-actions {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 16px;
    background: var(--bg-surface);
    border-radius: 999px;
    border: 1px solid var(--border);
    color: var(--text-secondary);
    font-size: 0.9rem;
    font-weight: 500;
    box-shadow: var(--shadow-sm);
    cursor: pointer;
    transition: all 0.2s ease;
  }
  
  .user-actions:hover {
    border-color: var(--primary);
    color: var(--primary);
  }

  .content {
    flex: 1;
    max-width: 1400px;
    width: 100%;
    margin: 0 auto;
  }

  @media (max-width: 1024px) {
    .main-content {
      padding: 24px;
    }
  }

  @media (max-width: 768px) {
    .main-content {
      margin-left: 80px; /* Responsive sidebar width */
      padding: 20px 16px;
    }
    
    .header h1 {
      font-size: 1.25rem;
    }
  }

  @media print {
    .app { display: block; }
    .main-content { margin-left: 0 !important; padding: 0 !important; background: white;}
    .header { display: none !important; }
  }
</style>