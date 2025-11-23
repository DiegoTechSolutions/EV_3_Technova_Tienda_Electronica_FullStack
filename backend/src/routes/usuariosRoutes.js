const express = require('express');
const {
  loginUsuario,
  registroUsuario,
  obtenerUsuario,
  listarUsuarios,
  actualizarUsuario,
  eliminarUsuario,
  obtenerPerfil
} = require('../controllers/usuariosController.js');
const { authenticateToken, authorizeAdmin } = require('../middleware/auth.js');

const router = express.Router();

/**
 * Rutas Públicas
 */
router.post('/login', loginUsuario);
router.post('/registro', registroUsuario);

/**
 * Rutas Protegidas
 */
router.get('/perfil', authenticateToken, obtenerPerfil);
router.get('/:id', authenticateToken, obtenerUsuario);

/**
 * Rutas Admin
 */
router.get('/', authenticateToken, authorizeAdmin, listarUsuarios);
router.put('/:id', authenticateToken, authorizeAdmin, actualizarUsuario);
router.delete('/:id', authenticateToken, authorizeAdmin, eliminarUsuario);

module.exports = router;
