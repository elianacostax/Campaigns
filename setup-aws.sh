#!/bin/bash

echo "🚀 Configurando proyecto para AWS..."

# 1. Crear estructura de directorios
echo "📁 Creando estructura de directorios..."
mkdir -p aws-deployment/{ec2,rds,s3,cloudfront}

# 2. Preparar Backend para EC2
echo "📦 Preparando backend para EC2..."
cd api

# Crear package.json optimizado para producción
cat > package.json << 'EOF'
{
  "name": "campaigns-blog-api",
  "version": "1.0.0",
  "description": "API para el blog de campañas de ciberseguridad",
  "main": "src/server.js",
  "scripts": {
    "start": "node src/server.js",
    "dev": "nodemon src/server.js",
    "build": "echo 'No build step required for Node.js'",
    "seed": "node src/seed.js",
    "pm2:start": "pm2 start ecosystem.config.js",
    "pm2:stop": "pm2 stop ecosystem.config.js",
    "pm2:restart": "pm2 restart ecosystem.config.js"
  },
  "engines": {
    "node": ">=18.0.0"
  },
  "dependencies": {
    "express": "^4.18.2",
    "prisma": "^5.7.1",
    "@prisma/client": "^5.7.1",
    "bcrypt": "^5.1.1",
    "jsonwebtoken": "^9.0.2",
    "multer": "^1.4.5-lts.1",
    "helmet": "^7.1.0",
    "cors": "^2.8.5",
    "express-rate-limit": "^7.1.5",
    "express-validator": "^7.0.1",
    "dotenv": "^16.3.1",
    "pm2": "^5.3.0"
  },
  "keywords": [
    "api",
    "blog",
    "cybersecurity",
    "nodejs",
    "express",
    "prisma"
  ],
  "author": "Tu Nombre",
  "license": "MIT"
}
EOF

# Crear configuración PM2
cat > ecosystem.config.js << 'EOF'
module.exports = {
  apps: [{
    name: 'campaigns-api',
    script: 'src/server.js',
    instances: 1,
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 5000
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true
  }]
}
EOF

# Crear directorio de logs
mkdir -p logs

# Crear archivo .env.example para AWS
cat > .env.example << 'EOF'
# AWS Production Configuration
NODE_ENV=production
PORT=5000

# RDS PostgreSQL Database
DATABASE_URL=postgresql://username:password@your-rds-endpoint:5432/campaigns_db

# JWT Configuration
JWT_SECRET=tu_jwt_secret_super_seguro_aqui_cambiar_en_produccion
JWT_EXPIRES_IN=7d

# File Upload (S3 configuration)
MAX_FILE_SIZE=5242880
UPLOAD_PATH=/var/www/uploads

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=1000

# AWS S3 Configuration (opcional para archivos)
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_REGION=us-east-1
AWS_S3_BUCKET=your-bucket-name
EOF

echo "✅ Backend preparado para EC2"

# 3. Preparar Frontend para Vercel + CloudFront
echo "📦 Preparando frontend..."
cd ../client

# Crear archivo .env.example para AWS
cat > .env.example << 'EOF'
# AWS Production Configuration
VITE_API_URL=https://tu-dominio.com/api
EOF

# Crear vercel.json para configuración
cat > vercel.json << 'EOF'
{
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/static-build",
      "config": {
        "distDir": "dist"
      }
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "/index.html"
    }
  ],
  "env": {
    "VITE_API_URL": "@vite_api_url"
  }
}
EOF

echo "✅ Frontend preparado para Vercel"

# 4. Crear scripts de despliegue
echo "📝 Creando scripts de despliegue..."

# Script para EC2
cat > ../aws-deployment/ec2/deploy.sh << 'EOF'
#!/bin/bash

echo "🚀 Desplegando backend en EC2..."

# Actualizar sistema
sudo apt update && sudo apt upgrade -y

# Instalar Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Instalar PM2 globalmente
sudo npm install -g pm2

# Instalar dependencias
npm install --production

# Ejecutar migraciones de Prisma
npx prisma migrate deploy

# Crear directorio de uploads
sudo mkdir -p /var/www/uploads
sudo chown -R $USER:$USER /var/www/uploads

# Iniciar aplicación con PM2
pm2 start ecosystem.config.js
pm2 save
pm2 startup

echo "✅ Backend desplegado en EC2"
EOF

# Script para configurar Nginx
cat > ../aws-deployment/ec2/nginx.conf << 'EOF'
server {
    listen 80;
    server_name tu-dominio.com www.tu-dominio.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
EOF

# Script para configurar SSL con Let's Encrypt
cat > ../aws-deployment/ec2/ssl-setup.sh << 'EOF'
#!/bin/bash

echo "🔒 Configurando SSL con Let's Encrypt..."

# Instalar Certbot
sudo apt install certbot python3-certbot-nginx -y

# Obtener certificado SSL
sudo certbot --nginx -d tu-dominio.com -d www.tu-dominio.com

# Configurar renovación automática
sudo crontab -e
# Agregar: 0 12 * * * /usr/bin/certbot renew --quiet

echo "✅ SSL configurado"
EOF

echo "✅ Scripts de despliegue creados"

# 5. Crear documentación paso a paso
cat > ../aws-deployment/AWS-SETUP-GUIDE.md << 'EOF'
# 🚀 Guía de Despliegue en AWS - Paso a Paso

## 📋 Prerrequisitos
- Cuenta de AWS con capa gratuita activa
- Dominio registrado (opcional, puedes usar IP de EC2)
- Conocimientos básicos de AWS Console

## 🔧 Paso 1: Configurar RDS PostgreSQL

1. **Ir a RDS en AWS Console**
2. **Crear base de datos:**
   - Motor: PostgreSQL
   - Template: Free tier
   - DB instance identifier: campaigns-db
   - Master username: admin
   - Master password: [generar contraseña segura]
   - DB instance class: db.t3.micro
   - Storage: 20 GB
   - VPC: Default VPC
   - Subnet group: Default
   - Public access: Yes (para desarrollo)
   - Security group: Crear nueva
   - Database name: campaigns_db

3. **Configurar Security Group:**
   - Tipo: PostgreSQL
   - Puerto: 5432
   - Origen: Anywhere (0.0.0.0/0) - Solo para desarrollo

4. **Anotar el endpoint de la base de datos**

## 🔧 Paso 2: Configurar EC2

1. **Ir a EC2 en AWS Console**
2. **Lanzar instancia:**
   - AMI: Ubuntu Server 22.04 LTS
   - Instance type: t2.micro
   - Key pair: Crear nueva o usar existente
   - Security group: Crear nueva
   - Configurar Security Group:
     - SSH (22): Tu IP
     - HTTP (80): Anywhere
     - HTTPS (443): Anywhere
     - Custom TCP (5000): Anywhere

3. **Conectar a la instancia:**
   ```bash
   ssh -i tu-key.pem ubuntu@tu-ip-publica
   ```

4. **Subir código:**
   ```bash
   # Clonar repositorio
   git clone https://github.com/tu-usuario/tu-repo.git
   cd tu-repo/api
   
   # Ejecutar script de despliegue
   chmod +x aws-deployment/ec2/deploy.sh
   ./aws-deployment/ec2/deploy.sh
   ```

## 🔧 Paso 3: Configurar Nginx

1. **Instalar Nginx:**
   ```bash
   sudo apt install nginx -y
   ```

2. **Configurar sitio:**
   ```bash
   sudo cp aws-deployment/ec2/nginx.conf /etc/nginx/sites-available/campaigns
   sudo ln -s /etc/nginx/sites-available/campaigns /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx
   ```

## 🔧 Paso 4: Configurar SSL (Opcional)

1. **Ejecutar script SSL:**
   ```bash
   chmod +x aws-deployment/ec2/ssl-setup.sh
   ./aws-deployment/ec2/ssl-setup.sh
   ```

## 🔧 Paso 5: Desplegar Frontend en Vercel

1. **Conectar repositorio con Vercel**
2. **Configurar variables de entorno:**
   - VITE_API_URL: https://tu-dominio.com/api
3. **Deploy automático**

## 🔧 Paso 6: Configurar CloudFront (Opcional)

1. **Crear distribución CloudFront**
2. **Origin:** Tu dominio de Vercel
3. **Configurar caché para mejor rendimiento**

## 💰 Costos Estimados (Capa Gratuita)

- **EC2 t2.micro:** Gratis (750 horas/mes)
- **RDS db.t3.micro:** Gratis (750 horas/mes)
- **S3:** Gratis (5GB)
- **CloudFront:** Gratis (1TB transfer)
- **Route 53:** Gratis (1 año)

## 🔒 Seguridad

- Cambiar contraseñas por defecto
- Configurar Security Groups restrictivos
- Usar HTTPS en producción
- Configurar backup automático de RDS
- Monitorear logs de aplicación

## 📊 Monitoreo

- CloudWatch para métricas de EC2 y RDS
- PM2 para monitoreo de aplicación
- Logs de Nginx y aplicación
EOF

echo ""
echo "🎉 ¡Proyecto preparado para AWS!"
echo ""
echo "📋 Próximos pasos:"
echo "1. Revisar AWS-SETUP-GUIDE.md"
echo "2. Configurar RDS PostgreSQL"
echo "3. Configurar EC2"
echo "4. Desplegar backend"
echo "5. Desplegar frontend en Vercel"
echo "6. Configurar dominio y SSL"
echo ""
echo "💰 Costo estimado: $0/mes (capa gratuita)"
echo "⏱️ Tiempo estimado: 2-3 horas"
