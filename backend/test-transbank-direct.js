#!/usr/bin/env node

/**
 * Test directo del SDK de Transbank
 * Ejecutar: node test-transbank-direct.js
 */

const { WebpayPlus, Options, Environment, IntegrationCommerceCodes, IntegrationApiKeys } = require('transbank-sdk');

async function testTransbank() {
  try {
    console.log('🧪 Iniciando test directo de Transbank SDK...\n');
    
    // Configurar SDK
    const tbk = new WebpayPlus.Transaction(
      new Options(
        IntegrationCommerceCodes.WEBPAY_PLUS,
        IntegrationApiKeys.WEBPAY,
        Environment.Integration
      )
    );
    
    console.log('✅ SDK configurado correctamente');
    console.log('   Commerce Code:', IntegrationCommerceCodes.WEBPAY_PLUS);
    console.log('   Environment: Integration\n');
    
    // Parámetros de prueba
    const buyOrder = `TEST${Date.now()}`;
    const sessionId = `SES${Date.now()}`;
    const amount = 1000; // $1.000 CLP
    const returnUrl = 'http://localhost:3000/payment-result';
    
    console.log('📤 Creando transacción con:');
    console.log('   Buy Order:', buyOrder);
    console.log('   Session ID:', sessionId);
    console.log('   Amount:', amount);
    console.log('   Return URL:', returnUrl);
    console.log('');
    
    // Crear transacción
    const response = await tbk.create(buyOrder, sessionId, amount, returnUrl);
    
    console.log('📥 Respuesta del SDK:');
    console.log('   Tipo:', typeof response);
    console.log('   Es objeto:', typeof response === 'object');
    console.log('   Keys:', Object.keys(response));
    console.log('');
    
    if (response.token) {
      console.log('✅ Token recibido:', response.token.substring(0, 30) + '...');
    } else {
      console.log('❌ NO HAY TOKEN');
    }
    
    if (response.url) {
      console.log('✅ URL recibida:', response.url);
    } else {
      console.log('❌ NO HAY URL en response.url');
      console.log('   Buscando en otros campos...');
      
      if (response.redirectUrl) {
        console.log('   ✅ URL encontrada en redirectUrl:', response.redirectUrl);
      } else if (response.urlRedirection) {
        console.log('   ✅ URL encontrada en urlRedirection:', response.urlRedirection);
      } else {
        console.log('   ❌ URL no encontrada en ningún campo');
        console.log('   Construyendo URL estándar...');
        const constructedUrl = `https://webpay3gint.transbank.cl/webpayserver/initTransaction?token_ws=${response.token}`;
        console.log('   URL construida:', constructedUrl);
      }
    }
    
    console.log('\n📋 Respuesta completa (JSON):');
    console.log(JSON.stringify(response, null, 2));
    
    console.log('\n✅ Test completado');
    
  } catch (error) {
    console.error('\n❌ Error en test:');
    console.error('   Mensaje:', error.message);
    console.error('   Stack:', error.stack);
    process.exit(1);
  }
}

testTransbank();

