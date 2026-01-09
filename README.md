# LMS Platform

Kapsamlı Öğrenim Yönetim Sistemi (Learning Management System)

## 📋 Proje Hakkında

Sözleşme No: **LMS-2025-1228-001**  
Tarih: **28.12.2025**  
Süre: **~31 Hafta (8 Ay)**

Moodle seviyesinde kapsamlı özelliklere sahip, çoklu platform destekli LMS platformu.

## 🎯 Platformlar

- **📱 Mobil** - React Native (iOS/Android)
- **🌐 Web** - React.js + Next.js (Responsive)
- **💻 Masaüstü** - Electron (Windows/macOS)
- **🔒 Safe Exam Browser** - Güvenli sınav entegrasyonu

## 🛠️ Teknoloji Stack

| Katman | Teknoloji | Versiyon |
|--------|-----------|----------|
| Mobil | React Native | 0.73+ |
| Web | React.js + Next.js | 18.x / 14.x |
| Masaüstü | Electron | 28.x |
| Backend | Node.js / Express | 20.x LTS |
| Veritabanı | PostgreSQL | 16.x |
| Cache | Redis | 7.x |
| Depolama | MinIO / S3 | Latest |
| Container | Docker | 24.x |

## 🚀 Hızlı Başlangıç

### Gereksinimler

- Node.js 20.x LTS
- Docker Desktop ([Kurulum Talimatları](./docs/DOCKER_SETUP.md))
- Git
- npm veya yarn

### Backend Kurulumu

```bash
# 1. Docker servislerini başlat (PostgreSQL, Redis, MinIO)
cd docker
docker compose -f docker-compose.dev.yml up -d

# 2. Backend bağımlılıklarını yükle
cd ../backend
npm install

# 3. Environment dosyasını oluştur
cp .env.example .env

# 4. Development server'ı başlat
npm run dev
```

Backend şu adreste çalışacak: `http://localhost:5000`

### 📖 API Dokümantasyonu

Detaylı API dokümantasyonu için: [API Documentation](./docs/API_DOCUMENTATION.md)

**Mevcut Endpoints:**
- ✅ Authentication (register, login, logout, refresh, me)
- ✅ User Management (CRUD, pagination, search, role-based access)
- ✅ Course Management (CRUD, enrollment, student list, caching)
- 🔜 Course Modules & Content
- 🔜 Exam System

### Docker Servisleri

Servisleri başlattıktan sonra şu adreslere erişebilirsiniz:

- **PostgreSQL**: `localhost:5432`
- **Redis**: `localhost:6379`
- **MinIO Console**: `http://localhost:9001`
- **pgAdmin**: `http://localhost:5050`

## 📁 Proje Yapısı

```
LMS_Proje/
├── backend/          # Node.js + Express API
├── web/             # React.js + Next.js
├── mobile/          # React Native
├── desktop/         # Electron
├── docker/          # Docker configs
├── docs/            # Dokümantasyon
│   ├── database/    # ERD, şemalar
│   ├── api/         # API specs
│   └── design/      # Wireframes
└── shared/          # Ortak kodlar
```

## 📊 Önemli Özellikler

### Optik Okuyucu (10.5 puan)
- Mobil kamera ile form tarama
- Otomatik perspektif düzeltme
- Bubble (kabarcık) okuma

### Safe Exam Browser (10.2 puan)
- Kiosk modu
- Anti-cheat mekanizmaları
- Webcam kaydı ve yüz tanıma

### Güvenlik (8.0 puan)
- SSL/TLS + AES-256 şifreleme
- SQL Injection ve XSS koruması
- KVKV uyumu

## 🔐 Varsayılan Credentials

**PostgreSQL**
- User: `lms_user`
- Password: `lms_password_2025`
- Database: `lms_db`

**MinIO**
- Access Key: `minioadmin`
- Secret Key: `minioadmin123`

**pgAdmin**
- Email: `admin@lms.local`
- Password: `admin123`

## 📝 License

MIT
