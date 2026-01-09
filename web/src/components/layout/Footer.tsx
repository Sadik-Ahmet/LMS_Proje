import Link from 'next/link';
import { cn } from '@/lib/utils';

interface FooterProps {
    className?: string;
}

const footerLinks = {
    product: [
        { label: 'Özellikler', href: '/features' },
        { label: 'Fiyatlandırma', href: '/pricing' },
        { label: 'SSS', href: '/faq' },
        { label: 'Demo', href: '/demo' },
    ],
    company: [
        { label: 'Hakkımızda', href: '/about' },
        { label: 'Blog', href: '/blog' },
        { label: 'Kariyer', href: '/careers' },
        { label: 'İletişim', href: '/contact' },
    ],
    legal: [
        { label: 'Gizlilik Politikası', href: '/privacy' },
        { label: 'Kullanım Şartları', href: '/terms' },
        { label: 'KVKK', href: '/kvkk' },
        { label: 'Çerez Politikası', href: '/cookies' },
    ],
    social: [
        { label: 'Twitter', href: 'https://twitter.com', icon: '𝕏' },
        { label: 'LinkedIn', href: 'https://linkedin.com', icon: 'in' },
        { label: 'GitHub', href: 'https://github.com', icon: '⌘' },
        { label: 'YouTube', href: 'https://youtube.com', icon: '▶' },
    ],
};

export const Footer = ({ className }: FooterProps) => {
    const currentYear = new Date().getFullYear();

    return (
        <footer className={cn('bg-[var(--bg-secondary)] border-t border-[var(--border-default)]', className)}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                {/* Main Footer Content */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-8 lg:gap-16">
                    {/* Brand Column */}
                    <div className="col-span-2 md:col-span-1">
                        <Link href="/" className="flex items-center gap-2 mb-4">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--primary-500)] to-[var(--secondary-500)] flex items-center justify-center">
                                <span className="text-white font-bold text-xl">L</span>
                            </div>
                            <span className="text-xl font-bold text-[var(--text-primary)]">LMS</span>
                        </Link>
                        <p className="text-sm text-[var(--text-secondary)] mb-6">
                            Modern ve güvenli öğrenme yönetim sistemi. Eğitimi dijitalleştirin.
                        </p>

                        {/* Social Links */}
                        <div className="flex items-center gap-3">
                            {footerLinks.social.map((link) => (
                                <a
                                    key={link.label}
                                    href={link.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-10 h-10 flex items-center justify-center rounded-xl bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
                                    aria-label={link.label}
                                >
                                    <span className="text-sm font-bold">{link.icon}</span>
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Product Links */}
                    <div>
                        <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Ürün</h4>
                        <ul className="space-y-3">
                            {footerLinks.product.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="text-sm text-[var(--text-secondary)] hover:text-[var(--primary-400)] transition-colors"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Company Links */}
                    <div>
                        <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Şirket</h4>
                        <ul className="space-y-3">
                            {footerLinks.company.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="text-sm text-[var(--text-secondary)] hover:text-[var(--primary-400)] transition-colors"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Legal Links */}
                    <div>
                        <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Yasal</h4>
                        <ul className="space-y-3">
                            {footerLinks.legal.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="text-sm text-[var(--text-secondary)] hover:text-[var(--primary-400)] transition-colors"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Newsletter */}
                    <div className="col-span-2 md:col-span-1">
                        <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Bülten</h4>
                        <p className="text-sm text-[var(--text-secondary)] mb-4">
                            En son haberler ve güncellemeler için abone olun.
                        </p>
                        <form className="flex gap-2">
                            <input
                                type="email"
                                placeholder="E-posta adresiniz"
                                className="flex-1 px-4 py-2.5 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-default)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary-500)]/30 focus:border-[var(--primary-500)]"
                            />
                            <button
                                type="submit"
                                className="px-4 py-2.5 rounded-xl bg-[var(--primary-600)] text-white text-sm font-medium hover:bg-[var(--primary-500)] transition-colors"
                            >
                                Abone Ol
                            </button>
                        </form>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="mt-16 pt-8 border-t border-[var(--border-default)] flex flex-col md:flex-row items-center justify-between gap-4">
                    <p className="text-sm text-[var(--text-muted)]">
                        © {currentYear} LMS Platform. Tüm hakları saklıdır.
                    </p>
                    <div className="flex items-center gap-6">
                        <span className="text-sm text-[var(--text-muted)]">
                            Built with ❤️ in Turkey
                        </span>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
