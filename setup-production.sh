#!/bin/bash

echo "🚀 Configurando proyecto para despliegue en producción..."

# 1. Preparar Backend
echo "📦 Preparando backend..."
cd api

# Crear package.json para producción
cp package-production.json package.json

# Instalar dependencias de producción
npm install --production

echo "✅ Backend preparado"

# 2. Preparar Frontend
echo "📦 Preparando frontend..."
cd ../client

# Instalar dependencias
npm install

# Crear build de producción
npm run build

echo "✅ Frontend preparado"

# 3. Crear archivos de configuración
echo "📝 Creando archivos de configuración..."

# Backend .env.example
cat > ../api/.env.example << EOF
# Configuración de Producción
NODE_ENV=production
PORT=5000

# Base de datos PostgreSQL
DATABASE_URL=postgresql://username:password@host:port/database

# JWT Configuration
JWT_SECRET=tu_jwt_secret_super_seguro_aqui_cambiar_en_produccion
JWT_EXPIRES_IN=7d

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_PATH=uploads

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=1000
EOF

# Frontend .env.example
cat > ../client/.env.example << EOF
# API URL para producción
VITE_API_URL=https://tu-backend-url.railway.app/api
EOF

echo "✅ Archivos de configuración creados"

echo ""
echo "🎉 ¡Proyecto listo para despliegue!"
echo ""
echo "📋 Próximos pasos:"
echo "1. Subir código a GitHub"
echo "2. Desplegar backend en Railway/Render"
echo "3. Desplegar frontend en Vercel"
echo "4. Configurar variables de entorno"
echo "5. Configurar base de datos PostgreSQL"
echo ""
echo "📖 Ver archivos DEPLOYMENT.md para instrucciones detalladas"
