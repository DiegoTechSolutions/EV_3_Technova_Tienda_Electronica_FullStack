
const sqlite3 = require('sqlite3');
const path = require('path');
const fs = require('fs');


const DB_PATH = path.join(__dirname, 'technova.db');

// Variable para rastrear cuando la BD está lista
let dbReady = false;

// Inicializar y conectar a la base de datos
const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Error abriendo la base de datos:', err);
  } else {
    console.log('✅ Conectado a SQLite');
    initializeDatabase();
  }
});

// Promisificar métodos para usar async/await
const dbRun = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
};

const dbGet = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

const dbAll = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows || []);
    });
  });
};

// Promesa para esperar a que la BD esté lista
const waitForDB = () => {
  return new Promise((resolve) => {
    const checkDB = () => {
      if (dbReady) {
        resolve();
      } else {
        setTimeout(checkDB, 100);
      }
    };
    checkDB();
  });
};

// Inicializar tablas si no existen
function initializeDatabase() {
  // Tabla Usuarios
  db.run(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id TEXT PRIMARY KEY,
      nombre TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      contrasena TEXT NOT NULL,
      telefono TEXT,
      direccion TEXT,
      rol TEXT DEFAULT 'cliente',
      activo INTEGER DEFAULT 1,
      fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
      fecha_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Tabla Categorías
  db.run(`
    CREATE TABLE IF NOT EXISTS categorias (
      id TEXT PRIMARY KEY,
      nombre TEXT UNIQUE NOT NULL,
      descripcion TEXT,
      activa INTEGER DEFAULT 1,
      fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Tabla Productos
  db.run(`
    CREATE TABLE IF NOT EXISTS productos (
      id TEXT PRIMARY KEY,
      nombre TEXT NOT NULL,
      descripcion TEXT,
      precio REAL NOT NULL,
      stock INTEGER DEFAULT 0,
      categoria_id TEXT NOT NULL,
      imagen_url TEXT,
      activo INTEGER DEFAULT 1,
      fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
      fecha_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (categoria_id) REFERENCES categorias(id)
    )
  `);

  // Tabla Órdenes
  db.run(`
    CREATE TABLE IF NOT EXISTS ordenes (
      id TEXT PRIMARY KEY,
      usuario_id TEXT NOT NULL,
      total REAL NOT NULL,
      estado TEXT DEFAULT 'pendiente',
      metodo_pago TEXT DEFAULT 'credit_card',
      direccion_envio TEXT,
      transbank_token TEXT UNIQUE,
      transbank_response TEXT,
      transbank_code TEXT,
      fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
      fecha_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    )
  `);

  // Tabla Detalles de Órdenes
  db.run(`
    CREATE TABLE IF NOT EXISTS detalles_ordenes (
      id TEXT PRIMARY KEY,
      orden_id TEXT NOT NULL,
      producto_id TEXT NOT NULL,
      cantidad INTEGER NOT NULL,
      precio_unitario REAL NOT NULL,
      subtotal REAL NOT NULL,
      FOREIGN KEY (orden_id) REFERENCES ordenes(id),
      FOREIGN KEY (producto_id) REFERENCES productos(id)
    )
  `);

  console.log('✅ Tablas de base de datos inicializadas');
  
  // Marcar que la BD está lista
  dbReady = true;
  
  // Ejecutar seed automáticamente con delay
  setTimeout(() => {
    runAutoSeed();
  }, 500);
}

// Función para ejecutar seed automáticamente
function runAutoSeed() {
  const { v4: uuidv4 } = require('uuid');
  const { hashPassword } = require('../utils/passwordUtils.js');

  async function autoSeedData() {
    try {
      // Verificar si ya existe el usuario de prueba
      const existingUser = await new Promise((resolve, reject) => {
        db.get('SELECT * FROM usuarios WHERE email = ?', ['test@transbank.cl'], (err, row) => {
          if (err) reject(err);
          resolve(row);
        });
      });

      if (!existingUser) {
        console.log('🌱 Creando usuario de prueba automáticamente...');
        const userId = uuidv4();
        const hashedPassword = await hashPassword('Test123!');

        await new Promise((resolve, reject) => {
          db.run(
            `INSERT INTO usuarios (id, nombre, email, contrasena, telefono, direccion, rol, activo)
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
            ],
            (err) => {
              if (err) reject(err);
              resolve();
            }
          );
        });

        console.log('✅ Usuario de prueba creado: test@transbank.cl / Test123!');
      }
    } catch (error) {
      console.error('⚠️  Error en auto-seed:', error.message);
    }
  }

  autoSeedData();
}

module.exports = {
  db,
  dbRun,
  dbGet,
  dbAll,
  waitForDB
};
