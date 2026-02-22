// scripts/generate-productos.js
import PocketBase from 'pocketbase';

const PB_URL = 'http://127.0.0.1:8090';
const TOTAL = 4000;

const pb = new PocketBase(PB_URL);

// Datos realistas (sin Faker)
const CATEGORIAS = ['Motor', 'Frenos', 'Suspensión', 'Transmisión', 'Eléctrico'];
const MARCAS = ['Honda', 'Yamaha', 'Suzuki', 'Kawasaki', 'Ducati'];
const NOMBRES_BASE = [
  'Filtro de aceite', 'Pastillas de freno', 'Amortiguador', 'Cadena',
  'Bujía iridium', 'Kit de juntas', 'Disco de freno', 'Sensor de temperatura',
  'Correa de distribución', 'Radiador', 'Batería', 'Alternador'
];

function getRandomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getRandomNumber(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function main() {
  try {
    // Autenticación (opcional)
    try {
      await pb.admins.authWithPassword('luormoc@gmail.com', 'Admin123@');
      console.log('✅ Autenticado como luormoc@gmail.com');
    } catch (err) {
      if (err.status === 401) {
        console.log('ℹ️  Modo público (sin autenticación)');
      } else {
        throw err;
      }
    }

    console.log(`🚀 Generando ${TOTAL} productos...\n`);

    for (let i = 1; i <= TOTAL; i++) {
      const marca = getRandomItem(MARCAS);
      const nombre = `${getRandomItem(NOMBRES_BASE)} ${marca}`;
      const precio = getRandomNumber(10000, 500000); // Pesos colombianos
      const costo = Math.round(precio * 0.6); // 60% del precio

      const producto = {
        nombre,
        descripcion: `Repuesto de alta calidad para motocicletas ${marca}`,
        precio_unitario: precio,
        costo_unitario: costo,
        stock: getRandomNumber(0, 100),
        categoria: getRandomItem(CATEGORIAS),
        marca,
        modelo_moto: `${marca} ${getRandomItem(['NMAX', 'R15', 'GSX-R', 'Z900', 'Monster'])}`,
        referencia: `REF-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
        activo: Math.random() > 0.05, // 95% activos
        imagen_url: 'https://via.placeholder.com/150?text=Producto'
      };

      await pb.collection('productos').create(producto);

      if (i % 1000 === 0) {
        console.log(`✅ ${i} productos creados...`);
      }
    }

    console.log(`🎉 ¡${TOTAL} productos generados con éxito!`);
  } catch (err) {
    console.error('❌ Error al generar productos:', err.message);
    if (err.data?.message) {
      console.error('Detalles:', err.data.message);
    }
    process.exit(1);
  }
}

main();