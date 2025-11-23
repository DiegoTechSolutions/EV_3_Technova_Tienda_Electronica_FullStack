# 🚀 Guía Completa: Pruebas en Postman

## 📋 Tabla de Contenidos

1. [Configuración Inicial](#configuración-inicial)
2. [Autenticación JWT](#autenticación-jwt)
3. [Pruebas por Módulo](#pruebas-por-módulo)
4. [Colección de Postman](#colección-de-postman)
5. [Variables de Entorno](#variables-de-entorno)

---

## ⚙️ Configuración Inicial

### 1. Importar la Colección

1. Abre Postman
2. Click en **Import** (esquina superior izquierda)
3. Selecciona el archivo: `frontend/Technova_API.postman_collection.json`
4. La colección se importará con todos los endpoints

**✅ La colección ya incluye:**
- Variables pre-configuradas
- Scripts para guardar tokens automáticamente
- Ejemplos de requests
- Organización por carpetas

### 2. Configurar Variables de Entorno (Opcional)

La colección ya tiene variables, pero puedes crear un Environment para mejor organización:

1. Click en **Environments** (lateral izquierdo)
2. Click en **+** para crear nuevo environment
3. Nombre: `Technova Local`
4. Agrega estas variables:

| Variable | Initial Value | Current Value |
|----------|---------------|---------------|
| `BASE_URL` | `http://localhost:5000/api` | `http://localhost:5000/api` |
| `TOKEN` | (vacío) | (se llenará automáticamente) |
| `ADMIN_TOKEN` | (vacío) | (se llenará automáticamente) |
| `ORDER_ID` | (vacío) | (se llenará automáticamente) |
| `PRODUCT_ID` | (vacío) | (se llenará automáticamente) |

5. Guarda el environment
6. Selecciona el environment en el dropdown superior derecho

**💡 Nota:** La colección también tiene variables de colección que funcionan sin environment

---

## 🔐 Autenticación JWT

### Paso 1: Obtener Token (Login) - AUTOMÁTICO

**Endpoint:** `POST {{BASE_URL}}/usuarios/login`

1. En Postman, ve a la carpeta **🔐 Autenticación**
2. Selecciona **Login Usuario**
3. El body ya está pre-configurado, pero puedes cambiarlo:

**Body (raw JSON):**
```json
{
  "email": "test@transbank.cl",
  "contrasena": "Test123!"
}
```

4. Click en **Send**

**✅ El token se guarda automáticamente** gracias al script en la pestaña "Tests"

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "usuario": { ... }
  }
}
```

### Paso 2: Verificar Token Guardado

1. Click en el ícono del ojo (👁️) en la parte superior
2. O ve a **Environments** → Variables
3. Verifica que `TOKEN` tenga un valor

### Paso 3: Usar el Token en Requests

**✅ Los requests ya están configurados** para usar `{{TOKEN}}` automáticamente.

Para endpoints protegidos, el header ya incluye:
```
Authorization: Bearer {{TOKEN}}
```

**No necesitas hacer nada más**, solo ejecutar el request.

---

## 📝 Pruebas por Módulo

### 🔑 1. AUTENTICACIÓN

#### 1.1 Login
```
POST {{base_url}}/usuarios/login
```

**Body:**
```json
{
  "email": "test@transbank.cl",
  "contrasena": "Test123!"
}
```

**✅ Esperado:** Status 200, token en respuesta

---

#### 1.2 Registro
```
POST {{base_url}}/usuarios/registro
```

**Body:**
```json
{
  "nombre": "Juan Pérez",
  "email": "juan@example.com",
  "contrasena": "Password123!",
  "telefono": "+56912345678",
  "direccion": "Av. Principal 123"
}
```

**✅ Esperado:** Status 201, usuario creado

---

#### 1.3 Obtener Perfil
```
GET {{base_url}}/usuarios/perfil
```

**Headers:**
```
Authorization: Bearer {{token}}
```

**✅ Esperado:** Status 200, datos del usuario

---

### 🛍️ 2. PRODUCTOS

#### 2.1 Listar Productos
```
GET {{base_url}}/productos
```

**Query Params (opcionales):**
- `categoria_id`: uuid de categoría
- `busqueda`: texto a buscar
- `pagina`: número de página (default: 1)
- `limite`: productos por página (default: 12)

**Ejemplo:**
```
GET {{base_url}}/productos?busqueda=laptop&pagina=1&limite=10
```

**✅ Esperado:** Status 200, lista de productos

---

#### 2.2 Obtener Producto
```
GET {{base_url}}/productos/:id
```

**Ejemplo:**
```
GET {{base_url}}/productos/uuid-del-producto
```

**✅ Esperado:** Status 200, detalles del producto

---

#### 2.3 Crear Producto (Admin)
```
POST {{base_url}}/productos
```

**Headers:**
```
Authorization: Bearer {{token}}
Content-Type: application/json
```

**Body:**
```json
{
  "nombre": "iPhone 16 Pro",
  "descripcion": "Nuevo smartphone de Apple",
  "precio": 1299.99,
  "stock": 15,
  "categoria_id": "uuid-de-categoria",
  "imagen_url": "iphone16pro.png"
}
```

**✅ Esperado:** Status 201, producto creado

**⚠️ Nota:** Requiere token de usuario admin

---

### 📂 3. CATEGORÍAS

#### 3.1 Listar Categorías
```
GET {{base_url}}/categorias
```

**✅ Esperado:** Status 200, lista de categorías

---

#### 3.2 Obtener Categoría
```
GET {{base_url}}/categorias/:id
```

**✅ Esperado:** Status 200, detalles de categoría

---

### 📦 4. ÓRDENES

#### 4.1 Crear Orden
```
POST {{base_url}}/ordenes
```

**Headers:**
```
Authorization: Bearer {{token}}
Content-Type: application/json
```

**Body:**
```json
{
  "items": [
    {
      "producto_id": "uuid-del-producto",
      "cantidad": 2,
      "precio_unitario": 2499.99
    }
  ],
  "total": 4999.98,
  "direccion_envio": "Av. Principal 123, Santiago",
  "metodo_pago": "transbank"
}
```

**✅ Esperado:** Status 201, orden creada con ID

**💡 Tip:** Guarda el `id` de la orden para usar en Transbank

---

#### 4.2 Listar Órdenes
```
GET {{base_url}}/ordenes
```

**Headers:**
```
Authorization: Bearer {{token}}
```

**✅ Esperado:** Status 200, lista de órdenes del usuario

---

#### 4.3 Obtener Orden
```
GET {{base_url}}/ordenes/:id
```

**Headers:**
```
Authorization: Bearer {{token}}
```

**✅ Esperado:** Status 200, detalles de la orden con items

---

### 💳 5. PAGOS TRANSBANK

#### 5.1 Crear Pago Transbank
```
POST {{BASE_URL}}/ordenes/pagar/crear
```

**Headers:**
```
Authorization: Bearer {{TOKEN}}
Content-Type: application/json
```

**Body:**
```json
{
  "ordenId": "{{ORDER_ID}}",
  "monto": 4999.98,
  "metodoPago": "transbank"
}
```

**✅ El token de Transbank se guarda automáticamente** en `{{TRANSBANK_TOKEN}}`

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "01ab5c1bc8227fdd8cd7613fad38a8...",
    "url": "https://webpay3gint.transbank.cl/webpayserver/initTransaction?token_ws=...",
    "ordenId": "uuid-de-la-orden"
  }
}
```

**✅ Esperado:** Status 200, URL de Transbank

**💡 Tip:** 
1. Copia la `url` de la respuesta
2. Ábrela en el navegador
3. Usa credenciales de prueba:
   - RUT: `11111111-1`
   - Clave: `123`
   - Tarjeta: `4051885600446623`
   - CVV: `123`

---

#### 5.2 Confirmar Pago
```
POST {{BASE_URL}}/ordenes/pagar/confirmar
```

**Headers:**
```
Authorization: Bearer {{TOKEN}}
Content-Type: application/json
```

**Body:**
```json
{
  "token": "{{TRANSBANK_TOKEN}}"
}
```

**✅ Esperado:** Status 200, pago confirmado

**Response:**
```json
{
  "success": true,
  "message": "Pago confirmado exitosamente",
  "data": {
    "responseCode": 0,
    "authorizationCode": "AUTH123456",
    "amount": 4999.98
  }
}
```

---

#### 5.3 Obtener Resultado de Pago
```
GET {{BASE_URL}}/ordenes/pagar/resultado/{{TRANSBANK_TOKEN}}
```

**✅ Esperado:** Status 200, resultado del pago

**Response:**
```json
{
  "success": true,
  "data": {
    "ordenId": "uuid-orden-123",
    "total": 4999.98,
    "estado": "completada",
    "transbankCode": 0
  }
}
```

---

## 🎯 Flujo Completo de Prueba

### Prueba End-to-End de Compra con Transbank

1. **Login:**
   ```
   POST {{base_url}}/usuarios/login
   ```
   - Guarda el token en variables

2. **Listar Productos:**
   ```
   GET {{base_url}}/productos
   ```
   - Copia un `id` de producto

3. **Crear Orden:**
   ```
   POST {{base_url}}/ordenes
   ```
   - Usa el `producto_id` copiado
   - Guarda el `id` de la orden

4. **Crear Pago Transbank:**
   ```
   POST {{base_url}}/ordenes/pagar/crear
   ```
   - Usa el `ordenId` guardado
   - Copia la `url` de la respuesta

5. **Abrir URL en Navegador:**
   - Pega la URL en el navegador
   - Completa el pago en Transbank:
     - RUT: `11111111-1`
     - Clave: `123`
     - Tarjeta: `4051885600446623`
     - CVV: `123`

6. **Confirmar Pago:**
   ```
   POST {{base_url}}/ordenes/pagar/confirmar
   ```
   - Usa el `token` de la respuesta del paso 4

7. **Verificar Resultado:**
   ```
   GET {{base_url}}/ordenes/pagar/resultado/:token
   ```

---

## 🔧 Variables de Entorno Avanzadas

### Configurar Variables Automáticas

En Postman, puedes usar **Tests** para guardar el token automáticamente:

**En el request de Login, pestaña Tests:**
```javascript
if (pm.response.code === 200) {
    const response = pm.response.json();
    if (response.success && response.data.token) {
        pm.environment.set("token", response.data.token);
        console.log("✅ Token guardado automáticamente");
    }
}
```

### Variables Útiles

```javascript
// En Tests de cualquier request
pm.environment.set("orden_id", pm.response.json().data.id);
pm.environment.set("producto_id", pm.response.json().data[0].id);
```

Luego usa en otros requests:
```
{{orden_id}}
{{producto_id}}
```

---

## 📊 Scripts de Prueba (Tests)

### Ejemplo: Validar Response de Login

**En pestaña Tests del request Login:**
```javascript
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

pm.test("Response has token", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData).to.have.property('data');
    pm.expect(jsonData.data).to.have.property('token');
});

pm.test("Token is not empty", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData.data.token).to.not.be.empty;
});
```

### Ejemplo: Validar Response de Productos

```javascript
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

pm.test("Response has products array", function () {
    const jsonData = pm.response.json();
    pm.expect(jsonData).to.have.property('data');
    pm.expect(jsonData.data).to.be.an('array');
});

pm.test("Products have required fields", function () {
    const jsonData = pm.response.json();
    if (jsonData.data.length > 0) {
        pm.expect(jsonData.data[0]).to.have.property('id');
        pm.expect(jsonData.data[0]).to.have.property('nombre');
        pm.expect(jsonData.data[0]).to.have.property('precio');
    }
});
```

---

## 🎨 Colección Organizada

### Estructura Recomendada

```
Technova API
├── 🔐 Autenticación
│   ├── Login
│   ├── Registro
│   └── Obtener Perfil
├── 🛍️ Productos
│   ├── Listar Productos
│   ├── Obtener Producto
│   ├── Crear Producto (Admin)
│   ├── Actualizar Producto (Admin)
│   └── Eliminar Producto (Admin)
├── 📂 Categorías
│   ├── Listar Categorías
│   ├── Obtener Categoría
│   ├── Crear Categoría (Admin)
│   ├── Actualizar Categoría (Admin)
│   └── Eliminar Categoría (Admin)
├── 📦 Órdenes
│   ├── Crear Orden
│   ├── Listar Órdenes
│   └── Obtener Orden
└── 💳 Transbank
    ├── Crear Pago
    ├── Confirmar Pago
    └── Resultado Pago
```

---

## 🚀 Tips y Mejores Prácticas

### 1. Usar Pre-request Scripts

Para agregar timestamp automático:
```javascript
pm.environment.set("timestamp", new Date().toISOString());
```

### 2. Validar Respuestas

Siempre agrega tests básicos:
- Status code correcto
- Estructura de respuesta
- Campos requeridos presentes

### 3. Organizar con Folders

Agrupa requests relacionados en folders para mejor organización

### 4. Usar Variables Dinámicas

```javascript
// Generar ID único
pm.environment.set("random_id", pm.variables.replaceIn("{{$randomUUID}}"));
```

### 5. Exportar/Importar

- Exporta tu colección regularmente
- Comparte con tu equipo
- Mantén backups

---

## 📋 Checklist de Pruebas

### Autenticación
- [ ] Login exitoso
- [ ] Login con credenciales inválidas (debe fallar)
- [ ] Registro exitoso
- [ ] Registro con email duplicado (debe fallar)
- [ ] Obtener perfil con token válido
- [ ] Obtener perfil sin token (debe fallar)

### Productos
- [ ] Listar productos
- [ ] Listar con filtros (categoría, búsqueda)
- [ ] Obtener producto por ID
- [ ] Crear producto (admin)
- [ ] Crear producto sin auth (debe fallar)

### Órdenes
- [ ] Crear orden
- [ ] Crear orden sin items (debe fallar)
- [ ] Listar órdenes del usuario
- [ ] Obtener orden específica

### Transbank
- [ ] Crear transacción Transbank
- [ ] Confirmar pago
- [ ] Obtener resultado

---

## 🔍 Troubleshooting

### Error: "Token requerido"
**Solución:** Asegúrate de:
1. Hacer login primero
2. Guardar el token en variables
3. Usar `{{token}}` en Authorization header

### Error: "CORS"
**Solución:** Verifica que:
1. El backend esté corriendo en `http://localhost:5000`
2. CORS esté configurado correctamente

### Error: "Connection refused"
**Solución:**
1. Verifica que el backend esté corriendo
2. Prueba `GET http://localhost:5000/api/health`

### Error: "Invalid token"
**Solución:**
1. El token puede haber expirado (7 días)
2. Haz login nuevamente
3. Actualiza el token en variables

---

## 📝 Ejemplo Completo: Request de Login

**URL:**
```
POST http://localhost:5000/api/usuarios/login
```

**Headers:**
```
Content-Type: application/json
```

**Body (raw - JSON):**
```json
{
  "email": "test@transbank.cl",
  "contrasena": "Test123!"
}
```

**Tests:**
```javascript
pm.test("Status is 200", () => {
    pm.response.to.have.status(200);
});

pm.test("Has token", () => {
    const json = pm.response.json();
    pm.expect(json.data.token).to.exist;
    pm.environment.set("token", json.data.token);
});
```

---

## ✅ Resultado Esperado

Después de configurar todo, deberías poder:
- ✅ Hacer login y guardar token automáticamente
- ✅ Probar todos los endpoints
- ✅ Ver respuestas JSON formateadas
- ✅ Ejecutar tests automáticos
- ✅ Exportar/importar colección

---

**¡Listo para probar todos tus endpoints en Postman!** 🚀

