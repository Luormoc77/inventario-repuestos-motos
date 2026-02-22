// scripts/actualizar-movimientos.js
import PocketBase from 'pocketbase';

const pb = new PocketBase('http://127.0.0.1:8090');

async function main() {
  try {
    // Obtener colecciones
    const collections = await pb.collections.getList(1, 100);
    const productosId = collections.items.find(c => c.name === 'productos')?.id;
    const movimientosId = collections.items.find(c => c.name === 'movimientos_inventario')?.id;
    
    if (!productosId) throw new Error('Colección "productos" no encontrada');
    if (!movimientosId) throw new Error('Colección "movimientos_inventario" no encontrada');

    // Schema actualizado
    const nuevoSchema = [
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
        name: 'costo_unitario', 
        type: 'number',
        required: false,
        min: 0
      },
      { 
        name: 'nit_proveedor', 
        type: 'text'
      },
      { 
        name: 'nombre_proveedor', 
        type: 'text'
      },
      { 
        name: 'tipo_documento', 
        type: 'select',
        values: ['factura', 'remision']
      },
      { 
        name: 'numero_documento', 
        type: 'text'
      },
      { 
        name: 'porcentaje_iva', 
        type: 'number',
        min: 0,
        max: 100
      },
      { 
        name: 'valor_total', 
        type: 'number',
        required: true,
        min: 0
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
    ];

    // Actualizar la colección
    await pb.collections.update(movimientosId, {
      schema: nuevoSchema
    });

    console.log('✅ Colección "movimientos_inventario" actualizada con nuevos campos');
  } catch (err) {
    console.error('❌ Error:', err.message);
  }
}

main();