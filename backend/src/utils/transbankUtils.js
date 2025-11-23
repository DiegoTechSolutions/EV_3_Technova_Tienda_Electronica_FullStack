/**
 * 💳 Utilidades para integración con Transbank Webpay Plus
 * 
 * Implementación profesional usando el SDK oficial de Transbank.
 * Utiliza el ambiente de integración para pruebas.
 */

const { WebpayPlus, Options, Environment, IntegrationCommerceCodes, IntegrationApiKeys } = require('transbank-sdk');

// ✅ Configuración profesional del SDK de Transbank
// Usa las constantes del SDK para mayor seguridad y mantenibilidad
const tbk = new WebpayPlus.Transaction(
  new Options(
    IntegrationCommerceCodes.WEBPAY_PLUS, // 597055555532
    IntegrationApiKeys.WEBPAY,            // API key de integración oficial
    Environment.Integration               // Ambiente de integración/pruebas
  )
);

// Almacenamiento temporal de transacciones para seguimiento
const transactions = {};

/**
 * Crea una transacción de pago en Transbank
 * 
 * @param {object} params - Parámetros de la transacción
 * @param {string} params.orderId - ID único de la orden
 * @param {number} params.amount - Monto en pesos chilenos
 * @param {string} params.returnUrl - URL de retorno después del pago
 * @returns {Promise<object>} - Respuesta con URL de pago y token
 */
async function createTransaction(params) {
  const { orderId, amount, returnUrl } = params;

  try {
    if (!orderId || !amount || !returnUrl) {
      throw new Error('Faltan parámetros requeridos: orderId, amount, returnUrl');
    }

    // Validar monto: debe ser un número entero positivo (Transbank requiere pesos chilenos sin decimales)
    if (amount < 0) {
      throw new Error('El monto debe ser un número positivo');
    }
    
    // Convertir a entero si viene como decimal
    const amountInt = Math.round(Number(amount));
    if (amountInt <= 0) {
      throw new Error('El monto debe ser mayor a 0');
    }

    // Generar buyOrder único (máximo 26 caracteres según Transbank)
    const buyOrder = `ORD${Date.now().toString().slice(-10)}`;
    const sessionId = `SES-${Date.now()}`;
    
    console.log('🔄 Creando transacción con SDK de Transbank:', {
      buyOrder,
      sessionId,
      amount: amountInt,
      returnUrl
    });

    // ✅ Usar SDK real de Transbank
    console.log('📡 Llamando a tbk.create() con:', {
      buyOrder,
      sessionId,
      amount: amountInt,
      returnUrl
    });
    
    const resp = await tbk.create(buyOrder, sessionId, amountInt, returnUrl);
    
    console.log('📥 Respuesta completa de Transbank SDK:', {
      token: resp.token ? resp.token.substring(0, 30) + '...' : 'NO TOKEN',
      url: resp.url || 'NO URL',
      hasToken: !!resp.token,
      hasUrl: !!resp.url,
      responseKeys: Object.keys(resp)
    });
    
    // Validar que la respuesta tenga token y URL
    if (!resp || typeof resp !== 'object') {
      console.error('❌ Respuesta inválida de Transbank:', resp);
      throw new Error('Transbank devolvió una respuesta inválida');
    }
    
    if (!resp.token) {
      console.error('❌ Transbank no devolvió token. Respuesta completa:', JSON.stringify(resp, null, 2));
      throw new Error('Transbank no devolvió un token de transacción');
    }
    
    // El SDK de Transbank devuelve la URL base sin el parámetro token_ws
    // Necesitamos construir la URL completa con el token
    let transbankUrl = resp.url || resp.redirectUrl || resp.urlRedirection;
    
    // Si la URL no incluye el token como parámetro, agregarlo
    if (transbankUrl && !transbankUrl.includes('token_ws=')) {
      // Construir URL completa con el token
      const separator = transbankUrl.includes('?') ? '&' : '?';
      transbankUrl = `${transbankUrl}${separator}token_ws=${resp.token}`;
      console.log('🔧 URL construida con token:', transbankUrl.substring(0, 80) + '...');
    } else if (!transbankUrl) {
      // Si no hay URL, construirla desde cero
      transbankUrl = `https://webpay3gint.transbank.cl/webpayserver/initTransaction?token_ws=${resp.token}`;
      console.log('⚠️ URL no en respuesta, construyendo URL estándar completa');
    }
    
    if (!transbankUrl || transbankUrl.trim() === '') {
      console.error('❌ No se pudo obtener URL de Transbank. Respuesta completa:', JSON.stringify(resp, null, 2));
      throw new Error('No se pudo obtener URL de redirección de Transbank');
    }
    
    // Validar que la URL tenga el formato correcto
    if (!transbankUrl.includes('token_ws=')) {
      console.error('❌ URL no incluye token_ws:', transbankUrl);
      throw new Error('URL de Transbank no incluye el token requerido');
    }
    
    // Guardar información de la transacción para seguimiento
    transactions[resp.token] = {
      buyOrder,
      sessionId,
      amount: amountInt,
      orderId,
      status: 'pending',
      createdAt: new Date(),
      returnUrl
    };

    console.log('✅ Transacción creada exitosamente:', {
      token: resp.token.substring(0, 30) + '...',
      url: transbankUrl,
      urlLength: transbankUrl.length,
      urlSource: resp.url ? 'from SDK' : 'constructed'
    });

    return {
      token: resp.token,
      url: transbankUrl,
      success: true
    };
  } catch (error) {
    console.error('❌ Error creando transacción:', error.message);
    throw error;
  }
}

/**
 * Confirma una transacción de pago (simula respuesta de Transbank)
 * 
 * @param {string} token - Token de la transacción retornado por Transbank
 * @returns {Promise<object>} - Respuesta con detalles de la transacción
 */
async function commitTransaction(token) {
  try {
    if (!token) {
      throw new Error('El token de transacción es requerido');
    }

    console.log('🔄 Confirmando transacción Transbank:', token);

    // ✅ Usar SDK real de Transbank para confirmar la transacción
    const resp = await tbk.commit(token);
    const isSuccess = resp.response_code === 0;
    
    // Actualizar estado de la transacción
    if (transactions[token]) {
      transactions[token].status = isSuccess ? 'approved' : 'rejected';
      transactions[token].response = resp;
      transactions[token].confirmedAt = new Date();
    }

    console.log('✅ Transacción confirmada:', {
      success: isSuccess,
      responseCode: resp.response_code,
      buyOrder: resp.buy_order
    });

    return {
      success: isSuccess,
      responseCode: resp.response_code,
      responseDescription: getResponseDescription(resp.response_code),
      authorizationCode: resp.authorization_code,
      cardDetail: resp.card_detail,
      accountingDate: resp.accounting_date,
      transactionDate: resp.transaction_date,
      buyOrder: resp.buy_order,
      sessionId: resp.session_id,
      cardNumber: resp.card_detail?.card_number || null,
      amount: resp.amount,
      installmentsNumber: resp.installments_number || 0
    };
  } catch (error) {
    console.error('❌ Error confirmando transacción:', error.message);
    throw error;
  }
}

/**
 * Obtiene la descripción de un código de respuesta
 * 
 * @param {number|string} responseCode - Código de respuesta de Transbank
 * @returns {string} - Descripción del código
 */
function getResponseDescription(responseCode) {
  const descriptions = {
    '0': 'Transacción aprobada',
    '-1': 'Fallo en transacción',
    '-2': 'Transacción rechazada',
    '-3': 'Error en operación',
    '-4': 'Tiempo agotado',
    '-5': 'Transacción anulada',
    '-97': 'Fallo en desencriptación',
    '-98': 'Fallo en autenticación',
    '-99': 'Fallo general'
  };
  return descriptions[responseCode.toString()] || 'Error desconocido';
}

/**
 * Verifica si una transacción fue exitosa
 * 
 * @param {object} transactionData - Datos de la transacción
 * @returns {boolean} - true si fue exitosa
 */
function isTransactionSuccess(transactionData) {
  return transactionData && transactionData.success === true && transactionData.responseCode === 0;
}

/**
 * Obtiene el estado de una transacción
 * 
 * @param {string} token - Token de la transacción
 * @returns {object} - Estado de la transacción
 */
function getTransactionStatus(token) {
  if (!token || !transactions[token]) {
    return {
      found: false,
      status: 'unknown'
    };
  }

  return {
    found: true,
    ...transactions[token]
  };
}

module.exports = {
  createTransaction,
  commitTransaction,
  getResponseDescription,
  isTransactionSuccess,
  getTransactionStatus
};
