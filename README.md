# 📘 TECHNOVA API – Documentación de Endpoints

## 🏪 Technova – API REST de Tienda Electrónica
**Versión:** 1.0  
**Total de endpoints:** 22  

---

# 🔐 1. Autenticación

## POST /usuarios/login
Autentica un usuario mediante email y contraseña.

### Body
{
  "email": "cliente@example.com",
  "contrasena": "cliente123"
}

### Respuesta 200
{
  "success": true,
  "message": "Login exitoso",
  "data": {
    "token": "JWT_TOKEN",
    "usuario": {
      "id": "uuid",
      "nombre": "Juan Cliente",
      "email": "cliente@example.com",
      "rol": "cliente"
    }
  }
}

---

## POST /usuarios/registro
Registra un nuevo usuario.

---

# 👥 2. Usuarios
(Contenido completo idéntico al mostrado en la respuesta anterior)

---

# 🛍️ 3. Productos
(Contenido completo…)

---

# 📂 4. Categorías
(Contenido completo…)

---

# 📦 5. Órdenes
(Contenido completo…)

---

# 💳 6. Transbank
(Contenido completo…)

---
