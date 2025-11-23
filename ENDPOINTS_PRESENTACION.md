# 🎯 TECHNOVA API - 15 Endpoints Principales
## Documentación para Presentación de Evaluación

---

## 📋 Índice

1. [Autenticación](#1-autenticación)
2. [Productos](#2-productos)
3. [Categorías](#3-categorías)
4. [Órdenes](#4-órdenes)
5. [Pagos Transbank](#5-pagos-transbank)

---

## 1. Autenticación

### 1.1 POST `/api/usuarios/login`
**Descripción:** Autentica un usuario y genera un token JWT

**Autenticación:** ❌ No requiere

**Request Body:**
```json
{
  "email": "test@transbank.cl",
  "contrasena": "Test123!"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Login exitoso",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "usuario": {
      "id": "uuid-123",
      "nombre": "Test Transbank",
      "email": "test@transbank.cl",
      "rol": "cliente"
    }
  }
}
```

**Códigos de Error:**
- `400` - Campos faltantes
- `401` - Credenciales inválidas

---

### 1.2 POST `/api/usuarios/registro`
**Descripción:** Registra un nuevo usuario en el sistema

**Autenticación:** ❌ No requiere

**Request Body:**
```json
{
  "nombre": "Juan Pérez",
  "email": "juan@example.com",
  "contrasena": "Password123!",
  "telefono": "+56912345678",
  "direccion": "Av. Principal 123"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Usuario registrado exitosamente",
  "data": {
    "id": "uuid-456",
    "nombre": "Juan Pérez",
    "email": "juan@example.com",
    "rol": "cliente"
  }
}
```

---

### 1.3 GET `/api/usuarios/perfil`
**Descripción:** Obtiene el perfil del usuario autenticado

**Autenticación:** ⭐ Requiere token JWT

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-123",
    "nombre": "Test Transbank",
    "email": "test@transbank.cl",
    "telefono": "+56912345678",
    "direccion": "Av. Principal 123"
  }
}
```

---

## 2. Productos

### 2.1 GET `/api/productos`
**Descripción:** Lista todos los productos activos con filtros opcionales

**Autenticación:** ❌ No requiere

**Query Parameters:**
- `categoria_id` (opcional) - Filtrar por categoría
- `busqueda` (opcional) - Buscar por nombre o descripción
- `pagina` (opcional, default: 1) - Número de página
- `limite` (opcional, default: 12) - Productos por página

**Ejemplo:**
```
GET /api/productos?categoria_id=uuid-123&busqueda=laptop&pagina=1&limite=10
```

**Response (200 OK):**
```json
{
  "success": true,
  "total": 25,
  "pagina": 1,
  "limite": 12,
  "data": [
    {
      "id": "uuid-789",
      "nombre": "MacBook Pro M2",
      "descripcion": "Laptop potente con chip M2",
      "precio": 2499.99,
      "stock": 10,
      "categoria_nombre": "Laptops"
    }
  ]
}
```

---

### 2.2 GET `/api/productos/:id`
**Descripción:** Obtiene los detalles de un producto específico

**Autenticación:** ❌ No requiere

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-789",
    "nombre": "MacBook Pro M2",
    "descripcion": "Laptop potente con chip M2",
    "precio": 2499.99,
    "stock": 10,
    "categoria_id": "uuid-123",
    "categoria_nombre": "Laptops"
  }
}
```

---

### 2.3 POST `/api/productos`
**Descripción:** Crea un nuevo producto (solo administradores)

**Autenticación:** 👑 Requiere token JWT + rol admin

**Request Body:**
```json
{
  "nombre": "iPhone 16 Pro",
  "descripcion": "Nuevo smartphone de Apple",
  "precio": 1299.99,
  "stock": 15,
  "categoria_id": "uuid-456",
  "imagen_url": "iphone16pro.png"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Producto creado exitosamente",
  "data": {
    "id": "uuid-new",
    "nombre": "iPhone 16 Pro",
    "precio": 1299.99,
    "stock": 15
  }
}
```

---

## 3. Categorías

### 3.1 GET `/api/categorias`
**Descripción:** Lista todas las categorías activas

**Autenticación:** ❌ No requiere

**Response (200 OK):**
```json
{
  "success": true,
  "total": 6,
  "data": [
    {
      "id": "uuid-123",
      "nombre": "Laptops",
      "descripcion": "Computadoras portátiles"
    },
    {
      "id": "uuid-456",
      "nombre": "Smartphones",
      "descripcion": "Teléfonos inteligentes"
    }
  ]
}
```

---

### 3.2 GET `/api/categorias/:id`
**Descripción:** Obtiene los detalles de una categoría específica

**Autenticación:** ❌ No requiere

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-123",
    "nombre": "Laptops",
    "descripcion": "Computadoras portátiles",
    "activa": 1
  }
}
```

---

## 4. Órdenes

### 4.1 POST `/api/ordenes`
**Descripción:** Crea una nueva orden de compra

**Autenticación:** ⭐ Requiere token JWT

**Request Body:**
```json
{
  "items": [
    {
      "producto_id": "uuid-789",
      "cantidad": 2,
      "precio_unitario": 2499.99
    }
  ],
  "total": 4999.98,
  "direccion_envio": "Av. Principal 123, Santiago",
  "metodo_pago": "transbank"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Orden creada exitosamente",
  "data": {
    "id": "uuid-orden-123",
    "usuario_id": "uuid-user",
    "total": 4999.98,
    "estado": "pendiente_pago",
    "metodo_pago": "transbank"
  }
}
```

---

### 4.2 GET `/api/ordenes`
**Descripción:** Lista las órdenes del usuario autenticado (admin ve todas)

**Autenticación:** ⭐ Requiere token JWT

**Response (200 OK):**
```json
{
  "success": true,
  "total": 3,
  "data": [
    {
      "id": "uuid-orden-123",
      "usuario_id": "uuid-user",
      "total": 4999.98,
      "estado": "completada",
      "fecha_creacion": "2024-11-23T10:30:00Z"
    }
  ]
}
```

---

### 4.3 GET `/api/ordenes/:id`
**Descripción:** Obtiene los detalles de una orden específica con sus items

**Autenticación:** ⭐ Requiere token JWT

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-orden-123",
    "usuario_id": "uuid-user",
    "total": 4999.98,
    "estado": "completada",
    "items": [
      {
        "producto_id": "uuid-789",
        "cantidad": 2,
        "precio_unitario": 2499.99,
        "producto_nombre": "MacBook Pro M2"
      }
    ]
  }
}
```

---

## 5. Pagos Transbank

### 5.1 POST `/api/ordenes/pagar/crear`
**Descripción:** Crea una transacción de pago en Transbank y devuelve la URL de redirección

**Autenticación:** ⭐ Requiere token JWT

**Request Body:**
```json
{
  "ordenId": "uuid-orden-123",
  "monto": 4999.98,
  "metodoPago": "transbank"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Transacción creada exitosamente",
  "data": {
    "token": "01ab5c1bc8227fdd8cd7613fad38a8bb5c3b26f5e3c3ce883d155b3dc84be6a9",
    "url": "https://webpay3gint.transbank.cl/webpayserver/initTransaction?token_ws=01ab5c1bc8227fdd8cd7613fad38a8bb5c3b26f5e3c3ce883d155b3dc84be6a9",
    "ordenId": "uuid-orden-123"
  }
}
```

**Nota:** El frontend debe redirigir al usuario a la URL recibida.

---

### 5.2 POST `/api/ordenes/pagar/confirmar`
**Descripción:** Confirma una transacción de pago después de que el usuario completa el pago en Transbank

**Autenticación:** ⭐ Requiere token JWT

**Request Body:**
```json
{
  "token": "01ab5c1bc8227fdd8cd7613fad38a8bb5c3b26f5e3c3ce883d155b3dc84be6a9"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Pago confirmado exitosamente",
  "data": {
    "responseCode": 0,
    "responseDescription": "Transacción aprobada",
    "authorizationCode": "AUTH123456",
    "amount": 4999.98,
    "buyOrder": "ORD1234567890"
  }
}
```

**Códigos de Respuesta:**
- `0` - Transacción aprobada
- `-1` - Fallo en transacción
- `-2` - Transacción rechazada

---

### 5.3 GET `/api/ordenes/pagar/resultado/:token`
**Descripción:** Obtiene el resultado de una transacción de pago

**Autenticación:** ❌ No requiere (público para callback de Transbank)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "ordenId": "uuid-orden-123",
    "total": 4999.98,
    "estado": "completada",
    "transbankCode": 0,
    "transbankResponse": {
      "responseCode": 0,
      "authorizationCode": "AUTH123456"
    }
  }
}
```

---

## 📊 Resumen de Endpoints

| # | Método | Endpoint | Descripción | Auth |
|---|--------|----------|-------------|------|
| 1 | POST | `/api/usuarios/login` | Iniciar sesión | ❌ |
| 2 | POST | `/api/usuarios/registro` | Registrar usuario | ❌ |
| 3 | GET | `/api/usuarios/perfil` | Obtener perfil | ⭐ |
| 4 | GET | `/api/productos` | Listar productos | ❌ |
| 5 | GET | `/api/productos/:id` | Obtener producto | ❌ |
| 6 | POST | `/api/productos` | Crear producto | 👑 |
| 7 | GET | `/api/categorias` | Listar categorías | ❌ |
| 8 | GET | `/api/categorias/:id` | Obtener categoría | ❌ |
| 9 | POST | `/api/ordenes` | Crear orden | ⭐ |
| 10 | GET | `/api/ordenes` | Listar órdenes | ⭐ |
| 11 | GET | `/api/ordenes/:id` | Obtener orden | ⭐ |
| 12 | POST | `/api/ordenes/pagar/crear` | Crear pago Transbank | ⭐ |
| 13 | POST | `/api/ordenes/pagar/confirmar` | Confirmar pago | ⭐ |
| 14 | GET | `/api/ordenes/pagar/resultado/:token` | Resultado pago | ❌ |
| 15 | GET | `/api/health` | Health check | ❌ |

**Leyenda:**
- ❌ = Sin autenticación (público)
- ⭐ = Autenticación requerida (JWT)
- 👑 = Solo administradores

---

## 🔐 Autenticación

Todos los endpoints protegidos requieren un token JWT en el header:

```
Authorization: Bearer {token}
```

El token se obtiene mediante el endpoint `/api/usuarios/login` y tiene una validez de **7 días**.

---

## 💳 Integración Transbank

### Flujo Completo de Pago:

1. **Usuario crea orden** → `POST /api/ordenes`
2. **Sistema crea transacción Transbank** → `POST /api/ordenes/pagar/crear`
3. **Usuario es redirigido** a la URL de Transbank
4. **Usuario completa pago** en Transbank
5. **Transbank redirige** de vuelta con `token_ws`
6. **Sistema confirma pago** → `POST /api/ordenes/pagar/confirmar`
7. **Orden se actualiza** a estado "completada"

---

## 🧪 Credenciales de Prueba

### Usuario de Prueba:
- **Email:** `test@transbank.cl`
- **Contraseña:** `Test123!`

### Transbank (Ambiente de Integración):
- **RUT:** `11111111-1`
- **Clave:** `123`
- **Tarjeta Aprobada:** `4051885600446623`
- **CVV:** `123`

---

## 📝 Notas para la Presentación

1. **Arquitectura REST:** Todos los endpoints siguen convenciones REST
2. **Seguridad:** JWT para autenticación, bcrypt para contraseñas
3. **Validaciones:** Todos los endpoints tienen validación de entrada
4. **Manejo de Errores:** Respuestas consistentes con códigos HTTP apropiados
5. **Integración Externa:** Transbank SDK oficial implementado
6. **Base de Datos:** SQLite con relaciones y foreign keys
7. **CORS:** Configurado para desarrollo y producción

---

## 🎯 Puntos Clave para Destacar

✅ **15 Endpoints** completamente funcionales  
✅ **Autenticación JWT** implementada  
✅ **Integración Transbank** con SDK oficial  
✅ **CRUD completo** para productos, categorías y usuarios  
✅ **Sistema de órdenes** con flujo completo  
✅ **Validaciones** y manejo de errores profesional  
✅ **Documentación** completa y clara  

---

**Versión:** 1.0.0  
**Fecha:** 2024  
**Proyecto:** Technova - Tienda Electrónica Full Stack

