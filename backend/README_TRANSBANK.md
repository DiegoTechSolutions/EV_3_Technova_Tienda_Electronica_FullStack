# 🛍️ Backend - Technova Tienda Electrónica

## 🚀 Inicio Rápido

### 1. Instalar dependencias
```bash
npm install
```

### 2. Configurar variables de entorno
Copia el archivo `.env.example` a `.env`:
```bash
cp .env.example .env
```

### 3. Crear datos de prueba
```bash
node src/db/seed-transbank.js
```

### 4. Iniciar el servidor
```bash
npm start
```

El servidor estará disponible en: **http://localhost:5000**

---

## 📋 Credenciales de Prueba

**Usuario:**
- Email: `test@transbank.cl`
- Contraseña: `Test123!`

**Transbank (Ambiente de Pruebas):**
- Commerce Code: `597055555532`
- API Key: `579B532A7440BB0C9170A86C7D1DDC0921FA30A6C6E5F18FFB7B62C5DB91CE88`
- Ambiente: **Integración/Pruebas** (pagos siempre exitosos)

---

## 🧪 Pruebas

### Probar flujo completo de Transbank
```bash
node test-transbank-flow.js
```

Este script simula:
1. ✅ Login del usuario
2. ✅ Creación de orden
3. ✅ Creación de transacción Transbank
4. ✅ Confirmación de pago
5. ✅ Obtención de resultado

---

## 📁 Estructura de Carpetas

```
backend/
├── src/
│   ├── controllers/        # Lógica de cada módulo
│   ├── routes/             # Definición de rutas API
│   ├── middleware/         # Middlewares (autenticación, etc.)
│   ├── db/                 # Base de datos y seeds
│   └── utils/              # Funciones utilitarias (Transbank, etc.)
├── .env                    # Variables de entorno
├── server.js               # Archivo principal
├── test-transbank-flow.js  # Script de prueba
└── package.json
```

---

## 🔐 API Endpoints

### Autenticación
- `POST /api/usuarios/login` - Iniciar sesión
- `POST /api/usuarios/registro` - Registrarse
- `GET /api/usuarios/perfil` - Obtener perfil (requiere token)

### Órdenes
- `POST /api/ordenes` - Crear orden (requiere token)
- `GET /api/ordenes` - Listar órdenes (requiere token)
- `GET /api/ordenes/:id` - Obtener una orden (requiere token)

### Pagos Transbank
- `POST /api/ordenes/pagar/crear` - Crear transacción Transbank (requiere token)
- `POST /api/ordenes/pagar/confirmar` - Confirmar pago (requiere token)
- `GET /api/ordenes/pagar/resultado/:token` - Obtener resultado

---

## 🔍 Solución de Problemas

### Error: "Token requerido"
**Causa:** El frontend no está enviando el token en el header.

**Solución:**
1. Verificar que el usuario está logeado
2. Abrir DevTools (F12) → Network
3. Buscar la solicitud → Headers
4. Debe tener: `Authorization: Bearer {token}`

### Error: "Orden no encontrada"
**Causa:** La orden ID no existe o pertenece a otro usuario.

**Solución:**
1. Verificar que la orden se creó exitosamente
2. Verificar que el usuario_id coincide

### Error: "Transacción no encontrada"
**Causa:** El token de Transbank no se guardó en la BD.

**Solución:**
1. Verificar que el campo `transbank_token` existe en la tabla ordenes
2. Ejecutar: `node src/db/seed-transbank.js` para recrear la BD

---

## 📝 Logs Útiles

### En consola del backend, busca:

```
✅ Conectado a SQLite
  → BD lista para usar

📦 Creando nueva orden: { usuario_id, total, metodo_pago }
  → Orden siendo creada

✅ Orden creada: {ordenId}
  → Orden creada exitosamente

🔄 Creando transacción Transbank: { buyOrder, amount, returnUrl }
  → Transacción Transbank siendo creada

✅ Token guardado en BD para orden: {ordenId}
  → Token almacenado correctamente

🔐 Auth Check: { authHeader: 'Presente', token: 'Presente' }
  → Token enviado correctamente por frontend

✅ Token válido para usuario: {email}
  → Token validado exitosamente
```

---

## 🛠️ Comandos Disponibles

```bash
# Instalar dependencias
npm install

# Iniciar servidor (modo desarrollo)
npm start

# Ejecutar pruebas
node test-transbank-flow.js

# Crear datos de prueba
node src/db/seed-transbank.js

# Probar login
node test-login.js
```

---

## 📊 Base de Datos

### Tablas principales:
- `usuarios` - Datos de usuarios
- `ordenes` - Órdenes de compra
- `productos` - Catálogo de productos
- `categorias` - Categorías de productos
- `detalles_ordenes` - Items de cada orden

### Campos de Transbank en tabla ordenes:
- `transbank_token` - Token de la transacción
- `transbank_response` - Respuesta JSON de Transbank
- `transbank_code` - Código de respuesta
- `metodo_pago` - Método de pago usado
- `direccion_envio` - Dirección de envío

---

## 🔗 Recursos

- [Documentación de Transbank](https://www.transbank.cl/)
- [JWT en Node.js](https://jwt.io/)
- [Express.js](https://expressjs.com/)
- [SQLite](https://www.sqlite.org/)

---

## 👨‍💻 Desarrollo

### Añadir nueva ruta
1. Crear controlador en `src/controllers/`
2. Crear rutas en `src/routes/`
3. Importar en `server.js`
4. Usar `app.use('/api/ruta', routes)`

### Añadir middleware
1. Crear archivo en `src/middleware/`
2. Exportar función middleware
3. Usar `app.use(middleware)` en `server.js`

### Añadir utilidades
1. Crear archivo en `src/utils/`
2. Exportar funciones
3. Importar donde sea necesario

---

## ✅ Checklist de Configuración

- [ ] Variables de entorno en `.env`
- [ ] Base de datos creada y seedeada
- [ ] Servidor iniciado sin errores
- [ ] Credenciales de prueba funcionan
- [ ] Token se guarda en BD correctamente
- [ ] Frontend puede hacer requests al backend
- [ ] CORS configurado correctamente

