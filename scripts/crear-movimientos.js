// scripts/crear-movimientos.js
import PocketBase from 'pocketbase';

const pb = new PocketBase('http://127.0.0.1:8090');

async function main() {
  try {
    // Obtener ID de productos
    const collections = await pb.collections.getList(1, 100);
    const productosId = collections.items.find(c => c.name === 'productos')?.id;
    
    if (!productosId) throw new Error('Colección "productos" no encontrada');

    // Crear colección única de movimientos
    await pb.collections.create({
      name: 'movimientos_inventario',
      type: 'base',
      schema: [
        { 
          name: 'producto', 
          type: 'relation', 
          relation: { collection: productosId },
          required: true
        },
        { 
          name: 'tipo', 
          type: 'select', 
          values: ['entrada', 'salida'],
          required: true
        },
        { 
          name: 'cantidad', 
          type: 'number', 
          required: true,
          min: 1
        },
        { 
          name: 'motivo', 
          type: 'text',
          required: true
        },
        { 
          name: 'fecha', 
          type: 'date',
          required: true
        },
        { 
          name: 'usuario', 
          type: 'text'
        }
      ]
    });

    console.log('✅ Colección "movimientos_inventario" creada');
  } catch (err) {
    console.error('❌ Error:', err.message);
  }
}

main();