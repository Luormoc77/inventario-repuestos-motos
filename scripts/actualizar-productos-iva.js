// scripts/actualizar-productos-iva.js
import PocketBase from 'pocketbase';

const PB_URL = 'http://127.0.0.1:8090';
const ADMIN_EMAIL = 'luormoc@gmail.com'; // 👈 Cambia si es necesario
const ADMIN_PASSWORD = 'Admin123@'; // 👈 Cambia si es necesario

const pb = new PocketBase(PB_URL);

async function main() {
  try {
    // Paso 1: Autenticar como administrador
    console.log('🔑 Autenticando como administrador...');
    try {
      await pb.admins.authWithPassword(ADMIN_EMAIL, ADMIN_PASSWORD);
      console.log('✅ Autenticación exitosa');
    } catch (err) {
      if (err.status === 401) {
        console.log('ℹ️ Sin autenticación requerida (modo público)');
      } else {
        throw err;
      }
    }

    // Paso 2: Obtener colección "productos"
    let productosCollection;
    try {
      // Intentar con API nueva (v0.19+)
      const collections = await pb.collections.getList(1, 100);
      productosCollection = collections.items.find(c => c.name === 'productos');
    } catch (e) {
      // Fallback para versiones antiguas
      console.log('⚠️ Usando fallback para versión antigua de PocketBase');
    }

    if (!productosCollection) {
      // Buscar directamente por nombre
      const allCollections = await pb.collections.getList(1, 100);
      productosCollection = allCollections.items.find(c => c.name === 'productos');
      
      if (!productosCollection) {
        throw new Error('Colección "productos" no encontrada');
      }
    }

    const productosId = productosCollection.id;

    // Paso 3: Obtener el schema actual
    let collectionData;
    try {
      // Intentar método nuevo
      collectionData = await pb.collections.get(productosId);
    } catch (err) {
      // Método antiguo: obtener por nombre
      collectionData = await pb.collection('productos').getSchema();
    }

    let schema;
    if (collectionData.schema) {
      schema = collectionData.schema;
    } else if (collectionData.fields) {
      // Para versiones muy antiguas
      schema = collectionData.fields.map(f => ({
        name: f.name,
        type: f.type,
        required: f.required || false
      }));
    } else {
      throw new Error('No se pudo obtener el schema de la colección');
    }

    // Paso 4: Verificar si ya existe el campo porcentaje_iva
    const ivaExiste = schema.some(field => field.name === 'porcentaje_iva');
    
    if (!ivaExiste) {
      console.log('➕ Agregando campo "porcentaje_iva" a la colección "productos"...');
      
      // Agregar campo porcentaje_iva
      schema.push({
        name: 'porcentaje_iva',
        type: 'number',
        required: false,
        min: 0,
        max: 100,
        defaultValue: 19
      });

      // Actualizar la colección
      try {
        await pb.collections.update(productosId, { schema });
      } catch (err) {
        // Si update falla, intentar con método antiguo
        console.log('⚠️ Intentando método antiguo...');
        await pb.collection('productos').updateSchema(schema);
      }

      console.log('✅ Campo "porcentaje_iva" agregado exitosamente');
      
      // Paso 5: Actualizar todos los productos existentes con IVA=19
      console.log('🔄 Actualizando productos existentes con IVA=19%...');
      let page = 1;
      const batchSize = 500;
      let totalActualizados = 0;

      while (true) {
        const productos = await pb.collection('productos').getList(page, batchSize);
        
        if (productos.items.length === 0) break;

        // Actualizar cada producto
        for (const prod of productos.items) {
          if (prod.porcentaje_iva === undefined || prod.porcentaje_iva === null) {
            try {
              await pb.collection('productos').update(prod.id, {
                porcentaje_iva: 19
              });
              totalActualizados++;
            } catch (err) {
              console.warn(`⚠️ No se pudo actualizar producto ${prod.id}:`, err.message);
            }
          }
        }

        console.log(`   Página ${page}: ${productos.items.length} productos procesados`);
        page++;
        
        if (productos.items.length < batchSize) break;
      }

      console.log(`✅ ${totalActualizados} productos actualizados con IVA=19%`);
    } else {
      console.log('ℹ️ Campo "porcentaje_iva" ya existe en la colección "productos"');
    }

  } catch (err) {
    console.error('❌ Error:', err.message);
    if (err.stack) console.error(err.stack);
    process.exit(1);
  }
}

main();