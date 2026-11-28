'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import {
  Calendar,
  MapPin,
  ArrowUpRight,
  Search,
  SlidersHorizontal,
  RotateCcw,
} from 'lucide-react';
import { FEATURED_EVENTS, EventItem } from '../../data/mockData';
import { useDevelopmentModal } from '../../components/DevelopmentModalProvider';

type StatusFilter = 'Semua' | 'Aktif' | 'Segera Hadir';

function EventLogoBadge({
  logoUrl,
  title,
  size = 'md',
}: {
  logoUrl?: string;
  title: string;
  size?: 'md' | 'lg';
}) {
  const [hasError, setHasError] = useState(false);
  const showImage = Boolean(logoUrl) && !hasError;

  const boxSize = size === 'lg' ? 'w-16 h-16 rounded-2xl' : 'w-14 h-14 rounded-2xl';
  const iconSize = size === 'lg' ? 'w-7 h-7' : 'w-6 h-6';

  if (showImage && logoUrl) {
    return (
      <div
        className={`${boxSize} bg-white border border-[#104C78]/15 p-1.5 overflow-hidden shrink-0 flex items-center justify-center`}
      >
        <Image
          src={logoUrl}
          alt={`Logo ${title}`}
          width={64}
          height={64}
          onError={() => setHasError(true)}
          className="w-full h-full object-contain rounded-xl"
        />
      </div>
    );
  }

  return (
    <div
      aria-label={`Placeholder logo ${title}`}
      className={`${boxSize} bg-gradient-to-br from-[#EAF3F8] to-[#F2F8F9] border border-[#104C78]/15 text-[#104C78] shrink-0 flex items-center justify-center relative overflow-hidden`}
    >
      <div
        aria-hidden="true"
        className="absolute bottom-0 right-0 w-7 h-5 bg-[#1C8E98]/15"
        style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }}
      />
      <Calendar className={`${iconSize} relative z-10 text-[#104C78]`} aria-hidden="true" />
    </div>
  );
}

export default function EventsPage() {
  const { openDevModal } = useDevelopmentModal();

  // Event aktif pertama (disamakan dengan landing page)
  const activeEvent = FEATURED_EVENTS.find((ev) => !ev.isPlaceholder) || FEATURED_EVENTS[0];

  // Daftar semua slot event Coming Soon
  const allEventsList = useMemo(
    () => FEATURED_EVENTS.filter((ev) => ev.isPlaceholder),
    []
  );

  // State Search & Filter Status pada Section "Semua Event"
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('Semua');

  const filteredEvents = useMemo(() => {
    return allEventsList.filter((ev) => {
      const matchesStatus =
        statusFilter === 'Semua'
          ? true
          : statusFilter === 'Segera Hadir'
          ? ev.status === 'Segera Hadir'
          : ev.status !== 'Segera Hadir';

      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        q === '' ||
        ev.title.toLowerCase().includes(q) ||
        ev.category.toLowerCase().includes(q) ||
        ev.location.toLowerCase().includes(q);

      return matchesStatus && matchesQuery;
    });
  }, [allEventsList, statusFilter, searchQuery]);

  const resetFilters = () => {
    setSearchQuery('');
    setStatusFilter('Semua');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B]">
      {/* HEADER HALAMAN DIREKTORI EVENT */}
      <section className="relative bg-gradient-to-br from-[#EAF3F8] via-[#F2F8F9] to-white border-b border-[#104C78]/12 overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute bottom-0 right-0 w-56 h-32 bg-[#1C8E98]/[0.10] pointer-events-none"
          style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }}
        />

        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 py-8 sm:py-10 relative z-10">
          <div className="max-w-2xl space-y-2">
            {/* <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#104C78]/15 text-[11px] font-extrabold uppercase tracking-wider text-[#1C8E98]">
              <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Direktori Kompetisi Resmi</span>
            </div> */}
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#104C78] tracking-tight">
              Event &amp; Turnamen Futsal
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Pantau jadwal pertandingan turnamen yang sedang berlangsung atau cek kalender
              kompetisi akademi yang akan segera dibuka.
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 py-8 space-y-12">
        {/* SECTION 1: SEDANG BERLANGSUNG (Disamakan dengan Landing Page) */}
        <section aria-labelledby="heading-sedang-berlangsung" className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#EAF3F8] border border-[#104C78]/15 text-[#104C78] flex items-center justify-center shrink-0">
              <Calendar className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="heading-sedang-berlangsung"
                className="text-base sm:text-lg font-extrabold text-[#104C78] tracking-tight"
              >
                SEDANG BERLANGSUNG
              </h2>
            </div>
          </div>

          {activeEvent && (
            <div className="max-w-3xl">
              <div
                onClick={() => {
                  if (activeEvent.externalUrl) {
                    window.open(activeEvent.externalUrl, '_blank', 'noopener,noreferrer');
                  } else {
                    openDevModal(`Detail Event: ${activeEvent.title}`);
                  }
                }}
                className="sf-card overflow-hidden flex flex-col justify-between text-left group hover:border-[#1C8E98] transition cursor-pointer"
              >
                {/* Bagian Atas Solid Navy */}
                <div className="relative bg-[#104C78] text-white px-6 pt-5 pb-6 overflow-hidden">
                  <div
                    aria-hidden="true"
                    className="absolute bottom-0 right-0 w-28 h-16 bg-[#1C8E98]/25 pointer-events-none"
                    style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }}
                  />

                  <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-5">
                    <span className="px-3 py-1 rounded-lg bg-white/12 text-white text-[11px] font-bold">
                      {activeEvent.category}
                    </span>
                    <span className="px-3 py-1 rounded-md bg-[#1C8E98] text-white text-[11px] font-extrabold inline-flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-white" aria-hidden="true" />
                      <span>{activeEvent.status}</span>
                    </span>
                  </div>

                  <div className="relative z-10 flex items-center gap-4">
                    <EventLogoBadge
                      logoUrl={activeEvent.logoUrl}
                      title={activeEvent.title}
                      size="lg"
                    />
                    <div className="space-y-1 min-w-0">
                      {activeEvent.subtitle && (
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#7CE0E6]">
                          {activeEvent.subtitle}
                        </p>
                      )}
                      <h3 className="text-lg sm:text-xl font-extrabold leading-snug text-white">
                        {activeEvent.title}
                      </h3>
                    </div>
                  </div>
                </div>

                {/* Garis Pemisah Teal */}
                <div aria-hidden="true" className="h-1 w-full bg-[#1C8E98]" />

                {/* Bagian Bawah Putih Terang */}
                <div className="bg-white px-6 py-4 flex flex-col justify-between gap-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-700">
                    <div className="flex items-center gap-2 rounded-lg bg-[#F2F8F9] border border-[#104C78]/10 px-3 py-2">
                      <Calendar className="w-4 h-4 text-[#1C8E98] shrink-0" aria-hidden="true" />
                      <span className="font-semibold text-[#104C78]">{activeEvent.date}</span>
                    </div>

                    {activeEvent.mapsUrl ? (
                      <a
                        href={activeEvent.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        title="Buka lokasi venue di Google Maps"
                        className="flex items-center justify-between gap-2 rounded-lg bg-[#F2F8F9] hover:bg-[#EAF3F8] border border-[#104C78]/10 hover:border-[#1C8E98] px-3 py-2 transition group/loc"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <MapPin className="w-4 h-4 text-[#1C8E98] shrink-0" aria-hidden="true" />
                          <span className="font-medium text-slate-700 group-hover/loc:text-[#104C78] truncate">
                            {activeEvent.location}
                          </span>
                        </div>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#1C8E98] shrink-0" aria-hidden="true" />
                      </a>
                    ) : (
                      <div className="flex items-center gap-2 rounded-lg bg-[#F2F8F9] border border-[#104C78]/10 px-3 py-2">
                        <MapPin className="w-4 h-4 text-[#1C8E98] shrink-0" aria-hidden="true" />
                        <span className="font-medium text-slate-700 truncate">
                          {activeEvent.location}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                    {activeEvent.mapsUrl ? (
                      <a
                        href={activeEvent.mapsUrl}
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

                    {activeEvent.externalUrl ? (
                      <a
                        href={activeEvent.externalUrl}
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
                          openDevModal(`Detail Event: ${activeEvent.title}`);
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
            </div>
          )}
        </section>

        {/* SECTION 2: SEMUA EVENT (Filter Status & Search + Slot Coming Soon) */}
        <section aria-labelledby="heading-semua-event" className="space-y-5 pt-4 border-t border-[#104C78]/10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#EAF3F8] border border-[#104C78]/15 text-[#104C78] flex items-center justify-center shrink-0">
                <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h2
                  id="heading-semua-event"
                  className="text-base sm:text-lg font-extrabold text-[#104C78] tracking-tight"
                >
                  SEMUA EVENT
                </h2>
              </div>
            </div>
          </div>

          {/* Bar Filter Status & Pencarian */}
          <div className="sf-card p-3.5 sm:p-4 bg-white flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3.5">
            {/* Filter Status */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(['Semua', 'Aktif', 'Segera Hadir'] as StatusFilter[]).map((status) => {
                const isSelected = statusFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                      isSelected
                        ? 'bg-[#104C78] text-white'
                        : 'bg-[#F2F8F9] text-slate-600 hover:bg-[#EAF3F8] hover:text-[#104C78]'
                    }`}
                  >
                    {status === 'Aktif' ? 'Sedang Berlangsung' : status}
                  </button>
                );
              })}
            </div>

            {/* Kotak Pencarian */}
            <div className="relative w-full sm:w-72">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama turnamen atau lokasi..."
                aria-label="Cari turnamen atau lokasi"
                className="w-full min-h-[36px] pl-9 pr-3 py-1.5 rounded-xl bg-[#F2F8F9] border border-[#104C78]/15 focus:border-[#1C8E98] focus:bg-white focus:outline-none text-xs text-[#1E293B] placeholder:text-slate-400 transition"
              />
            </div>
          </div>

          {/* Grid Daftar Semua Event (Coming Soon) */}
          {filteredEvents.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredEvents.map((ev: EventItem) => (
                <article
                  key={ev.id}
                  className="sf-card p-5 bg-white border border-[#104C78]/12 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <EventLogoBadge
                        logoUrl={ev.logoUrl}
                        title={ev.title}
                        size="md"
                      />
                      <span className="px-2.5 py-1 rounded-md bg-[#EAF3F8] text-[#104C78] text-[10px] font-extrabold">
                        {ev.status}
                      </span>
                    </div>

                    <div className="mt-4 space-y-1">
                      <p className="text-[11px] font-bold text-[#1C8E98]">
                        {ev.category}
                      </p>
                      <h3 className="text-base font-extrabold text-[#104C78]">
                        {ev.title}
                      </h3>
                    </div>

                    <div className="mt-3 space-y-1.5 text-xs text-slate-500">
                      <p className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-[#1C8E98] shrink-0" aria-hidden="true" />
                        <span>{ev.date}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-[#1C8E98] shrink-0" aria-hidden="true" />
                        <span>{ev.location}</span>
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-medium">
                      Pendaftaran belum dibuka
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#F2F8F9] text-[#104C78]/70 font-bold text-[11px]">
                      Segera Hadir
                    </span>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="sf-card p-8 bg-white text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#EAF3F8] text-[#104C78] mx-auto flex items-center justify-center">
                <Calendar className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-extrabold text-[#104C78]">
                  Belum Ada Turnamen Sesuai Filter
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Jadwal kompetisi untuk status atau kata kunci tersebut belum tersedia.
                  Silakan atur ulang filter untuk melihat kalender yang akan datang.
                </p>
              </div>
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[38px] px-4 py-2 rounded-xl bg-[#104C78] hover:bg-[#0B3859] text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset Filter</span>
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}