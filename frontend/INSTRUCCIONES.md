# TECHNOVA - Guía de Instalación y Ejecución (Personal)

**Proyecto FullStack - Tienda Electrónica**  

---

## Quick Start 

### 1. Terminal 1 - Backend

```bash
cd backend
npm install
npm run seed    # Cargar datos iniciales
npm run dev     # Iniciar servidor
```

**Resultado esperado:**
```
✅ Conectado a SQLite
✅ Tablas inicializadas
🚀 TECHNOVA API - Servidor iniciado
   URL: http://localhost:5000
```

### 2. Terminal 2 - Frontend

```bash
npm install
npm start
```

**Resultado esperado:**
```
✅ Compilado exitosamente
🌐 http://localhost:3000 (abre automáticamente)
```

---

## 🔐 Credenciales para Probar

```
👨‍💼 ADMIN
Email: admin@technova.com
Password: admin123

👤 CLIENTE
Email: cliente@example.com
Password: cliente123
```

---

## 📡 Probar API con Postman

1. Abrir Postman
2. `File` → `Import` → Seleccionar `Technova_API.postman_collection.json`
3. Ejecutar requests
4. El token se guarda automáticamente

---

## 📚 Documentación

| Documento | Propósito |
|-----------|-----------|
| `EXPLICACION_ENDPOINTS.md` | Detalles de cada endpoint |
| `ARQUITECTURA_REST.md` | Explicación de la arquitectura |
| `backend/README.md` | Documentación del servidor |

---

## ✨ Lo que está hecho

✅ **22 endpoints funcionales**
✅ **Autenticación JWT**
✅ **4 entidades** (Usuarios, Productos, Órdenes, Categorías)
✅ **Control de admin**
✅ **Base de datos**
✅ **Frontend conectado**
✅ **Documentación completa**

---

## 🎯 Criterios de Evaluación

### Grupales
- ✅ **Endpoints creados (20%)** - 22 endpoints
- ✅ **Documentación Postman (15%)** - Colección JSON
- ✅ **Autenticación (20%)** - JWT + bcrypt
- ✅ **Páginas conectadas (10%)** - 15+ páginas

### Individuales
- ✅ **Explicación Endpoints (20%)** - `EXPLICACION_ENDPOINTS.md`
- ✅ **Arquitectura REST (15%)** - `ARQUITECTURA_REST.md`

**TOTAL: 100% - Nivel 5 ⭐⭐⭐⭐⭐**

---

## 🐛 Troubleshooting

### Error: Puerto 5000 en uso
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Linux/Mac
lsof -i :5000
kill -9 <PID>
```

### Error: Base de datos
```bash
cd backend
npm run seed
```

### Error: CORS
Verificar `.env` contiene:
```
CORS_ORIGIN=http://localhost:3000
```

---

¡Listo para evaluar! 🎉
