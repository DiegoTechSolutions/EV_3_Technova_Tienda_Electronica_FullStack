const { v4: uuidv4 } = require('uuid');
const { dbRun, dbGet, dbAll } = require('../db/database.js');
const { createTransaction, commitTransaction, isTransactionSuccess, getTransactionStatus } = require('../utils/transbankUtils.js');

/**
 * GET /api/ordenes
 * Lista todas las órdenes (solo admin ve todas, clientes ven las suyas)
 */
const listarOrdenes = async (req, res) => {
  try {
    const usuario = req.user;
    let query = `
      SELECT o.*, u.nombre as usuario_nombre, u.email
      FROM ordenes o
      LEFT JOIN usuarios u ON o.usuario_id = u.id
    `;
    const params = [];

    // Si no es admin, solo mostrar órdenes del usuario
    if (usuario.rol !== 'admin') {
      query += ' WHERE o.usuario_id = ?';
      params.push(usuario.id);
    }

    query += ' ORDER BY o.fecha_creacion DESC';

    const ordenes = await dbAll(query, params);

    res.json({
      success: true,
      total: ordenes.length,
      data: ordenes
    });
  } catch (error) {
    console.error('Error en listarOrdenes:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor',
      error: error.message
    });
  }
};

/**
 * GET /api/ordenes/:id
 * Obtiene una orden específica con sus detalles
 */
const obtenerOrden = async (req, res) => {
  try {
    const { id } = req.params;
    const usuario = req.user;

    const orden = await dbGet(
      `SELECT o.*, u.nombre as usuario_nombre, u.email
       FROM ordenes o
       LEFT JOIN usuarios u ON o.usuario_id = u.id
       WHERE o.id = ?`,
      [id]
    );

    if (!orden) {
      return res.status(404).json({
        success: false,
        message: 'Orden no encontrada',
        error: 'NOT_FOUND'
      });
    }

    // Validar permisos: solo admin o el dueño de la orden
    if (usuario.rol !== 'admin' && orden.usuario_id !== usuario.id) {
      return res.status(403).json({
        success: false,
        message: 'No tienes permiso para ver esta orden',
        error: 'INSUFFICIENT_PERMISSIONS'
      });
    }

    res.json({
      success: true,
      data: orden
    });
  } catch (error) {
    console.error('Error en obtenerOrden:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor',
      error: error.message
    });
  }
};

/**
 * POST /api/ordenes
 * Crea una nueva orden
 */
const crearOrden = async (req, res) => {
  try {
    const { items, total, estado, direccion_envio, metodo_pago } = req.body;
    const usuario = req.user;

    // Usar el usuario del token JWT directamente (más seguro)
    const usuario_id = usuario.id;

    console.log('📦 Creando nueva orden:', { usuario_id, total, metodo_pago, usuario: usuario?.id });

    // Validar que el usuario esté autenticado
    if (!usuario || !usuario.id) {
      return res.status(401).json({
        success: false,
        message: 'Usuario no autenticado',
        error: 'UNAUTHORIZED'
      });
    }

    // Validar items
    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'La orden debe contener al menos un producto',
        error: 'INVALID_ITEMS'
      });
    }

    // Validar total
    if (!total || total <= 0) {
      return res.status(400).json({
        success: false,
        message: 'El total debe ser mayor a 0',
        error: 'INVALID_TOTAL'
      });
    }

    const ordenId = uuidv4();
    const ahora = new Date().toISOString();

    // Determinar el estado inicial según el método de pago
    let estadoInicial = estado;
    if (metodo_pago === 'transbank') {
      estadoInicial = 'pendiente_pago';
    } else if (!estadoInicial) {
      estadoInicial = 'pendiente';
    }

    console.log('📝 Insertando orden:', { ordenId, usuario_id, total, estado: estadoInicial });

    // Crear orden
    await dbRun(
      `INSERT INTO ordenes (id, usuario_id, total, estado, direccion_envio, metodo_pago, fecha_creacion, fecha_actualizacion)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [ordenId, usuario_id, total, estadoInicial, direccion_envio || '', metodo_pago || 'credit_card', ahora, ahora]
    );

    console.log('✅ Orden creada:', ordenId);

    // Obtener la orden creada
    const orden = await dbGet('SELECT * FROM ordenes WHERE id = ?', [ordenId]);

    res.status(201).json({
      success: true,
      message: 'Orden creada exitosamente',
      data: orden
    });
  } catch (error) {
    console.error('❌ Error en crearOrden:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear la orden',
      error: error.message
    });
  }
};

/**
 * POST /api/ordenes/pagar/crear
 * 💳 Crea una transacción de pago en Transbank
 */
const crearPagoTransbank = async (req, res) => {
  try {
    const { ordenId, monto, metodoPago } = req.body;
    const usuario = req.user;

    console.log('💳 Iniciando creación de pago Transbank:', { ordenId, monto, usuario: usuario.id });

    // Validar parámetros
    if (!ordenId || !monto) {
      return res.status(400).json({
        success: false,
        message: 'Orden ID y monto son requeridos',
        error: 'MISSING_FIELDS'
      });
    }

    

    // Verificar que la orden exista y pertenezca al usuario
    const orden = await dbGet(
      'SELECT * FROM ordenes WHERE id = ? AND usuario_id = ?',
      [ordenId, usuario.id]
    );

    if (!orden) {
      console.error('❌ Orden no encontrada:', { ordenId, usuario_id: usuario.id });
      return res.status(404).json({
        success: false,
        message: 'Orden no encontrada o no tienes permiso',
        error: 'NOT_FOUND'
      });
    }

    // Validar que el monto coincida
    if (parseInt(monto) !== orden.total) {
      console.error('❌ Monto no coincide:', { solicitado: monto, orden: orden.total });
      return res.status(400).json({
        success: false,
        message: 'El monto no coincide con la orden',
        error: 'AMOUNT_MISMATCH'
      });
    }

    // Crear transacción en Transbank
    const returnUrl = `${process.env.PAYMENT_RETURN_URL || 'http://localhost:3000/payment-result'}?orderId=${ordenId}`;
    console.log('🔗 URL de retorno:', returnUrl);

    const response = await createTransaction({
      orderId: ordenId,
      amount: parseInt(monto),
      returnUrl: returnUrl
    });

    console.log('✅ Transacción Transbank creada:', { 
      token: response.token ? response.token.substring(0, 30) + '...' : 'NO TOKEN',
      url: response.url || 'NO URL',
      hasUrl: !!response.url
    });

    // Validar respuesta antes de continuar
    if (!response.url) {
      console.error('❌ ERROR: La respuesta de Transbank no incluye URL');
      console.error('Respuesta completa:', JSON.stringify(response, null, 2));
      return res.status(500).json({
        success: false,
        message: 'Error: Transbank no devolvió una URL válida',
        error: 'INVALID_TRANSBANK_RESPONSE'
      });
    }

    // Guardar token en la orden
    await dbRun(
      'UPDATE ordenes SET transbank_token = ?, metodo_pago = ?, estado = ? WHERE id = ?',
      [response.token, metodoPago || 'transbank', 'pendiente_pago', ordenId]
    );

    console.log('✅ Token guardado en BD para orden:', ordenId);

    // Asegurar que la URL esté completa y sea válida
    const transbankUrl = response.url;
    if (!transbankUrl || transbankUrl.trim() === '') {
      console.error('❌ URL de Transbank está vacía');
      return res.status(500).json({
        success: false,
        message: 'Error: URL de Transbank no válida',
        error: 'INVALID_URL'
      });
    }

    console.log('📤 Enviando respuesta al frontend:', {
      hasToken: !!response.token,
      hasUrl: !!transbankUrl,
      urlPreview: transbankUrl.substring(0, 50) + '...'
    });

    res.json({
      success: true,
      message: 'Transacción creada exitosamente',
      data: {
        url: transbankUrl,
        token: response.token,
        ordenId: ordenId
      }
    });
  } catch (error) {
    console.error('❌ Error en crearPagoTransbank:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear transacción de pago',
      error: error.message
    });
  }
};

/**
 * POST /api/ordenes/pagar/confirmar
 * Confirma una transacción de pago en Transbank
 */
const confirmarPagoTransbank = async (req, res) => {
  try {
    const { token } = req.body;
    const usuario = req.user;

    console.log('🔄 Confirmando pago Transbank:', { token, usuario: usuario?.id });

    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Token de transacción requerido',
        error: 'MISSING_TOKEN'
      });
    }

    // Validar que el usuario esté autenticado
    if (!usuario || !usuario.id) {
      return res.status(401).json({
        success: false,
        message: 'Usuario no autenticado',
        error: 'UNAUTHORIZED'
      });
    }

    // Confirmar transacción en Transbank
    const result = await commitTransaction(token);

    console.log('✅ Resultado de Transbank:', result);

    // Buscar la orden por token
    const orden = await dbGet(
      'SELECT * FROM ordenes WHERE transbank_token = ?',
      [token]
    );

    if (!orden) {
      console.error('❌ Orden no encontrada para token:', token);
      return res.status(404).json({
        success: false,
        message: 'Orden no encontrada',
        error: 'NOT_FOUND'
      });
    }

    if (usuario && usuario.rol !== 'admin' && orden.usuario_id !== usuario.id) {
      return res.status(403).json({
        success: false,
        message: 'No tienes permiso para confirmar este pago',
        error: 'INSUFFICIENT_PERMISSIONS'
      });
    }

    // Actualizar estado de la orden según el resultado del pago
    const nuevoEstado = isTransactionSuccess(result) ? 'pagado' : 'fallido';

    console.log('📝 Actualizando orden:', { ordenId: orden.id, nuevoEstado });

    await dbRun(
      'UPDATE ordenes SET estado = ?, transbank_response = ?, transbank_code = ?, fecha_actualizacion = ? WHERE id = ?',
      [nuevoEstado, JSON.stringify(result), result.responseCode?.toString(), new Date().toISOString(), orden.id]
    );

    console.log('✅ Orden actualizada:', { ordenId: orden.id, estado: nuevoEstado });

    res.json({
      success: isTransactionSuccess(result),
      message: result.responseDescription || 'Error desconocido',
      data: {
        ordenId: orden.id,
        estado: nuevoEstado,
        total: orden.total,
        metodo_pago: orden.metodo_pago,
        transactionCode: result.authorizationCode,
        responseCode: result.responseCode
      }
    });
  } catch (error) {
    console.error('❌ Error en confirmarPagoTransbank:', error);
    res.status(500).json({
      success: false,
      message: 'Error al confirmar pago',
      error: error.message
    });
  }
};

/**
 * GET /api/ordenes/pagar/resultado/:token
 * Obtiene el resultado de una transacción de pago (puede ser pública)
 */
const resultadoPago = async (req, res) => {
  try {
    const { token } = req.params;

    console.log('🔍 Buscando resultado de pago para token:', token);

    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Token requerido',
        error: 'MISSING_TOKEN'
      });
    }

    // Buscar la orden por token
    const orden = await dbGet(
      'SELECT * FROM ordenes WHERE transbank_token = ?',
      [token]
    );

    if (!orden) {
      console.error('❌ Transacción no encontrada para token:', token);
      return res.status(404).json({
        success: false,
        message: 'Transacción no encontrada',
        error: 'NOT_FOUND'
      });
    }

    console.log('✅ Orden encontrada:', { ordenId: orden.id, estado: orden.estado });

    res.json({
      success: true,
      data: {
        ordenId: orden.id,
        estado: orden.estado,
        total: orden.total,
        metodo_pago: orden.metodo_pago,
        transactionCode: orden.transbank_code,
        response: orden.transbank_response ? JSON.parse(orden.transbank_response) : null,
        fechaCreacion: orden.fecha_creacion,
        fechaActualizacion: orden.fecha_actualizacion
      }
    });
  } catch (error) {
    console.error('❌ Error en resultadoPago:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener resultado',
      error: error.message
    });
  }
};

module.exports = {
  listarOrdenes,
  obtenerOrden,
  crearOrden,
  crearPagoTransbank,
  confirmarPagoTransbank,
  resultadoPago
};
