const express = require('express');
const {
  listarOrdenes,
  obtenerOrden,
  crearOrden,
  crearPagoTransbank,
  confirmarPagoTransbank,
  resultadoPago
} = require('../controllers/ordenesController.js');
const { authenticateToken, authorizeAdmin } = require('../middleware/auth.js');

const router = express.Router();

/**
 * ⚠️ IMPORTANTE: Las rutas /pagar/* deben ir ANTES de /:id
 * para evitar que Express interprete "pagar" como un ID
 */

/**
 * Rutas de Pagos Transbank (PRIMERO)
 */
router.post('/pagar/crear', authenticateToken, crearPagoTransbank);
router.post('/pagar/confirmar', authenticateToken, confirmarPagoTransbank);
router.get('/pagar/resultado/:token', resultadoPago);

/**
 * Rutas de Órdenes Protegidas
 */
router.get('/', authenticateToken, listarOrdenes);
router.post('/', authenticateToken, crearOrden);
router.get('/:id', authenticateToken, obtenerOrden);

module.exports = router;

