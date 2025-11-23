/**
 * 🔐 Utilidades de encriptación de contraseña para el frontend
 * 
 * Este módulo proporciona funciones para encriptar contraseñas
 * antes de enviarlas al servidor backend.
 */

const SECRET_KEY = process.env.REACT_APP_SECRET_KEY || 'fullStack2';

/**
 * Encripta una contraseña usando Base64 (capa adicional de seguridad)
 * 
 * IMPORTANTE: Esta encriptación es una capa adicional para la transmisión.
 * El backend debe hacer hash con bcrypt en el servidor para almacenamiento.
 * 
 * Mecanismo:
 * 1. Se concatena la contraseña ingresada con una clave secreta compartida
 * 2. La cadena resultante se codifica en Base64 para su transmisión segura
 * 
 * @param {string} password - Contraseña en texto plano
 * @returns {string} - Contraseña encriptada en Base64
 */
export function encryptPassword(password) {
  if (!password || typeof password !== 'string') {
    throw new Error('La contraseña debe ser una cadena de texto válida');
  }

  try {
    const combined = password + SECRET_KEY;
    return btoa(combined); // Base64 encoding
  } catch (error) {
    throw new Error(`Error al encriptar contraseña: ${error.message}`);
  }
}

/**
 * Desencripta una contraseña que fue encriptada con encryptPassword
 * 
 * @param {string} encryptedPassword - Contraseña encriptada en Base64
 * @returns {string} - Contraseña desencriptada
 */
export function decryptPassword(encryptedPassword) {
  if (!encryptedPassword || typeof encryptedPassword !== 'string') {
    throw new Error('La contraseña encriptada debe ser una cadena de texto válida');
  }

  try {
    const decoded = atob(encryptedPassword); // Base64 decoding
    return decoded.replace(SECRET_KEY, ''); // Remover clave secreta
  } catch (error) {
    throw new Error(`Error al desencriptar contraseña: ${error.message}`);
  }
}

/**
 * Valida que una contraseña cumpla con los requisitos mínimos
 * 
 * Requisitos:
 * - Mínimo 8 caracteres
 * - Al menos una mayúscula
 * - Al menos una minúscula
 * - Al menos un número
 * - Al menos un carácter especial (!@#$%^&*)
 * 
 * @param {string} password - Contraseña a validar
 * @returns {object} - { isValid: boolean, errors: array }
 */
export function validatePassword(password) {
  const errors = [];

  if (!password || password.length < 8) {
    errors.push('La contraseña debe tener al menos 8 caracteres');
  }

  if (!/[A-Z]/.test(password)) {
    errors.push('La contraseña debe contener al menos una mayúscula');
  }

  if (!/[a-z]/.test(password)) {
    errors.push('La contraseña debe contener al menos una minúscula');
  }

  if (!/[0-9]/.test(password)) {
    errors.push('La contraseña debe contener al menos un número');
  }

  if (!/[!@#$%^&*]/.test(password)) {
    errors.push('La contraseña debe contener al menos un carácter especial (!@#$%^&*)');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Obtiene un mensaje de retroalimentación sobre la fortaleza de la contraseña
 * 
 * @param {string} password - Contraseña a evaluar
 * @returns {object} - { strength: string, color: string, percentage: number }
 */
export function getPasswordStrength(password) {
  let strength = 0;

  if (!password) {
    return { strength: 'Muy Débil', color: '#dc3545', percentage: 0 };
  }

  // Longitud
  if (password.length >= 8) strength += 20;
  if (password.length >= 12) strength += 20;

  // Tipos de caracteres
  if (/[a-z]/.test(password)) strength += 15;
  if (/[A-Z]/.test(password)) strength += 15;
  if (/[0-9]/.test(password)) strength += 15;
  if (/[!@#$%^&*]/.test(password)) strength += 15;

  let strengthLabel = 'Muy Débil';
  let color = '#dc3545';

  if (strength >= 80) {
    strengthLabel = 'Muy Fuerte';
    color = '#28a745';
  } else if (strength >= 60) {
    strengthLabel = 'Fuerte';
    color = '#007bff';
  } else if (strength >= 40) {
    strengthLabel = 'Moderada';
    color = '#ffc107';
  } else if (strength >= 20) {
    strengthLabel = 'Débil';
    color = '#fd7e14';
  }

  return {
    strength: strengthLabel,
    color,
    percentage: Math.min(strength, 100)
  };
}
