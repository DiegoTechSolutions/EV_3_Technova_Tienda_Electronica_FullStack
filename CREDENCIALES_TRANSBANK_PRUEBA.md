# 🔐 Credenciales de Prueba - Transbank (Ambiente de Integración)

## ✅ ¡La Redirección Funciona!

La página de Transbank ya está cargando correctamente. Ahora necesitas usar las credenciales de prueba correctas.

---

## 📋 Credenciales para el Ambiente de Integración

### Para Completar el Pago en Transbank:

**RUT (Rol Único Tributario):**
```
11111111-1
```
o también puedes usar:
```
12345678-9
```

**Clave (Contraseña):**
```
123
```

---

## 💳 Tarjetas de Prueba

### Tarjeta de Crédito Aprobada:
- **Número:** `4051885600446623`
- **CVV:** `123`
- **Fecha de Expiración:** Cualquier fecha futura (ej: 12/25)
- **Nombre:** Cualquier nombre

### Tarjeta de Crédito Rechazada:
- **Número:** `4051885600446624`
- **CVV:** `123`
- **Fecha de Expiración:** Cualquier fecha futura

---

## 🔄 Flujo Completo de Prueba

1. **En tu aplicación:**
   - Inicia sesión con: `test@transbank.cl` / `Test123!`
   - Agrega productos al carrito
   - Ve a checkout
   - Selecciona "Transbank Webpay Plus"
   - Completa datos de envío
   - Haz clic en "Pagar"

2. **Redirección a Transbank:**
   - ✅ Deberías ver la página de Transbank (ya funciona)
   - Verás los detalles de la transacción

3. **En la página de Transbank:**
   - **RUT:** Ingresa `11111111-1`
   - **Clave:** Ingresa `123`
   - Haz clic en "Aceptar"

4. **Selección de Tarjeta:**
   - Selecciona "Tarjeta de Crédito"
   - Ingresa: `4051885600446623`
   - CVV: `123`
   - Fecha: Cualquier fecha futura

5. **Confirmación:**
   - Transbank procesará el pago
   - Serás redirigido de vuelta a tu aplicación
   - Verás el resultado del pago

---

## ⚠️ Error: "paso limite de login"

Si ves el error **"A OCURRIDO UN ERROR - paso limite de login"**, significa que se excedió el límite de intentos de login en el ambiente de integración.

### Soluciones:

1. **Esperar 5-10 minutos:**
   - El bloqueo es temporal
   - Espera unos minutos y vuelve a intentar

2. **Crear una nueva transacción:**
   - Vuelve a tu aplicación
   - Crea una nueva orden
   - Genera un nuevo token de Transbank
   - Intenta nuevamente

3. **Usar un token diferente:**
   - Cada transacción genera un token único
   - Si un token está bloqueado, crea uno nuevo

4. **Limpiar cookies/caché:**
   - Limpia las cookies del navegador
   - O usa una ventana de incógnito

### Prevención:

- No hagas múltiples intentos rápidos con el mismo token
- Espera entre intentos si fallas
- Usa tokens nuevos para cada prueba

---

## ⚠️ Notas Importantes

- **Ambiente de Integración:** Estas credenciales solo funcionan en el ambiente de pruebas
- **RUT:** Puede ser cualquier RUT válido en formato chileno (ej: 11111111-1)
- **Clave:** Generalmente es `123` en ambiente de integración
- **Tarjetas:** Las tarjetas de prueba siempre aprueban/rechazan según el número
- **Límite de Login:** El ambiente de integración tiene límites de seguridad

---

## 🧪 Valores de Prueba Comunes

### RUTs de Prueba:
- `11111111-1`
- `12345678-9`
- `12345678-K`

### Claves de Prueba:
- `123`
- `1234`

### Montos:
- Cualquier monto es válido en ambiente de integración
- Los pagos siempre se procesan exitosamente (con tarjeta aprobada)

---

## ✅ Verificación

Si ves el error "rut incorrecto", intenta con:
- **RUT:** `11111111-1`
- **Clave:** `123`

Si aún no funciona, prueba:
- **RUT:** `12345678-9`
- **Clave:** `123`

---

**Última actualización:** Credenciales de prueba para ambiente de integración

