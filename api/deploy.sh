#!/bin/bash

echo "🚀 Desplegando Campaigns Blog API en AWS EC2..."

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Función para mostrar errores
error() {
    echo -e "${RED}❌ Error: $1${NC}"
    exit 1
}

# Función para mostrar éxito
success() {
    echo -e "${GREEN}✅ $1${NC}"
}

# Función para mostrar información
info() {
    echo -e "${YELLOW}ℹ️  $1${NC}"
}

# Verificar que estamos en el directorio correcto
if [ ! -f "package.json" ]; then
    error "No se encontró package.json. Ejecuta este script desde el directorio api/"
fi

info "Actualizando sistema..."
sudo apt update && sudo apt upgrade -y || error "Error actualizando sistema"

info "Instalando Node.js 18..."
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash - || error "Error instalando Node.js"
sudo apt-get install -y nodejs || error "Error instalando Node.js"

info "Instalando PM2 globalmente..."
sudo npm install -g pm2 || error "Error instalando PM2"

info "Instalando dependencias de producción..."
npm install --production || error "Error instalando dependencias"

info "Creando directorio de logs..."
mkdir -p logs || error "Error creando directorio de logs"

info "Creando directorio de uploads..."
sudo mkdir -p /var/www/uploads || error "Error creando directorio de uploads"
sudo chown -R $USER:$USER /var/www/uploads || error "Error configurando permisos"

info "Configurando variables de entorno..."
if [ ! -f ".env" ]; then
    error "Archivo .env no encontrado. Copia env.production a .env y configura las variables"
fi

info "Ejecutando migraciones de Prisma..."
npx prisma migrate deploy || error "Error ejecutando migraciones"

info "Generando cliente Prisma..."
npx prisma generate || error "Error generando cliente Prisma"

info "Iniciando aplicación con PM2..."
pm2 start ecosystem.config.js || error "Error iniciando aplicación"

info "Configurando PM2 para inicio automático..."
pm2 save || error "Error guardando configuración PM2"
pm2 startup || error "Error configurando inicio automático"

success "¡Aplicación desplegada exitosamente!"
info "Comandos útiles:"
echo "  pm2 status     - Ver estado de la aplicación"
echo "  pm2 logs       - Ver logs en tiempo real"
echo "  pm2 restart    - Reiniciar aplicación"
echo "  pm2 stop       - Detener aplicación"

info "Próximos pasos:"
echo "  1. Configurar Nginx como proxy reverso"
echo "  2. Configurar SSL con Let's Encrypt"
echo "  3. Configurar dominio en Route 53"
echo "  4. Desplegar frontend en Vercel"
