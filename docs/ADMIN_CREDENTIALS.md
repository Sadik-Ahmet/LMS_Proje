# Admin Giriş Bilgileri

## 🔐 Sabit Admin Hesabı

```
Email: admin@lms.com
Password: Admin123!@#
Role: admin
```

Bu hesap backend'de oluşturuldu ve direkt login ile kullanılabilir.

## 🚫 Erişim Kuralları

**Admin Paneline Erişebilen Roller:**
- `admin`
- `super_admin`
- `instructor`

**Erişemeyen Roller:**
- `student` - Ana sayfaya yönlendirilir
- `guest` - Ana sayfaya yönlendirilir

**Register:** Yeni kullanıcılar sadece "student" rolü ile kaydolabilir.

## 📝 Kullanım

1. `http://localhost:3000/login` sayfasına gidin
2. Yukarıdaki admin bilgilerini girin
3. `/admin` dashboard'a yönlendirileceksiniz
4. Sidebar'dan Users ve Courses sayfalarına erişebilirsiniz

---

**Not:** Student hesapları admin paneline erişmeye çalışırsa otomatik olarak ana sayfaya yönlendirilir.
