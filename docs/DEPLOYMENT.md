# 🚀 LMS Platform - Production Deployment Rehberi

## 📋 İÇİNDEKİLER

1. [Ön Hazırlık](#ön-hazırlık)
2. [Sunucu Seçimi](#sunucu-seçimi)
3. [Backend Deployment](#backend-deployment)
4. [Frontend Deployment](#frontend-deployment)
5. [Database Setup](#database-setup)
6. [Domain & SSL](#domain--ssl)
7. [Monitoring & Logs](#monitoring--logs)
8. [Backup Strategy](#backup-strategy)
9. [Security Checklist](#security-checklist)
10. [Mobile App Release](#mobile-app-release)

---

## 🎯 ÖN HAZIRLIK

### Gerekli Hesaplar

1. **Hosting/Cloud Provider** (birini seç):
   - [ ] DigitalOcean (Önerilen - kolay)
   - [ ] AWS (Güçlü - karmaşık)
   - [ ] Azure
   - [ ] Heroku (En kolay - pahalı)
   - [ ] Vercel (Frontend için)

2. **Domain Provider**:
   - [ ] Namecheap
   - [ ] GoDaddy
   - [ ] Domain.com

3. **Email Service**:
   - [ ] SendGrid hesabı (API key)

4. **Storage** (S3 compatible):
   - [ ] AWS S3
   - [ ] DigitalOcean Spaces
   - [ ] MinIO (self-hosted)

5. **SSL Certificate**:
   - [ ] Let's Encrypt (Ücretsiz)
   - [ ] Cloudflare SSL

### Maliyet Tahmini (Aylık)

| Hizmet | Fiyat (USD) |
|--------|-------------|
| VPS (DigitalOcean) | $12-48 |
| Domain | $1-2 |
| SSL | Ücretsiz |
| SendGrid | $15-80 |
| Storage (S3) | $5-20 |
| **Toplam** | **$33-150** |

---

## 🖥️ SUNUCU SEÇİMİ

### Önerilen: DigitalOcean Droplet

**Minimum Gereksinimler:**
- CPU: 2 vCPU
- RAM: 4 GB
- Disk: 80 GB SSD
- OS: Ubuntu 22.04 LTS

**Kurulum:**
```bash
# 1. DigitalOcean'a giriş yap
# 2. Create → Droplet
# 3. Ubuntu 22.04 seç
# 4. $24/mo plan (4GB RAM)
# 5. SSH key ekle
# 6. Create Droplet
```

### Alternatif: AWS EC2

**Instance Type:** t3.medium (2 vCPU, 4GB RAM)

---

## 🔧 BACKEND DEPLOYMENT

### 1. Sunucuya Bağlan

```bash
# SSH ile bağlan
ssh root@your-server-ip

# Sistem güncelle
apt update && apt upgrade -y
```

### 2. Gerekli Yazılımları Kur

```bash
# Node.js 20 LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
apt-get install -y nodejs

# PostgreSQL 16
apt install -y postgresql postgresql-contrib

# Redis
apt install -y redis-server

# Docker & Docker Compose
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh
apt install -y docker-compose

# PM2 (Process Manager)
npm install -g pm2

# Nginx (Reverse Proxy)
apt install -y nginx
```

### 3. Projeyi Yükle

```bash
# Git yükle
apt install -y git

# Proje klonla
cd /var/www
git clone https://github.com/your-username/LMS_Proje.git
cd LMS_Proje

# Backend dependencies
cd backend
npm install --production
```

### 4. Environment Variables

**`/var/www/LMS_Proje/backend/.env.production`**
```env
# Server
NODE_ENV=production
PORT=5001
FRONTEND_URL=https://yourdomain.com

# Database
DATABASE_URL=postgresql://lms_user:STRONG_PASSWORD@localhost:5432/lms_db

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your-super-secure-random-jwt-secret-min-32-chars
JWT_REFRESH_SECRET=your-refresh-secret-different-from-above

# Email
SENDGRID_API_KEY=SG.xxxxxxxxxxxxx
EMAIL_FROM=noreply@yourdomain.com

# File Storage (S3)
S3_ENDPOINT=https://your-region.digitaloceanspaces.com
S3_BUCKET=lms-files
S3_ACCESS_KEY=your-access-key
S3_SECRET_KEY=your-secret-key
S3_REGION=nyc3

# Security
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Session
SESSION_SECRET=your-session-secret-min-32-chars

# CORS
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

### 5. Database Setup

```bash
# PostgreSQL kullanıcı oluştur
sudo -u postgres psql

# PostgreSQL içinde:
CREATE DATABASE lms_db;
CREATE USER lms_user WITH ENCRYPTED PASSWORD 'STRONG_PASSWORD';
GRANT ALL PRIVILEGES ON DATABASE lms_db TO lms_user;
\q

# Database migrate
cd /var/www/LMS_Proje/backend
npm run migrate  # veya manuel olarak init-scripts'leri çalıştır
```

**Migration çalıştır:**
```bash
# Her SQL dosyasını sırayla çalıştır
cd /var/www/LMS_Proje/docker/init-scripts
for file in *.sql; do
  sudo -u postgres psql -d lms_db -f "$file"
done
```

### 6. Build & Start Backend

```bash
cd /var/www/LMS_Proje/backend

# TypeScript compile
npm run build

# PM2 ile başlat
pm2 start dist/server.js --name lms-backend
pm2 save
pm2 startup  # Otomatik başlatma
```

### 7. Nginx Configuration

**`/etc/nginx/sites-available/lms-api`**
```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:5001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Timeout settings
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
}
```

**Enable site:**
```bash
ln -s /etc/nginx/sites-available/lms-api /etc/nginx/sites-enabled/
nginx -t  # Test config
systemctl restart nginx
```

---

## 🌐 FRONTEND DEPLOYMENT

### Seçenek 1: Vercel (Önerilen - Kolay)

```bash
# 1. Vercel hesabı aç: https://vercel.com
# 2. GitHub'a push et (varsa)
# 3. Vercel'de "Import Project"
# 4. "/web" klasörünü seç
# 5. Environment variables ekle:

NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api/v1
```

**Deploy:**
```bash
cd web
npm install -g vercel
vercel --prod
```

### Seçenek 2: Nginx (Aynı Sunucu)

```bash
# Build
cd /var/www/LMS_Proje/web
npm install
npm run build

# Nginx config
# /etc/nginx/sites-available/lms-web
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    root /var/www/LMS_Proje/web/out;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### Seçenek 3: PM2 (Next.js Server)

```bash
cd /var/www/LMS_Proje/web
npm run build
pm2 start npm --name lms-web -- start
```

---

## 🔒 DOMAIN & SSL

### 1. Domain DNS Ayarları

**A Records (DNS Provider'da):**
```
Type  | Name | Value
------|------|-------
A     | @    | your-server-ip
A     | www  | your-server-ip
A     | api  | your-server-ip
```

### 2. SSL Certificate (Let's Encrypt)

```bash
# Certbot kur
apt install -y certbot python3-certbot-nginx

# SSL sertifikası al
certbot --nginx -d yourdomain.com -d www.yourdomain.com -d api.yourdomain.com

# Otomatik yenileme
certbot renew --dry-run
```

**Test et:**
- https://yourdomain.com (Frontend)
- https://api.yourdomain.com (Backend)

---

## 📊 MONITORING & LOGS

### 1. PM2 Monitoring

```bash
# Logs
pm2 logs lms-backend
pm2 logs lms-web

# Monitoring
pm2 monit

# Web dashboard
pm2 plus  # pm2.io hesabı gerekli
```

### 2. Error Tracking (Sentry)

```bash
# Backend'e ekle
npm install @sentry/node

# web/backend'de init
// backend/src/server.ts
import * as Sentry from '@sentry/node';
Sentry.init({ dsn: 'your-sentry-dsn' });
```

### 3. Uptime Monitoring

**Ücretsiz Servisler:**
- UptimeRobot (50 monitor ücretsiz)
- StatusCake
- Pingdom

---

## 💾 BACKUP STRATEGY

### 1. Database Backup

**Automated backup script:**
```bash
#!/bin/bash
# /var/www/scripts/backup-db.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/var/backups/lms"
mkdir -p $BACKUP_DIR

# PostgreSQL backup
sudo -u postgres pg_dump lms_db | gzip > $BACKUP_DIR/lms_db_$DATE.sql.gz

# Keep only last 7 days
find $BACKUP_DIR -name "*.sql.gz" -mtime +7 -delete

echo "Backup completed: lms_db_$DATE.sql.gz"
```

**Cron job ekle:**
```bash
crontab -e

# Her gün saat 03:00'da backup
0 3 * * * /var/www/scripts/backup-db.sh
```

### 2. File Backup

**S3/Spaces'e yedekle:**
```bash
# aws-cli kur
apt install -y awscli

# Backup
aws s3 sync /var/www/LMS_Proje s3://your-backup-bucket/lms-backup/ --exclude "node_modules/*"
```

---

## 🔐 SECURITY CHECKLIST

### Pre-Launch

- [ ] `.env` dosyalarını `.gitignore`'a ekle
- [ ] Tüm secrets'leri değiştir (JWT, DB password)
- [ ] HTTPS zorla (HTTP → HTTPS redirect)
- [ ] CORS doğru ayarla
- [ ] Rate limiting aktif
- [ ] SQL injection koruması (parametreli queries)
- [ ] XSS koruması
- [ ] CSRF koruması
- [ ] Helmet.js ekle (security headers)
- [ ] Firewall aktif (UFW)
- [ ] SSH key-only login
- [ ] Root login kapat
- [ ] Fail2ban kur

### Firewall (UFW)

```bash
ufw allow 22      # SSH
ufw allow 80      # HTTP
ufw allow 443     # HTTPS
ufw enable
```

### Helmet.js (Backend)

```bash
npm install helmet

// src/server.ts
import helmet from 'helmet';
app.use(helmet());
```

---

## 📱 MOBILE APP RELEASE

### Android (APK)

```bash
cd mobile/android

# Release APK oluştur
./gradlew assembleRelease

# APK: android/app/build/outputs/apk/release/app-release.apk

# Signing (imzalama) gerekli!
# 1. Keystore oluştur
# 2. build.gradle'da signing config ekle
# 3. Google Play Console'a yükle
```

### iOS (IPA)

```bash
cd mobile/ios

# Xcode ile aç
open LMS.xcworkspace

# Archive → Distribute → App Store
# Apple Developer hesabı gerekli
```

### App Store & Play Store

**Gerekli:**
- [ ] Developer hesabı ($25 Play Store, $99/yıl App Store)
- [ ] App icon (512x512)
- [ ] Screenshots (tüm cihazlar için)
- [ ] Privacy policy URL
- [ ] App description
- [ ] Keywords

---

## ✅ DEPLOYMENT CHECKLIST

### Backend

- [ ] `.env.production` configured
- [ ] Database migrated
- [ ] Admin user created
- [ ] PM2 running
- [ ] Nginx configured
- [ ] SSL active
- [ ] Logs working
- [ ] Backups scheduled

### Frontend

- [ ] Build successful
- [ ] API URL configured
- [ ] PWA manifest
- [ ] Analytics (Google Analytics)
- [ ] SEO meta tags

### Testing

- [ ] Manual testing on production
- [ ] Load testing (100+ concurrent users)
- [ ] Mobile app tested
- [ ] Email sending works
- [ ] File upload works
- [ ] All features tested

---

## 🎯 QUICK START (DigitalOcean Example)

```bash
# 1. Droplet oluştur ($24/mo, 4GB RAM)
# 2. SSH bağlan
ssh root@your-server-ip

# 3. Setup script çalıştır
curl -o setup.sh https://raw.githubusercontent.com/your-repo/deployment/setup.sh
chmod +x setup.sh
./setup.sh

# 4. .env dosyasını düzenle
nano /var/www/LMS_Proje/backend/.env.production

# 5. Start
pm2 start all
```

---

## 📚 YARDıMCı KAYNAKLAR

**Ücretsiz SSL:**
- Let's Encrypt: https://letsencrypt.org

**Hosting Karşılaştırma:**
- https://www.hostingadvice.com

**Deployment Guides:**
- DigitalOcean Tutorials
- Vercel Documentation
- PM2 Documentation

**Monitoring:**
- https://pm2.io
- https://uptimerobot.com
- https://sentry.io

---

## 🆘 SORUN GİDERME

### Backend başlamıyor
```bash
pm2 logs lms-backend --lines 50
# .env kontrol et
# Database bağlantısı test et
```

### SSL çalışmıyor
```bash
certbot certificates  # Sertifika durumu
nginx -t              # Config test
```

### Database bağlanmıyor
```bash
sudo systemctl status postgresql
sudo -u postgres psql -l  # Database listesi
```

---

**NOT:** Production'a almadan önce MUTLAKA test sunucusunda deneyin!

**Tavsiye:** İlk önce küçük bir VPS'de (DigitalOcean $12) test edin, sonra scale edin.
