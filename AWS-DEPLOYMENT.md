# AWS Deployment Configuration

## Servicios AWS utilizados (Capa Gratuita):

### 1. EC2 (Backend)
- Instancia: t2.micro (750 horas/mes gratis por 12 meses)
- OS: Ubuntu 22.04 LTS
- Puerto: 5000

### 2. RDS PostgreSQL (Base de datos)
- Instancia: db.t3.micro (750 horas/mes gratis por 12 meses)
- Almacenamiento: 20GB gratis
- Backup: 7 días gratis

### 3. S3 (Almacenamiento de archivos)
- 5GB de almacenamiento gratis
- 20,000 requests GET gratis
- 2,000 requests PUT gratis

### 4. CloudFront (CDN)
- 1TB de transferencia de datos gratis
- 10,000,000 requests HTTP gratis

### 5. Route 53 (DNS)
- Hosted zone gratis por 1 año
- 1 millón de queries gratis

## Variables de entorno para AWS:

### Backend (.env):
```
NODE_ENV=production
PORT=5000
DATABASE_URL=postgresql://username:password@rds-endpoint:5432/campaigns_db
JWT_SECRET=tu_jwt_secret_super_seguro_aqui
JWT_EXPIRES_IN=7d
MAX_FILE_SIZE=5242880
UPLOAD_PATH=/var/www/uploads
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=1000
```

### Frontend (.env):
```
VITE_API_URL=https://tu-dominio.com/api
```
