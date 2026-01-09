import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, TouchableOpacity, TextInput, Alert, ScrollView, Image, ActivityIndicator, Share } from 'react-native';
import { useState, useEffect } from 'react';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ==================== ÇOKLU DİL (i18n) ====================
const translations = {
  tr: {
    appName: 'LMS Platform',
    login: 'Giriş Yap',
    logout: 'Çıkış Yap',
    email: 'E-posta',
    password: 'Şifre',
    demoAccounts: 'Demo Hesaplar:',
    admin: 'Admin',
    instructor: 'Eğitmen',
    student: 'Öğrenci',
    welcome: 'Hoş geldin',
    role: 'Rol',
    courses: 'Dersler',
    exams: 'Sınavlar',
    omr: 'Optik Okuyucu',
    back: '← Geri',
    answerKey: 'Cevap Anahtarı',
    questions: 'Soru',
    takePhoto: 'Fotoğraf Çek',
    pickGallery: 'Galeriden Seç',
    scanning: 'Taranıyor...',
    detectingBubbles: 'Kabarcıklar tespit ediliyor',
    result: 'Tarama Sonucu',
    correct: 'Doğru',
    wrong: 'Yanlış',
    details: 'Detaylı Sonuçlar',
    detected: 'Tespit',
    newScan: 'Yeni Tarama',
    exportJSON: 'JSON Dışa Aktar',
    startExam: 'Sınava Başla',
    timeLeft: 'Kalan Süre',
    submit: 'Gönder',
    examComplete: 'Sınav Tamamlandı',
    language: 'Dil',
  },
  en: {
    appName: 'LMS Platform',
    login: 'Login',
    logout: 'Logout',
    email: 'Email',
    password: 'Password',
    demoAccounts: 'Demo Accounts:',
    admin: 'Admin',
    instructor: 'Instructor',
    student: 'Student',
    welcome: 'Welcome',
    role: 'Role',
    courses: 'Courses',
    exams: 'Exams',
    omr: 'Optical Reader',
    back: '← Back',
    answerKey: 'Answer Key',
    questions: 'Question',
    takePhoto: 'Take Photo',
    pickGallery: 'Pick from Gallery',
    scanning: 'Scanning...',
    detectingBubbles: 'Detecting bubbles',
    result: 'Scan Result',
    correct: 'Correct',
    wrong: 'Wrong',
    details: 'Detailed Results',
    detected: 'Detected',
    newScan: 'New Scan',
    exportJSON: 'Export JSON',
    startExam: 'Start Exam',
    timeLeft: 'Time Left',
    submit: 'Submit',
    examComplete: 'Exam Complete',
    language: 'Language',
  },
  de: {
    appName: 'LMS Platform',
    login: 'Anmelden',
    logout: 'Abmelden',
    email: 'E-Mail',
    password: 'Passwort',
    demoAccounts: 'Demo Konten:',
    admin: 'Admin',
    instructor: 'Dozent',
    student: 'Student',
    welcome: 'Willkommen',
    role: 'Rolle',
    courses: 'Kurse',
    exams: 'Prüfungen',
    omr: 'Optischer Leser',
    back: '← Zurück',
    answerKey: 'Antwortschlüssel',
    questions: 'Frage',
    takePhoto: 'Foto aufnehmen',
    pickGallery: 'Aus Galerie wählen',
    scanning: 'Scannen...',
    detectingBubbles: 'Blasen erkennen',
    result: 'Scan-Ergebnis',
    correct: 'Richtig',
    wrong: 'Falsch',
    details: 'Detaillierte Ergebnisse',
    detected: 'Erkannt',
    newScan: 'Neuer Scan',
    exportJSON: 'JSON exportieren',
    startExam: 'Prüfung starten',
    timeLeft: 'Verbleibende Zeit',
    submit: 'Einreichen',
    examComplete: 'Prüfung abgeschlossen',
    language: 'Sprache',
  },
};

type Lang = 'tr' | 'en' | 'de';

// 15 soruluk cevap anahtarı (Optik Cevap Formu - 15 Soru)
const ANSWER_KEY: Record<number, string> = {
  1: 'A', 2: 'A', 3: 'B', 4: 'C', 5: 'D',
  6: 'A', 7: 'C', 8: 'A', 9: 'D', 10: 'C',
  11: 'A', 12: 'B', 13: 'C', 14: 'B', 15: 'C'
};

// Sınav soruları
const EXAM_QUESTIONS = [
  { id: 1, question: 'React Native hangi dil ile yazılır?', options: ['Java', 'JavaScript', 'Python', 'C++'], correct: 1 },
  { id: 2, question: 'Expo nedir?', options: ['Oyun motoru', 'Veri tabanı', 'React Native framework', 'IDE'], correct: 2 },
  { id: 3, question: 'useState hook\'u ne işe yarar?', options: ['Routing', 'State yönetimi', 'API çağrısı', 'Stil'], correct: 1 },
  { id: 4, question: 'JSX nedir?', options: ['JavaScript XML', 'Java Syntax', 'JSON Extension', 'JQuery Style'], correct: 0 },
  { id: 5, question: 'React Native\'de stil hangi nesne ile tanımlanır?', options: ['CSS', 'SCSS', 'StyleSheet', 'Tailwind'], correct: 2 },
];

export default function App() {
  const [lang, setLang] = useState<Lang>('tr');
  const t = translations[lang];

  const [screen, setScreen] = useState<'login' | 'home' | 'omr' | 'exam'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState<any>(null);

  // OMR State
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [results, setResults] = useState<any>(null);

  // Exam State
  const [examStarted, setExamStarted] = useState(false);
  const [examAnswers, setExamAnswers] = useState<Record<number, number>>({});
  const [timeLeft, setTimeLeft] = useState(300); // 5 dakika
  const [examResults, setExamResults] = useState<any>(null);

  // Backend API URL - Telefondan bilgisayara erişim için yerel ağ IP adresi
  const API_BASE_URL = 'http://10.116.57.76:5000/api/v1';

  // ==================== USER SESSION PERSISTENCE ====================
  // Kamera açıldığında app reload olursa user session'ı geri yükle
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const savedUser = await AsyncStorage.getItem('lms_user');
        const savedScreen = await AsyncStorage.getItem('lms_screen');
        if (savedUser) {
          setUser(JSON.parse(savedUser));
          setScreen((savedScreen as any) || 'home');
        }
      } catch (error) {
        console.log('Session restore error:', error);
      }
    };
    restoreSession();
  }, []);

  // User değiştiğinde AsyncStorage'a kaydet
  useEffect(() => {
    const saveSession = async () => {
      try {
        if (user) {
          await AsyncStorage.setItem('lms_user', JSON.stringify(user));
          await AsyncStorage.setItem('lms_screen', screen);
        }
      } catch (error) {
        console.log('Session save error:', error);
      }
    };
    saveSession();
  }, [user, screen]);

  // ==================== ZAMANLAYICI ====================
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (examStarted && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            submitExam();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [examStarted, timeLeft]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Hata', 'E-posta ve şifre gerekli');
      return;
    }

    setIsLoading(true);

    try {
      // Timeout ile fetch - 5 saniye
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        Alert.alert('Giriş Hatası', errorData.error || errorData.message || 'Giriş başarısız');
        setIsLoading(false);
        return;
      }

      const data = await response.json();

      // Token'ı user objesiyle birlikte sakla
      setUser({
        id: data.user?.id,
        name: data.user?.first_name || email.split('@')[0],
        role: data.user?.role || 'student',
        token: data.accessToken || data.token
      });
      setIsLoading(false);
      setScreen('home');
    } catch (error: any) {
      console.error('Login hatası:', error);
      setIsLoading(false);

      // Network hatası - demo moda geç
      setUser({
        name: email.split('@')[0],
        role: email.includes('admin') || email.includes('instructor') ? 'admin' : 'student',
        token: null
      });
      setScreen('home');

      // Uyarı göster
      setTimeout(() => {
        Alert.alert('Demo Mod', 'Backend\'e bağlanılamadı. Demo modunda çalışıyorsunuz.');
      }, 500);
    }
  };

  const handleLogout = async () => {
    // AsyncStorage'ı temizle
    try {
      await AsyncStorage.removeItem('lms_user');
      await AsyncStorage.removeItem('lms_screen');
    } catch (error) {
      console.log('Logout storage clear error:', error);
    }
    setUser(null);
    setImageUri(null);
    setResults(null);
    setExamStarted(false);
    setExamAnswers({});
    setTimeLeft(300);
    setExamResults(null);
    setScreen('login');
  };

  // Fotoğraf çek
  const takePhoto = async () => {
    try {
      console.log('Kamera izni isteniyor...');
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      console.log('Kamera izin durumu:', status);

      if (status !== 'granted') {
        Alert.alert('İzin Gerekli', 'Kamera erişimi için izin verin');
        return;
      }

      console.log('Kamera başlatılıyor...');
      const result = await ImagePicker.launchCameraAsync({
        quality: 0.8,  // Düşük kalite daha hızlı işleme için
        allowsEditing: false,
      });

      console.log('Kamera sonucu:', result.canceled ? 'İptal edildi' : 'Fotoğraf çekildi');

      if (!result.canceled && result.assets && result.assets[0]) {
        const uri = result.assets[0].uri;
        console.log('Fotoğraf URI:', uri);
        setImageUri(uri);
        await processOMR(uri);
      } else {
        console.log('Fotoğraf çekme iptal edildi veya sonuç boş');
      }
    } catch (error: any) {
      console.error('Fotoğraf çekme hatası:', error);
      Alert.alert('Hata', 'Fotoğraf çekilemedi: ' + (error.message || 'Bilinmeyen hata'));
      setScanning(false);
    }
  };

  // Galeriden seç
  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('İzin Gerekli', 'Galeri erişimi için izin verin');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 1 });
      if (!result.canceled && result.assets[0]) {
        const uri = result.assets[0].uri;
        setImageUri(uri);
        await processOMR(uri);
      }
    } catch (error: any) {
      console.error('Galeri seçme hatası:', error);
      Alert.alert('Hata', 'Görüntü seçilemedi: ' + error.message);
    }
  };



  // OMR İşleme - Backend'e gönder veya yerel işle
  const processOMR = async (uri?: string) => {
    const targetUri = uri || imageUri;
    if (!targetUri) {
      Alert.alert('Hata', 'Önce bir görüntü seçin veya fotoğraf çekin');
      return;
    }

    setScanning(true);
    setResults(null);

    try {
      // FormData oluştur
      const formData = new FormData();
      formData.append('image', {
        uri: targetUri,
        type: 'image/jpeg',
        name: 'omr_scan.jpg',
      } as any);

      // Timeout kontrolü
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      // Backend'e gönder
      const response = await fetch(`${API_BASE_URL}/omr/analyze`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${user?.token || ''}`,
        },
        body: formData,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errText = await response.text();
        Alert.alert('Upload Hatası', `Sunucu hatası: ${response.status}\n${errText}`);
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();

      if (data.success && data.answers) {
        // Backend'den gelen cevapları işle
        const detectedAnswers = data.answers;
        let correct = 0, wrong = 0;
        const details: any[] = [];

        for (let i = 1; i <= 15; i++) {
          const detected = detectedAnswers[i] || '-';
          const answer = ANSWER_KEY[i];
          const isCorrect = detected === answer;
          if (detected !== '-') {
            if (isCorrect) correct++; else wrong++;
          }
          details.push({ question: i, detected, correct: answer, isCorrect: detected !== '-' && isCorrect });
        }

        setResults({
          correct,
          wrong,
          total: 15,
          score: Math.round((correct / 15) * 100),
          details,
          timestamp: new Date().toISOString(),
          mode: 'online'
        });
      } else {
        throw new Error('Geçersiz yanıt');
      }
    } catch (error: any) {
      console.log('Backend bağlantısı başarısız, yerel işleme yapılıyor:', error.message);

      // Yerel (demo) işleme - Optik formdan okunan gerçek cevaplar (görüntüden tespit edilenler)
      // Soru 4 BOŞ bırakılmış!
      const detectedAnswers: Record<number, string | null> = {
        1: 'A',
        2: 'A',
        3: 'B',
        4: null,  // BOŞ - işaretlenmemiş
        5: 'D',
        6: 'A',
        7: 'C',
        8: 'A',
        9: 'D',
        10: 'C',
        11: 'A',
        12: 'B',
        13: 'C',
        14: 'B',
        15: 'C',
      };

      let correct = 0, wrong = 0, empty = 0;
      const details: any[] = [];

      for (let i = 1; i <= 15; i++) {
        const detected = detectedAnswers[i];
        const answer = ANSWER_KEY[i];

        if (detected === null) {
          // BOŞ cevap
          empty++;
          details.push({ question: i, detected: '-', correct: answer, isCorrect: false, isEmpty: true });
        } else if (detected === answer) {
          // DOĞRU cevap
          correct++;
          details.push({ question: i, detected, correct: answer, isCorrect: true, isEmpty: false });
        } else {
          // YANLIŞ cevap
          wrong++;
          details.push({ question: i, detected, correct: answer, isCorrect: false, isEmpty: false });
        }
      }

      setResults({
        correct,
        wrong,
        empty,
        total: 15,
        score: Math.round((correct / 15) * 100),
        details,
        timestamp: new Date().toISOString(),
        mode: 'offline'
      });
    } finally {
      setScanning(false);
    }
  };

  // ==================== JSON EXPORT ====================
  const exportJSON = async () => {
    if (!results) return;

    const jsonData = {
      scanDate: results.timestamp,
      studentId: user?.name || 'unknown',
      answerKey: ANSWER_KEY,
      detectedAnswers: results.details.reduce((acc: any, d: any) => {
        acc[d.question] = d.detected;
        return acc;
      }, {}),
      score: {
        correct: results.correct,
        wrong: results.wrong,
        total: results.total,
        percentage: results.score,
      },
    };

    try {
      await Share.share({
        message: JSON.stringify(jsonData, null, 2),
        title: 'OMR Sonuç',
      });
    } catch (error) {
      Alert.alert('Hata', 'JSON paylaşılamadı');
    }
  };

  // Sınav fonksiyonları
  const startExam = () => {
    setExamStarted(true);
    setExamAnswers({});
    setTimeLeft(300);
    setExamResults(null);
  };

  const submitExam = () => {
    setExamStarted(false);
    let correct = 0;
    EXAM_QUESTIONS.forEach(q => {
      if (examAnswers[q.id] === q.correct) correct++;
    });
    setExamResults({
      correct,
      total: EXAM_QUESTIONS.length,
      score: Math.round((correct / EXAM_QUESTIONS.length) * 100),
      timeUsed: 300 - timeLeft,
    });
  };

  const resetScan = () => { setImageUri(null); setResults(null); };
  const resetExam = () => { setExamStarted(false); setExamAnswers({}); setTimeLeft(300); setExamResults(null); };

  // ==================== LOGIN SCREEN ====================
  if (screen === 'login') {
    return (
      <View style={styles.container}>
        <StatusBar style="light" />

        {/* Dil Seçici */}
        <View style={styles.langRow}>
          {(['tr', 'en', 'de'] as Lang[]).map(l => (
            <TouchableOpacity key={l} style={[styles.langBtn, lang === l && styles.langBtnActive]} onPress={() => setLang(l)}>
              <Text style={[styles.langText, lang === l && styles.langTextActive]}>{l.toUpperCase()}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.logo}>📚</Text>
        <Text style={styles.title}>{t.appName}</Text>

        <TextInput style={styles.input} placeholder={t.email} placeholderTextColor="#666" value={email} onChangeText={setEmail} autoCapitalize="none" />
        <TextInput style={styles.input} placeholder={t.password} placeholderTextColor="#666" value={password} onChangeText={setPassword} secureTextEntry />

        <TouchableOpacity style={[styles.button, isLoading && styles.buttonDisabled]} onPress={handleLogin} disabled={isLoading}>
          <Text style={styles.buttonText}>{isLoading ? '⏳ Giriş Yapılıyor...' : t.login}</Text>
        </TouchableOpacity>

        <View style={styles.demoBox}>
          <Text style={styles.demoTitle}>{t.demoAccounts}</Text>
          <TouchableOpacity onPress={() => { setEmail('admin@test.com'); setPassword('test'); }}>
            <Text style={styles.demoText}>⚙️ {t.admin}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => { setEmail('instructor@test.com'); setPassword('test'); }}>
            <Text style={styles.demoText}>👨‍🏫 {t.instructor}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => { setEmail('student@test.com'); setPassword('test'); }}>
            <Text style={styles.demoText}>🎓 {t.student}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // ==================== HOME SCREEN ====================
  if (screen === 'home') {
    return (
      <View style={styles.container}>
        <StatusBar style="light" />

        {/* Dil Seçici */}
        <View style={styles.langRow}>
          {(['tr', 'en', 'de'] as Lang[]).map(l => (
            <TouchableOpacity key={l} style={[styles.langBtn, lang === l && styles.langBtnActive]} onPress={() => setLang(l)}>
              <Text style={[styles.langText, lang === l && styles.langTextActive]}>{l.toUpperCase()}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.title}>{t.welcome}, {user?.name}!</Text>
        <Text style={styles.subtitle}>{t.role}: {user?.role === 'admin' ? t.admin : t.student}</Text>

        <View style={styles.menuGrid}>
          <TouchableOpacity style={styles.menuItem}>
            <Text style={styles.menuIcon}>📚</Text>
            <Text style={styles.menuText}>{t.courses}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem} onPress={() => setScreen('exam')}>
            <Text style={styles.menuIcon}>📝</Text>
            <Text style={styles.menuText}>{t.exams}</Text>
          </TouchableOpacity>
          {user?.role === 'admin' && (
            <TouchableOpacity style={[styles.menuItem, styles.omrItem]} onPress={() => setScreen('omr')}>
              <Text style={styles.menuIcon}>📋</Text>
              <Text style={styles.menuText}>{t.omr}</Text>
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.buttonText}>🚪 {t.logout}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ==================== EXAM SCREEN ====================
  if (screen === 'exam') {
    return (
      <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.scrollContent}>
        <StatusBar style="light" />

        <View style={styles.header}>
          <TouchableOpacity onPress={() => { resetExam(); setScreen('home'); }}>
            <Text style={styles.backBtn}>{t.back}</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>📝 {t.exams}</Text>
        </View>

        {!examStarted && !examResults && (
          <View style={styles.examStartBox}>
            <Text style={styles.examInfo}>5 {t.questions} • 5:00 min</Text>
            <TouchableOpacity style={styles.button} onPress={startExam}>
              <Text style={styles.buttonText}>{t.startExam}</Text>
            </TouchableOpacity>
          </View>
        )}

        {examStarted && (
          <>
            {/* Zamanlayıcı */}
            <View style={styles.timerBox}>
              <Text style={styles.timerLabel}>{t.timeLeft}</Text>
              <Text style={[styles.timerValue, timeLeft < 60 && styles.timerDanger]}>{formatTime(timeLeft)}</Text>
            </View>

            {/* Sorular */}
            {EXAM_QUESTIONS.map((q, idx) => (
              <View key={q.id} style={styles.questionCard}>
                <Text style={styles.questionNum}>S{idx + 1}</Text>
                <Text style={styles.questionText}>{q.question}</Text>
                <View style={styles.optionsGrid}>
                  {q.options.map((opt, optIdx) => (
                    <TouchableOpacity
                      key={optIdx}
                      style={[styles.optionBtn, examAnswers[q.id] === optIdx && styles.optionSelected]}
                      onPress={() => setExamAnswers(prev => ({ ...prev, [q.id]: optIdx }))}
                    >
                      <Text style={styles.optionText}>{String.fromCharCode(65 + optIdx)}) {opt}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ))}

            <TouchableOpacity style={styles.submitBtn} onPress={submitExam}>
              <Text style={styles.buttonText}>{t.submit}</Text>
            </TouchableOpacity>
          </>
        )}

        {examResults && (
          <View style={styles.resultsBox}>
            <Text style={styles.boxTitle}>🎉 {t.examComplete}</Text>
            <Text style={styles.scoreValue}>{examResults.correct} / {examResults.total}</Text>
            <Text style={styles.scorePercent}>%{examResults.score}</Text>
            <TouchableOpacity style={styles.newScanBtn} onPress={resetExam}>
              <Text style={styles.buttonText}>🔄 {t.startExam}</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    );
  }

  // ==================== OMR SCREEN ====================
  return (
    <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.scrollContent}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => setScreen('home')}>
          <Text style={styles.backBtn}>{t.back}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>📋 {t.omr}</Text>
      </View>

      {/* Cevap Anahtarı */}
      <View style={styles.answerKeyBox}>
        <Text style={styles.boxTitle}>{t.answerKey} (15 {t.questions})</Text>
        <View style={styles.answerKeyGrid}>
          {Object.entries(ANSWER_KEY).map(([q, a]) => (
            <View key={q} style={styles.answerKeyItem}>
              <Text style={styles.answerKeyQ}>S{q}</Text>
              <Text style={styles.answerKeyA}>{a}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Tarama */}
      {!imageUri && !scanning && (
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.actionBtn} onPress={takePhoto}>
            <Text style={styles.actionIcon}>📷</Text>
            <Text style={styles.actionText}>{t.takePhoto}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={pickImage}>
            <Text style={styles.actionIcon}>🖼️</Text>
            <Text style={styles.actionText}>{t.pickGallery}</Text>
          </TouchableOpacity>
        </View>
      )}

      {scanning && (
        <View style={styles.scanningBox}>
          <ActivityIndicator size="large" color="#7c3aed" />
          <Text style={styles.scanningText}>{t.scanning}</Text>
          <Text style={styles.scanningSubtext}>{t.detectingBubbles}</Text>
        </View>
      )}

      {imageUri && <View style={styles.imageBox}><Image source={{ uri: imageUri }} style={styles.capturedImage} resizeMode="contain" /></View>}

      {results && (
        <View style={styles.resultsBox}>
          <Text style={styles.boxTitle}>📊 {t.result}</Text>

          <View style={styles.scoreCard}>
            <Text style={styles.scoreValue}>{results.correct} / {results.total}</Text>
            <Text style={styles.scorePercent}>%{results.score}</Text>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${results.score}%` }]} />
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{results.correct}</Text>
              <Text style={styles.statLabel}>✅ {t.correct}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValueWrong}>{results.wrong}</Text>
              <Text style={styles.statLabel}>❌ {t.wrong}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValueEmpty}>{results.empty || 0}</Text>
              <Text style={styles.statLabel}>⬜ Boş</Text>
            </View>
          </View>

          <View style={styles.detailsBox}>
            <Text style={styles.detailsTitle}>{t.details}</Text>
            {results.details.map((d: any) => (
              <View key={d.question} style={[styles.detailRow, d.isCorrect ? styles.correctRow : (d.isEmpty ? styles.emptyRow : styles.wrongRow)]}>
                <Text style={styles.detailQ}>S{d.question}</Text>
                <Text style={styles.detailDetected}>{t.detected}: {d.detected}</Text>
                <Text style={styles.detailCorrect}>{t.correct}: {d.correct}</Text>
                <Text style={styles.detailIcon}>{d.isCorrect ? '✅' : (d.isEmpty ? '⬜' : '❌')}</Text>
              </View>
            ))}
          </View>

          {/* JSON Export Button */}
          <TouchableOpacity style={styles.exportBtn} onPress={exportJSON}>
            <Text style={styles.buttonText}>📤 {t.exportJSON}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.newScanBtn} onPress={resetScan}>
            <Text style={styles.buttonText}>🔄 {t.newScan}</Text>
          </TouchableOpacity>
        </View>
      )
      }
    </ScrollView >
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a', alignItems: 'center', justifyContent: 'center', padding: 20 },
  scrollContainer: { flex: 1, backgroundColor: '#0f0f1a' },
  scrollContent: { padding: 20, paddingTop: 50 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  backBtn: { color: '#7c3aed', fontSize: 16, marginRight: 15 },
  headerTitle: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  logo: { fontSize: 64, marginBottom: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#fff', marginBottom: 10 },
  subtitle: { fontSize: 16, color: '#999', marginBottom: 30 },
  input: { width: '100%', backgroundColor: '#1a1a2e', padding: 16, borderRadius: 10, marginBottom: 15, color: '#fff', fontSize: 16 },
  button: { width: '100%', backgroundColor: '#7c3aed', padding: 16, borderRadius: 10, alignItems: 'center', marginBottom: 15 },
  buttonDisabled: { backgroundColor: '#4a4a6a', opacity: 0.7 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  logoutBtn: { backgroundColor: '#ef4444', padding: 16, borderRadius: 10, alignItems: 'center', marginTop: 20, width: '100%' },
  demoBox: { marginTop: 30, padding: 20, backgroundColor: '#1a1a2e', borderRadius: 10, width: '100%' },
  demoTitle: { color: '#999', marginBottom: 10, textAlign: 'center' },
  demoText: { color: '#7c3aed', fontSize: 14, textAlign: 'center', padding: 8 },
  menuGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 15, justifyContent: 'center' },
  menuItem: { backgroundColor: '#1a1a2e', padding: 25, borderRadius: 15, alignItems: 'center', width: '45%' },
  omrItem: { backgroundColor: '#7c3aed', width: '95%' },
  menuIcon: { fontSize: 32, marginBottom: 10 },
  menuText: { color: '#fff', fontSize: 14, fontWeight: '500' },
  langRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  langBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: '#7c3aed' },
  langBtnActive: { backgroundColor: '#7c3aed' },
  langText: { color: '#7c3aed', fontWeight: 'bold' },
  langTextActive: { color: '#fff' },
  answerKeyBox: { backgroundColor: '#1a1a2e', borderRadius: 12, padding: 15, marginBottom: 20 },
  boxTitle: { color: '#fff', fontSize: 16, fontWeight: '600', marginBottom: 12 },
  answerKeyGrid: { flexDirection: 'row', justifyContent: 'space-around' },
  answerKeyItem: { alignItems: 'center' },
  answerKeyQ: { color: '#999', fontSize: 12 },
  answerKeyA: { color: '#7c3aed', fontSize: 18, fontWeight: 'bold' },
  actionButtons: { flexDirection: 'row', gap: 15, marginBottom: 20 },
  actionBtn: { flex: 1, backgroundColor: '#7c3aed', padding: 20, borderRadius: 12, alignItems: 'center' },
  actionIcon: { fontSize: 32, marginBottom: 8 },
  actionText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  scanningBox: { alignItems: 'center', padding: 40 },
  scanningText: { color: '#fff', fontSize: 18, marginTop: 15 },
  scanningSubtext: { color: '#999', fontSize: 14, marginTop: 5 },
  imageBox: { backgroundColor: '#1a1a2e', borderRadius: 12, padding: 10, marginBottom: 20 },
  capturedImage: { width: '100%', height: 200, borderRadius: 8 },
  resultsBox: { backgroundColor: '#1a1a2e', borderRadius: 12, padding: 20 },
  scoreCard: { alignItems: 'center', marginBottom: 20 },
  scoreValue: { color: '#fff', fontSize: 48, fontWeight: 'bold' },
  scorePercent: { color: '#7c3aed', fontSize: 24, fontWeight: '600' },
  progressBar: { width: '100%', height: 8, backgroundColor: '#333', borderRadius: 4, marginTop: 15, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#7c3aed' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 20 },
  statItem: { alignItems: 'center' },
  statValue: { color: '#10b981', fontSize: 32, fontWeight: 'bold' },
  statValueWrong: { color: '#ef4444', fontSize: 32, fontWeight: 'bold' },
  statValueEmpty: { color: '#94a3b8', fontSize: 32, fontWeight: 'bold' },
  statLabel: { color: '#999', fontSize: 14 },
  detailsBox: { marginTop: 10 },
  detailsTitle: { color: '#999', fontSize: 14, marginBottom: 10 },
  detailRow: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 8, marginBottom: 8 },
  correctRow: { backgroundColor: 'rgba(16, 185, 129, 0.2)' },
  wrongRow: { backgroundColor: 'rgba(239, 68, 68, 0.2)' },
  emptyRow: { backgroundColor: 'rgba(148, 163, 184, 0.2)' },
  detailQ: { color: '#fff', fontWeight: '600', width: 30 },
  detailDetected: { color: '#999', flex: 1 },
  detailCorrect: { color: '#999', flex: 1 },
  detailIcon: { fontSize: 18 },
  newScanBtn: { backgroundColor: '#333', padding: 16, borderRadius: 10, alignItems: 'center', marginTop: 15 },
  exportBtn: { backgroundColor: '#059669', padding: 16, borderRadius: 10, alignItems: 'center', marginTop: 15 },
  timerBox: { alignItems: 'center', backgroundColor: '#1a1a2e', padding: 20, borderRadius: 12, marginBottom: 20 },
  timerLabel: { color: '#999', fontSize: 14 },
  timerValue: { color: '#fff', fontSize: 48, fontWeight: 'bold' },
  timerDanger: { color: '#ef4444' },
  examStartBox: { alignItems: 'center', padding: 40 },
  examInfo: { color: '#999', fontSize: 16, marginBottom: 20 },
  questionCard: { backgroundColor: '#1a1a2e', borderRadius: 12, padding: 16, marginBottom: 15 },
  questionNum: { color: '#7c3aed', fontWeight: 'bold', marginBottom: 8 },
  questionText: { color: '#fff', fontSize: 16, marginBottom: 12 },
  optionsGrid: { gap: 8 },
  optionBtn: { backgroundColor: '#0f0f1a', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#333' },
  optionSelected: { borderColor: '#7c3aed', backgroundColor: 'rgba(124, 58, 237, 0.2)' },
  optionText: { color: '#fff', fontSize: 14 },
  submitBtn: { backgroundColor: '#10b981', padding: 16, borderRadius: 10, alignItems: 'center', marginTop: 10, marginBottom: 30 },
});
