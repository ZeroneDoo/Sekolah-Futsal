'use client';

import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft,
  Award,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Clock,
  FileText,
  ImagePlus,
  LogOut,
  MapPin,
  Menu,
  Pencil,
  Plus,
  ScanFace,
  Trophy,
  User,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  calculateAgeFromBirthDate,
  saveRegisteredStudent,
  StudentAthlete,
} from '../../../data/parentDashboardData';
import { EVENTS_LIST, FEATURED_EVENTS } from '../../../data/mockData';

type CoachNavSection = 'absensi' | 'siswa' | 'turnamen';

type AttendanceChoice = 'Hadir' | 'Izin' | 'Tidak Masuk' | 'Belum Absen';

interface SessionAttendanceEntry {
  status: AttendanceChoice;
  verifiedAt?: string;
}

interface CoachStudentRecord {
  id: string;
  studentCode: string;
  birthDate: string;
  fullName: string;
  position: string;
  jerseyNumber: string;
  photoUrl: string;
  parentEmail: string;
  faceEnrolled: boolean;
  averageScore: number;
  latestEvaluation: string;
  assignedTournaments: string[];
}

interface CoachSessionSchedule {
  id: string;
  title: string;
  isoDate: string;
  dateLabel: string;
  startTime: string;
  endTime: string;
  timeLabel: string;
  venue: string;
}

interface TournamentOption {
  id: string;
  title: string;
  dateLabel: string;
  location: string;
  statusLabel: string;
}

const INDONESIAN_DAYS = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
];

const INDONESIAN_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

function formatIndonesianDateLabel(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const monthIndex = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const parsed = new Date(year, monthIndex, day);
  if (Number.isNaN(parsed.getTime())) return isoDate;

  const dayName = INDONESIAN_DAYS[parsed.getDay()] ?? '';
  const monthName = INDONESIAN_MONTHS[monthIndex] ?? parts[1];
  return `${dayName}, ${String(day).padStart(2, '0')} ${monthName} ${year}`;
}

function formatIndonesianTimeLabel(startTime: string, endTime: string): string {
  const startFormatted = startTime.replace(':', '.');
  const endFormatted = endTime.replace(':', '.');
  return `${startFormatted} - ${endFormatted} WIB`;
}

const AVAILABLE_TOURNAMENTS: TournamentOption[] = [
  ...FEATURED_EVENTS.filter((ev) => !ev.isPlaceholder).map((ev) => ({
    id: ev.id,
    title: ev.title,
    dateLabel: ev.date,
    location: ev.location,
    statusLabel: ev.status,
  })),
  ...EVENTS_LIST.filter((ev) => ev.status !== 'Selesai').map((ev) => ({
    id: ev.id,
    title: ev.title,
    dateLabel: ev.date,
    location: ev.location,
    statusLabel: ev.status,
  })),
];

const INITIAL_STUDENTS: CoachStudentRecord[] = [
  {
    id: 'stu-01',
    studentCode: 'SF-010',
    birthDate: '2014-05-14',
    fullName: 'Raka Pratama Santoso',
    position: 'Ala / Flank',
    jerseyNumber: '10',
    photoUrl: '',
    parentEmail: 'wali.raka@sekolahfutsal.com',
    faceEnrolled: true,
    averageScore: 83,
    latestEvaluation: 'Transisi serangan cepat sangat baik, pertahankan akurasi umpan.',
    assignedTournaments: ['e1', 'ev-1'],
  },
  {
    id: 'stu-02',
    studentCode: 'SF-004',
    birthDate: '2014-09-21',
    fullName: 'Dimas Aditya Santoso',
    position: 'Anchor / Bertahan',
    jerseyNumber: '4',
    photoUrl: '',
    parentEmail: 'wali.raka@sekolahfutsal.com',
    faceEnrolled: true,
    averageScore: 80,
    latestEvaluation: 'Sabar menjaga area pertahanan 1v1.',
    assignedTournaments: ['e1'],
  },
  {
    id: 'stu-03',
    studentCode: 'SF-009',
    birthDate: '2013-11-03',
    fullName: 'Fajar Ramadhan',
    position: 'Pivot',
    jerseyNumber: '9',
    photoUrl: '',
    parentEmail: 'wali.fajar@sekolahfutsal.com',
    faceEnrolled: true,
    averageScore: 76,
    latestEvaluation: 'Perlu peningkatan kontrol bola membelakangi gawang.',
    assignedTournaments: [],
  },
  {
    id: 'stu-04',
    studentCode: 'SF-001',
    birthDate: '2014-02-18',
    fullName: 'Kevin Wijaya',
    position: 'Kiper',
    jerseyNumber: '1',
    photoUrl: '',
    parentEmail: 'wali.kevin@sekolahfutsal.com',
    faceEnrolled: true,
    averageScore: 87,
    latestEvaluation: 'Refleks jarak dekat dan distribusi bola lemparan sangat akurat.',
    assignedTournaments: ['e1', 'ev-1'],
  },
];

const INITIAL_SCHEDULES: CoachSessionSchedule[] = [
  {
    id: 'sch-01',
    title: 'Latihan Taktik Set-Piece & Transisi',
    isoDate: '2026-12-12',
    dateLabel: 'Sabtu, 12 Des 2026',
    startTime: '08:00',
    endTime: '10:00',
    timeLabel: '08.00 - 10.00 WIB',
    venue: 'Golden Sport Center - Lapangan A',
  },
  {
    id: 'sch-02',
    title: 'Latihan Fisik & Akurasi Umpan',
    isoDate: '2026-12-16',
    dateLabel: 'Rabu, 16 Des 2026',
    startTime: '16:00',
    endTime: '18:00',
    timeLabel: '16.00 - 18.00 WIB',
    venue: 'Golden Sport Center - Lapangan B',
  },
];

const INITIAL_ATTENDANCE_BY_SCHEDULE: Record<
  string,
  Record<string, SessionAttendanceEntry>
> = {
  'sch-01': {
    'stu-01': { status: 'Hadir', verifiedAt: '08.02 WIB (Cocok 98%)' },
    'stu-02': { status: 'Belum Absen' },
    'stu-03': { status: 'Belum Absen' },
    'stu-04': { status: 'Izin', verifiedAt: 'Izin orang tua' },
  },
  'sch-02': {
    'stu-01': { status: 'Belum Absen' },
    'stu-02': { status: 'Belum Absen' },
    'stu-03': { status: 'Belum Absen' },
    'stu-04': { status: 'Belum Absen' },
  },
};

function getScoreBadge(score: number) {
  if (score >= 85) {
    return {
      label: 'Sangat Baik',
      badgeClass: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    };
  }
  if (score >= 75) {
    return {
      label: 'Baik',
      badgeClass: 'bg-yellow-50 text-yellow-900 border-yellow-300',
    };
  }
  if (score >= 60) {
    return {
      label: 'Cukup',
      badgeClass: 'bg-orange-50 text-orange-900 border-orange-300',
    };
  }
  return {
    label: 'Kurang',
    badgeClass: 'bg-red-50 text-red-900 border-red-200',
  };
}

/** Avatar siswa bergaya kartu landing page jika foto belum tersedia */
function CoachStudentAvatar({
  photoUrl,
  name,
  sizeClass = 'w-11 h-11',
  iconSizeClass = 'w-5 h-5',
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
      className={`relative overflow-hidden ${sizeClass} rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0`}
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
            className="absolute bottom-0 right-0 w-4 h-3 bg-[#1C8E98]/[0.18]"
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

/** 4 Kartu Ringkasan yang ditampilkan khusus di dalam card jadwal */
function ScheduleSummaryCards({
  totalStudents,
  presentCount,
  sessionDateLabel,
  totalSchedules,
  tournamentSquadCount,
  totalTournaments,
}: {
  totalStudents: number;
  presentCount: number;
  sessionDateLabel: string;
  totalSchedules: number;
  tournamentSquadCount: number;
  totalTournaments: number;
}) {
  return (
    <div
      aria-label="Ringkasan jadwal dan kehadiran siswa"
      className="grid grid-cols-2 lg:grid-cols-4 gap-3"
    >
      <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5 space-y-1">
        <div className="flex items-center justify-between text-slate-500">
          <span className="text-xs font-bold">Siswa Binaan</span>
          <Users className="w-4 h-4 text-[#104C78]" aria-hidden="true" />
        </div>
        <p className="text-2xl font-extrabold text-[#104C78]">{totalStudents}</p>
        <p className="text-[11px] text-slate-500">Terdaftar di klub aktif</p>
      </div>

      <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5 space-y-1">
        <div className="flex items-center justify-between text-slate-500">
          <span className="text-xs font-bold">Hadir Sesi Ini</span>
          <ClipboardCheck className="w-4 h-4 text-emerald-600" aria-hidden="true" />
        </div>
        <p className="text-2xl font-extrabold text-emerald-700">
          {presentCount}/{totalStudents}
        </p>
        <p className="text-[11px] text-slate-500 truncate">{sessionDateLabel}</p>
      </div>

      <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5 space-y-1">
        <div className="flex items-center justify-between text-slate-500">
          <span className="text-xs font-bold">Jadwal Latihan</span>
          <Calendar className="w-4 h-4 text-[#1C8E98]" aria-hidden="true" />
        </div>
        <p className="text-2xl font-extrabold text-[#104C78]">{totalSchedules}</p>
        <p className="text-[11px] text-slate-500">Sesi aktif terjadwal</p>
      </div>

      <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5 space-y-1">
        <div className="flex items-center justify-between text-slate-500">
          <span className="text-xs font-bold">Skuad Turnamen</span>
          <Trophy className="w-4 h-4 text-[#104C78]" aria-hidden="true" />
        </div>
        <p className="text-2xl font-extrabold text-[#104C78]">
          {tournamentSquadCount} Siswa
        </p>
        <p className="text-[11px] text-slate-500">
          Terdaftar di {totalTournaments} pilihan event
        </p>
      </div>
    </div>
  );
}

export default function PelatihDashboardPage() {
  const router = useRouter();
  const [activeNav, setActiveNav] = useState<CoachNavSection>('absensi');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  const [students, setStudents] = useState<CoachStudentRecord[]>(INITIAL_STUDENTS);
  const [schedules, setSchedules] = useState<CoachSessionSchedule[]>(INITIAL_SCHEDULES);
  const [attendanceBySchedule, setAttendanceBySchedule] = useState<
    Record<string, Record<string, SessionAttendanceEntry>>
  >(INITIAL_ATTENDANCE_BY_SCHEDULE);

  // Jadwal aktif yang dipilih untuk absensi (null = tampilkan daftar card jadwal)
  const [selectedAttendanceScheduleId, setSelectedAttendanceScheduleId] =
    useState<string | null>(null);

  // Status pemindaian otomatis Face Recognition
  const [isScanningFace, setIsScanningFace] = useState(false);

  // Turnamen aktif yang sedang dikelola pada menu Skuad Turnamen
  const [selectedTournamentId, setSelectedTournamentId] = useState<string>(
    AVAILABLE_TOURNAMENTS[0]?.id ?? 'e1'
  );

  // Modal Tambah Siswa + Foto + Registrasi Wajah
  const [addStudentOpen, setAddStudentOpen] = useState(false);
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentBirthDate, setNewStudentBirthDate] = useState('2015-04-12');
  const [newStudentPosition, setNewStudentPosition] = useState('Ala / Flank');
  const [newStudentJersey, setNewStudentJersey] = useState('');
  const [newStudentParentEmail, setNewStudentParentEmail] = useState('');
  const [newStudentPhotoDataUrl, setNewStudentPhotoDataUrl] = useState<string>('');
  const [isEnrollingNewFace, setIsEnrollingNewFace] = useState(false);
  const [newFaceEnrolled, setNewFaceEnrolled] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);

  // Modal Edit Siswa
  const [editModalStudent, setEditModalStudent] =
    useState<CoachStudentRecord | null>(null);
  const [editStudentName, setEditStudentName] = useState('');
  const [editStudentBirthDate, setEditStudentBirthDate] = useState('');
  const [editStudentPosition, setEditStudentPosition] = useState('Ala / Flank');
  const [editStudentJersey, setEditStudentJersey] = useState('');
  const [editStudentParentEmail, setEditStudentParentEmail] = useState('');
  const [editStudentPhotoDataUrl, setEditStudentPhotoDataUrl] = useState('');
  const [editFaceEnrolled, setEditFaceEnrolled] = useState(false);
  const [isEnrollingEditFace, setIsEnrollingEditFace] = useState(false);
  const editPhotoInputRef = useRef<HTMLInputElement>(null);

  // Modal Rapor & Evaluasi Bulanan
  const [evalModalStudent, setEvalModalStudent] =
    useState<CoachStudentRecord | null>(null);
  const [scoreControl, setScoreControl] = useState<number>(82);
  const [scorePassing, setScorePassing] = useState<number>(80);
  const [scoreFinishing, setScoreFinishing] = useState<number>(78);
  const [scoreStamina, setScoreStamina] = useState<number>(84);
  const [scoreDiscipline, setScoreDiscipline] = useState<number>(86);
  const [evalNotes, setEvalNotes] = useState('');

  // Modal Tambah Jadwal Latihan (input date & time)
  const [addScheduleOpen, setAddScheduleOpen] = useState(false);
  const [scheduleTitle, setScheduleTitle] = useState('');
  const [scheduleIsoDate, setScheduleIsoDate] = useState('2026-12-19');
  const [scheduleStartTime, setScheduleStartTime] = useState('08:00');
  const [scheduleEndTime, setScheduleEndTime] = useState('10:00');
  const [scheduleVenue, setScheduleVenue] = useState('');
  const [scheduleFormError, setScheduleFormError] = useState<string | null>(null);

  useEffect(() => {
    const anyOpen =
      mobileDrawerOpen ||
      addStudentOpen ||
      Boolean(editModalStudent) ||
      Boolean(evalModalStudent) ||
      addScheduleOpen;
    if (!anyOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileDrawerOpen(false);
        setAddStudentOpen(false);
        setEditModalStudent(null);
        setEvalModalStudent(null);
        setAddScheduleOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [
    mobileDrawerOpen,
    addStudentOpen,
    editModalStudent,
    evalModalStudent,
    addScheduleOpen,
  ]);

  const activeAttendanceSchedule = useMemo(
    () =>
      schedules.find((sch) => sch.id === selectedAttendanceScheduleId) ?? null,
    [schedules, selectedAttendanceScheduleId]
  );

  // Sesi rujukan untuk ringkasan "Hadir Sesi Ini" (sesi aktif atau sesi pertama)
  const summarySchedule = activeAttendanceSchedule ?? schedules[0] ?? null;

  const summaryPresentCount = useMemo(() => {
    if (!summarySchedule) return 0;
    const map = attendanceBySchedule[summarySchedule.id] ?? {};
    return students.filter((s) => map[s.id]?.status === 'Hadir').length;
  }, [summarySchedule, attendanceBySchedule, students]);

  const activeSchedulePresentCount = useMemo(() => {
    if (!activeAttendanceSchedule) return 0;
    const map = attendanceBySchedule[activeAttendanceSchedule.id] ?? {};
    return students.filter((s) => map[s.id]?.status === 'Hadir').length;
  }, [activeAttendanceSchedule, attendanceBySchedule, students]);

  // Siswa berikutnya yang akan terbaca otomatis oleh kamera pada sesi aktif
  const nextAutoRecognizedStudent = useMemo(() => {
    if (!activeAttendanceSchedule) return null;
    const map = attendanceBySchedule[activeAttendanceSchedule.id] ?? {};
    return (
      students.find(
        (s) => (map[s.id]?.status ?? 'Belum Absen') === 'Belum Absen'
      ) ??
      students.find((s) => map[s.id]?.status !== 'Hadir') ??
      null
    );
  }, [activeAttendanceSchedule, attendanceBySchedule, students]);

  const pendingAttendanceCount = useMemo(() => {
    if (!activeAttendanceSchedule) return 0;
    const map = attendanceBySchedule[activeAttendanceSchedule.id] ?? {};
    return students.filter(
      (s) => (map[s.id]?.status ?? 'Belum Absen') === 'Belum Absen'
    ).length;
  }, [activeAttendanceSchedule, attendanceBySchedule, students]);

  const tournamentSquadCount = useMemo(
    () => students.filter((s) => s.assignedTournaments.length > 0).length,
    [students]
  );

  const selectedTournament = useMemo(
    () =>
      AVAILABLE_TOURNAMENTS.find((t) => t.id === selectedTournamentId) ??
      AVAILABLE_TOURNAMENTS[0] ??
      null,
    [selectedTournamentId]
  );

  const tournamentTitleById = useMemo(() => {
    const lookup: Record<string, string> = {};
    AVAILABLE_TOURNAMENTS.forEach((t) => {
      lookup[t.id] = t.title;
    });
    return lookup;
  }, []);

  const handleFaceScanVerify = () => {
    if (!activeAttendanceSchedule || isScanningFace) return;

    if (!nextAutoRecognizedStudent) {
      setFeedbackBanner(
        `Seluruh siswa (${students.length}/${students.length}) pada ${activeAttendanceSchedule.dateLabel} sudah tercatat Hadir.`
      );
      return;
    }

    const target = nextAutoRecognizedStudent;
    const scheduleId = activeAttendanceSchedule.id;
    const scheduleLabel = `${activeAttendanceSchedule.dateLabel} (${activeAttendanceSchedule.title})`;

    setIsScanningFace(true);
    window.setTimeout(() => {
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}.${String(
        now.getMinutes()
      ).padStart(2, '0')} WIB (Cocok 98%)`;

      setAttendanceBySchedule((prev) => ({
        ...prev,
        [scheduleId]: {
          ...(prev[scheduleId] ?? {}),
          [target.id]: {
            status: 'Hadir',
            verifiedAt: timeStr,
          },
        },
      }));
      setIsScanningFace(false);
      setFeedbackBanner(
        `Wajah terdeteksi otomatis pada ${scheduleLabel}: ${target.fullName} (#${target.jerseyNumber}) tercatat Hadir (${timeStr}).`
      );
    }, 650);
  };

  const handleManualAttendance = (
    studentId: string,
    status: AttendanceChoice
  ) => {
    if (!activeAttendanceSchedule) return;
    const scheduleId = activeAttendanceSchedule.id;

    setAttendanceBySchedule((prev) => ({
      ...prev,
      [scheduleId]: {
        ...(prev[scheduleId] ?? {}),
        [studentId]: {
          status,
          verifiedAt:
            status === 'Hadir'
              ? 'Dicatat pelatih'
              : status === 'Izin'
                ? 'Izin dikonfirmasi'
                : 'Tanpa keterangan',
        },
      },
    }));
  };

  const handleStudentPhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setNewStudentPhotoDataUrl(reader.result);
        setNewFaceEnrolled(true);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleEnrollFaceCapture = () => {
    if (isEnrollingNewFace) return;
    setIsEnrollingNewFace(true);
    window.setTimeout(() => {
      setIsEnrollingNewFace(false);
      setNewFaceEnrolled(true);
    }, 550);
  };

  const resetAddStudentForm = () => {
    setNewStudentName('');
    setNewStudentBirthDate('2015-04-12');
    setNewStudentJersey('');
    setNewStudentParentEmail('');
    setNewStudentPhotoDataUrl('');
    setNewFaceEnrolled(false);
    if (photoInputRef.current) {
      photoInputRef.current.value = '';
    }
  };

  const handleAddStudent = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newStudentName.trim() || !newStudentJersey.trim()) return;

    const trimmedName = newStudentName.trim();
    const paddedJersey = newStudentJersey.trim().padStart(3, '0');
    const generatedCode = `SF-${paddedJersey}`;
    const { age } = calculateAgeFromBirthDate(newStudentBirthDate);
    const resolvedAge = age > 0 ? age : 11;
    const newId = `stu-${Date.now()}`;

    const created: CoachStudentRecord = {
      id: newId,
      studentCode: generatedCode,
      birthDate: newStudentBirthDate,
      fullName: trimmedName,
      position: newStudentPosition,
      jerseyNumber: newStudentJersey.trim(),
      photoUrl: newStudentPhotoDataUrl,
      parentEmail: newStudentParentEmail.trim() || 'wali.baru@sekolahfutsal.com',
      faceEnrolled: newFaceEnrolled,
      averageScore: 78,
      latestEvaluation: 'Siswa baru terdaftar, menunggu evaluasi sesi perdana.',
      assignedTournaments: [],
    };

    const athleteRecord: StudentAthlete = {
      id: newId,
      studentCode: generatedCode,
      birthDate: newStudentBirthDate,
      fullName: trimmedName,
      nickname: trimmedName.split(' ')[0] || trimmedName,
      age: resolvedAge,
      ageGroup: `${resolvedAge} Tahun`,
      position: newStudentPosition,
      jerseyNumber: newStudentJersey.trim(),
      photoUrl: newStudentPhotoDataUrl,
      clubName: 'Garuda Muda Futsal Academy',
      clubLogoUrl: '/assets/img/clubs/garuda-muda.png',
      headCoach: 'Coach Hendra Wijaya',
      attendanceRate: 100,
      totalSessionsMonth: 1,
      attendedSessionsMonth: 1,
      activeStatus: 'Aktif',
      heightCm: 142,
      weightKg: 35,
      periodLabel: 'Periode Des 2026',
      skills: [
        {
          key: 'ball-mastery',
          label: 'Kontrol Bola & Sentuhan Pertama',
          previousScore: 75,
          currentScore: 78,
          coachNote: 'Adaptasi kontrol bola sesi perdana berjalan baik.',
        },
        {
          key: 'passing',
          label: 'Akurasi Umpan & Visi Bermain',
          previousScore: 74,
          currentScore: 78,
          coachNote: 'Mampu mengikuti pola umpan dasar tim.',
        },
      ],
      evaluations: [
        {
          id: `ev-${Date.now()}`,
          date: '08 Des 2026',
          sessionTopic: 'Pengenalan & Pemetaan Teknik Dasar',
          coachName: 'Coach Hendra Wijaya',
          rating: 'Baik',
          summary: 'Siswa baru terdaftar dan siap mengikuti program latihan rutin.',
          focusNext: 'Penguatan kontrol telapak kaki dan koordinasi gerak.',
        },
      ],
      schedules: [
        {
          id: 'sch-01',
          isoDate: '2026-12-12',
          dayLabel: 'Sabtu',
          dateLabel: '12 Des 2026',
          time: '08.00 - 10.00 WIB',
          title: 'Latihan Taktik Set-Piece & Transisi',
          venue: 'Golden Sport Center - Lapangan A',
          type: 'Latihan Rutin',
        },
      ],
      attendanceHistory: [],
      events: [],
    };

    saveRegisteredStudent(athleteRecord);
    setStudents((prev) => [created, ...prev]);
    setAttendanceBySchedule((prev) => {
      const next: Record<string, Record<string, SessionAttendanceEntry>> = {};
      Object.keys(prev).forEach((schId) => {
        next[schId] = {
          ...prev[schId],
          [newId]: { status: 'Belum Absen' },
        };
      });
      return next;
    });
    resetAddStudentForm();
    setAddStudentOpen(false);
    setFeedbackBanner(
      `Siswa "${created.fullName}" (Kode Login: ${generatedCode}) berhasil ditambahkan & wajah biometrik terdaftar.`
    );
  };

  const openEditStudentModal = (student: CoachStudentRecord) => {
    setEditModalStudent(student);
    setEditStudentName(student.fullName);
    setEditStudentBirthDate(student.birthDate);
    setEditStudentPosition(student.position);
    setEditStudentJersey(student.jerseyNumber);
    setEditStudentParentEmail(student.parentEmail);
    setEditStudentPhotoDataUrl(student.photoUrl);
    setEditFaceEnrolled(student.faceEnrolled);
    if (editPhotoInputRef.current) {
      editPhotoInputRef.current.value = '';
    }
  };

  const handleEditPhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setEditStudentPhotoDataUrl(reader.result);
        setEditFaceEnrolled(true);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleEnrollEditFaceCapture = () => {
    if (isEnrollingEditFace) return;
    setIsEnrollingEditFace(true);
    window.setTimeout(() => {
      setIsEnrollingEditFace(false);
      setEditFaceEnrolled(true);
    }, 550);
  };

  const handleSaveEditStudent = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editModalStudent || !editStudentName.trim() || !editStudentJersey.trim()) {
      return;
    }

    const trimmedName = editStudentName.trim();
    const trimmedJersey = editStudentJersey.trim();
    const updatedCode = `SF-${trimmedJersey.padStart(3, '0')}`;

    setStudents((prev) =>
      prev.map((s) =>
        s.id === editModalStudent.id
          ? {
              ...s,
              fullName: trimmedName,
              birthDate: editStudentBirthDate || s.birthDate,
              position: editStudentPosition,
              jerseyNumber: trimmedJersey,
              studentCode: updatedCode,
              parentEmail:
                editStudentParentEmail.trim() || 'wali.siswa@sekolahfutsal.com',
              photoUrl: editStudentPhotoDataUrl,
              faceEnrolled: editFaceEnrolled,
            }
          : s
      )
    );

    setFeedbackBanner(
      `Data siswa "${trimmedName}" (#${trimmedJersey} • Kode ${updatedCode}) berhasil diperbarui.`
    );
    setEditModalStudent(null);
  };

  const openEvaluationModal = (student: CoachStudentRecord) => {
    setEvalModalStudent(student);
    setScoreControl(student.averageScore);
    setScorePassing(student.averageScore);
    setScoreFinishing(Math.max(60, student.averageScore - 4));
    setScoreStamina(Math.min(100, student.averageScore + 2));
    setScoreDiscipline(Math.min(100, student.averageScore + 4));
    setEvalNotes(student.latestEvaluation);
  };

  const handleSaveEvaluation = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!evalModalStudent) return;

    const nextAvg = Math.round(
      (scoreControl +
        scorePassing +
        scoreFinishing +
        scoreStamina +
        scoreDiscipline) /
        5
    );

    setStudents((prev) =>
      prev.map((s) =>
        s.id === evalModalStudent.id
          ? {
              ...s,
              averageScore: nextAvg,
              latestEvaluation:
                evalNotes.trim() || 'Perkembangan teknik dan fisik konsisten.',
            }
          : s
      )
    );

    setFeedbackBanner(
      `Nilai rapor (${nextAvg}/100) & evaluasi bulanan untuk ${evalModalStudent.fullName} berhasil disimpan.`
    );
    setEvalModalStudent(null);
  };

  const handleAddSchedule = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (
      !scheduleTitle.trim() ||
      !scheduleIsoDate ||
      !scheduleStartTime ||
      !scheduleEndTime
    ) {
      return;
    }

    if (scheduleEndTime <= scheduleStartTime) {
      setScheduleFormError('Jam selesai latihan harus lebih akhir dari jam mulai.');
      return;
    }

    const newId = `sch-${Date.now()}`;
    const formattedDate = formatIndonesianDateLabel(scheduleIsoDate);
    const formattedTime = formatIndonesianTimeLabel(
      scheduleStartTime,
      scheduleEndTime
    );

    const newItem: CoachSessionSchedule = {
      id: newId,
      title: scheduleTitle.trim(),
      isoDate: scheduleIsoDate,
      dateLabel: formattedDate,
      startTime: scheduleStartTime,
      endTime: scheduleEndTime,
      timeLabel: formattedTime,
      venue: scheduleVenue.trim() || 'Golden Sport Center - Lapangan A',
    };

    const initialEntries: Record<string, SessionAttendanceEntry> = {};
    students.forEach((s) => {
      initialEntries[s.id] = { status: 'Belum Absen' };
    });

    setSchedules((prev) => [newItem, ...prev]);
    setAttendanceBySchedule((prev) => ({
      ...prev,
      [newId]: initialEntries,
    }));
    setScheduleTitle('');
    setScheduleIsoDate('2026-12-19');
    setScheduleStartTime('08:00');
    setScheduleEndTime('10:00');
    setScheduleVenue('');
    setScheduleFormError(null);
    setAddScheduleOpen(false);
    setSelectedAttendanceScheduleId(null);
    setActiveNav('absensi');
    setFeedbackBanner(
      `Jadwal latihan "${newItem.title}" (${formattedDate}, ${formattedTime}) berhasil diterbitkan.`
    );
  };

  const toggleStudentTournament = (studentId: string, tournamentId: string) => {
    const targetStudent = students.find((s) => s.id === studentId);
    const tournamentName = tournamentTitleById[tournamentId] ?? 'Turnamen Terpilih';
    const alreadyAssigned =
      targetStudent?.assignedTournaments.includes(tournamentId) ?? false;

    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== studentId) return s;
        const exists = s.assignedTournaments.includes(tournamentId);
        return {
          ...s,
          assignedTournaments: exists
            ? s.assignedTournaments.filter((id) => id !== tournamentId)
            : [...s.assignedTournaments, tournamentId],
        };
      })
    );

    if (targetStudent) {
      setFeedbackBanner(
        alreadyAssigned
          ? `${targetStudent.fullName} dihapus dari skuad "${tournamentName}".`
          : `${targetStudent.fullName} ditunjuk mengikuti turnamen "${tournamentName}".`
      );
    }
  };

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('sf_coach_session');
    }
    router.push('/login?role=pelatih');
  };

  const navItems: {
    key: CoachNavSection;
    label: string;
    icon: typeof ScanFace;
    badge?: string;
  }[] = [
    {
      key: 'absensi',
      label: 'Jadwal & Absensi',
      icon: ScanFace,
      badge: `${schedules.length} Sesi`,
    },
    {
      key: 'siswa',
      label: 'Siswa, Rapor & Evaluasi',
      icon: Award,
      badge: `${students.length}`,
    },
    {
      key: 'turnamen',
      label: 'Skuad Turnamen',
      icon: Trophy,
      badge: `${tournamentSquadCount}`,
    },
  ];

  const SidebarContent = (
    <div className="h-full flex flex-col justify-between bg-white border-r border-slate-200 p-4">
      <div className="space-y-5">
        <div className="flex items-start justify-between gap-2 px-1">
          <Link
            href="/dashboard/pelatih"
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
              Portal Pelatih Lapangan
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileDrawerOpen(false)}
            aria-label="Tutup menu pelatih"
            className="lg:hidden w-9 h-9 rounded-xl border border-slate-200 text-slate-500 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Navigasi dashboard pelatih" className="space-y-1">
          <p className="px-3 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
            Operasional Latihan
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
                <span className="flex items-center gap-2.5 text-left">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? 'text-[#104C78]' : 'text-[#1C8E98]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </span>
                {item.badge && (
                  <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-extrabold text-slate-700 shrink-0">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="pt-2 border-t border-slate-100 space-y-2">
          <p className="px-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
            Tindakan Cepat
          </p>
          <button
            type="button"
            onClick={() => {
              setMobileDrawerOpen(false);
              setAddStudentOpen(true);
            }}
            className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#104C78] hover:bg-[#0B3859] text-white text-xs font-extrabold flex items-center gap-2 transition cursor-pointer"
          >
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            <span>Tambah Siswa Baru</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileDrawerOpen(false);
              setScheduleFormError(null);
              setAddScheduleOpen(true);
            }}
            className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white hover:bg-[#EAF3F8] border border-slate-200 text-[#104C78] text-xs font-extrabold flex items-center gap-2 transition cursor-pointer"
          >
            <Calendar className="w-4 h-4 text-[#1C8E98]" aria-hidden="true" />
            <span>Buat Jadwal Latihan</span>
          </button>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-200 space-y-2">
        <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3">
          <p className="text-xs font-extrabold text-[#1E293B] truncate">
            Coach Hendra Wijaya
          </p>
          <p className="text-[11px] text-slate-500 truncate">
            Garuda Muda Futsal Academy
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

  const activeSessionAttendanceMap = activeAttendanceSchedule
    ? attendanceBySchedule[activeAttendanceSchedule.id] ?? {}
    : {};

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

      {/* KONTEN UTAMA */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                aria-label="Buka menu navigasi pelatih"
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
                  Dashboard Pelatih Lapangan
                </h1>
                <p className="text-[11px] text-slate-500">
                  Jadwal latihan, absensi Face Recognition, rapor teknik, evaluasi bulanan, dan skuad turnamen
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setScheduleFormError(null);
                  setAddScheduleOpen(true);
                }}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#EAF3F8] hover:bg-[#DCEBF4] border border-[#104C78]/15 text-[#104C78] text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer"
              >
                <Calendar className="w-4 h-4 text-[#1C8E98]" aria-hidden="true" />
                <span className="hidden sm:inline">Jadwal Latihan</span>
              </button>
              <button
                type="button"
                onClick={() => setAddStudentOpen(true)}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#104C78] hover:bg-[#0B3859] text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Tambah Siswa</span>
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

          {/* SECTION 1 (TERPADU): JADWAL LATIHAN & ABSENSI FACE RECOGNITION */}
          {activeNav === 'absensi' && (
            <>
              {!activeAttendanceSchedule ? (
                <section
                  aria-labelledby="heading-pilih-jadwal-absensi"
                  className="rounded-2xl bg-white border border-slate-200 p-5 space-y-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2
                        id="heading-pilih-jadwal-absensi"
                        className="text-sm sm:text-base font-extrabold text-[#104C78]"
                      >
                        Jadwal Latihan &amp; Absensi Face Recognition
                      </h2>
                      <p className="text-xs text-slate-500">
                        Klik salah satu kartu jadwal di bawah untuk membuka pemindai Face Recognition dan log kehadiran pada hari &amp; tanggal tersebut
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setScheduleFormError(null);
                        setAddScheduleOpen(true);
                      }}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#104C78] hover:bg-[#0B3859] text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Buat Jadwal Baru</span>
                    </button>
                  </div>

                  {/* 4 CARD SUMMARY DI DALAM CARD JADWAL */}
                  <ScheduleSummaryCards
                    totalStudents={students.length}
                    presentCount={summaryPresentCount}
                    sessionDateLabel={
                      summarySchedule ? summarySchedule.dateLabel : 'Belum ada sesi'
                    }
                    totalSchedules={schedules.length}
                    tournamentSquadCount={tournamentSquadCount}
                    totalTournaments={AVAILABLE_TOURNAMENTS.length}
                  />

                  {schedules.length === 0 ? (
                    <div className="rounded-2xl bg-[#F8FAFC] border border-dashed border-slate-300 p-8 text-center space-y-3">
                      <p className="text-xs font-bold text-slate-600">
                        Belum ada jadwal latihan yang dibuat. Buat jadwal terlebih dahulu untuk memulai absensi.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setScheduleFormError(null);
                          setAddScheduleOpen(true);
                        }}
                        className="min-h-[40px] px-4 py-2 rounded-xl bg-[#104C78] hover:bg-[#0B3859] text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <Calendar className="w-4 h-4" aria-hidden="true" />
                        <span>Buat Jadwal Latihan</span>
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {schedules.map((sch) => {
                        const schMap = attendanceBySchedule[sch.id] ?? {};
                        const hadirCount = students.filter(
                          (s) => schMap[s.id]?.status === 'Hadir'
                        ).length;

                        return (
                          <button
                            key={sch.id}
                            type="button"
                            onClick={() => setSelectedAttendanceScheduleId(sch.id)}
                            className="group text-left rounded-2xl bg-[#F8FAFC] hover:bg-[#EAF3F8] border border-slate-200 hover:border-[#104C78]/40 p-4 space-y-3 transition cursor-pointer"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[#104C78] text-[11px] font-extrabold inline-flex items-center gap-1.5">
                                <Calendar
                                  className="w-3.5 h-3.5 text-[#1C8E98]"
                                  aria-hidden="true"
                                />
                                {sch.dateLabel}
                              </span>
                              <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px] font-extrabold">
                                Hadir {hadirCount}/{students.length}
                              </span>
                            </div>

                            <div className="space-y-1">
                              <p className="text-sm font-extrabold text-[#104C78] group-hover:text-[#0B3859]">
                                {sch.title}
                              </p>
                              <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600">
                                <span className="inline-flex items-center gap-1">
                                  <Clock
                                    className="w-3.5 h-3.5 text-[#1C8E98]"
                                    aria-hidden="true"
                                  />
                                  {sch.timeLabel}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <MapPin
                                    className="w-3.5 h-3.5 text-[#1C8E98]"
                                    aria-hidden="true"
                                  />
                                  {sch.venue}
                                </span>
                              </div>
                            </div>

                            <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between text-xs font-extrabold text-[#104C78]">
                              <span>Klik untuk buka absensi sesi ini</span>
                              <ChevronRight
                                className="w-4 h-4 text-[#1C8E98] transition-transform group-hover:translate-x-0.5"
                                aria-hidden="true"
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>
              ) : (
                <div className="space-y-4">
                  {/* CARD JADWAL AKTIF + 4 CARD SUMMARY DI DALAMNYA */}
                  <div className="rounded-2xl bg-white border border-[#104C78]/20 p-4 sm:p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-md bg-[#EAF3F8] text-[#104C78] text-[11px] font-extrabold">
                            Sesi Absensi Aktif
                          </span>
                          <span className="px-2.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px] font-extrabold">
                            Hadir {activeSchedulePresentCount}/{students.length} Siswa
                          </span>
                        </div>
                        <h2 className="text-base font-extrabold text-[#104C78]">
                          {activeAttendanceSchedule.title}
                        </h2>
                        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600">
                          <span className="inline-flex items-center gap-1.5 text-[#104C78] font-extrabold">
                            <Calendar
                              className="w-4 h-4 text-[#1C8E98]"
                              aria-hidden="true"
                            />
                            {activeAttendanceSchedule.dateLabel}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Clock
                              className="w-4 h-4 text-[#1C8E98]"
                              aria-hidden="true"
                            />
                            {activeAttendanceSchedule.timeLabel}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin
                              className="w-4 h-4 text-[#1C8E98]"
                              aria-hidden="true"
                            />
                            {activeAttendanceSchedule.venue}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedAttendanceScheduleId(null)}
                        className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#F8FAFC] hover:bg-[#EAF3F8] border border-slate-200 text-[#104C78] text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer shrink-0"
                      >
                        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                        <span>Pilih Jadwal Lain</span>
                      </button>
                    </div>

                    <ScheduleSummaryCards
                      totalStudents={students.length}
                      presentCount={activeSchedulePresentCount}
                      sessionDateLabel={activeAttendanceSchedule.dateLabel}
                      totalSchedules={schedules.length}
                      tournamentSquadCount={tournamentSquadCount}
                      totalTournaments={AVAILABLE_TOURNAMENTS.length}
                    />
                  </div>

                  <section
                    aria-labelledby="heading-face-recognition"
                    className="grid grid-cols-1 lg:grid-cols-12 gap-5"
                  >
                    {/* Panel Pemindai Wajah Otomatis (Tanpa Select Siswa) */}
                    <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <h3
                            id="heading-face-recognition"
                            className="text-sm sm:text-base font-extrabold text-[#104C78]"
                          >
                            Pemindai Face Recognition
                          </h3>
                          <p className="text-xs text-slate-500">
                            Deteksi wajah otomatis untuk {activeAttendanceSchedule.dateLabel}
                          </p>
                        </div>
                        <span className="px-2.5 py-1 rounded-lg bg-[#EAF3F8] text-[#104C78] text-[11px] font-extrabold shrink-0">
                          Kamera Siap
                        </span>
                      </div>

                      <div className="rounded-2xl bg-[#0B3859] text-white p-6 flex flex-col items-center justify-center text-center space-y-3 border border-[#104C78]">
                        <div className="w-20 h-20 rounded-2xl border-2 border-dashed border-[#7CE0E6] bg-white/10 flex items-center justify-center">
                          <ScanFace
                            className={`w-10 h-10 text-[#7CE0E6] ${
                              isScanningFace ? 'animate-pulse' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-extrabold">
                            {isScanningFace
                              ? 'Mengenali Wajah Siswa Secara Otomatis...'
                              : !nextAutoRecognizedStudent
                                ? 'Seluruh Siswa Sesi Ini Sudah Terverifikasi'
                                : 'Arahkan Wajah Siswa ke Bingkai Kamera'}
                          </p>
                          <p className="text-[11px] text-white/75">
                            {isScanningFace
                              ? 'Mencocokkan biometrik dengan database klub...'
                              : !nextAutoRecognizedStudent
                                ? `Semua ${students.length} siswa sudah tercatat hadir pada ${activeAttendanceSchedule.dateLabel}`
                                : `Otomatis mengenali identitas & mencatat jam hadir (${pendingAttendanceCount} siswa belum absen)`}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={isScanningFace || !nextAutoRecognizedStudent}
                        onClick={handleFaceScanVerify}
                        className="w-full min-h-[46px] px-5 py-2.5 rounded-xl bg-[#104C78] hover:bg-[#0B3859] disabled:opacity-60 disabled:cursor-not-allowed text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 transition cursor-pointer"
                      >
                        <Camera className="w-4 h-4" aria-hidden="true" />
                        <span>
                          {isScanningFace
                            ? 'Memverifikasi Biometrik...'
                            : !nextAutoRecognizedStudent
                              ? 'Semua Siswa Sudah Tercatat Hadir'
                              : 'Pindai Wajah & Catat Hadir'}
                        </span>
                      </button>
                    </div>

                    {/* Daftar Status Presensi Sesi Terpilih */}
                    <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 overflow-hidden">
                      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
                        <div>
                          <h3 className="text-sm sm:text-base font-extrabold text-[#104C78]">
                            Log Presensi: {activeAttendanceSchedule.dateLabel}
                          </h3>
                          <p className="text-xs text-slate-500">
                            {activeAttendanceSchedule.title} • {activeAttendanceSchedule.timeLabel}
                          </p>
                        </div>
                      </div>

                      <div className="divide-y divide-slate-200">
                        {students.map((s) => {
                          const entry = activeSessionAttendanceMap[s.id] ?? {
                            status: 'Belum Absen' as AttendanceChoice,
                          };
                          return (
                            <div
                              key={s.id}
                              className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <CoachStudentAvatar
                                  photoUrl={s.photoUrl}
                                  name={s.fullName}
                                />
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[#104C78] text-[11px] font-extrabold">
                                      #{s.jerseyNumber}
                                    </span>
                                    <p className="text-xs font-extrabold text-[#104C78] truncate">
                                      {s.fullName}
                                    </p>
                                  </div>
                                  <p className="text-[11px] text-slate-500 mt-0.5">
                                    {s.position} •{' '}
                                    {entry.verifiedAt
                                      ? entry.verifiedAt
                                      : 'Menunggu pemindaian wajah'}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                {(
                                  ['Hadir', 'Izin', 'Tidak Masuk'] as AttendanceChoice[]
                                ).map((choice) => {
                                  const active = entry.status === choice;
                                  return (
                                    <button
                                      key={choice}
                                      type="button"
                                      onClick={() =>
                                        handleManualAttendance(s.id, choice)
                                      }
                                      className={`min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-extrabold border transition cursor-pointer ${
                                        active
                                          ? choice === 'Hadir'
                                            ? 'bg-emerald-600 text-white border-emerald-600'
                                            : choice === 'Izin'
                                              ? 'bg-amber-500 text-white border-amber-500'
                                              : 'bg-red-600 text-white border-red-600'
                                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                      }`}
                                    >
                                      {choice}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </section>
                </div>
              )}
            </>
          )}

          {/* SECTION 2: DATA SISWA, EDIT SISWA, INPUT RAPOR, & EVALUASI BULANAN */}
          {activeNav === 'siswa' && (
            <section
              aria-labelledby="heading-rapor-evaluasi-pelatih"
              className="rounded-2xl bg-white border border-slate-200 overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2
                    id="heading-rapor-evaluasi-pelatih"
                    className="text-sm sm:text-base font-extrabold text-[#104C78]"
                  >
                    Daftar Siswa, Nilai Rapor &amp; Evaluasi Bulanan
                  </h2>
                  <p className="text-xs text-slate-500">
                    Kelola profil siswa, edit biodata, serta isi nilai rapor teknik dan catatan evaluasi bulanan
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAddStudentOpen(true)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#104C78] hover:bg-[#0B3859] text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Tambah Siswa</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      <th className="py-3 px-4">Siswa &amp; Kode Login</th>
                      <th className="py-3 px-4">Posisi</th>
                      <th className="py-3 px-4">Skor Rapor</th>
                      <th className="py-3 px-4">Evaluasi Bulanan Terakhir</th>
                      <th className="py-3 px-4 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-xs">
                    {students.map((s) => {
                      const tier = getScoreBadge(s.averageScore);
                      return (
                        <tr key={s.id} className="hover:bg-slate-50/70">
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <CoachStudentAvatar
                                photoUrl={s.photoUrl}
                                name={s.fullName}
                              />
                              <div>
                                <p className="font-extrabold text-[#104C78]">
                                  #{s.jerseyNumber} • {s.fullName}
                                </p>
                                <p className="text-[11px] text-slate-500">
                                  Kode:{' '}
                                  <span className="font-bold text-[#1C8E98]">
                                    {s.studentCode}
                                  </span>{' '}
                                  • {s.parentEmail}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-slate-700">
                            {s.position}
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-block px-2.5 py-1 rounded-lg border text-[11px] font-extrabold whitespace-nowrap ${tier.badgeClass}`}
                            >
                              {s.averageScore}/100 ({tier.label})
                            </span>
                          </td>
                          <td className="py-3.5 px-4 max-w-xs text-slate-600">
                            <p className="line-clamp-2">{s.latestEvaluation}</p>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="inline-flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => openEditStudentModal(s)}
                                aria-label={`Edit data ${s.fullName}`}
                                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-[#104C78] text-[11px] font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => openEvaluationModal(s)}
                                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#EAF3F8] hover:bg-[#DCEBF4] text-[#104C78] text-[11px] font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer"
                              >
                                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Isi Rapor &amp; Evaluasi</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* SECTION 3: PENUNJUKAN SKUAD TURNAMEN SAJA */}
          {activeNav === 'turnamen' && (
            <section
              aria-labelledby="heading-skuad-turnamen"
              className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4"
            >
              <div>
                <h2
                  id="heading-skuad-turnamen"
                  className="text-sm sm:text-base font-extrabold text-[#104C78]"
                >
                  Penunjukan Skuad Turnamen
                </h2>
                <p className="text-xs text-slate-500">
                  Pilih event turnamen lalu tunjuk siswa yang bertanding pada turnamen tersebut
                </p>
              </div>

              {/* Pemilih Turnamen Aktif */}
              <div className="rounded-xl bg-[#F8FBFD] border border-[#104C78]/15 p-3.5 space-y-2.5">
                <label
                  htmlFor="select-target-tournament"
                  className="block text-xs font-extrabold text-[#104C78]"
                >
                  Turnamen yang Dikelola
                </label>
                <select
                  id="select-target-tournament"
                  value={selectedTournamentId}
                  onChange={(e) => setSelectedTournamentId(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-white border border-slate-200 focus:border-[#104C78] text-xs font-extrabold text-[#104C78] cursor-pointer focus-visible:outline-none"
                >
                  {AVAILABLE_TOURNAMENTS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title} ({t.dateLabel})
                    </option>
                  ))}
                </select>

                {selectedTournament && (
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 pt-0.5">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <Calendar
                        className="w-3.5 h-3.5 text-[#1C8E98]"
                        aria-hidden="true"
                      />
                      {selectedTournament.dateLabel}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin
                        className="w-3.5 h-3.5 text-[#1C8E98]"
                        aria-hidden="true"
                      />
                      <span className="line-clamp-1">
                        {selectedTournament.location}
                      </span>
                    </span>
                  </div>
                )}
              </div>

              <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                {students.map((s) => {
                  const isInSelectedTournament =
                    s.assignedTournaments.includes(selectedTournamentId);

                  return (
                    <div
                      key={s.id}
                      className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <CoachStudentAvatar
                          photoUrl={s.photoUrl}
                          name={s.fullName}
                        />
                        <div className="min-w-0 space-y-1">
                          <p className="text-xs font-extrabold text-[#104C78] truncate">
                            #{s.jerseyNumber} • {s.fullName}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {s.position} • Skor Rapor {s.averageScore}/100
                          </p>

                          {/* Daftar jelas turnamen yang diikuti siswa */}
                          {s.assignedTournaments.length > 0 ? (
                            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                              {s.assignedTournaments.map((tId) => (
                                <span
                                  key={tId}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#EAF3F8] border border-[#104C78]/15 text-[#104C78] text-[10px] font-extrabold"
                                >
                                  <Trophy
                                    className="w-3 h-3 text-[#1C8E98] shrink-0"
                                    aria-hidden="true"
                                  />
                                  <span>{tournamentTitleById[tId] ?? tId}</span>
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p className="text-[11px] font-medium text-slate-400">
                              Belum terdaftar di turnamen mana pun
                            </p>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        aria-pressed={isInSelectedTournament}
                        onClick={() =>
                          toggleStudentTournament(s.id, selectedTournamentId)
                        }
                        className={`min-h-[38px] px-3 py-1.5 rounded-xl text-[11px] font-extrabold border transition cursor-pointer shrink-0 self-start sm:self-center ${
                          isInSelectedTournament
                            ? 'bg-[#104C78] text-white border-[#104C78]'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-[#EAF3F8] hover:text-[#104C78]'
                        }`}
                      >
                        {isInSelectedTournament
                          ? 'Terpilih di Turnamen Ini'
                          : 'Tunjuk ke Turnamen Ini'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </main>
      </div>

      {/* MODAL TAMBAH SISWA + FOTO + DAFTAR WAJAH */}
      {addStudentOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-add-student-title"
          onClick={() => setAddStudentOpen(false)}
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 p-6 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2
                  id="modal-add-student-title"
                  className="text-base font-extrabold text-[#104C78]"
                >
                  Tambah Siswa Binaan Baru
                </h2>
                <p className="text-[11px] text-slate-500">
                  Lengkapi biodata, foto profil, dan biometrik wajah untuk absensi lapangan
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAddStudentOpen(false)}
                aria-label="Tutup form tambah siswa"
                className="w-9 h-9 rounded-xl border border-slate-200 text-slate-500 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleAddStudent} className="space-y-4">
              {/* Foto Siswa & Pendaftaran Wajah */}
              <div className="rounded-2xl bg-[#F8FBFD] border border-[#104C78]/15 p-4 space-y-3">
                <div className="flex items-center gap-4">
                  <CoachStudentAvatar
                    photoUrl={newStudentPhotoDataUrl}
                    name={newStudentName || 'Siswa Baru'}
                    sizeClass="w-16 h-16"
                    iconSizeClass="w-7 h-7"
                  />
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <p className="text-xs font-extrabold text-[#104C78]">
                      Foto Siswa &amp; Biometrik Wajah
                    </p>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Jika foto belum diunggah, sistem otomatis memakai ikon profil bawaan.
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <input
                        ref={photoInputRef}
                        id="coach-student-photo"
                        type="file"
                        accept="image/*"
                        capture="user"
                        onChange={handleStudentPhotoChange}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => photoInputRef.current?.click()}
                        className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white hover:bg-[#EAF3F8] border border-slate-200 text-[#104C78] text-[11px] font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <ImagePlus className="w-3.5 h-3.5 text-[#1C8E98]" aria-hidden="true" />
                        <span>
                          {newStudentPhotoDataUrl ? 'Ganti Foto' : 'Unggah / Ambil Foto'}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={isEnrollingNewFace}
                        onClick={handleEnrollFaceCapture}
                        className={`min-h-[36px] px-3 py-1.5 rounded-xl text-[11px] font-extrabold inline-flex items-center gap-1.5 border transition cursor-pointer ${
                          newFaceEnrolled
                            ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                            : 'bg-[#104C78] hover:bg-[#0B3859] text-white border-[#104C78]'
                        }`}
                      >
                        <ScanFace className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {isEnrollingNewFace
                            ? 'Merekam Wajah...'
                            : newFaceEnrolled
                              ? 'Wajah Terdaftar'
                              : 'Daftarkan Wajah'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label
                    htmlFor="coach-student-name"
                    className="block text-xs font-extrabold text-[#104C78]"
                  >
                    Nama Lengkap Siswa
                  </label>
                  <input
                    id="coach-student-name"
                    type="text"
                    required
                    value={newStudentName}
                    onChange={(e) => setNewStudentName(e.target.value)}
                    placeholder="Contoh: Arkan Maulana"
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#104C78] focus:bg-white text-xs font-semibold focus-visible:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="coach-student-birthdate"
                    className="block text-xs font-extrabold text-[#104C78]"
                  >
                    Tanggal Lahir (Untuk Login Siswa)
                  </label>
                  <input
                    id="coach-student-birthdate"
                    type="date"
                    required
                    value={newStudentBirthDate}
                    onChange={(e) => setNewStudentBirthDate(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#104C78] focus:bg-white text-xs font-semibold focus-visible:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label
                    htmlFor="coach-student-position"
                    className="block text-xs font-extrabold text-[#104C78]"
                  >
                    Posisi Bermain
                  </label>
                  <select
                    id="coach-student-position"
                    value={newStudentPosition}
                    onChange={(e) => setNewStudentPosition(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs font-semibold cursor-pointer focus-visible:outline-none"
                  >
                    <option value="Ala / Flank">Ala / Flank</option>
                    <option value="Anchor / Bertahan">Anchor / Bertahan</option>
                    <option value="Pivot">Pivot</option>
                    <option value="Kiper">Kiper</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="coach-student-jersey"
                    className="block text-xs font-extrabold text-[#104C78]"
                  >
                    Nomor Punggung
                  </label>
                  <input
                    id="coach-student-jersey"
                    type="text"
                    required
                    value={newStudentJersey}
                    onChange={(e) => setNewStudentJersey(e.target.value)}
                    placeholder="Contoh: 7"
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#104C78] focus:bg-white text-xs font-semibold focus-visible:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="coach-student-parent-email"
                  className="block text-xs font-extrabold text-[#104C78]"
                >
                  Email Google Wali Siswa
                </label>
                <input
                  id="coach-student-parent-email"
                  type="email"
                  value={newStudentParentEmail}
                  onChange={(e) => setNewStudentParentEmail(e.target.value)}
                  placeholder="orangtua.siswa@gmail.com"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#104C78] focus:bg-white text-xs font-semibold focus-visible:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full min-h-[44px] px-5 py-2.5 rounded-xl bg-[#104C78] hover:bg-[#0B3859] text-white text-xs font-extrabold transition cursor-pointer"
              >
                Simpan Siswa &amp; Aktifkan Absensi Wajah
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDIT DATA SISWA */}
      {editModalStudent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-edit-student-title"
          onClick={() => setEditModalStudent(null)}
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 p-6 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2
                  id="modal-edit-student-title"
                  className="text-base font-extrabold text-[#104C78]"
                >
                  Edit Data Siswa
                </h2>
                <p className="text-[11px] text-slate-500">
                  Kode Login saat ini: {editModalStudent.studentCode}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditModalStudent(null)}
                aria-label="Tutup form edit siswa"
                className="w-9 h-9 rounded-xl border border-slate-200 text-slate-500 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveEditStudent} className="space-y-4">
              {/* Foto Siswa & Pembaruan Biometrik Wajah */}
              <div className="rounded-2xl bg-[#F8FBFD] border border-[#104C78]/15 p-4 space-y-3">
                <div className="flex items-center gap-4">
                  <CoachStudentAvatar
                    photoUrl={editStudentPhotoDataUrl}
                    name={editStudentName || editModalStudent.fullName}
                    sizeClass="w-16 h-16"
                    iconSizeClass="w-7 h-7"
                  />
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <p className="text-xs font-extrabold text-[#104C78]">
                      Foto Profil &amp; Biometrik Wajah
                    </p>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Perbarui foto siswa atau rekam ulang biometrik wajah jika diperlukan.
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <input
                        ref={editPhotoInputRef}
                        id="coach-edit-student-photo"
                        type="file"
                        accept="image/*"
                        capture="user"
                        onChange={handleEditPhotoChange}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => editPhotoInputRef.current?.click()}
                        className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white hover:bg-[#EAF3F8] border border-slate-200 text-[#104C78] text-[11px] font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <ImagePlus className="w-3.5 h-3.5 text-[#1C8E98]" aria-hidden="true" />
                        <span>Ganti Foto</span>
                      </button>

                      <button
                        type="button"
                        disabled={isEnrollingEditFace}
                        onClick={handleEnrollEditFaceCapture}
                        className={`min-h-[36px] px-3 py-1.5 rounded-xl text-[11px] font-extrabold inline-flex items-center gap-1.5 border transition cursor-pointer ${
                          editFaceEnrolled
                            ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                            : 'bg-[#104C78] hover:bg-[#0B3859] text-white border-[#104C78]'
                        }`}
                      >
                        <ScanFace className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {isEnrollingEditFace
                            ? 'Merekam Ulang...'
                            : editFaceEnrolled
                              ? 'Wajah Aktif'
                              : 'Rekam Ulang Wajah'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label
                    htmlFor="edit-student-name"
                    className="block text-xs font-extrabold text-[#104C78]"
                  >
                    Nama Lengkap Siswa
                  </label>
                  <input
                    id="edit-student-name"
                    type="text"
                    required
                    value={editStudentName}
                    onChange={(e) => setEditStudentName(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#104C78] focus:bg-white text-xs font-semibold focus-visible:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="edit-student-birthdate"
                    className="block text-xs font-extrabold text-[#104C78]"
                  >
                    Tanggal Lahir
                  </label>
                  <input
                    id="edit-student-birthdate"
                    type="date"
                    required
                    value={editStudentBirthDate}
                    onChange={(e) => setEditStudentBirthDate(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#104C78] focus:bg-white text-xs font-semibold focus-visible:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label
                    htmlFor="edit-student-position"
                    className="block text-xs font-extrabold text-[#104C78]"
                  >
                    Posisi Bermain
                  </label>
                  <select
                    id="edit-student-position"
                    value={editStudentPosition}
                    onChange={(e) => setEditStudentPosition(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs font-semibold cursor-pointer focus-visible:outline-none"
                  >
                    <option value="Ala / Flank">Ala / Flank</option>
                    <option value="Anchor / Bertahan">Anchor / Bertahan</option>
                    <option value="Pivot">Pivot</option>
                    <option value="Kiper">Kiper</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="edit-student-jersey"
                    className="block text-xs font-extrabold text-[#104C78]"
                  >
                    Nomor Punggung
                  </label>
                  <input
                    id="edit-student-jersey"
                    type="text"
                    required
                    value={editStudentJersey}
                    onChange={(e) => setEditStudentJersey(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#104C78] focus:bg-white text-xs font-semibold focus-visible:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="edit-student-parent-email"
                  className="block text-xs font-extrabold text-[#104C78]"
                >
                  Email Google Wali Siswa
                </label>
                <input
                  id="edit-student-parent-email"
                  type="email"
                  required
                  value={editStudentParentEmail}
                  onChange={(e) => setEditStudentParentEmail(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#104C78] focus:bg-white text-xs font-semibold focus-visible:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setEditModalStudent(null)}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-extrabold transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#104C78] hover:bg-[#0B3859] text-white text-xs font-extrabold transition cursor-pointer"
                >
                  Simpan Perubahan Siswa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL ISI NILAI RAPOR & EVALUASI BULANAN */}
      {evalModalStudent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-eval-student-title"
          onClick={() => setEvalModalStudent(null)}
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 p-6 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2
                  id="modal-eval-student-title"
                  className="text-base font-extrabold text-[#104C78]"
                >
                  Rapor &amp; Evaluasi Bulanan
                </h2>
                <p className="text-xs text-slate-500">
                  #{evalModalStudent.jerseyNumber} • {evalModalStudent.fullName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEvalModalStudent(null)}
                aria-label="Tutup form rapor dan evaluasi"
                className="w-9 h-9 rounded-xl border border-slate-200 text-slate-500 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveEvaluation} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label
                    htmlFor="score-control"
                    className="block text-xs font-extrabold text-[#104C78]"
                  >
                    Kontrol Bola (0-100)
                  </label>
                  <input
                    id="score-control"
                    type="number"
                    min={0}
                    max={100}
                    value={scoreControl}
                    onChange={(e) => setScoreControl(Number(e.target.value))}
                    className="w-full min-h-[42px] px-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="score-passing"
                    className="block text-xs font-extrabold text-[#104C78]"
                  >
                    Akurasi Umpan (0-100)
                  </label>
                  <input
                    id="score-passing"
                    type="number"
                    min={0}
                    max={100}
                    value={scorePassing}
                    onChange={(e) => setScorePassing(Number(e.target.value))}
                    className="w-full min-h-[42px] px-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="score-finishing"
                    className="block text-xs font-extrabold text-[#104C78]"
                  >
                    Penyelesaian Akhir (0-100)
                  </label>
                  <input
                    id="score-finishing"
                    type="number"
                    min={0}
                    max={100}
                    value={scoreFinishing}
                    onChange={(e) => setScoreFinishing(Number(e.target.value))}
                    className="w-full min-h-[42px] px-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="score-stamina"
                    className="block text-xs font-extrabold text-[#104C78]"
                  >
                    Ketahanan Fisik (0-100)
                  </label>
                  <input
                    id="score-stamina"
                    type="number"
                    min={0}
                    max={100}
                    value={scoreStamina}
                    onChange={(e) => setScoreStamina(Number(e.target.value))}
                    className="w-full min-h-[42px] px-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs font-bold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="score-discipline"
                  className="block text-xs font-extrabold text-[#104C78]"
                >
                  Disiplin &amp; Komunikasi Tim (0-100)
                </label>
                <input
                  id="score-discipline"
                  type="number"
                  min={0}
                  max={100}
                  value={scoreDiscipline}
                  onChange={(e) => setScoreDiscipline(Number(e.target.value))}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs font-bold"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="monthly-eval-notes"
                  className="block text-xs font-extrabold text-[#104C78]"
                >
                  Catatan Evaluasi Bulanan Pelatih
                </label>
                <textarea
                  id="monthly-eval-notes"
                  rows={3}
                  required
                  value={evalNotes}
                  onChange={(e) => setEvalNotes(e.target.value)}
                  className="w-full p-3 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#104C78] focus:bg-white text-xs font-medium focus-visible:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full min-h-[44px] px-5 py-2.5 rounded-xl bg-[#104C78] hover:bg-[#0B3859] text-white text-xs font-extrabold transition cursor-pointer"
              >
                Simpan Rapor &amp; Kirim Evaluasi
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL BUAT JADWAL LATIHAN (INPUT DATE & INPUT TIME) */}
      {addScheduleOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-add-schedule-title"
          onClick={() => setAddScheduleOpen(false)}
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-white border border-slate-200 p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2
                id="modal-add-schedule-title"
                className="text-base font-extrabold text-[#104C78]"
              >
                Buat Jadwal Latihan Baru
              </h2>
              <button
                type="button"
                onClick={() => setAddScheduleOpen(false)}
                aria-label="Tutup form jadwal latihan"
                className="w-9 h-9 rounded-xl border border-slate-200 text-slate-500 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleAddSchedule} className="space-y-3.5">
              <div className="space-y-1">
                <label
                  htmlFor="coach-schedule-title"
                  className="block text-xs font-extrabold text-[#104C78]"
                >
                  Materi / Judul Sesi Latihan
                </label>
                <input
                  id="coach-schedule-title"
                  type="text"
                  required
                  value={scheduleTitle}
                  onChange={(e) => setScheduleTitle(e.target.value)}
                  placeholder="Contoh: Latihan Pressing & Transisi Bertahan"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#104C78] focus:bg-white text-xs font-semibold focus-visible:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="coach-schedule-date"
                  className="block text-xs font-extrabold text-[#104C78]"
                >
                  Tanggal Latihan
                </label>
                <input
                  id="coach-schedule-date"
                  type="date"
                  required
                  value={scheduleIsoDate}
                  onChange={(e) => setScheduleIsoDate(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#104C78] focus:bg-white text-xs font-semibold focus-visible:outline-none"
                />
                {scheduleIsoDate && (
                  <p className="text-[11px] font-semibold text-[#1C8E98]">
                    Terjadwal pada: {formatIndonesianDateLabel(scheduleIsoDate)}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label
                    htmlFor="coach-schedule-start-time"
                    className="block text-xs font-extrabold text-[#104C78]"
                  >
                    Jam Mulai
                  </label>
                  <input
                    id="coach-schedule-start-time"
                    type="time"
                    required
                    value={scheduleStartTime}
                    onChange={(e) => {
                      setScheduleStartTime(e.target.value);
                      setScheduleFormError(null);
                    }}
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#104C78] focus:bg-white text-xs font-semibold focus-visible:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="coach-schedule-end-time"
                    className="block text-xs font-extrabold text-[#104C78]"
                  >
                    Jam Selesai
                  </label>
                  <input
                    id="coach-schedule-end-time"
                    type="time"
                    required
                    value={scheduleEndTime}
                    onChange={(e) => {
                      setScheduleEndTime(e.target.value);
                      setScheduleFormError(null);
                    }}
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#104C78] focus:bg-white text-xs font-semibold focus-visible:outline-none"
                  />
                </div>
              </div>

              {scheduleFormError && (
                <p role="alert" className="text-[11px] font-bold text-red-700">
                  {scheduleFormError}
                </p>
              )}

              <div className="space-y-1">
                <label
                  htmlFor="coach-schedule-venue"
                  className="block text-xs font-extrabold text-[#104C78]"
                >
                  Lapangan / Venue
                </label>
                <input
                  id="coach-schedule-venue"
                  type="text"
                  value={scheduleVenue}
                  onChange={(e) => setScheduleVenue(e.target.value)}
                  placeholder="Golden Sport Center - Lapangan A"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#104C78] focus:bg-white text-xs font-semibold focus-visible:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full min-h-[44px] px-5 py-2.5 rounded-xl bg-[#104C78] hover:bg-[#0B3859] text-white text-xs font-extrabold transition cursor-pointer"
              >
                Terbitkan Jadwal Latihan
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}