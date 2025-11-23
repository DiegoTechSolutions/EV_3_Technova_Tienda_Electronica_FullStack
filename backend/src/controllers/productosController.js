const { v4: uuidv4 } = require('uuid');
const { dbRun, dbGet, dbAll } = require('../db/database.js');

/**
 * GET /api/productos
 * Lista todos los productos activos
 */
const listarProductos = async (req, res) => {
  try {
    const { categoria_id, busqueda, pagina = 1, limite = 12 } = req.query;
    let query = `
      SELECT p.*, c.nombre as categoria_nombre
      FROM productos p
      LEFT JOIN categorias c ON p.categoria_id = c.id
      WHERE p.activo = 1
    `;
    const params = [];

    if (categoria_id) {
      query += ' AND p.categoria_id = ?';
      params.push(categoria_id);
    }

    if (busqueda) {
      query += ' AND (p.nombre LIKE ? OR p.descripcion LIKE ?)';
      const busquedaTerm = `%${busqueda}%`;
      params.push(busquedaTerm, busquedaTerm);
    }

    query += ' ORDER BY p.fecha_creacion DESC';

    const offset = (pagina - 1) * limite;
    query += ` LIMIT ${limite} OFFSET ${offset}`;

    const productos = await dbAll(query, params);

    // Obtener total para paginación
    let countQuery = 'SELECT COUNT(*) as total FROM productos WHERE activo = 1';
    if (categoria_id) countQuery += ' AND categoria_id = ?';
    if (busqueda) countQuery += ' AND (nombre LIKE ? OR descripcion LIKE ?)';

    const result = await dbGet(countQuery, params.slice(0, params.length - (busqueda ? 2 : 0)));

    res.json({
      success: true,
      total: result.total,
      pagina: parseInt(pagina),
      limite: parseInt(limite),
      data: productos
    });
  } catch (error) {
    console.error('Error en listarProductos:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor',
      error: error.message
    });
  }
};

/**
 * GET /api/productos/:id
 * Obtiene un producto específico
 */
const obtenerProducto = async (req, res) => {
  try {
    const { id } = req.params;

    const producto = await dbGet(
      `SELECT p.*, c.nombre as categoria_nombre
       FROM productos p
       LEFT JOIN categorias c ON p.categoria_id = c.id
       WHERE p.id = ? AND p.activo = 1`,
      [id]
    );

    if (!producto) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado',
        error: 'NOT_FOUND'
      });
    }

    res.json({
      success: true,
      data: producto
    });
  } catch (error) {
    console.error('Error en obtenerProducto:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor',
      error: error.message
    });
  }
};

/**
 * POST /api/productos
 * Crea un nuevo producto (solo admin)
 */
const crearProducto = async (req, res) => {
  try {
    const { nombre, descripcion, precio, stock, categoria_id, imagen_url } = req.body;

    // Validación
    if (!nombre || !precio || !categoria_id) {
      return res.status(400).json({
        success: false,
        message: 'Nombre, precio y categoría son requeridos',
        error: 'MISSING_FIELDS'
      });
    }

    // Verificar que la categoría existe
    const categoria = await dbGet('SELECT id FROM categorias WHERE id = ?', [categoria_id]);
    if (!categoria) {
      return res.status(404).json({
        success: false,
        message: 'Categoría no encontrada',
        error: 'CATEGORY_NOT_FOUND'
      });
    }

    const productoId = uuidv4();

    await dbRun(
      `INSERT INTO productos (id, nombre, descripcion, precio, stock, categoria_id, imagen_url, activo)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
      [productoId, nombre, descripcion || null, precio, stock || 0, categoria_id, imagen_url || null]
    );

    const producto = await dbGet('SELECT * FROM productos WHERE id = ?', [productoId]);

    res.status(201).json({
      success: true,
      message: 'Producto creado exitosamente',
      data: producto
    });
  } catch (error) {
    console.error('Error en crearProducto:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor',
      error: error.message
    });
  }
};

/**
 * PUT /api/productos/:id
 * Actualiza un producto (solo admin)
 */
const actualizarProducto = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, descripcion, precio, stock, categoria_id, imagen_url } = req.body;

    const producto = await dbGet('SELECT id FROM productos WHERE id = ?', [id]);

    if (!producto) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado',
        error: 'NOT_FOUND'
      });
    }

    await dbRun(
      `UPDATE productos 
       SET nombre = ?, descripcion = ?, precio = ?, stock = ?, categoria_id = ?, imagen_url = ?, fecha_actualizacion = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [nombre, descripcion || null, precio, stock || 0, categoria_id, imagen_url || null, id]
    );

    const productoActualizado = await dbGet('SELECT * FROM productos WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Producto actualizado exitosamente',
      data: productoActualizado
    });
  } catch (error) {
    console.error('Error en actualizarProducto:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor',
      error: error.message
    });
  }
};

/**
 * DELETE /api/productos/:id
 * Elimina un producto (solo admin)
 */
const eliminarProducto = async (req, res) => {
  try {
    const { id } = req.params;

    const producto = await dbGet('SELECT id FROM productos WHERE id = ?', [id]);

    if (!producto) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado',
        error: 'NOT_FOUND'
      });
    }

    await dbRun('UPDATE productos SET activo = 0 WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Producto eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error en eliminarProducto:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor',
      error: error.message
    });
  }
};

module.exports = {
  listarProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto
};

