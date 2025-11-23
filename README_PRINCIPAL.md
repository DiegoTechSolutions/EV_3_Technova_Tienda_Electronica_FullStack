# 🛍️ TECHNOVA - Tienda Electrónica Full Stack

## 📋 Descripción del Proyecto

**Technova** es una aplicación web full stack para una tienda electrónica que incluye:
- Sistema de autenticación con JWT
- Catálogo de productos con categorías
- Carrito de compras
- Sistema de órdenes
- Integración con Transbank para pagos
- Panel de administración

---

## 🏗️ Arquitectura

### Backend
- **Framework:** Node.js + Express.js
- **Base de Datos:** SQLite3
- **Autenticación:** JWT (jsonwebtoken)
- **Seguridad:** bcryptjs
- **Pagos:** Transbank SDK oficial

### Frontend
- **Framework:** React 19.2.0
- **Routing:** React Router DOM
- **UI:** Bootstrap 5 + React Bootstrap
- **Estado:** Context API

---

## 🚀 Inicio Rápido

### Prerrequisitos
- Node.js 16+ instalado
- npm o yarn

### 1. Clonar el Repositorio
```bash
git clone <repository-url>
cd Technova_Tienda_Electronica_FullStack
```

### 2. Configurar Backend

```bash
cd backend
npm install
```

Crear archivo `.env`:
```env
PORT=5000
JWT_SECRET=tu_secreto_super_seguro_cambiar_en_produccion_2024
CORS_ORIGIN=http://localhost:3000
TRANSBANK_COMMERCE_CODE=597055555532
TRANSBANK_API_KEY=579B532A7440BB0C9170A86C7D1DDC0921FA30A6C6E5F18FFB7B62C5DB91CE88
PAYMENT_RETURN_URL=http://localhost:3000/payment-result
```

Iniciar backend:
```bash
npm start
```

### 3. Configurar Frontend

```bash
cd frontend
npm install
```

Crear archivo `.env` (opcional):
```env
REACT_APP_API_URL=http://localhost:5000/api
```

Iniciar frontend:
```bash
npm start
```

### 4. Acceder a la Aplicación

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000
- **Health Check:** http://localhost:5000/api/health

---

## 👤 Credenciales de Prueba

### Administrador
- **Email:** `admin@technova.com`
- **Contraseña:** `admin123`

### Cliente
- **Email:** `cliente@example.com`
- **Contraseña:** `cliente123`

### Usuario Transbank
- **Email:** `test@transbank.cl`
- **Contraseña:** `Test123!`

---

## 📚 Documentación

### Archivos de Documentación
- `VERIFICACION_PROYECTO_COMPLETA.md` - Verificación completa del proyecto
- `IMPLEMENTACION_TRANSBANK.md` - Detalles de integración Transbank
- `backend/README.md` - Documentación del backend
- `frontend/README.md` - Documentación del frontend
- `backend/README_TRANSBANK.md` - Guía de Transbank
- `ARQUITECTURA_REST.md` - Arquitectura REST API
- `EXPLICACION_ENDPOINTS.md` - Explicación de endpoints

---

## 🔌 API Endpoints

### Autenticación
- `POST /api/usuarios/login` - Iniciar sesión
- `POST /api/usuarios/registro` - Registrar usuario
- `GET /api/usuarios/perfil` - Obtener perfil (requiere auth)

### Productos
- `GET /api/productos` - Listar productos
- `GET /api/productos/:id` - Obtener producto
- `POST /api/productos` - Crear producto (admin)
- `PUT /api/productos/:id` - Actualizar producto (admin)
- `DELETE /api/productos/:id` - Eliminar producto (admin)

### Categorías
- `GET /api/categorias` - Listar categorías
- `GET /api/categorias/:id` - Obtener categoría
- `POST /api/categorias` - Crear categoría (admin)
- `PUT /api/categorias/:id` - Actualizar categoría (admin)
- `DELETE /api/categorias/:id` - Eliminar categoría (admin)

### Órdenes
- `GET /api/ordenes` - Listar órdenes (requiere auth)
- `GET /api/ordenes/:id` - Obtener orden (requiere auth)
- `POST /api/ordenes` - Crear orden (requiere auth)
- `POST /api/ordenes/pagar/crear` - Crear pago Transbank (requiere auth)
- `POST /api/ordenes/pagar/confirmar` - Confirmar pago (requiere auth)
- `GET /api/ordenes/pagar/resultado/:token` - Resultado de pago

**Total: 22 endpoints**

---

## 💳 Integración Transbank

### Configuración
El proyecto usa el SDK oficial de Transbank en ambiente de integración.

### Tarjetas de Prueba
- **Aprobada:** 4051885600446623
- **Rechazada:** 4051885600446624
- **CVV:** 123
- **Fecha:** Cualquier fecha futura

### Flujo de Pago
1. Usuario crea orden
2. Selecciona Transbank como método de pago
3. Se crea transacción con SDK
4. Redirección a Transbank
5. Usuario completa pago
6. Retorno a la aplicación
7. Confirmación y actualización de orden

---

## 🧪 Testing

### Datos de Prueba
El proyecto incluye datos de prueba pre-cargados:
- 12 productos
- 6 categorías
- 3 usuarios (admin, cliente, transbank)

### Scripts de Prueba
```bash
# Backend
cd backend
node test-transbank-flow.js  # Prueba flujo completo Transbank
node test-login.js            # Prueba login
node seed.js                  # Poblar BD con datos
```

---

## 📁 Estructura del Proyecto

```
Technova_Tienda_Electronica_FullStack/
├── backend/
│   ├── src/
│   │   ├── controllers/     # Lógica de negocio
│   │   ├── routes/          # Definición de rutas
│   │   ├── middleware/      # Middlewares (auth, etc.)
│   │   ├── db/             # Base de datos
│   │   └── utils/          # Utilidades (Transbank, etc.)
│   ├── server.js           # Servidor principal
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/     # Componentes React
│   │   ├── pages/         # Páginas
│   │   ├── contexts/      # Context API
│   │   ├── services/      # Servicios API
│   │   └── App.js
│   └── package.json
└── README_PRINCIPAL.md    # Este archivo
```

---

## 🔐 Seguridad

- ✅ Contraseñas encriptadas con bcrypt (12 salt rounds)
- ✅ JWT para autenticación
- ✅ Validación de inputs
- ✅ CORS configurado
- ✅ Middleware de autorización por roles

---

## ✅ Estado del Proyecto

- ✅ **Backend:** Completo y funcional
- ✅ **Frontend:** Completo y funcional
- ✅ **Base de Datos:** Estructura completa
- ✅ **Autenticación:** Implementada
- ✅ **Transbank:** Integrado con SDK oficial
- ✅ **Documentación:** Completa
- ✅ **Testing:** Datos de prueba disponibles

---

## 👨‍💻 Desarrollo

### Agregar Nueva Funcionalidad
1. Crear controlador en `backend/src/controllers/`
2. Crear rutas en `backend/src/routes/`
3. Importar en `backend/server.js`
4. Crear servicio en `frontend/src/services/api.js`
5. Crear componente/página en `frontend/src/`

### Variables de Entorno
Ver archivos `.env.example` o documentación en `backend/README.md`

---

## 📝 Licencia

MIT License

---

## 👥 Autores

Technova Team

---

## 📞 Soporte

Para problemas o preguntas, revisar la documentación en:
- `VERIFICACION_PROYECTO_COMPLETA.md`
- `backend/README.md`
- `frontend/README.md`

---

**Versión:** 1.0.0  
**Última actualización:** 2024

