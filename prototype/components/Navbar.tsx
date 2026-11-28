'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { LogIn, Menu, X } from 'lucide-react';
import { useDevelopmentModal } from '../components/DevelopmentModalProvider';

type NavKey = 'beranda' | 'klub' | 'pemain' | 'event';

export default function Navbar() {
  const { openDevModal } = useDevelopmentModal();
  const [activeNav, setActiveNav] = useState<NavKey>('beranda');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

        {/* Menu Navigasi Desktop + Tombol Login */}
        <div className="hidden md:flex items-center gap-7">
          <nav aria-label="Navigasi utama" className="flex items-center gap-6 text-xs">
            <Link
              href="/"
              onClick={() => setActiveNav('beranda')}
              className={navLinkClass('beranda')}
            >
              Beranda
            </Link>

            <Link
              href="/#klub"
              // type="button"
              onClick={() => {
                setActiveNav('klub');
                // openDevModal('Direktori Klub Terdaftar');
              }}
              className={navLinkClass('klub')}
            >
              Klub
            </Link>

            <Link
              href="/#pemain"
              // type="button"
              onClick={() => {
                setActiveNav('pemain');
                // openDevModal('Direktori Pemain');
              }}
              className={navLinkClass('pemain')}
            >
              Pemain
            </Link>

            <Link
              href="/events"
              onClick={() => setActiveNav('event')}
              className={navLinkClass('event')}
            >
              Event &amp; Turnamen
            </Link>
          </nav>

          {/* Tombol LOGIN dengan Icon */}
          <button
            type="button"
            onClick={() => openDevModal('Portal Login Akademi & Pelatih')}
            className="min-h-[38px] px-5 py-2 rounded-full bg-[#104C78] hover:bg-[#0B3859] text-white text-xs font-extrabold tracking-wider inline-flex items-center gap-2 shadow-xs transition cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5 text-white" aria-hidden="true" />
            <span>LOGIN</span>
          </button>
        </div>

        {/* Tombol Toggle Mobile */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          aria-expanded={mobileMenuOpen}
          className="md:hidden w-10 h-10 rounded-xl border border-[#104C78]/15 text-[#104C78] flex items-center justify-center"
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
        <div className="md:hidden bg-white border-t border-[#104C78]/10 px-4 py-4 space-y-2">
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

            <Link
              href="/#klub"
              // type="button"
              onClick={() => {
                setActiveNav('klub');
                setMobileMenuOpen(false);
                // openDevModal('Direktori Klub Terdaftar');
              }}
              className={navLinkClass('klub')}
            >
              Klub
            </Link>

            <Link
              href="/#pemain"
              // type="button"
              onClick={() => {
                setActiveNav('pemain');
                setMobileMenuOpen(false);
                // openDevModal('Direktori Pemain');
              }}
              className={navLinkClass('pemain')}
            >
              Pemain
            </Link>

            <Link
              href="/events"
              onClick={() => {
                setActiveNav('event');
                setMobileMenuOpen(false);
              }}
              className={navLinkClass('event')}
            >
              Event &amp; Turnamen
            </Link>
          </nav>

          <div className="pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openDevModal('Portal Login Akademi & Pelatih');
              }}
              className="w-full min-h-[40px] px-5 py-2 rounded-full bg-[#104C78] hover:bg-[#0B3859] text-white text-xs font-extrabold tracking-wider inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5 text-white" aria-hidden="true" />
              <span>LOGIN</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}