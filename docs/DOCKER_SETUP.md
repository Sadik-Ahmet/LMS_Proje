# Docker Kurulum Talimatları

## Windows için Docker Desktop Kurulumu

LMS projesi için Docker servisleri (PostgreSQL, Redis, MinIO) gereklidir.

### Adım 1: Docker Desktop İndirme

1. [Docker Desktop for Windows](https://www.docker.com/products/docker-desktop/) sayfasına gidin
2. "Download for Windows" butonuna tıklayın
3. İndirilen `.exe` dosyasını çalıştırın

### Adım 2: Kurulum

1. Installer'ı çalıştırın
2. "Use WSL 2 instead of Hyper-V" seçeneğini işaretleyin (önerilen)
3. Kurulum tamamlandıktan sonra bilgisayarınızı yeniden başlatın

### Adım 3: Docker Desktop'ı Başlatma

1. Docker Desktop uygulamasını açın
2. Engine'in başlamasını bekleyin (alt köşede yeşil "Running" göstergesi olmalı)

### Adım 4: Docker Kurulumunu Test Etme

PowerShell'de şu komutu çalıştırın:
```bash
docker --version
docker compose version
```

Her ikisi de versiyon numarası döndürmelidir.

### Adım 5: LMS Docker Servislerini Başlatma

```bash
cd c:\Users\Sadik\OneDrive\Masaüstü\Masaüstü\Code\LMS_Proje\docker
docker compose -f docker-compose.dev.yml up -d
```

### Servisleri Kontrol Etme

```bash
docker compose -f docker-compose.dev.yml ps
```

Tüm servisler "running" durumunda olmalı.

---

## Alternatif: Docker Olmadan Yerel Kurulum

Docker kurmak istemiyorsanız, PostgreSQL ve Redis'i doğrudan Windows'a kurabilirsiniz:

### PostgreSQL 16 Kurulumu

1. [PostgreSQL Downloads](https://www.postgresql.org/download/windows/) sayfasına gidin
2. PostgreSQL 16.x installer'ı indirin
3. Kurulum sırasında:
   - Port: 5432
   - Kullanıcı: postgres
   - Şifre: güçlü bir şifre seçin
4. pgAdmin 4 otomatik olarak kurulur

### Redis Kurulumu

1. [Memurai](https://www.memurai.com/get-memurai) (Windows için Redis alternatifi) indirin
2. Kurulumu yapın
3. Varsayılan port: 6379

### Backend .env Dosyasını Güncelleme

`.env` dosyasındaki bağlantı bilgilerini yerel kurulumunuza göre güncelleyin.

---

## Önerilen Yöntem

Docker Desktop kullanmanızı öneriyoruz çünkü:
- Tüm servisleri tek komutla başlatır
- Sözleşmedeki teknoloji versiyonlarını garantiler
- Kolay temizleme ve sıfırlama
