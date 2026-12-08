'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  Briefcase,
  ChevronDown,
  ClipboardCheck,
  GraduationCap,
  LogIn,
  Menu,
  Users,
  X,
} from 'lucide-react';
import { useDevelopmentModal } from './DevelopmentModalProvider';

type NavKey = 'beranda' | 'klub' | 'pemain' | 'event';

/** Halaman yang tidak memakai Navbar publik (selaras dengan Footer) */
const HIDDEN_PATH_PREFIXES = ['/login', '/dashboard', '/daftar'];

const LOGIN_PORTAL_OPTIONS = [
  {
    key: 'wali',
    label: 'Wali Siswa',
    href: '/login?role=wali',
    icon: Users,
  },
  {
    key: 'siswa',
    label: 'Siswa',
    href: '/login?role=siswa',
    icon: GraduationCap,
  },
  {
    key: 'mitra',
    label: 'Mitra',
    href: '/login?role=mitra',
    icon: Briefcase,
  },
  {
    key: 'pelatih',
    label: 'Pelatih',
    href: '/login?role=pelatih',
    icon: ClipboardCheck,
  },
] as const;

function NavbarContent() {
  const pathname = usePathname();
  const { openDevModal } = useDevelopmentModal();

  const [activeNav, setActiveNav] = useState<NavKey>('beranda');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loginDropdownOpen, setLoginDropdownOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const loginTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!loginDropdownOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setLoginDropdownOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLoginDropdownOpen(false);
        loginTriggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [loginDropdownOpen]);

  if (HIDDEN_PATH_PREFIXES.some((prefix) => pathname?.startsWith(prefix))) {
    return null;
  }

  const navLinkClass = (key: NavKey) => {
    const isActive = activeNav === key;
    return [
      'relative py-1.5 font-extrabold transition-colors duration-200 cursor-pointer',
      'after:content-[""] after:absolute after:left-0 after:bottom-0 after:h-[2.5px] after:w-full after:rounded-full after:bg-[#1C8E98]',
      'after:origin-left after:transition-transform after:duration-300 after:ease-out',
      isActive
        ? 'text-[#104C78] after:scale-x-100'
        : 'text-[#1E293B] hover:text-[#104C78] after:scale-x-0 hover:after:scale-x-100',
    ].join(' ');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-[#104C78]/10">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 h-16 flex items-center justify-between gap-4">
        {/* Logo Sekolah Futsal */}
        <Link
          href="/"
          onClick={() => setActiveNav('beranda')}
          className="inline-flex items-center gap-2.5 shrink-0"
        >
          <Image
            src="/assets/img/sekolah_futsal_logo.png"
            alt="Logo Sekolah Futsal"
            width={160}
            height={44}
            priority
            className="h-9 sm:h-10 w-auto object-contain"
          />
        </Link>

        {/* Menu Navigasi Desktop + Dropdown Login */}
        <div className="hidden md:flex items-center gap-7">
          <nav aria-label="Navigasi utama" className="flex items-center gap-6 text-xs">
            <Link
              href="/"
              onClick={() => setActiveNav('beranda')}
              className={navLinkClass('beranda')}
            >
              Beranda
            </Link>

            <button
              type="button"
              onClick={() => {
                setActiveNav('klub');
                openDevModal('Direktori Klub Terdaftar');
              }}
              className={navLinkClass('klub')}
            >
              Klub
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveNav('pemain');
                openDevModal('Direktori Pemain');
              }}
              className={navLinkClass('pemain')}
            >
              Pemain
            </button>

            <Link
              href="/#event"
              onClick={() => setActiveNav('event')}
              className={navLinkClass('event')}
            >
              Event &amp; Turnamen
            </Link>
          </nav>

          {/* Dropdown Tombol LOGIN */}
          <div ref={dropdownRef} className="relative">
            <button
              ref={loginTriggerRef}
              type="button"
              onClick={() => setLoginDropdownOpen((prev) => !prev)}
              aria-haspopup="menu"
              aria-expanded={loginDropdownOpen}
              className="min-h-[44px] px-5 py-2 rounded-full bg-[#104C78] hover:bg-[#0B3859] text-white text-xs font-extrabold tracking-wider inline-flex items-center gap-2 shadow-xs transition cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5 text-white" aria-hidden="true" />
              <span className="text-white">LOGIN</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-white transition-transform duration-200 ${
                  loginDropdownOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {loginDropdownOpen && (
              <div
                role="menu"
                aria-label="Pilih portal masuk"
                className="absolute right-0 mt-2.5 w-60 rounded-2xl bg-white border border-[#104C78]/15 shadow-[0_16px_36px_rgba(16,76,120,0.14)] p-2 z-50 space-y-1"
              >
                {LOGIN_PORTAL_OPTIONS.map((option) => {
                  const Icon = option.icon;
                  return (
                    <Link
                      key={option.key}
                      role="menuitem"
                      href={option.href}
                      onClick={() => setLoginDropdownOpen(false)}
                      className="min-h-[46px] px-3 py-2 rounded-xl hover:bg-[#EAF3F8] flex items-center gap-3 transition group"
                    >
                      <div className="w-8 h-8 rounded-lg bg-[#EAF3F8] group-hover:bg-[#104C78] text-[#104C78] group-hover:text-white flex items-center justify-center shrink-0 transition">
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <span className="text-xs font-extrabold text-[#104C78]">
                        {option.label}
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Tombol Toggle Mobile */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          aria-expanded={mobileMenuOpen}
          className="md:hidden w-11 h-11 rounded-xl border border-[#104C78]/15 text-[#104C78] flex items-center justify-center cursor-pointer"
        >
          {mobileMenuOpen ? (
            <X className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Menu className="w-5 h-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Dropdown Navigasi Mobile */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-[#104C78]/10 px-4 py-4 space-y-3">
          <nav aria-label="Navigasi mobile" className="flex flex-col items-start gap-2.5 text-xs">
            <Link
              href="/"
              onClick={() => {
                setActiveNav('beranda');
                setMobileMenuOpen(false);
              }}
              className={navLinkClass('beranda')}
            >
              Beranda
            </Link>

            <button
              type="button"
              onClick={() => {
                setActiveNav('klub');
                setMobileMenuOpen(false);
                openDevModal('Direktori Klub Terdaftar');
              }}
              className={navLinkClass('klub')}
            >
              Klub
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveNav('pemain');
                setMobileMenuOpen(false);
                openDevModal('Direktori Pemain');
              }}
              className={navLinkClass('pemain')}
            >
              Pemain
            </button>

            <Link
              href="/#event"
              onClick={() => {
                setActiveNav('event');
                setMobileMenuOpen(false);
              }}
              className={navLinkClass('event')}
            >
              Event &amp; Turnamen
            </Link>
          </nav>

          {/* 4 Pilihan Login Mobile */}
          <div className="pt-3 border-t border-slate-100 space-y-2">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              Masuk Portal
            </p>
            <div className="grid grid-cols-2 gap-2">
              {LOGIN_PORTAL_OPTIONS.map((option) => {
                const Icon = option.icon;
                return (
                  <Link
                    key={option.key}
                    href={option.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="min-h-[44px] px-3 py-2.5 rounded-xl bg-[#104C78] hover:bg-[#0B3859] text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 transition"
                  >
                    <Icon className="w-4 h-4 text-white shrink-0" aria-hidden="true" />
                    <span className="text-white">{option.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

/**
 * usePathname() adalah data runtime, jadi komponen yang memakainya
 * harus dibungkus Suspense agar tidak memblokir prerender halaman.
 */
export default function Navbar() {
  return (
    <Suspense fallback={null}>
      <NavbarContent />
    </Suspense>
  );
}