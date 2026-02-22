// scripts/diagnosticar-campos-required.js
import PocketBase from 'pocketbase';

const PB_URL = 'http://127.0.0.1:8090';
const ADMIN_EMAIL = 'luormoc@gmail.com';        // 👈 Cambia si usas otro email
const ADMIN_PASSWORD = 'Admin123@'; // 👈 Cambia si usas otra contraseña

async function main() {
  const pb = new PocketBase(PB_URL);

  try {
    // Paso 1: Autenticar (obligatorio para v0.19+)
    console.log('🔑 Autenticando como administrador...');
    const auth = await pb.admins.authWithPassword(ADMIN_EMAIL, ADMIN_PASSWORD);
    console.log('✅ Autenticación exitosa');

    // Paso 2: Obtener colecciones
    console.log('\n🔍 Cargando colecciones...');
    const collections = await pb.collections.getList(1, 100);
    
    const movCollection = collections.items.find(c => c.name === 'movimientos_inventario');
    if (!movCollection) {
      throw new Error('Colección "movimientos_inventario" no encontrada');
    }

    console.log(`\n📌 Colección encontrada: ${movCollection.name}`);
    console.log(`ID: ${movCollection.id}\n`);

    // Paso 3: Mostrar campos requeridos
    const requiredFields = [];
    const allFields = movCollection.schema || [];

    console.log('🔹 Campos marcados como "Required":');
    console.log('----------------------------------------');
    for (const field of allFields) {
      const isRequired = field.required === true || field.isRequired === true;
      if (isRequired) {
        requiredFields.push(field.name);
        console.log(`• ${field.name} (${field.type})`);
        
        // Mostrar valores por defecto o validaciones
        if (field.defaultValue !== undefined && field.defaultValue !== null) {
          console.log(`  → Default: ${field.defaultValue}`);
        }
        if (field.min !== undefined) console.log(`  → Min: ${field.min}`);
        if (field.max !== undefined) console.log(`  → Max: ${field.max}`);
        if (field.values?.length) console.log(`  → Opciones: [${field.values.join(', ')}]`);
      }
    }

    if (requiredFields.length === 0) {
      console.log('✅ No hay campos marcados como "required"');
    }

    // Paso 4: Recomendación práctica
    console.log('\n💡 Para tu formulario de entradas, asegúrate de enviar:');
    console.log(requiredFields.map(f => `  - ${f}`).join('\n'));

    // Paso 5: Verificar permisos (opcional)
    console.log('\n🔒 Permisos de escritura:');
    const perms = movCollection.permissions;
    console.log(`Create: ${perms.create}`);
    console.log(`Update: ${perms.update}`);
    console.log(`Delete: ${perms.delete}`);

  } catch (err) {
    console.error('❌ Error:', err.message);
    if (err.status === 401) {
      console.error('⚠️ Credenciales incorrectas. Verifica ADMIN_EMAIL y ADMIN_PASSWORD.');
    } else if (err.status === 403) {
      console.error('⚠️ Usuario sin permisos de lectura en colecciones.');
    } else {
      console.error('Detalles:', err);
    }
    process.exit(1);
  }
}

main();