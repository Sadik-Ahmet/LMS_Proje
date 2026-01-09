# LMS Platform - Backend API Documentation

## 🚀 Başlatma Talimatları

### Docker ile (Önerilen)

1. **Docker Desktop Kurulumu**
   - [Docker kurulum talimatları](./docs/DOCKER_SETUP.md) dosyasına bakın
   
2. **Servisleri Başlatma**
   ```bash
   cd docker
   docker compose -f docker-compose.dev.yml up -d
   ```

3. **Backend Başlatma**
   ```bash
   cd backend
   npm run dev
   ```

Server `http://localhost:5000` adresinde çalışacaktır.

---

## 📡 API Endpoints

### Authentication Endpoints

**Base URL:** `/api/v1/auth`

| Method | Endpoint | Açıklama | Auth Required |
|--------|----------|----------|---------------|
| POST | `/register` | Kullanıcı kaydı | ❌ |
| POST | `/login` | Kullanıcı girişi | ❌ |
| POST | `/logout` | Çıkış (token blacklist) | ✅ |
| POST | `/refresh` | Token yenileme | ❌ |
| GET | `/me` | Mevcut kullanıcı bilgisi | ✅ |

#### Örnek: Kullanıcı Kaydı

```bash
POST /api/v1/auth/register
Content-Type: application/json

{
  "email": "student@lms.com",
  "password": "Student123!@#",
  "firstName": "John",
  "lastName": "Doe",
  "role": "student"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "uuid",
    "email": "student@lms.com",
    "firstName": "John",
    "lastName": "Doe"
  },
  "tokens": {
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc...",
    "expiresIn": "7d"
  }
}
```

#### Örnek: Giriş

```bash
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "student@lms.com",
  "password": "Student123!@#"
}
```

---

### User Management Endpoints

**Base URL:** `/api/v1/users`

| Method | Endpoint | Açıklama | Auth Required | Roles |
|--------|----------|----------|---------------|-------|
| GET | `/` | Tüm kullanıcıları listele (paginated) | ✅ | Admin |
| POST | `/` | Yeni kullanıcı oluştur | ✅ | Admin |
| GET | `/:id` | Kullanıcı detayı | ✅ | Own/Admin |
| PUT | `/:id` | Kullanıcı güncelle | ✅ | Own/Admin |
| DELETE | `/:id` | Kullanıcı sil (soft delete) | ✅ | Admin |

#### Örnek: Kullanıcı Listesi (Pagination & Search)

```bash
GET /api/v1/users?page=1&limit=20&search=john&role=student
Authorization: Bearer {access_token}
```

**Response:**
```json
{
  "users": [
    {
      "id": "uuid",
      "email": "john@lms.com",
      "first_name": "John",
      "last_name": "Doe",
      "role": "student",
      "is_active": true,
      "created_at": "2026-01-04T..."
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 50,
    "totalPages": 3
  }
}
```

#### Query Parameters

- `page` - Sayfa numarası (default: 1)
- `limit` - Sayfa başına kayıt (default: 20)
- `search` - Email, ad veya soyad araması
- `role` - Role göre filtreleme (student, instructor, etc.)

---

## 🔐 Authentication

API'de authenticated endpoint'ler için JWT token kullanımı:

```bash
Authorization: Bearer {access_token}
```

**Token Süresi:**
- Access Token: 7 gün
- Refresh Token: 30 gün

**Token Yenileme:**
```bash
POST /api/v1/auth/refresh
Content-Type: application/json

{
  "refreshToken": "eyJhbGc..."
}
```

---

## 👥 Kullanıcı Rolleri

| Rol | Açıklama | Yetkiler |
|-----|----------|----------|
| `super_admin` | Süper Admin | Tüm sistem yönetimi, tüm rol kontrollerini bypass eder |
| `admin` | Yönetici | Ders yönetimi, raporlar, kullanıcı yönetimi |
| `instructor` | Eğitmen | İçerik oluşturma, not verme |
| `assistant` | Asistan | Sınırlı düzenleme |
| `student` | Öğrenci | Ders erişimi, sınav |
| `guest` | Misafir | Sınırlı görüntüleme |

---

## 🛡️ Güvenlik Özellikleri

- ✅ **bcrypt** - Password hashing (10 rounds)
- ✅ **JWT** - Token-based authentication
- ✅ **Helmet** - Security headers
- ✅ **CORS** - Cross-origin configuration
- ✅ **Rate Limiting** - 100 request / 15 dakika (genel API), 5 request / 15 dakika (auth)
- ✅ **SQL Injection Prevention** - Parameterized queries
- ✅ **Password Strength** - Min 8 char, 1 uppercase, 1 lowercase, 1 number, 1 special char
- ✅ **Audit Logging** - Kritik işlem kayıtları
- ✅ **Token Blacklisting** - Redis ile logout token invalidation
- ✅ **Soft Delete** - Kullanıcı silme işlemlerinde veri korunur

---

## 📦 Veritabanı Şeması

### Temel Tablolar

- **roles** - Kullanıcı rolleri
- **users** - Kullanıcı bilgileri (email, password_hash, biyometrik ayarlar, 2FA)
- **user_sessions** - JWT refresh token yönetimi
- **courses** - Ders bilgileri
- **course_modules** - Hiyerarşik modül yapısı
- **enrollments** - Kullanıcı-ders ilişkileri
- **module_progress** - İçerik ilerleme takibi
- **audit_logs** - Kritik işlem kayıtları

---

## 🧪 Test Etme

### Health Check

```bash
curl http://localhost:5000/health
```

### API Root

```bash
curl http://localhost:5000/api/v1
```

### Postman Collection

API'yi test etmek için Postman kullanabilirsiniz. Örnek request'ler yukarıda verilmiştir.

---

## 🔄 Development Workflow

1. **Kod değişikliği yap**
2. TypeScript otomatik compile olur (nodemon)
3. Server otomatik restart olur
4. Postman/curl ile test et

---

## 📝 Önemli Notlar

> **Docker Kurulumu Gerekli**  
> PostgreSQL ve Redis için Docker Desktop kurulumu önerilir. Alternatif olarak yerel kurulum yapılabilir.

> **Environment Variables**  
> `.env` dosyasını `.env.example`'dan kopyalayıp güvenli değerlerle doldurun.

> **JWT Secret**  
> Production'da mutlaka güçlü bir JWT_SECRET kullanın!

---

## 🚀 Sonraki Adımlar

- [ ] Ders yönetimi API'si
- [ ] Sınav sistemi API'si
- [ ] Web Frontend (React + Next.js)
- [ ] Mobil Uygulama (React Native)
