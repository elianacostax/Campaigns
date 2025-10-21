# 🚀 GUÍA DE CONFIGURACIÓN PARA AWS - PASO A PASO

## 📋 INFORMACIÓN QUE NECESITAS DE AWS:

### RDS PostgreSQL:
- **Endpoint:** `campaigns-bd.cl2eo8u2ol1u.us-east-2.rds.amazonaws.com`
- **Puerto:** `5432`
- **Base de datos:** `campaigns-bd`
- **Usuario:** `campaigns_user`
- **Contraseña:** `L9!xT7#vQ2$nK5pZ`

### EC2:
- **IP Pública:** `3.138.126.87`
- **Usuario:** `ubuntu`
- **Key Pair:** `keysapp.pem`

---

## 🔧 PASO 1: CONFIGURAR VARIABLES DE ENTORNO

### En tu máquina local:
```bash
cd api
cp env.production .env
```

### Editar .env con tus datos de AWS:
```bash
# Reemplazar con tus datos reales
DATABASE_URL=postgresql://campaigns_user:L9!xT7%23vQ2%24nK5pZ@campaigns-bd.cl2eo8u2ol1u.us-east-2.rds.amazonaws.com:5432/campaigns-db
JWT_SECRET=tu_jwt_secret_super_seguro_aqui_cambiar_en_produccion_123456789
CORS_ORIGIN=https://tu-dominio-frontend.vercel.app
```

---

## 🔧 PASO 2: SUBIR CÓDIGO A EC2

### Opción A: Usando Git (Recomendado)
```bash
# En tu EC2
git clone https://github.com/tu-usuario/tu-repo.git
cd tu-repo/api
```

### Opción B: Usando SCP
```bash
# Desde tu máquina local
scp -i tu-key.pem -r api/ ubuntu@TU_IP_PUBLICA:/home/ubuntu/
```

---

## 🔧 PASO 3: CONFIGURAR Y DESPLEGAR

### En tu EC2:
```bash
cd api

# Hacer ejecutable el script
chmod +x deploy.sh

# Ejecutar despliegue
./deploy.sh
```

---

## 🔧 PASO 4: CONFIGURAR NGINX

### Instalar Nginx:
```bash
sudo apt install nginx -y
```

### Configurar sitio:
```bash
sudo cp nginx.conf /etc/nginx/sites-available/campaigns
sudo ln -s /etc/nginx/sites-available/campaigns /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx
```

---

## 🔧 PASO 5: CONFIGURAR SSL (Opcional)

### Instalar Certbot:
```bash
sudo apt install certbot python3-certbot-nginx -y
```

### Obtener certificado SSL:
```bash
sudo certbot --nginx -d tu-dominio.com -d www.tu-dominio.com
```

---

## 🔧 PASO 6: CONFIGURAR FRONTEND

### En Vercel:
1. **Conectar repositorio**
2. **Configurar variables de entorno:**
   - `VITE_API_URL`: `https://tu-dominio-backend.com/api`
3. **Deploy**

---

## 🔧 PASO 7: CONFIGURAR DOMINIO (Opcional)

### En Route 53:
1. **Crear hosted zone**
2. **Configurar registros A:**
   - `tu-dominio.com` → IP de EC2
   - `www.tu-dominio.com` → IP de EC2

---

## 🔧 COMANDOS ÚTILES:

### PM2:
```bash
pm2 status          # Ver estado
pm2 logs            # Ver logs
pm2 restart all     # Reiniciar
pm2 stop all        # Detener
pm2 monit           # Monitor en tiempo real
```

### Nginx:
```bash
sudo nginx -t       # Probar configuración
sudo systemctl restart nginx
sudo systemctl status nginx
```

### Logs:
```bash
# Logs de aplicación
pm2 logs

# Logs de Nginx
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# Logs del sistema
sudo journalctl -u nginx -f
```

---

## 🔒 VERIFICACIÓN DE SEGURIDAD:

### 1. Verificar que la aplicación funciona:
```bash
curl http://localhost:5000/api/posts
```

### 2. Verificar que Nginx funciona:
```bash
curl http://tu-dominio.com/api/posts
```

### 3. Verificar SSL:
```bash
curl https://tu-dominio.com/api/posts
```

---

## 🚨 SOLUCIÓN DE PROBLEMAS:

### Error de conexión a base de datos:
- Verificar Security Group de RDS
- Verificar DATABASE_URL en .env
- Verificar que RDS esté ejecutándose

### Error 502 Bad Gateway:
- Verificar que la aplicación esté ejecutándose: `pm2 status`
- Verificar logs: `pm2 logs`
- Verificar configuración de Nginx

### Error de CORS:
- Verificar CORS_ORIGIN en .env
- Verificar configuración de CORS en server.js

---

## 📊 MONITOREO:

### CloudWatch:
- Métricas de EC2
- Métricas de RDS
- Logs de aplicación

### PM2:
- Monitoreo de procesos
- Logs en tiempo real
- Restart automático

---

## 💰 COSTOS ESTIMADOS (Capa Gratuita):
- **EC2 t2.micro:** $0/mes (750 horas)
- **RDS db.t3.micro:** $0/mes (750 horas)
- **Total:** $0/mes por 12 meses
