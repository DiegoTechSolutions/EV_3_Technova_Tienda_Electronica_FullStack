#!/usr/bin/env node

/**
 * 🧪 SCRIPT DE PRUEBA DEL FLUJO COMPLETO DE TRANSBANK
 * 
 * Este script simula todo el flujo de pago:
 * 1. Login del usuario
 * 2. Creación de orden
 * 3. Creación de transacción Transbank
 * 4. Confirmación de pago
 * 5. Obtención de resultado
 * 
 * Ejecutar: node backend/test-transbank-flow.js
 */

// Usar fetch nativo de Node.js 18+
// Si usas Node < 18, instala: npm install node-fetch@2

const API_URL = 'http://localhost:5000/api';

// Colores para consola
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

const log = {
  title: (msg) => console.log(`\n${colors.bright}${colors.cyan}${msg}${colors.reset}`),
  success: (msg) => console.log(`${colors.green}✅ ${msg}${colors.reset}`),
  error: (msg) => console.log(`${colors.red}❌ ${msg}${colors.reset}`),
  info: (msg) => console.log(`${colors.blue}ℹ️  ${msg}${colors.reset}`),
  debug: (msg, obj) => console.log(`${colors.yellow}🔍 ${msg}${colors.reset}`, obj)
};

async function apiCall(endpoint, method = 'GET', body = null, token = null) {
  try {
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    if (body) {
      options.body = JSON.stringify(body);
    }

    console.log(`\n  📡 ${method} ${endpoint}`);
    
    const response = await fetch(`${API_URL}${endpoint}`, options);
    
    if (!response.ok) {
      const errorData = await response.text();
      console.log(`  ❌ Respuesta: ${response.status}`);
      throw new Error(`HTTP ${response.status}: ${errorData}`);
    }

    const data = await response.json();
    console.log(`  ✅ Exitoso`);
    return data;
  } catch (error) {
    console.log(`  ❌ Error: ${error.message}`);
    throw error;
  }
}

async function runTests() {
  try {
    log.title('🚀 INICIANDO PRUEBA DE FLUJO TRANSBANK');

    // 1. LOGIN
    log.title('1️⃣ LOGIN DEL USUARIO');
    log.info('Intentando login con: test@transbank.cl / Test123!');
    
    let loginResponse;
    try {
      loginResponse = await apiCall('/usuarios/login', 'POST', {
        email: 'test@transbank.cl',
        contrasena: 'Test123!'
      });
      log.success('Login exitoso');
      log.debug('Token:', loginResponse.data.token.substring(0, 20) + '...');
    } catch (err) {
      log.error(`Login falló: ${err.message}`);
      log.info('Creando usuario de prueba primero...');
      
      await apiCall('/usuarios/registro', 'POST', {
        nombre: 'Test Transbank',
        email: 'test@transbank.cl',
        contrasena: 'Test123!',
        telefono: '+56912345678',
        direccion: 'Av. Principal 123, Santiago'
      });
      
      log.success('Usuario creado, intentando login de nuevo...');
      loginResponse = await apiCall('/usuarios/login', 'POST', {
        email: 'test@transbank.cl',
        contrasena: 'Test123!'
      });
      log.success('Login exitoso');
    }

    const { token, usuario } = loginResponse.data;
    const usuarioId = usuario.id;

    console.log();
    log.debug('Datos del usuario:', {
      id: usuarioId,
      nombre: usuario.nombre,
      email: usuario.email
    });

    // 2. CREAR ORDEN
    log.title('2️⃣ CREAR ORDEN');
    log.info('Creando orden de prueba...');

    const ordenResponse = await apiCall('/ordenes', 'POST', {
      usuario_id: usuarioId,
      items: [
        {
          producto_id: '123',
          cantidad: 1,
          precio_unitario: 99999
        }
      ],
      total: 99999,
      direccion_envio: 'Av. Test 123, Santiago',
      metodo_pago: 'transbank'
    }, token);

    const ordenId = ordenResponse.data.id;
    log.success(`Orden creada: ${ordenId}`);
    log.debug('Estado:', ordenResponse.data.estado);

    console.log();

    // 3. CREAR TRANSACCIÓN TRANSBANK
    log.title('3️⃣ CREAR TRANSACCIÓN TRANSBANK');
    log.info('Solicitando transacción de pago...');

    const transbankResponse = await apiCall('/ordenes/pagar/crear', 'POST', {
      ordenId: ordenId,
      monto: 99999,
      metodoPago: 'transbank'
    }, token);

    const transToken = transbankResponse.data.token;
    const transbankUrl = transbankResponse.data.url;

    log.success('Transacción creada en Transbank');
    log.debug('Token Transbank:', transToken);
    log.debug('URL de pago:', transbankUrl);

    console.log();

    // 4. CONFIRMAR PAGO
    log.title('4️⃣ CONFIRMAR PAGO');
    log.info('Confirmando transacción...');

    const confirmResponse = await apiCall('/ordenes/pagar/confirmar', 'POST', {
      token: transToken
    }, token);

    log.success('Pago confirmado');
    log.debug('Estado de la orden:', confirmResponse.data.estado);
    log.debug('Código de transacción:', confirmResponse.data.responseCode);
    log.debug('Código de autorización:', confirmResponse.data.transactionCode);

    console.log();

    // 5. OBTENER RESULTADO
    log.title('5️⃣ OBTENER RESULTADO DEL PAGO');
    log.info('Consultando resultado final...');

    const resultResponse = await apiCall(`/ordenes/pagar/resultado/${transToken}`, 'GET', null, null);

    log.success('Resultado obtenido');
    log.debug('Resumen final:', {
      ordenId: resultResponse.data.ordenId,
      estado: resultResponse.data.estado,
      montoTotal: resultResponse.data.montoTotal,
      metodoPago: resultResponse.data.metodoPago
    });

    console.log();
    log.title('✅ FLUJO COMPLETO EXITOSO');
    console.log(`
${colors.green}Resumen de la prueba:${colors.reset}
  📦 Orden ID:      ${ordenId}
  💳 Token Transbank: ${transToken}
  💰 Monto:         $99.999
  ✅ Estado Final:   ${resultResponse.data.estado}
  🔗 URL de pago:   ${transbankUrl}
    `);

  } catch (error) {
    log.error(`Error en la prueba: ${error.message}`);
    console.error(error);
    process.exit(1);
  }
}

// Ejecutar
runTests().then(() => {
  log.success('¡Todas las pruebas pasaron!');
  process.exit(0);
}).catch(err => {
  log.error(`Error fatal: ${err.message}`);
  process.exit(1);
});
