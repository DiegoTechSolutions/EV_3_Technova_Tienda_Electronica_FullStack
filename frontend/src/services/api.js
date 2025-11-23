/**
 * Servicio de API para todas las llamadas HTTP
 * Incluye manejo de tokens, errores y configuración base
 */

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

/**
 * Función auxiliar para realizar peticiones HTTP
 */
const apiCall = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...options.headers,
  };

  if (token && !endpoint.includes('login') && !endpoint.includes('registro')) {
    headers['Authorization'] = `Bearer ${token}`;
    console.log('🔐 Enviando token en header:', { endpoint, token: token.substring(0, 20) + '...' });
  } else if (!token && !endpoint.includes('login') && !endpoint.includes('registro')) {
    console.log('⚠️ NO hay token en localStorage para:', endpoint);
  }

  try {
    console.log('📡 Llamada API:', { 
      url: `${API_URL}${endpoint}`,
      headers: Object.keys(headers),
      method: options.method || 'GET'
    });

    const response = await fetch(`${API_URL}${endpoint}`, {
      mode: 'cors',
      ...options,
      headers,
    });

    // Verificar si la respuesta es JSON válida
    let data;
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      console.error('❌ Respuesta no es JSON:', text);
      throw new Error(`Error del servidor: ${response.status} ${response.statusText}`);
    }

    if (!response.ok) {
      console.error('❌ Error en API:', { status: response.status, message: data.message });
      throw new Error(data.message || `Error ${response.status}: ${response.statusText}`);
    }

    return data;
  } catch (error) {
    console.error('Error en API:', error);
    
    // Manejar errores de conexión
    if (error.message === 'Failed to fetch' || error.name === 'TypeError') {
      const friendlyError = new Error('No se pudo conectar con el servidor. Verifica que el backend esté corriendo en http://localhost:5000');
      friendlyError.name = 'CONNECTION_ERROR';
      throw friendlyError;
    }
    
    // Re-lanzar otros errores
    throw error;
  }
};

/**
 * 🔐 USUARIOS - Servicios de autenticación
 */
export const usuariosService = {
  // Login
  login: async (email, contrasena) => {
    return apiCall('/usuarios/login', {
      method: 'POST',
      body: JSON.stringify({ email, contrasena }),
    });
  },

  // Registro
  registro: async (nombre, email, contrasena, telefono = '', direccion = '') => {
    return apiCall('/usuarios/registro', {
      method: 'POST',
      body: JSON.stringify({ nombre, email, contrasena, telefono, direccion }),
    });
  },

  // Obtener perfil del usuario autenticado
  obtenerPerfil: async () => {
    return apiCall('/usuarios/perfil', { method: 'GET' });
  },

  // Obtener usuario por ID
  obtenerUsuario: async (id) => {
    return apiCall(`/usuarios/${id}`, { method: 'GET' });
  },

  // Listar todos los usuarios (solo admin)
  listarUsuarios: async () => {
    return apiCall('/usuarios', { method: 'GET' });
  },

  // Actualizar usuario (solo admin)
  actualizarUsuario: async (id, datos) => {
    return apiCall(`/usuarios/${id}`, {
      method: 'PUT',
      body: JSON.stringify(datos),
    });
  },

  // Eliminar usuario (solo admin)
  eliminarUsuario: async (id) => {
    return apiCall(`/usuarios/${id}`, { method: 'DELETE' });
  },
};

/**
 * 🛍️ PRODUCTOS - Servicios de productos
 */
export const productosService = {
  // Listar productos con filtros
  listarProductos: async (filtros = {}) => {
    const params = new URLSearchParams();
    if (filtros.categoria_id) params.append('categoria_id', filtros.categoria_id);
    if (filtros.busqueda) params.append('busqueda', filtros.busqueda);
    if (filtros.pagina) params.append('pagina', filtros.pagina);
    if (filtros.limite) params.append('limite', filtros.limite);

    return apiCall(`/productos?${params.toString()}`, { method: 'GET' });
  },

  // Obtener un producto
  obtenerProducto: async (id) => {
    return apiCall(`/productos/${id}`, { method: 'GET' });
  },

  // Crear producto (solo admin)
  crearProducto: async (datos) => {
    return apiCall('/productos', {
      method: 'POST',
      body: JSON.stringify(datos),
    });
  },

  // Actualizar producto (solo admin)
  actualizarProducto: async (id, datos) => {
    return apiCall(`/productos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(datos),
    });
  },

  // Eliminar producto (solo admin)
  eliminarProducto: async (id) => {
    return apiCall(`/productos/${id}`, { method: 'DELETE' });
  },
};

/**
 * 📂 CATEGORÍAS - Servicios de categorías
 */
export const categoriasService = {
  // Listar categorías
  listarCategorias: async () => {
    return apiCall('/categorias', { method: 'GET' });
  },

  // Obtener una categoría
  obtenerCategoria: async (id) => {
    return apiCall(`/categorias/${id}`, { method: 'GET' });
  },

  // Crear categoría (solo admin)
  crearCategoria: async (datos) => {
    return apiCall('/categorias', {
      method: 'POST',
      body: JSON.stringify(datos),
    });
  },

  // Actualizar categoría (solo admin)
  actualizarCategoria: async (id, datos) => {
    return apiCall(`/categorias/${id}`, {
      method: 'PUT',
      body: JSON.stringify(datos),
    });
  },

  // Eliminar categoría (solo admin)
  eliminarCategoria: async (id) => {
    return apiCall(`/categorias/${id}`, { method: 'DELETE' });
  },
};

/**
 * 📦 ÓRDENES - Servicios de órdenes
 */
export const ordenesService = {
  // Listar órdenes
  listarOrdenes: async () => {
    return apiCall('/ordenes', { method: 'GET' });
  },

  // Obtener una orden
  obtenerOrden: async (id) => {
    return apiCall(`/ordenes/${id}`, { method: 'GET' });
  },

  // Crear orden
  crearOrden: async (ordenData) => {
    return apiCall('/ordenes', {
      method: 'POST',
      body: JSON.stringify(ordenData),
    });
  },

  // Actualizar estado de orden (solo admin)
  actualizarOrden: async (id, estado) => {
    return apiCall(`/ordenes/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ estado }),
    });
  },

  // Cancelar orden
  cancelarOrden: async (id) => {
    return apiCall(`/ordenes/${id}`, { method: 'DELETE' });
  },

  /**
   * 💳 PAGOS CON TRANSBANK
   */
  crearPagoTransbank: async (ordenId, monto, metodoPago) => {
    return apiCall('/ordenes/pagar/crear', {
      method: 'POST',
      body: JSON.stringify({ ordenId, monto, metodoPago }),
    });
  },

  confirmarPagoTransbank: async (token) => {
    return apiCall('/ordenes/pagar/confirmar', {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
  },

  obtenerResultadoPago: async (token) => {
    return apiCall(`/ordenes/pagar/resultado/${token}`, {
      method: 'GET',
    });
  },
};

export default {
  usuariosService,
  productosService,
  categoriasService,
  ordenesService,
};
