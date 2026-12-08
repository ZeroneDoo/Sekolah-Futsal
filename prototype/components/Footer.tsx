'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import SectionAccentShape from '../components/SectionAccentShape';
import { useDevelopmentModal } from './DevelopmentModalProvider';

/** Halaman yang tidak memakai Footer publik */
const HIDDEN_PATH_PREFIXES = ['/login', '/dashboard', '/daftar'];

function FooterContent() {
  const { openDevModal } = useDevelopmentModal();
  const pathname = usePathname();

  if (HIDDEN_PATH_PREFIXES.some((prefix) => pathname?.startsWith(prefix))) {
    return null;
  }

  return (
    <footer className="relative bg-linear-to-br from-[#EAF3F8] via-[#F2F8F9] to-white border-t border-[#104C78]/15 text-[#1E293B] overflow-hidden">
      {/* Garis Aksen Atas Navy-Teal (Selaras dengan Marquee Sponsor Hero) */}
      <div
        aria-hidden="true"
        className="h-1.5 w-full bg-linear-to-r from-[#104C78] via-[#1C8E98] to-[#104C78]"
      />

      {/* Tekstur Titik Mikro Halus di Kiri Atas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 w-72 h-40 opacity-[0.25]"
        style={{
          backgroundImage: 'radial-gradient(#104C78 1px, transparent 1px)',
          backgroundSize: '20px 20px',
          maskImage: 'radial-gradient(circle at top left, black 25%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(circle at top left, black 25%, transparent 75%)',
        }}
      />

      {/* Potongan Diagonal Ganda di Kanan Bawah */}
      <SectionAccentShape position="bottom-right" />

      <div className="max-w-360 mx-auto px-3 sm:px-5 lg:px-6 pt-9 pb-7 relative z-10">
        {/* Baris Atas: Identitas Logo & Navigasi */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-7 border-b border-[#104C78]/10">
          {/* Kolom Kiri: Logo & Deskripsi Singkat */}
          <div className="space-y-2.5 max-w-md">
            <Link href="/" className="inline-flex items-center">
              <Image
                src="/assets/img/sekolah_futsal_logo.png"
                alt="Logo Sekolah Futsal"
                width={170}
                height={48}
                className="h-10 w-auto object-contain"
              />
            </Link>
            <p className="text-xs text-slate-600 leading-relaxed">
              Platform manajemen akademi futsal, penilaian perkembangan pemain, dan direktori turnamen resmi.
            </p>
          </div>

          {/* Kolom Kanan: Link Navigasi Horizontal */}
          <nav
            aria-label="Navigasi footer"
            className="flex flex-wrap items-center gap-x-7 gap-y-2.5 text-xs font-extrabold text-[#104C78]"
          >
            <button
              type="button"
              onClick={() => openDevModal()}
              className="hover:text-[#1C8E98] transition cursor-pointer"
            >
              Beranda
            </button>
            <button
              type="button"
              onClick={() => openDevModal()}
              className="hover:text-[#1C8E98] transition cursor-pointer"
            >
              Klub Terdaftar
            </button>
            <button
              type="button"
              onClick={() => openDevModal()}
              className="hover:text-[#1C8E98] transition cursor-pointer"
            >
              Pemain
            </button>
            <button
              type="button"
              onClick={() => openDevModal()}
              className="hover:text-[#1C8E98] transition cursor-pointer"
            >
              Event &amp; Turnamen
            </button>
          </nav>
        </div>

        {/* Baris Bawah: Copyright & Kontak Admin */}
        <div className="pt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 text-xs text-slate-600">
          <p>© 2026 Sekolah Futsal Indonesia &amp; Alego Sport Eo. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <a
              href="https://wa.me/62811117540"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#104C78] font-medium transition"
            >
              WhatsApp: 0811-117-540
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

/**
 * usePathname() adalah data runtime, jadi komponen yang memakainya
 * harus dibungkus Suspense agar tidak memblokir prerender halaman.
 */
export default function Footer() {
  return (
    <Suspense fallback={null}>
      <FooterContent />
    </Suspense>
  );
}