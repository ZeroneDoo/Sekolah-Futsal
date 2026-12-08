export interface SkillMetric {
  key: string;
  label: string;
  previousScore: number;
  currentScore: number;
  coachNote: string;
}

export interface CoachEvaluationNote {
  id: string;
  date: string;
  sessionTopic: string;
  coachName: string;
  rating: 'Sangat Baik' | 'Baik' | 'Perlu Penguatan';
  summary: string;
  focusNext: string;
}

export interface TrainingScheduleItem {
  id: string;
  isoDate: string;
  dayLabel: string;
  dateLabel: string;
  time: string;
  title: string;
  venue: string;
  type: 'Latihan Rutin' | 'Turnamen';
}

export interface AttendanceRecord {
  id: string;
  isoDate: string;
  date: string;
  sessionName: string;
  status: 'Hadir' | 'Izin' | 'Tidak Masuk';
  note: string;
}

export interface StudentEventAnnouncement {
  id: string;
  title: string;
  logoUrl?: string;
  bannerUrl?: string;
  dateLabel: string;
  timeLabel: string;
  venue: string;
  mapsUrl?: string;
}

export interface StudentAthlete {
  id: string;
  studentCode?: string;
  birthDate?: string;
  studentEmail?: string;
  fullName: string;
  nickname: string;
  age: number;
  ageGroup: string;
  position: string;
  jerseyNumber: string;
  photoUrl: string;
  clubName: string;
  clubLogoUrl: string;
  headCoach: string;
  attendanceRate: number;
  totalSessionsMonth: number;
  attendedSessionsMonth: number;
  activeStatus: 'Aktif' | 'Pemulihan' | 'Menunggu Konfirmasi';
  heightCm: number;
  weightKg: number;
  periodLabel: string;
  skills: SkillMetric[];
  evaluations: CoachEvaluationNote[];
  schedules: TrainingScheduleItem[];
  attendanceHistory: AttendanceRecord[];
  events: StudentEventAnnouncement[];
}

export interface ParentAccountDemo {
  parentName: string;
  email: string;
  students: StudentAthlete[];
}

export interface ClubTeamOption {
  id: string;
  name: string;
  logoUrl: string;
  schedule: string;
  ageNote: string;
  coachName: string;
}

export interface ClubRegistrationOption {
  id: string;
  name: string;
  city: string;
  tagline: string;
  description: string;
  address: string;
  mapsUrl: string;
  scheduleSummary: string;
  trainingTime: string;
  ageRangeLabel: string;
  logoUrl: string;
  adminWhatsapp: string;
  facilities: string[];
  teams: ClubTeamOption[];
}

export const CLUB_REGISTRATION_OPTIONS: ClubRegistrationOption[] = [
  {
    id: 'c1',
    name: 'Senjakala FA',
    city: 'Depok',
    tagline: 'Akademi Pembinaan Teknik & Karakter Futsal Usia Dini',
    description:
      'Senjakala FA berfokus pada pembinaan dasar penguasaan bola, koordinasi gerak, kerja sama tim, serta pemantauan rapor perkembangan berkala untuk anak usia 8 hingga 18 tahun.',
    address: 'Golden Sport Center, Jl. Komjen. Pol. M. Jasin, Kelapa Dua, Depok',
    mapsUrl: 'https://share.google/GQ91qRMPoZDWph0E1',
    scheduleSummary: 'Selasa & Jumat',
    trainingTime: '16.00 - 18.00 WIB',
    ageRangeLabel: 'Usia 8 - 18 Tahun',
    logoUrl: '/assets/img/senjakala logo.jpg',
    adminWhatsapp: '62811117540',
    facilities: [
      'Lapangan standar futsal interlock',
      'Rapor evaluasi teknik tiap bulan',
      'Pendampingan turnamen resmi',
      'Rompi & peralatan latihan lengkap',
    ],
    teams: [
      {
        id: 'team-sjk-dasar',
        name: 'Tim Dasar Pemula',
        logoUrl: '/assets/img/clubs/senjakala.png',
        schedule: 'Selasa, 16.00 - 17.30 WIB',
        ageNote: 'Untuk anak usia 8 - 11 tahun',
        coachName: 'Coach Dimas Saputra',
      },
      {
        id: 'team-sjk-utama',
        name: 'Tim Utama Pengembangan',
        logoUrl: '/assets/img/clubs/senjakala.png',
        schedule: 'Jumat, 16.00 - 18.00 WIB',
        ageNote: 'Untuk anak usia 12 - 15 tahun',
        coachName: 'Coach Hendra Wijaya',
      },
      {
        id: 'team-sjk-prestasi',
        name: 'Tim Prestasi Remaja',
        logoUrl: '/assets/img/clubs/senjakala.png',
        schedule: 'Selasa & Jumat, 18.00 - 20.00 WIB',
        ageNote: 'Untuk anak usia 16 - 18 tahun',
        coachName: 'Coach Hendra Wijaya',
      },
    ],
  },
  {
    id: 'c2',
    name: 'Garuda Muda Futsal Academy',
    city: 'Jakarta Selatan',
    tagline: 'Sekolah Futsal Terstruktur dengan Kurikulum Berjenjang',
    description:
      'Garuda Muda Futsal Academy mendampingi anak berlatih dari tahap pengenalan bola hingga persiapan kompetisi antar-akademi dengan laporan kehadiran dan perkembangan yang dapat dipantau orang tua.',
    address: 'GOR Pancoran Futsal Arena, Jakarta Selatan',
    mapsUrl: 'https://share.google/GQ91qRMPoZDWph0E1',
    scheduleSummary: 'Rabu & Sabtu',
    trainingTime: '08.00 - 10.00 WIB',
    ageRangeLabel: 'Usia 8 - 18 Tahun',
    logoUrl: '/assets/img/clubs/garuda-muda.png',
    adminWhatsapp: '62811117540',
    facilities: [
      '2 lapangan indoor berstandar nasional',
      'Evaluasi fisik & teknik berkala',
      'Kelas khusus pemula',
      'Area tunggu nyaman untuk orang tua',
    ],
    teams: [
      {
        id: 'team-gm-junior',
        name: 'Skuad Junior Dasar',
        logoUrl: '/assets/img/clubs/garuda-muda.png',
        schedule: 'Sabtu, 08.00 - 09.30 WIB',
        ageNote: 'Untuk anak usia 8 - 11 tahun',
        coachName: 'Coach Dimas Saputra',
      },
      {
        id: 'team-gm-madya',
        name: 'Skuad Madya',
        logoUrl: '/assets/img/clubs/garuda-muda.png',
        schedule: 'Rabu & Sabtu, 16.00 - 18.00 WIB',
        ageNote: 'Untuk anak usia 12 - 16 tahun',
        coachName: 'Coach Hendra Wijaya',
      },
    ],
  },
];

export const REGISTERED_STUDENTS_STORAGE_KEY = 'sf_registered_students';
const registeredStudentListeners = new Set<() => void>();

export function notifyRegisteredStudentsChange(): void {
  registeredStudentListeners.forEach((listener) => listener());
}

export function subscribeRegisteredStudents(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  registeredStudentListeners.add(callback);
  window.addEventListener('storage', callback);
  return () => {
    registeredStudentListeners.delete(callback);
    window.removeEventListener('storage', callback);
  };
}

export function getRegisteredStudentsSnapshot(): string {
  if (typeof window === 'undefined') return '[]';
  try {
    return window.localStorage.getItem(REGISTERED_STUDENTS_STORAGE_KEY) ?? '[]';
  } catch {
    return '[]';
  }
}

export function getRegisteredStudentsServerSnapshot(): string {
  return '[]';
}

/** Menghitung umur dalam tahun murni dari tanggal lahir */
export function calculateAgeFromBirthDate(birthDateIso: string): {
  age: number;
  isValidRange: boolean;
} {
  const birth = new Date(birthDateIso);
  if (Number.isNaN(birth.getTime())) {
    return { age: 0, isValidRange: false };
  }

  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age -= 1;
  }

  return {
    age,
    isValidRange: age >= 5 && age <= 21,
  };
}

export function getStoredRegisteredStudents(): StudentAthlete[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(REGISTERED_STUDENTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveRegisteredStudent(newStudent: StudentAthlete): void {
  if (typeof window === 'undefined') return;
  const existing = getStoredRegisteredStudents();
  window.localStorage.setItem(
    REGISTERED_STUDENTS_STORAGE_KEY,
    JSON.stringify([newStudent, ...existing])
  );
  notifyRegisteredStudentsChange();
}

/** Mencocokkan login siswa menggunakan Kode ID Siswa + Tanggal Lahir (anti-bentrok) */
export function findStudentForLogin(
  studentCodeInput: string,
  birthDateInput: string
): StudentAthlete | null {
  const normalizedCode = studentCodeInput.trim().toUpperCase();
  const normalizedBirth = birthDateInput.trim();
  if (!normalizedCode || !normalizedBirth) return null;

  const allStudents = [
    ...getStoredRegisteredStudents(),
    ...DEMO_PARENT_ACCOUNT.students,
  ];

  return (
    allStudents.find(
      (s) =>
        (s.studentCode ?? '').toUpperCase() === normalizedCode &&
        (s.birthDate ?? '') === normalizedBirth
    ) ?? null
  );
}

export const DEMO_PARENT_ACCOUNT: ParentAccountDemo = {
  parentName: 'Budi Santoso',
  email: 'wali.raka@sekolahfutsal.com',
  students: [
    {
      id: 'stu-01',
      studentCode: 'SF-010',
      birthDate: '2014-05-14',
      studentEmail: 'raka.pratama@gmail.com',
      fullName: 'Raka Pratama Santoso',
      nickname: 'Raka',
      age: 12,
      ageGroup: '12 Tahun',
      position: 'Ala / Flank',
      jerseyNumber: '10',
      photoUrl: '',
      clubName: 'Garuda Muda Futsal Academy',
      clubLogoUrl: '/assets/img/clubs/garuda-muda.png',
      headCoach: 'Coach Hendra Wijaya',
      attendanceRate: 88,
      totalSessionsMonth: 8,
      attendedSessionsMonth: 7,
      activeStatus: 'Aktif',
      heightCm: 148,
      weightKg: 39,
      periodLabel: 'Periode Nov - Des 2026',
      skills: [
        {
          key: 'ball-mastery',
          label: 'Kontrol Bola & Sentuhan Pertama',
          previousScore: 76,
          currentScore: 86,
          coachNote: 'Kontrol telapak kaki lebih tenang saat menerima umpan keras.',
        },
        {
          key: 'passing',
          label: 'Akurasi Umpan & Visi Bermain',
          previousScore: 74,
          currentScore: 81,
          coachNote: 'Aktif melakukan umpan satu-dua di area tengah.',
        },
        {
          key: 'finishing',
          label: 'Penyelesaian Akhir (Shooting)',
          previousScore: 68,
          currentScore: 74,
          coachNote: 'Tendangan kaki kanan akurat, kaki kiri perlu dilatih.',
        },
        {
          key: 'stamina',
          label: 'Ketahanan Fisik & Kelincahan',
          previousScore: 78,
          currentScore: 85,
          coachNote: 'Kecepatan transisi stabil hingga akhir sesi.',
        },
        {
          key: 'teamwork',
          label: 'Disiplin & Komunikasi Tim',
          previousScore: 82,
          currentScore: 89,
          coachNote: 'Hadir tepat waktu dan aktif berkomunikasi dengan tim.',
        },
      ],
      evaluations: [
        {
          id: 'ev-101',
          date: '05 Des 2026',
          sessionTopic: 'Transisi Serangan Cepat 3v2',
          coachName: 'Coach Hendra Wijaya',
          rating: 'Sangat Baik',
          summary: 'Mampu menjaga lebar lapangan dan melepas umpan tarik akurat.',
          focusNext: 'Pengambilan keputusan saat ditekan dua pemain lawan.',
        },
      ],
      schedules: [
        {
          id: 'sch-01',
          isoDate: '2026-12-12',
          dayLabel: 'Sabtu',
          dateLabel: '12 Des 2026',
          time: '08.00 - 10.00 WIB',
          title: 'Latihan Taktik Set-Piece',
          venue: 'Golden Sport Center - Lapangan A',
          type: 'Latihan Rutin',
        },
      ],
      attendanceHistory: [
        {
          id: 'att-01',
          isoDate: '2026-12-05',
          date: '05 Des 2026',
          sessionName: 'Latihan Taktik & Transisi',
          status: 'Hadir',
          note: 'Hadir tepat waktu',
        },
      ],
      events: [
        {
          id: 'evt-stu-01',
          title: 'ALEGO Generation Tournament Shield 2026',
          logoUrl: '/assets/img/event_sfcs_2026.png',
          bannerUrl: undefined,
          dateLabel: '19 - 20 Desember 2026',
          timeLabel: '08.00 WIB - Selesai',
          venue: 'Golden Sport Center, Jl. Komjen. Pol. M. Jasin',
          mapsUrl: 'https://share.google/GQ91qRMPoZDWph0E1',
        },
      ],
    },
  ],
};