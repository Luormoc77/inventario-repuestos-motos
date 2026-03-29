const fs = require('fs');

const pathIn = 'd:/inventario-repuestos-motos/src/routes/inventario/entradas/+page.svelte';
const pathOut = 'd:/inventario-repuestos-motos/src/routes/inventario/salidas/+page.svelte';

let str = fs.readFileSync(pathIn, 'utf8');

// Replace Text
str = str.replace(/Entradas/g, 'Salidas');
str = str.replace(/ENTRADA/g, 'SALIDA');
str = str.replace(/Entrada/g, 'Salida');
str = str.replace(/entrada/g, 'salida');
str = str.replace(/ENT-/g, 'SAL-');

str = str.replace(/Proveedor/g, 'Cliente');
str = str.replace(/PROVEEDOR/g, 'CLIENTE');
str = str.replace(/proveedor/g, 'cliente');
str = str.replace(/prov/g, 'cli');
str = str.replace(/Prov/g, 'Cli');

// Styling & Text
str = str.replace(/green-theme/g, 'red-theme');
str = str.replace(/--inv-primary: #10b981;/g, '--inv-primary: #e11d48;');
str = str.replace(/--inv-primary-light: #ecfdf5;/g, '--inv-primary-light: #fff1f2;');
str = str.replace(/--inv-primary-hover: #047857;/g, '--inv-primary-hover: #be123c;');
str = str.replace(/--inv-border: #a7f3d0;/g, '--inv-border: #fecdd3;');
str = str.replace(/rgba\(16, 185, 129,/g, 'rgba(225, 29, 72,');
str = str.replace(/rgba\(16,185,129,/g, 'rgba(225,29,72,');
str = str.replace(/📥/g, '📤');
str = str.replace(/Ingreso múltiple de inventario por compras/g, 'Despacho múltiple de inventario o ventas');

// Fix the array push logic inside the new code
// We need to change the math where it adds inventory to subtracting inventory
str = str.replace(
    /const nuevoStock = it\.stock_actual \+ it\.cantidad;(\s|.)*?costo_unitario: nuevoCostoPonderado/g,
    `const nuevoStock = it.stock_actual - it.cantidad;\n        if (nuevoStock < 0) throw new Error('Stock insuficiente para ' + it.nombre);`
);
str = str.replace(
    /stock: nuevoStock,\s*costo_unitario: nuevoCostoPonderado/g,
    'stock: nuevoStock'
);

// We should rename the fields
str = str.replace(/Factura de Compra/g, 'Factura de Venta');

fs.writeFileSync(pathOut, str, 'utf-8');
console.log('salidas updated');
