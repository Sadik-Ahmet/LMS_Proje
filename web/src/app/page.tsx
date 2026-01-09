'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Play,
  BookOpen,
  Shield,
  Smartphone,
  BarChart3,
  Users,
  Award,
  Clock,
  CheckCircle,
  ArrowRight,
  Sparkles,
  Zap,
  Globe,
  ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui';
import { Footer } from '@/components/layout';
import { useLocale } from '@/contexts';

// Animation variants
const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.3 }
  }
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5 } }
};

// Stats data
const stats = [
  { value: '50K+', label: 'Aktif Kullanıcı', icon: Users },
  { value: '500+', label: 'Ders', icon: BookOpen },
  { value: '10K+', label: 'Sertifika', icon: Award },
  { value: '99.9%', label: 'Uptime', icon: Clock },
];

// Features data
const features = [
  {
    icon: BookOpen,
    title: 'Zengin İçerik Desteği',
    description: 'Video, PDF, SCORM, H5P ve daha fazla içerik türü ile interaktif eğitim deneyimi.',
    color: 'from-purple-500 to-indigo-500',
  },
  {
    icon: Shield,
    title: 'Güvenli Sınav Ortamı',
    description: 'Safe Exam Browser ve AI destekli proctoring ile kopya çekmeye karşı tam koruma.',
    color: 'from-blue-500 to-cyan-500',
  },
  {
    icon: Smartphone,
    title: 'Mobil Uyumlu',
    description: 'iOS ve Android native uygulamaları ile her yerden, her zaman öğrenme.',
    color: 'from-emerald-500 to-teal-500',
  },
  {
    icon: BarChart3,
    title: 'Detaylı Analitik',
    description: 'Gerçek zamanlı raporlar ve öğrenci performans takibi ile veriye dayalı kararlar.',
    color: 'from-orange-500 to-amber-500',
  },
  {
    icon: Zap,
    title: 'Hızlı & Modern',
    description: 'Next.js 16 ve React 19 ile saniye altında sayfa yüklemeleri.',
    color: 'from-rose-500 to-pink-500',
  },
  {
    icon: Globe,
    title: 'Çoklu Dil Desteği',
    description: 'Türkçe, İngilizce ve Almanca ile küresel erişilebilirlik.',
    color: 'from-violet-500 to-purple-500',
  },
];

// Testimonials
const testimonials = [
  {
    quote: 'LMS platformu sayesinde uzaktan eğitim süreçlerimizi tamamen dijitalleştirdik. Öğrenci memnuniyeti %40 arttı.',
    author: 'Dr. Ayşe Yılmaz',
    role: 'Eğitim Direktörü',
    company: 'ABC Üniversitesi',
    avatar: 'AY',
  },
  {
    quote: 'Optik okuyucu modülü tek başına inanılmaz zaman kazandırıyor. 10.000 sınav kağıdını dakikalar içinde değerlendirdik.',
    author: 'Mehmet Kaya',
    role: 'BT Müdürü',
    company: 'XYZ Koleji',
    avatar: 'MK',
  },
  {
    quote: 'Safe Exam Browser entegrasyonu ile sınav güvenliği konusundaki tüm endişelerimiz ortadan kalktı.',
    author: 'Prof. Dr. Ali Demir',
    role: 'Rektör Yardımcısı',
    company: 'DEF Üniversitesi',
    avatar: 'AD',
  },
];

export default function HomePage() {
  const { t } = useLocale();

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] overflow-hidden">
      {/* Background Effects */}
      <div className="fixed inset-0 bg-mesh pointer-events-none" />
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-[var(--primary-600)]/10 rounded-full blur-3xl pointer-events-none" />

      {/* Navigation */}
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="sticky top-0 z-50 glass border-b border-[var(--border-default)]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--primary-500)] to-[var(--secondary-500)] flex items-center justify-center shadow-lg shadow-[var(--primary-600)]/25">
                <span className="text-white font-bold text-xl">L</span>
              </div>
              <span className="text-xl font-bold text-[var(--text-primary)]">LMS Platform</span>
            </Link>

            <div className="hidden md:flex items-center gap-8">
              <Link href="#features" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
                Özellikler
              </Link>
              <Link href="#testimonials" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
                Referanslar
              </Link>
              <Link href="#pricing" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
                Fiyatlandırma
              </Link>
            </div>

            <div className="flex items-center gap-3">
              <Link href="/login">
                <Button variant="ghost">Giriş Yap</Button>
              </Link>
              <Link href="/register">
                <Button rightIcon={<ArrowRight className="w-4 h-4" />}>
                  Başla
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 lg:pt-32 lg:pb-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--primary-600)]/20 border border-[var(--primary-500)]/30 mb-8"
            >
              <Sparkles className="w-4 h-4 text-[var(--primary-400)]" />
              <span className="text-sm font-medium text-[var(--primary-300)]">Yeni özellikler eklendi!</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-7xl font-extrabold mb-8 leading-tight"
            >
              <span className="text-[var(--text-primary)]">Eğitimin </span>
              <span className="text-gradient-hero">Geleceğine</span>
              <br />
              <span className="text-[var(--text-primary)]">Hoş Geldiniz</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg sm:text-xl text-[var(--text-secondary)] mb-10 max-w-2xl mx-auto leading-relaxed"
            >
              Modern, güvenli ve kapsamlı öğrenme yönetim sistemi ile eğitimi dijitalleştirin.
              Video, SCORM, quiz ve optik okuyucu desteği tek platformda.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link href="/register">
                <Button size="xl" rightIcon={<ArrowRight className="w-5 h-5" />} className="px-8">
                  Ücretsiz Deneyin
                </Button>
              </Link>
              <Link href="#demo">
                <Button size="xl" variant="outline" leftIcon={<Play className="w-5 h-5" />} className="px-8">
                  Demo İzle
                </Button>
              </Link>
            </motion.div>
          </div>

          {/* Stats */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mt-24 grid grid-cols-2 md:grid-cols-4 gap-6 lg:gap-8"
          >
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                variants={fadeInUp}
                className="text-center p-6 rounded-2xl glass hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <stat.icon className="w-8 h-8 text-[var(--primary-400)] mx-auto mb-4" />
                <div className="text-3xl lg:text-4xl font-bold text-[var(--text-primary)] mb-2">
                  {stat.value}
                </div>
                <div className="text-sm text-[var(--text-secondary)]">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 lg:py-32 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl lg:text-5xl font-bold text-[var(--text-primary)] mb-4">
              Güçlü Özellikler
            </h2>
            <p className="text-lg text-[var(--text-secondary)] max-w-2xl mx-auto">
              LMS platformumuz, modern eğitim ihtiyaçlarınız için eksiksiz çözümler sunar.
            </p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8"
          >
            {features.map((feature, index) => (
              <motion.div
                key={index}
                variants={fadeInUp}
                className="group p-8 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-default)] hover:border-[var(--primary-500)]/50 transition-all duration-300 hover:shadow-xl hover:shadow-[var(--primary-600)]/10"
              >
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  <feature.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-[var(--text-primary)] mb-3">
                  {feature.title}
                </h3>
                <p className="text-[var(--text-secondary)] leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-24 lg:py-32 bg-[var(--bg-secondary)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl lg:text-5xl font-bold text-[var(--text-primary)] mb-4">
              Müşterilerimiz Ne Diyor?
            </h2>
            <p className="text-lg text-[var(--text-secondary)] max-w-2xl mx-auto">
              Binlerce kurum LMS platformumuzu tercih ediyor.
            </p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid md:grid-cols-3 gap-8"
          >
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                variants={fadeInUp}
                className="p-8 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-default)]"
              >
                <div className="flex items-center gap-1 mb-6">
                  {[...Array(5)].map((_, i) => (
                    <svg key={i} className="w-5 h-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-[var(--text-secondary)] mb-6 leading-relaxed">
                  "{testimonial.quote}"
                </p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--primary-500)] to-[var(--secondary-500)] flex items-center justify-center text-white font-semibold">
                    {testimonial.avatar}
                  </div>
                  <div>
                    <div className="font-semibold text-[var(--text-primary)]">{testimonial.author}</div>
                    <div className="text-sm text-[var(--text-secondary)]">
                      {testimonial.role}, {testimonial.company}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 lg:py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--primary-600)] to-[var(--secondary-600)]" />
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl lg:text-5xl font-bold text-white mb-6">
              Eğitimi Dönüştürmeye Hazır mısınız?
            </h2>
            <p className="text-lg text-white/80 mb-10 max-w-2xl mx-auto">
              14 günlük ücretsiz deneme ile LMS platformunun tüm özelliklerini keşfedin.
              Kredi kartı gerekmez.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register">
                <Button
                  size="xl"
                  variant="outline"
                  className="bg-white text-[var(--primary-600)] border-white hover:bg-white/90 px-8"
                >
                  Ücretsiz Başla
                </Button>
              </Link>
              <Link href="/contact">
                <Button
                  size="xl"
                  variant="ghost"
                  className="text-white border-white/30 hover:bg-white/10"
                  rightIcon={<ChevronRight className="w-5 h-5" />}
                >
                  İletişime Geç
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
}
