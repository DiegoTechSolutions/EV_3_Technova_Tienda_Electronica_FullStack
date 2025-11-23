/**
 * Script para verificar la configuración del backend
 * Ejecutar: node check-config.js
 */

require('dotenv').config();

console.log('🔍 Verificando configuración del backend...\n');

// Verificar variables de entorno críticas
const requiredVars = {
  'JWT_SECRET': process.env.JWT_SECRET,
  'PORT': process.env.PORT || 5000,
  'CORS_ORIGIN': process.env.CORS_ORIGIN || 'http://localhost:3000',
  'TRANSBANK_COMMERCE_CODE': process.env.TRANSBANK_COMMERCE_CODE || '597055555532',
  'TRANSBANK_API_KEY': process.env.TRANSBANK_API_KEY || '579B532A7440BB0C9170A86C7D1DDC0921FA30A6C6E5F18FFB7B62C5DB91CE88',
  'PAYMENT_RETURN_URL': process.env.PAYMENT_RETURN_URL || 'http://localhost:3000/payment-result'
};

console.log('📋 Variables de entorno:');
console.log('─'.repeat(50));
for (const [key, value] of Object.entries(requiredVars)) {
  const status = value ? '✅' : '❌';
  const displayValue = key === 'JWT_SECRET' && value ? value.substring(0, 20) + '...' : value;
  console.log(`${status} ${key}: ${displayValue || 'NO CONFIGURADO'}`);
}
console.log('─'.repeat(50));

// Verificar JWT_SECRET
if (!process.env.JWT_SECRET) {
  console.log('\n⚠️  ADVERTENCIA: JWT_SECRET no está configurado en .env');
  console.log('   El backend usará un valor por defecto, pero es recomendable configurarlo.');
  console.log('   Agrega en .env: JWT_SECRET=tu_secreto_super_seguro_cambiar_en_produccion_2024\n');
} else {
  console.log('\n✅ JWT_SECRET configurado correctamente\n');
}

// Verificar Transbank
console.log('💳 Configuración de Transbank:');
console.log('─'.repeat(50));
console.log(`Commerce Code: ${requiredVars.TRANSBANK_COMMERCE_CODE}`);
console.log(`API Key: ${requiredVars.TRANSBANK_API_KEY.substring(0, 20)}...`);
console.log(`Return URL: ${requiredVars.PAYMENT_RETURN_URL}`);
console.log('─'.repeat(50));

// Verificar URL de Transbank
const transbankUrl = 'https://webpay3gint.transbank.cl';
console.log(`\n🌐 URL de Transbank (Integración): ${transbankUrl}`);

console.log('\n✅ Verificación completada');
console.log('\n📝 Próximos pasos:');
console.log('   1. Asegúrate de que el backend esté corriendo: npm start');
console.log('   2. Verifica que el frontend use: REACT_APP_API_URL=http://localhost:5000/api');
console.log('   3. Prueba el login con: test@transbank.cl / Test123!');

