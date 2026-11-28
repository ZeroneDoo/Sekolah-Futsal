'use client';

import { useState, useEffect } from 'react';
import SectionHeading from '../components/SectionHeading';
import {
  TOP_CLUBS,
  HERO_COLLAGE_COLS,
  NEW_PLAYERS,
  EventItem,
  FEATURED_EVENTS,
  HERO_GALLERY_ITEMS,
} from '../data/mockData';
import {
  Calendar,
  Shield,
  MapPin,
  Phone,
  X,
  CheckCircle2,
  ArrowUpRight,
  UserPlus,
  Send,
  Layers,
  Users,
} from 'lucide-react';
import ClubCarousel from '../components/ClubCarousel';
import SectionAccentShape from '../components/SectionAccentShape';
import PlayerCarousel from '../components/PlayerCarousel';
import { useDevelopmentModal } from '../components/DevelopmentModalProvider';
import EventLogoBadge from '../components/EventLogoBadge';
import SafeImage from '../components/SafeImage';
import HeroGalleryStatic from '../components/HeroGalleryStatic';
import Link from 'next/link';

export default function LandingPage() {
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [clubSubmitted, setClubSubmitted] = useState(false);

  const { openDevModal } = useDevelopmentModal()

  const [clubTab, setClubTab] = useState<'Semua' | 'Baru Ditambahkan'>('Semua');

  const displayedClubs =
    clubTab === 'Semua'
      ? TOP_CLUBS
      : TOP_CLUBS.filter((club) => club.filterTag === 'Baru Ditambahkan');

  const mainEvent = FEATURED_EVENTS[0];
  const sideEvents = FEATURED_EVENTS.slice(1);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsRegisterModalOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <>
      <div>
        {/* 1. HERO SECTION COMPACT */}
        <section className="relative bg-linear-to-br from-[#EAF3F8] via-[#F6FAFC] to-white overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-full lg:w-1/2 pointer-events-none overflow-hidden"
          >
            <div
              className="w-full h-full opacity-[0.35]"
              style={{
                backgroundImage: 'radial-gradient(#104C78 1px, transparent 1px)',
                backgroundSize: '20px 20px',
              }}
            />
            <div className="absolute inset-0 bg-linear-to-r from-transparent via-[#F6FAFC]/75 to-white" />
            <div
              className="absolute bottom-0 left-0 w-44 h-24 bg-[#104C78]/[0.07]"
              style={{ clipPath: 'polygon(0 25%, 100% 100%, 0 100%)' }}
            />
            <div
              className="absolute bottom-0 left-0 w-28 h-16 bg-[#1C8E98]/12"
              style={{ clipPath: 'polygon(0 0, 100% 100%, 0 100%)' }}
            />
          </div>

          <div className="max-w-360 mx-auto px-3 sm:px-5 lg:px-6 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center min-h-95 lg:h-102.5">
              {/* Sisi Kiri */}
              <div className="lg:col-span-5 py-8 lg:py-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    {/* Facebook */}
                    <Link
                      href="https://facebook.com"
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Facebook Sekolah Futsal"
                      className="w-9 h-9 rounded-full overflow-hidden hover:opacity-90 hover:scale-105 flex items-center justify-center transition"
                    >
                      <svg
                        className="w-full h-full"
                        viewBox="0 0 16 16"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        aria-hidden="true"
                      >
                        <circle cx="8" cy="8" r="8" fill="#1877F2" />
                        <path
                          fill="#ffffff"
                          d="M10.725 10.023L11.035 8H9.094V6.687c0-.553.27-1.093 1.14-1.093h.883V3.87s-.801-.137-1.567-.137c-1.6 0-2.644.97-2.644 2.724V8H5.13v2.023h1.777v4.892a7.037 7.037 0 002.188 0v-4.892h1.63z"
                        />
                      </svg>
                    </Link>

                    {/* Instagram */}
                    <Link
                      href="https://instagram.com"
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Instagram Sekolah Futsal"
                      className="w-9 h-9 rounded-full overflow-hidden hover:opacity-90 hover:scale-105 flex items-center justify-center transition"
                    >
                      <svg
                        className="w-full h-full"
                        xmlns="http://www.w3.org/2000/svg"
                        xmlnsXlink="http://www.w3.org/1999/xlink"
                        viewBox="0 0 512 512"
                        aria-hidden="true"
                      >
                        <defs>
                          <radialGradient id="ig-grad-a" cx=".4" cy="1" r="1">
                            <stop offset=".1" stopColor="#fd5" />
                            <stop offset=".5" stopColor="#ff543e" />
                            <stop offset="1" stopColor="#c837ab" />
                          </radialGradient>
                          <linearGradient id="ig-grad-c" x2=".2" y2="1">
                            <stop offset=".1" stopColor="#3771c8" />
                            <stop offset=".5" stopColor="#60f" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <circle cx="256" cy="256" r="256" fill="url(#ig-grad-a)" />
                        <circle cx="256" cy="256" r="256" fill="url(#ig-grad-c)" />
                        <g fill="none" stroke="#ffffff" strokeWidth="32">
                          <rect width="290" height="290" x="111" y="111" rx="76" />
                          <circle cx="256" cy="256" r="68" />
                          <circle cx="342" cy="170" r="8" fill="#ffffff" stroke="none" />
                        </g>
                      </svg>
                    </Link>

                    {/* TikTok */}
                    <Link
                      href="https://tiktok.com"
                      target="_blank"
                      rel="noreferrer"
                      aria-label="TikTok Sekolah Futsal"
                      className="w-9 h-9 rounded-full bg-black hover:opacity-90 hover:scale-105 text-white flex items-center justify-center transition"
                    >
                      <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                      </svg>
                    </Link>
                  </div>
                  <div className="text-[10px] font-extrabold tracking-wider text-[#1E293B] leading-tight uppercase">
                    <p>Connect With</p>
                    <p className="text-[#104C78]">Our Social Media</p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-[#104C78] leading-[1.22]">
                    Sekolah Futsal Modern, Berbasis Sistem Aplikasi
                  </h1>
                  <p className="text-[11px] font-bold tracking-[0.16em] text-slate-600 uppercase">
                    BERSAMA | BERPROSES | BERPRESTASI
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      openDevModal()
                    }}
                    className="min-h-10.5 px-5 py-2 rounded-lg bg-[#104C78] text-white hover:bg-[#0B3859] font-bold text-xs inline-flex items-center gap-2 transition"
                  >
                    <UserPlus className="w-4 h-4 text-white" aria-hidden="true" />
                    <span>Daftar Sekarang</span>
                  </button>

                  <Link
                    href="https://wa.me/62811117540"
                    target="_blank"
                    rel="noreferrer"
                    className="min-h-10.5 px-3.5 rounded-lg bg-white/90 border border-[#104C78]/15 inline-flex items-center gap-2 text-xs font-bold text-[#1E293B] hover:border-[#1C8E98] hover:text-[#1C8E98] transition"
                  >
                    <span className="w-6 h-6 rounded-full bg-[#F2F8F9] text-[#1C8E98] flex items-center justify-center">
                      <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    <span>0811-117-540</span>
                  </Link>
                </div>

                <div className="pt-3 border-t border-[#104C78]/10 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-semibold text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#104C78]" />
                    Manajemen Klub
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#1C8E98]" />
                    Rapor Evaluasi Pelatih
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#104C78]" />
                    Pantauan Orang Tua
                  </span>
                </div>
              </div>

              {/* Sisi Kanan: Kolase Foto Marquee */}
              <div
                className={`lg:col-span-7 relative h-80 lg:h-102.5 overflow-hidden hero-marquee-container`}
              >
                <HeroGalleryStatic items={HERO_GALLERY_ITEMS} />
              </div>
            </div>
          </div>

        </section>
        {/* Marquee Logo Sponsor */}
        <div className="h-2 w-full bg-gradient-to-r from-[#104C78] via-[#1C8E98] to-[#104C78]" />
        {/* <div className="bg-white border-b border-[#104C78]/15 py-3.5 overflow-hidden">
        <div className="animate-horizontal-marquee gap-12 items-center">
          {[...SPONSOR_LOGOS, ...SPONSOR_LOGOS].map((sponsor, idx) => (
            <a
              key={`${sponsor.id}-${idx}`}
              href={sponsor.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              title={`Kunjungi website resmi ${sponsor.name}`}
              className="group inline-flex items-center gap-1.5 px-3 py-1 rounded-lg hover:bg-[#F2F8F9] transition shrink-0"
            >
              <SafeImage
                src={sponsor.logoUrl}
                alt={`Logo sponsor ${sponsor.name}`}
                width={130}
                height={44}
                className="h-9 w-auto object-contain grayscale opacity-80 group-hover:grayscale-0 group-hover:opacity-100 transition"
              />
              <ArrowUpRight
                className="w-3.5 h-3.5 text-slate-400 opacity-0 group-hover:opacity-100 group-hover:text-[#1C8E98] transition"
                aria-hidden="true"
              />
            </a>
          ))}
        </div>
      </div> */}

        {/* 2. SECTION EVENT & TURNAMEN */}
        <section id="event" className="relative py-10 bg-white overflow-hidden">
          <SectionAccentShape position="top-right" withDots />

          <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 relative z-10">
            {/* Header Section */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <SectionHeading
                icon={Calendar}
                eyebrow="Turnamen & Kompetisi"
                title="SEDANG BERLANGSUNG"
              />

              <button
                type="button"
                onClick={() => openDevModal('Direktori Semua Event & Turnamen')}
                className="min-h-[38px] px-5 py-2 rounded-full bg-[#104C78] hover:bg-[#0B3859] text-white text-xs font-extrabold tracking-wider inline-flex items-center gap-1.5 transition cursor-pointer"
              >
                <span>LIHAT SEMUA EVENT</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-white" aria-hidden="true" />
              </button>
            </div>

            {/* Grid Utama: 1 Kartu Event Berlangsung (Kiri) + 3 Slot Coming Soon (Kanan) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              {/* Kartu Kiri: 1 Event Sedang Berlangsung */}
              {mainEvent && (
                <div
                  onClick={() => {
                    if (mainEvent.externalUrl) {
                      window.open(mainEvent.externalUrl, '_blank', 'noopener,noreferrer');
                    } else {
                      openDevModal(`Detail Event: ${mainEvent.title}`);
                    }
                  }}
                  className="lg:col-span-6 sf-card overflow-hidden flex flex-col justify-between text-left group hover:border-[#1C8E98] transition cursor-pointer"
                >
                  {/* Bagian Atas Solid Navy + Garis Aksen Teal */}
                  <div className="relative bg-[#104C78] text-white px-6 pt-5 pb-6 overflow-hidden">
                    <div
                      aria-hidden="true"
                      className="absolute bottom-0 right-0 w-28 h-16 bg-[#1C8E98]/25 pointer-events-none"
                      style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }}
                    />

                    {/* Baris Label Kategori & Status */}
                    <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-5">
                      <span className="px-3 py-1 rounded-lg bg-white/12 text-white text-[11px] font-bold">
                        {mainEvent.category}
                      </span>
                      <span className="px-3 py-1 rounded-md bg-[#1C8E98] text-white text-[11px] font-extrabold inline-flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-white" aria-hidden="true" />
                        <span>{mainEvent.status}</span>
                      </span>
                    </div>

                    {/* Logo Statis Event + Judul Turnamen */}
                    <div className="relative z-10 flex items-center gap-4">
                      <EventLogoBadge
                        logoUrl={mainEvent.logoUrl}
                        title={mainEvent.title}
                        size="lg"
                      />
                      <div className="space-y-1 min-w-0">
                        {mainEvent.subtitle && (
                          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#7CE0E6]">
                            {mainEvent.subtitle}
                          </p>
                        )}
                        <h3 className="text-lg sm:text-xl font-extrabold leading-snug text-white">
                          {mainEvent.title}
                        </h3>
                      </div>
                    </div>
                  </div>

                  {/* Garis Pemisah Teal */}
                  <div aria-hidden="true" className="h-1 w-full bg-[#1C8E98]" />

                  {/* Bagian Bawah Putih Terang: Jadwal, Lokasi & Aksi */}
                  <div className="flex-1 bg-white px-6 py-4 flex flex-col justify-between gap-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-700">
                      {/* Kotak Tanggal */}
                      <div className="flex items-center gap-2 rounded-lg bg-[#F2F8F9] border border-[#104C78]/10 px-3 py-2">
                        <Calendar className="w-4 h-4 text-[#1C8E98] shrink-0" aria-hidden="true" />
                        <span className="font-semibold text-[#104C78]">{mainEvent.date}</span>
                      </div>

                      {/* Kotak Lokasi -> Langsung ke Google Maps */}
                      {mainEvent.mapsUrl ? (
                        <a
                          href={mainEvent.mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          title="Buka lokasi venue di Google Maps"
                          className="flex items-center justify-between gap-2 rounded-lg bg-[#F2F8F9] hover:bg-[#EAF3F8] border border-[#104C78]/10 hover:border-[#1C8E98] px-3 py-2 transition group/loc"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <MapPin className="w-4 h-4 text-[#1C8E98] shrink-0" aria-hidden="true" />
                            <span className="font-medium text-slate-700 group-hover/loc:text-[#104C78] truncate">
                              {mainEvent.location}
                            </span>
                          </div>
                          <ArrowUpRight className="w-3.5 h-3.5 text-[#1C8E98] shrink-0" aria-hidden="true" />
                        </a>
                      ) : (
                        <div className="flex items-center gap-2 rounded-lg bg-[#F2F8F9] border border-[#104C78]/10 px-3 py-2">
                          <MapPin className="w-4 h-4 text-[#1C8E98] shrink-0" aria-hidden="true" />
                          <span className="font-medium text-slate-700 truncate">
                            {mainEvent.location}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Baris Bawah: Tautan Lihat Lokasi & Kunjungi Event */}
                    <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                      {mainEvent.mapsUrl ? (
                        <a
                          href={mainEvent.mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="font-bold text-[#1C8E98] hover:text-[#104C78] inline-flex items-center gap-1 transition"
                        >
                          <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Lihat Lokasi</span>
                        </a>
                      ) : (
                        <span className="text-slate-500">
                          Buka halaman resmi jadwal &amp; klasemen turnamen
                        </span>
                      )}

                      {mainEvent.externalUrl ? (
                        <a
                          href={mainEvent.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="font-extrabold text-[#104C78] group-hover:text-[#1C8E98] inline-flex items-center gap-1 shrink-0 transition ml-auto"
                        >
                          <span>Kunjungi Event</span>
                          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openDevModal(`Detail Event: ${mainEvent.title}`);
                          }}
                          className="font-extrabold text-[#104C78] group-hover:text-[#1C8E98] inline-flex items-center gap-1 shrink-0 transition ml-auto cursor-pointer"
                        >
                          <span>Kunjungi Event</span>
                          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Daftar Kanan: 3 Slot Coming Soon */}
              <div className="lg:col-span-6 flex flex-col justify-between gap-3.5">
                {sideEvents.map((ev: EventItem) => (
                  <div
                    key={ev.id}
                    className="sf-card px-4 py-3.5 flex items-center justify-between gap-4 border border-[#104C78]/10 bg-white"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      {/* Placeholder Logo dengan Icon Kalender */}
                      <EventLogoBadge
                        logoUrl={ev.logoUrl}
                        title={ev.title}
                        size="md"
                      />

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-md bg-[#EAF3F8] text-[#104C78] text-[10px] font-extrabold">
                            {ev.status}
                          </span>
                          <span className="text-[11px] font-medium text-slate-500 truncate">
                            {ev.category}
                          </span>
                        </div>

                        <h3 className="text-sm font-extrabold text-[#104C78] mt-1 truncate">
                          {ev.title}
                        </h3>

                        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-[#1C8E98]" aria-hidden="true" />
                            <span>{ev.date}</span>
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-[#1C8E98]" aria-hidden="true" />
                            <span>{ev.location}</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    <span className="text-[11px] font-bold text-slate-400 shrink-0 hidden sm:inline">
                      Segera Hadir
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 3. EKOSISTEM MANAJEMEN KLUB */}

        {/* 4. KLUB FUTSAL (EMBLA CAROUSEL + FILTER + LIHAT SEMUA KLUB) */}
        <section id="klub" className="py-10 bg-[#F2F8F9]">
          <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6">
            {/* Baris Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex flex-wrap items-center gap-4">
                <SectionHeading
                  icon={Shield}
                  // eyebrow="Direktori Akademi"
                  title="KLUB"
                />

                <div role="tablist" aria-label="Filter kategori klub" className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={clubTab === 'Semua'}
                    onClick={() => setClubTab('Semua')}
                    className={`min-h-[36px] px-4 py-1.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 transition ${clubTab === 'Semua'
                      ? 'bg-[#104C78] text-white'
                      : 'bg-white text-[#1E293B] border border-[#104C78]/15 hover:border-[#104C78]'
                      }`}
                  >
                    <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Semua Klub</span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={clubTab === 'Baru Ditambahkan'}
                    onClick={() => setClubTab('Baru Ditambahkan')}
                    className={`min-h-[36px] px-4 py-1.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 transition ${clubTab === 'Baru Ditambahkan'
                      ? 'bg-[#104C78] text-white'
                      : 'bg-white text-[#1E293B] border border-[#104C78]/15 hover:border-[#104C78]'
                      }`}
                  >
                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Baru Ditambahkan</span>
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => openDevModal('Direktori Pemain')}
                className="min-h-[38px] px-5 py-2 rounded-full bg-[#104C78] hover:bg-[#0B3859] text-white text-xs font-extrabold tracking-wider inline-flex items-center gap-1.5 transition"
              >
                <span>LIHAT SEMUA KLUB</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-white" aria-hidden="true" />
              </button>
            </div>

            {/* Komponen Embla Carousel */}
            <ClubCarousel clubs={displayedClubs} />
          </div>
        </section>

        {/* 5. SECTION PEMAIN (CAROUSEL BARU DITAMBAHKAN & LIHAT SEMUA PEMAIN) */}
        <section id="pemain" className="relative py-10 bg-white border-t border-[#104C78]/10 overflow-hidden">
          <SectionAccentShape position="bottom-left" />

          <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 relative z-10">
            {/* Baris Header: Judul + Pill Baru Ditambahkan + Tombol Lihat Semua Pemain */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex flex-wrap items-center gap-4">
                <SectionHeading
                  icon={Users}
                  // eyebrow="Direktori Pemain"
                  title="PEMAIN"
                />

                <div className="flex items-center gap-2">
                  <span className="min-h-[36px] px-4 py-1.5 rounded-full bg-[#104C78] text-white text-xs font-extrabold inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Baru Ditambahkan</span>
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => openDevModal()}
                className="min-h-[38px] px-5 py-2 rounded-full bg-[#104C78] hover:bg-[#0B3859] text-white text-xs font-extrabold tracking-wider inline-flex items-center gap-1.5 transition"
              >
                <span>LIHAT SEMUA PEMAIN</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-white" aria-hidden="true" />
              </button>
            </div>

            {/* Komponen Embla Carousel Pemain */}
            <PlayerCarousel players={NEW_PLAYERS} />
          </div>
        </section>

        {/* MODAL PENDAFTARAN KLUB */}
        {
          isRegisterModalOpen && (
            <div
              id="daftar-klub"
              role="dialog"
              aria-modal="true"
              aria-labelledby="modal-club-title"
              className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
            >
              <div className="bg-white rounded-2xl max-w-md w-full p-6 relative border border-[#104C78]/20 shadow-xl">
                <button
                  type="button"
                  onClick={() => setIsRegisterModalOpen(false)}
                  aria-label="Tutup modal pendaftaran"
                  className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-[#F2F8F9] text-[#104C78] flex items-center justify-center hover:bg-slate-200"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>

                {!clubSubmitted ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setClubSubmitted(true);
                    }}
                    className="space-y-3.5"
                  >
                    <div>
                      <h3 id="modal-club-title" className="text-lg font-extrabold text-[#104C78]">
                        Daftarkan Klub Futsal
                      </h3>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Mulai kelola pemain, paket kelas, dan rapor penilaian akademi Anda.
                      </p>
                    </div>

                    <div>
                      <label htmlFor="clubName" className="block text-xs font-bold text-[#1E293B] mb-1">
                        Nama Klub / Akademi
                      </label>
                      <input
                        id="clubName"
                        type="text"
                        required
                        placeholder="Contoh: Garuda Muda Futsal"
                        className="w-full px-3 py-2 rounded-lg bg-[#F2F8F9] border border-[#104C78]/20 text-sm text-[#1E293B]"
                      />
                    </div>

                    <div>
                      <label htmlFor="clubCity" className="block text-xs font-bold text-[#1E293B] mb-1">
                        Kota Domisili
                      </label>
                      <input
                        id="clubCity"
                        type="text"
                        required
                        placeholder="Contoh: Depok"
                        className="w-full px-3 py-2 rounded-lg bg-[#F2F8F9] border border-[#104C78]/20 text-sm text-[#1E293B]"
                      />
                    </div>

                    <div>
                      <label htmlFor="clubPhone" className="block text-xs font-bold text-[#1E293B] mb-1">
                        Nomor WhatsApp Pemilik
                      </label>
                      <input
                        id="clubPhone"
                        type="tel"
                        required
                        placeholder="0812-xxxx-xxxx"
                        className="w-full px-3 py-2 rounded-lg bg-[#F2F8F9] border border-[#104C78]/20 text-sm text-[#1E293B]"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full min-h-[42px] py-2.5 rounded-lg bg-[#104C78] text-white font-bold text-sm hover:bg-[#0B3859] inline-flex items-center justify-center gap-2 transition"
                    >
                      <Send className="w-4 h-4 text-[#7CE0E6]" aria-hidden="true" />
                      <span>Kirim Pengajuan Klub</span>
                    </button>
                  </form>
                ) : (
                  <div className="text-center py-5 space-y-2.5">
                    <CheckCircle2 className="w-11 h-11 text-[#1C8E98] mx-auto" aria-hidden="true" />
                    <h3 className="text-base font-extrabold text-[#104C78]">Pengajuan Diterima</h3>
                    <p className="text-xs text-slate-600">
                      Tim administrator Sekolah Futsal akan menghubungi nomor WhatsApp Anda untuk aktivasi akun pemilik klub.
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsRegisterModalOpen(false)}
                      className="mt-2 min-h-[38px] px-5 py-2 rounded-lg bg-[#104C78] text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Selesai</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )
        }
      </div >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'SportsOrganization',
            name: 'Sekolah Futsal',
            url: 'https://sekolahfutsal.com',
            logo: 'https://sekolahfutsal.com/assets/img/sekolah_futsal_logo.png',
            sport: 'Futsal',
            sameAs: [
              'https://facebook.com',
              'https://instagram.com',
              'https://tiktok.com',
            ],
          }),
        }}
      />
    </>
  );
}