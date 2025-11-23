const http = require('http');

// Colores para consola
const c = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m'
};

// Logger simplificado
const log = {
  title: (msg) => console.log(`\n${c.bright}${c.cyan}► ${msg}${c.reset}`),
  ok: (msg) => console.log(`${c.green}✅ ${msg}${c.reset}`),
  warn: (msg) => console.log(`${c.yellow}⚠️  ${msg}${c.reset}`),
  err: (msg) => console.log(`${c.red}❌ ${msg}${c.reset}`),
  info: (msg) => console.log(`   ℹ️  ${msg}`)
};

/**
 * Hacer petición HTTP a la API
 */
function apiCall(method, path, data = null, token = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: '127.0.0.1',
      port: 5000,
      path: `/api${path}`,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const req = http.request(options, (res) => {
        let body = '';

        res.on('data', (chunk) => {
          body += chunk.toString();
        });

        res.on('end', () => {
          try {
            const parsed = JSON.parse(body);
            if (res.statusCode >= 300) {
              const msg = parsed.error || parsed.message || `HTTP ${res.statusCode}`;
              reject(new Error(msg));
            } else {
              resolve(parsed);
            }
          } catch (e) {
            reject(new Error(`JSON inválido: ${body}`));
          }
        });
      });

      req.on('error', (error) => {
        reject(error);
      });

      if (data) {
        req.write(JSON.stringify(data));
      }

      req.end();
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * Ejecutar prueba del flujo completo
 */
async function main() {
  try {
    log.title('PRUEBA DE FLUJO TRANSBANK');
    
    // Verificar conexión
    console.log(`\n🔍 Verificando conexión a http://localhost:5000...`);
    
    try {
      await apiCall('GET', '/health');
      log.ok('Backend disponible');
    } catch (err) {
      log.err('Backend NO está disponible');
      log.info('Inicia el backend con: npm start');
      console.log(`\nError: ${err.message}`);
      process.exit(1);
    }

    // 1. LOGIN
    log.title('1. LOGIN');
    let token, usuarioId;
    
    try {
      const response = await apiCall('POST', '/usuarios/login', {
        email: 'test@transbank.cl',
        contrasena: 'Test123!'
      });
      
      token = response.data.token;
      usuarioId = response.data.usuario.id;
      log.ok(`Logeado: ${response.data.usuario.email}`);
    } catch (err) {
      log.warn(`Creando usuario...`);
      
      try {
        await apiCall('POST', '/usuarios/registro', {
          nombre: 'Test Transbank',
          email: 'test@transbank.cl',
          contrasena: 'Test123!',
          telefono: '+56912345678',
          direccion: 'Av. Test 123'
        });
        log.ok('Usuario creado');
        
        const response = await apiCall('POST', '/usuarios/login', {
          email: 'test@transbank.cl',
          contrasena: 'Test123!'
        });
        token = response.data.token;
        usuarioId = response.data.usuario.id;
        log.ok(`Logeado: ${response.data.usuario.email}`);
      } catch (err2) {
        log.err(`Error: ${err2.message}`);
        process.exit(1);
      }
    }

    // 2. CREAR ORDEN
    log.title('2. CREAR ORDEN');
    let ordenId;
    
    try {
      const response = await apiCall('POST', '/ordenes', {
        usuario_id: usuarioId,
        items: [{ producto_id: 'test-1', cantidad: 1, precio_unitario: 99999 }],
        total: 99999,
        direccion_envio: 'Av. Test 123, Santiago',
        metodo_pago: 'transbank'
      }, token);
      
      ordenId = response.data.id;
      log.ok(`Orden creada: ${ordenId}`);
    } catch (err) {
      log.err(`Error: ${err.message}`);
      process.exit(1);
    }

    // 3. CREAR TRANSACCIÓN TRANSBANK
    log.title('3. CREAR TRANSACCIÓN TRANSBANK');
    let transbankToken;
    
    try {
      const response = await apiCall('POST', '/ordenes/pagar/crear', {
        ordenId: ordenId,
        monto: 99999,
        metodoPago: 'transbank'
      }, token);
      
      transbankToken = response.data.token;
      log.ok(`Transacción creada`);
      log.info(`Token: ${transbankToken.substring(0, 20)}...`);
    } catch (err) {
      log.err(`Error: ${err.message}`);
      process.exit(1);
    }

    // 4. CONFIRMAR PAGO
    log.title('4. CONFIRMAR PAGO');
    
    try {
      const response = await apiCall('POST', '/ordenes/pagar/confirmar', {
        token: transbankToken
      }, token);
      
      log.ok(`Pago confirmado`);
      log.info(`Estado: ${response.data.estado}`);
    } catch (err) {
      log.err(`Error: ${err.message}`);
      process.exit(1);
    }

    // 5. OBTENER RESULTADO
    log.title('5. OBTENER RESULTADO');
    
    try {
      const response = await apiCall('GET', `/ordenes/pagar/resultado/${transbankToken}`);
      
      log.ok(`Resultado obtenido`);
      log.info(`Orden: ${response.data.ordenId}`);
      log.info(`Monto: $${response.data.total}`);
      log.info(`Estado: ${response.data.estado}`);
    } catch (err) {
      log.err(`Error: ${err.message}`);
      process.exit(1);
    }

    // ✅ ÉXITO
    log.title('✅ FLUJO COMPLETO EXITOSO');
    console.log(`
${c.green}📊 Todo funcionó correctamente${c.reset}
    `);

    process.exit(0);

  } catch (error) {
    log.err(`Error fatal: ${error.message}`);
    process.exit(1);
  }
}

// Ejecutar
main();
