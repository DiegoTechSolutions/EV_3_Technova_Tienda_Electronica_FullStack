# 📋 Guía Completa de Prueba - Technova API (15 Endpoints)

## 🚀 Inicio Rápido

1. **Importar colección en Postman:**
   - Archivo: `postman_collection_technova.json`
   - Postman → Import → Upload Files → selecciona el archivo

2. **Configurar variables de colección:**
   - En Postman, haz clic en la colección "Technova API - Full"
   - Tab "Variables" → Configura `baseUrl` = `http://localhost:5000/api`
   - Deja `authToken` y demás variables vacías (se rellenan automáticamente)

3. **Iniciar servidores:**
   ```bash
   # Backend (Terminal 1)
   cd backend
   npm start
   
   # Frontend (Terminal 2 - opcional para flujo de prueba)
   cd frontend
   npm start
   ```

4. **Ejecutar las pruebas:**
   - **Opción A (Manual):** Ejecuta cada request en orden, copiando variables donde se indique
   - **Opción B (Automático - Recomendado):** Usa el Collection Runner o Postman CLI

---

## 📝 Orden de Ejecución (15 Endpoints)

Sigue esta secuencia para que todo funcione sin errores:

### **PASO 1: AUTENTICACIÓN (2 endpoints)**

#### **1️⃣ POST /usuarios/login**

**URL:** `{{baseUrl}}/usuarios/login`

**Headers:**
```
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "email": "test@transbank.cl",
  "contrasena": "Test123!"
}
```

**Respuesta Esperada (200 OK):**
```json
{
  "success": true,
  "message": "Login exitoso",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "usuario": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "nombre": "Test Transbank",
      "email": "test@transbank.cl",
      "rol": "cliente",
      "telefono": "+56912345678",
      "direccion": "Av. Test 123"
    }
  }
}
```

**📌 Variables a Guardar:**
- `authToken` = `data.token`
- `usuarioId` = `data.usuario.id`

**✅ Validaciones (Post-request script):**
- `response.code === 200`
- `response.body.success === true`
- `response.body.data.token` existe y no está vacío

---

#### **2️⃣ POST /usuarios/registro**

**URL:** `{{baseUrl}}/usuarios/registro`

**Headers:**
```
Content-Type: application/json
```

**Body (JSON) - Crear un usuario nuevo:**
```json
{
  "nombre": "Nuevo Usuario Test",
  "email": "nuevo@test.com",
  "contrasena": "Password123!",
  "telefono": "+56987654321",
  "direccion": "Calle Nueva 456"
}
```

**Respuesta Esperada (201 Created):**
```json
{
  "success": true,
  "message": "Usuario registrado exitosamente",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "nombre": "Nuevo Usuario Test",
    "email": "nuevo@test.com",
    "rol": "cliente"
  }
}
```

**✅ Validaciones:**
- `response.code === 201`
- `response.body.success === true`
- Email único (no puede existir otro usuario con ese email)

---

### **PASO 2: USUARIOS (1 endpoint)**

#### **3️⃣ GET /usuarios/perfil**

**URL:** `{{baseUrl}}/usuarios/perfil`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer {{authToken}}
```

**Body:** (vacío)

**Respuesta Esperada (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "nombre": "Test Transbank",
    "email": "test@transbank.cl",
    "telefono": "+56912345678",
    "direccion": "Av. Test 123"
  }
}
```

**✅ Validaciones:**
- `response.code === 200`
- Token debe ser válido (si no, error 401)
- Devuelve datos del usuario autenticado

---

### **PASO 3: PRODUCTOS (3 endpoints)**

#### **4️⃣ GET /productos**

**URL:** `{{baseUrl}}/productos`

**Headers:**
```
Content-Type: application/json
```

**Query Params (opcionales):**
```
pagina=1
limite=12
busqueda=texto (opcional)
categoria_id=UUID (opcional)
```

**Body:** (vacío)

**Respuesta Esperada (200 OK):**
```json
{
  "success": true,
  "total": 5,
  "pagina": 1,
  "limite": 12,
  "data": [
    {
      "id": "prod-001",
      "nombre": "Laptop Gaming",
      "descripcion": "Laptop de alta gama",
      "precio": 1299999,
      "stock": 10,
      "categoria_id": "cat-001",
      "categoria_nombre": "Electrónica"
    },
    {
      "id": "prod-002",
      "nombre": "Monitor 27\"",
      "descripcion": "Monitor UHD",
      "precio": 299999,
      "stock": 5,
      "categoria_id": "cat-001",
      "categoria_nombre": "Electrónica"
    }
  ]
}
```

**📌 Variables a Guardar:**
- `productoId` = `data[0].id` (primer producto de la lista)

**✅ Validaciones:**
- `response.code === 200`
- `data` es un array
- Cada producto tiene `id`, `nombre`, `precio`

---

#### **5️⃣ GET /productos/:id**

**URL:** `{{baseUrl}}/productos/{{productoId}}`

**Headers:**
```
Content-Type: application/json
```

**Body:** (vacío)

**Respuesta Esperada (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "prod-001",
    "nombre": "Laptop Gaming",
    "descripcion": "Laptop de alta gama",
    "precio": 1299999,
    "stock": 10,
    "categoria_id": "cat-001",
    "categoria_nombre": "Electrónica"
  }
}
```

**✅ Validaciones:**
- `response.code === 200`
- `data.id === {{productoId}}`
- Contiene todos los campos del producto

---

#### **6️⃣ POST /productos (Admin)**

**URL:** `{{baseUrl}}/productos`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer {{authToken}}
```

**Body (JSON):**
```json
{
  "nombre": "Nuevo Producto Test",
  "descripcion": "Producto de prueba creado vía API",
  "precio": 49999,
  "stock": 15,
  "categoria_id": "cat-001",
  "imagen_url": "https://via.placeholder.com/300"
}
```

**Respuesta Esperada (201 Created):**
```json
{
  "success": true,
  "message": "Producto creado exitosamente",
  "data": {
    "id": "prod-new-001",
    "nombre": "Nuevo Producto Test",
    "precio": 49999,
    "stock": 15
  }
}
```

**⚠️ Nota:** Solo funciona si `{{authToken}}` es de un admin. Si es cliente normal, dará error 403.

**✅ Validaciones:**
- Si es admin: `response.code === 201`
- Si es cliente: `response.code === 403`

---

### **PASO 4: CATEGORÍAS (3 endpoints)**

#### **7️⃣ GET /categorias**

**URL:** `{{baseUrl}}/categorias`

**Headers:**
```
Content-Type: application/json
```

**Body:** (vacío)

**Respuesta Esperada (200 OK):**
```json
{
  "success": true,
  "total": 3,
  "data": [
    {
      "id": "cat-001",
      "nombre": "Electrónica",
      "descripcion": "Productos electrónicos"
    },
    {
      "id": "cat-002",
      "nombre": "Accesorios",
      "descripcion": "Accesorios varios"
    }
  ]
}
```

**📌 Variables a Guardar:**
- `categoriaId` = `data[0].id` (primera categoría)

**✅ Validaciones:**
- `response.code === 200`
- `data` es un array
- Cada categoría tiene `id` y `nombre`

---

#### **8️⃣ GET /categorias/:id**

**URL:** `{{baseUrl}}/categorias/{{categoriaId}}`

**Headers:**
```
Content-Type: application/json
```

**Body:** (vacío)

**Respuesta Esperada (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "cat-001",
    "nombre": "Electrónica",
    "descripcion": "Productos electrónicos",
    "productos": [
      {
        "id": "prod-001",
        "nombre": "Laptop Gaming",
        "precio": 1299999,
        "stock": 10
      }
    ]
  }
}
```

**✅ Validaciones:**
- `response.code === 200`
- `data.id === {{categoriaId}}`
- `data.productos` es un array

---

#### **9️⃣ POST /categorias (Admin)**

**URL:** `{{baseUrl}}/categorias`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer {{authToken}}
```

**Body (JSON):**
```json
{
  "nombre": "Nueva Categoría Test",
  "descripcion": "Categoría creada vía API para pruebas"
}
```

**Respuesta Esperada (201 Created):**
```json
{
  "success": true,
  "message": "Categoría creada exitosamente",
  "data": {
    "id": "cat-new-001",
    "nombre": "Nueva Categoría Test",
    "descripcion": "Categoría creada vía API para pruebas"
  }
}
```

**⚠️ Nota:** Solo si es admin.

**✅ Validaciones:**
- Si admin: `response.code === 201`
- Si cliente: `response.code === 403`

---

### **PASO 5: ÓRDENES (3 endpoints)**

#### **🔟 POST /ordenes**

**URL:** `{{baseUrl}}/ordenes`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer {{authToken}}
```

**Body (JSON):**
```json
{
  "items": [
    {
      "producto_id": "{{productoId}}",
      "cantidad": 1,
      "precio_unitario": 99999
    }
  ],
  "total": 99999,
  "direccion_envio": "Av. Test 123, Santiago, Chile",
  "metodo_pago": "transbank"
}
```

**Respuesta Esperada (201 Created):**
```json
{
  "success": true,
  "message": "Orden creada exitosamente",
  "data": {
    "id": "ord-001",
    "usuario_id": "{{usuarioId}}",
    "total": 99999,
    "estado": "pendiente_pago",
    "metodo_pago": "transbank",
    "direccion_envio": "Av. Test 123, Santiago, Chile",
    "fecha_creacion": "2025-11-23T12:00:00Z"
  }
}
```

**📌 Variables a Guardar:**
- `ordenId` = `data.id`

**✅ Validaciones:**
- `response.code === 201`
- `data.usuario_id === {{usuarioId}}`
- `data.estado === "pendiente_pago"`

---

#### **1️⃣1️⃣ GET /ordenes**

**URL:** `{{baseUrl}}/ordenes`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer {{authToken}}
```

**Body:** (vacío)

**Respuesta Esperada (200 OK):**
```json
{
  "success": true,
  "total": 1,
  "data": [
    {
      "id": "ord-001",
      "usuario_id": "{{usuarioId}}",
      "total": 99999,
      "estado": "pendiente_pago",
      "metodo_pago": "transbank",
      "usuario_nombre": "Test Transbank",
      "usuario_email": "test@transbank.cl"
    }
  ]
}
```

**✅ Validaciones:**
- `response.code === 200`
- Si cliente: solo ve sus órdenes
- Si admin: ve todas las órdenes

---

#### **1️⃣2️⃣ GET /ordenes/:id**

**URL:** `{{baseUrl}}/ordenes/{{ordenId}}`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer {{authToken}}
```

**Body:** (vacío)

**Respuesta Esperada (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "ord-001",
    "usuario_id": "{{usuarioId}}",
    "total": 99999,
    "estado": "pendiente_pago",
    "metodo_pago": "transbank",
    "direccion_envio": "Av. Test 123, Santiago, Chile"
  }
}
```

**✅ Validaciones:**
- `response.code === 200`
- `data.id === {{ordenId}}`
- El usuario solo ve sus propias órdenes (si no es admin)

---

### **PASO 6: PAGOS TRANSBANK (3 endpoints)**

#### **1️⃣3️⃣ POST /ordenes/pagar/crear**

**URL:** `{{baseUrl}}/ordenes/pagar/crear`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer {{authToken}}
```

**Body (JSON):**
```json
{
  "ordenId": "{{ordenId}}",
  "monto": 99999,
  "metodoPago": "transbank"
}
```

**Respuesta Esperada (200 OK):**
```json
{
  "success": true,
  "message": "Transacción creada exitosamente",
  "data": {
    "url": "https://webpay3gint.transbank.cl/webpayserver/initTransaction?token_ws=TBK-1763925355469-XD...",
    "token": "TBK-1763925355469-XD...",
    "ordenId": "ord-001"
  }
}
```

**📌 Variables a Guardar:**
- `transbankToken` = `data.token`

**✅ Validaciones:**
- `response.code === 200`
- `data.token` existe
- `data.url` comienza con "https://webpay"
- Monto debe coincidir con orden total

---

#### **1️⃣4️⃣ POST /ordenes/pagar/confirmar**

**URL:** `{{baseUrl}}/ordenes/pagar/confirmar`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer {{authToken}}
```

**Body (JSON):**
```json
{
  "token": "{{transbankToken}}"
}
```

**Respuesta Esperada (200 OK):**
```json
{
  "success": true,
  "message": "Pago confirmado",
  "data": {
    "ordenId": "ord-001",
    "estado": "pagado",
    "total": 99999,
    "metodo_pago": "transbank",
    "transactionCode": "123456789"
  }
}
```

**✅ Validaciones:**
- `response.code === 200`
- `data.estado === "pagado"`
- `data.total === 99999`

---

#### **1️⃣5️⃣ GET /ordenes/pagar/resultado/:token**

**URL:** `{{baseUrl}}/ordenes/pagar/resultado/{{transbankToken}}`

**Headers:**
```
Content-Type: application/json
```

**Body:** (vacío) - **No requiere autenticación**

**Respuesta Esperada (200 OK):**
```json
{
  "success": true,
  "data": {
    "ordenId": "ord-001",
    "estado": "pagado",
    "total": 99999,
    "metodo_pago": "transbank",
    "transactionCode": "123456789",
    "response": {
      "responseCode": 0,
      "authorizationCode": "AUTH-123"
    }
  }
}
```

**✅ Validaciones:**
- `response.code === 200`
- `data.estado === "pagado"`
- Endpoint público (sin Authorization)

---

## 🧪 Cómo Ejecutar Automáticamente

### **Opción 1: Collection Runner (Postman UI)**

1. Abre Postman
2. Importa la colección: `postman_collection_technova.json`
3. Haz clic en la colección → **Runner**
4. Configura:
   - **Environment:** (ninguno o crea uno)
   - **Iterations:** 1
   - **Delay:** 100ms
5. Click **Run Technova API - Full**

### **Opción 2: Postman CLI (Automatizado)**

```bash
# Instalar Postman CLI (si no lo tienes)
# macOS/Linux: brew install postman/postman-cli/postman
# Windows: choco install postman-cli

# Ejecutar colección
postman collection run postman_collection_technova.json \
  --environment your_env.json \
  --reporters cli,json \
  --reporter-json-export test-results.json
```

### **Opción 3: Manual (Paso a Paso)**

1. Ejecuta el **Paso 1** (Login)
2. Copia el token en `authToken`
3. Ejecuta los **Pasos 2-6** en orden
4. En cada respuesta con array, guarda la primera ID

---

## 📊 Resultados Esperados

| # | Endpoint | Método | Status | Autenticación |
|---|----------|--------|--------|---------------|
| 1 | /usuarios/login | POST | 200 | ❌ No |
| 2 | /usuarios/registro | POST | 201 | ❌ No |
| 3 | /usuarios/perfil | GET | 200 | ✅ Sí |
| 4 | /productos | GET | 200 | ❌ No |
| 5 | /productos/:id | GET | 200 | ❌ No |
| 6 | /productos | POST | 201/403 | ✅ Sí (Admin) |
| 7 | /categorias | GET | 200 | ❌ No |
| 8 | /categorias/:id | GET | 200 | ❌ No |
| 9 | /categorias | POST | 201/403 | ✅ Sí (Admin) |
| 10 | /ordenes | POST | 201 | ✅ Sí |
| 11 | /ordenes | GET | 200 | ✅ Sí |
| 12 | /ordenes/:id | GET | 200 | ✅ Sí |
| 13 | /ordenes/pagar/crear | POST | 200 | ✅ Sí |
| 14 | /ordenes/pagar/confirmar | POST | 200 | ✅ Sí |
| 15 | /ordenes/pagar/resultado/:token | GET | 200 | ❌ No |

---

## ⚠️ Errores Comunes y Soluciones

### **Error 401: Unauthorized**
- **Causa:** Token expirado o no enviado
- **Solución:** 
  1. Vuelve a hacer login (endpoint 1)
  2. Copia el nuevo token en `authToken`
  3. Asegúrate que el header `Authorization` tenga `Bearer {{authToken}}`

### **Error 403: Forbidden**
- **Causa:** Intentas crear producto/categoría siendo cliente
- **Solución:** Solo admins pueden crear/actualizar productos y categorías

### **Error 404: Not Found**
- **Causa:** ID de producto/orden no existe
- **Solución:** 
  1. Verifica que guardaste correctamente la variable
  2. Ejecuta primero el paso que crea ese recurso

### **Error 400: Bad Request**
- **Causa:** Parámetros faltantes o inválidos
- **Solución:** Revisa el Body JSON; asegúrate de enviar todos los campos requeridos

### **Error 500: Internal Server Error**
- **Causa:** Error en el backend
- **Solución:** Revisa la consola del backend; posible problema en BD

---

## ✨ Tips para Éxito

1. **Siempre inicia con Login:** Genera el token antes de cualquier otro request
2. **Guarda variables en orden:** Sigue la secuencia Paso 1 → Paso 6
3. **Valida respuestas:** Cada response muestra `success: true/false`
4. **Revisa timestamps:** Los datos de prueba se crean con fecha/hora actual
5. **Usa valores dinámicos:** Las variables `{{baseUrl}}`, `{{authToken}}`, etc. se reemplazan automáticamente

---

## 🔗 Enlaces Útiles

- [Documentación Postman](https://learning.postman.com/)
- [API REST Basics](https://www.postman.com/api-platform/api-client/)
- [JWT Decode](https://jwt.io/) - Para inspeccionar tokens

---

**¡Todos los 15 endpoints listos para usar! 🚀**
