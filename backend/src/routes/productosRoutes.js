const express = require('express');
const {
  listarProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto
} = require('../controllers/productosController.js');
const { authenticateToken, authorizeAdmin } = require('../middleware/auth.js');

const router = express.Router();

/**
 * Rutas Públicas
 */
router.get('/', listarProductos);
router.get('/:id', obtenerProducto);

/**
 * Rutas Admin
 */
router.post('/', authenticateToken, authorizeAdmin, crearProducto);
router.put('/:id', authenticateToken, authorizeAdmin, actualizarProducto);
router.delete('/:id', authenticateToken, authorizeAdmin, eliminarProducto);

module.exports = router;
