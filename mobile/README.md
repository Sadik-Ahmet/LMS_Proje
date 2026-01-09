# LMS Mobile App - React Native

React Native mobil uygulama (iOS & Android).

## 🚀 Kurulum

### Gereksinimler

- Node.js 20.x+
- React Native CLI
- iOS: Xcode 15+ (macOS)
- Android: Android Studio + JDK 17

### Dependencies Kurulumu

```bash
cd LMSMobile
npm install

# iOS (macOS only)
cd ios && pod install && cd ..
```

### Çalıştırma

```bash
# iOS
npx react-native run-ios

# Android
npx react-native run-android

# Metro bundler
npm start
```

## 📱 Özellikler

- ✅ Authentication (Login, Register, Biometric)
- ✅ Course browsing & enrollment
- ✅ Quiz system
- ✅ **Optik Okuyucu** (Camera + OCR)
- ✅ Offline mode
- ✅ Video player

## 🏗️ Proje Yapısı

```
src/
├── navigation/       # React Navigation
├── screens/         # Ana ekranlar
│   ├── auth/
│   ├── courses/
│   ├── quiz/
│   └── scanner/    # Optik okuyucu
├── components/      # Reusable components
├── services/        # API services
├── store/          # Zustand stores
└── utils/          # Helper functions
```

## 🔧 Konfigürasyon

### API URL

`src/services/api.ts` dosyasında backend URL'i güncelleyin:

```typescript
const API_URL = 'http://YOUR_IP:5000/api/v1';
```

**Not:** `localhost` mobilde çalışmaz, local IP kullanın (örn: `192.168.1.100`)

### Permissions

**iOS - Info.plist:**
- Camera usage
- Photo library access
- Biometric authentication

**Android - AndroidManifest.xml:**
- Camera permission
- Storage access
- Internet

## 📚 Dokümantasyon

- [Navigation Setup](docs/NAVIGATION.md)
- [API Integration](docs/API.md)
- [Optik Okuyucu](docs/OCR_SCANNER.md)
- [Offline Mode](docs/OFFLINE.md)

## 🧪 Testing

```bash
npm test
```

## 📦 Build

### iOS

```bash
cd ios
xcodebuild -workspace LMSMobile.xcworkspace -scheme LMSMobile -configuration Release
```

### Android

```bash
cd android
./gradlew assembleRelease
```

## 🔐 Environment Variables

`.env` dosyası oluşturun:

```
API_URL=http://192.168.1.100:5000/api/v1
ENABLE_BIOMETRIC=true
```

## 📝 Notlar

- Backend API `http://localhost:5000` adresinde çalışmalı
- iOS development için macOS gerekli
- Optik okuyucu için camera permission şart

---

**Geliştirici:** LMS Platform Team  
**Versiyon:** 1.0.0  
**React Native:** 0.73+
