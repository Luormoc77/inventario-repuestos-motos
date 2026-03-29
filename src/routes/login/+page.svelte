<!-- src/routes/login/+page.svelte -->
<script>
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';
  import { authStore, isAuthenticated } from '$lib/stores/auth.js';

  let usernameOrEmail = '';
  let password        = '';
  let loading         = false;
  let error           = '';
  let showPassword    = false;

  // Si ya tiene sesión activa, redirigir al dashboard
  onMount(() => {
    if ($isAuthenticated) goto('/');
  });

  async function handleLogin() {
    if (!usernameOrEmail || !password) {
      error = 'Por favor ingresa usuario y contraseña.';
      return;
    }
    loading = true;
    error   = '';
    try {
      await authStore.login(usernameOrEmail, password);
      goto('/');
    } catch (e) {
      if (e.status === 400) {
        error = 'Usuario o contraseña incorrectos.';
      } else {
        error = 'Error de conexión. Verifica que el servidor esté activo.';
      }
    } finally {
      loading = false;
    }
  }

  function handleKeydown(e) {
    if (e.key === 'Enter') handleLogin();
  }
</script>

<svelte:head>
  <title>Iniciar Sesión — 4AK MOTOS</title>
</svelte:head>

<div class="login-page">
  <!-- Fondo decorativo -->
  <div class="bg-blobs">
    <div class="blob blob-1"></div>
    <div class="blob blob-2"></div>
    <div class="blob blob-3"></div>
  </div>

  <div class="login-container">
    <!-- Logo -->
    <div class="logo-section">
      <div class="logo-icon">🏪</div>
      <h1 class="brand-name">4AK MOTOS</h1>
      <p class="brand-subtitle">Sistema de Gestión Integral</p>
    </div>

    <!-- Card de login -->
    <div class="login-card">
      <div class="card-header">
        <h2>Iniciar Sesión</h2>
        <p>Accede con tus credenciales de usuario</p>
      </div>

      {#if error}
        <div class="error-alert">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          {error}
        </div>
      {/if}

      <form class="login-form" on:submit|preventDefault={handleLogin}>
        <div class="field">
          <label for="username">Correo Electrónico</label>
          <div class="input-wrapper">
            <svg class="input-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,12 2,6"/></svg>
            <input
              id="username"
              type="email"
              bind:value={usernameOrEmail}
              on:keydown={handleKeydown}
              placeholder="usuario@empresa.com"
              autocomplete="username"
              class:filled={usernameOrEmail}
              disabled={loading}
            />
          </div>
        </div>

        <div class="field">
          <label for="password">Contraseña</label>
          <div class="input-wrapper">
            <svg class="input-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              bind:value={password}
              on:keydown={handleKeydown}
              placeholder="••••••••"
              autocomplete="current-password"
              class:filled={password}
              disabled={loading}
            />
            <button
              type="button"
              class="eye-btn"
              on:click={() => showPassword = !showPassword}
              tabindex="-1"
            >
              {#if showPassword}
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
              {:else}
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              {/if}
            </button>
          </div>
        </div>

        <button class="btn-login" type="submit" disabled={loading}>
          {#if loading}
            <svg class="spin" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
            Verificando…
          {:else}
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>
            Ingresar al Sistema
          {/if}
        </button>
      </form>
    </div>

    <p class="footer-text">© 2024 4AK MOTOS · Todos los derechos reservados</p>
  </div>
</div>

<style>
  /* Sin layout — esta página es standalone */
  .login-page {
    min-height: 100vh;
    background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f2048 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    position: relative;
    overflow: hidden;
  }

  /* Blobs decorativos */
  .bg-blobs { position: absolute; inset: 0; pointer-events: none; }
  .blob {
    position: absolute;
    border-radius: 50%;
    filter: blur(80px);
    opacity: 0.15;
    animation: float 8s ease-in-out infinite;
  }
  .blob-1 { width: 400px; height: 400px; background: #3b82f6; top: -100px; right: -100px; animation-delay: 0s; }
  .blob-2 { width: 300px; height: 300px; background: #6366f1; bottom: -80px; left: -80px; animation-delay: 3s; }
  .blob-3 { width: 200px; height: 200px; background: #06b6d4; top: 50%; left: 30%; animation-delay: 5s; }
  @keyframes float {
    0%, 100% { transform: translateY(0) scale(1); }
    50% { transform: translateY(-20px) scale(1.05); }
  }

  .login-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 24px;
    width: 100%;
    max-width: 420px;
    position: relative;
    z-index: 1;
  }

  /* Logo */
  .logo-section { text-align: center; }
  .logo-icon { font-size: 3.5rem; margin-bottom: 8px; filter: drop-shadow(0 4px 12px rgba(59,130,246,0.5)); }
  .brand-name { font-size: 2rem; font-weight: 900; color: white; margin: 0; letter-spacing: -0.03em; }
  .brand-subtitle { color: #94a3b8; margin: 4px 0 0 0; font-size: 0.9rem; font-weight: 500; }

  /* Card */
  .login-card {
    width: 100%;
    background: rgba(255, 255, 255, 0.04);
    backdrop-filter: blur(24px);
    -webkit-backdrop-filter: blur(24px);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 24px;
    padding: 36px;
    box-shadow: 0 25px 50px rgba(0, 0, 0, 0.4);
  }

  .card-header { margin-bottom: 28px; }
  .card-header h2 { font-size: 1.5rem; font-weight: 800; color: white; margin: 0 0 6px 0; }
  .card-header p { color: #94a3b8; margin: 0; font-size: 0.9rem; }

  /* Error */
  .error-alert {
    display: flex;
    align-items: center;
    gap: 10px;
    background: rgba(239, 68, 68, 0.15);
    border: 1px solid rgba(239, 68, 68, 0.3);
    color: #fca5a5;
    padding: 12px 16px;
    border-radius: 12px;
    font-size: 0.88rem;
    font-weight: 600;
    margin-bottom: 20px;
  }

  /* Form */
  .login-form { display: flex; flex-direction: column; gap: 20px; }

  .field { display: flex; flex-direction: column; gap: 8px; }
  .field label { font-size: 0.83rem; font-weight: 700; color: #cbd5e1; }

  .input-wrapper { position: relative; display: flex; align-items: center; }

  .input-wrapper input {
    width: 100%;
    padding: 13px 14px 13px 44px;
    background: rgba(255,255,255,0.07);
    border: 1px solid rgba(255,255,255,0.12);
    border-radius: 12px;
    color: white;
    font-size: 0.95rem;
    transition: all 0.25s;
    outline: none;
  }
  .input-wrapper input::placeholder { color: #64748b; }
  .input-wrapper input:focus {
    border-color: #3b82f6;
    background: rgba(59,130,246,0.1);
    box-shadow: 0 0 0 3px rgba(59,130,246,0.2);
  }
  .input-wrapper input.filled { background: rgba(255,255,255,0.09); }
  .input-wrapper input:disabled { opacity: 0.6; cursor: not-allowed; }

  .input-icon {
    position: absolute;
    left: 14px;
    color: #64748b;
    pointer-events: none;
    flex-shrink: 0;
  }
  .eye-btn {
    position: absolute;
    right: 12px;
    background: none;
    border: none;
    color: #64748b;
    cursor: pointer;
    padding: 4px;
    border-radius: 6px;
    transition: color 0.2s;
    display: flex;
  }
  .eye-btn:hover { color: #94a3b8; }

  /* Submit */
  .btn-login {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    width: 100%;
    padding: 14px;
    margin-top: 4px;
    background: linear-gradient(135deg, #3b82f6, #6366f1);
    border: none;
    border-radius: 12px;
    color: white;
    font-size: 1rem;
    font-weight: 800;
    cursor: pointer;
    transition: all 0.25s;
    box-shadow: 0 4px 15px rgba(59,130,246,0.4);
    letter-spacing: 0.01em;
  }
  .btn-login:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(59,130,246,0.5);
  }
  .btn-login:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }

  .spin { animation: spin 1s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }

  .footer-text { color: #334155; font-size: 0.78rem; text-align: center; margin: 0; }
</style>
