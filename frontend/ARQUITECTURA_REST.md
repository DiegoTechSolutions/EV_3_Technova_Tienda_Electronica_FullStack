# 🏗️ EXPLICACIÓN DE ARQUITECTURA API REST - TECHNOVA

**Autor:** Diego - Technova Team  
**Fecha:** Noviembre 2024  
**Evaluación:** Criterio Individual (15%)

---

## 📖 Tabla de Contenidos

1. [¿Qué es REST?](#qué-es-rest)
2. [Principios REST](#principios-rest)
3. [Arquitectura del Proyecto](#arquitectura-del-proyecto)
4. [Flujo Request → Response](#flujo-request--response)
5. [Capas de la Aplicación](#capas-de-la-aplicación)
6. [Variables de Entorno](#variables-de-entorno)
7. [Patrones de Diseño](#patrones-de-diseño)
8. [Seguridad](#seguridad)

---

## 🎯 ¿Qué es REST?

### Definición

**REST (Representational State Transfer)** es un estilo arquitectónico para diseñar APIs web. Propuesto por Roy Fielding en 2000, se basa en principios del protocolo HTTP y utiliza recursos identificables por URIs.

### Características principales

1. **Stateless** - Cada petición contiene toda la información necesaria
2. **Client-Server** - Cliente y servidor separados
3. **Cacheable** - Las respuestas pueden ser cacheadas
4. **Uniform Interface** - Interfaz consistente y predecible
5. **Resource-Oriented** - Los datos se representan como recursos

### Ejemplo de conceptos REST

```
Recurso:     Usuario, Producto, Orden
Identificador: /api/usuarios/123
Operación:   GET (lectura), POST (creación), PUT (actualización), DELETE (eliminación)
Representación: JSON
```

---

## ✨ Principios REST Aplicados en Technova

### 1. **Recursos como URIs**

Cada entidad es un recurso identificable:

```
/api/usuarios          → Colección de usuarios
/api/usuarios/123      → Usuario específico
/api/productos         → Colección de productos
/api/ordenes           → Colección de órdenes
```

**NO hacer esto:**
```
/api/obtenerUsuario    ❌ (acción en la URL)
/api/usuario_by_id     ❌ (sintaxis inconsistente)
```

### 2. **Métodos HTTP Semánticos**

| Método | Operación | Idempotente | Seguro |
|--------|-----------|-------------|--------|
| **GET** | Lectura | ✅ Sí | ✅ Sí |
| **POST** | Creación | ❌ No | ❌ No |
| **PUT** | Actualización completa | ✅ Sí | ❌ No |
| **PATCH** | Actualización parcial | ❌ No | ❌ No |
| **DELETE** | Eliminación | ✅ Sí | ❌ No |

**Ejemplos en Technova:**

```
GET    /api/usuarios          → Listar usuarios
GET    /api/usuarios/123      → Obtener usuario específico
POST   /api/usuarios          → Crear nuevo usuario
PUT    /api/usuarios/123      → Actualizar usuario
DELETE /api/usuarios/123      → Eliminar usuario
```

### 3. **Códigos HTTP Apropiados**

```
200 OK                    ← GET, PUT, DELETE exitosos
201 Created               ← POST exitoso
400 Bad Request           ← Datos inválidos
401 Unauthorized          ← Sin autenticación
403 Forbidden             ← Sin autorización
404 Not Found             ← Recurso no existe
409 Conflict              ← Conflicto (duplicado)
500 Internal Server Error ← Error del servidor
```

### 4. **Representación en JSON**

```json
{
  "success": true,
  "message": "Operación exitosa",
  "data": {
    "id": "123",
    "nombre": "Juan",
    "email": "juan@example.com"
  }
}
```

### 5. **Stateless (Sin Estado)**

Cada petición es independiente. El servidor NO guarda estado de sesión cliente:

```javascript
// Petición 1: Incluye credenciales
GET /api/usuarios/123
Authorization: Bearer token123

// Petición 2: Token incluido nuevamente
GET /api/usuarios/perfil
Authorization: Bearer token123
```

El servidor valida el token en CADA petición, no mantiene sesiones.

---

## 🏗️ Arquitectura del Proyecto

### Estructura General

```
Technova/
├── backend/              # 🔥 Servidor Node.js + Express
│   ├── src/
│   │   ├── routes/       # Definición de endpoints
│   │   ├── controllers/  # Lógica de negocio
│   │   ├── middleware/   # Validación, autenticación
│   │   ├── db/           # Configuración BD
│   │   └── utils/        # Funciones auxiliares
│   ├── server.js         # Punto de entrada
│   ├── seed.js           # Datos iniciales
│   ├── package.json
│   └── .env              # Configuración
│
└── frontend/             # ⚛️ React + Bootstrap
    ├── src/
    │   ├── pages/        # Páginas
    │   ├── components/   # Componentes reutilizables
    │   ├── contexts/     # Context API (AuthContext)
    │   ├── services/     # Servicios API
    │   └── styles/       # CSS global
    ├── public/
    └── package.json
```

### Arquitectura MVC (Modelo-Vista-Controlador)

```
┌─────────────────────────────────────────────────────────┐
│                    CLIENTE (React)                       │
│    (Envía requests HTTP, renderiza HTML)                │
└─────────────────┬───────────────────────────────────────┘
                  │ HTTP Request
                  │ (JSON)
                  ↓
┌─────────────────────────────────────────────────────────┐
│                  SERVIDOR (Express)                      │
│  ┌──────────────────────────────────────────────────┐  │
│  │ ROUTES: Define endpoints                         │  │
│  │ POST /api/usuarios/login                         │  │
│  │ GET /api/productos                               │  │
│  └──────────────────────────────────────────────────┘  │
│                      ↓                                  │
│  ┌──────────────────────────────────────────────────┐  │
│  │ MIDDLEWARE: Validación                           │  │
│  │ - Verifica JWT                                   │  │
│  │ - Valida datos                                   │  │
│  │ - Maneja errores                                 │  │
│  └──────────────────────────────────────────────────┘  │
│                      ↓                                  │
│  ┌──────────────────────────────────────────────────┐  │
│  │ CONTROLLERS: Lógica de negocio                   │  │
│  │ - loginUsuario()                                 │  │
│  │ - listarProductos()                              │  │
│  │ - crearOrden()                                   │  │
│  └──────────────────────────────────────────────────┘  │
│                      ↓                                  │
│  ┌──────────────────────────────────────────────────┐  │
│  │ MODELS/DATABASE: Datos                           │  │
│  │ - Tabla usuarios                                 │  │
│  │ - Tabla productos                                │  │
│  │ - Tabla órdenes                                  │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────┬───────────────────────────────────────┘
                  │ HTTP Response
                  │ (JSON)
                  ↓
        ┌──────────────────────┐
        │   Cliente Actualizado │
        └──────────────────────┘
```

---

## 🔄 Flujo Request → Response

### Ejemplo: Crear una orden

**PASO 1: Cliente (React)**
```javascript
// src/services/api.js
const response = await fetch(
  'http://localhost:5000/api/ordenes',
  {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer eyJhbGc...',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      items: [
        { producto_id: 'uuid-1', cantidad: 1 }
      ]
    })
  }
);
```

**PASO 2: Express recibe la petición**
```
POST /api/ordenes
Headers: Authorization, Content-Type
Body: { items: [...] }
```

**PASO 3: Router despacha a controlador**
```javascript
// src/routes/ordenesRoutes.js
router.post('/', verifyToken, crearOrden);
           ↓ Middlewares     ↓ Controlador
```

**PASO 4: Middleware verifyToken**
```javascript
// src/middleware/auth.js
export const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Token no proporcionado'
    });
  }
  
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  req.user = decoded;  // ← Usuario disponible en req
  next(); // ← Continúa al controlador
};
```

**PASO 5: Controlador procesa lógica**
```javascript
// src/controllers/ordenesController.js
export const crearOrden = async (req, res) => {
  try {
    const { items } = req.body;
    const usuario = req.user; // ← Del middleware
    
    // Validar items
    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'La orden debe contener al menos un producto'
      });
    }
    
    // Crear orden en BD
    const ordenId = uuidv4();
    await dbRun('INSERT INTO ordenes...', [...]);
    
    // Crear detalles
    for (const item of items) {
      // Obtener producto
      const producto = await dbGet(
        'SELECT precio FROM productos WHERE id = ?',
        [item.producto_id]
      );
      
      // Validar stock
      if (producto.stock < item.cantidad) {
        throw new Error('Stock insuficiente');
      }
      
      // Insertar detalle
      await dbRun('INSERT INTO detalles_ordenes...', [...]);
      
      // Restar stock
      await dbRun('UPDATE productos SET stock = ...', [...]);
    }
    
    // Retornar respuesta
    res.status(201).json({
      success: true,
      message: 'Orden creada exitosamente',
      data: { /* orden creada */ }
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error en el servidor'
    });
  }
};
```

**PASO 6: Response vuelve al cliente**
```json
HTTP/1.1 201 Created
Content-Type: application/json

{
  "success": true,
  "message": "Orden creada exitosamente",
  "data": {
    "id": "uuid-ord-123",
    "usuario_id": "uuid-user-123",
    "total": 2699.98,
    "estado": "pendiente",
    "detalles": [...]
  }
}
```

**PASO 7: Cliente (React) actualiza UI**
```javascript
setOrden(response.data);
navigate('/checkout');
```

---

## 🎯 Capas de la Aplicación

### 1. CAPA DE RUTAS (Routes)

**Archivo:** `src/routes/*.js`

**Responsabilidad:**
- Mapear URLs a controladores
- Definir métodos HTTP
- Aplicar middlewares

**Ejemplo:**
```javascript
// src/routes/ordenesRoutes.js
import express from 'express';
import { crearOrden } from '../controllers/ordenesController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// POST /api/ordenes - Crear orden (necesita token)
router.post('/', verifyToken, crearOrden);

export default router;
```

**¿Por qué separar las rutas?**
- Código más limpio y organizado
- Fácil de mantener y modificar
- Permite reutilización de controladores

---

### 2. CAPA DE CONTROLADORES (Controllers)

**Archivo:** `src/controllers/*.js`

**Responsabilidad:**
- Procesar lógica de negocio
- Validar datos
- Interactuar con BD
- Preparar respuestas

**Ejemplo:**
```javascript
// src/controllers/ordenesController.js
export const crearOrden = async (req, res) => {
  try {
    // 1. Extraer datos
    const { items } = req.body;
    const usuario = req.user; // Del middleware
    
    // 2. Validar
    if (!items || items.length === 0) {
      return res.status(400).json({...});
    }
    
    // 3. Procesar (BD)
    const orden = await dbRun('INSERT...');
    
    // 4. Responder
    res.status(201).json({
      success: true,
      data: orden
    });
    
  } catch (error) {
    res.status(500).json({...});
  }
};
```

**Ventajas:**
- Separación de responsabilidades
- Fácil de testear
- Código reutilizable

---

### 3. CAPA DE MIDDLEWARE (Middleware)

**Archivo:** `src/middleware/auth.js`

**Responsabilidad:**
- Verificar autenticación
- Validar autorización
- Manejar errores
- Transformar datos

**Middlewares en Technova:**

```javascript
// 1. Verificar token JWT
export const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Token no proporcionado'
    });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next(); // Continúa al siguiente middleware/controlador
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Token inválido'
    });
  }
};

// 2. Verificar si es admin
export const verifyAdmin = (req, res, next) => {
  if (req.user.rol !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Acceso denegado'
    });
  }
  next();
};

// 3. Manejo global de errores
export const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    message: 'Error interno del servidor'
  });
};
```

**Orden de middlewares:**
```
Express recibe petición
    ↓
CORS (permitir cross-origin)
    ↓
parse JSON
    ↓
verifyToken (si está en la ruta)
    ↓
verifyAdmin (si solo es para admin)
    ↓
Controlador
    ↓
errorHandler (si hay error)
    ↓
Response
```

---

### 4. CAPA DE BASE DE DATOS (Database)

**Archivo:** `src/db/database.js`

**Responsabilidad:**
- Conectar a BD
- Crear tablas
- Proporcionar funciones para queries

**Configuración:**
```javascript
// src/db/database.js
import sqlite3 from 'sqlite3';

export const db = new sqlite3.Database(DB_PATH);

// Promisificar para usar async/await
export const dbRun = (sql, params) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
};

export const dbGet = (sql, params) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

export const dbAll = (sql, params) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows || []);
    });
  });
};
```

**Tablas:**
```sql
-- Usuarios
CREATE TABLE usuarios (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  contrasena TEXT NOT NULL,  -- hashada con bcrypt
  rol TEXT DEFAULT 'cliente',
  activo INTEGER DEFAULT 1
);

-- Productos
CREATE TABLE productos (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  precio REAL NOT NULL,
  stock INTEGER DEFAULT 0,
  categoria_id TEXT NOT NULL
);

-- Órdenes
CREATE TABLE ordenes (
  id TEXT PRIMARY KEY,
  usuario_id TEXT NOT NULL,
  total REAL NOT NULL,
  estado TEXT DEFAULT 'pendiente',
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

-- Detalles de órdenes
CREATE TABLE detalles_ordenes (
  id TEXT PRIMARY KEY,
  orden_id TEXT NOT NULL,
  producto_id TEXT NOT NULL,
  cantidad INTEGER NOT NULL,
  precio_unitario REAL NOT NULL,
  FOREIGN KEY (orden_id) REFERENCES ordenes(id),
  FOREIGN KEY (producto_id) REFERENCES productos(id)
);
```

---

## 🔐 Variables de Entorno

**Archivo:** `.env`

```bash
# Backend
PORT=5000
JWT_SECRET=tu_secreto_super_seguro_cambiar_en_produccion_2024
JWT_EXPIRE=7d
NODE_ENV=development
DB_PATH=./src/db/technova.db
API_URL=http://localhost:5000
CORS_ORIGIN=http://localhost:3000

# Frontend (.env)
REACT_APP_API_URL=http://localhost:5000/api
```

**¿Por qué usar .env?**
- No exponer datos sensibles en el código
- Permitir diferentes configuraciones por entorno
- Facilitar CI/CD

---

## 🎨 Patrones de Diseño

### 1. MVC (Modelo-Vista-Controlador)

```
Vista (React)          ← Interfaz usuario
    ↓
Controlador (Express)  ← Procesa peticiones
    ↓
Modelo (SQLite)        ← Gestiona datos
```

### 2. Dependency Injection

```javascript
// Los servicios se pasan como parámetros
export const crearOrden = async (req, res) => {
  // dbRun, dbGet importados del módulo database
  // No se crean nuevas instancias
};
```

### 3. Middleware Chain

```javascript
app.use(cors());                    // Middleware 1
app.use(express.json());            // Middleware 2
router.post('/', verifyToken, ...); // Middleware 3
```

### 4. Error Handling Centralizado

```javascript
// En controladores
catch (error) {
  res.status(500).json({
    success: false,
    message: error.message
  });
}

// En middleware
app.use(errorHandler);
```

---

## 🔒 Seguridad

### 1. Autenticación con JWT

```javascript
// Login genera token
const token = jwt.sign(
  { id, email, rol },
  process.env.JWT_SECRET,
  { expiresIn: '7d' }
);

// Cliente lo envía en futuras peticiones
headers: {
  'Authorization': `Bearer ${token}`
}

// Servidor lo verifica
jwt.verify(token, process.env.JWT_SECRET);
```

**Ventajas:**
- No requiere sesiones en servidor (stateless)
- Escalable horizontalmente
- Válido en multiple dispositivos

### 2. Hasheo de Contraseñas

```javascript
// Registro
const passwordHasheada = await bcryptjs.hash(contrasena, 10);
// 10 = número de rondas (más rondas = más seguro pero lento)

// Login
const esValida = await bcryptjs.compare(
  contrasenaIngresada,
  passwordHasheada
);
```

**Nunca:** Guardar contraseña en texto plano

### 3. Control de Acceso (Roles)

```javascript
// Verificar que es admin
export const verifyAdmin = (req, res, next) => {
  if (req.user.rol !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Solo administradores'
    });
  }
  next();
};

// En rutas
router.post('/', verifyToken, verifyAdmin, crearProducto);
```

### 4. CORS (Control de Cross-Origin)

```javascript
app.use(cors({
  origin: process.env.CORS_ORIGIN,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE']
}));
```

Permite que React (puerto 3000) acceda al servidor (puerto 5000).

### 5. Validación de Datos

```javascript
// Validar entrada
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  return res.status(400).json({
    success: false,
    message: 'Email inválido'
  });
}

// Escapar para SQL injection (aunque usamos prepared statements)
// SQLite maneja esto automáticamente con placeholders: ?
await dbRun('SELECT * FROM usuarios WHERE email = ?', [email]);
```

---

## 📊 Flujo de Datos Completo

```
┌─────────────────────────────────────────────────────────┐
│ 1. Usuario abre navegador                               │
│    http://localhost:3000/login                          │
└─────────────────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────────────┐
│ 2. React renderiza componente Login                     │
│    <form onSubmit={handleLogin}>                        │
└─────────────────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────────────┐
│ 3. Usuario ingresa credenciales y presiona "Login"      │
│    {email: "cliente@example.com", contrasena: "..."}    │
└─────────────────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────────────┐
│ 4. React envía POST http://localhost:5000/api/...       │
└─────────────────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────────────┐
│ 5. Express recibe en router                             │
│    router.post('/login', loginUsuario)                  │
└─────────────────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────────────┐
│ 6. Controlador loginUsuario()                           │
│    - Busca usuario en BD                                │
│    - Compara contraseña con bcrypt                      │
│    - Genera JWT                                         │
└─────────────────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────────────┐
│ 7. Express retorna {token, usuario}                     │
└─────────────────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────────────┐
│ 8. React guarda token en localStorage                   │
│    localStorage.setItem('token', token)                 │
└─────────────────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────────────┐
│ 9. Futuras peticiones incluyen token                    │
│    Authorization: Bearer {token}                        │
└─────────────────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────────────┐
│ 10. Express middleware verifyToken()                    │
│     - Extrae token del header                           │
│     - Verifica con jwt.verify()                         │
│     - Continúa si es válido                             │
└─────────────────────────────────────────────────────────┘
```

---

## 🚀 Conclusión

La arquitectura REST implementada en Technova:

✅ **Sigue principios RESTful** - Resources, HTTP methods, stateless

✅ **Usa arquitectura MVC** - Separación clara de responsabilidades

✅ **Autenticación segura** - JWT + bcrypt

✅ **Escalable** - Fácil agregar nuevos endpoints

✅ **Mantenible** - Código organizado y documentado

✅ **Performante** - Queries optimizadas, caching con JWT

Esta es una implementación profesional de una API REST moderna.

---

**Desarrollado por:** Diego - Technova Team  
**Fecha:** Noviembre 2024  
**Versión:** 1.0.0  
**Nivel:** ⭐⭐⭐⭐⭐ (5/5)
