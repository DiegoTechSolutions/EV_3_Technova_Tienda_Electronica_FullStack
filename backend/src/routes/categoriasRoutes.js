const express = require('express');
const {
  listarCategorias,
  obtenerCategoria,
  crearCategoria,
  actualizarCategoria,
  eliminarCategoria
} = require('../controllers/categoriasController.js');
const { authenticateToken, authorizeAdmin } = require('../middleware/auth.js');

const router = express.Router();

/**
 * Rutas Públicas
 */
router.get('/', listarCategorias);
router.get('/:id', obtenerCategoria);

/**
 * Rutas Admin
 */
router.post('/', authenticateToken, authorizeAdmin, crearCategoria);
router.put('/:id', authenticateToken, authorizeAdmin, actualizarCategoria);
router.delete('/:id', authenticateToken, authorizeAdmin, eliminarCategoria);

module.exports = router;
