# Optik Okuyucu (OMR/OCR) - Technical Documentation

## 🎯 Genel Bakış

Mobil uygulamada optik okuyucu modülü, sınav cevap kağıtlarını tarayıp otomatik olarak puanlama yapabilen bir sistemdir.

**Sözleşme Referansı:** Madde 4.2, Madde 7

## 🔧 Teknolojiler

- **react-native-vision-camera** - Kamera erişimi
- **react-native-tesseract-ocr** - OCR (Optical Character Recognition)
- **Custom OMR Algorithm** - Bubble detection (OpenCV benzeri)

## 📋 İşleyiş

### 1. Görüntü Yakalama
```typescript
const photo = await camera.takePhoto({
  qualityPrioritization: 'quality',
  flash: 'off',
});
```

### 2. OCR ile Metin Çıkarma
```typescript
const ocrResult = await TesseractOcr.recognize(imageUri, 'eng', {
  whitelist: '0123456789ABCDE',
});
```

**Çıkarılan Bilgiler:**
- Öğrenci numarası
- Sınav kodu
- Form tipi

### 3. OMR - Bubble Detection

**Aşamalar:**
1. Grayscale conversion
2. Thresholding (binary image)
3. Circle detection (Hough Transform)
4. Darkness analysis (filled vs empty)
5. Answer mapping

**Örnek Bubble Algılama:**
```typescript
interface BubblePosition {
  x: number;
  y: number;
  width: number;
  height: number;
  option: string; // A, B, C, D, E
}
```

### 4. Doğrulama
```typescript
if (confidence < 60) {
  Alert.alert('Low Quality', 'Please retake');
}
```

**Confidence Skor Kriterleri:**
- OCR text clarity: ±20 puan
- Answer count: ±30 puan
- Image quality: ±50 puan

### 5. Backend Submission
```typescript
POST /attempts/:attemptId/submit
{
  "answers": [
    { "questionId": "1", "selectedOptionId": "A" },
    { "questionId": "2", "selectedOptionId": "B" }
  ]
}
```

## 📊 Desteklenen Format

### Cevap Kağıdı Şablonu

```
┌─────────────────────────────────┐
│  SINAV CEVAP KAĞIDI             │
│                                  │
│  Öğrenci No: [___________]       │
│  Sınav Kodu: [________]          │
│                                  │
│  1. ⚪ ⚪ ⚪ ⚪ ⚪  A B C D E      │
│  2. ⚪ ⚪ ⚪ ⚪ ⚪  A B C D E      │
│  3. ⚪ ⚪ ⚪ ⚪ ⚪  A B C D E      │
│  ...                             │
└─────────────────────────────────┘
```

### Bubble Özellikleri
- Çap: 8-12mm
- Doluluk threshold: >60% siyah piksel
- Tolerans: ±15% konum sapması

## 🔄 İki Yöntem

### Yöntem 1: Text-Based OCR
```typescript
const result = await processAnswerSheet(imageUri);
```

**장점:**
- Esnek form yapısı
- Kolay entegrasyon

**단점:**
- Düşük doğruluk (~80%)
- Işık hassasiyeti

### Yöntem 2: Template-Based OMR
```typescript
const result = await processWithTemplate(imageUri, template);
```

**장점:**
- Yüksek doğruluk (~95%)
- Hızlı işlem

**단점:**
- Sabit form şablonu gerekli
- Hizalama kritik

## 📱 Kullanım Akışı

1. Scanner ekranını aç
2. Cevap kağıdını çerçeveye hizala
3. Fotoğraf çek
4. OCR/OMR processing
5. Sonuçları kontrol et
6. Sunucuya gönder

## ⚠️ Önemli Notlar

**Işık Koşulları:**
- En az 300 lux aydınlatma
- Gölge olmamalı
- Parlama önlenmeli

**Görüntü Kalitesi:**
- Minimum çözünürlük: 1920x1080
- Focus: Otomatik
- Contrast: Yüksek tercih

**Hata Durumları:**
- `confidence < 60%` → Retake
- `studentId bulunamadı` → Manuel giriş
- `answers < 5` → Incomplete scan

## 🧪 Test Senaryoları

### Test 1: Ideal Koşullar
- ✅ İyi ışık
- ✅ Düz yüzey
- ✅ Temiz kağıt
- **Beklenen:** >90% confidence

### Test 2: Kötü Işık
- ❌ Karanlık ortam
- **Beklenen:** <60% confidence, retake

### Test 3: Buruşuk Kağıt
- ❌ Kırışık/eğri
- **Beklenen:** Hizalama hatası

## 🔧 Gelecek İyileştirmeler

- [ ] Real-time preview feedback
- [ ] Multiple choice support (birden fazla seçenek)
- [ ] Handwriting recognition
- [ ] Batch scan (çoklu kağıt)
- [ ] OpenCV integration (daha iyi bubble detection)
- [ ] Machine learning model (custom training)

## 📚 Kaynaklar

- Tesseract OCR: https://github.com/tesseract-ocr/tesseract
- Vision Camera: https://github.com/mrousavy/react-native-vision-camera
- OMR Theory: https://en.wikipedia.org/wiki/Optical_mark_recognition
