// src/routes/+page.js
import PocketBase from 'pocketbase';

export const ssr = false;
export const prerender = false;

/** @type {import('./$types').PageLoad} */
export async function load() {
  const PB_URL = import.meta.env.VITE_PB_URL || 'http://127.0.0.1:8090';
  const pb = new PocketBase(PB_URL);

  try {
    // Paso 1: Verificar conexión
    await pb.health.check({ timeout: 5000 });
    console.log('✅ Health check OK');

    // Paso 2: Obtener el total de productos primero
    const firstPage = await pb.collection('productos').getList(1, 1);
    const totalItems = firstPage.totalItems;

    if (totalItems === 0) {
      console.log('📭 No hay productos en la base de datos');
      return {
        repuestos: [],
        stats: { total: 0, disponibles: 0, categorias: 0, marcas: 0 }
      };
    }

    console.log(`📊 Total de productos en DB: ${totalItems}`);

    // Paso 3: Cargar todos los productos en lotes de 500
    const batchSize = 500;
    const totalPages = Math.ceil(totalItems / batchSize);
    let allItems = [];

    for (let page = 1; page <= totalPages; page++) {
      const response = await pb.collection('productos').getList(page, batchSize, {
        sort: 'nombre'
      });
      
      allItems = [...allItems, ...response.items];
      console.log(`📥 Página ${page}/${totalPages} cargada (${response.items.length} items)`);
    }

    console.log(`🎉 ¡Todos los ${allItems.length} productos cargados!`);

    // Paso 4: Calcular estadísticas
    const disponibles = allItems.filter(p => p.activo === true).length;
    const categorias = [...new Set(allItems.map(p => p.categoria || ''))].filter(Boolean);
    const marcas = [...new Set(allItems.map(p => p.marca || ''))].filter(Boolean);

    return {
      repuestos: allItems,
      stats: {
        total: allItems.length,
        disponibles,
        categorias: categorias.length,
        marcas: marcas.length
      }
    };

  } catch (err) {
    console.error('❌ Error al cargar productos:', err.message);
    console.error('Stack:', err.stack);

    return {
      repuestos: [],
      stats: { total: 0, disponibles: 0, categorias: 0, marcas: 0 },
      error: `No se pudieron cargar los productos. Error: ${err.message}`
    };
  }
}