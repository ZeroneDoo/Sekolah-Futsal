'use client';

import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  FormEvent,
} from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  Eye,
  EyeOff,
  MessageCircle,
  Search,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  CLUB_REGISTRATION_OPTIONS,
  DEMO_PARENT_ACCOUNT,
  StudentAthlete,
  calculateAgeFromBirthDate,
  saveRegisteredStudent,
} from '../../data/parentDashboardData';
import {
  MITRA_ACCOUNTS_KEY,
  MITRA_SESSION_KEY,
  MitraAccountRecord,
  notifyMitraSessionChange,
  useMitraSession,
} from '../../data/mitraSession';

const SESSION_KEY = 'sf_parent_session';
const DRAFT_STORAGE_KEY = 'sf_wali_register_draft';
const DEFAULT_CLUB_PLACEHOLDER = '/assets/img/placeholder_club.png';
const INITIAL_VISIBLE_CLUBS = 4;

const WEEKDAY_LABELS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

const MONTH_OPTIONS = [
  { value: '01', label: 'Januari', shortLabel: 'Jan' },
  { value: '02', label: 'Februari', shortLabel: 'Feb' },
  { value: '03', label: 'Maret', shortLabel: 'Mar' },
  { value: '04', label: 'April', shortLabel: 'Apr' },
  { value: '05', label: 'Mei', shortLabel: 'Mei' },
  { value: '06', label: 'Juni', shortLabel: 'Jun' },
  { value: '07', label: 'Juli', shortLabel: 'Jul' },
  { value: '08', label: 'Agustus', shortLabel: 'Agu' },
  { value: '09', label: 'September', shortLabel: 'Sep' },
  { value: '10', label: 'Oktober', shortLabel: 'Okt' },
  { value: '11', label: 'November', shortLabel: 'Nov' },
  { value: '12', label: 'Desember', shortLabel: 'Des' },
];

const YEAR_OPTIONS = Array.from({ length: 17 }, (_, idx) => String(2021 - idx));

interface ParentSessionData {
  provider: string;
  email: string;
  parentName: string;
  loggedInAt: string;
}

interface RegisterDraftData {
  selectedClubId?: string;
  childFullName?: string;
  birthDay?: string;
  birthMonth?: string;
  birthYear?: string;
  parentWhatsapp?: string;
  additionalNote?: string;
  showOptionalNote?: boolean;
}

interface SubmittedRegistrationEntry {
  student: StudentAthlete;
  whatsapp: string;
  adminWhatsapp: string;
}

function readRegisterDraft(): RegisterDraftData {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.sessionStorage.getItem(DRAFT_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as RegisterDraftData) : {};
  } catch {
    return {};
  }
}

/* ------------------------------------------------------------------ */
/* Sesi Google Wali Siswa dari localStorage (external store)           */
/* ------------------------------------------------------------------ */

const sessionListeners = new Set<() => void>();

function notifySessionChange() {
  sessionListeners.forEach((listener) => listener());
}

function subscribeToSession(callback: () => void) {
  sessionListeners.add(callback);
  window.addEventListener('storage', callback);
  return () => {
    sessionListeners.delete(callback);
    window.removeEventListener('storage', callback);
  };
}

function getSessionSnapshot(): string | null {
  try {
    return window.localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

function getServerSessionSnapshot(): string | null {
  return null;
}

function useStoredParentSession(): ParentSessionData | null {
  const raw = useSyncExternalStore(
    subscribeToSession,
    getSessionSnapshot,
    getServerSessionSnapshot
  );

  return useMemo(() => {
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as ParentSessionData;
      return parsed?.email ? parsed : null;
    } catch {
      return null;
    }
  }, [raw]);
}

function GoogleBrandIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.13-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

function EntityLogoBadge({
  logoUrl,
  alt,
  sizeClass = 'w-11 h-11',
}: {
  logoUrl?: string;
  alt: string;
  sizeClass?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const desiredSrc = logoUrl || DEFAULT_CLUB_PLACEHOLDER;
  const src = failedSrc === desiredSrc ? DEFAULT_CLUB_PLACEHOLDER : desiredSrc;

  return (
    <div
      className={`${sizeClass} rounded-full bg-white p-1 border border-[#104C78]/15 overflow-hidden shrink-0`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        width={48}
        height={48}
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

/* ------------------------------------------------------------------ */
/* Pemilih Tanggal Lahir Popover dengan Garis Grid Tipis (1px)        */
/* ------------------------------------------------------------------ */

type PickerTab = 'year' | 'month' | 'day';

interface BirthDatePopoverPickerProps {
  birthDay: string;
  birthMonth: string;
  birthYear: string;
  maxDaysInMonth: number;
  onChangeDay: (day: string) => void;
  onChangeMonth: (month: string) => void;
  onChangeYear: (year: string) => void;
}

function BirthDatePopoverPicker({
  birthDay,
  birthMonth,
  birthYear,
  maxDaysInMonth,
  onChangeDay,
  onChangeMonth,
  onChangeYear,
}: BirthDatePopoverPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<PickerTab>('year');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const formattedLabel = useMemo(() => {
    if (!birthDay && !birthMonth && !birthYear) {
      return 'Pilih tanggal, bulan, dan tahun lahir';
    }
    const monthName =
      MONTH_OPTIONS.find((m) => m.value === birthMonth)?.label ?? 'Bulan';
    const dayPart = birthDay ? String(Number(birthDay)) : 'Tanggal';
    const yearPart = birthYear || 'Tahun';
    return `${dayPart} ${monthName} ${yearPart}`;
  }, [birthDay, birthMonth, birthYear]);

  const hasCompleteDate = Boolean(birthDay && birthMonth && birthYear);

  const handleToggleOpen = () => {
    if (!isOpen) {
      if (!birthYear) {
        setActiveTab('year');
      } else if (!birthMonth) {
        setActiveTab('month');
      } else {
        setActiveTab('day');
      }
    }
    setIsOpen((prev) => !prev);
  };

  const handleSelectYear = (year: string) => {
    onChangeYear(year);
    setActiveTab('month');
  };

  const handleSelectMonth = (month: string) => {
    onChangeMonth(month);
    setActiveTab('day');
  };

  const handleSelectDay = (day: string) => {
    onChangeDay(day);
    setIsOpen(false);
  };

  // Hitung posisi hari pertama bulan (0 = Senin ... 6 = Minggu)
  const startWeekdayOffset = useMemo(() => {
    const yearNum = birthYear ? Number(birthYear) : 2016;
    const monthIndex = birthMonth ? Number(birthMonth) - 1 : 0;
    const firstDayJs = new Date(yearNum, monthIndex, 1).getDay();
    return (firstDayJs + 6) % 7;
  }, [birthYear, birthMonth]);

  // Hitung sel pengisi baris terakhir agar garis grid tetap menutup rapi
  const yearTrailingEmptySlots =
    Math.ceil(YEAR_OPTIONS.length / 4) * 4 - YEAR_OPTIONS.length;
  const totalDayCells =
    Math.ceil((startWeekdayOffset + maxDaysInMonth) / 7) * 7;
  const dayTrailingEmptySlots =
    totalDayCells - (startWeekdayOffset + maxDaysInMonth);

  return (
    <div ref={containerRef} className="relative">
      <button
        id="birth-date-trigger"
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={handleToggleOpen}
        className={`w-full min-h-[50px] px-4 rounded-xl border text-left flex items-center justify-between gap-3 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C8E98] ${
          isOpen
            ? 'bg-white border-[#104C78] ring-1 ring-[#104C78]/15'
            : 'bg-[#F8FAFC] hover:bg-white border-slate-200/90 hover:border-[#104C78]/60'
        }`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <Calendar className="w-4 h-4 text-[#1C8E98] shrink-0" aria-hidden="true" />
          <span
            className={`text-sm font-semibold truncate ${
              hasCompleteDate ? 'text-[#1E293B]' : 'text-slate-400'
            }`}
          >
            {formattedLabel}
          </span>
        </span>
        <ChevronDown
          className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Pilih tanggal lahir anak"
          className="mt-2 w-full sm:w-[364px] rounded-2xl bg-white border border-slate-200/90 shadow-[0_14px_32px_rgba(16,76,120,0.12)] p-4 z-30 sm:absolute sm:left-0"
        >
          {/* Header Tab Navigasi Tahun / Bulan / Tanggal */}
          <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-200/70">
            <div className="grid grid-cols-3 gap-px bg-slate-200/80 border border-slate-200/80 rounded-xl overflow-hidden flex-1">
              {[
                {
                  id: 'year' as PickerTab,
                  label: birthYear || 'Tahun',
                },
                {
                  id: 'month' as PickerTab,
                  label:
                    MONTH_OPTIONS.find((m) => m.value === birthMonth)?.shortLabel ||
                    'Bulan',
                },
                {
                  id: 'day' as PickerTab,
                  label: birthDay ? `Tgl ${Number(birthDay)}` : 'Tanggal',
                },
              ].map((tab) => {
                const isTabActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`min-h-[36px] px-2 py-1 text-xs font-extrabold transition cursor-pointer ${
                      isTabActive
                        ? 'bg-[#104C78] text-white'
                        : 'bg-[#F8FAFC] text-[#104C78] hover:bg-[#EAF3F8]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Tutup pemilih tanggal"
              className="w-9 h-9 rounded-xl border border-slate-200/80 hover:bg-slate-50 text-slate-500 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Panel 1: Grid Tahun (Garis Tipis 1px) */}
          {activeTab === 'year' && (
            <div className="space-y-2">
              <p className="text-[11px] font-bold text-slate-500">
                Pilih tahun lahir anak:
              </p>
              <div className="grid grid-cols-4 gap-px bg-slate-200/80 border border-slate-200/80 rounded-xl overflow-hidden">
                {YEAR_OPTIONS.map((year) => {
                  const isSelected = birthYear === year;
                  return (
                    <button
                      key={year}
                      type="button"
                      onClick={() => handleSelectYear(year)}
                      className={`min-h-[40px] text-xs font-extrabold transition cursor-pointer ${
                        isSelected
                          ? 'bg-[#104C78] text-white'
                          : 'bg-white hover:bg-[#EAF3F8] text-[#1E293B]'
                      }`}
                    >
                      {year}
                    </button>
                  );
                })}
                {Array.from({ length: yearTrailingEmptySlots }, (_, idx) => (
                  <div
                    key={`year-empty-${idx}`}
                    aria-hidden="true"
                    className="bg-[#F8FAFC]"
                  />
                ))}
              </div>
            </div>
          )}

          {/* Panel 2: Grid Bulan (Garis Tipis 1px) */}
          {activeTab === 'month' && (
            <div className="space-y-2">
              <p className="text-[11px] font-bold text-slate-500">
                Pilih bulan lahir:
              </p>
              <div className="grid grid-cols-3 gap-px bg-slate-200/80 border border-slate-200/80 rounded-xl overflow-hidden">
                {MONTH_OPTIONS.map((month) => {
                  const isSelected = birthMonth === month.value;
                  return (
                    <button
                      key={month.value}
                      type="button"
                      onClick={() => handleSelectMonth(month.value)}
                      className={`min-h-[42px] px-2 text-xs font-extrabold transition cursor-pointer ${
                        isSelected
                          ? 'bg-[#104C78] text-white'
                          : 'bg-white hover:bg-[#EAF3F8] text-[#1E293B]'
                      }`}
                    >
                      {month.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Panel 3: Grid Tanggal dengan Label Hari Senin - Minggu */}
          {activeTab === 'day' && (
            <div className="space-y-2">
              <p className="text-[11px] font-bold text-slate-500">
                Pilih tanggal lahir:
              </p>
              <div className="grid grid-cols-7 gap-px bg-slate-200/80 border border-slate-200/80 rounded-xl overflow-hidden">
                {WEEKDAY_LABELS.map((dayName) => (
                  <div
                    key={dayName}
                    className={`min-h-[30px] bg-[#F2F8F9] flex items-center justify-center text-[11px] font-extrabold ${
                      dayName === 'Min' ? 'text-rose-600' : 'text-[#104C78]'
                    }`}
                  >
                    {dayName}
                  </div>
                ))}

                {Array.from({ length: startWeekdayOffset }, (_, idx) => (
                  <div
                    key={`day-lead-${idx}`}
                    aria-hidden="true"
                    className="min-h-[38px] bg-[#F8FAFC]"
                  />
                ))}

                {Array.from({ length: maxDaysInMonth }, (_, idx) => {
                  const dayStr = String(idx + 1).padStart(2, '0');
                  const isSelected = birthDay === dayStr;
                  return (
                    <button
                      key={dayStr}
                      type="button"
                      onClick={() => handleSelectDay(dayStr)}
                      className={`min-h-[38px] text-xs font-extrabold transition cursor-pointer ${
                        isSelected
                          ? 'bg-[#104C78] text-white'
                          : 'bg-white hover:bg-[#EAF3F8] text-[#1E293B]'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}

                {Array.from({ length: dayTrailingEmptySlots }, (_, idx) => (
                  <div
                    key={`day-trail-${idx}`}
                    aria-hidden="true"
                    className="min-h-[38px] bg-[#F8FAFC]"
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function RegisterBackgroundAccent() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden select-none z-0"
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
      <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#1C8E98]/[0.10] blur-3xl" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-[#104C78]/[0.10] blur-3xl" />
      <div
        className="absolute bottom-0 left-0 w-44 h-24 bg-[#104C78]/[0.06]"
        style={{ clipPath: 'polygon(0 25%, 100% 100%, 0 100%)' }}
      />
      <div
        className="absolute bottom-0 left-0 w-28 h-16 bg-[#1C8E98]/[0.12]"
        style={{ clipPath: 'polygon(0 0, 100% 100%, 0 100%)' }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Komponen Formulir Mitra (Sekolah / Instansi)                       */
/* ------------------------------------------------------------------ */

interface MitraRegistrationFormProps {
  existingSession: MitraAccountRecord | null;
  onChangeRole: () => void;
  onRegistered: (account: MitraAccountRecord) => void;
}

function MitraRegistrationForm({
  existingSession,
  onChangeRole,
  onRegistered,
}: MitraRegistrationFormProps) {
  const [institutionName, setInstitutionName] = useState('');
  const [institutionType, setInstitutionType] = useState(
    'Akademi / Sekolah Futsal'
  );
  const [city, setCity] = useState('Depok');
  const [picName, setPicName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleMitraSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedInstitution = institutionName.trim();
    const trimmedCity = city.trim();
    const trimmedPic = picName.trim();
    const cleanedPhone = whatsapp.replace(/[\s-]/g, '');
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPassword = password.trim();

    if (trimmedInstitution.length < 3) {
      setFormError('Tuliskan nama sekolah, yayasan, atau instansi (minimal 3 huruf).');
      return;
    }

    if (!trimmedCity) {
      setFormError('Tuliskan kota atau kabupaten domisili instansi.');
      return;
    }

    if (trimmedPic.length < 3) {
      setFormError('Tuliskan nama lengkap penanggung jawab (PIC).');
      return;
    }

    if (!/^(\+62|62|0)8[1-9][0-9]{6,10}$/.test(cleanedPhone)) {
      setFormError(
        'Masukkan nomor WhatsApp aktif yang benar, contoh: 081234567890.'
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Masukkan alamat email kerja mitra yang valid.');
      return;
    }

    if (trimmedPassword.length < 6) {
      setFormError('Kata sandi minimal 6 karakter.');
      return;
    }

    setFormError('');
    setIsSubmitting(true);

    const createdAccount: MitraAccountRecord = {
      mitraId: `MTR-2026-${String(Math.floor(100 + Math.random() * 899))}`,
      institutionName: trimmedInstitution,
      institutionType,
      city: trimmedCity,
      picName: trimmedPic,
      whatsapp: whatsapp.trim(),
      email: trimmedEmail,
      password: trimmedPassword,
      createdAt: new Date().toISOString(),
    };

    try {
      const rawList = window.localStorage.getItem(MITRA_ACCOUNTS_KEY);
      const existingList: MitraAccountRecord[] = rawList
        ? (JSON.parse(rawList) as MitraAccountRecord[])
        : [];
      const filtered = existingList.filter(
        (item) => item.email !== createdAccount.email
      );
      window.localStorage.setItem(
        MITRA_ACCOUNTS_KEY,
        JSON.stringify([createdAccount, ...filtered])
      );
      window.localStorage.setItem(
        MITRA_SESSION_KEY,
        JSON.stringify(createdAccount)
      );
      notifyMitraSessionChange();
    } catch {
      // Abaikan jika penyimpanan lokal dibatasi browser
    }

    setTimeout(() => {
      setIsSubmitting(false);
      onRegistered(createdAccount);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 350);
  };

  return (
    <section
      aria-labelledby="heading-form-mitra"
      className="rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-[0_16px_38px_rgba(16,76,120,0.08)] space-y-6"
    >
      {/* Status Peran / Sesi Mitra Aktif */}
      {existingSession ? (
        <div className="rounded-2xl bg-[#EAF3F8] border border-[#104C78]/15 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Building2
              className="w-5 h-5 text-[#1C8E98] shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-[#104C78] truncate">
                Sesi Aktif: {existingSession.institutionName}
              </p>
              <p className="text-[11px] text-slate-600 truncate">
                {existingSession.email}
              </p>
            </div>
          </div>

          <Link
            href="/dashboard/mitra"
            className="min-h-[36px] px-3 py-1 rounded-lg bg-[#104C78] hover:bg-[#0B3859] text-[11px] font-extrabold text-white inline-flex items-center transition"
          >
            Buka Panel Mitra
          </Link>
        </div>
      ) : (
        <div className="rounded-2xl bg-[#EAF3F8] border border-[#104C78]/15 px-4 py-3 flex items-center gap-2.5">
          <Building2
            className="w-5 h-5 text-[#1C8E98] shrink-0"
            aria-hidden="true"
          />
          <p className="text-xs font-extrabold text-[#104C78]">
            Registrasi Mitra Pengelola (Sekolah / Akademi / Instansi)
          </p>
        </div>
      )}

      <div className="space-y-1.5">
        <h1
          id="heading-form-mitra"
          className="text-xl sm:text-2xl font-extrabold text-[#104C78]"
        >
          Daftarkan Sekolah atau Instansi
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Setelah terdaftar, Anda dapat membuat profil klub, mendaftarkan akun
          pelatih, dan memantau perkembangan seluruh tim.
        </p>
      </div>

      {formError && (
        <div
          id="mitra-form-error-alert"
          role="alert"
          className="rounded-2xl bg-red-50 border border-red-200/90 px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-red-800"
        >
          <AlertCircle
            className="w-4 h-4 text-red-600 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleMitraSubmit} className="space-y-5" noValidate>
        {/* 1. NAMA INSTANSI */}
        <div className="space-y-1.5">
          <label
            htmlFor="mitra-institution-name"
            className="block text-sm font-extrabold text-[#104C78]"
          >
            1. Nama Sekolah / Instansi / Yayasan
          </label>
          <input
            id="mitra-institution-name"
            type="text"
            placeholder="Contoh: Yayasan Senjakala Olahraga Depok"
            value={institutionName}
            onChange={(e) => setInstitutionName(e.target.value)}
            className="w-full min-h-[50px] px-4 rounded-xl bg-[#F8FAFC] focus:bg-white border border-slate-200/90 focus:border-[#104C78] text-sm font-semibold text-[#1E293B] placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C8E98]"
          />
        </div>

        {/* 2. JENIS INSTANSI & KOTA */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="mitra-institution-type"
              className="block text-sm font-extrabold text-[#104C78]"
            >
              2. Jenis Instansi
            </label>
            <select
              id="mitra-institution-type"
              value={institutionType}
              onChange={(e) => setInstitutionType(e.target.value)}
              className="w-full min-h-[50px] px-3.5 rounded-xl bg-[#F8FAFC] focus:bg-white border border-slate-200/90 focus:border-[#104C78] text-sm font-semibold text-[#1E293B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C8E98] cursor-pointer"
            >
              <option value="Akademi / Sekolah Futsal">
                Akademi / Sekolah Futsal
              </option>
              <option value="Sekolah Formal (SD / SMP / SMA)">
                Sekolah Formal (SD / SMP / SMA)
              </option>
              <option value="Pengelola GOR / Instansi">
                Pengelola GOR / Instansi
              </option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="mitra-city"
              className="block text-sm font-extrabold text-[#104C78]"
            >
              3. Kota / Kabupaten
            </label>
            <input
              id="mitra-city"
              type="text"
              placeholder="Contoh: Depok"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full min-h-[50px] px-4 rounded-xl bg-[#F8FAFC] focus:bg-white border border-slate-200/90 focus:border-[#104C78] text-sm font-semibold text-[#1E293B] placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C8E98]"
            />
          </div>
        </div>

        {/* 3. NAMA PIC & WHATSAPP */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="mitra-pic-name"
              className="block text-sm font-extrabold text-[#104C78]"
            >
              4. Nama Penanggung Jawab (PIC)
            </label>
            <input
              id="mitra-pic-name"
              type="text"
              autoComplete="name"
              placeholder="Nama lengkap pengelola"
              value={picName}
              onChange={(e) => setPicName(e.target.value)}
              className="w-full min-h-[50px] px-4 rounded-xl bg-[#F8FAFC] focus:bg-white border border-slate-200/90 focus:border-[#104C78] text-sm font-semibold text-[#1E293B] placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C8E98]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="mitra-whatsapp"
              className="block text-sm font-extrabold text-[#104C78]"
            >
              5. Nomor WhatsApp Aktif
            </label>
            <input
              id="mitra-whatsapp"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="Contoh: 081234567890"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              className="w-full min-h-[50px] px-4 rounded-xl bg-[#F8FAFC] focus:bg-white border border-slate-200/90 focus:border-[#104C78] text-sm font-semibold text-[#1E293B] placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C8E98]"
            />
          </div>
        </div>

        {/* 4. EMAIL & KATA SANDI LOGIN */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="mitra-email"
              className="block text-sm font-extrabold text-[#104C78]"
            >
              6. Email Kerja Mitra
            </label>
            <input
              id="mitra-email"
              type="email"
              autoComplete="email"
              placeholder="mitra@instansi.id"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full min-h-[50px] px-4 rounded-xl bg-[#F8FAFC] focus:bg-white border border-slate-200/90 focus:border-[#104C78] text-sm font-semibold text-[#1E293B] placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C8E98]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="mitra-password"
              className="block text-sm font-extrabold text-[#104C78]"
            >
              7. Buat Kata Sandi
            </label>
            <div className="relative">
              <input
                id="mitra-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Minimal 6 karakter"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full min-h-[50px] pl-4 pr-11 rounded-xl bg-[#F8FAFC] focus:bg-white border border-slate-200/90 focus:border-[#104C78] text-sm font-semibold text-[#1E293B] placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C8E98]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword
                    ? 'Sembunyikan kata sandi'
                    : 'Tampilkan kata sandi'
                }
                className="w-9 h-9 rounded-lg text-slate-400 hover:text-[#104C78] flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="pt-2 space-y-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full min-h-[54px] px-6 py-3 rounded-2xl bg-[#104C78] hover:bg-[#0B3859] disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm sm:text-base font-extrabold inline-flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
          >
            <CheckCircle2 className="w-5 h-5 text-white" aria-hidden="true" />
            <span>
              {isSubmitting
                ? 'Menyiapkan Panel Mitra...'
                : 'Daftarkan Instansi & Lanjut'}
            </span>
          </button>

          <div className="flex items-center justify-between gap-2 text-xs">
            <button
              type="button"
              onClick={onChangeRole}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200/80 font-bold text-slate-600 hover:text-[#104C78] hover:bg-slate-50 inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ganti Peran</span>
            </button>

            <Link
              href="/login?role=klub"
              className="min-h-[44px] px-3 py-2 rounded-xl font-extrabold text-[#104C78] hover:text-[#1C8E98] inline-flex items-center transition"
            >
              Sudah punya akun? Masuk
            </Link>
          </div>
        </div>
      </form>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Komponen Formulir Anak (Client-only setelah sesi Google terhubung)  */
/* ------------------------------------------------------------------ */

interface ChildRegistrationFormProps {
  parentSession: ParentSessionData;
  preselectedClubParam: string | null;
  defaultClubId?: string;
  defaultWhatsapp?: string;
  registeredCount: number;
  onSwitchAccount: () => void;
  onSubmitted: (entry: SubmittedRegistrationEntry) => void;
}

function ChildRegistrationForm({
  parentSession,
  preselectedClubParam,
  defaultClubId,
  defaultWhatsapp,
  registeredCount,
  onSwitchAccount,
  onSubmitted,
}: ChildRegistrationFormProps) {
  const [draft] = useState<RegisterDraftData>(readRegisterDraft);

  const resolvedInitialClubId = useMemo(() => {
    if (
      preselectedClubParam &&
      CLUB_REGISTRATION_OPTIONS.some((c) => c.id === preselectedClubParam)
    ) {
      return preselectedClubParam;
    }
    if (
      defaultClubId &&
      CLUB_REGISTRATION_OPTIONS.some((c) => c.id === defaultClubId)
    ) {
      return defaultClubId;
    }
    if (
      draft.selectedClubId &&
      CLUB_REGISTRATION_OPTIONS.some((c) => c.id === draft.selectedClubId)
    ) {
      return draft.selectedClubId;
    }
    return CLUB_REGISTRATION_OPTIONS[0]?.id ?? '';
  }, [preselectedClubParam, defaultClubId, draft.selectedClubId]);

  const [selectedClubId, setSelectedClubId] = useState<string>(resolvedInitialClubId);
  const [clubSearchQuery, setClubSearchQuery] = useState('');
  const [showAllClubs, setShowAllClubs] = useState(() => {
    const idx = CLUB_REGISTRATION_OPTIONS.findIndex(
      (c) => c.id === resolvedInitialClubId
    );
    return idx >= INITIAL_VISIBLE_CLUBS;
  });

  const [childFullName, setChildFullName] = useState(draft.childFullName ?? '');
  const [birthDay, setBirthDay] = useState(draft.birthDay ?? '');
  const [birthMonth, setBirthMonth] = useState(draft.birthMonth ?? '');
  const [birthYear, setBirthYear] = useState(draft.birthYear ?? '');
  const [parentWhatsapp, setParentWhatsapp] = useState(
    defaultWhatsapp ?? draft.parentWhatsapp ?? ''
  );
  const [additionalNote, setAdditionalNote] = useState(draft.additionalNote ?? '');
  const [showOptionalNote, setShowOptionalNote] = useState(
    Boolean(draft.showOptionalNote)
  );

  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    try {
      const draftPayload: RegisterDraftData = {
        selectedClubId,
        childFullName,
        birthDay,
        birthMonth,
        birthYear,
        parentWhatsapp,
        additionalNote,
        showOptionalNote,
      };
      window.sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draftPayload));
    } catch {
      // Abaikan jika penyimpanan browser penuh
    }
  }, [
    selectedClubId,
    childFullName,
    birthDay,
    birthMonth,
    birthYear,
    parentWhatsapp,
    additionalNote,
    showOptionalNote,
  ]);

  const maxDaysInMonth = useMemo(() => {
    if (!birthMonth) return 31;
    const yearNum = birthYear ? Number(birthYear) : 2016;
    const monthNum = Number(birthMonth);
    return new Date(yearNum, monthNum, 0).getDate();
  }, [birthMonth, birthYear]);

  const effectiveBirthDay = useMemo(() => {
    if (!birthDay) return '';
    const clamped = Math.min(Number(birthDay), maxDaysInMonth);
    return String(clamped).padStart(2, '0');
  }, [birthDay, maxDaysInMonth]);

  const childBirthDate = useMemo(() => {
    if (!effectiveBirthDay || !birthMonth || !birthYear) return '';
    return `${birthYear}-${birthMonth}-${effectiveBirthDay}`;
  }, [effectiveBirthDay, birthMonth, birthYear]);

  const computedAgeInfo = useMemo(() => {
    if (!childBirthDate) return null;
    return calculateAgeFromBirthDate(childBirthDate);
  }, [childBirthDate]);

  const filteredClubs = useMemo(() => {
    const keyword = clubSearchQuery.trim().toLowerCase();
    if (!keyword) return CLUB_REGISTRATION_OPTIONS;
    return CLUB_REGISTRATION_OPTIONS.filter(
      (club) =>
        club.name.toLowerCase().includes(keyword) ||
        club.city.toLowerCase().includes(keyword)
    );
  }, [clubSearchQuery]);

  const visibleClubs = useMemo(() => {
    if (clubSearchQuery.trim() || showAllClubs) {
      return filteredClubs;
    }
    return filteredClubs.slice(0, INITIAL_VISIBLE_CLUBS);
  }, [filteredClubs, clubSearchQuery, showAllClubs]);

  const selectedClub = useMemo(
    () =>
      CLUB_REGISTRATION_OPTIONS.find((club) => club.id === selectedClubId) ??
      CLUB_REGISTRATION_OPTIONS[0],
    [selectedClubId]
  );

  const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedName = childFullName.trim();
    const cleanedPhone = parentWhatsapp.replace(/[\s-]/g, '');

    if (!selectedClub) {
      setFormError('Silakan pilih klub futsal tujuan terlebih dahulu.');
      return;
    }

    if (trimmedName.length < 3) {
      setFormError('Tuliskan nama lengkap anak (minimal 3 huruf).');
      return;
    }

    if (!childBirthDate || !computedAgeInfo || !computedAgeInfo.isValidRange) {
      setFormError('Pilih tanggal, bulan, dan tahun lahir anak terlebih dahulu.');
      return;
    }

    if (!/^(\+62|62|0)8[1-9][0-9]{6,10}$/.test(cleanedPhone)) {
      setFormError(
        'Masukkan nomor WhatsApp aktif yang benar, contoh: 081234567890.'
      );
      return;
    }

    setFormError('');
    setIsSubmitting(true);

    const firstName = trimmedName.split(/\s+/)[0] || trimmedName;

    const newStudentRecord: StudentAthlete = {
      id: `stu-reg-${Date.now()}`,
      fullName: trimmedName,
      nickname: firstName,
      age: computedAgeInfo.age,
      ageGroup: `${computedAgeInfo.age} Tahun`,
      position: 'Menunggu Penempatan Tim',
      jerseyNumber: '-',
      photoUrl: '/assets/img/player_placeholder.png',
      clubName: selectedClub.name,
      clubLogoUrl: selectedClub.logoUrl || DEFAULT_CLUB_PLACEHOLDER,
      headCoach: 'Menunggu Penugasan Pelatih',
      attendanceRate: 0,
      totalSessionsMonth: 0,
      attendedSessionsMonth: 0,
      activeStatus: 'Menunggu Konfirmasi',
      heightCm: 0,
      weightKg: 0,
      periodLabel: 'Pendaftaran Baru',
      skills: [],
      evaluations: additionalNote.trim()
        ? [
            {
              id: `note-${Date.now()}`,
              date: 'Catatan Orang Tua saat Pendaftaran',
              sessionTopic: 'Informasi Awal Wali Siswa',
              coachName: parentSession.parentName || 'Wali Siswa',
              rating: 'Baik',
              summary: additionalNote.trim(),
              focusNext: 'Verifikasi jadwal latihan perdana oleh pelatih.',
            },
          ]
        : [],
      schedules: [],
      attendanceHistory: [],
      events: [],
    };

    saveRegisteredStudent(newStudentRecord);

    try {
      window.sessionStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // Abaikan jika penyimpanan tidak tersedia
    }

    setTimeout(() => {
      setIsSubmitting(false);
      onSubmitted({
        student: newStudentRecord,
        whatsapp: parentWhatsapp.trim(),
        adminWhatsapp: selectedClub.adminWhatsapp,
      });
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 350);
  };

  return (
    <section
      aria-labelledby="heading-form-anak"
      className="rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-[0_16px_38px_rgba(16,76,120,0.08)] space-y-6"
    >
      {/* Status Akun Google Terhubung */}
      <div className="rounded-2xl bg-[#EAF3F8] border border-[#104C78]/15 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <UserCheck
            className="w-5 h-5 text-[#1C8E98] shrink-0"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-[#104C78] truncate">
              Wali: {parentSession.parentName}
            </p>
            <p className="text-[11px] text-slate-600 truncate">
              {parentSession.email}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onSwitchAccount}
          className="min-h-[36px] px-3 py-1 rounded-lg bg-white hover:bg-slate-50 border border-slate-200/90 text-[11px] font-extrabold text-[#104C78] transition cursor-pointer"
        >
          Ganti Akun
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1
          id="heading-form-anak"
          className="text-xl sm:text-2xl font-extrabold text-[#104C78]"
        >
          {registeredCount > 0
            ? `Data Anak ke-${registeredCount + 1}`
            : 'Isi Data Pendaftaran Anak'}
        </h1>

        {registeredCount > 0 && (
          <span className="px-3 py-1 rounded-full bg-[#EAF3F8] border border-[#104C78]/15 text-[#104C78] text-xs font-extrabold">
            {registeredCount} anak sudah terdaftar
          </span>
        )}
      </div>

      {formError && (
        <div
          id="form-error-alert"
          role="alert"
          className="rounded-2xl bg-red-50 border border-red-200/90 px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-red-800"
        >
          <AlertCircle
            className="w-4 h-4 text-red-600 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleFormSubmit} className="space-y-6" noValidate>
        {/* 1. PILIH KLUB FUTSAL */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="block text-sm font-extrabold text-[#104C78]">
              1. Pilih Klub Futsal Tujuan
            </span>
            <span className="text-[11px] font-bold text-slate-500">
              {CLUB_REGISTRATION_OPTIONS.length} klub terdaftar
            </span>
          </div>

          <div className="relative">
            <label htmlFor="search-club-input" className="sr-only">
              Cari nama klub atau kota
            </label>
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="search-club-input"
              type="search"
              value={clubSearchQuery}
              onChange={(e) => setClubSearchQuery(e.target.value)}
              placeholder="Cari nama klub atau kota (misal: Senjakala, Depok)..."
              className="w-full min-h-[46px] pl-10 pr-4 rounded-xl bg-[#F8FAFC] focus:bg-white border border-slate-200/90 focus:border-[#104C78] text-xs sm:text-sm text-[#1E293B] placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C8E98]"
            />
          </div>

          {visibleClubs.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {visibleClubs.map((club) => {
                const isSelected = club.id === selectedClubId;
                return (
                  <button
                    key={club.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedClubId(club.id)}
                    className={`min-h-[78px] p-3.5 rounded-2xl border text-left flex items-center gap-3 transition cursor-pointer ${
                      isSelected
                        ? 'bg-[#EAF3F8] border-[#104C78] ring-1 ring-[#104C78]/20'
                        : 'bg-[#F8FAFC] hover:bg-white border-slate-200/90 hover:border-[#1C8E98]'
                    }`}
                  >
                    <EntityLogoBadge
                      logoUrl={club.logoUrl}
                      alt={`Logo ${club.name}`}
                      sizeClass="w-12 h-12"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs sm:text-sm font-extrabold text-[#104C78] truncate">
                        {club.name}
                      </p>
                      <p className="text-[11px] text-slate-600 truncate">
                        {club.city} ({club.scheduleSummary})
                      </p>
                    </div>
                    {isSelected && (
                      <CheckCircle2
                        className="w-5 h-5 text-[#104C78] shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/90 p-4 text-center space-y-2">
              <p className="text-xs font-bold text-slate-600">
                Klub &ldquo;{clubSearchQuery}&rdquo; tidak ditemukan.
              </p>
              <button
                type="button"
                onClick={() => setClubSearchQuery('')}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white border border-slate-200/90 hover:bg-slate-50 text-xs font-extrabold text-[#104C78] cursor-pointer"
              >
                Reset Pencarian
              </button>
            </div>
          )}

          {!clubSearchQuery.trim() &&
            filteredClubs.length > INITIAL_VISIBLE_CLUBS && (
              <button
                type="button"
                onClick={() => setShowAllClubs((prev) => !prev)}
                className="w-full min-h-[42px] rounded-xl border border-slate-200/90 bg-white hover:bg-[#F8FAFC] text-xs font-extrabold text-[#104C78] transition cursor-pointer"
              >
                {showAllClubs
                  ? 'Sembunyikan Sebagian Klub'
                  : `Tampilkan Semua ${filteredClubs.length} Klub`}
              </button>
            )}

          {selectedClub && (
            <div className="pt-0.5">
              <Link
                href={`/clubs/${selectedClub.id}`}
                className="min-h-[40px] px-1 py-1 text-xs font-extrabold text-[#1C8E98] hover:text-[#104C78] inline-flex items-center gap-1.5 underline underline-offset-4 transition"
              >
                <span>Lihat jadwal &amp; lokasi {selectedClub.name}</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>

        {/* 2. NAMA LENGKAP ANAK */}
        <div className="space-y-1.5">
          <label
            htmlFor="child-full-name"
            className="block text-sm font-extrabold text-[#104C78]"
          >
            2. Nama Lengkap Anak
          </label>
          <input
            id="child-full-name"
            type="text"
            autoComplete="name"
            placeholder="Contoh: Ahmad Rizky Pratama"
            value={childFullName}
            onChange={(e) => setChildFullName(e.target.value)}
            className="w-full min-h-[50px] px-4 rounded-xl bg-[#F8FAFC] focus:bg-white border border-slate-200/90 focus:border-[#104C78] text-sm font-semibold text-[#1E293B] placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C8E98]"
          />
        </div>

        {/* 3. TANGGAL LAHIR ANAK (POPOVER KALENDER GARIS GRID TIPIS) */}
        <div className="space-y-2">
          <label
            htmlFor="birth-date-trigger"
            className="block text-sm font-extrabold text-[#104C78]"
          >
            3. Tanggal Lahir Anak
          </label>

          <BirthDatePopoverPicker
            birthDay={effectiveBirthDay}
            birthMonth={birthMonth}
            birthYear={birthYear}
            maxDaysInMonth={maxDaysInMonth}
            onChangeDay={setBirthDay}
            onChangeMonth={setBirthMonth}
            onChangeYear={setBirthYear}
          />

          {computedAgeInfo && computedAgeInfo.isValidRange && (
            <div className="rounded-xl bg-[#F2F8F9] border border-[#1C8E98]/25 px-3.5 py-2.5 flex items-center gap-2 text-xs sm:text-sm font-bold text-[#104C78]">
              <Calendar
                className="w-4 h-4 text-[#1C8E98] shrink-0"
                aria-hidden="true"
              />
              <span>
                Umur anak:{' '}
                <strong className="text-[#1C8E98]">
                  {computedAgeInfo.age} Tahun
                </strong>
              </span>
            </div>
          )}
        </div>

        {/* 4. NOMOR WHATSAPP AKTIF ORANG TUA */}
        <div className="space-y-1.5">
          <label
            htmlFor="parent-whatsapp"
            className="block text-sm font-extrabold text-[#104C78]"
          >
            4. Nomor WhatsApp Orang Tua / Wali
          </label>
          <input
            id="parent-whatsapp"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="Contoh: 081234567890"
            value={parentWhatsapp}
            onChange={(e) => setParentWhatsapp(e.target.value)}
            className="w-full min-h-[50px] px-4 rounded-xl bg-[#F8FAFC] focus:bg-white border border-slate-200/90 focus:border-[#104C78] text-sm font-semibold text-[#1E293B] placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C8E98]"
          />
          <p className="text-xs text-slate-500">
            Digunakan pelatih untuk mengabari jadwal latihan perdana.
          </p>
        </div>

        {/* CATATAN OPSIONAL */}
        <div className="pt-1">
          {!showOptionalNote ? (
            <button
              type="button"
              onClick={() => setShowOptionalNote(true)}
              className="min-h-[44px] text-xs font-extrabold text-[#1C8E98] hover:text-[#104C78] underline underline-offset-4 cursor-pointer"
            >
              + Tambah catatan untuk pelatih (opsional)
            </button>
          ) : (
            <div className="space-y-1.5">
              <label
                htmlFor="optional-note"
                className="block text-xs font-extrabold text-[#104C78]"
              >
                Catatan Tambahan untuk Pelatih (Opsional)
              </label>
              <textarea
                id="optional-note"
                rows={2}
                placeholder="Contoh: Pernah ikut ekstrakurikuler futsal di sekolah, atau riwayat kesehatan khusus."
                value={additionalNote}
                onChange={(e) => setAdditionalNote(e.target.value)}
                className="w-full p-3.5 rounded-xl bg-[#F8FAFC] focus:bg-white border border-slate-200/90 focus:border-[#104C78] text-xs sm:text-sm text-[#1E293B] placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C8E98]"
              />
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full min-h-[54px] px-6 py-3 rounded-2xl bg-[#104C78] hover:bg-[#0B3859] disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm sm:text-base font-extrabold inline-flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
        >
          <CheckCircle2 className="w-5 h-5 text-white" aria-hidden="true" />
          <span>
            {isSubmitting ? 'Mengirim Pendaftaran...' : 'Kirim Pendaftaran Anak'}
          </span>
        </button>
      </form>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Alur Utama Halaman Pendaftaran                                     */
/* ------------------------------------------------------------------ */

function RegisterFlowContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const roleParam = searchParams.get('role');
  const preselectedClubParam = searchParams.get('club');

  const parentSession = useStoredParentSession();
  const existingMitraSession = useMitraSession();
  const [isConnectingGoogle, setIsConnectingGoogle] = useState(false);

  const [submittedEntries, setSubmittedEntries] = useState<
    SubmittedRegistrationEntry[]
  >([]);
  const [isAddingAnotherChild, setIsAddingAnotherChild] = useState(false);
  const [registeredMitra, setRegisteredMitra] =
    useState<MitraAccountRecord | null>(null);

  const isMitraRole = roleParam === 'mitra';

  const currentStep = useMemo(() => {
    if (isMitraRole) {
      return registeredMitra ? 3 : 2;
    }
    if (roleParam !== 'wali') return 1;
    if (!parentSession) return 2;
    return 3;
  }, [isMitraRole, registeredMitra, roleParam, parentSession]);

  const showWaliSuccessScreen =
    !isMitraRole && submittedEntries.length > 0 && !isAddingAnotherChild;
  const showMitraSuccessScreen = isMitraRole && Boolean(registeredMitra);
  const showSuccessScreen = showWaliSuccessScreen || showMitraSuccessScreen;

  const lastSubmittedEntry =
    submittedEntries.length > 0
      ? submittedEntries[submittedEntries.length - 1]
      : null;

  const handleConnectGoogle = () => {
    setIsConnectingGoogle(true);

    const newSession: ParentSessionData = {
      provider: 'google',
      email: DEMO_PARENT_ACCOUNT.email,
      parentName: DEMO_PARENT_ACCOUNT.parentName,
      loggedInAt: new Date().toISOString(),
    };

    setTimeout(() => {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(SESSION_KEY, JSON.stringify(newSession));
        notifySessionChange();
      }
      setIsConnectingGoogle(false);
    }, 350);
  };

  const handleSwitchGoogleAccount = () => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(SESSION_KEY);
      notifySessionChange();
    }
  };

  const handleChildSubmitted = (entry: SubmittedRegistrationEntry) => {
    setSubmittedEntries((prev) => [...prev, entry]);
    setIsAddingAnotherChild(false);
  };

  const handleRegisterAnotherChild = () => {
    setIsAddingAnotherChild(true);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const whatsappConfirmHref = useMemo(() => {
    if (submittedEntries.length === 0) return '#';
    const latest = submittedEntries[submittedEntries.length - 1];
    const studentLines = submittedEntries.map((item, index) => {
      const prefix = submittedEntries.length > 1 ? `${index + 1}. ` : '- ';
      return `${prefix}${item.student.fullName} (${item.student.age} Tahun) - ${item.student.clubName}`;
    });

    const text = [
      `Halo Admin / Pelatih ${latest.student.clubName},`,
      `Saya ${parentSession?.parentName || 'Wali Siswa'} baru saja mendaftarkan anak saya melalui aplikasi Sekolah Futsal:`,
      ...studentLines,
      `- No. WhatsApp: ${latest.whatsapp}`,
      `Mohon informasi jadwal latihan perdananya. Terima kasih.`,
    ].join('\n');

    return `https://wa.me/${latest.adminWhatsapp}?text=${encodeURIComponent(text)}`;
  }, [submittedEntries, parentSession]);

  const mitraWhatsappConfirmHref = useMemo(() => {
    if (!registeredMitra) return '#';
    const text = [
      'Halo Tim Pusat Sekolah Futsal,',
      'Kami baru saja mendaftarkan akun Mitra pengelola melalui aplikasi Sekolah Futsal:',
      `- ID Mitra: ${registeredMitra.mitraId}`,
      `- Instansi: ${registeredMitra.institutionName} (${registeredMitra.institutionType})`,
      `- Kota: ${registeredMitra.city}`,
      `- Penanggung Jawab: ${registeredMitra.picName} (${registeredMitra.whatsapp})`,
      'Mohon informasi lebih lanjut untuk aktivasi pengelolaan klub kami. Terima kasih.',
    ].join('\n');

    return `https://wa.me/62811117540?text=${encodeURIComponent(text)}`;
  }, [registeredMitra]);

  const buildStepUrl = (role: string) => {
    const query = new URLSearchParams();
    query.set('role', role);
    if (preselectedClubParam && role === 'wali') {
      query.set('club', preselectedClubParam);
    }
    return `/daftar?${query.toString()}`;
  };

  const prefillClubIdFromPrevious = useMemo(() => {
    if (!lastSubmittedEntry) return undefined;
    return CLUB_REGISTRATION_OPTIONS.find(
      (c) => c.name === lastSubmittedEntry.student.clubName
    )?.id;
  }, [lastSubmittedEntry]);

  const stepItems = isMitraRole
    ? [
        { step: 1, label: '1. Pilih Peran' },
        { step: 2, label: '2. Data Instansi' },
        { step: 3, label: '3. Panel Mitra' },
      ]
    : [
        { step: 1, label: '1. Pilih Peran' },
        { step: 2, label: '2. Akun Google' },
        { step: 3, label: '3. Data Anak' },
      ];

  return (
    <div className="relative min-h-screen w-full bg-gradient-to-br from-[#E6F2F6] via-[#F2F8F9] to-[#E3EFF6] text-[#1E293B] flex flex-col">
      <RegisterBackgroundAccent />

      {/* HEADER RINGKAS */}
      <header className="relative z-10 w-full max-w-3xl mx-auto px-4 sm:px-6 pt-6 pb-2 flex items-center justify-between gap-4">
        <Link href="/" className="inline-flex items-center">
          <Image
            src="/assets/img/sekolah_futsal_logo.png"
            alt="Logo Sekolah Futsal"
            width={152}
            height={42}
            priority
            className="h-9 sm:h-10 w-auto object-contain"
          />
        </Link>

        <Link
          href={preselectedClubParam ? `/clubs/${preselectedClubParam}` : '/'}
          className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white/90 hover:bg-white border border-slate-200/90 text-xs font-extrabold text-[#104C78] inline-flex items-center gap-1.5 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>
            {preselectedClubParam ? 'Kembali ke Detail Klub' : 'Kembali ke Beranda'}
          </span>
        </Link>
      </header>

      {/* KONTEN UTAMA PENDAFTARAN */}
      <main className="relative z-10 flex-1 w-full max-w-2xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col justify-center">
        {/* INDIKATOR LANGKAH */}
        {!showSuccessScreen && (
          <nav
            aria-label="Tahapan pendaftaran"
            className="mb-5 grid grid-cols-3 gap-2 rounded-2xl bg-white/90 border border-slate-200/90 p-2 shadow-2xs"
          >
            {stepItems.map((item) => {
              const isDone = currentStep > item.step;
              const isActive = currentStep === item.step;
              return (
                <div
                  key={item.step}
                  className={`min-h-[38px] px-2 py-1.5 rounded-xl text-center text-[11px] sm:text-xs font-extrabold flex items-center justify-center transition ${
                    isActive
                      ? 'bg-[#104C78] text-white'
                      : isDone
                        ? 'bg-[#EAF3F8] border border-[#104C78]/15 text-[#1C8E98]'
                        : 'text-slate-400'
                  }`}
                >
                  {item.label}
                </div>
              );
            })}
          </nav>
        )}

        {/* TAHAP 1: PILIH JENIS PENDAFTARAN */}
        {!showSuccessScreen && currentStep === 1 && (
          <section
            aria-labelledby="heading-pilih-daftar"
            className="rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-[0_16px_38px_rgba(16,76,120,0.08)] space-y-6"
          >
            <h1
              id="heading-pilih-daftar"
              className="text-2xl sm:text-3xl font-extrabold text-[#104C78] tracking-tight text-center"
            >
              Siapa yang Ingin Mendaftar?
            </h1>

            <div className="space-y-3.5">
              <button
                type="button"
                onClick={() => router.push(buildStepUrl('wali'))}
                className="w-full min-h-[84px] p-4 sm:p-5 rounded-2xl bg-[#F4F9FC] hover:bg-[#EAF3F8] border border-[#104C78]/25 hover:border-[#104C78] text-left flex items-center justify-between gap-4 transition cursor-pointer group"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-[#104C78] text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Users className="w-5 h-5 text-white" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm sm:text-base font-extrabold text-[#104C78]">
                      Saya Orang Tua / Wali Siswa
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Daftarkan anak ke klub futsal dan pantau jadwal latihan serta rapor perkembangannya.
                    </p>
                  </div>
                </div>
                <ArrowRight
                  className="w-5 h-5 text-[#104C78] shrink-0 group-hover:translate-x-0.5 transition-transform"
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={() => router.push(buildStepUrl('mitra'))}
                className="w-full min-h-[84px] p-4 sm:p-5 rounded-2xl bg-white hover:bg-[#F8FAFC] border border-slate-200/90 hover:border-[#1C8E98] text-left flex items-center justify-between gap-4 transition cursor-pointer group"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-[#EAF3F8] border border-[#104C78]/10 text-[#1C8E98] flex items-center justify-center shrink-0 mt-0.5">
                    <Building2 className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm sm:text-base font-extrabold text-[#104C78]">
                      Saya Mitra (Sekolah / Instansi)
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Daftarkan sekolah atau akademi futsal untuk mengelola klub, tim, dan akun pelatih.
                    </p>
                  </div>
                </div>
                <ArrowRight
                  className="w-5 h-5 text-slate-400 group-hover:text-[#1C8E98] shrink-0 transition-colors"
                  aria-hidden="true"
                />
              </button>
            </div>

            <div className="pt-2 border-t border-slate-100 text-center space-y-1.5">
              <p className="text-xs text-slate-600">
                Anak Anda sudah terdaftar di klub?{' '}
                <Link
                  href="/login?role=wali"
                  className="font-extrabold text-[#104C78] hover:text-[#1C8E98] transition"
                >
                  Masuk ke Portal Wali Siswa
                </Link>
              </p>
              <p className="text-xs text-slate-600">
                Sudah memiliki akun Mitra atau Pelatih?{' '}
                <Link
                  href="/login?role=klub"
                  className="font-extrabold text-[#1C8E98] hover:text-[#104C78] transition"
                >
                  Masuk ke Panel Pengelola
                </Link>
              </p>
            </div>
          </section>
        )}

        {/* ALUR MITRA TAHAP 2: FORMULIR DATA INSTANSI */}
        {isMitraRole && !showMitraSuccessScreen && (
          <MitraRegistrationForm
            existingSession={existingMitraSession}
            onChangeRole={() => {
              setRegisteredMitra(null);
              router.push('/daftar');
            }}
            onRegistered={(account) => setRegisteredMitra(account)}
          />
        )}

        {/* ALUR MITRA TAHAP 3: KONFIRMASI PENDAFTARAN MITRA */}
        {showMitraSuccessScreen && registeredMitra && (
          <section
            aria-labelledby="heading-mitra-berhasil"
            className="rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-[0_16px_38px_rgba(16,76,120,0.08)] space-y-6"
          >
            <div className="text-center space-y-2.5">
              <div className="w-14 h-14 rounded-2xl bg-[#EAF3F8] border border-[#104C78]/15 text-[#1C8E98] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
              </div>
              <h1
                id="heading-mitra-berhasil"
                className="text-2xl font-extrabold text-[#104C78]"
              >
                Akun Mitra Siap Digunakan
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Instansi <strong>{registeredMitra.institutionName}</strong> ({registeredMitra.city})
                telah terdaftar. Anda dapat langsung membuat klub dan mendaftarkan akun pelatih di Panel Mitra.
              </p>
            </div>

            <div className="rounded-2xl bg-[#F8FBFD] border border-slate-200/90 p-4 space-y-2.5 text-xs sm:text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">ID Mitra</span>
                <span className="font-extrabold text-[#1C8E98]">
                  {registeredMitra.mitraId}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Nama Instansi</span>
                <span className="font-extrabold text-[#104C78] text-right">
                  {registeredMitra.institutionName}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Penanggung Jawab</span>
                <span className="font-bold text-[#1E293B]">
                  {registeredMitra.picName}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Email Login</span>
                <span className="font-bold text-[#1E293B]">
                  {registeredMitra.email}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200/70">
                <span className="text-slate-500">Status Akun</span>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-extrabold">
                  Aktif &amp; Siap Kelola Klub
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <Link
                href="/dashboard/mitra"
                className="w-full min-h-[52px] px-6 py-3 rounded-2xl bg-[#104C78] hover:bg-[#0B3859] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 transition"
              >
                <span>Buka Dashboard Mitra</span>
                <ArrowRight className="w-4 h-4 text-white" aria-hidden="true" />
              </Link>

              <a
                href={mitraWhatsappConfirmHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#F2F8F9] hover:bg-[#EAF3F8] border border-[#1C8E98]/30 text-[#104C78] text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 transition"
              >
                <MessageCircle
                  className="w-4 h-4 text-[#1C8E98]"
                  aria-hidden="true"
                />
                <span>Konfirmasi via WhatsApp Pusat</span>
              </a>
            </div>
          </section>
        )}

        {/* ALUR WALI TAHAP 2: HUBUNGKAN AKUN GOOGLE */}
        {!isMitraRole && !showSuccessScreen && currentStep === 2 && (
          <section
            aria-labelledby="heading-google-wali"
            className="rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-[0_16px_38px_rgba(16,76,120,0.08)] space-y-6 text-center"
          >
            <h1
              id="heading-google-wali"
              className="text-2xl sm:text-3xl font-extrabold text-[#104C78] tracking-tight"
            >
              Hubungkan Akun Google
            </h1>

            <button
              type="button"
              disabled={isConnectingGoogle}
              onClick={handleConnectGoogle}
              className="w-full min-h-[56px] px-5 py-3.5 rounded-2xl bg-white hover:bg-[#F8FAFC] active:bg-[#EAF3F8] disabled:opacity-60 disabled:cursor-not-allowed border border-slate-300 hover:border-[#104C78] text-[#104C78] text-sm sm:text-base font-extrabold inline-flex items-center justify-center gap-3 shadow-xs transition cursor-pointer"
            >
              <GoogleBrandIcon />
              <span>
                {isConnectingGoogle
                  ? 'Menghubungkan Akun Google...'
                  : 'Lanjutkan dengan Google'}
              </span>
            </button>

            <div className="rounded-2xl bg-[#F2F8F9] border border-slate-200/80 p-4 text-left space-y-1.5">
              <p className="text-xs font-extrabold text-[#104C78]">
                Kesulitan mendaftar lewat HP?
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Anda juga bisa datang langsung ke tempat latihan. Pelatih akan membantu menginput data anak menggunakan alamat Gmail Anda.
              </p>
            </div>

            <div className="pt-1 flex items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() => router.push('/daftar')}
                className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200/80 font-bold text-slate-600 hover:text-[#104C78] hover:bg-slate-50 inline-flex items-center gap-1.5 transition cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Ganti Peran</span>
              </button>

              <Link
                href="/login?role=wali"
                className="min-h-[44px] px-3 py-2 rounded-xl font-extrabold text-[#104C78] hover:text-[#1C8E98] inline-flex items-center transition"
              >
                Sudah daftar? Masuk
              </Link>
            </div>
          </section>
        )}

        {/* ALUR WALI TAHAP 3: FORMULIR PENDAFTARAN ANAK */}
        {!isMitraRole && !showSuccessScreen && currentStep === 3 && parentSession && (
          <ChildRegistrationForm
            key={submittedEntries.length}
            parentSession={parentSession}
            preselectedClubParam={
              submittedEntries.length === 0 ? preselectedClubParam : null
            }
            defaultClubId={prefillClubIdFromPrevious}
            defaultWhatsapp={lastSubmittedEntry?.whatsapp}
            registeredCount={submittedEntries.length}
            onSwitchAccount={handleSwitchGoogleAccount}
            onSubmitted={handleChildSubmitted}
          />
        )}

        {/* ALUR WALI TAHAP 4: KONFIRMASI PENDAFTARAN TERKIRIM */}
        {showWaliSuccessScreen && lastSubmittedEntry && (
          <section
            aria-labelledby="heading-daftar-berhasil"
            className="rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-[0_16px_38px_rgba(16,76,120,0.08)] space-y-6"
          >
            <div className="text-center space-y-2.5">
              <div className="w-14 h-14 rounded-2xl bg-[#EAF3F8] border border-[#104C78]/15 text-[#1C8E98] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
              </div>
              <h1
                id="heading-daftar-berhasil"
                className="text-2xl font-extrabold text-[#104C78]"
              >
                Pendaftaran Berhasil Dikirim
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {submittedEntries.length > 1
                  ? `${submittedEntries.length} data anak sudah masuk ke sistem. Pelatih akan segera mengonfirmasi jadwal latihan ananda.`
                  : `Data ananda sudah masuk ke sistem ${lastSubmittedEntry.student.clubName}. Pelatih akan segera mengonfirmasi jadwal latihan ananda.`}
              </p>
            </div>

            <div className="space-y-3">
              {submittedEntries.map((entry, idx) => (
                <div
                  key={entry.student.id}
                  className="rounded-2xl bg-[#F8FBFD] border border-slate-200/90 p-4 space-y-2.5 text-xs sm:text-sm"
                >
                  {submittedEntries.length > 1 && (
                    <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#1C8E98]">
                      Anak ke-{idx + 1}
                    </p>
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Nama Anak</span>
                    <span className="font-extrabold text-[#104C78]">
                      {entry.student.fullName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Umur Anak</span>
                    <span className="font-bold text-[#1E293B]">
                      {entry.student.age} Tahun
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Klub Tujuan</span>
                    <span className="font-bold text-[#1E293B]">
                      {entry.student.clubName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200/70">
                    <span className="text-slate-500">Status Saat Ini</span>
                    <span className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-extrabold">
                      Menunggu Konfirmasi Pelatih
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <Link
                href="/dashboard"
                className="w-full min-h-[52px] px-6 py-3 rounded-2xl bg-[#104C78] hover:bg-[#0B3859] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 transition"
              >
                <span>Buka Dashboard Wali Siswa</span>
                <ArrowRight className="w-4 h-4 text-white" aria-hidden="true" />
              </Link>

              <button
                type="button"
                onClick={handleRegisterAnotherChild}
                className="w-full min-h-[48px] px-5 py-2.5 rounded-2xl bg-white hover:bg-[#F8FAFC] border border-slate-300 hover:border-[#104C78] text-[#104C78] text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <UserPlus className="w-4 h-4 text-[#1C8E98]" aria-hidden="true" />
                <span>Daftarkan Anak Lainnya</span>
              </button>

              <a
                href={whatsappConfirmHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#F2F8F9] hover:bg-[#EAF3F8] border border-[#1C8E98]/30 text-[#104C78] text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 transition"
              >
                <MessageCircle
                  className="w-4 h-4 text-[#1C8E98]"
                  aria-hidden="true"
                />
                <span>Kabari Admin Klub via WhatsApp</span>
              </a>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full bg-[#EEF6F9] flex items-center justify-center text-xs font-extrabold text-[#104C78]">
          Memuat halaman pendaftaran...
        </div>
      }
    >
      <RegisterFlowContent />
    </Suspense>
  );
}