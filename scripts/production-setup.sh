#!/bin/bash
# LMS Platform - Production Setup Script
# Ubuntu 22.04 LTS için

set -e  # Hata durumunda durdur

echo "🚀 LMS Platform Production Setup başlatılıyor..."
echo "================================================"

# Renk kodları
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 1. Sistem güncellemesi
echo -e "${GREEN}[1/10]${NC} Sistem güncelleniyor..."
apt update && apt upgrade -y

# 2. Node.js 20 LTS kurulumu
echo -e "${GREEN}[2/10]${NC} Node.js 20 LTS kuruluyor..."
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
apt-get install -y nodejs
echo "Node version: $(node --version)"

# 3. PostgreSQL 16 kurulumu
echo -e "${GREEN}[3/10]${NC} PostgreSQL 16 kuruluyor..."
apt install -y postgresql postgresql-contrib
systemctl start postgresql
systemctl enable postgresql

# 4. Redis kurulumu
echo -e "${GREEN}[4/10]${NC} Redis kuruluyor..."
apt install -y redis-server
systemctl start redis
systemctl enable redis

# 5. Nginx kurulumu
echo -e "${GREEN}[5/10]${NC} Nginx kuruluyor..."
apt install -y nginx
systemctl start nginx
systemctl enable nginx

# 6. PM2 kurulumu
echo -e "${GREEN}[6/10]${NC} PM2 kuruluyor..."
npm install -g pm2

# 7. Git kurulumu
echo -e "${GREEN}[7/10]${NC} Git kuruluyor..."
apt install -y git

# 8. Firewall ayarları
echo -e "${GREEN}[8/10]${NC} Firewall ayarlanıyor..."
ufw allow 22
ufw allow 80
ufw allow 443
ufw --force enable

# 9. Certbot (SSL) kurulumu
echo -e "${GREEN}[9/10]${NC} Certbot kuruluyor..."
apt install -y certbot python3-certbot-nginx

# 10. Dizin yapısı oluştur
echo -e "${GREEN}[10/10]${NC} Klasörler oluşturuluyor..."
mkdir -p /var/www
mkdir -p /var/backups/lms
mkdir -p /var/www/scripts

echo ""
echo -e "${GREEN}✅ Kurulum tamamlandı!${NC}"
echo ""
echo "Sonraki adımlar:"
echo "1. Projeyi klonla: cd /var/www && git clone <repo-url> LMS_Proje"
echo "2. .env dosyalarını düzenle"
echo "3. Database'i migrate et"
echo "4. PM2 ile servisleri başlat"
echo ""
echo "Detaylı bilgi için: docs/DEPLOYMENT.md"
