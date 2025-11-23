const http = require('http');

// Test 1: Health check
console.log('🧪 Iniciando pruebas del backend...\n');

const testHealth = () => {
  const options = {
    hostname: '127.0.0.1',
    port: 5000,
    path: '/api/health',
    method: 'GET',
    family: 4  // Force IPv4
  };

  console.log('📡 Conectando a:', options.hostname + ':' + options.port);
  
  const req = http.request(options, (res) => {
    console.log('✅ Respuesta recibida, status:', res.statusCode);
    let data = '';
    res.on('data', (chunk) => { data += chunk; });
    res.on('end', () => {
      console.log('✅ Health check response:', data);
      testLogin();
    });
  });

  req.on('error', (err) => {
    console.error('❌ Health check error:', err.message);
    console.error('Error code:', err.code);
    console.error('Error errno:', err.errno);
    process.exit(1);
  });
  
  req.on('socket', (socket) => {
    console.log('✅ Socket creado');
    socket.on('error', (err) => {
      console.error('❌ Socket error:', err.message);
    });
  });

  req.end();
};

// Test 2: Login
const testLogin = () => {
  const loginData = JSON.stringify({
    email: 'cliente@example.com',
    contrasena: 'cliente123'
  });

  const options = {
    hostname: '127.0.0.1',
    port: 5000,
    path: '/api/usuarios/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': loginData.length
    },
    family: 4  // Force IPv4
  };

  const req = http.request(options, (res) => {
    let data = '';
    res.on('data', (chunk) => { data += chunk; });
    res.on('end', () => {
      console.log('\n✅ Login response:', data);
      try {
        const response = JSON.parse(data);
        if (response.success) {
          console.log('🎉 ¡Login exitoso!');
          console.log('Token:', response.token.substring(0, 20) + '...');
          console.log('Usuario:', response.usuario.nombre);
        } else {
          console.log('❌ Login falló:', response.message);
        }
      } catch (e) {
        console.log('⚠️ No se pudo parsear la respuesta');
      }
      process.exit(0);
    });
  });

  req.on('error', (err) => {
    console.error('❌ Login error:', err.message);
    process.exit(1);
  });

  req.write(loginData);
  req.end();
};

testHealth();
