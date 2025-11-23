const jwt = require('jsonwebtoken');

/**
 * 🧩 Middleware de autenticación JWT
 * 
 * Verifica la validez del token JWT enviado en la cabecera `Authorization`.
 * Si el token es válido, añade los datos decodificados del usuario (`req.user`)
 * al objeto `request` y permite continuar al siguiente middleware/controlador.
 * 
 * Requisitos:
 *  - El token debe enviarse en el encabezado como: `Authorization: Bearer <token>`
 * 
 * Respuestas posibles:
 *  - 401 → No se envió token
 *  - 403 → Token inválido o expirado
 */
function authenticateToken(req, res, next) {
  // Extrae el encabezado Authorization: "Bearer <token>"
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  console.log('🔐 Auth Check:', { authHeader: authHeader ? 'Presente' : 'Falta', token: token ? 'Presente' : 'Falta' });

  // Si no se envía token, se deniega el acceso
  if (!token) {
    console.log('❌ Token falta en headers');
    return res.status(401).json({ 
      success: false,
      message: "Token requerido",
      error: "MISSING_TOKEN"
    });
  }

  // Verifica la validez y firma del token
  const jwtSecret = process.env.JWT_SECRET || 'tu_secreto_super_seguro_cambiar_en_produccion_2024';
  jwt.verify(token, jwtSecret, (err, user) => {
    if (err) {
      console.log('❌ Token inválido:', err.message);
      return res.status(403).json({ 
        success: false,
        message: "Token inválido o expirado",
        error: err.message
      });
    }

    console.log('✅ Token válido para usuario:', user.email);
    // Guarda la información del usuario en la request para uso posterior
    req.user = user;
    next();
  });
}

/**
 * Middleware para verificar si el usuario es administrador
 */
function authorizeAdmin(req, res, next) {
  if (!req.user || req.user.rol !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Acceso denegado. Solo administradores pueden acceder.',
      error: 'INSUFFICIENT_PERMISSIONS'
    });
  }
  next();
}

module.exports = { authenticateToken, authorizeAdmin };
