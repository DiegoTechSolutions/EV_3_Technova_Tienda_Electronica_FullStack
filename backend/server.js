const express = require('express');
const cors = require('cors');
require('dotenv').config();

const usuariosRoutes = require('./src/routes/usuariosRoutes.js');
const productosRoutes = require('./src/routes/productosRoutes.js');
const categoriasRoutes = require('./src/routes/categoriasRoutes.js');
const ordenesRoutes = require('./src/routes/ordenesRoutes.js');

console.log('📦 Requiriendo base de datos...');
// Inicializar base de datos
const { waitForDB } = require('./src/db/database.js');
console.log('✅ Base de datos requerida');

const app = express();
const PORT = process.env.PORT || 5000;

/**
 * Middlewares Globales
 */
const allowedOrigins = [
  process.env.CORS_ORIGIN,
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5173',
  'http://127.0.0.1:5173'
].filter(Boolean);

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.log('🚫 CORS bloqueado para origen:', origin);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 200
}));

// Habilitar preflight para todas las rutas
app.options('*', cors());

// Add global request logging middleware BEFORE parsing
app.use((req, res, next) => {
  console.log(`📨 ${req.method} ${req.path} - Solicitud recibida`);
  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/**
 * Ruta Health Check
 */
app.get('/api/health', (req, res) => {
  console.log('📋 GET /api/health - Health check solicitado');
  res.json({
    success: true,
    message: 'API funcionando correctamente',
    timestamp: new Date().toISOString()
  });
});

/**
 * Rutas principales
 */
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/productos', productosRoutes);
app.use('/api/categorias', categoriasRoutes);
app.use('/api/ordenes', ordenesRoutes);

/**
 * Ruta 404
 */
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Ruta no encontrada',
    path: req.originalUrl
  });
});

/**
 * Manejo global de errores (middleware simple)
 */
app.use((err, req, res, next) => {
  console.error('Error no manejado:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Error interno del servidor',
    error: process.env.NODE_ENV === 'development' ? err : {}
  });
});

/**
 * Iniciar servidor
 */
(async () => {
  console.log('⏳ Esperando que la base de datos esté lista...');
  await waitForDB();
  console.log('✅ Base de datos lista, iniciando servidor...');
  
  try {
    // Fuerza IPv4 solamente
    console.log('📢 app.listen() siendo llamado con HOST=127.0.0.1...');
    
    const server = app.listen(PORT, '127.0.0.1', function() {
      console.log('✅ Callback de listen() ejecutado');
      console.log(`
╔══════════════════════════════════════════════════════════╗
║         🚀 TECHNOVA API - Servidor iniciado              ║
╠══════════════════════════════════════════════════════════╣
║  URL: http://localhost:${PORT}                              ║
║  Ambiente: ${process.env.NODE_ENV || 'development'}                          ║
║  CORS: ${process.env.CORS_ORIGIN || 'http://localhost:3000'}           ║
╚══════════════════════════════════════════════════════════╝
      `);
      const addr = server.address();
      console.log('✅ El servidor está escuchando en:', addr.address + ':' + addr.port);
    });

    console.log('📢 app.listen() retornó:', server ? 'Server object' : 'undefined');
    
    server.on('error', function(err) {
      console.error('❌ Server error event:', err);
    });

    server.on('connection', function(socket) {
      console.log('✅ Nueva conexión recibida desde:', socket.remoteAddress);
    });
    
    server.on('clientError', function(err, socket) {
      console.error('❌ Client error:', err);
    });

    server.on('listening', function() {
      console.log('📢 Server "listening" event fired');
    });
    
  } catch (err) {
    console.error('❌ Exception al iniciar servidor:', err);
    console.error('Stack:', err.stack);
    process.exit(1);
  }
})();

// Add unhandled rejection handler
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
});

// Add unhandled exception handler
process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err);
  process.exit(1);
});

console.log('📝 Inicialización de server.js completada, esperando BD...');

module.exports = app;

