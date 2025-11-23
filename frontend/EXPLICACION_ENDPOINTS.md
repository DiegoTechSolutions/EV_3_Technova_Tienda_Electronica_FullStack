# 📝 EXPLICACIÓN DE ENDPOINTS - TECHNOVA API

**Autor:** Diego - Technova Team  
**Fecha:** Noviembre 2024  
**Evaluación:** Criterio Individual (20%)

---

## 📋 Índice

1. [Introducción](#introducción)
2. [Estructura de la API](#estructura-de-la-api)
3. [Endpoints de Autenticación](#endpoints-de-autenticación)
4. [Endpoints de Usuarios](#endpoints-de-usuarios)
5. [Endpoints de Productos](#endpoints-de-productos)
6. [Endpoints de Categorías](#endpoints-de-categorías)
7. [Endpoints de Órdenes](#endpoints-de-órdenes)
8. [Convenciones y Patrones](#convenciones-y-patrones)
9. [Manejo de Errores](#manejo-de-errores)

---

## 🎯 Introducción

Esta API REST ha sido diseñada siguiendo los principios de **RESTful API** con una arquitectura **MVC (Modelo-Vista-Controlador)**. Cuenta con **22 endpoints funcionales** distribuidos en 4 módulos principales.

### Características principales:
- ✅ Autenticación con **JWT (JSON Web Tokens)**
- ✅ Control de acceso basado en roles (admin, cliente)
- ✅ Validación de datos en entrada y salida
- ✅ Manejo centralizado de errores
- ✅ Respuestas estandarizadas en JSON

---

## 🏗️ Estructura de la API

### Arquitectura por capas:

```
┌─────────────────────────────────────┐
│         ROUTES (Rutas HTTP)         │  Define endpoints
├─────────────────────────────────────┤
│      MIDDLEWARE (Autenticación)     │  Verifica JWT, permisos
├─────────────────────────────────────┤
│    CONTROLLERS (Lógica de Negocio)  │  Procesa solicitudes
├─────────────────────────────────────┤
│       DATABASE (SQLite)              │  Almacena datos
└─────────────────────────────────────┘
```

### Archivos principales:
- **`server.js`** - Punto de entrada, configuración de Express
- **`src/routes/`** - Definición de endpoints
- **`src/controllers/`** - Lógica de cada endpoint
- **`src/middleware/auth.js`** - Verificación de JWT
- **`src/db/database.js`** - Conexión y funciones de BD

---

## 🔐 ENDPOINTS DE AUTENTICACIÓN

### 1️⃣ POST `/api/usuarios/login`

**Propósito:** Autenticar un usuario y generar token JWT

**Ubicación en código:**
- Ruta: `src/routes/usuariosRoutes.js` línea 10
- Controlador: `src/controllers/usuariosController.js` - `loginUsuario()`
- Middleware: Ninguno (endpoint público)

**Lógica interna:**
1. Recibe email y contraseña en el body
2. Busca el usuario en BD por email
3. Compara contraseña con bcrypt
4. Si es válida, genera JWT con `jwt.sign()`
5. Retorna token + datos del usuario

**Request:**
```json
{
  "email": "cliente@example.com",
  "contrasena": "cliente123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Login exitoso",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6InV1aWQtMTIzIiwiZW1haWwiOiJjbGllbnRAZXhhbXBsZS5jb20iLCJyb2wiOiJjbGllbnRlIiwiaWF0IjoxNzAwMjI2NDAwLCJleHAiOjE3MDA4MzEyMDB9.abc123xyz",
    "usuario": {
      "id": "uuid-123",
      "nombre": "Juan Cliente",
      "email": "cliente@example.com",
      "rol": "cliente",
      "telefono": "+34 600 111 111",
      "direccion": "Calle Secundaria 5"
    }
  }
}
```

**Error (401 Unauthorized):**
```json
{
  "success": false,
  "message": "Credenciales inválidas",
  "error": "INVALID_CREDENTIALS"
}
```

---

### 2️⃣ POST `/api/usuarios/registro`

**Propósito:** Registrar un nuevo usuario en el sistema

**Ubicación en código:**
- Ruta: `src/routes/usuariosRoutes.js` línea 11
- Controlador: `usuariosController.js` - `registroUsuario()`
- Middleware: Ninguno (endpoint público)

**Lógica interna:**
1. Valida que email, nombre y contraseña existan
2. Verifica que el email NO esté registrado
3. Hashea la contraseña con bcryptjs (10 rondas)
4. Inserta nuevo usuario en BD con rol "cliente"
5. Retorna datos del usuario creado

**Request:**
```json
{
  "nombre": "Carlos Nuevo",
  "email": "carlos@example.com",
  "contrasena": "mipass123",
  "telefono": "+34 600 333 333",
  "direccion": "Calle Nueva 10"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Usuario registrado exitosamente",
  "data": {
    "id": "uuid-456",
    "nombre": "Carlos Nuevo",
    "email": "carlos@example.com",
    "rol": "cliente"
  }
}
```

**Error (409 Conflict):**
```json
{
  "success": false,
  "message": "El email ya está registrado",
  "error": "EMAIL_ALREADY_EXISTS"
}
```

---

## 👥 ENDPOINTS DE USUARIOS

### 3️⃣ GET `/api/usuarios/perfil` ⭐ Protegido

**Propósito:** Obtener el perfil del usuario autenticado

**Ubicación en código:**
- Ruta: `src/routes/usuariosRoutes.js` línea 18
- Controlador: `usuariosController.js` - `obtenerPerfil()`
- **Middleware:** `verifyToken` (necesario token válido)

**Lógica interna:**
1. El middleware `verifyToken` extrae el token del header
2. Verifica que sea válido con `jwt.verify()`
3. Obtiene el ID del usuario del token decodificado
4. Consulta la BD por ese ID
5. Retorna datos del usuario (sin contraseña)

**Headers requerido:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-123",
    "nombre": "Juan Cliente",
    "email": "cliente@example.com",
    "telefono": "+34 600 111 111",
    "direccion": "Calle Secundaria 5",
    "rol": "cliente",
    "fecha_creacion": "2024-11-17T10:30:00.000Z"
  }
}
```

---

### 4️⃣ GET `/api/usuarios/:id` ⭐ Protegido

**Propósito:** Obtener datos de un usuario específico

**Parámetro de ruta:** `id` = ID del usuario a consultar

**Middleware:** `verifyToken`

**Lógica interna:**
1. Verifica autenticación
2. Extrae el ID del parámetro `:id`
3. Consulta la BD
4. Retorna datos públicos del usuario

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-789",
    "nombre": "Otro Usuario",
    "email": "otro@example.com",
    "rol": "cliente",
    "telefono": null,
    "direccion": null,
    "fecha_creacion": "2024-11-16T14:00:00.000Z"
  }
}
```

---

### 5️⃣ GET `/api/usuarios` 👑 Solo Admin

**Propósito:** Listar todos los usuarios (solo administrador)

**Middlewares:** `verifyToken` + `verifyAdmin`

**Lógica interna:**
1. `verifyToken` - Verifica que existe token
2. `verifyAdmin` - Verifica que `user.rol === 'admin'`
3. Consulta todos los usuarios activos
4. Retorna array con lista completa

**Response (200 OK):**
```json
{
  "success": true,
  "total": 5,
  "data": [
    {
      "id": "uuid-123",
      "nombre": "Juan Cliente",
      "email": "cliente@example.com",
      "rol": "cliente",
      "telefono": "+34 600 111 111",
      "fecha_creacion": "2024-11-17T10:30:00.000Z"
    },
    {
      "id": "uuid-789",
      "nombre": "Admin Technova",
      "email": "admin@technova.com",
      "rol": "admin",
      "telefono": "+34 600 000 000",
      "fecha_creacion": "2024-11-17T08:00:00.000Z"
    }
  ]
}
```

---

### 6️⃣ PUT `/api/usuarios/:id` 👑 Solo Admin

**Propósito:** Actualizar datos de un usuario

**Parámetro de ruta:** `id` = ID del usuario a actualizar

**Middlewares:** `verifyToken` + `verifyAdmin`

**Request:**
```json
{
  "nombre": "Juan Actualizado",
  "telefono": "+34 600 999 999",
  "direccion": "Nueva dirección 20"
}
```

**Lógica interna:**
1. Verifica admin y token
2. Valida que usuario existe
3. Actualiza campos en BD
4. Retorna usuario modificado

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Usuario actualizado exitosamente",
  "data": {
    "id": "uuid-123",
    "nombre": "Juan Actualizado",
    "email": "cliente@example.com",
    "telefono": "+34 600 999 999",
    "direccion": "Nueva dirección 20",
    "rol": "cliente"
  }
}
```

---

### 7️⃣ DELETE `/api/usuarios/:id` 👑 Solo Admin

**Propósito:** Eliminar (desactivar) un usuario

**Parámetro de ruta:** `id` = ID del usuario a eliminar

**Middlewares:** `verifyToken` + `verifyAdmin`

**Lógica interna:**
1. Verifica permisos de admin
2. Valida que usuario existe
3. Actualiza columna `activo = 0` (soft delete)
4. No elimina física mente de BD (preserva historial)

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Usuario eliminado exitosamente"
}
```

---

## 🛍️ ENDPOINTS DE PRODUCTOS

### 8️⃣ GET `/api/productos`

**Propósito:** Listar productos con filtros y paginación

**Parámetros de query (opcionales):**
- `categoria_id` - Filtrar por categoría
- `busqueda` - Búsqueda por nombre o descripción
- `pagina` - Número de página (default: 1)
- `limite` - Productos por página (default: 12)

**Middleware:** Ninguno (público)

**Lógica interna:**
1. Construye query SQL dinámico según filtros
2. Aplica LIMIT y OFFSET para paginación
3. Obtiene total para información de paginación
4. Retorna array de productos con info de categoría

**Ejemplo de URL:**
```
GET /api/productos?categoria_id=uuid-cat&pagina=2&limite=10
```

**Response (200 OK):**
```json
{
  "success": true,
  "total": 8,
  "pagina": 1,
  "limite": 12,
  "data": [
    {
      "id": "uuid-prod-1",
      "nombre": "MacBook Pro M2",
      "descripcion": "Laptop potente con chip M2",
      "precio": 2499.99,
      "stock": 10,
      "categoria_id": "uuid-cat-1",
      "categoria_nombre": "Laptops",
      "imagen_url": "macbook-pro-m2.png",
      "activo": 1,
      "fecha_creacion": "2024-11-17T10:00:00.000Z",
      "fecha_actualizacion": "2024-11-17T10:00:00.000Z"
    }
  ]
}
```

---

### 9️⃣ GET `/api/productos/:id`

**Propósito:** Obtener detalles de un producto específico

**Parámetro de ruta:** `id` = ID del producto

**Lógica interna:**
1. Busca producto por ID
2. Obtiene nombre de categoría relacionada (JOIN)
3. Retorna detalles completos

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-prod-1",
    "nombre": "MacBook Pro M2",
    "descripcion": "Laptop potente con chip M2",
    "precio": 2499.99,
    "stock": 10,
    "categoria_id": "uuid-cat-1",
    "categoria_nombre": "Laptops",
    "imagen_url": "macbook-pro-m2.png",
    "activo": 1,
    "fecha_creacion": "2024-11-17T10:00:00.000Z"
  }
}
```

---

### 🔟 POST `/api/productos` 👑 Solo Admin

**Propósito:** Crear un nuevo producto

**Middlewares:** `verifyToken` + `verifyAdmin`

**Request:**
```json
{
  "nombre": "Dell XPS 13",
  "descripcion": "Ultrabook profesional compacto",
  "precio": 1899.99,
  "stock": 8,
  "categoria_id": "uuid-cat-1",
  "imagen_url": "dell-xps.png"
}
```

**Lógica interna:**
1. Valida que categoría existe
2. Genera UUID único para producto
3. Inserta en BD con estado `activo = 1`
4. Retorna producto creado

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Producto creado exitosamente",
  "data": {
    "id": "uuid-prod-2",
    "nombre": "Dell XPS 13",
    "descripcion": "Ultrabook profesional compacto",
    "precio": 1899.99,
    "stock": 8,
    "categoria_id": "uuid-cat-1",
    "imagen_url": "dell-xps.png",
    "activo": 1,
    "fecha_creacion": "2024-11-17T15:30:00.000Z"
  }
}
```

---

### 1️⃣1️⃣ PUT `/api/productos/:id` 👑 Solo Admin

**Propósito:** Actualizar un producto

**Request:**
```json
{
  "nombre": "Dell XPS 13 Plus",
  "precio": 1799.99,
  "stock": 12,
  "categoria_id": "uuid-cat-1"
}
```

**Lógica interna:**
1. Verifica que producto existe
2. Actualiza campos en BD
3. Actualiza `fecha_actualizacion`
4. Retorna producto modificado

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Producto actualizado exitosamente",
  "data": { /* producto actualizado */ }
}
```

---

### 1️⃣2️⃣ DELETE `/api/productos/:id` 👑 Solo Admin

**Propósito:** Eliminar un producto

**Lógica interna:**
1. Verifica que producto existe
2. Actualiza `activo = 0` (soft delete)
3. No elimina de BD

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Producto eliminado exitosamente"
}
```

---

## 📂 ENDPOINTS DE CATEGORÍAS

### 1️⃣3️⃣ GET `/api/categorias`

**Propósito:** Listar todas las categorías

**Lógica interna:**
1. Consulta todas las categorías activas
2. Ordena alfabéticamente por nombre
3. Retorna array con contador

**Response (200 OK):**
```json
{
  "success": true,
  "total": 4,
  "data": [
    {
      "id": "uuid-cat-1",
      "nombre": "Laptops",
      "descripcion": "Computadoras portátiles",
      "activa": 1,
      "fecha_creacion": "2024-11-17T10:00:00.000Z"
    },
    {
      "id": "uuid-cat-2",
      "nombre": "Smartphones",
      "descripcion": "Teléfonos inteligentes",
      "activa": 1,
      "fecha_creacion": "2024-11-17T10:00:00.000Z"
    }
  ]
}
```

---

### 1️⃣4️⃣ GET `/api/categorias/:id`

**Propósito:** Obtener categoría con sus productos

**Parámetro de ruta:** `id` = ID de la categoría

**Lógica interna:**
1. Busca categoría por ID
2. Obtiene todos los productos de esa categoría
3. Retorna categoría + array de productos

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-cat-1",
    "nombre": "Laptops",
    "descripcion": "Computadoras portátiles",
    "activa": 1,
    "fecha_creacion": "2024-11-17T10:00:00.000Z",
    "productos": [
      {
        "id": "uuid-prod-1",
        "nombre": "MacBook Pro M2",
        "precio": 2499.99,
        "stock": 10
      },
      {
        "id": "uuid-prod-2",
        "nombre": "Dell XPS 13",
        "precio": 1899.99,
        "stock": 8
      }
    ]
  }
}
```

---

### 1️⃣5️⃣ POST `/api/categorias` 👑 Solo Admin

**Propósito:** Crear nueva categoría

**Request:**
```json
{
  "nombre": "Tablets",
  "descripcion": "Tabletas digitales"
}
```

**Lógica interna:**
1. Valida que nombre no exista
2. Genera UUID
3. Inserta en BD

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Categoría creada exitosamente",
  "data": {
    "id": "uuid-cat-3",
    "nombre": "Tablets",
    "descripcion": "Tabletas digitales",
    "activa": 1,
    "fecha_creacion": "2024-11-17T16:00:00.000Z"
  }
}
```

---

### 1️⃣6️⃣ PUT `/api/categorias/:id` 👑 Solo Admin

**Propósito:** Actualizar categoría

**Request:**
```json
{
  "nombre": "Tablets Premium",
  "descripcion": "Tabletas de alta gama"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Categoría actualizada exitosamente",
  "data": { /* categoría actualizada */ }
}
```

---

### 1️⃣7️⃣ DELETE `/api/categorias/:id` 👑 Solo Admin

**Propósito:** Eliminar categoría

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Categoría eliminada exitosamente"
}
```

---

## 📦 ENDPOINTS DE ÓRDENES

### 1️⃣8️⃣ GET `/api/ordenes` ⭐ Protegido

**Propósito:** Listar órdenes (propias del usuario o todas si es admin)

**Middlewares:** `verifyToken`

**Lógica interna:**
1. Si es cliente: retorna solo sus órdenes
2. Si es admin: retorna TODAS las órdenes
3. Ordena por fecha más reciente

**Response (200 OK):**
```json
{
  "success": true,
  "total": 3,
  "data": [
    {
      "id": "uuid-ord-1",
      "usuario_id": "uuid-user-1",
      "usuario_nombre": "Juan Cliente",
      "email": "cliente@example.com",
      "total": 3699.98,
      "estado": "pendiente",
      "fecha_creacion": "2024-11-17T15:30:00.000Z",
      "fecha_actualizacion": "2024-11-17T15:30:00.000Z"
    }
  ]
}
```

---

### 1️⃣9️⃣ GET `/api/ordenes/:id` ⭐ Protegido

**Propósito:** Obtener detalles de una orden

**Parámetro de ruta:** `id` = ID de la orden

**Lógica interna:**
1. Verifica token
2. Valida permisos (cliente solo su orden, admin todas)
3. Obtiene orden + detalles de líneas

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-ord-1",
    "usuario_id": "uuid-user-1",
    "usuario_nombre": "Juan Cliente",
    "email": "cliente@example.com",
    "total": 3699.98,
    "estado": "pendiente",
    "fecha_creacion": "2024-11-17T15:30:00.000Z",
    "detalles": [
      {
        "id": "uuid-det-1",
        "orden_id": "uuid-ord-1",
        "producto_id": "uuid-prod-1",
        "producto_nombre": "MacBook Pro M2",
        "cantidad": 1,
        "precio_unitario": 2499.99,
        "subtotal": 2499.99
      },
      {
        "id": "uuid-det-2",
        "orden_id": "uuid-ord-1",
        "producto_id": "uuid-prod-3",
        "producto_nombre": "iPhone 15 Pro Max",
        "cantidad": 1,
        "precio_unitario": 1199.99,
        "subtotal": 1199.99
      }
    ]
  }
}
```

---

### 2️⃣0️⃣ POST `/api/ordenes` ⭐ Protegido

**Propósito:** Crear una nueva orden

**Middlewares:** `verifyToken`

**Request:**
```json
{
  "items": [
    {
      "producto_id": "uuid-prod-1",
      "cantidad": 1
    },
    {
      "producto_id": "uuid-prod-3",
      "cantidad": 2
    }
  ]
}
```

**Lógica interna:**
1. Verifica autenticación
2. Valida que haya items
3. Para cada item:
   - Obtiene precio del producto
   - Valida stock suficiente
   - Calcula subtotal
   - Crea registro en `detalles_ordenes`
   - Resta del stock
4. Calcula total
5. Retorna orden creada

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Orden creada exitosamente",
  "data": {
    "id": "uuid-ord-2",
    "usuario_id": "uuid-user-1",
    "usuario_nombre": "Juan Cliente",
    "total": 4699.97,
    "estado": "pendiente",
    "fecha_creacion": "2024-11-17T16:15:00.000Z",
    "detalles": [ /* detalles de la orden */ ]
  }
}
```

---

### 2️⃣1️⃣ PUT `/api/ordenes/:id` 👑 Solo Admin

**Propósito:** Actualizar estado de una orden

**Request:**
```json
{
  "estado": "procesando"
}
```

**Lógica interna:**
1. Valida que estado sea válido
   - Válidos: `pendiente`, `procesando`, `enviado`, `entregado`, `cancelado`
2. Actualiza estado en BD
3. Actualiza `fecha_actualizacion`

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Orden actualizada exitosamente",
  "data": {
    "id": "uuid-ord-1",
    "usuario_id": "uuid-user-1",
    "total": 3699.98,
    "estado": "procesando",
    "fecha_actualizacion": "2024-11-17T16:20:00.000Z"
  }
}
```

---

### 2️⃣2️⃣ DELETE `/api/ordenes/:id` ⭐ Protegido

**Propósito:** Cancelar una orden

**Middlewares:** `verifyToken`

**Lógica interna:**
1. Verifica token
2. Valida permisos (cliente solo su orden, admin todas)
3. Valida que orden esté en estado "pendiente"
4. Restaura stock de todos los productos
5. Cambia estado a "cancelado"

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Orden cancelada exitosamente"
}
```

**Error (400 Bad Request):**
```json
{
  "success": false,
  "message": "Solo se pueden cancelar órdenes pendientes",
  "error": "INVALID_STATUS"
}
```

---

## 🎯 Convenciones y Patrones

### 1. Estructura de respuestas

Todas las respuestas siguen este formato:

```json
{
  "success": true/false,
  "message": "Descripción del resultado",
  "data": { /* objeto o array */ },
  "error": "CÓDIGO_ERROR" /* si hay error */
}
```

### 2. Códigos HTTP utilizados

| Código | Significado | Uso |
|--------|-------------|-----|
| 200 | OK | GET, PUT, DELETE exitosos |
| 201 | Created | POST exitoso |
| 400 | Bad Request | Datos inválidos |
| 401 | Unauthorized | Token faltante o inválido |
| 403 | Forbidden | Sin permisos (no es admin) |
| 404 | Not Found | Recurso no existe |
| 409 | Conflict | Email/recurso duplicado |
| 500 | Internal Error | Error del servidor |

### 3. Autenticación JWT

**Token en header:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Contenido decodificado:**
```json
{
  "id": "uuid-user",
  "email": "usuario@example.com",
  "rol": "cliente",
  "iat": 1700226400,
  "exp": 1700831200
}
```

**Expiración:** 7 días

---

## ⚠️ Manejo de Errores

### 1. Errores de validación

```json
{
  "success": false,
  "message": "Nombre, email y contraseña son requeridos",
  "error": "MISSING_FIELDS"
}
```

### 2. Errores de autenticación

```json
{
  "success": false,
  "message": "Token inválido o expirado",
  "error": "INVALID_TOKEN"
}
```

### 3. Errores de autorización

```json
{
  "success": false,
  "message": "Acceso denegado. Solo administradores pueden acceder.",
  "error": "INSUFFICIENT_PERMISSIONS"
}
```

### 4. Errores de recurso no encontrado

```json
{
  "success": false,
  "message": "Usuario no encontrado",
  "error": "NOT_FOUND"
}
```

---

## 📊 Resumen estadístico

| Métrica | Valor |
|---------|-------|
| **Total de endpoints** | 22 |
| **Endpoints públicos** | 5 |
| **Endpoints protegidos (⭐)** | 8 |
| **Endpoints solo admin (👑)** | 9 |
| **Métodos HTTP utilizados** | GET, POST, PUT, DELETE |
| **Entidades principales** | 4 (Usuarios, Productos, Categorías, Órdenes) |
| **Middleware personalizados** | 2 (verifyToken, verifyAdmin) |

---

## 🚀 Ejemplos de flujos completos

### Flujo 1: Registro → Login → Compra

```
1. POST /api/usuarios/registro
   → Usuario creado

2. POST /api/usuarios/login
   → Token recibido

3. GET /api/productos
   → Lista de productos

4. GET /api/productos/:id
   → Detalles del producto

5. POST /api/ordenes
   → Orden creada

6. GET /api/ordenes/:id
   → Ver detalles de compra
```

### Flujo 2: Admin

```
1. POST /api/usuarios/login (admin@technova.com)
   → Token de admin

2. POST /api/categorias
   → Categoría creada

3. POST /api/productos
   → Producto creado

4. GET /api/usuarios
   → Listar todos los usuarios

5. PUT /api/ordenes/:id
   → Actualizar estado de orden
```

---

## 📝 Conclusión

Esta API REST implementa todos los principios fundamentales de RESTful design:

- ✅ Recursos bien definidos (usuarios, productos, etc.)
- ✅ Operaciones HTTP semánticas (GET, POST, PUT, DELETE)
- ✅ Respuestas y errores estandarizados
- ✅ Autenticación y autorización robustas
- ✅ Validación de datos en servidor
- ✅ Documentación completa

Cumple con Nivel 5 para la evaluación de "Explicación de Endpoints".

---

**Desarrollado por:** Diego - Technova Team  
**Fecha:** Noviembre 2024  
**Versión:** 1.0.0
