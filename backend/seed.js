const { dbRun, dbGet } = require('./src/db/database.js');
const bcryptjs = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

/**
 * Script para insertar datos iniciales en la base de datos
 * Ejecutar: npm run seed
 */

// Esperar a que la DB esté lista
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function seedDatabase() {
  try {
    // Esperar a que database.js inicialice las tablas
    await delay(500);

    console.log('🌱 Inicializando datos de prueba...');

    // Verificar si ya existen usuarios admin
    const adminExistente = await dbGet(
      "SELECT id FROM usuarios WHERE rol = 'admin' LIMIT 1"
    );

    if (adminExistente) {
      console.log('✅ Base de datos ya tiene datos inicializados');
      return;
    }

    // Crear usuario admin
    const adminId = uuidv4();
    const adminPassword = await bcryptjs.hash('admin123', 10);

    await dbRun(
      `INSERT OR IGNORE INTO usuarios (id, nombre, email, contrasena, telefono, direccion, rol, activo)
       VALUES (?, ?, ?, ?, ?, ?, 'admin', 1)`,
      [adminId, 'Admin Technova', 'admin@technova.com', adminPassword, '+34 600 000 000', 'Calle Principal 1']
    );
    console.log('✅ Usuario admin creado');

    // Crear usuario cliente
    const clienteId = uuidv4();
    const clientePassword = await bcryptjs.hash('cliente123', 10);

    await dbRun(
      `INSERT OR IGNORE INTO usuarios (id, nombre, email, contrasena, telefono, direccion, rol, activo)
       VALUES (?, ?, ?, ?, ?, ?, 'cliente', 1)`,
      [clienteId, 'Cliente Demo', 'cliente@example.com', clientePassword, '+34 600 000 001', 'Calle Secundaria 2']
    );
    console.log('✅ Usuario cliente creado');

    // Crear categorías
    const categorias = [
      { nombre: 'Laptops', descripcion: 'Computadoras portátiles' },
      { nombre: 'Smartphones', descripcion: 'Teléfonos inteligentes' },
      { nombre: 'Tablets', descripcion: 'Tabletas digitales' },
      { nombre: 'Audio', descripcion: 'Equipos de audio' },
      { nombre: 'Gaming', descripcion: 'Consolas y accesorios gaming' },
      { nombre: 'Wearables', descripcion: 'Dispositivos wearables' }
    ];

    const categoriaIds = [];

    for (const cat of categorias) {
      const catId = uuidv4();
      await dbRun(
        `INSERT OR IGNORE INTO categorias (id, nombre, descripcion, activa)
         VALUES (?, ?, ?, 1)`,
        [catId, cat.nombre, cat.descripcion]
      );
      categoriaIds.push(catId);
    }
    console.log('✅ Categorías creadas');

    // Crear productos
    const productos = [
      { nombre: 'MacBook Pro M2', descripcion: 'Laptop potente con chip M2', precio: 2499.99, stock: 10, categoria: 0, imagen: 'macbook-pro-m2.png' },
      { nombre: 'Dell XPS 13', descripcion: 'Ultrabook profesional compacto', precio: 1899.99, stock: 8, categoria: 0, imagen: 'dell-xps.png' },
      { nombre: 'iPhone 15 Pro Max', descripcion: 'Smartphone de gama alta Apple', precio: 1199.99, stock: 15, categoria: 1, imagen: 'iphone15promax.png' },
      { nombre: 'Samsung Galaxy S24 Ultra', descripcion: 'Flagship de Samsung', precio: 1299.99, stock: 12, categoria: 1, imagen: 'SAMSUNG-S24-ULTRA.png' },
      { nombre: 'iPad Air', descripcion: 'Tablet versátil de Apple', precio: 599.99, stock: 20, categoria: 2, imagen: 'ipad-air.png' },
      { nombre: 'Samsung Galaxy Tab S9', descripcion: 'Tablet Android de alta calidad', precio: 799.99, stock: 10, categoria: 2, imagen: 'samsung-tablet.png' },
      { nombre: 'Sony Headphones WH-1000XM5', descripcion: 'Audífonos inalámbricos premium', precio: 399.99, stock: 25, categoria: 3, imagen: 'sony-headphones.png' },
      { nombre: 'Apple Watch Serie 9', descripcion: 'Smartwatch de Apple', precio: 399.99, stock: 30, categoria: 3, imagen: 'Apple_A.png' },
      { nombre: 'PlayStation 5', descripcion: 'Consola de última generación', precio: 499.99, stock: 8, categoria: 4, imagen: 'playstation-5.png' },
      { nombre: 'Xbox Series X', descripcion: 'Consola más potente', precio: 499.99, stock: 6, categoria: 4, imagen: 'xbox-series-x.png' },
      { nombre: 'Apple Watch Series 9', descripcion: 'Reloj inteligente', precio: 399.99, stock: 20, categoria: 5, imagen: 'apple-watch.png' },
      { nombre: 'Google Pixel Watch 2', descripcion: 'Reloj con Fitbit', precio: 299.99, stock: 15, categoria: 5, imagen: 'google-watch.png' }
    ];

    for (const prod of productos) {
      const prodId = uuidv4();
      await dbRun(
        `INSERT OR IGNORE INTO productos (id, nombre, descripcion, precio, stock, categoria_id, imagen_url, activo)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
        [prodId, prod.nombre, prod.descripcion, prod.precio, prod.stock, categoriaIds[prod.categoria], prod.imagen]
      );
    }
    console.log('✅ Productos creados');

    console.log('✅ Datos de prueba inicializados correctamente');
    console.log('\n📝 Credenciales de prueba:');
    console.log('   Admin: admin@technova.com / admin123');
    console.log('   Cliente: cliente@example.com / cliente123');
  } catch (error) {
    console.error('❌ Error al inicializar datos:', error);
  }
}

// Ejecutar si se corre directamente
if (require.main === module) {
  seedDatabase().then(() => process.exit(0));
}

module.exports = { seedDatabase };
