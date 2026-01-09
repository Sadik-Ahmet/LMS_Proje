# 📱 Mobil Uygulamayı Telefonda Çalıştırma Rehberi

## 🎯 Gereksinimler

### Android İçin:
1. **Android Studio** yüklü olmalı
2. **Android SDK** ve **Android Emulator** kurulu olmalı
3. VEYA fiziksel Android telefon (USB Debug açık)

### iOS İçin (sadece macOS):
1. **Xcode** yüklü olmalı
2. **iOS Simulator** kurulu olmalı
3. VEYA fiziksel iPhone (Developer hesabı gerekli)

---

## 🚀 ADIM ADIM KURULUM

### 1️⃣ React Native CLI Kurulumu

```bash
# Node.js yüklü olduğundan emin olun
node --version  # v20.x olmalı

# React Native CLI global kurulum
npm install -g react-native-cli
```

### 2️⃣ Android Studio Kurulumu (Android için)

1. **Android Studio İndir:** https://developer.android.com/studio
2. Android Studio'yu aç
3. **SDK Manager** → Android SDK yükle (API 33+)
4. **AVD Manager** → Emulator oluştur

**Environment Variables Ekle:**
```bash
# Windows için System Environment Variables
ANDROID_HOME=C:\Users\YourName\AppData\Local\Android\Sdk
Path ekle: %ANDROID_HOME%\platform-tools
Path ekle: %ANDROID_HOME%\tools
```

### 3️⃣ Proje Dependencies Yükleme

```bash
# Mobile dizinine git
cd c:\Users\Sadik\OneDrive\Masaüstü\Masaüstü\Code\LMS_Proje\mobile

# Node modules yükle
npm install

# iOS için (sadece macOS)
cd ios
pod install
cd ..
```

### 4️⃣ Backend IP Ayarı

**Önemli:** Telefon/emulator local backend'e erişmeli!

**`mobile/src/lib/api.ts` dosyasını düzenle:**
```typescript
// Bilgisayarınızın local IP'sini kullanın
const API_BASE_URL = 'http://192.168.1.XXX:5001/api/v1';
// VEYA emulator için
const API_BASE_URL = 'http://10.0.2.2:5001/api/v1'; // Android emulator
```

**Local IP bulmak için:**
```bash
# Windows
ipconfig
# "IPv4 Address" altındaki IP'yi kullanın (örn: 192.168.1.100)
```

---

## 📱 ÇALIŞTIRMA SEÇENEKLERİ

### Seçenek 1: Android Emulator

```bash
# 1. Android Studio'da emulator başlat
# AVD Manager → Play butonu

# 2. Metro bundler başlat
cd mobile
npm start

# 3. Yeni terminal aç, Android build başlat
npm run android
```

### Seçenek 2: Fiziksel Android Telefon

**Telefon Ayarları:**
1. **Geliştirici Seçenekleri**'ni aç:
   - Ayarlar → Telefon Hakkında → Yapı Numarası'na 7 kez tıkla
2. **USB Hata Ayıklama**'yı aç:
   - Ayarlar → Geliştirici Seçenekleri → USB Hata Ayıklama ✓
3. **USB ile bilgisayara bağla**

**Bağlantıyı Kontrol Et:**
```bash
adb devices
# List of devices attached
# ABC123456  device
```

**Uygulamayı Çalıştır:**
```bash
cd mobile
npm run android
```

### Seçenek 3: Expo ile Çalıştır (Kolay Yol)

**Expo'ya geçiş için:**
```bash
cd mobile

# Expo CLI kur
npm install -g expo-cli

# Expo projesi oluştur (mevcut kodu kopyala)
npx expo init mobile-expo --template blank-typescript

# Kodu taşı ve çalıştır
npm start
```

**QR Code ile Test:**
1. Telefona **Expo Go** app indir (Play Store/App Store)
2. `npm start` çalıştır
3. QR code'u Expo Go ile tara
4. Uygulama yüklenir!

---

## 🔧 Backend Bağlantı Ayarları

### API Configuration

**`mobile/src/lib/api.ts`**
```typescript
import axios from 'axios';

// Local IP kullan (bilgisayarınızın IP'si)
const API_BASE_URL = __DEV__ 
  ? 'http://192.168.1.100:5001/api/v1'  // Geliştirme
  : 'https://api.yourapp.com/api/v1';    // Production

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
```

---

## 🎯 HIZLI BAŞLATMA KOMUTU

**`mobile/package.json`'a ekleyin:**
```json
{
  "scripts": {
    "android": "react-native run-android",
    "ios": "react-native run-ios",
    "start": "react-native start",
    "reset": "react-native start --reset-cache"
  }
}
```

**Tek komutta çalıştır:**
```bash
cd mobile
npm run android  # Android için
# VEYA
npm run ios      # iOS için (sadece macOS)
```

---

## 📦 APK/IPA Build (Production)

### Android APK Build

```bash
cd mobile/android

# Debug APK
./gradlew assembleDebug
# APK: android/app/build/outputs/apk/debug/app-debug.apk

# Release APK (imzasız)
./gradlew assembleRelease
# APK: android/app/build/outputs/apk/release/app-release.apk
```

**APK'yı telefona kur:**
```bash
adb install android/app/build/outputs/apk/debug/app-debug.apk
```

### iOS IPA Build (macOS)

```bash
cd mobile/ios

# Xcode ile aç
open LMS.xcworkspace

# Xcode'da:
# Product → Archive → Distribute App
```

---

## 🐛 Sorun Giderme

### Metro Bundler Hatası
```bash
# Cache temizle
cd mobile
npm start -- --reset-cache
```

### Android Build Hatası
```bash
cd mobile/android
./gradlew clean
cd ..
npm run android
```

### Backend Bağlanmıyor
1. **Backend'in çalıştığını kontrol et:** `http://localhost:5001/api/v1`
2. **Firewall kontrol et:** Windows Firewall'da 5001 portu açık mı?
3. **IP adresi doğru mu?** `ipconfig` ile kontrol et
4. **Telefon aynı WiFi'de mi?** Bilgisayar ve telefon aynı ağda olmalı

---

## ✅ ÖZET

**En Kolay Yol (Önerilen):**
1. ✅ Android Studio + Emulator yükle
2. ✅ `mobile/src/lib/api.ts`'de IP ayarla
3. ✅ `npm install` → `npm run android`

**Fiziksel Telefon ile:**
1. ✅ USB Debug aç
2. ✅ Telefonu bilgisayara bağla
3. ✅ `adb devices` kontrol et
4. ✅ `npm run android`

**Expo ile (Çok Kolay):**
1. ✅ Expo Go app indir (telefona)
2. ✅ `npm start` (bilgisayarda)
3. ✅ QR code tara (telefonla)
4. ✅ Çalışır! 🎉

---

Hangi yöntemi tercih edersiniz?
