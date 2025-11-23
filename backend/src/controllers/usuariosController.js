const { v4: uuidv4 } = require('uuid');
const jwt = require('jsonwebtoken');
const { dbRun, dbGet, dbAll } = require('../db/database.js');
const { hashPassword, comparePassword, validatePassword } = require('../utils/passwordUtils.js');

/**
 * POST /api/usuarios/login
 * Autentica un usuario y devuelve un token JWT
 */
const loginUsuario = async (req, res) => {
  try {
    console.log('🔑 POST /api/usuarios/login - Login solicitado');
    console.log('📨 Email recibido:', req.body.email);
    
    const { email, contrasena } = req.body;

    // Validación de entrada
    if (!email || !contrasena) {
      console.log('❌ Validación fallida: email o contraseña vacía');
      return res.status(400).json({
        success: false,
        message: 'Email y contraseña son requeridos',
        error: 'MISSING_FIELDS'
      });
    }

    // Buscar usuario por email
    console.log('🔍 Buscando usuario con email:', email);
    const usuario = await dbGet(
      'SELECT * FROM usuarios WHERE email = ?',
      [email]
    );

    if (!usuario) {
      console.log('❌ Usuario no encontrado');
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas',
        error: 'INVALID_CREDENTIALS'
      });
    }

    console.log('✅ Usuario encontrado:', usuario.nombre);
    
    // Verificar contraseña
    console.log('🔐 Verificando contraseña...');
    const passwordValida = await comparePassword(contrasena, usuario.contrasena);

    if (!passwordValida) {
      console.log('❌ Contraseña inválida');
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas',
        error: 'INVALID_CREDENTIALS'
      });
    }

    console.log('✅ Contraseña correcta');
    
    // Generar token JWT
    console.log('🎫 Generando token JWT...');
    const jwtSecret = process.env.JWT_SECRET || 'tu_secreto_super_seguro_cambiar_en_produccion_2024';
    if (!process.env.JWT_SECRET) {
      console.warn('⚠️  JWT_SECRET no configurado en .env, usando valor por defecto');
    }
    const token = jwt.sign(
      {
        id: usuario.id,
        email: usuario.email,
        nombre: usuario.nombre,
        rol: usuario.rol || 'cliente'
      },
      jwtSecret,
      { expiresIn: '7d' }
    );
    console.log('✅ Token generado exitosamente');

    res.json({
      success: true,
      message: 'Login exitoso',
      data: {
        token,
        usuario: {
          id: usuario.id,
          nombre: usuario.nombre,
          email: usuario.email,
          rol: usuario.rol || 'cliente',
          telefono: usuario.telefono,
          direccion: usuario.direccion
        }
      }
    });
  } catch (error) {
    console.error('Error en loginUsuario:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor',
      error: error.message
    });
  }
};

/**
 * POST /api/usuarios/registro
 * Registra un nuevo usuario
 */
const registroUsuario = async (req, res) => {
  try {
    const { nombre, email, contrasena, telefono, direccion } = req.body;

    // Validación de entrada
    if (!nombre || !email || !contrasena) {
      return res.status(400).json({
        success: false,
        message: 'Nombre, email y contraseña son requeridos',
        error: 'MISSING_FIELDS'
      });
    }

    // Validar contraseña
    const validationResult = validatePassword(contrasena);
    if (!validationResult.isValid) {
      return res.status(400).json({
        success: false,
        message: 'La contraseña no cumple los requisitos',
        error: 'WEAK_PASSWORD',
        errors: validationResult.errors
      });
    }

    // Verificar si email ya existe
    const usuarioExistente = await dbGet(
      'SELECT id FROM usuarios WHERE email = ?',
      [email]
    );

    if (usuarioExistente) {
      return res.status(409).json({
        success: false,
        message: 'El email ya está registrado',
        error: 'EMAIL_ALREADY_EXISTS'
      });
    }

    // Hashear contraseña
    const passwordHasheada = await hashPassword(contrasena);

    // Crear nuevo usuario
    const usuarioId = uuidv4();
    await dbRun(
      `INSERT INTO usuarios (id, nombre, email, contrasena, telefono, direccion, fecha_creacion)
       VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
      [usuarioId, nombre, email, passwordHasheada, telefono || null, direccion || null]
    );

    res.status(201).json({
      success: true,
      message: 'Usuario registrado exitosamente',
      data: {
        id: usuarioId,
        nombre,
        email,
        rol: 'cliente'
      }
    });
  } catch (error) {
    console.error('Error en registroUsuario:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor',
      error: error.message
    });
  }
};

/**
 * GET /api/usuarios/:id
 * Obtiene un usuario por ID (ruta protegida)
 */
const obtenerUsuario = async (req, res) => {
  try {
    const { id } = req.params;

    const usuario = await dbGet(
      `SELECT id, nombre, email, telefono, direccion, fecha_creacion 
       FROM usuarios WHERE id = ?`,
      [id]
    );

    if (!usuario) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado',
        error: 'NOT_FOUND'
      });
    }

    res.json({
      success: true,
      data: usuario
    });
  } catch (error) {
    console.error('Error en obtenerUsuario:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor',
      error: error.message
    });
  }
};

/**
 * GET /api/usuarios
 * Obtiene lista de todos los usuarios (solo admin)
 */
const listarUsuarios = async (req, res) => {
  try {
    const usuarios = await dbAll(
      `SELECT id, nombre, email, telefono, direccion, fecha_creacion 
       FROM usuarios ORDER BY fecha_creacion DESC`
    );

    res.json({
      success: true,
      total: usuarios.length,
      data: usuarios
    });
  } catch (error) {
    console.error('Error en listarUsuarios:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor',
      error: error.message
    });
  }
};

/**
 * PUT /api/usuarios/:id
 * Actualiza un usuario (solo admin o el usuario mismo)
 */
const actualizarUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, telefono, direccion } = req.body;

    const usuario = await dbGet('SELECT id FROM usuarios WHERE id = ?', [id]);

    if (!usuario) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado',
        error: 'NOT_FOUND'
      });
    }

    await dbRun(
      `UPDATE usuarios SET nombre = ?, telefono = ?, direccion = ?
       WHERE id = ?`,
      [nombre || null, telefono || null, direccion || null, id]
    );

    const usuarioActualizado = await dbGet(
      `SELECT id, nombre, email, telefono, direccion FROM usuarios WHERE id = ?`,
      [id]
    );

    res.json({
      success: true,
      message: 'Usuario actualizado exitosamente',
      data: usuarioActualizado
    });
  } catch (error) {
    console.error('Error en actualizarUsuario:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor',
      error: error.message
    });
  }
};

/**
 * DELETE /api/usuarios/:id
 * Elimina un usuario
 */
const eliminarUsuario = async (req, res) => {
  try {
    const { id } = req.params;

    const usuario = await dbGet('SELECT id FROM usuarios WHERE id = ?', [id]);

    if (!usuario) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado',
        error: 'NOT_FOUND'
      });
    }

    await dbRun('DELETE FROM usuarios WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Usuario eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error en eliminarUsuario:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor',
      error: error.message
    });
  }
};

/**
 * GET /api/usuarios/:id/perfil
 * Obtiene el perfil del usuario autenticado (ruta protegida)
 */
const obtenerPerfil = async (req, res) => {
  try {
    const usuario = await dbGet(
      `SELECT id, nombre, email, telefono, direccion, fecha_creacion 
       FROM usuarios WHERE id = ?`,
      [req.user.id]
    );

    if (!usuario) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado',
        error: 'NOT_FOUND'
      });
    }

    res.json({
      success: true,
      data: usuario
    });
  } catch (error) {
    console.error('Error en obtenerPerfil:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor',
      error: error.message
    });
  }
};

module.exports = {
  loginUsuario,
  registroUsuario,
  obtenerUsuario,
  listarUsuarios,
  actualizarUsuario,
  eliminarUsuario,
  obtenerPerfil
};
