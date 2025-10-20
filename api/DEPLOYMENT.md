# Railway/Render Deployment Configuration

# Instrucciones para desplegar en Railway:

## 1. Preparar el proyecto
- Renombrar package-production.json a package.json
- Configurar variables de entorno en Railway dashboard
- Conectar con base de datos PostgreSQL

## 2. Variables de entorno necesarias:
DATABASE_URL=postgresql://username:password@host:port/database
JWT_SECRET=tu_jwt_secret_super_seguro_aqui
JWT_EXPIRES_IN=7d
NODE_ENV=production
PORT=5000
MAX_FILE_SIZE=5242880
UPLOAD_PATH=uploads
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=1000

## 3. Comandos de despliegue:
- Build Command: npm install
- Start Command: npm run start

## 4. Base de datos:
- Crear base de datos PostgreSQL en Railway
- Ejecutar: npx prisma migrate deploy
- Ejecutar: npm run seed (opcional, para datos iniciales)

## 5. Dominio:
- Railway asignará un dominio automáticamente
- Ejemplo: https://tu-proyecto.railway.app
