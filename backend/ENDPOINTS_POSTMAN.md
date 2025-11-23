# Technova - Colección de Endpoints

Este documento contiene 15 endpoints preparados para usarse con Postman (o para ejecutarse manualmente). La colección correspondiente `postman_collection_technova.json` está incluida en esta carpeta.

Variables útiles (Postman):
- `{{baseUrl}}` = `http://localhost:5000/api`
- `{{authToken}}` = (rellenar tras login)
- `{{usuarioId}}`, `{{productoId}}`, `{{categoriaId}}`, `{{ordenId}}`, `{{transbankToken}}` (se rellenan durante pruebas)

Notas:
- Las rutas que requieren autenticación deben incluir el header `Authorization: Bearer {{authToken}}`.
- Los ejemplos de respuesta están basados en las respuestas que devuelve la API definida en `backend/src/controllers`.

---

## 1) POST /api/usuarios/login
- Descripción: Inicia sesión y devuelve JWT.
- Headers: `Content-Type: application/json`
- Body (JSON):

```json
{
  "email": "test@transbank.cl",
  "contrasena": "Test123!"
}
```

- Respuesta (200):

```json
{
  "success": true,
  "message": "Login exitoso",
  "data": {
    "token": "<JWT_TOKEN>",
    "usuario": {
      "id": "<usuarioId>",
      "nombre": "Test Transbank",
      "email": "test@transbank.cl",
      "rol": "cliente"
    }
  }
}
```

---

## 2) POST /api/usuarios/registro
- Descripción: Crea un nuevo usuario.
- Body (JSON):

```json
{
  "nombre": "Test Transbank",
  "email": "test@transbank.cl",
  "contrasena": "Test123!",
  "telefono": "+56912345678",
  "direccion": "Av. Test 123"
}
```

- Respuesta (201):

```json
{
  "success": true,
  "message": "Usuario registrado exitosamente",
  "data": {
    "id": "<usuarioId>",
    "nombre": "Test Transbank",
    "email": "test@transbank.cl",
    "rol": "cliente"
  }
}
```

---

## 3) GET /api/usuarios/perfil
- Descripción: Devuelve el perfil del usuario autenticado.
- Headers: `Authorization: Bearer {{authToken}}`
- Respuesta (200):

```json
{
  "success": true,
  "data": {
    "id": "<usuarioId>",
    "nombre": "Test Transbank",
    "email": "test@transbank.cl",
    "telefono": "+56912345678",
    "direccion": "Av. Test 123"
  }
}
```

---

## 4) GET /api/productos
- Descripción: Lista productos.
- Query params opcionales: `categoria_id`, `busqueda`, `pagina`, `limite`
- Respuesta (200):

```json
{
  "success": true,
  "total": 10,
  "pagina": 1,
  "limite": 12,
  "data": [
    { "id": "<productoId>", "nombre": "Producto de Ejemplo", "precio": 99999 }
  ]
}
```

---

## 5) GET /api/productos/:id
- Descripción: Obtener detalle de un producto.
- Respuesta (200):

```json
{
  "success": true,
  "data": {
    "id": "<productoId>",
    "nombre": "Producto de Ejemplo",
    "descripcion": "Descripción...",
    "precio": 99999,
    "stock": 10,
    "categoria_id": "<categoriaId>
  }
}
```

---

## 6) POST /api/productos (admin)
- Descripción: Crear producto (requiere admin).
- Headers: `Authorization: Bearer {{authToken}}`
- Body:

```json
{
  "nombre": "Nuevo Producto",
  "descripcion": "Descripción",
  "precio": 19999,
  "stock": 5,
  "categoria_id": "{{categoriaId}}",
  "imagen_url": "https://..."
}
```

- Respuesta (201):

```json
{
  "success": true,
  "message": "Producto creado exitosamente",
  "data": { "id": "<productoId>", "nombre": "Nuevo Producto" }
}
```

---

## 7) GET /api/categorias
- Descripción: Lista categorías.
- Respuesta (200):

```json
{
  "success": true,
  "total": 3,
  "data": [ { "id": "<categoriaId>", "nombre": "Categoría A" } ]
}
```

---

## 8) GET /api/categorias/:id
- Descripción: Obtener categoría y productos relacionados.
- Respuesta (200):

```json
{
  "success": true,
  "data": {
    "id": "<categoriaId>",
    "nombre": "Categoría A",
    "productos": [ { "id": "<productoId>", "nombre": "Producto A", "precio": 99999 } ]
  }
}
```

---

## 9) POST /api/categorias (admin)
- Descripción: Crear categoría (requiere admin).
- Headers: `Authorization: Bearer {{authToken}}`
- Body:

```json
{ "nombre": "Nueva Categoría", "descripcion": "..." }
```

- Respuesta (201):

```json
{ "success": true, "message": "Categoría creada exitosamente", "data": { "id": "<categoriaId>", "nombre": "Nueva Categoría" } }
```

---

## 10) POST /api/ordenes
- Descripción: Crear una orden (usuario autenticado).
- Headers: `Authorization: Bearer {{authToken}}`
- Body ejemplo:

```json
{
  "items": [{ "producto_id": "<productoId>", "cantidad": 1, "precio_unitario": 99999 }],
  "total": 99999,
  "direccion_envio": "Av. Test 123, Santiago",
  "metodo_pago": "transbank"
}
```

- Respuesta (201):

```json
{
  "success": true,
  "message": "Orden creada exitosamente",
  "data": {
    "id": "<ordenId>",
    "usuario_id": "<usuarioId>",
    "total": 99999,
    "estado": "pendiente_pago"
  }
}
```

---

## 11) POST /api/ordenes/pagar/crear
- Descripción: Crear transacción Transbank para una orden.
- Headers: `Authorization: Bearer {{authToken}}`
- Body:

```json
{ "ordenId": "{{ordenId}}", "monto": 99999, "metodoPago": "transbank" }
```

- Respuesta (200):

```json
{
  "success": true,
  "message": "Transacción creada exitosamente",
  "data": { "url": "https://webpay...token_ws=...", "token": "{{transbankToken}}", "ordenId": "{{ordenId}}" }
}
```

---

## 12) POST /api/ordenes/pagar/confirmar
- Descripción: Confirmar pago Transbank (requiere autenticación).
- Headers: `Authorization: Bearer {{authToken}}`
- Body:

```json
{ "token": "{{transbankToken}}" }
```

- Respuesta (200):

```json
{
  "success": true,
  "message": "Pago confirmado",
  "data": {
    "ordenId": "{{ordenId}}",
    "estado": "pagado",
    "total": 99999,
    "transactionCode": "123456"
  }
}
```

---

## 13) GET /api/ordenes/pagar/resultado/:token
- Descripción: Obtener resultado público de una transacción.
- Respuesta (200):

```json
{
  "success": true,
  "data": {
    "ordenId": "{{ordenId}}",
    "estado": "pagado",
    "total": 99999,
    "transactionCode": "123456",
    "response": { "responseCode": 0 }
  }
}
```

---

## 14) GET /api/ordenes
- Descripción: Listar órdenes del usuario autenticado (o todas si admin).
- Headers: `Authorization: Bearer {{authToken}}`
- Respuesta (200):

```json
{ "success": true, "total": 1, "data": [ { "id": "{{ordenId}}", "total": 99999 } ] }
```

---

## 15) GET /api/ordenes/:id
- Descripción: Obtener detalle de una orden (requiere auth).
- Headers: `Authorization: Bearer {{authToken}}`
- Respuesta (200):

```json
{ "success": true, "data": { "id": "{{ordenId}}", "total": 99999, "estado": "pagado" } }
```

---

## Cómo importar la colección en Postman
1. Abre Postman → Import → Upload Files → selecciona `postman_collection_technova.json`.
2. En la colección, configura la variable `baseUrl` a `http://localhost:5000/api` y deja `authToken` vacío.
3. Ejecuta `POST /api/usuarios/login` con las credenciales de prueba; copia el `data.token` en `authToken` y las demás variables que necesites.

---

Si quieres, puedo ejecutar una importación de la colección y correr un runner con los requests básicos para validar automáticamente. ¿Lo hago por ti?