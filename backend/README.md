# 🚀 TECHNOVA - Backend API REST

Backend para la tienda electrónica Technova construido con **Node.js**, **Express** y **SQLite**.

## 📋 Tabla de Contenidos

- [Estructura del Proyecto](#estructura-del-proyecto)
- [Instalación](#instalación)
- [Endpoints](#endpoints)
- [Autenticación](#autenticación)
- [Variables de Entorno](#variables-de-entorno)

## 🏗️ Estructura del Proyecto

```
backend/
├── src/
│   ├── routes/          # Rutas de la API
│   ├── controllers/     # Controladores (lógica de negocio)
│   ├── middleware/      # Middlewares (autenticación, errores)
│   ├── db/              # Configuración de base de datos
│   └── utils/           # Funciones auxiliares
├── .env                 # Variables de entorno
├── package.json         # Dependencias
└── server.js            # Archivo principal
```

## 🔧 Instalación

```bash
cd backend
npm install
npm run dev
```

El servidor estará disponible en: **http://localhost:5000**

## 📡 Endpoints

### 🔐 **AUTENTICACIÓN - 2 Endpoints**

#### 1. POST `/api/usuarios/login`
Autentica un usuario y devuelve un token JWT.

**Request:**
```json
{
  "email": "cliente@example.com",
  "contrasena": "cliente123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login exitoso",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "usuario": {
      "id": "uuid",
      "nombre": "Juan Cliente",
      "email": "cliente@example.com",
      "rol": "cliente",
      "telefono": "+34 600 111 111",
      "direccion": "Calle Secundaria 5"
    }
  }
}
```

#### 2. POST `/api/usuarios/registro`
Registra un nuevo usuario.

**Request:**
```json
{
  "nombre": "Nuevo Usuario",
  "email": "nuevo@example.com",
  "contrasena": "micontraseña123",
  "telefono": "+34 600 222 222",
  "direccion": "Mi dirección"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Usuario registrado exitosamente",
  "data": {
    "id": "uuid",
    "nombre": "Nuevo Usuario",
    "email": "nuevo@example.com",
    "rol": "cliente"
  }
}
```

---

### 👥 **USUARIOS - 5 Endpoints**

#### 3. GET `/api/usuarios/perfil` ⭐ (Protegido)
Obtiene el perfil del usuario autenticado.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "nombre": "Juan Cliente",
    "email": "cliente@example.com",
    "telefono": "+34 600 111 111",
    "direccion": "Calle Secundaria 5",
    "rol": "cliente",
    "fecha_creacion": "2024-11-17T10:30:00.000Z"
  }
}
```

#### 4. GET `/api/usuarios/:id` ⭐ (Protegido)
Obtiene información de un usuario específico.

**Response:**
```json
{
  "success": true,
  "data": { /* usuario object */ }
}
```

#### 5. GET `/api/usuarios` (Solo Admin)
Lista todos los usuarios.

**Response:**
```json
{
  "success": true,
  "total": 10,
  "data": [ /* array de usuarios */ ]
}
```

#### 6. PUT `/api/usuarios/:id` (Solo Admin)
Actualiza un usuario.

**Request:**
```json
{
  "nombre": "Juan Actualizado",
  "telefono": "+34 600 999 999",
  "direccion": "Nueva dirección"
}
```

#### 7. DELETE `/api/usuarios/:id` (Solo Admin)
Elimina (desactiva) un usuario.

---

### 🛍️ **PRODUCTOS - 5 Endpoints**

#### 8. GET `/api/productos`
Lista todos los productos con paginación y filtros.

**Query Parameters:**
- `categoria_id` (opcional)
- `busqueda` (opcional)
- `pagina` (default: 1)
- `limite` (default: 12)

**Response:**
```json
{
  "success": true,
  "total": 8,
  "pagina": 1,
  "limite": 12,
  "data": [
    {
      "id": "uuid",
      "nombre": "MacBook Pro M2",
      "descripcion": "Laptop potente con chip M2",
      "precio": 2499.99,
      "stock": 10,
      "categoria_id": "uuid",
      "categoria_nombre": "Laptops",
      "imagen_url": "macbook-pro-m2.png",
      "activo": 1,
      "fecha_creacion": "2024-11-17T10:00:00.000Z"
    }
  ]
}
```

#### 9. GET `/api/productos/:id`
Obtiene un producto específico.

#### 10. POST `/api/productos` (Solo Admin)
Crea un nuevo producto.

**Request:**
```json
{
  "nombre": "Nuevo Laptop",
  "descripcion": "Descripción del producto",
  "precio": 1499.99,
  "stock": 5,
  "categoria_id": "uuid",
  "imagen_url": "imagen.png"
}
```

#### 11. PUT `/api/productos/:id` (Solo Admin)
Actualiza un producto.

#### 12. DELETE `/api/productos/:id` (Solo Admin)
Elimina un producto.

---

### 📂 **CATEGORÍAS - 5 Endpoints**

#### 13. GET `/api/categorias`
Lista todas las categorías.

**Response:**
```json
{
  "success": true,
  "total": 4,
  "data": [
    {
      "id": "uuid",
      "nombre": "Laptops",
      "descripcion": "Computadoras portátiles",
      "activa": 1,
      "fecha_creacion": "2024-11-17T10:00:00.000Z"
    }
  ]
}
```

#### 14. GET `/api/categorias/:id`
Obtiene una categoría con sus productos.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "nombre": "Laptops",
    "descripcion": "Computadoras portátiles",
    "productos": [ /* array de productos */ ]
  }
}
```

#### 15. POST `/api/categorias` (Solo Admin)
Crea una nueva categoría.

**Request:**
```json
{
  "nombre": "Gaming",
  "descripcion": "Productos para gaming"
}
```

#### 16. PUT `/api/categorias/:id` (Solo Admin)
Actualiza una categoría.

#### 17. DELETE `/api/categorias/:id` (Solo Admin)
Elimina una categoría.

---

### 📦 **ÓRDENES - 5 Endpoints**

#### 18. GET `/api/ordenes` ⭐ (Protegido)
Lista órdenes (propias si es cliente, todas si es admin).

**Response:**
```json
{
  "success": true,
  "total": 3,
  "data": [
    {
      "id": "uuid",
      "usuario_id": "uuid",
      "usuario_nombre": "Juan Cliente",
      "email": "cliente@example.com",
      "total": 3699.98,
      "estado": "pendiente",
      "fecha_creacion": "2024-11-17T15:30:00.000Z"
    }
  ]
}
```

#### 19. GET `/api/ordenes/:id` ⭐ (Protegido)
Obtiene una orden con detalles.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "usuario_id": "uuid",
    "total": 3699.98,
    "estado": "pendiente",
    "fecha_creacion": "2024-11-17T15:30:00.000Z",
    "detalles": [
      {
        "id": "uuid",
        "orden_id": "uuid",
        "producto_id": "uuid",
        "producto_nombre": "MacBook Pro M2",
        "cantidad": 1,
        "precio_unitario": 2499.99,
        "subtotal": 2499.99
      }
    ]
  }
}
```

#### 20. POST `/api/ordenes` ⭐ (Protegido)
Crea una nueva orden.

**Request:**
```json
{
  "items": [
    {
      "producto_id": "uuid",
      "cantidad": 1
    },
    {
      "producto_id": "uuid",
      "cantidad": 2
    }
  ]
}
```

#### 21. PUT `/api/ordenes/:id` (Solo Admin)
Actualiza el estado de una orden.

**Request:**
```json
{
  "estado": "procesando"
}
```

**Estados válidos:** `pendiente`, `procesando`, `enviado`, `entregado`, `cancelado`

#### 22. DELETE `/api/ordenes/:id` ⭐ (Protegido)
Cancela una orden (solo si está pendiente).

---

## 🔐 Autenticación

Este proyecto usa **JWT (JSON Web Tokens)** para la autenticación.

### Cómo usar:

1. **Login** con POST `/api/usuarios/login`
2. **Copiar el token** de la respuesta
3. **Añadir a headers** en próximas peticiones:
   ```
   Authorization: Bearer <tu_token_aqui>
   ```

### Ejemplo con fetch:
```javascript
const token = localStorage.getItem('token');

fetch('http://localhost:5000/api/usuarios/perfil', {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
})
```

---

## 📊 Resumen de Endpoints

| Método | Endpoint | Descripción | Autenticación |
|--------|----------|-------------|---------------|
| POST | `/api/usuarios/login` | Autenticar usuario | ❌ |
| POST | `/api/usuarios/registro` | Registrar nuevo usuario | ❌ |
| GET | `/api/usuarios/perfil` | Obtener perfil propio | ⭐ |
| GET | `/api/usuarios/:id` | Obtener usuario | ⭐ |
| GET | `/api/usuarios` | Listar usuarios | 👑 |
| PUT | `/api/usuarios/:id` | Actualizar usuario | 👑 |
| DELETE | `/api/usuarios/:id` | Eliminar usuario | 👑 |
| GET | `/api/productos` | Listar productos | ❌ |
| GET | `/api/productos/:id` | Obtener producto | ❌ |
| POST | `/api/productos` | Crear producto | 👑 |
| PUT | `/api/productos/:id` | Actualizar producto | 👑 |
| DELETE | `/api/productos/:id` | Eliminar producto | 👑 |
| GET | `/api/categorias` | Listar categorías | ❌ |
| GET | `/api/categorias/:id` | Obtener categoría | ❌ |
| POST | `/api/categorias` | Crear categoría | 👑 |
| PUT | `/api/categorias/:id` | Actualizar categoría | 👑 |
| DELETE | `/api/categorias/:id` | Eliminar categoría | 👑 |
| GET | `/api/ordenes` | Listar órdenes | ⭐ |
| GET | `/api/ordenes/:id` | Obtener orden | ⭐ |
| POST | `/api/ordenes` | Crear orden | ⭐ |
| PUT | `/api/ordenes/:id` | Actualizar estado orden | 👑 |
| DELETE | `/api/ordenes/:id` | Cancelar orden | ⭐ |

**Leyenda:**
- ❌ = Sin autenticación
- ⭐ = Autenticación requerida
- 👑 = Solo administrador

**Total: 22 endpoints** ✅

---

## 🔧 Variables de Entorno

```env
PORT=5000
JWT_SECRET=tu_secreto_super_seguro_cambiar_en_produccion_2024
JWT_EXPIRE=7d
NODE_ENV=development
DB_PATH=./src/db/technova.db
API_URL=http://localhost:5000
CORS_ORIGIN=http://localhost:3000
```

---

## 🌱 Seed Data

Para insertar datos de prueba:

```bash
npm run seed
```

Esto crea:
- ✅ 2 usuarios (admin + cliente)
- ✅ 4 categorías
- ✅ 8 productos

**Credenciales de prueba:**
- Admin: `admin@technova.com` / `admin123`
- Cliente: `cliente@example.com` / `cliente123`

---

## 🚀 Iniciar en desarrollo

```bash
npm run dev
```

Usa **Nodemon** para recargar automáticamente con cambios.

---

## 📝 Notas Importantes

- Los endpoints marcan la autenticación así:
  - **Públicos**: Sin requerir token
  - **Protegidos** (⭐): Requieren token JWT válido
  - **Admin** (👑): Requieren token JWT de admin
- Las contraseñas se hashean con **bcryptjs**
- Los tokens expiran en **7 días**
- La BD es **SQLite** (sin necesidad de servidor externo)

---

Desarrollado para la evaluación de Technova 2024 ✨
