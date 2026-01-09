# 🔧 Hesap Oluşturma Sorunu - Çözüm Rehberi

## 🎯 SORUN: Register çalışmıyor

Muhtemel sebepler:
1. Database migrations çalışmamış
2. Database bağlantısı yok
3. Backend hatası

---

## ✅ ÇÖZÜM ADIMLARI

### 1. Docker Servislerini Kontrol Et

```bash
# Docker container'larını kontrol et
docker-compose ps

# Eğer çalışmıyorsa başlat
docker-compose up -d
```

**Görmeli:**
- ✅ lms_postgres (Up)
- ✅ lms_redis (Up)  
- ✅ lms_minio (Up)

### 2. Database Migration Çalıştır

```bash
# PostgreSQL'e bağlan
docker exec -it lms_postgres psql -U lms_user -d lms_db

# İçindeyken kontrol et
\dt

# Tablolar yoksa çık
\q
```

**Tabloları oluştur:**
```bash
cd c:\Users\Sadik\OneDrive\Masaüstü\Masaüstü\Code\LMS_Proje\docker\init-scripts

# Her SQL dosyasını sırayla çalıştır
docker exec -i lms_postgres psql -U lms_user -d lms_db < 01-init-db.sql
docker exec -i lms_postgres psql -U lms_user -d lms_db < 02-quiz-system.sql
docker exec -i lms_postgres psql -U lms_user -d lms_db < 03-audit-logs.sql
docker exec -i lms_postgres psql -U lms_user -d lms_db < 04-announcements-notifications.sql
docker exec -i lms_postgres psql -U lms_user -d lms_db < 05-certificates.sql
docker exec -i lms_postgres psql -U lms_user -d lms_db < 06-forum-system.sql
docker exec -i lms_postgres psql -U lms_user -d lms_db < 07-scorm-system.sql
docker exec -i lms_postgres psql -U lms_user -d lms_db < 08-gamification.sql
docker exec -i lms_postgres psql -U lms_user -d lms_db < 09-messaging.sql
docker exec -i lms_postgres psql -U lms_user -d lms_db < 10-course-reviews.sql
docker exec -i lms_postgres psql -U lms_user -d lms_db < 11-bookmarks-dashboard.sql
```

### 3. Backend'i Yeniden Başlat

Backend terminalinde `Ctrl+C` → Sonra:
```bash
npm run dev
```

### 4. Test Et

**Tarayıcıda:**
1. http://localhost:3000/register
2. Form doldur
3. Submit

**Backend console'da:**
- Hata mesajı var mı bak

---

## 🔍 HATA AYIKLAMA

### Backend Loglarını Kontrol

Backend terminalinde ne yazıyor?

**Olası hatalar:**

#### "Cannot connect to database"
```bash
# .env dosyasını kontrol et
# DATABASE_URL doğru mu?
DATABASE_URL=postgresql://lms_user:lms_password@localhost:5432/lms_db
```

#### "Table 'users' doesn't exist"
```bash
# Migration çalıştır (yukarıdaki adım 2)
```

#### "Role 'student' not found"
```bash
# Roller oluşturulmamış
# 01-init-db.sql'i tekrar çalıştır
```

### Frontend Console Hatası

**Tarayıcıda F12 açın:**
- Console tab → Hata var mı?
- Network tab → API isteği gidiyor mu?

**Olası hatalar:**

#### "Network Error"
```
Backend çalışmıyor
→ npm run dev (backend klasöründe)
```

#### "CORS Error"
```
Backend'de CORS izni yok
→ Zaten eklendi, backend restart dene
```

#### "404 Not Found"
```
API route yok
→ Backend routes kontrol et
```

---

## 🚀 HIZLI ÇÖZÜM (PowerShell Script)

**`fix-database.ps1` oluştur:**
```powershell
# Docker başlat
docker-compose up -d

# 5 saniye bekle
Start-Sleep -Seconds 5

# Migrations çalıştır
$scripts = @(
    "01-init-db.sql",
    "02-quiz-system.sql",
    "03-audit-logs.sql",
    "04-announcements-notifications.sql",
    "05-certificates.sql",
    "06-forum-system.sql",
    "07-scorm-system.sql",
    "08-gamification.sql",
    "09-messaging.sql",
    "10-course-reviews.sql",
    "11-bookmarks-dashboard.sql"
)

foreach ($script in $scripts) {
    Write-Host "Running $script..." -ForegroundColor Green
    Get-Content "docker\init-scripts\$script" | docker exec -i lms_postgres psql -U lms_user -d lms_db
}

Write-Host "✅ Database ready!" -ForegroundColor Green
```

**Çalıştır:**
```bash
cd c:\Users\Sadik\OneDrive\Masaüstü\Masaüstü\Code\LMS_Proje
.\fix-database.ps1
```

---

## 📝 TEST KULLANICISI OLUŞTUR (Manuel)

Eğer register çalışmazsa, manuel oluştur:

```bash
# PostgreSQL'e bağlan
docker exec -it lms_postgres psql -U lms_user -d lms_db

# Admin kullanıcı oluştur
INSERT INTO users (
  email, 
  password_hash, 
  first_name, 
  last_name, 
  role_id, 
  is_active, 
  is_verified
) VALUES (
  'admin@test.com',
  '$2b$10$YourHashedPassword', -- Bu şifreyi değiştir
  'Admin',
  'User',
  (SELECT id FROM roles WHERE name = 'super_admin'),
  true,
  true
);
```

**Şifre hash oluştur:**
```javascript
// Node.js console'da
const bcrypt = require('bcrypt');
bcrypt.hash('123456', 10).then(console.log);
```

---

## ✅ KONTROL LİSTESİ

Sırayla kontrol et:

- [ ] Docker çalışıyor mu? (`docker-compose ps`)
- [ ] Database var mı? (`docker exec -it lms_postgres psql -U lms_user -d lms_db`)
- [ ] Tablolar var mı? (`\dt`)
- [ ] Backend çalışıyor mu? (Terminal logları)
- [ ] Backend hatası var mı? (Console'a bak)
- [ ] Frontend açılıyor mu? (http://localhost:3000)
- [ ] Network isteği gidiyor mu? (F12 → Network)

---

## 🆘 HALA ÇALIŞMAZSA

**Bana şunları gönderin:**

1. Backend console çıktısı (son 20 satır)
2. Browser console hatası (F12 → Console)
3. Network tab (F12 → Network → /register isteği)
4. `docker-compose ps` çıktısı

Ben daha spesifik çözüm veririm!

---

## 📞 HIZLI YARDIM

**Şu anda yapmanız gereken:**

```bash
# 1. Docker'ı başlat
cd c:\Users\Sadik\OneDrive\Masaüstü\Masaüstü\Code\LMS_Proje
docker-compose up -d

# 2. Database oluştur
docker exec -i lms_postgres psql -U lms_user -d lms_db < docker/init-scripts/01-init-db.sql

# 3. Backend'i restart et
# Terminal'de Ctrl+C sonra:
cd backend
npm run dev

# 4. Test et
# http://localhost:3000/register
```

Hangi adımda takıldınız söyleyin, yardımcı olayım! 🚀
