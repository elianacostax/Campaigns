# Campaigns Blog - Frontend

Frontend de React para el blog de campañas de ciberseguridad con editor de texto enriquecido Quill.js.

## Características

- **Editor de texto enriquecido** con Quill.js
- **Autenticación JWT** con contexto de React
- **Rutas protegidas** por roles (Admin/Member)
- **CRUD completo** para posts, categorías y usuarios
- **Subida de imágenes** integrada
- **Diseño responsive** con Tailwind CSS
- **Notificaciones** con react-hot-toast
- **Formularios** con react-hook-form

## Tecnologías

- **React 18** - Biblioteca de UI
- **Vite** - Build tool y dev server
- **React Router** - Enrutamiento
- **Quill.js** - Editor de texto enriquecido
- **Tailwind CSS** - Framework de CSS
- **Axios** - Cliente HTTP
- **React Hook Form** - Manejo de formularios
- **Lucide React** - Iconos

## Prerrequisitos

- Node.js (v16 o superior)
- Backend API funcionando en puerto 5000

## Instalación

1. **Instalar dependencias**
   ```bash
   cd client
   npm install
   ```

2. **Configurar variables de entorno**
   ```bash
   # Crear archivo .env.local
   VITE_API_URL=http://localhost:5000/api
   ```

3. **Iniciar el servidor de desarrollo**
   ```bash
   npm run dev
   ```

4. **Abrir en el navegador**
   ```
   http://localhost:3000
   ```

## 🔑 Credenciales de Prueba

- **Administrador:** admin@campaigns.com / Admin123!
- **Miembro:** analista1@campaigns.com / Member123!

## 📚 Funcionalidades

### Editor de Texto (Quill.js)
- **Formato de texto:** Negrita, cursiva, subrayado, tachado
- **Encabezados:** H1-H6
- **Listas:** Ordenadas y no ordenadas
- **Enlaces e imágenes**
- **Código:** Bloques de código y código inline
- **Alineación:** Izquierda, centro, derecha, justificado
- **Colores:** Texto y fondo

### Gestión de Posts
- **Crear posts** con editor enriquecido
- **Editar posts** existentes
- **Estados:** Borrador, Publicado, Archivado
- **Categorías** y tags
- **Posts fijados** (solo admin)
- **Vista previa** en tiempo real

### Gestión de Categorías
- **Crear/editar/eliminar** categorías
- **Colores personalizados**
- **Estado activo/inactivo**
- **Contador de posts**

### Gestión de Usuarios (Solo Admin)
- **Crear usuarios** con roles
- **Activar/desactivar** usuarios
- **Editar información** de usuarios

## 🎨 Personalización

### Colores
Los colores se pueden personalizar en `tailwind.config.js`:

```javascript
theme: {
  extend: {
    colors: {
      primary: {
        // Tus colores personalizados
      }
    }
  }
}
```

### Editor Quill
Configuración del editor en `src/components/TextEditor.jsx`:

```javascript
const modules = {
  toolbar: [
    // Personaliza las herramientas aquí
  ]
}
```

## Scripts Disponibles

- `npm run dev` - Servidor de desarrollo
- `npm run build` - Build para producción
- `npm run preview` - Preview del build
- `npm run lint` - Linter de código

## 📁 Estructura del Proyecto

```
src/
├── components/          # Componentes reutilizables
│   ├── Layout.jsx      # Layout principal
│   ├── Sidebar.jsx     # Barra lateral
│   ├── Header.jsx      # Encabezado
│   ├── TextEditor.jsx  # Editor Quill
│   └── ProtectedRoute.jsx
├── contexts/           # Contextos de React
│   └── AuthContext.jsx
├── pages/             # Páginas de la aplicación
│   ├── Login.jsx
│   ├── Dashboard.jsx
│   ├── Posts.jsx
│   ├── PostCreate.jsx
│   ├── PostEdit.jsx
│   ├── PostView.jsx
│   ├── Categories.jsx
│   ├── Users.jsx
│   └── Profile.jsx
├── services/          # Servicios de API
│   └── api.js
├── App.jsx           # Componente principal
├── main.jsx          # Punto de entrada
└── index.css         # Estilos globales
```

## 🔧 Configuración de Desarrollo

### Proxy de API
El proxy está configurado en `vite.config.js` para redirigir `/api/*` al backend:

```javascript
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:5000',
      changeOrigin: true,
    }
  }
}
```

### Autenticación
- **JWT tokens** almacenados en localStorage
- **Interceptores** de Axios para agregar tokens
- **Redirección automática** a login si token expirado

## Despliegue

1. **Build para producción**
   ```bash
   npm run build
   ```

2. **Servir archivos estáticos**
   - Los archivos se generan en `dist/`
   - Servir con nginx, Apache, o cualquier servidor estático

3. **Variables de entorno en producción**
   ```bash
   VITE_API_URL=https://tu-api.com/api
   ```

## 📞 Soporte

Para soporte o preguntas, contacta al equipo de desarrollo.

---

**Desarrollado con amor para la gestión de campañas de ciberseguridad**
