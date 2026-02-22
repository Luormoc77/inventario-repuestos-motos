// src/routes/inventario/gestion/editar/[id]/+page.js
import PocketBase from 'pocketbase';

export async function load({ params }) {
  const pb = new PocketBase('http://127.0.0.1:8090');
  const productoId = params.id;

  try {
    // Intentar método nuevo (v0.19+)
    try {
      const producto = await pb.collection('productos').get(productoId);
      return { producto };
    } catch (err) {
      // Fallback para versiones antiguas (v0.18-)
      if (err.message.includes('is not a function')) {
        const producto = await pb.collection('productos').getOne(productoId);
        return { producto };
      }
      throw err;
    }
  } catch (err) {
    console.error('❌ Error al cargar producto:', err);
    return { error: 'No se pudo cargar el repuesto. Verifica que el ID sea válido y que PocketBase esté corriendo.' };
  }
}