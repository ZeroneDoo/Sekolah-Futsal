'use client';

import {
  KeyboardEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import useEmblaCarousel from 'embla-carousel-react';
import {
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
  Trophy,
  User,
  Wrench,
  X,
} from 'lucide-react';
import {
  DEMO_PARENT_ACCOUNT,
  getRegisteredStudentsServerSnapshot,
  getRegisteredStudentsSnapshot,
  StudentAthlete,
  subscribeRegisteredStudents,
} from '../../../data/parentDashboardData';

const STUDENT_SESSION_KEY = 'sf_student_session';

type DetailTabKey = 'jadwal' | 'event' | 'rapor' | 'evaluasi';

const DETAIL_TABS: {
  key: DetailTabKey;
  label: string;
  icon: typeof Calendar;
}[] = [
  { key: 'jadwal', label: 'Jadwal', icon: Calendar },
  { key: 'event', label: 'Event', icon: Trophy },
  { key: 'rapor', label: 'Rapor', icon: Award },
  { key: 'evaluasi', label: 'Evaluasi', icon: FileText },
];

interface CalendarMonthConfig {
  id: string;
  label: string;
  year: number;
  monthIndex: number;
  daysInMonth: number;
  startOffsetMonday: number;
  attendedDays: number[];
  excusedDays: number[];
  scheduledDays: number[];
  notesByDay: Record<number, string>;
}

const CALENDAR_MONTHS: CalendarMonthConfig[] = [
  {
    id: '2026-11',
    label: 'November 2026',
    year: 2026,
    monthIndex: 10,
    daysInMonth: 30,
    startOffsetMonday: 6,
    attendedDays: [11, 14, 21, 28],
    excusedDays: [25],
    scheduledDays: [],
    notesByDay: {
      11: 'Hadir: Koordinasi & Dribbling',
      14: 'Hadir: Latihan Dasar Bertahan',
      18: 'Tidak Masuk: Tanpa keterangan',
      21: 'Hadir: Tes Kelincahan & Ball Mastery',
      25: 'Izin: Izin ujian sekolah',
      28: 'Hadir: Passing Triangle & Rotasi',
    },
  },
  {
    id: '2026-12',
    label: 'Desember 2026',
    year: 2026,
    monthIndex: 11,
    daysInMonth: 31,
    startOffsetMonday: 1,
    attendedDays: [2, 5],
    excusedDays: [],
    scheduledDays: [12, 16, 19, 27],
    notesByDay: {
      2: 'Hadir: Latihan Finishing & Kontrol',
      5: 'Hadir: Latihan Taktik & Transisi',
      12: 'Jadwal Mendatang: Latihan Taktik Set-Piece (08.00 - 10.00 WIB)',
      16: 'Jadwal Mendatang: Latihan Fisik & Akurasi Umpan (16.00 - 18.00 WIB)',
      19: 'Turnamen: ALEGO Generation Tournament Shield 2026 (09.00 WIB)',
      27: 'Event Akademi: Sparring Match & Evaluasi Akhir Tahun',
    },
  },
  {
    id: '2027-01',
    label: 'Januari 2027',
    year: 2027,
    monthIndex: 0,
    daysInMonth: 31,
    startOffsetMonday: 4,
    attendedDays: [],
    excusedDays: [],
    scheduledDays: [6, 9, 13, 16],
    notesByDay: {
      6: 'Jadwal Mendatang: Latihan Pembuka Tahun Baru',
      9: 'Jadwal Mendatang: Latihan Transisi & Finishing',
      13: 'Jadwal Mendatang: Simulasi Pertandingan',
      16: 'Jadwal Mendatang: Evaluasi Fisik Bulanan',
    },
  },
];

function subscribeStudentSession(callback: () => void) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', callback);
  return () => window.removeEventListener('storage', callback);
}

function getStudentSessionSnapshot(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(STUDENT_SESSION_KEY);
  } catch {
    return null;
  }
}

function getStudentSessionServerSnapshot(): string | null {
  return null;
}

/** Indikator 4 warna selaras dengan Dashboard Wali Siswa */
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

/** Foto siswa dengan fallback placeholder bergaya kartu pemain di landing page */
function StudentLandingPlaceholderAvatar({
  photoUrl,
  name,
  sizeClass = 'w-20 h-20 sm:w-24 sm:h-24',
  iconSizeClass = 'w-8 h-8 sm:w-9 sm:h-9',
}: {
  photoUrl?: string;
  name: string;
  sizeClass?: string;
  iconSizeClass?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(photoUrl && failedSrc !== photoUrl);

  return (
    <div
      className={`relative overflow-hidden ${sizeClass} rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0`}
    >
      {showImage ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={photoUrl}
          alt={`Foto ${name}`}
          onError={() => setFailedSrc(photoUrl ?? null)}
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
            <User className={`${iconSizeClass} text-[#104C78]`} aria-hidden="true" />
          </div>
        </>
      )}
    </div>
  );
}

/** Logo klub dengan fallback placeholder ikon Shield bergaya landing page */
function ClubLogoBadge({
  logoUrl,
  clubName,
}: {
  logoUrl?: string;
  clubName: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showLogo = Boolean(logoUrl && failedSrc !== logoUrl);

  return (
    <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
      {showLogo ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={logoUrl}
          alt={`Logo ${clubName}`}
          onError={() => setFailedSrc(logoUrl ?? null)}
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

function EventLogoPreview({
  logoUrl,
  title,
}: {
  logoUrl?: string;
  title: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showLogo = Boolean(logoUrl && failedSrc !== logoUrl);

  return (
    <div className="w-14 h-14 rounded-2xl bg-white border border-[#104C78]/15 flex items-center justify-center shadow-2xs overflow-hidden p-1.5">
      {showLogo ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={logoUrl}
          alt={`Logo ${title}`}
          onError={() => setFailedSrc(logoUrl ?? null)}
          className="w-full h-full object-contain"
        />
      ) : (
        <Trophy className="w-7 h-7 text-[#104C78]" aria-hidden="true" />
      )}
    </div>
  );
}

function StudentProfileDropdown({
  student,
  onOpenMaintenance,
  onLogout,
}: {
  student: StudentAthlete;
  onOpenMaintenance: () => void;
  onLogout: () => void;
}) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const initials = student.fullName
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return (
    <div ref={dropdownRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="min-h-[42px] pl-1.5 pr-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200/70 border border-slate-200 inline-flex items-center gap-2 transition cursor-pointer"
      >
        <span className="w-8 h-8 rounded-full bg-[#104C78] text-white text-xs font-extrabold flex items-center justify-center">
          {initials}
        </span>
        <span className="hidden sm:inline text-xs font-extrabold text-[#1E293B] max-w-[140px] truncate">
          {student.nickname}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-600 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-60 rounded-2xl bg-white border border-slate-200 shadow-[0_14px_32px_rgba(16,76,120,0.12)] p-2 z-50 space-y-1"
        >
          <div className="px-3 py-2 border-b border-slate-100">
            <p className="text-xs font-extrabold text-[#1E293B] truncate">
              {student.fullName}
            </p>
            <p className="text-[11px] text-slate-500 truncate">{student.clubName}</p>
          </div>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onOpenMaintenance();
            }}
            className="w-full min-h-[42px] px-3 py-2 rounded-xl hover:bg-slate-100 text-left text-xs font-bold text-[#1E293B] flex items-center gap-2.5 transition cursor-pointer"
          >
            <User className="w-4 h-4 text-[#1C8E98]" aria-hidden="true" />
            <span>Profile</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
            className="w-full min-h-[42px] px-3 py-2 rounded-xl hover:bg-red-50 text-left text-xs font-bold text-red-700 flex items-center gap-2.5 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default function StudentDashboardPage() {
  const router = useRouter();

  const rawStudentSession = useSyncExternalStore(
    subscribeStudentSession,
    getStudentSessionSnapshot,
    getStudentSessionServerSnapshot
  );

  const rawRegisteredStudents = useSyncExternalStore(
    subscribeRegisteredStudents,
    getRegisteredStudentsSnapshot,
    getRegisteredStudentsServerSnapshot
  );

  const student = useMemo<StudentAthlete>(() => {
    const defaultStudent = DEMO_PARENT_ACCOUNT.students[0];
    let registeredList: StudentAthlete[] = [];
    try {
      const parsed = JSON.parse(rawRegisteredStudents);
      if (Array.isArray(parsed)) registeredList = parsed;
    } catch {
      registeredList = [];
    }

    const allStudents = [...registeredList, ...DEMO_PARENT_ACCOUNT.students];
    if (!rawStudentSession) return defaultStudent;

    try {
      const sessionObj = JSON.parse(rawStudentSession) as {
        studentId?: string;
        studentCode?: string;
      };
      const matched = allStudents.find(
        (item) =>
          (sessionObj.studentId && item.id === sessionObj.studentId) ||
          (sessionObj.studentCode &&
            item.studentCode?.toUpperCase() === sessionObj.studentCode.toUpperCase())
      );
      return matched ?? defaultStudent;
    } catch {
      return defaultStudent;
    }
  }, [rawStudentSession, rawRegisteredStudents]);

  const [activeTabIndex, setActiveTabIndex] = useState<number>(0);
  const [swipeProgress, setSwipeProgress] = useState<number>(0);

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

  const [monthIdx, setMonthIdx] = useState<number>(1);
  const [selectedDate, setSelectedDate] = useState<number>(12);
  const [maintenanceModalOpen, setMaintenanceModalOpen] = useState(false);

  useEffect(() => {
    if (!maintenanceModalOpen) return;
    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') setMaintenanceModalOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [maintenanceModalOpen]);

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(STUDENT_SESSION_KEY);
    }
    router.push('/login?role=siswa');
  };

  const averageScore = useMemo(
    () =>
      Math.round(
        student.skills.reduce((acc, item) => acc + item.currentScore, 0) /
          Math.max(student.skills.length, 1)
      ),
    [student.skills]
  );

  const attendanceIndicator = getScoreIndicator(student.attendanceRate);
  const reportIndicator = getScoreIndicator(averageScore);

  const activeMonth = CALENDAR_MONTHS[monthIdx];
  const calendarDays = useMemo(
    () => Array.from({ length: activeMonth.daysInMonth }, (_, idx) => idx + 1),
    [activeMonth.daysInMonth]
  );
  const leadingEmptyCells = useMemo(
    () => Array.from({ length: activeMonth.startOffsetMonday }, (_, idx) => idx),
    [activeMonth.startOffsetMonday]
  );

  const handlePrevMonth = () => {
    const nextIdx = Math.max(0, monthIdx - 1);
    setMonthIdx(nextIdx);
    setSelectedDate(1);
  };

  const handleNextMonth = () => {
    const nextIdx = Math.min(CALENDAR_MONTHS.length - 1, monthIdx + 1);
    setMonthIdx(nextIdx);
    setSelectedDate(1);
  };

  const selectedDateNote =
    activeMonth.notesByDay[selectedDate] ??
    'Tidak ada jadwal latihan atau pertandingan pada tanggal ini.';

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-gradient-to-br from-[#E5F1F6] via-[#F2F8F9] to-[#E2EFF6] text-[#1E293B] flex flex-col">
      {/* TOP BAR */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/dashboard/siswa" className="shrink-0">
              <Image
                src="/assets/img/sekolah_futsal_logo.png"
                alt="Logo Sekolah Futsal"
                width={148}
                height={40}
                priority
                className="h-8 sm:h-9 w-auto object-contain"
              />
            </Link>
            <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-extrabold">
              Portal Siswa
            </span>
          </div>

          <StudentProfileDropdown
            student={student}
            onOpenMaintenance={() => setMaintenanceModalOpen(true)}
            onLogout={handleLogout}
          />
        </div>
      </header>

      {/* KONTEN UTAMA DETAIL SISWA */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* KARTU INFORMASI SISWA */}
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
            <div className="flex flex-col items-center text-center sm:flex-row sm:items-center sm:text-left gap-4 sm:gap-5">
              <StudentLandingPlaceholderAvatar
                photoUrl={student.photoUrl}
                name={student.fullName}
              />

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
                  <ClubLogoBadge
                    logoUrl={student.clubLogoUrl}
                    clubName={student.clubName}
                  />
                  <span className="text-xs font-extrabold text-slate-800">
                    {student.clubName}
                  </span>
                </div>
              </div>
            </div>

            {/* Identitas Klub pada layar desktop */}
            <div className="hidden lg:flex items-center gap-3 rounded-2xl bg-slate-50 border border-slate-200 px-4 py-3 shrink-0">
              <ClubLogoBadge
                logoUrl={student.clubLogoUrl}
                clubName={student.clubName}
              />
              <div>
                <p className="text-[11px] font-semibold text-slate-500">Klub Akademi</p>
                <p className="text-xs font-extrabold text-[#1E293B]">{student.clubName}</p>
              </div>
            </div>
          </div>

          {/* 3 Kartu Ringkasan Angka */}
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

        {/* SLIDER TAB NAVIGATION BAR (SMOOTH EMBLA CAROUSEL SEPERTI WALI SISWA) */}
        <div className="sticky top-[68px] z-20 rounded-2xl bg-white/95 backdrop-blur-xs border border-[#104C78]/15 p-1.5 shadow-[0_10px_28px_rgba(16,76,120,0.08)]">
          <div
            role="tablist"
            aria-label="Menu detail perkembangan siswa"
            className="relative grid grid-cols-4 gap-1.5 sm:gap-2 [--tab-gap:0.375rem] sm:[--tab-gap:0.5rem]"
          >
            {DETAIL_TABS.map((tab, index) => {
              const Icon = tab.icon;
              const isSelected = activeTabIndex === index;
              const eventCount =
                tab.key === 'event' ? student.events.length : undefined;

              return (
                <button
                  key={tab.key}
                  id={`tab-siswa-${tab.key}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={`panel-siswa-${tab.key}`}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => handleSelectTab(index)}
                  onKeyDown={(e) => handleTabKeyDown(e, index)}
                  className={`min-h-[46px] px-2.5 py-2 rounded-xl flex items-center justify-center gap-1.5 text-xs sm:text-sm transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#104C78] ${
                    isSelected
                      ? 'text-[#104C78] font-extrabold bg-[#EAF3F8]/70'
                      : 'text-slate-500 hover:text-[#104C78] hover:bg-slate-50 font-bold'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isSelected ? 'text-[#1C8E98]' : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{tab.label}</span>
                  {typeof eventCount === 'number' && eventCount > 0 && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold leading-none ${
                        isSelected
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

            {/* Garis Indikator Geser Real-Time */}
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
            {/* PANEL 1: JADWAL & KALENDER KEHADIRAN */}
            <div
              id="panel-siswa-jadwal"
              role="tabpanel"
              aria-labelledby="tab-siswa-jadwal"
              className="min-w-0 flex-[0_0_100%] pl-4 sm:pl-6 pb-2"
            >
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Kalender Bulanan */}
                <div className="lg:col-span-6 rounded-3xl bg-white border border-[#104C78]/12 p-5 sm:p-6 shadow-[0_14px_32px_rgba(16,76,120,0.08)] space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-extrabold text-[#104C78]">
                      Kalender Latihan • {activeMonth.label}
                    </h2>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={handlePrevMonth}
                        disabled={monthIdx === 0}
                        aria-label="Bulan sebelumnya"
                        className="w-9 h-9 rounded-xl border border-slate-200 text-slate-600 hover:bg-[#EAF3F8] disabled:opacity-40 flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={handleNextMonth}
                        disabled={monthIdx === CALENDAR_MONTHS.length - 1}
                        aria-label="Bulan berikutnya"
                        className="w-9 h-9 rounded-xl border border-slate-200 text-slate-600 hover:bg-[#EAF3F8] disabled:opacity-40 flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ChevronRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-extrabold text-slate-400">
                    <span>Sen</span>
                    <span>Sel</span>
                    <span>Rab</span>
                    <span>Kam</span>
                    <span>Jum</span>
                    <span>Sab</span>
                    <span>Min</span>
                  </div>

                  <div className="grid grid-cols-7 gap-1.5">
                    {leadingEmptyCells.map((emptyIdx) => (
                      <span key={`empty-${emptyIdx}`} aria-hidden="true" />
                    ))}
                    {calendarDays.map((day) => {
                      const isAttended = activeMonth.attendedDays.includes(day);
                      const isExcused = activeMonth.excusedDays.includes(day);
                      const isScheduled = activeMonth.scheduledDays.includes(day);
                      const hasActivity = isAttended || isExcused || isScheduled;
                      const isSelected = selectedDate === day;

                      return (
                        <button
                          key={day}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => setSelectedDate(day)}
                          className={`min-h-[40px] rounded-xl text-xs font-extrabold flex flex-col items-center justify-center gap-0.5 transition cursor-pointer ${
                            isSelected
                              ? 'bg-[#104C78] text-white'
                              : hasActivity
                                ? 'bg-[#EAF3F8] text-[#104C78] hover:bg-[#DCEBF4]'
                                : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <span className={isSelected ? 'text-white' : ''}>{day}</span>
                          {hasActivity && (
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                isSelected
                                  ? 'bg-white'
                                  : isAttended
                                    ? 'bg-emerald-600'
                                    : isExcused
                                      ? 'bg-amber-500'
                                      : 'bg-[#1C8E98]'
                              }`}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Detail Tanggal Terpilih */}
                  <div className="rounded-2xl bg-[#F8FBFD] border border-[#104C78]/12 p-3 text-xs">
                    <p className="font-extrabold text-[#104C78]">
                      Tanggal {selectedDate} {activeMonth.label}
                    </p>
                    <p className="text-slate-600 mt-0.5">{selectedDateNote}</p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-4 text-[11px] text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                      Hadir Latihan
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#1C8E98]" />
                      Jadwal Mendatang
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                      Izin
                    </span>
                  </div>
                </div>

                {/* Daftar Jadwal Terdekat & Riwayat Kehadiran */}
                <div className="lg:col-span-6 space-y-5">
                  <div className="rounded-3xl bg-white border border-[#104C78]/12 p-5 sm:p-6 shadow-[0_14px_32px_rgba(16,76,120,0.08)] space-y-3.5">
                    <h2 className="text-base font-extrabold text-[#104C78]">
                      Jadwal Latihan Mendatang
                    </h2>

                    {student.schedules.length === 0 ? (
                      <p className="text-xs text-slate-500 rounded-2xl bg-slate-50 border border-slate-200 p-4">
                        Belum ada jadwal latihan mendatang yang ditambahkan pelatih.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {student.schedules.map((item) => (
                          <div
                            key={item.id}
                            className="rounded-2xl bg-[#F8FBFD] border border-[#104C78]/10 p-3.5 space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-extrabold text-[#1C8E98]">
                                {item.dayLabel}, {item.dateLabel}
                              </span>
                              <span className="px-2 py-0.5 rounded-md bg-white border border-[#104C78]/15 text-[10px] font-extrabold text-[#104C78]">
                                {item.type}
                              </span>
                            </div>
                            <p className="text-xs sm:text-sm font-extrabold text-[#104C78]">
                              {item.title}
                            </p>
                            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5 text-[#104C78]" aria-hidden="true" />
                                {item.time}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5 text-[#104C78]" aria-hidden="true" />
                                {item.venue}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="rounded-3xl bg-white border border-[#104C78]/12 p-5 sm:p-6 shadow-[0_14px_32px_rgba(16,76,120,0.08)] space-y-3">
                    <h2 className="text-base font-extrabold text-[#104C78]">
                      Riwayat Kehadiran
                    </h2>

                    {student.attendanceHistory.length === 0 ? (
                      <p className="text-xs text-slate-500 rounded-2xl bg-slate-50 border border-slate-200 p-4">
                        Belum ada riwayat kehadiran tercatat.
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {student.attendanceHistory.map((att) => (
                          <div
                            key={att.id}
                            className="rounded-2xl border border-slate-200/80 p-3 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-extrabold text-[#104C78] truncate">
                                {att.sessionName}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {att.date} • {att.note}
                              </p>
                            </div>
                            <span
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold shrink-0 ${
                                att.status === 'Hadir'
                                  ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                                  : att.status === 'Izin'
                                    ? 'bg-amber-50 text-amber-900 border border-amber-200'
                                    : 'bg-red-50 text-red-900 border border-red-200'
                              }`}
                            >
                              {att.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </section>
            </div>

            {/* PANEL 2: EVENT & TURNAMEN */}
            <div
              id="panel-siswa-event"
              role="tabpanel"
              aria-labelledby="tab-siswa-event"
              className="min-w-0 flex-[0_0_100%] pl-4 sm:pl-6 pb-2"
            >
              {student.events.length === 0 ? (
                <div className="rounded-3xl bg-white border border-[#104C78]/12 p-8 text-center shadow-[0_14px_32px_rgba(16,76,120,0.08)] space-y-2">
                  <p className="text-sm font-extrabold text-[#104C78]">
                    Belum Ada Pengumuman Event
                  </p>
                  <p className="text-xs text-slate-500">
                    Jadwal turnamen atau uji tanding yang diikuti akan muncul di sini setelah ditunjuk pelatih.
                  </p>
                </div>
              ) : (
                <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {student.events.map((eventItem) => (
                    <article
                      key={eventItem.id}
                      className="rounded-3xl bg-white border border-[#104C78]/12 overflow-hidden shadow-[0_14px_32px_rgba(16,76,120,0.08)] flex flex-col"
                    >
                      <div className="h-32 bg-gradient-to-br from-[#EAF3F8] to-[#DCEBF4] border-b border-[#104C78]/10 flex items-center justify-center relative overflow-hidden">
                        {eventItem.bannerUrl && (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={eventItem.bannerUrl}
                            alt={`Banner ${eventItem.title}`}
                            className="absolute inset-0 w-full h-full object-cover opacity-35"
                          />
                        )}
                        <div className="relative z-10">
                          <EventLogoPreview
                            logoUrl={eventItem.logoUrl}
                            title={eventItem.title}
                          />
                        </div>
                      </div>

                      <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                        <div className="space-y-2.5">
                          <h2 className="text-base font-extrabold text-[#104C78] leading-snug">
                            {eventItem.title}
                          </h2>
                          <div className="space-y-1.5 text-xs text-slate-600">
                            <p className="flex items-center gap-2">
                              <Calendar
                                className="w-4 h-4 text-[#1C8E98] shrink-0"
                                aria-hidden="true"
                              />
                              <span>{eventItem.dateLabel}</span>
                            </p>
                            <p className="flex items-center gap-2">
                              <Clock
                                className="w-4 h-4 text-[#1C8E98] shrink-0"
                                aria-hidden="true"
                              />
                              <span>{eventItem.timeLabel}</span>
                            </p>
                            <p className="flex items-start gap-2">
                              <MapPin
                                className="w-4 h-4 text-[#1C8E98] shrink-0 mt-0.5"
                                aria-hidden="true"
                              />
                              <span>{eventItem.venue}</span>
                            </p>
                          </div>
                        </div>

                        <a
                          href={
                            eventItem.mapsUrl ||
                            `https://maps.google.com/?q=${encodeURIComponent(eventItem.venue)}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[42px] px-4 py-2 rounded-xl bg-[#104C78] hover:bg-[#0B3859] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition"
                        >
                          <span className="text-white">Lihat Lokasi</span>
                          <ExternalLink className="w-3.5 h-3.5 text-white" aria-hidden="true" />
                        </a>
                      </div>
                    </article>
                  ))}
                </section>
              )}
            </div>

            {/* PANEL 3: RAPOR TEKNIK & FISIK */}
            <div
              id="panel-siswa-rapor"
              role="tabpanel"
              aria-labelledby="tab-siswa-rapor"
              className="min-w-0 flex-[0_0_100%] pl-4 sm:pl-6 pb-2"
            >
              <section className="rounded-3xl bg-white border border-[#104C78]/12 p-5 sm:p-7 shadow-[0_14px_32px_rgba(16,76,120,0.08)] space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base sm:text-lg font-extrabold text-[#104C78]">
                      Rapor Indikator Teknik &amp; Fisik
                    </h2>
                    <p className="text-xs text-slate-500">{student.periodLabel}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-600" aria-hidden="true" />
                      85-100
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-yellow-500" aria-hidden="true" />
                      75-84
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-orange-500" aria-hidden="true" />
                      60-74
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-red-600" aria-hidden="true" />
                      &lt;60
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  {student.skills.map((skill) => {
                    const tier = getScoreIndicator(skill.currentScore);
                    const diff = skill.currentScore - skill.previousScore;

                    return (
                      <div
                        key={skill.key}
                        className="rounded-2xl bg-[#F8FBFD] border border-slate-200/80 p-4 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs sm:text-sm font-extrabold text-[#104C78]">
                            {skill.label}
                          </p>
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2.5 py-0.5 rounded-lg border text-[11px] font-extrabold ${tier.badgeClass}`}
                            >
                              {tier.label}
                            </span>
                            <span className="text-sm font-extrabold text-[#104C78]">
                              {skill.currentScore}
                            </span>
                            <span
                              className={`text-[11px] font-bold ${
                                diff >= 0 ? 'text-emerald-700' : 'text-red-700'
                              }`}
                            >
                              ({diff >= 0 ? `+${diff}` : diff})
                            </span>
                          </div>
                        </div>

                        <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${tier.barClass}`}
                            style={{
                              width: `${Math.min(100, Math.max(0, skill.currentScore))}%`,
                            }}
                          />
                        </div>

                        <p className="text-xs text-slate-600 leading-relaxed">
                          {skill.coachNote}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* PANEL 4: EVALUASI PELATIH */}
            <div
              id="panel-siswa-evaluasi"
              role="tabpanel"
              aria-labelledby="tab-siswa-evaluasi"
              className="min-w-0 flex-[0_0_100%] pl-4 sm:pl-6 pb-2"
            >
              <section className="space-y-4">
                {student.evaluations.length === 0 ? (
                  <div className="rounded-3xl bg-white border border-[#104C78]/12 p-8 text-center shadow-[0_14px_32px_rgba(16,76,120,0.08)]">
                    <p className="text-xs text-slate-500">
                      Belum ada catatan evaluasi dari pelatih untuk periode ini.
                    </p>
                  </div>
                ) : (
                  student.evaluations.map((ev) => (
                    <article
                      key={ev.id}
                      className="rounded-3xl bg-white border border-[#104C78]/12 p-5 sm:p-6 shadow-[0_14px_32px_rgba(16,76,120,0.08)] space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-[11px] font-bold text-slate-500">
                            {ev.date} • {ev.coachName}
                          </p>
                          <h2 className="text-sm sm:text-base font-extrabold text-[#104C78]">
                            {ev.sessionTopic}
                          </h2>
                        </div>
                        <span className="px-3 py-1 rounded-xl bg-[#EAF3F8] text-[#104C78] text-xs font-extrabold">
                          {ev.rating}
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                        {ev.summary}
                      </p>

                      <div className="rounded-2xl bg-[#F2F8F9] border border-[#1C8E98]/20 p-3.5 text-xs">
                        <span className="font-extrabold text-[#104C78]">
                          Fokus Latihan Berikutnya:{' '}
                        </span>
                        <span className="text-slate-700">{ev.focusNext}</span>
                      </div>
                    </article>
                  ))
                )}
              </section>
            </div>
          </div>
        </div>
      </main>

      {/* MODAL MAINTENANCE PROFILE */}
      {maintenanceModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-profile-maintenance-title"
          onClick={() => setMaintenanceModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-white border border-[#104C78]/15 p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#EAF3F8] text-[#104C78] flex items-center justify-center">
                <Wrench className="w-5 h-5" aria-hidden="true" />
              </div>
              <button
                type="button"
                onClick={() => setMaintenanceModalOpen(false)}
                aria-label="Tutup dialog"
                className="w-9 h-9 rounded-xl border border-slate-200 text-slate-500 hover:text-[#104C78] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-1.5">
              <h2
                id="modal-profile-maintenance-title"
                className="text-lg font-extrabold text-[#104C78]"
              >
                Pengaturan Profil Sedang Pemeliharaan
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Halaman ubah profil siswa sedang dalam tahap pemeliharaan. Untuk pembaruan foto atau biodata, silakan hubungi pelatih klub Anda.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setMaintenanceModalOpen(false)}
              className="w-full min-h-[44px] px-5 py-2.5 rounded-xl bg-[#104C78] hover:bg-[#0B3859] text-white text-xs font-extrabold transition cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </div>
  );
}