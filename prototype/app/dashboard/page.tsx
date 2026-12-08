'use client';

import {
  KeyboardEvent,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import useEmblaCarousel from 'embla-carousel-react';
import {
  ArrowLeft,
  Award,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  FileText,
  LogOut,
  MapPin,
  Shield,
  TrendingUp,
  Trophy,
  User,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import {
  AttendanceRecord,
  DEMO_PARENT_ACCOUNT,
  getRegisteredStudentsServerSnapshot,
  getRegisteredStudentsSnapshot,
  StudentAthlete,
  StudentEventAnnouncement,
  subscribeRegisteredStudents,
  TrainingScheduleItem,
} from '../../data/parentDashboardData';

interface ParentSessionInfo {
  parentName: string;
  email: string;
}

const SESSION_STORAGE_KEY = 'sf_parent_session';

const DETAIL_TABS = [
  { key: 'jadwal', label: 'Jadwal', icon: Calendar },
  { key: 'event', label: 'Event', icon: Trophy },
  { key: 'rapor', label: 'Rapor', icon: Award },
  { key: 'evaluasi', label: 'Evaluasi', icon: FileText },
] as const;

function subscribeParentSession(callback: () => void) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', callback);
  return () => window.removeEventListener('storage', callback);
}

function getParentSessionSnapshot(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(SESSION_STORAGE_KEY);
  } catch {
    return null;
  }
}

function getParentSessionServerSnapshot(): string | null {
  return null;
}

/** Indikator 4 warna: Hijau (>=85), Kuning (75-84), Oranye (60-74), Merah (<60) */
function getScoreIndicator(value: number) {
  if (value >= 85) {
    return {
      label: 'Sangat Baik',
      dotClass: 'bg-emerald-600',
      barClass: 'bg-emerald-600',
      badgeClass: 'bg-emerald-50 text-emerald-900 border-emerald-200',
      boxClass: 'bg-emerald-50/70 border-emerald-200 text-emerald-950',
      valueClass: 'text-emerald-800',
    };
  }
  if (value >= 75) {
    return {
      label: 'Baik',
      dotClass: 'bg-yellow-500',
      barClass: 'bg-yellow-500',
      badgeClass: 'bg-yellow-50 text-yellow-900 border-yellow-300',
      boxClass: 'bg-yellow-50/70 border-yellow-300 text-yellow-950',
      valueClass: 'text-yellow-800',
    };
  }
  if (value >= 60) {
    return {
      label: 'Cukup',
      dotClass: 'bg-orange-500',
      barClass: 'bg-orange-500',
      badgeClass: 'bg-orange-50 text-orange-900 border-orange-300',
      boxClass: 'bg-orange-50/70 border-orange-300 text-orange-950',
      valueClass: 'text-orange-800',
    };
  }
  return {
    label: 'Kurang',
    dotClass: 'bg-red-600',
    barClass: 'bg-red-600',
    badgeClass: 'bg-red-50 text-red-900 border-red-200',
    boxClass: 'bg-red-50/70 border-red-200 text-red-950',
    valueClass: 'text-red-800',
  };
}

/** Dropdown Avatar Akun Wali Siswa di Navbar */
function NavbarProfileDropdown({
  parentSession,
  onOpenProfile,
  onLogout,
}: {
  parentSession: ParentSessionInfo;
  onOpenProfile: () => void;
  onLogout: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const initials = useMemo(() => {
    const parts = parentSession.parentName.trim().split(/\s+/);
    return parts
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');
  }, [parentSession.parentName]);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscapeKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('keydown', handleEscapeKey);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleEscapeKey);
    };
  }, [isOpen]);

  return (
    <div ref={dropdownRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls="parent-account-dropdown"
        aria-label="Menu akun wali siswa"
        className="min-h-[44px] pl-1.5 pr-2.5 py-1 rounded-full bg-white hover:bg-[#F4F9FB] border border-[#104C78]/20 shadow-2xs inline-flex items-center gap-2 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#104C78]"
      >
        <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#104C78] to-[#1C8E98] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
          {initials || <User className="w-4 h-4" aria-hidden="true" />}
        </span>

        <span className="hidden sm:block text-xs font-extrabold text-[#104C78] max-w-[130px] truncate">
          {parentSession.parentName}
        </span>

        <ChevronDown
          className={`w-4 h-4 text-slate-500 transition-transform duration-150 ${
            isOpen ? 'rotate-180 text-[#104C78]' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          id="parent-account-dropdown"
          role="menu"
          aria-label="Opsi akun"
          className="absolute right-0 mt-2 w-64 rounded-2xl bg-white border border-[#104C78]/15 shadow-[0_18px_40px_rgba(16,76,120,0.16)] overflow-hidden z-40"
        >
          <div className="px-4 py-3.5 bg-gradient-to-r from-[#EAF3F8] to-[#F2F8F9] border-b border-[#104C78]/10">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#104C78] to-[#1C8E98] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                {initials || <User className="w-4 h-4" aria-hidden="true" />}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-[#104C78] truncate">
                  {parentSession.parentName}
                </p>
                <p className="text-[11px] text-slate-600 truncate">
                  {parentSession.email}
                </p>
              </div>
            </div>
          </div>

          <div className="p-1.5 space-y-1">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsOpen(false);
                onOpenProfile();
              }}
              className="w-full min-h-[42px] px-3 py-2 rounded-xl text-left text-xs font-extrabold text-[#1E293B] hover:bg-[#EAF3F8] hover:text-[#104C78] flex items-center gap-2.5 transition cursor-pointer"
            >
              <User className="w-4 h-4 text-[#104C78] shrink-0" aria-hidden="true" />
              <span>Profile</span>
            </button>

            <div className="border-t border-slate-100 my-1" />

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsOpen(false);
                onLogout();
              }}
              className="w-full min-h-[42px] px-3 py-2 rounded-xl text-left text-xs font-extrabold text-red-700 hover:bg-red-50 flex items-center gap-2.5 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-red-600 shrink-0" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Modal Informasi Maintenance untuk Menu Profile */
function ProfileMaintenanceModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="heading-modal-maintenance-profil"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl bg-white border border-[#104C78]/15 shadow-[0_24px_48px_rgba(16,76,120,0.22)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-gradient-to-r from-[#EAF3F8] to-[#F2F8F9] border-b border-[#104C78]/10 flex items-center justify-between gap-3">
          <h2
            id="heading-modal-maintenance-profil"
            className="text-base font-extrabold text-[#104C78]"
          >
            Profil Wali Siswa
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="w-11 h-11 -mr-2 rounded-xl text-slate-600 hover:text-[#104C78] hover:bg-white/80 flex items-center justify-center transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#104C78]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#EAF3F8] border border-[#104C78]/15 text-[#104C78] mx-auto flex items-center justify-center">
            <Wrench className="w-7 h-7 text-[#1C8E98]" aria-hidden="true" />
          </div>

          <div className="space-y-1.5">
            <span className="inline-block px-2.5 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-extrabold">
              Sedang Maintenance
            </span>
            <h3 className="text-base font-extrabold text-[#1E293B]">
              Halaman Profil Sedang Dalam Pemeliharaan
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Fitur pengaturan profil wali siswa sedang dalam tahap pembaruan sistem dan
              akan segera tersedia kembali.
            </p>
          </div>

          <div className="pt-1">
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[44px] px-5 py-2.5 rounded-xl bg-[#104C78] hover:bg-[#0B3859] text-white text-xs font-extrabold transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#104C78]"
            >
              Mengerti
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Foto siswa dengan fallback placeholder ikon User bergaya landing page */
function StudentPhoto({
  student,
  size = 'md',
}: {
  student: StudentAthlete;
  size?: 'md' | 'lg';
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(student.photoUrl && failedSrc !== student.photoUrl);

  const dimensions =
    size === 'lg'
      ? 'w-20 h-20 sm:w-24 sm:h-24 rounded-2xl'
      : 'w-16 h-16 sm:w-20 sm:h-20 rounded-2xl';

  const iconSize =
    size === 'lg' ? 'w-8 h-8 sm:w-9 sm:h-9' : 'w-7 h-7 sm:w-8 sm:h-8';

  return (
    <div
      className={`relative shrink-0 overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center ${dimensions}`}
    >
      {showImage ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={student.photoUrl}
          alt={`Foto ${student.fullName}`}
          onError={() => setFailedSrc(student.photoUrl)}
          className="w-full h-full object-cover"
        />
      ) : (
        <>
          <div
            aria-hidden="true"
            className="absolute bottom-0 right-0 w-7 h-5 bg-[#1C8E98]/[0.15]"
            style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }}
          />
          <div className="relative z-10 w-[72%] h-[72%] rounded-full bg-white shadow-2xs flex items-center justify-center">
            <User className={`${iconSize} text-[#104C78]`} aria-hidden="true" />
          </div>
        </>
      )}
    </div>
  );
}

/** Logo klub dengan fallback placeholder ikon Shield bergaya landing page */
function ClubPhoto({
  clubName,
  clubLogoUrl,
}: {
  clubName: string;
  clubLogoUrl?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showLogo = Boolean(clubLogoUrl && failedSrc !== clubLogoUrl);

  return (
    <div className="w-9 h-9 rounded-full shrink-0 overflow-hidden flex items-center justify-center bg-slate-100 border border-slate-200">
      {showLogo ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={clubLogoUrl}
          alt={`Logo ${clubName}`}
          onError={() => setFailedSrc(clubLogoUrl ?? null)}
          className="w-full h-full object-cover rounded-full"
        />
      ) : (
        <div className="w-[74%] h-[74%] rounded-full bg-white shadow-2xs flex items-center justify-center">
          <Shield className="w-4 h-4 text-[#104C78]" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}

function EventLogo({
  title,
  logoUrl,
}: {
  title: string;
  logoUrl?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showLogo = Boolean(logoUrl && failedSrc !== logoUrl);

  return (
    <div className="w-14 h-14 rounded-2xl shrink-0 overflow-hidden bg-white border border-[#104C78]/15 text-[#104C78] shadow-2xs flex items-center justify-center p-1.5">
      {showLogo ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={logoUrl}
          alt={`Logo ${title}`}
          onError={() => setFailedSrc(logoUrl ?? null)}
          className="w-full h-full object-contain"
        />
      ) : (
        <Trophy className="w-6 h-6 text-[#1C8E98]" aria-hidden="true" />
      )}
    </div>
  );
}

function TournamentCard({ evt }: { evt: StudentEventAnnouncement }) {
  const [failedBanner, setFailedBanner] = useState<string | null>(null);
  const hasBannerImage = Boolean(evt.bannerUrl && failedBanner !== evt.bannerUrl);

  return (
    <article className="rounded-2xl bg-white border border-[#104C78]/15 overflow-hidden shadow-[0_8px_24px_rgba(16,76,120,0.06)] flex flex-col justify-between">
      {hasBannerImage && evt.bannerUrl ? (
        <div className="relative w-full aspect-[16/7] bg-[#EAF3F8] border-b-2 border-[#1C8E98] overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={evt.bannerUrl}
            alt={`Banner ${evt.title}`}
            onError={() => setFailedBanner(evt.bannerUrl ?? null)}
            className="w-full h-full object-cover"
          />
        </div>
      ) : (
        <div className="relative overflow-hidden bg-gradient-to-br from-[#EAF3F8] via-[#F6FAFC] to-white border-b-2 border-[#1C8E98] px-5 py-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden select-none"
          >
            <div
              className="w-full h-full opacity-[0.35]"
              style={{
                backgroundImage: 'radial-gradient(#104C78 1px, transparent 1px)',
                backgroundSize: '20px 20px',
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#F6FAFC]/70 to-white/95" />
            <div
              className="absolute bottom-0 right-0 w-40 h-20 bg-[#104C78]/[0.07]"
              style={{ clipPath: 'polygon(100% 25%, 100% 100%, 0 100%)' }}
            />
            <div
              className="absolute bottom-0 right-0 w-24 h-14 bg-[#1C8E98]/[0.12]"
              style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }}
            />
          </div>

          <div className="relative z-10 flex items-center gap-3.5">
            <EventLogo title={evt.title} logoUrl={evt.logoUrl} />
            <h3 className="text-base sm:text-lg font-extrabold text-[#104C78] leading-snug">
              {evt.title}
            </h3>
          </div>
        </div>
      )}

      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-3.5">
          {hasBannerImage && (
            <div className="flex items-center gap-3.5">
              <EventLogo title={evt.title} logoUrl={evt.logoUrl} />
              <h3 className="text-base sm:text-lg font-extrabold text-[#104C78] leading-snug">
                {evt.title}
              </h3>
            </div>
          )}

          <div className="space-y-2 text-xs text-slate-700">
            <div className="flex items-center gap-2.5 rounded-xl bg-[#F8FBFD] border border-[#104C78]/10 px-3.5 py-2.5">
              <Calendar
                className="w-4 h-4 text-[#1C8E98] shrink-0"
                aria-hidden="true"
              />
              <span className="font-bold text-[#104C78]">{evt.dateLabel}</span>
            </div>

            <div className="flex items-center gap-2.5 rounded-xl bg-[#F8FBFD] border border-[#104C78]/10 px-3.5 py-2.5">
              <Clock
                className="w-4 h-4 text-[#1C8E98] shrink-0"
                aria-hidden="true"
              />
              <span>{evt.timeLabel}</span>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl bg-[#F8FBFD] border border-[#104C78]/10 px-3.5 py-2.5">
              <MapPin
                className="w-4 h-4 text-[#1C8E98] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{evt.venue}</span>
            </div>
          </div>
        </div>

        {evt.mapsUrl && (
          <div className="pt-3 border-t border-slate-100 flex items-center justify-start">
            <a
              href={evt.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] px-3 py-1.5 -ml-3 rounded-xl text-xs font-extrabold text-[#1C8E98] hover:text-[#104C78] hover:bg-[#EAF3F8]/60 inline-flex items-center gap-1.5 transition"
            >
              <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Lihat Lokasi</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>
        )}
      </div>
    </article>
  );
}

function EventAnnouncementsPanel({
  events,
  studentNickname,
}: {
  events: StudentEventAnnouncement[];
  studentNickname: string;
}) {
  return (
    <div className="rounded-2xl bg-white border border-[#104C78]/12 p-5 sm:p-6 shadow-[0_14px_32px_rgba(16,76,120,0.08)] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-[#104C78]" aria-hidden="true" />
          <h2 className="text-lg sm:text-xl font-extrabold text-[#104C78]">
            Event &amp; Turnamen
          </h2>
        </div>

        <span className="px-3 py-1 rounded-lg bg-[#EAF3F8] text-[#104C78] text-xs font-extrabold">
          {events.length} Event
        </span>
      </div>

      {events.length === 0 ? (
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-6 text-center space-y-1.5">
          <p className="text-sm font-extrabold text-[#1E293B]">
            Belum Ada Jadwal Event
          </p>
          <p className="text-xs text-slate-500">
            Informasi turnamen atau uji tanding {studentNickname} akan muncul di sini.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {events.map((evt) => (
            <TournamentCard key={evt.id} evt={evt} />
          ))}
        </div>
      )}
    </div>
  );
}

const MONTH_OPTIONS = [
  { year: 2026, monthIndex: 10, label: 'November 2026' },
  { year: 2026, monthIndex: 11, label: 'Desember 2026' },
];

const DAY_HEADERS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function ScheduleCalendarPanel({
  attendanceHistory,
  schedules,
  attendanceRate,
  attendedCount,
  totalCount,
}: {
  attendanceHistory: AttendanceRecord[];
  schedules: TrainingScheduleItem[];
  attendanceRate: number;
  attendedCount: number;
  totalCount: number;
}) {
  const [monthIdx, setMonthIdx] = useState(1);
  const [selectedIsoDate, setSelectedIsoDate] = useState<string | null>(
    schedules[0]?.isoDate ?? attendanceHistory[0]?.isoDate ?? null
  );

  const currentMonth = MONTH_OPTIONS[monthIdx];

  const attendanceMap = useMemo(() => {
    const map = new Map<string, AttendanceRecord>();
    attendanceHistory.forEach((item) => map.set(item.isoDate, item));
    return map;
  }, [attendanceHistory]);

  const scheduleMap = useMemo(() => {
    const map = new Map<string, TrainingScheduleItem>();
    schedules.forEach((item) => map.set(item.isoDate, item));
    return map;
  }, [schedules]);

  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(
      currentMonth.year,
      currentMonth.monthIndex,
      1
    ).getDay();
    const totalDays = new Date(
      currentMonth.year,
      currentMonth.monthIndex + 1,
      0
    ).getDate();

    const cells: Array<{ day: number | null; isoDate: string | null }> = [];
    for (let i = 0; i < firstDayOfWeek; i += 1) {
      cells.push({ day: null, isoDate: null });
    }
    for (let d = 1; d <= totalDays; d += 1) {
      const mm = String(currentMonth.monthIndex + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      cells.push({
        day: d,
        isoDate: `${currentMonth.year}-${mm}-${dd}`,
      });
    }
    return cells;
  }, [currentMonth]);

  const selectedAttendance = selectedIsoDate
    ? attendanceMap.get(selectedIsoDate)
    : undefined;
  const selectedSchedule = selectedIsoDate
    ? scheduleMap.get(selectedIsoDate)
    : undefined;

  return (
    <div className="rounded-2xl bg-white border border-[#104C78]/12 p-5 sm:p-6 shadow-[0_14px_32px_rgba(16,76,120,0.08)] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-[#104C78]" aria-hidden="true" />
          <h2 className="text-lg sm:text-xl font-extrabold text-[#104C78]">
            Jadwal &amp; Kehadiran
          </h2>
        </div>

        <span className="px-3 py-1 rounded-lg bg-[#EAF3F8] text-[#104C78] text-xs font-extrabold">
          Masuk {attendedCount}/{totalCount} Sesi ({attendanceRate}%)
        </span>
      </div>

      {/* Navigasi Bulan */}
      <div className="flex items-center justify-between gap-2 bg-[#F4F9FB] border border-[#104C78]/12 rounded-xl p-2">
        <button
          type="button"
          onClick={() => setMonthIdx((prev) => Math.max(0, prev - 1))}
          disabled={monthIdx === 0}
          aria-label="Bulan sebelumnya"
          className="min-h-[40px] min-w-[40px] rounded-lg bg-white border border-slate-200 text-[#104C78] hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center shadow-2xs transition cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
        </button>

        <p className="text-sm font-extrabold text-[#104C78]">
          {currentMonth.label}
        </p>

        <button
          type="button"
          onClick={() =>
            setMonthIdx((prev) => Math.min(MONTH_OPTIONS.length - 1, prev + 1))
          }
          disabled={monthIdx === MONTH_OPTIONS.length - 1}
          aria-label="Bulan berikutnya"
          className="min-h-[40px] min-w-[40px] rounded-lg bg-white border border-slate-200 text-[#104C78] hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center shadow-2xs transition cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Grid Kalender 7 Hari */}
      <div>
        <div className="grid grid-cols-7 gap-1.5 text-center mb-2">
          {DAY_HEADERS.map((dayName) => (
            <div
              key={dayName}
              className="text-[11px] font-extrabold text-slate-500 py-1"
            >
              {dayName}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {calendarCells.map((cell, idx) => {
            if (!cell.day || !cell.isoDate) {
              return (
                <div
                  key={`empty-${idx}`}
                  className="h-11 sm:h-12 rounded-xl bg-slate-50/60"
                  aria-hidden="true"
                />
              );
            }

            const att = attendanceMap.get(cell.isoDate);
            const sch = scheduleMap.get(cell.isoDate);
            const isSelected = selectedIsoDate === cell.isoDate;
            const hasEvent = Boolean(att || sch);

            let cellStyle = 'bg-white border-slate-100 text-slate-600';
            let dotColor = '';
            let statusLabel = '';

            if (att?.status === 'Hadir') {
              cellStyle =
                'bg-emerald-50 border-emerald-300 text-emerald-950 font-extrabold';
              dotColor = 'bg-emerald-600';
              statusLabel = 'Hadir';
            } else if (att?.status === 'Izin') {
              cellStyle =
                'bg-yellow-50 border-yellow-300 text-yellow-950 font-extrabold';
              dotColor = 'bg-yellow-500';
              statusLabel = 'Izin';
            } else if (att?.status === 'Tidak Masuk') {
              cellStyle =
                'bg-red-50 border-red-300 text-red-950 font-extrabold';
              dotColor = 'bg-red-600';
              statusLabel = 'Tidak Masuk';
            } else if (sch) {
              cellStyle =
                'bg-[#EAF3F8]/70 border-dashed border-[#104C78]/40 text-[#104C78] font-extrabold';
              dotColor = 'bg-[#104C78]';
              statusLabel = sch.type;
            }

            if (!hasEvent) {
              return (
                <div
                  key={cell.isoDate}
                  className={`h-11 sm:h-12 rounded-xl border flex flex-col items-center justify-center text-xs ${cellStyle}`}
                >
                  <span>{cell.day}</span>
                </div>
              );
            }

            return (
              <button
                key={cell.isoDate}
                type="button"
                onClick={() => setSelectedIsoDate(cell.isoDate)}
                aria-label={`${cell.day} ${currentMonth.label}: ${statusLabel}`}
                aria-pressed={isSelected}
                className={`h-11 sm:h-12 rounded-xl border flex flex-col items-center justify-center gap-1 text-xs transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#104C78] ${cellStyle} ${
                  isSelected ? 'ring-2 ring-[#104C78] ring-offset-1' : ''
                }`}
              >
                <span>{cell.day}</span>
                {dotColor && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${dotColor}`}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Keterangan Warna Kalender */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-xs font-semibold text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#104C78]" aria-hidden="true" />
          Jadwal Mendatang
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" aria-hidden="true" />
          Masuk (Hadir)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-yellow-500" aria-hidden="true" />
          Izin
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-red-600" aria-hidden="true" />
          Tidak Masuk
        </span>
      </div>

      {/* Detail Tanggal Terpilih */}
      {(selectedAttendance || selectedSchedule) && (
        <div className="rounded-xl bg-[#F4F9FB] border border-[#104C78]/15 p-4 space-y-1.5">
          {selectedAttendance && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs sm:text-sm font-extrabold text-[#1E293B]">
                  {selectedAttendance.date} - {selectedAttendance.sessionName}
                </p>
                <span
                  className={`px-2.5 py-0.5 rounded-md border text-[11px] font-extrabold ${
                    selectedAttendance.status === 'Hadir'
                      ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                      : selectedAttendance.status === 'Izin'
                      ? 'bg-yellow-50 text-yellow-900 border-yellow-300'
                      : 'bg-red-50 text-red-900 border-red-200'
                  }`}
                >
                  {selectedAttendance.status}
                </span>
              </div>
              <p className="text-xs text-slate-600">{selectedAttendance.note}</p>
            </>
          )}

          {selectedSchedule && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs sm:text-sm font-extrabold text-[#1E293B]">
                  {selectedSchedule.dayLabel}, {selectedSchedule.dateLabel} -{' '}
                  {selectedSchedule.title}
                </p>
                <span className="px-2.5 py-0.5 rounded-md bg-white border border-[#104C78]/20 text-[#104C78] text-[11px] font-extrabold">
                  {selectedSchedule.type}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#1C8E98]" aria-hidden="true" />
                  {selectedSchedule.time}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#1C8E98]" aria-hidden="true" />
                  {selectedSchedule.venue}
                </span>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/** Elemen latar belakang titik-titik dari kiri atas memudar ke tengah */
function DashboardBackgroundAccent() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-16 bottom-0 overflow-hidden select-none z-0"
    >
      <div
        className="absolute top-0 left-0 w-80 h-80 sm:w-[440px] sm:h-[440px] lg:w-[540px] lg:h-[540px] opacity-35"
        style={{
          backgroundImage: 'radial-gradient(#104C78 1.25px, transparent 1.25px)',
          backgroundSize: '18px 18px',
          maskImage: 'radial-gradient(circle at top left, black 0%, transparent 70%)',
          WebkitMaskImage:
            'radial-gradient(circle at top left, black 0%, transparent 70%)',
        }}
      />
      <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#1C8E98]/[0.08] blur-3xl" />
    </div>
  );
}

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  const rawSession = useSyncExternalStore(
    subscribeParentSession,
    getParentSessionSnapshot,
    getParentSessionServerSnapshot
  );

  const rawRegisteredStudents = useSyncExternalStore(
    subscribeRegisteredStudents,
    getRegisteredStudentsSnapshot,
    getRegisteredStudentsServerSnapshot
  );

  const parentSession = useMemo<ParentSessionInfo>(() => {
    if (!rawSession) {
      return {
        parentName: DEMO_PARENT_ACCOUNT.parentName,
        email: DEMO_PARENT_ACCOUNT.email,
      };
    }

    try {
      const parsed = JSON.parse(rawSession) as Partial<ParentSessionInfo>;
      return {
        parentName: parsed.parentName || DEMO_PARENT_ACCOUNT.parentName,
        email: parsed.email || DEMO_PARENT_ACCOUNT.email,
      };
    } catch {
      return {
        parentName: DEMO_PARENT_ACCOUNT.parentName,
        email: DEMO_PARENT_ACCOUNT.email,
      };
    }
  }, [rawSession]);

  const students = useMemo<StudentAthlete[]>(() => {
    let extraStudents: StudentAthlete[] = [];
    try {
      const parsed = JSON.parse(rawRegisteredStudents);
      if (Array.isArray(parsed)) extraStudents = parsed;
    } catch {
      extraStudents = [];
    }
    return [...extraStudents, ...DEMO_PARENT_ACCOUNT.students];
  }, [rawRegisteredStudents]);

  const studentParam = searchParams.get('student');

  const selectedStudent = useMemo(
    () => students.find((s) => s.id === studentParam) ?? null,
    [students, studentParam]
  );

  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectStudent = (studentId: string) => {
    router.push(`/dashboard?student=${studentId}`);
    scrollToTop();
  };

  const handleBackToStudents = () => {
    router.push('/dashboard');
    scrollToTop();
  };

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    }
    router.push('/login?role=wali');
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-gradient-to-br from-[#E5F1F6] via-[#F2F8F9] to-[#E2EFF6] text-[#1E293B] flex flex-col">
      <DashboardBackgroundAccent />

      {/* TOP BAR */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-[#104C78]/12 shadow-[0_4px_20px_rgba(16,76,120,0.04)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/dashboard" onClick={handleBackToStudents} className="shrink-0">
              <Image
                src="/assets/img/sekolah_futsal_logo.png"
                alt="Logo Sekolah Futsal"
                width={148}
                height={40}
                priority
                className="h-8 sm:h-9 w-auto object-contain"
              />
            </Link>
            <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-lg bg-[#EAF3F8] text-[#104C78] text-[11px] font-extrabold">
              Portal Wali Siswa
            </span>
          </div>

          <NavbarProfileDropdown
            parentSession={parentSession}
            onOpenProfile={() => setIsProfileModalOpen(true)}
            onLogout={handleLogout}
          />
        </div>
      </header>

      {/* KONTEN UTAMA */}
      <main className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* TAMPILAN 1: BERANDA WALI SISWA */}
        {!selectedStudent && (
          <section aria-labelledby="heading-daftar-anak" className="space-y-5">
            <div className="relative overflow-hidden rounded-2xl bg-white border border-[#104C78]/15 p-5 sm:p-6 shadow-[0_14px_32px_rgba(16,76,120,0.09)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 right-0 w-28 h-16 bg-[#1C8E98]/[0.08]"
                style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }}
              />

              <div className="relative z-10 flex items-center justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-slate-600 truncate">
                    Halo, {parentSession.parentName}
                  </p>
                  <h1
                    id="heading-daftar-anak"
                    className="text-2xl sm:text-3xl font-extrabold text-[#104C78] tracking-tight"
                  >
                    Daftar Anak
                  </h1>
                </div>

                {students.length > 0 && (
                  <div className="shrink-0 inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#EAF3F8] border border-[#104C78]/12 text-[#104C78]">
                    <Users className="w-4 h-4 text-[#1C8E98]" aria-hidden="true" />
                    <span className="text-xs font-extrabold">
                      {students.length} Siswa
                    </span>
                  </div>
                )}
              </div>
            </div>

            {students.length === 0 ? (
              <div className="rounded-2xl bg-white border border-[#104C78]/15 p-8 text-center shadow-[0_14px_32px_rgba(16,76,120,0.08)] space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-[#EAF3F8] text-[#104C78] mx-auto flex items-center justify-center">
                  <Users className="w-6 h-6" aria-hidden="true" />
                </div>
                <h2 className="text-base font-extrabold text-[#1E293B]">
                  Belum Ada Data Anak
                </h2>
                <a
                  href="https://wa.me/62811117540?text=Halo%20Admin%20Sekolah%20Futsal%2C%20mohon%20bantuan%20menghubungkan%20data%20anak%20pada%20akun%20Wali%20Siswa."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#104C78] hover:bg-[#0B3859] text-white text-xs font-extrabold inline-flex items-center justify-center transition"
                >
                  Hubungi Admin Klub
                </a>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {students.map((student) => (
                  <button
                    key={student.id}
                    type="button"
                    onClick={() => handleSelectStudent(student.id)}
                    className="w-full text-left rounded-2xl bg-white border border-[#104C78]/15 hover:border-[#104C78] p-5 sm:p-6 shadow-[0_14px_32px_rgba(16,76,120,0.09)] hover:shadow-[0_20px_42px_rgba(16,76,120,0.16)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#104C78]"
                  >
                    <div className="flex items-center gap-4">
                      <StudentPhoto student={student} size="md" />

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#EAF3F8] text-[#104C78] text-[11px] font-extrabold">
                            #{student.jerseyNumber} • {student.age} Tahun
                          </span>
                          <span className="inline-block px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-900 border border-emerald-200 text-[10px] font-extrabold">
                            {student.activeStatus}
                          </span>
                        </div>

                        <h2 className="text-base sm:text-lg font-extrabold text-[#1E293B] group-hover:text-[#104C78] transition-colors truncate">
                          {student.fullName}
                        </h2>

                        <p className="text-xs text-slate-500">{student.position}</p>
                      </div>
                    </div>

                    <div className="my-4 border-t border-slate-100" />

                    <div className="flex items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2.5 min-w-0 flex-1 text-left">
                        <ClubPhoto
                          clubName={student.clubName}
                          clubLogoUrl={student.clubLogoUrl}
                        />
                        <p className="text-xs sm:text-sm font-bold text-slate-700 leading-snug line-clamp-2">
                          {student.clubName}
                        </p>
                      </div>

                      <span className="shrink-0 inline-flex items-center gap-0.5 text-xs font-extrabold text-[#104C78] group-hover:text-[#1C8E98] transition-colors">
                        <span>Detail</span>
                        <ChevronRight
                          className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAMPILAN 2: DETAIL SISWA DENGAN EMBLA CAROUSEL SLIDER MENU */}
        {selectedStudent && (
          <StudentDetailView
            key={selectedStudent.id}
            student={selectedStudent}
            onBack={handleBackToStudents}
          />
        )}
      </main>

      {/* MODAL MAINTENANCE PROFILE */}
      <ProfileMaintenanceModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
      />
    </div>
  );
}

function StudentDetailView({
  student,
  onBack,
}: {
  student: StudentAthlete;
  onBack: () => void;
}) {
  const [activeTabIndex, setActiveTabIndex] = useState(0);
  const [swipeProgress, setSwipeProgress] = useState(0);

  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    containScroll: 'trimSnaps',
    watchDrag: (_api, event) => {
      const target = event.target as HTMLElement | null;
      return !target?.closest('button, a, input, select, textarea');
    },
  });

  const syncSelectedTab = useCallback(() => {
    if (!emblaApi) return;
    setActiveTabIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  const syncSwipeProgress = useCallback(() => {
    if (!emblaApi) return;
    const clamped = Math.max(0, Math.min(1, emblaApi.scrollProgress()));
    setSwipeProgress(clamped * (DETAIL_TABS.length - 1));
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on('select', syncSelectedTab);
    emblaApi.on('scroll', syncSwipeProgress);
    emblaApi.on('reInit', syncSelectedTab);
    emblaApi.on('reInit', syncSwipeProgress);

    return () => {
      emblaApi.off('select', syncSelectedTab);
      emblaApi.off('scroll', syncSwipeProgress);
      emblaApi.off('reInit', syncSelectedTab);
      emblaApi.off('reInit', syncSwipeProgress);
    };
  }, [emblaApi, syncSelectedTab, syncSwipeProgress]);

  const handleSelectTab = useCallback(
    (index: number) => {
      const bounded = Math.max(0, Math.min(DETAIL_TABS.length - 1, index));
      setActiveTabIndex(bounded);
      emblaApi?.scrollTo(bounded);
    },
    [emblaApi]
  );

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleSelectTab((index + 1) % DETAIL_TABS.length);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handleSelectTab((index - 1 + DETAIL_TABS.length) % DETAIL_TABS.length);
    }
  };

  const averageScore = useMemo(() => {
    if (student.skills.length === 0) return 0;
    const total = student.skills.reduce((sum, item) => sum + item.currentScore, 0);
    return Math.round(total / student.skills.length);
  }, [student.skills]);

  const attendanceIndicator = getScoreIndicator(student.attendanceRate);
  const reportIndicator = getScoreIndicator(averageScore);

  return (
    <div className="space-y-6">
      {/* Tombol Kembali */}
      <div>
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-[#104C78]/15 text-[#104C78] text-xs font-extrabold inline-flex items-center gap-2 shadow-[0_6px_18px_rgba(16,76,120,0.06)] transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#1C8E98]" aria-hidden="true" />
          <span>Kembali ke Daftar Anak</span>
        </button>
      </div>

      {/* KARTU INFORMASI SISWA: DISAMAKAN LAYOUT-NYA DENGAN DASHBOARD SISWA */}
      <section
        aria-labelledby="heading-profil-siswa"
        className="relative overflow-hidden rounded-3xl bg-white border border-slate-200 text-[#1E293B] p-5 sm:p-7 shadow-[0_14px_32px_rgba(16,76,120,0.09)]"
      >
        <div
          aria-hidden="true"
          className="absolute bottom-0 right-0 w-32 h-20 bg-slate-100/80"
          style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }}
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          {/* Responsif: Foto di atas nama (< sm), Foto di kiri nama (>= sm) */}
          <div className="flex flex-col items-center text-center sm:flex-row sm:items-center sm:text-left gap-4 sm:gap-5">
            <StudentPhoto student={student} size="lg" />

            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px] font-extrabold">
                  {student.activeStatus}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-extrabold">
                  #{student.jerseyNumber} • {student.position}
                </span>
                {student.studentCode && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EAF3F8] text-[#104C78] text-[11px] font-extrabold">
                    ID: {student.studentCode}
                  </span>
                )}
              </div>

              <h1
                id="heading-profil-siswa"
                className="text-xl sm:text-2xl font-extrabold text-[#1E293B] tracking-tight"
              >
                {student.fullName}
              </h1>

              <p className="text-xs sm:text-sm font-semibold text-slate-600">
                Usia {student.age} Tahun • Pembina: {student.headCoach}
              </p>

              {/* Identitas Klub pada layar mobile/tablet */}
              <div className="flex lg:hidden items-center justify-center sm:justify-start gap-2 pt-1">
                <ClubPhoto
                  clubName={student.clubName}
                  clubLogoUrl={student.clubLogoUrl}
                />
                <span className="text-xs font-extrabold text-slate-800">
                  {student.clubName}
                </span>
              </div>
            </div>
          </div>

          {/* Identitas Klub pada layar desktop */}
          <div className="hidden lg:flex items-center gap-3 rounded-2xl bg-slate-50 border border-slate-200 px-4 py-3 shrink-0">
            <ClubPhoto
              clubName={student.clubName}
              clubLogoUrl={student.clubLogoUrl}
            />
            <div>
              <p className="text-[11px] font-semibold text-slate-500">Klub Akademi</p>
              <p className="text-xs font-extrabold text-[#1E293B]">{student.clubName}</p>
            </div>
          </div>
        </div>

        {/* 3 Kartu Ringkasan Angka (Identik dengan Dashboard Siswa) */}
        <div className="relative z-10 mt-5 pt-4 border-t border-slate-100 grid grid-cols-3 gap-2.5 sm:gap-3 text-center sm:text-left">
          <div
            className={`rounded-2xl border px-3.5 py-2.5 ${attendanceIndicator.boxClass}`}
          >
            <div className="flex items-center justify-center sm:justify-start gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${attendanceIndicator.dotClass}`}
                aria-hidden="true"
              />
              <p className="text-[11px] font-semibold text-slate-600">
                Kehadiran Bulan Ini
              </p>
            </div>
            <p
              className={`mt-0.5 text-base sm:text-lg font-extrabold ${attendanceIndicator.valueClass}`}
            >
              {student.attendanceRate}%
            </p>
          </div>

          <div className="rounded-2xl bg-slate-50 border border-slate-200 px-3.5 py-2.5">
            <p className="text-[11px] font-semibold text-slate-600">Sesi Diikuti</p>
            <p className="mt-0.5 text-base sm:text-lg font-extrabold text-[#1E293B]">
              {student.attendedSessionsMonth}/{student.totalSessionsMonth} Sesi
            </p>
          </div>

          <div
            className={`rounded-2xl border px-3.5 py-2.5 ${reportIndicator.boxClass}`}
          >
            <div className="flex items-center justify-center sm:justify-start gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${reportIndicator.dotClass}`}
                aria-hidden="true"
              />
              <p className="text-[11px] font-semibold text-slate-600">
                Rata-rata Rapor
              </p>
            </div>
            <p
              className={`mt-0.5 text-base sm:text-lg font-extrabold ${reportIndicator.valueClass}`}
            >
              {averageScore} / 100
            </p>
          </div>
        </div>
      </section>

      {/* TAB NAVIGATION BAR */}
      <div className="sticky top-[68px] z-20 rounded-2xl bg-white/95 backdrop-blur-xs border border-[#104C78]/15 p-1.5 shadow-[0_10px_28px_rgba(16,76,120,0.08)]">
        <div
          role="tablist"
          aria-label="Menu detail siswa"
          className="relative grid grid-cols-4 gap-1.5 sm:gap-2 [--tab-gap:0.375rem] sm:[--tab-gap:0.5rem]"
        >
          {DETAIL_TABS.map((tab, index) => {
            const Icon = tab.icon;
            const isActive = activeTabIndex === index;
            const eventCount =
              tab.key === 'event' ? student.events.length : undefined;

            return (
              <button
                key={tab.key}
                id={`tab-${tab.key}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={`panel-${tab.key}`}
                tabIndex={isActive ? 0 : -1}
                onClick={() => handleSelectTab(index)}
                onKeyDown={(e) => handleTabKeyDown(e, index)}
                className={`min-h-[46px] px-2.5 py-2 rounded-xl flex items-center justify-center gap-1.5 text-xs sm:text-sm transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#104C78] ${
                  isActive
                    ? 'text-[#104C78] font-extrabold bg-[#EAF3F8]/70'
                    : 'text-slate-500 hover:text-[#104C78] hover:bg-slate-50 font-bold'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-[#1C8E98]' : 'text-slate-400'
                  }`}
                  aria-hidden="true"
                />
                <span>{tab.label}</span>
                {typeof eventCount === 'number' && eventCount > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold leading-none ${
                      isActive
                        ? 'bg-[#104C78] text-white'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {eventCount}
                  </span>
                )}
              </button>
            );
          })}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-[3px] bg-gradient-to-r from-[#104C78] to-[#1C8E98] rounded-full transition-transform duration-75 ease-out"
            style={{
              width: 'calc((100% - (3 * var(--tab-gap))) / 4)',
              transform: `translateX(calc(${swipeProgress * 100}% + ${swipeProgress} * var(--tab-gap)))`,
            }}
          />
        </div>
      </div>

      {/* VIEWPORT SLIDER EMBLA CAROUSEL */}
      <div
        ref={emblaRef}
        className="overflow-hidden rounded-3xl cursor-grab active:cursor-grabbing"
      >
        <div className="flex items-start -ml-4 sm:-ml-6 touch-pan-y">
          {/* SLIDE 1: JADWAL (KALENDER) */}
          <div
            id="panel-jadwal"
            role="tabpanel"
            aria-labelledby="tab-jadwal"
            className="min-w-0 flex-[0_0_100%] pl-4 sm:pl-6 pb-2"
          >
            <ScheduleCalendarPanel
              attendanceHistory={student.attendanceHistory}
              schedules={student.schedules}
              attendanceRate={student.attendanceRate}
              attendedCount={student.attendedSessionsMonth}
              totalCount={student.totalSessionsMonth}
            />
          </div>

          {/* SLIDE 2: EVENT & TURNAMEN */}
          <div
            id="panel-event"
            role="tabpanel"
            aria-labelledby="tab-event"
            className="min-w-0 flex-[0_0_100%] pl-4 sm:pl-6 pb-2"
          >
            <EventAnnouncementsPanel
              events={student.events}
              studentNickname={student.nickname}
            />
          </div>

          {/* SLIDE 3: RAPOR */}
          <div
            id="panel-rapor"
            role="tabpanel"
            aria-labelledby="tab-rapor"
            className="min-w-0 flex-[0_0_100%] pl-4 sm:pl-6 pb-2"
          >
            <section className="rounded-3xl bg-white border border-[#104C78]/12 p-5 sm:p-6 shadow-[0_14px_32px_rgba(16,76,120,0.08)] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-[#104C78]">
                    Rapor
                  </h2>
                  <p className="text-xs text-slate-500">{student.periodLabel}</p>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold text-slate-600">
                  <span className="inline-flex items-center gap-1">
                    <span
                      className="w-2 h-2 rounded-full bg-emerald-600"
                      aria-hidden="true"
                    />
                    85-100
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span
                      className="w-2 h-2 rounded-full bg-yellow-500"
                      aria-hidden="true"
                    />
                    75-84
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span
                      className="w-2 h-2 rounded-full bg-orange-500"
                      aria-hidden="true"
                    />
                    60-74
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span
                      className="w-2 h-2 rounded-full bg-red-600"
                      aria-hidden="true"
                    />
                    &lt;60
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {student.skills.map((skill) => {
                  const diff = skill.currentScore - skill.previousScore;
                  const indicator = getScoreIndicator(skill.currentScore);

                  return (
                    <div
                      key={skill.key}
                      className="rounded-xl bg-[#F8FBFD] border border-slate-200/80 p-4 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-xs sm:text-sm font-extrabold text-[#1E293B]">
                          {skill.label}
                        </h3>

                        <div className="flex items-center gap-2 text-xs font-extrabold">
                          <span className="text-slate-400">{skill.previousScore}</span>
                          <span className="text-slate-400">-&gt;</span>
                          <span className={indicator.valueClass}>{skill.currentScore}</span>
                          <span
                            className={`px-2 py-0.5 rounded-md border text-[11px] inline-flex items-center gap-1 ${indicator.badgeClass}`}
                          >
                            <TrendingUp className="w-3 h-3" aria-hidden="true" />
                            {diff >= 0 ? `+${diff}` : diff}
                          </span>
                        </div>
                      </div>

                      <div
                        className="h-2 w-full rounded-full bg-slate-200 overflow-hidden"
                        aria-hidden="true"
                      >
                        <div
                          className={`h-full rounded-full ${indicator.barClass}`}
                          style={{ width: `${skill.currentScore}%` }}
                        />
                      </div>

                      <p className="text-xs text-slate-600">{skill.coachNote}</p>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* SLIDE 4: EVALUASI */}
          <div
            id="panel-evaluasi"
            role="tabpanel"
            aria-labelledby="tab-evaluasi"
            className="min-w-0 flex-[0_0_100%] pl-4 sm:pl-6 pb-2"
          >
            <section className="rounded-3xl bg-white border border-[#104C78]/12 p-5 sm:p-6 shadow-[0_14px_32px_rgba(16,76,120,0.08)] space-y-4">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#104C78]" aria-hidden="true" />
                <h2 className="text-lg sm:text-xl font-extrabold text-[#104C78]">
                  Evaluasi Pelatih
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {student.evaluations.map((ev) => {
                  const badgeStyle =
                    ev.rating === 'Sangat Baik'
                      ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                      : ev.rating === 'Baik'
                      ? 'bg-yellow-50 text-yellow-900 border-yellow-300'
                      : 'bg-orange-50 text-orange-900 border-orange-300';

                  return (
                    <article
                      key={ev.id}
                      className="rounded-xl bg-[#F8FBFD] border border-slate-200/80 p-4 flex flex-col justify-between space-y-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-slate-500">
                            {ev.date}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-md border text-[11px] font-extrabold ${badgeStyle}`}
                          >
                            {ev.rating}
                          </span>
                        </div>

                        <h3 className="text-sm font-extrabold text-[#1E293B]">
                          {ev.sessionTopic}
                        </h3>

                        <p className="text-xs text-slate-600 leading-relaxed">
                          {ev.summary}
                        </p>
                      </div>

                      <div className="pt-2.5 border-t border-slate-200/70 space-y-1 text-xs">
                        <p className="text-slate-700">
                          <span className="font-extrabold text-[#104C78]">
                            Fokus Berikutnya:{' '}
                          </span>
                          {ev.focusNext}
                        </p>
                        <p className="text-[11px] text-slate-500">{ev.coachName}</p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full bg-[#EEF6F9] flex items-center justify-center text-xs font-extrabold text-[#104C78]">
          Memuat halaman...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}