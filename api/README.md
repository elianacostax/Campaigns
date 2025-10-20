# Campaigns Blog API

API backend para el blog de campañas de ciberseguridad con sistema de roles (Administrador y Miembro).

## Características

- **Autenticación segura** con JWT y bcrypt
- **Sistema de roles** (Administrador y Miembro)
- **CRUD completo** para usuarios, posts y categorías
- **Subida de imágenes** con multer
- **Validación de datos** con express-validator
- **Manejo de errores** robusto
- **Seguridad avanzada** con helmet, cors y rate limiting
- **Base de datos** PostgreSQL con Prisma ORM
- **Documentación** completa de la API

## Tecnologías

- **Node.js** - Runtime de JavaScript
- **Express.js** - Framework web
- **PostgreSQL** - Base de datos
- **Prisma** - ORM
- **JWT** - Autenticación
- **bcryptjs** - Encriptación de contraseñas
- **Multer** - Subida de archivos
- **express-validator** - Validación de datos

## Prerrequisitos

- Node.js (v16 o superior)
- PostgreSQL (v12 o superior)
- npm o yarn

## 🔧 Instalación

1. **Clonar el repositorio**
   ```bash
   git clone <repository-url>
   cd api
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno**
   ```bash
   cp env.example .env
   ```
   
   Editar el archivo `.env` con tus configuraciones:
   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/campaigns_blog?schema=public"
   JWT_SECRET="tu-clave-secreta-super-segura"
   JWT_EXPIRES_IN="7d"
   PORT=5000
   NODE_ENV="development"
   ```

4. **Configurar la base de datos**
   ```bash
   # Generar cliente de Prisma
   npm run db:generate
   
   # Aplicar migraciones
   npm run db:push
   
   # Poblar con datos iniciales
   npm run db:seed
   ```

5. **Iniciar el servidor**
   ```bash
   # Desarrollo
   npm run dev
   
   # Producción
   npm start
   ```

## 📚 Uso de la API

### Autenticación

#### Registrar usuario (Solo Admin)
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "usuario@ejemplo.com",
  "username": "usuario",
  "password": "Password123!",
  "firstName": "Nombre",
  "lastName": "Apellido",
  "role": "MEMBER"
}
```

#### Iniciar sesión
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@campaigns.com",
  "password": "Admin123!"
}
```

#### Obtener perfil
```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Posts

#### Obtener posts
```http
GET /api/posts?page=1&limit=10&status=PUBLISHED&category=category-id
```

#### Crear post
```http
POST /api/posts
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Título del post",
  "content": "Contenido del post...",
  "excerpt": "Resumen del post",
  "status": "DRAFT",
  "categoryId": "category-id",
  "tags": ["tag1", "tag2"]
}
```

#### Actualizar post
```http
PUT /api/posts/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Nuevo título",
  "status": "PUBLISHED"
}
```

### Categorías

#### Obtener categorías
```http
GET /api/categories
```

#### Crear categoría (Solo Admin)
```http
POST /api/categories
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Nueva Categoría",
  "description": "Descripción de la categoría",
  "color": "#FF5733"
}
```

### Subida de archivos

#### Subir imagen
```http
POST /api/upload/image
Authorization: Bearer <token>
Content-Type: multipart/form-data

image: <archivo>
```

#### Subir múltiples imágenes
```http
POST /api/upload/images
Authorization: Bearer <token>
Content-Type: multipart/form-data

images: <archivos>
```

## 🔐 Seguridad

- **Autenticación JWT** con tokens de acceso y refresh
- **Encriptación de contraseñas** con bcrypt (12 salt rounds)
- **Validación de entrada** exhaustiva
- **Rate limiting** para prevenir ataques de fuerza bruta
- **Headers de seguridad** con helmet
- **CORS** configurado apropiadamente
- **Sanitización** de datos de entrada

## Estructura de la Base de Datos

### Usuarios
- `id` - Identificador único
- `email` - Email único
- `username` - Nombre de usuario único
- `password` - Contraseña encriptada
- `firstName` - Nombre
- `lastName` - Apellido
- `role` - Rol (ADMIN, MEMBER)
- `isActive` - Estado activo/inactivo

### Posts
- `id` - Identificador único
- `title` - Título
- `slug` - URL amigable única
- `content` - Contenido del post
- `excerpt` - Resumen
- `status` - Estado (DRAFT, PUBLISHED, ARCHIVED)
- `featuredImage` - Imagen destacada
- `images` - Array de imágenes
- `tags` - Array de tags
- `isPinned` - Post fijado
- `viewCount` - Contador de vistas

### Categorías
- `id` - Identificador único
- `name` - Nombre único
- `description` - Descripción
- `color` - Color hexadecimal
- `isActive` - Estado activo/inactivo

## Scripts Disponibles

- `npm start` - Iniciar servidor en producción
- `npm run dev` - Iniciar servidor en desarrollo con nodemon
- `npm run db:generate` - Generar cliente de Prisma
- `npm run db:push` - Aplicar cambios al esquema de la base de datos
- `npm run db:migrate` - Crear y aplicar migraciones
- `npm run db:seed` - Poblar la base de datos con datos iniciales

## Notas de Desarrollo

- El servidor se ejecuta en el puerto 5000 por defecto
- Los archivos subidos se guardan en la carpeta `uploads/`
- Los logs se muestran en consola en modo desarrollo
- La base de datos se conecta automáticamente al iniciar

## 🔧 Configuración de Producción

Para producción, asegúrate de:

1. Cambiar `JWT_SECRET` por una clave segura y única
2. Configurar `NODE_ENV=production`
3. Usar una base de datos PostgreSQL en producción
4. Configurar CORS para tu dominio frontend
5. Implementar logs de producción
6. Configurar backup de la base de datos

## 📞 Soporte

Para soporte o preguntas, contacta al equipo de desarrollo.

---

**Desarrollado con amor para la gestión de campañas de ciberseguridad**
