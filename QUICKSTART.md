# LMS Platform - Hızlı Başlangıç Rehberi

## 🚀 Sıralı Başlatma Adımları

### 1. Docker Servislerini Başlatma

```bash
# Docker klasörüne gidin
cd docker

# Servisleri başlatın
docker compose -f docker-compose.dev.yml up -d

# Servislerin durumunu kontrol edin
docker compose -f docker-compose.dev.yml ps
```

**Beklenen:** Tüm servisler "running" durumunda olmalı.

---

### 2. Backend Server Başlatma

```bash
# Backend klasörüne gidin
cd backend

# Development server'ı başlatın
npm run dev
```

**Beklenen Çıktı:**
```
✅ PostgreSQL connected successfully
✅ Redis connected successfully
🚀 LMS Platform Backend Server
   Port: 5000
```

---

### 3. API Test Etme

Yeni bir PowerShell/Terminal açın:

```bash
# Health check
curl http://localhost:5000/health

# API bilgisi
curl http://localhost:5000/api/v1
```

---

## 📝 Sorun Giderme

### TypeScript Lint Uyarıları

Eğer "unused variable" uyarıları alıyorsanız, bunlar sadece uyarıdır ve server çalışmasını engellemez.

### Server Başlamıyor

1. **node_modules'ı yeniden yükleyin:**
   ```bash
   cd backend
   rm -r node_modules
   npm install
   ```

2. **Docker servislerini kontrol edin:**
   ```bash
   docker compose -f docker-compose.dev.yml ps
   ```

3. **Portların kullanılabilir olduğundan emin olun:**
   - Backend: 5000
   - PostgreSQL: 5432
   - Redis: 6379

---

## ✅ Başarılı Kurulum Kontrolü

Server başarıyla başladığında şu mesajları görmelisiniz:

```
✅ PostgreSQL connected successfully at: [timestamp]
✅ Redis connected successfully
✅ Redis client ready

╔═══════════════════════════════════════════════════════════╗
║   🚀 LMS Platform Backend Server                         ║
║   Environment: DEVELOPMENT                               ║
║   Port:        5000                                      ║
╚═══════════════════════════════════════════════════════════╝
```

**Şimdi API'yi test edebilirsiniz!**


---

## 📱 Mobil Uygulamayı Çalıştırma (Android)

Mobil uygulamayı gerçek bir Android telefonda test etmek için iki yöntem vardır:

### Yöntem 1: APK Oluşturup Telefona Yükleme (Önerilen)

En kolay yöntem bir APK dosyası oluşturup bunu telefona göndermektir.

1.  **APK Oluşturma:**
    ```powershell
    cd mobile
    npm run build:apk
    ```

    Bu işlem tamamlandığında APK dosyası şu konumda oluşacaktır:
    `mobile\android\app\build\outputs\apk\debug\app-debug.apk`

2.  **Telefona Yükleme:**
    *   Bu dosyayı telefonunuza gönderin (USB, WhatsApp, Google Drive vb.).
    *   Telefonda dosyaya tıklayıp yükleyin. (Bilinmeyen kaynaklara izin vermeniz gerekebilir).

### Yöntem 2: USB ile Canlı Çalıştırma (Geliştirme Modu)

1.  Telefonunuzu USB ile bilgisayara bağlayın.
2.  Telefonda **Geliştirici Seçenekleri** ve **USB Hata Ayıklama** modunu açın.
3.  Şu komutu çalıştırın:
    ```powershell
    cd mobile
    npm run android
    ```
