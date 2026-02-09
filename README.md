# 🚀 Dispositivos IoT - CRUD Web App

Aplicación web moderna desarrollada con **JavaScript Vanilla**, **Async/Await**, **Fetch API** y **Bootstrap 5** que permite realizar operaciones **CRUD (Create, Read, Update, Delete)** sobre una API REST alojada en MockAPI.

---

## 🌐 API utilizada

---

## 🛠 Tecnologías utilizadas

- HTML5
- CSS3
- Bootstrap 5
- JavaScript Vanilla
- Async/Await
- Fetch API
- MockAPI (Backend REST simulado)

---

## 📂 Estructura del Proyecto

---

## ⚙️ Funcionalidades

✔ Crear dispositivos  
✔ Listar dispositivos  
✔ Editar dispositivos  
✔ Eliminar dispositivos  
✔ Eliminar todos los registros  
✔ Filtro por dirección  
✔ Búsqueda dinámica  
✔ Generador automático de registros de ejemplo  
✔ Interfaz moderna con Bootstrap  
✔ Manejo de estados (loading, empty, status)  
✔ Notificaciones visuales (Toast)  

---

## 📡 Modelo de Datos

Cada dispositivo contiene los siguientes campos:

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | string | Identificador único |
| deviceName | string | Nombre del dispositivo |
| direccionCode | number | Código numérico de dirección |
| direccionText | string | Dirección en texto |
| dateTime | string | Fecha y hora |
| ipClient | string | IP del cliente |

---

## 🧭 Catálogo de Direcciones

| Código | Dirección |
|--------|-----------|
| 1 | Adelante |
| 2 | Detener |
| 3 | Atras |
| 4 | Vuelta Derecha adelante |
| 5 | Vuelta Izquierda adelante |
| 6 | Vuelta derecha atras |
| 7 | Vuelta Izquierda atras |
| 8 | Giro 90° derecha |
| 9 | Giro 90° izquierda |

---

## ▶ Cómo ejecutar el proyecto

### Opción recomendada (VS Code)

1. Instalar extensión **Live Server**
2. Abrir la carpeta del proyecto
3. Click derecho en `index.html`
4. Seleccionar **Open with Live Server**

Se abrirá en:

---

## 🔄 Flujo CRUD implementado

La aplicación utiliza `Async/Await` y `Fetch` para consumir la API:

- `GET` → Obtener dispositivos
- `POST` → Crear dispositivo
- `PUT` → Actualizar dispositivo
- `DELETE` → Eliminar dispositivo

Ejemplo de petición:

```javascript
const res = await fetch(API_BASE, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(payload)
});