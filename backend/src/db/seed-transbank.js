/**
 * 🌱 SCRIPT DE DATOS DE PRUEBA PARA TRANSBANK
 * 
 * Este script crea:
 * 1. Usuario de prueba (test@transbank.cl)
 * 2. Categorías de ejemplo
 * 3. Productos de ejemplo
 * 
 * Ejecutar después de iniciar el servidor:
 * node backend/src/db/seed-transbank.js
 */

const { dbRun, dbGet, waitForDB } = require('./database.js');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcrypt');

// Función para hacer hash de contraseña
async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

async function seedTransbankData() {
  try {
    console.log('🌱 Iniciando siembra de datos de prueba para Transbank...\n');

    // Esperar a que la BD esté lista
    await waitForDB();

    // 1. Crear usuario de prueba
    console.log('👤 Creando usuario de prueba...');
    const userId = uuidv4();
    const hashedPassword = await hashPassword('Test123!');
    
    await dbRun(
      `INSERT OR IGNORE INTO usuarios (id, nombre, email, contrasena, telefono, direccion, rol, activo)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        'Test Transbank',
        'test@transbank.cl',
        hashedPassword,
        '+56912345678',
        'Av. Principal 123, Santiago',
        'cliente',
        1
      ]
    );

    const usuario = await dbGet('SELECT * FROM usuarios WHERE email = ?', ['test@transbank.cl']);
    console.log('✅ Usuario creado:', {
      id: usuario.id,
      email: usuario.email,
      nombre: usuario.nombre
    });

    // 2. Crear categorías de ejemplo
    console.log('\n📂 Creando categorías...');
    const categorias = [
      { nombre: 'Laptops', descripcion: 'Computadoras portátiles de última generación' },
      { nombre: 'Smartphones', descripcion: 'Teléfonos móviles inteligentes' },
      { nombre: 'Tablets', descripcion: 'Tabletas digitales' },
      { nombre: 'Accesorios', descripcion: 'Accesorios para dispositivos electrónicos' }
    ];

    const categoriasIds = {};
    for (const cat of categorias) {
      const catId = uuidv4();
      await dbRun(
        `INSERT OR IGNORE INTO categorias (id, nombre, descripcion, activa)
         VALUES (?, ?, ?, ?)`,
        [catId, cat.nombre, cat.descripcion, 1]
      );
      categoriasIds[cat.nombre] = catId;
      console.log(`  ✅ ${cat.nombre}`);
    }

    // 3. Crear productos de ejemplo
    console.log('\n🛍️ Creando productos de ejemplo...');
    const productos = [
      {
        nombre: 'Laptop Dell XPS 13',
        descripcion: 'Laptop ultraligera con pantalla FHD',
        precio: 1299999,
        stock: 5,
        categoria: 'Laptops'
      },
      {
        nombre: 'iPhone 15 Pro',
        descripcion: 'Último modelo de Apple con chip A17 Pro',
        precio: 1599999,
        stock: 10,
        categoria: 'Smartphones'
      },
      {
        nombre: 'Samsung Galaxy Tab S9',
        descripcion: 'Tablet de 11 pulgadas con S Pen',
        precio: 899999,
        stock: 8,
        categoria: 'Tablets'
      },
      {
        nombre: 'Cable USB-C 2m',
        descripcion: 'Cable de carga rápida USB-C',
        precio: 29999,
        stock: 50,
        categoria: 'Accesorios'
      },
      {
        nombre: 'Funda para Laptop',
        descripcion: 'Funda protectora para laptop de 15 pulgadas',
        precio: 49999,
        stock: 20,
        categoria: 'Accesorios'
      }
    ];

    for (const prod of productos) {
      const prodId = uuidv4();
      await dbRun(
        `INSERT OR IGNORE INTO productos (id, nombre, descripcion, precio, stock, categoria_id, activo)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          prodId,
          prod.nombre,
          prod.descripcion,
          prod.precio,
          prod.stock,
          categoriasIds[prod.categoria],
          1
        ]
      );
      console.log(`  ✅ ${prod.nombre} - $${prod.precio.toLocaleString('es-CL')}`);
    }

    console.log('\n✅ ¡Datos de prueba creados exitosamente!\n');
    console.log('📋 CREDENCIALES DE PRUEBA:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Email:    test@transbank.cl');
    console.log('Password: Test123!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    console.log('🧪 DATOS PARA PRUEBAS DE PAGO TRANSBANK:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Ambiente:      DESARROLLO (Simulado)');
    console.log('Commerce Code: 597055555532');
    console.log('API Key:       579B532A7440BB0C9170A86C7D1DDC0921FA30A6C6E5F18FFB7B62C5DB91CE88');
    console.log('Estado Pago:   SIEMPRE EXITOSO (código 0)');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error en seed:', error);
    process.exit(1);
  }
}

// Ejecutar seed
seedTransbankData();
