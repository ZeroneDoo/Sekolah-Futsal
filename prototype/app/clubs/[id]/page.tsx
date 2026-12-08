'use client';

import { Suspense, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  Shield,
} from 'lucide-react';
import { CLUB_REGISTRATION_OPTIONS } from '../../../data/parentDashboardData';

const DEFAULT_CLUB_PLACEHOLDER = '/assets/img/placeholder_club.png';

function ClubCircleLogo({
  logoUrl,
  alt,
  sizeClass = 'w-20 h-20',
}: {
  logoUrl?: string;
  alt: string;
  sizeClass?: string;
}) {
  // Simpan URL yang gagal dimuat, bukan menyalin props ke state lewat effect.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const desiredSrc = logoUrl || DEFAULT_CLUB_PLACEHOLDER;
  const src = failedSrc === desiredSrc ? DEFAULT_CLUB_PLACEHOLDER : desiredSrc;

  return (
    <div
      className={`${sizeClass} rounded-full bg-white p-1.5 border border-[#104C78]/15 shadow-xs overflow-hidden shrink-0`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        width={96}
        height={96}
        onError={() => {
          if (src !== DEFAULT_CLUB_PLACEHOLDER) {
            setFailedSrc(desiredSrc);
          }
        }}
        className="w-full h-full object-cover rounded-full"
      />
    </div>
  );
}

function ClubDetailContent() {
  const params = useParams();
  const router = useRouter();
  const clubId = typeof params?.id === 'string' ? params.id : '';

  const club = useMemo(
    () => CLUB_REGISTRATION_OPTIONS.find((item) => item.id === clubId) ?? null,
    [clubId]
  );

  if (!club) {
    return (
      <div className="min-h-screen w-full bg-[#F4F8FA] flex items-center justify-center px-4">
        <div className="max-w-md w-full rounded-3xl bg-white border border-[#104C78]/15 p-8 text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-[#EAF3F8] text-[#104C78] flex items-center justify-center mx-auto">
            <Shield className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-extrabold text-[#104C78]">
            Profil Klub Belum Tersedia
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Data klub yang Anda buka belum terdaftar atau masih dalam proses verifikasi oleh mitra akademi.
          </p>
          <Link
            href="/"
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#104C78] hover:bg-[#0B3859] text-white text-xs font-extrabold inline-flex items-center gap-2 transition"
          >
            <ArrowLeft className="w-4 h-4 text-white" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </div>
    );
  }

  const registerHref = `/daftar?role=wali&club=${club.id}`;

  const whatsappAskHref = `https://wa.me/${club.adminWhatsapp}?text=${encodeURIComponent(
    `Halo Admin ${club.name}, saya ingin bertanya mengenai pendaftaran siswa baru di klub ini.`
  )}`;

  return (
    <div className="min-h-screen w-full bg-[#F4F8FA] text-[#1E293B] pb-16">
      {/* BAR NAVIGASI ATAS */}
      <div className="bg-white border-b border-[#104C78]/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="min-h-[42px] px-3.5 py-2 rounded-xl hover:bg-[#EAF3F8] text-xs font-extrabold text-[#104C78] inline-flex items-center gap-1.5 transition"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>

          <span className="px-3 py-1 rounded-full bg-[#EAF3F8] text-[#104C78] text-[11px] font-extrabold">
            Profil Akademi &amp; Klub
          </span>
        </div>
      </div>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 space-y-6">
        {/* KARTU HEADER PROFIL KLUB */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#EAF3F8] via-[#F2F8F9] to-white border border-[#104C78]/15 p-6 sm:p-8 shadow-xs">
          <div
            aria-hidden="true"
            className="absolute bottom-0 right-0 w-36 h-24 bg-[#1C8E98]/[0.12]"
            style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }}
          />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
              <ClubCircleLogo
                logoUrl={club.logoUrl}
                alt={`Logo ${club.name}`}
                sizeClass="w-22 h-22 sm:w-24 sm:h-24"
              />

              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-[#104C78] text-white text-[11px] font-extrabold">
                    Pendaftaran Dibuka
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-[#104C78]/15 text-[#104C78] text-[11px] font-bold">
                    {club.ageRangeLabel}
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#104C78] tracking-tight">
                  {club.name}
                </h1>

                <p className="text-xs sm:text-sm font-semibold text-slate-600">
                  {club.tagline}
                </p>
              </div>
            </div>

            {/* Tombol Utama Daftar ke Klub Ini */}
            <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => router.push(registerHref)}
                className="min-h-[50px] px-6 py-3 rounded-2xl bg-[#104C78] hover:bg-[#0B3859] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
              >
                <span>Daftarkan Anak ke Klub Ini</span>
                <ArrowRight className="w-4 h-4 text-white" aria-hidden="true" />
              </button>

              <a
                href={whatsappAskHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-white hover:bg-[#F8FAFC] border border-[#104C78]/20 text-[#104C78] text-xs font-extrabold inline-flex items-center justify-center gap-2 transition"
              >
                <MessageCircle className="w-4 h-4 text-[#1C8E98]" aria-hidden="true" />
                <span>Tanya Admin via WhatsApp</span>
              </a>
            </div>
          </div>
        </section>

        {/* INFORMASI JADWAL, LOKASI, & TENTANG KLUB */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Kolom Kiri: Tentang & Fasilitas */}
          <section className="lg:col-span-7 rounded-3xl bg-white border border-[#104C78]/12 p-6 space-y-5">
            <div className="space-y-2">
              <h2 className="text-base sm:text-lg font-extrabold text-[#104C78]">
                Tentang Akademi
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {club.description}
              </p>
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-3">
              <h3 className="text-sm font-extrabold text-[#104C78]">
                Fasilitas &amp; Program Latihan
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {club.facilities.map((item) => (
                  <li
                    key={item}
                    className="rounded-xl bg-[#F8FBFD] border border-[#104C78]/10 px-3.5 py-2.5 flex items-start gap-2 text-xs font-semibold text-[#1E293B]"
                  >
                    <CheckCircle2
                      className="w-4 h-4 text-[#1C8E98] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Kolom Kanan: Lokasi & Jadwal Utama */}
          <aside className="lg:col-span-5 rounded-3xl bg-white border border-[#104C78]/12 p-6 space-y-4">
            <h2 className="text-base sm:text-lg font-extrabold text-[#104C78]">
              Lokasi &amp; Jadwal Latihan
            </h2>

            <div className="space-y-3.5 text-xs sm:text-sm">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#EAF3F8] text-[#104C78] flex items-center justify-center shrink-0">
                  <Calendar className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Hari Latihan Rutin</p>
                  <p className="font-extrabold text-[#104C78]">{club.scheduleSummary}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#EAF3F8] text-[#104C78] flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Jam Latihan</p>
                  <p className="font-extrabold text-[#104C78]">{club.trainingTime}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#EAF3F8] text-[#104C78] flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs text-slate-500">Lapangan Latihan ({club.city})</p>
                  <p className="font-bold text-[#1E293B] leading-snug">{club.address}</p>
                  <a
                    href={club.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-extrabold text-[#1C8E98] hover:text-[#104C78] transition"
                  >
                    <span>Buka di Google Maps</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

/**
 * useParams() adalah data runtime, jadi komponen yang memakainya
 * harus dibungkus Suspense agar tidak memblokir prerender halaman.
 */
export default function ClubDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full bg-[#F4F8FA] flex items-center justify-center text-xs font-extrabold text-[#104C78]">
          Memuat profil klub...
        </div>
      }
    >
      <ClubDetailContent />
    </Suspense>
  );
}