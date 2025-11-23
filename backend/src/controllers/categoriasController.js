const { v4: uuidv4 } = require('uuid');
const { dbRun, dbGet, dbAll } = require('../db/database.js');

/**
 * GET /api/categorias
 * Lista todas las categorías activas
 */
const listarCategorias = async (req, res) => {
  try {
    const categorias = await dbAll(
      'SELECT * FROM categorias WHERE activa = 1 ORDER BY nombre ASC'
    );

    res.json({
      success: true,
      total: categorias.length,
      data: categorias
    });
  } catch (error) {
    console.error('Error en listarCategorias:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor',
      error: error.message
    });
  }
};

/**
 * GET /api/categorias/:id
 * Obtiene una categoría específica
 */
const obtenerCategoria = async (req, res) => {
  try {
    const { id } = req.params;

    const categoria = await dbGet(
      'SELECT * FROM categorias WHERE id = ? AND activa = 1',
      [id]
    );

    if (!categoria) {
      return res.status(404).json({
        success: false,
        message: 'Categoría no encontrada',
        error: 'NOT_FOUND'
      });
    }

    // Obtener productos de esta categoría
    const productos = await dbAll(
      'SELECT id, nombre, precio, stock FROM productos WHERE categoria_id = ? AND activo = 1',
      [id]
    );

    res.json({
      success: true,
      data: {
        ...categoria,
        productos: productos
      }
    });
  } catch (error) {
    console.error('Error en obtenerCategoria:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor',
      error: error.message
    });
  }
};

/**
 * POST /api/categorias
 * Crea una nueva categoría (solo admin)
 */
const crearCategoria = async (req, res) => {
  try {
    const { nombre, descripcion } = req.body;

    if (!nombre) {
      return res.status(400).json({
        success: false,
        message: 'El nombre de la categoría es requerido',
        error: 'MISSING_FIELDS'
      });
    }

    // Verificar si la categoría ya existe
    const categoriaExistente = await dbGet(
      'SELECT id FROM categorias WHERE nombre = ?',
      [nombre]
    );

    if (categoriaExistente) {
      return res.status(409).json({
        success: false,
        message: 'La categoría ya existe',
        error: 'CATEGORY_ALREADY_EXISTS'
      });
    }

    const categoriaId = uuidv4();

    await dbRun(
      'INSERT INTO categorias (id, nombre, descripcion, activa) VALUES (?, ?, ?, 1)',
      [categoriaId, nombre, descripcion || null]
    );

    const categoria = await dbGet('SELECT * FROM categorias WHERE id = ?', [categoriaId]);

    res.status(201).json({
      success: true,
      message: 'Categoría creada exitosamente',
      data: categoria
    });
  } catch (error) {
    console.error('Error en crearCategoria:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor',
      error: error.message
    });
  }
};

/**
 * PUT /api/categorias/:id
 * Actualiza una categoría (solo admin)
 */
const actualizarCategoria = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, descripcion } = req.body;

    const categoria = await dbGet('SELECT id FROM categorias WHERE id = ?', [id]);

    if (!categoria) {
      return res.status(404).json({
        success: false,
        message: 'Categoría no encontrada',
        error: 'NOT_FOUND'
      });
    }

    await dbRun(
      'UPDATE categorias SET nombre = ?, descripcion = ? WHERE id = ?',
      [nombre, descripcion || null, id]
    );

    const categoriaActualizada = await dbGet(
      'SELECT * FROM categorias WHERE id = ?',
      [id]
    );

    res.json({
      success: true,
      message: 'Categoría actualizada exitosamente',
      data: categoriaActualizada
    });
  } catch (error) {
    console.error('Error en actualizarCategoria:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor',
      error: error.message
    });
  }
};

/**
 * DELETE /api/categorias/:id
 * Elimina una categoría (solo admin)
 */
const eliminarCategoria = async (req, res) => {
  try {
    const { id } = req.params;

    const categoria = await dbGet('SELECT id FROM categorias WHERE id = ?', [id]);

    if (!categoria) {
      return res.status(404).json({
        success: false,
        message: 'Categoría no encontrada',
        error: 'NOT_FOUND'
      });
    }

    await dbRun('UPDATE categorias SET activa = 0 WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Categoría eliminada exitosamente'
    });
  } catch (error) {
    console.error('Error en eliminarCategoria:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor',
      error: error.message
    });
  }
};

module.exports = {
  listarCategorias,
  obtenerCategoria,
  crearCategoria,
  actualizarCategoria,
  eliminarCategoria
};
