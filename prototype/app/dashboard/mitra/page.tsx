'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  Activity,
  Award,
  Building2,
  CheckCircle2,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Plus,
  Search,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';

type MitraNavSection = 'monitoring' | 'clubs' | 'coaches';

interface MitraClubItem {
  id: string;
  name: string;
  city: string;
  venue: string;
  scheduleSummary: string;
  assignedCoachId: string | null;
  activeStudentsCount: number;
  attendanceRate: number;
  status: 'Aktif' | 'Persiapan';
}

interface MitraCoachItem {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  licenseLabel: string;
  assignedClubId: string | null;
  status: 'Bertugas' | 'Belum Ditugaskan';
}

const INITIAL_CLUBS: MitraClubItem[] = [
  {
    id: 'club-01',
    name: 'Garuda Muda Futsal Academy',
    city: 'Jakarta Selatan',
    venue: 'Cilandak Sport Center, Jakarta Selatan',
    scheduleSummary: 'Sabtu & Minggu (08.00 - 10.00 WIB)',
    assignedCoachId: 'coach-01',
    activeStudentsCount: 28,
    attendanceRate: 89,
    status: 'Aktif',
  },
  {
    id: 'club-02',
    name: 'Senjakala FA Depok',
    city: 'Depok',
    venue: 'Golden Sport Center, Jl. Komjen. Pol. M. Jasin',
    scheduleSummary: 'Selasa & Jumat (16.00 - 18.00 WIB)',
    assignedCoachId: 'coach-02',
    activeStudentsCount: 24,
    attendanceRate: 86,
    status: 'Aktif',
  },
  {
    id: 'club-03',
    name: 'Satria Nusantara Futsal',
    city: 'Depok',
    venue: 'GOR Sukmajaya, Depok',
    scheduleSummary: 'Rabu & Sabtu (15.30 - 17.30 WIB)',
    assignedCoachId: null,
    activeStudentsCount: 14,
    attendanceRate: 82,
    status: 'Persiapan',
  },
];

const INITIAL_COACHES: MitraCoachItem[] = [
  {
    id: 'coach-01',
    fullName: 'Coach Hendra Wijaya',
    email: 'hendra.wijaya@sekolahfutsal.id',
    phone: '0812-8801-2201',
    licenseLabel: 'Lisensi AFC Futsal Level 1',
    assignedClubId: 'club-01',
    status: 'Bertugas',
  },
  {
    id: 'coach-02',
    fullName: 'Coach Dimas Saputra',
    email: 'dimas.saputra@sekolahfutsal.id',
    phone: '0812-8801-2202',
    licenseLabel: 'Lisensi Nasional Futsal',
    assignedClubId: 'club-02',
    status: 'Bertugas',
  },
  {
    id: 'coach-03',
    fullName: 'Coach Reza Pratama',
    email: 'reza.pratama@sekolahfutsal.id',
    phone: '0812-8801-2203',
    licenseLabel: 'Lisensi Pelatih Muda',
    assignedClubId: null,
    status: 'Belum Ditugaskan',
  },
];

export default function MitraDashboardPage() {
  const router = useRouter();
  const [activeNav, setActiveNav] = useState<MitraNavSection>('monitoring');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  const [clubs, setClubs] = useState<MitraClubItem[]>(INITIAL_CLUBS);
  const [coaches, setCoaches] = useState<MitraCoachItem[]>(INITIAL_COACHES);

  // Modal state
  const [createClubOpen, setCreateClubOpen] = useState(false);
  const [createCoachOpen, setCreateCoachOpen] = useState(false);
  const [assignModalOpen, setAssignModalOpen] = useState(false);

  // Form Buat Klub Baru
  const [clubName, setClubName] = useState('');
  const [clubCity, setClubCity] = useState('');
  const [clubVenue, setClubVenue] = useState('');
  const [clubSchedule, setClubSchedule] = useState('');

  // Form Buat Akun Pelatih
  const [coachName, setCoachName] = useState('');
  const [coachEmail, setCoachEmail] = useState('');
  const [coachPhone, setCoachPhone] = useState('');
  const [coachLicense, setCoachLicense] = useState('Lisensi Nasional Futsal');
  const [coachPassword, setCoachPassword] = useState('');

  // Form Assign Pelatih ke Klub
  const [targetClubId, setTargetClubId] = useState<string>('club-03');
  const [targetCoachId, setTargetCoachId] = useState<string>('coach-03');

  useEffect(() => {
    const anyOpen =
      mobileDrawerOpen || createClubOpen || createCoachOpen || assignModalOpen;
    if (!anyOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileDrawerOpen(false);
        setCreateClubOpen(false);
        setCreateCoachOpen(false);
        setAssignModalOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileDrawerOpen, createClubOpen, createCoachOpen, assignModalOpen]);

  const totalStudents = useMemo(
    () => clubs.reduce((acc, c) => acc + c.activeStudentsCount, 0),
    [clubs]
  );

  const assignedCoachCount = useMemo(
    () => coaches.filter((c) => Boolean(c.assignedClubId)).length,
    [coaches]
  );

  const averageAttendance = useMemo(() => {
    if (clubs.length === 0) return 0;
    return Math.round(
      clubs.reduce((acc, c) => acc + c.attendanceRate, 0) / clubs.length
    );
  }, [clubs]);

  const filteredClubs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return clubs;
    return clubs.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.venue.toLowerCase().includes(q)
    );
  }, [clubs, searchQuery]);

  const filteredCoaches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return coaches;
    return coaches.filter(
      (c) =>
        c.fullName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
    );
  }, [coaches, searchQuery]);

  const handleCreateClub = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!clubName.trim() || !clubCity.trim() || !clubVenue.trim()) return;

    const newClub: MitraClubItem = {
      id: `club-${Date.now()}`,
      name: clubName.trim(),
      city: clubCity.trim(),
      venue: clubVenue.trim(),
      scheduleSummary: clubSchedule.trim() || 'Jadwal menyusul',
      assignedCoachId: null,
      activeStudentsCount: 0,
      attendanceRate: 0,
      status: 'Persiapan',
    };

    setClubs((prev) => [newClub, ...prev]);
    setTargetClubId(newClub.id);
    setClubName('');
    setClubCity('');
    setClubVenue('');
    setClubSchedule('');
    setCreateClubOpen(false);
    setFeedbackBanner(
      `Klub "${newClub.name}" berhasil dibuat. Silakan tugaskan pelatih ke klub tersebut.`
    );
  };

  const handleCreateCoach = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!coachName.trim() || !coachEmail.trim() || !coachPassword.trim()) return;

    const formattedName = coachName.trim().startsWith('Coach ')
      ? coachName.trim()
      : `Coach ${coachName.trim()}`;

    const newCoach: MitraCoachItem = {
      id: `coach-${Date.now()}`,
      fullName: formattedName,
      email: coachEmail.trim().toLowerCase(),
      phone: coachPhone.trim() || '-',
      licenseLabel: coachLicense.trim() || 'Lisensi Pelatih',
      assignedClubId: null,
      status: 'Belum Ditugaskan',
    };

    setCoaches((prev) => [newCoach, ...prev]);
    setTargetCoachId(newCoach.id);
    setCoachName('');
    setCoachEmail('');
    setCoachPhone('');
    setCoachPassword('');
    setCreateCoachOpen(false);
    setFeedbackBanner(
      `Akun pelatih "${newCoach.fullName}" berhasil dibuat dan siap ditugaskan ke klub.`
    );
  };

  const handleAssignCoach = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!targetClubId || !targetCoachId) return;

    const selectedClub = clubs.find((c) => c.id === targetClubId);
    const selectedCoach = coaches.find((c) => c.id === targetCoachId);
    if (!selectedClub || !selectedCoach) return;

    setClubs((prev) =>
      prev.map((club) => {
        if (club.id === targetClubId) {
          return {
            ...club,
            assignedCoachId: targetCoachId,
            status: 'Aktif',
          };
        }
        if (club.assignedCoachId === targetCoachId) {
          return { ...club, assignedCoachId: null };
        }
        return club;
      })
    );

    setCoaches((prev) =>
      prev.map((coach) => {
        if (coach.id === targetCoachId) {
          return {
            ...coach,
            assignedClubId: targetClubId,
            status: 'Bertugas',
          };
        }
        if (coach.assignedClubId === targetClubId) {
          return {
            ...coach,
            assignedClubId: null,
            status: 'Belum Ditugaskan',
          };
        }
        return coach;
      })
    );

    setAssignModalOpen(false);
    setFeedbackBanner(
      `${selectedCoach.fullName} berhasil ditugaskan sebagai pembina di ${selectedClub.name}.`
    );
  };

  const openQuickAssign = (clubId: string) => {
    setTargetClubId(clubId);
    const unassigned = coaches.find((c) => !c.assignedClubId);
    if (unassigned) {
      setTargetCoachId(unassigned.id);
    } else if (coaches[0]) {
      setTargetCoachId(coaches[0].id);
    }
    setAssignModalOpen(true);
  };

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('sf_mitra_session');
    }
    router.push('/login?role=klub');
  };

  const navItems: {
    key: MitraNavSection;
    label: string;
    icon: typeof LayoutDashboard;
    count?: number;
  }[] = [
    { key: 'monitoring', label: 'Monitoring Utama', icon: LayoutDashboard },
    { key: 'clubs', label: 'Daftar Klub', icon: Building2, count: clubs.length },
    { key: 'coaches', label: 'Pelatih & Penugasan', icon: Award, count: coaches.length },
  ];

  const SidebarContent = (
    <div className="h-full flex flex-col justify-between bg-white border-r border-slate-200 p-4">
      <div className="space-y-5">
        <div className="flex items-start justify-between gap-2 px-1">
          <Link
            href="/dashboard/mitra"
            className="flex flex-col items-start gap-1.5 min-w-0"
          >
            <Image
              src="/assets/img/sekolah_futsal_logo.png"
              alt="Logo Sekolah Futsal"
              width={144}
              height={38}
              priority
              className="h-8 w-auto object-contain"
            />
            <span className="text-[11px] font-bold text-[#1C8E98] leading-tight">
              Panel Mitra Super Admin
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileDrawerOpen(false)}
            aria-label="Tutup menu navigasi"
            className="lg:hidden w-9 h-9 rounded-xl border border-slate-200 text-slate-500 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Navigasi dashboard mitra" className="space-y-1">
          <p className="px-3 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
            Pengelolaan Mitra
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setActiveNav(item.key);
                  setMobileDrawerOpen(false);
                }}
                className={`w-full min-h-[44px] px-3 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-between gap-2 transition cursor-pointer ${
                  active
                    ? 'bg-[#EAF3F8] text-[#104C78] border border-[#104C78]/15'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-[#104C78]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={`w-4 h-4 ${
                      active ? 'text-[#104C78]' : 'text-[#1C8E98]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </span>
                {typeof item.count === 'number' && (
                  <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-extrabold text-slate-700">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="pt-2 border-t border-slate-100 space-y-2">
          <p className="px-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
            Aksi Cepat
          </p>
          <button
            type="button"
            onClick={() => {
              setMobileDrawerOpen(false);
              setCreateClubOpen(true);
            }}
            className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#104C78] hover:bg-[#0B3859] text-white text-xs font-extrabold flex items-center gap-2 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Buat Klub Baru</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileDrawerOpen(false);
              setCreateCoachOpen(true);
            }}
            className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white hover:bg-[#EAF3F8] border border-slate-200 text-[#104C78] text-xs font-extrabold flex items-center gap-2 transition cursor-pointer"
          >
            <UserPlus className="w-4 h-4 text-[#1C8E98]" aria-hidden="true" />
            <span>Buat Akun Pelatih</span>
          </button>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-200 space-y-2">
        <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3">
          <p className="text-xs font-extrabold text-[#1E293B] truncate">
            Admin Instansi Mitra
          </p>
          <p className="text-[11px] text-slate-500 truncate">
            Super Admin Pengelola Klub
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full min-h-[42px] px-3 py-2 rounded-xl hover:bg-red-50 text-xs font-extrabold text-red-700 flex items-center gap-2 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span>Keluar Panel</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#F4F7F9] text-[#1E293B] flex">
      {/* SIDEBAR DESKTOP */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* DRAWER MOBILE */}
      {mobileDrawerOpen && (
        <div
          onClick={() => setMobileDrawerOpen(false)}
          className="fixed inset-0 z-50 bg-slate-900/40 lg:hidden"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-72 max-w-[85vw] h-full"
          >
            {SidebarContent}
          </div>
        </div>
      )}

      {/* AREA UTAMA */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* TOP HEADER */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                aria-label="Buka menu navigasi"
                className="lg:hidden w-10 h-10 rounded-xl border border-slate-200 text-[#104C78] flex items-center justify-center cursor-pointer"
              >
                <Menu className="w-5 h-5" aria-hidden="true" />
              </button>

              <Image
                src="/assets/img/sekolah_futsal_logo.png"
                alt="Logo Sekolah Futsal"
                width={136}
                height={36}
                priority
                className="h-7 sm:h-8 w-auto object-contain lg:hidden"
              />

              <div className="hidden lg:block">
                <h1 className="text-base font-extrabold text-[#104C78]">
                  Dashboard Mitra &amp; Monitoring Akademi
                </h1>
                <p className="text-[11px] text-slate-500">
                  Kelola klub binaan, pembuatan akun pelatih, dan penugasan pembina
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAssignModalOpen(true)}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#EAF3F8] hover:bg-[#DCEBF4] border border-[#104C78]/15 text-[#104C78] text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer"
              >
                <UserCheck className="w-4 h-4 text-[#1C8E98]" aria-hidden="true" />
                <span>Assign Pelatih</span>
              </button>
              <button
                type="button"
                onClick={() => setCreateClubOpen(true)}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#104C78] hover:bg-[#0B3859] text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">Klub Baru</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
          {feedbackBanner && (
            <div
              role="status"
              className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 flex items-center justify-between gap-3 text-xs font-bold text-emerald-900"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                <span>{feedbackBanner}</span>
              </div>
              <button
                type="button"
                onClick={() => setFeedbackBanner(null)}
                aria-label="Tutup notifikasi"
                className="text-emerald-800 hover:text-emerald-950 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* 4 KARTU KPI MONITORING */}
          <section
            aria-label="Ringkasan statistik mitra"
            className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
          >
            <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-1.5">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-bold">Total Klub Binaan</span>
                <Building2 className="w-4 h-4 text-[#104C78]" aria-hidden="true" />
              </div>
              <p className="text-2xl font-extrabold text-[#104C78]">{clubs.length}</p>
              <p className="text-[11px] text-slate-500">Klub terdaftar di instansi</p>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-1.5">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-bold">Pelatih Aktif</span>
                <Award className="w-4 h-4 text-[#1C8E98]" aria-hidden="true" />
              </div>
              <p className="text-2xl font-extrabold text-[#104C78]">
                {assignedCoachCount}/{coaches.length}
              </p>
              <p className="text-[11px] text-slate-500">Pelatih sudah ditugaskan</p>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-1.5">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-bold">Total Siswa</span>
                <Users className="w-4 h-4 text-[#104C78]" aria-hidden="true" />
              </div>
              <p className="text-2xl font-extrabold text-[#104C78]">{totalStudents}</p>
              <p className="text-[11px] text-slate-500">Siswa terpantau di semua klub</p>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-1.5">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-bold">Rata-rata Kehadiran</span>
                <Activity className="w-4 h-4 text-emerald-600" aria-hidden="true" />
              </div>
              <p className="text-2xl font-extrabold text-emerald-700">
                {averageAttendance}%
              </p>
              <p className="text-[11px] text-slate-500">Monitoring presensi bulan ini</p>
            </div>
          </section>

          {/* BILAH PENCARIAN */}
          <div className="rounded-2xl bg-white border border-slate-200 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama klub, lokasi GOR, atau nama pelatih..."
                aria-label="Cari klub atau pelatih"
                className="w-full min-h-[42px] pl-10 pr-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#104C78] focus:bg-white text-xs font-semibold text-[#1E293B] focus-visible:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setCreateCoachOpen(true)}
                className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white hover:bg-[#EAF3F8] border border-slate-200 text-xs font-extrabold text-[#104C78] inline-flex items-center gap-1.5 transition cursor-pointer"
              >
                <UserPlus className="w-4 h-4 text-[#1C8E98]" aria-hidden="true" />
                <span>Tambah Pelatih</span>
              </button>
              <button
                type="button"
                onClick={() => setAssignModalOpen(true)}
                className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#104C78] hover:bg-[#0B3859] text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer"
              >
                <UserCheck className="w-4 h-4" aria-hidden="true" />
                <span>Assign Pelatih ke Klub</span>
              </button>
            </div>
          </div>

          {/* TABEL MONITORING KLUB BINAAN */}
          {(activeNav === 'monitoring' || activeNav === 'clubs') && (
            <section
              aria-labelledby="heading-monitoring-klub"
              className="rounded-2xl bg-white border border-slate-200 overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2
                    id="heading-monitoring-klub"
                    className="text-sm sm:text-base font-extrabold text-[#104C78]"
                  >
                    Monitoring Klub Binaan
                  </h2>
                  <p className="text-xs text-slate-500">
                    Daftar klub yang dibuat mitra beserta pelatih pembina dan tingkat kehadiran
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-[#EAF3F8] text-[#104C78] text-xs font-extrabold">
                  {filteredClubs.length} Klub
                </span>
              </div>

              {filteredClubs.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  Tidak ada klub yang cocok dengan kata kunci pencarian Anda.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                        <th className="py-3 px-4">Nama Klub &amp; Lokasi</th>
                        <th className="py-3 px-4">Pelatih Pembina</th>
                        <th className="py-3 px-4">Siswa</th>
                        <th className="py-3 px-4">Kehadiran</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Penugasan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-xs">
                      {filteredClubs.map((club) => {
                        const coach = coaches.find(
                          (c) => c.id === club.assignedCoachId
                        );
                        return (
                          <tr key={club.id} className="hover:bg-slate-50/70">
                            <td className="py-3.5 px-4">
                              <p className="font-extrabold text-[#104C78]">{club.name}</p>
                              <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                                <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                                <span>
                                  {club.city} • {club.venue}
                                </span>
                              </p>
                            </td>
                            <td className="py-3.5 px-4">
                              {coach ? (
                                <div>
                                  <p className="font-bold text-[#1E293B]">
                                    {coach.fullName}
                                  </p>
                                  <p className="text-[11px] text-slate-500">
                                    {coach.email}
                                  </p>
                                </div>
                              ) : (
                                <span className="inline-flex px-2.5 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-bold">
                                  Belum ada pelatih
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 font-extrabold text-[#1E293B]">
                              {club.activeStudentsCount} Siswa
                            </td>
                            <td className="py-3.5 px-4 font-extrabold text-[#104C78]">
                              {club.attendanceRate}%
                            </td>
                            <td className="py-3.5 px-4">
                              <span
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold ${
                                  club.status === 'Aktif'
                                    ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                                    : 'bg-slate-100 text-slate-700 border border-slate-200'
                                }`}
                              >
                                {club.status}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <button
                                type="button"
                                onClick={() => openQuickAssign(club.id)}
                                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#EAF3F8] hover:bg-[#DCEBF4] text-[#104C78] text-[11px] font-extrabold transition cursor-pointer"
                              >
                                {coach ? 'Ganti Pelatih' : 'Assign Pelatih'}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {/* TABEL AKUN PELATIH & STATUS PENUGASAN */}
          {(activeNav === 'monitoring' || activeNav === 'coaches') && (
            <section
              aria-labelledby="heading-daftar-pelatih"
              className="rounded-2xl bg-white border border-slate-200 overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2
                    id="heading-daftar-pelatih"
                    className="text-sm sm:text-base font-extrabold text-[#104C78]"
                  >
                    Daftar Akun Pelatih
                  </h2>
                  <p className="text-xs text-slate-500">
                    Akun pelatih yang dibuat oleh mitra beserta klub penugasannya
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCreateCoachOpen(true)}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#104C78] hover:bg-[#0B3859] text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Buat Akun Pelatih</span>
                </button>
              </div>

              {filteredCoaches.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  Belum ada akun pelatih yang sesuai dengan pencarian.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                        <th className="py-3 px-4">Nama Pelatih</th>
                        <th className="py-3 px-4">Lisensi</th>
                        <th className="py-3 px-4">Klub Penugasan</th>
                        <th className="py-3 px-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-xs">
                      {filteredCoaches.map((coach) => {
                        const assignedClub = clubs.find(
                          (c) => c.id === coach.assignedClubId
                        );
                        return (
                          <tr key={coach.id} className="hover:bg-slate-50/70">
                            <td className="py-3.5 px-4">
                              <p className="font-extrabold text-[#104C78]">
                                {coach.fullName}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {coach.email} • {coach.phone}
                              </p>
                            </td>
                            <td className="py-3.5 px-4 text-slate-700 font-semibold">
                              {coach.licenseLabel}
                            </td>
                            <td className="py-3.5 px-4 font-bold text-[#1E293B]">
                              {assignedClub ? assignedClub.name : 'Belum ditugaskan'}
                            </td>
                            <td className="py-3.5 px-4">
                              <span
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold ${
                                  coach.status === 'Bertugas'
                                    ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                                    : 'bg-amber-50 text-amber-900 border border-amber-200'
                                }`}
                              >
                                {coach.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </main>
      </div>

      {/* MODAL BUAT KLUB BARU */}
      {createClubOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-create-club-title"
          onClick={() => setCreateClubOpen(false)}
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-white border border-slate-200 p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2
                id="modal-create-club-title"
                className="text-base font-extrabold text-[#104C78]"
              >
                Buat Klub Baru
              </h2>
              <button
                type="button"
                onClick={() => setCreateClubOpen(false)}
                aria-label="Tutup form buat klub"
                className="w-9 h-9 rounded-xl border border-slate-200 text-slate-500 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleCreateClub} className="space-y-3.5">
              <div className="space-y-1">
                <label
                  htmlFor="mitra-club-name"
                  className="block text-xs font-extrabold text-[#104C78]"
                >
                  Nama Klub / Akademi
                </label>
                <input
                  id="mitra-club-name"
                  type="text"
                  required
                  value={clubName}
                  onChange={(e) => setClubName(e.target.value)}
                  placeholder="Contoh: Bintang Timur Futsal Depok"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#104C78] focus:bg-white text-xs font-semibold focus-visible:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="mitra-club-city"
                  className="block text-xs font-extrabold text-[#104C78]"
                >
                  Kota / Wilayah
                </label>
                <input
                  id="mitra-club-city"
                  type="text"
                  required
                  value={clubCity}
                  onChange={(e) => setClubCity(e.target.value)}
                  placeholder="Contoh: Depok"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#104C78] focus:bg-white text-xs font-semibold focus-visible:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="mitra-club-venue"
                  className="block text-xs font-extrabold text-[#104C78]"
                >
                  Lokasi Lapangan Utama
                </label>
                <input
                  id="mitra-club-venue"
                  type="text"
                  required
                  value={clubVenue}
                  onChange={(e) => setClubVenue(e.target.value)}
                  placeholder="Contoh: Golden Sport Center, Depok"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#104C78] focus:bg-white text-xs font-semibold focus-visible:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="mitra-club-schedule"
                  className="block text-xs font-extrabold text-[#104C78]"
                >
                  Ringkasan Jadwal Latihan
                </label>
                <input
                  id="mitra-club-schedule"
                  type="text"
                  value={clubSchedule}
                  onChange={(e) => setClubSchedule(e.target.value)}
                  placeholder="Contoh: Selasa & Jumat (16.00 - 18.00 WIB)"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#104C78] focus:bg-white text-xs font-semibold focus-visible:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full min-h-[44px] px-5 py-2.5 rounded-xl bg-[#104C78] hover:bg-[#0B3859] text-white text-xs font-extrabold transition cursor-pointer"
              >
                Simpan Klub Baru
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL BUAT AKUN PELATIH */}
      {createCoachOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-create-coach-title"
          onClick={() => setCreateCoachOpen(false)}
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-white border border-slate-200 p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2
                id="modal-create-coach-title"
                className="text-base font-extrabold text-[#104C78]"
              >
                Buat Akun Pelatih Baru
              </h2>
              <button
                type="button"
                onClick={() => setCreateCoachOpen(false)}
                aria-label="Tutup form buat pelatih"
                className="w-9 h-9 rounded-xl border border-slate-200 text-slate-500 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleCreateCoach} className="space-y-3.5">
              <div className="space-y-1">
                <label
                  htmlFor="mitra-coach-name"
                  className="block text-xs font-extrabold text-[#104C78]"
                >
                  Nama Lengkap Pelatih
                </label>
                <input
                  id="mitra-coach-name"
                  type="text"
                  required
                  value={coachName}
                  onChange={(e) => setCoachName(e.target.value)}
                  placeholder="Contoh: Bagus Setiawan"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#104C78] focus:bg-white text-xs font-semibold focus-visible:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="mitra-coach-email"
                  className="block text-xs font-extrabold text-[#104C78]"
                >
                  Email Login Pelatih
                </label>
                <input
                  id="mitra-coach-email"
                  type="email"
                  required
                  value={coachEmail}
                  onChange={(e) => setCoachEmail(e.target.value)}
                  placeholder="bagus.pelatih@sekolahfutsal.id"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#104C78] focus:bg-white text-xs font-semibold focus-visible:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label
                    htmlFor="mitra-coach-phone"
                    className="block text-xs font-extrabold text-[#104C78]"
                  >
                    Nomor WhatsApp
                  </label>
                  <input
                    id="mitra-coach-phone"
                    type="tel"
                    value={coachPhone}
                    onChange={(e) => setCoachPhone(e.target.value)}
                    placeholder="0812-xxxx-xxxx"
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#104C78] focus:bg-white text-xs font-semibold focus-visible:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="mitra-coach-license"
                    className="block text-xs font-extrabold text-[#104C78]"
                  >
                    Sertifikasi / Lisensi
                  </label>
                  <input
                    id="mitra-coach-license"
                    type="text"
                    value={coachLicense}
                    onChange={(e) => setCoachLicense(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#104C78] focus:bg-white text-xs font-semibold focus-visible:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="mitra-coach-password"
                  className="block text-xs font-extrabold text-[#104C78]"
                >
                  Kata Sandi Awal Akun
                </label>
                <input
                  id="mitra-coach-password"
                  type="password"
                  required
                  value={coachPassword}
                  onChange={(e) => setCoachPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#104C78] focus:bg-white text-xs font-semibold focus-visible:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full min-h-[44px] px-5 py-2.5 rounded-xl bg-[#104C78] hover:bg-[#0B3859] text-white text-xs font-extrabold transition cursor-pointer"
              >
                Simpan Akun Pelatih
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL ASSIGN PELATIH KE KLUB */}
      {assignModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-assign-coach-title"
          onClick={() => setAssignModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-white border border-slate-200 p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2
                id="modal-assign-coach-title"
                className="text-base font-extrabold text-[#104C78]"
              >
                Assign Pelatih ke Klub
              </h2>
              <button
                type="button"
                onClick={() => setAssignModalOpen(false)}
                aria-label="Tutup form penugasan pelatih"
                className="w-9 h-9 rounded-xl border border-slate-200 text-slate-500 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleAssignCoach} className="space-y-4">
              <div className="space-y-1">
                <label
                  htmlFor="assign-select-club"
                  className="block text-xs font-extrabold text-[#104C78]"
                >
                  Pilih Klub Tujuan
                </label>
                <select
                  id="assign-select-club"
                  value={targetClubId}
                  onChange={(e) => setTargetClubId(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#104C78] focus:bg-white text-xs font-semibold cursor-pointer focus-visible:outline-none"
                >
                  {clubs.map((club) => (
                    <option key={club.id} value={club.id}>
                      {club.name} ({club.city})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="assign-select-coach"
                  className="block text-xs font-extrabold text-[#104C78]"
                >
                  Pilih Pelatih Pembina
                </label>
                <select
                  id="assign-select-coach"
                  value={targetCoachId}
                  onChange={(e) => setTargetCoachId(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#104C78] focus:bg-white text-xs font-semibold cursor-pointer focus-visible:outline-none"
                >
                  {coaches.map((coach) => (
                    <option key={coach.id} value={coach.id}>
                      {coach.fullName} ({coach.status})
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full min-h-[44px] px-5 py-2.5 rounded-xl bg-[#104C78] hover:bg-[#0B3859] text-white text-xs font-extrabold transition cursor-pointer"
              >
                Tetapkan Penugasan Pelatih
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}