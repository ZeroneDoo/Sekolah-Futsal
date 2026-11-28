export interface MatchSchedule {
  id: string;
  stage: string;
  time: string;
  homeTeam: string;
  awayTeam: string;
  score?: string;
  status: 'Selesai' | 'Live' | 'Mendatang';
}

export interface GroupStanding {
  pos: number;
  team: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gd: string;
  points: number;
}

export interface TournamentEvent {
  id: string;
  title: string;
  organizer: string;
  date: string;
  location: string;
  category: string;
  genderType: 'Putra' | 'Putri' | 'Campuran';
  status: 'Sedang Berlangsung' | 'Akan Datang' | 'Selesai';
  quotaLabel: string;
  fee: string;
  isFeatured?: boolean;
  isWomenEvent?: boolean;
  logoUrl: string;
  banner: string;
  description: string;
  schedules: MatchSchedule[];
  standings: GroupStanding[];
}

export interface ClubItem {
  id: string;
  name: string;
  city: string;
  category: string;
  schedule: string;
  classInfo: string;
  badgeColor: string;
  isWomenTeam?: boolean;
  logoUrl?: string;
  filterTag: 'Pemenang Terbaru' | 'Baru Ditambahkan';
  tournamentName: string;
  tournamentLogo: string;
  achievementLabel: string;
}

export interface PlayerDirectoryItem {
  id: string;
  name: string;
  photoUrl?: string;
  clubName: string;
  clubLogoUrl?: string;
  position: string;
  ageLabel: string;
  filterTag: 'Baru Ditambahkan';
}

export interface EventItem {
  id: string;
  title: string;
  subtitle?: string;
  category: string;
  status: 'Sedang Berlangsung' | 'Segera Hadir' |  'Masa Pendaftaran';
  date: string;
  location: string;
  mapsUrl?: string;
  logoUrl?: string;
  bannerUrl?: string;
  externalUrl?: string;
  isPlaceholder?: boolean;
}

export interface HeroGalleryItem {
  id: string;
  club: string;
  activity: string;
  imageUrl: string;
  captionPosition: 'top' | 'bottom';
}

export const HERO_GALLERY_ITEMS: HeroGalleryItem[] = [
  {
    id: 'hg1',
    club: 'Senjakala FS U10',
    activity: 'Liga Akademi Pekan 4',
    imageUrl: '/assets/img/hero/hero1.png',
    captionPosition: 'top',
  },
  {
    id: 'hg2',
    club: 'Liga AAFI Depok',
    activity: 'Skuad Utama U-16',
    imageUrl: '/assets/img/hero/hero2.jpg',
    captionPosition: 'bottom',
  },
  {
    id: 'hg3',
    club: 'Elang Putih FC',
    activity: 'Uji Coba Pra-Musim',
    imageUrl: '/assets/img/hero/hero3.jpg',
    captionPosition: 'bottom',
  },
  {
    id: 'hg4',
    club: 'Tera Helix FS',
    activity: 'Friendly Match Putri',
    imageUrl: '/assets/img/hero/hero4.png',
    captionPosition: 'top',
  },
  {
    id: 'hg5',
    club: 'Senjakala FS U16',
    activity: 'Sesi Taktik & Finishing',
    imageUrl: '/assets/img/hero/hero1.png',
    captionPosition: 'top',
  },
  {
    id: 'hg6',
    club: 'Satria Nusantara',
    activity: 'Turnamen Regional',
    imageUrl: '/assets/img/hero/hero2.jpg',
    captionPosition: 'bottom',
  },
  {
    id: 'hg7',
    club: 'Satria Nusantara',
    activity: 'Turnamen Regional',
    imageUrl: '/assets/img/hero/hero3.jpg',
    captionPosition: 'bottom',
  },
  {
    id: 'hg8',
    club: 'Satria Nusantara',
    activity: 'Turnamen Regional',
    imageUrl: '/assets/img/hero/hero4.png',
    captionPosition: 'bottom',
  },
  {
    id: 'hg9',
    club: 'Senjakala FS U16',
    activity: 'Sesi Taktik & Finishing',
    imageUrl: '/assets/img/hero/hero1.png',
    captionPosition: 'top',
  },
  {
    id: 'hg10',
    club: 'Satria Nusantara',
    activity: 'Turnamen Regional',
    imageUrl: '/assets/img/hero/hero2.jpg',
    captionPosition: 'bottom',
  },
  {
    id: 'hg11',
    club: 'Satria Nusantara',
    activity: 'Turnamen Regional',
    imageUrl: '/assets/img/hero/hero3.jpg',
    captionPosition: 'bottom',
  },
  {
    id: 'hg12',
    club: 'Satria Nusantara',
    activity: 'Turnamen Regional',
    imageUrl: '/assets/img/hero/hero4.png',
    captionPosition: 'bottom',
  },
];

export const FEATURED_EVENTS: EventItem[] = [
  {
    id: 'e1',
    title: 'ALEGO Generation Tournament Shield 2026',
    subtitle: 'OFFICIAL SEKOLAH FUTSAL',
    category: 'ALEGO',
    status: 'Masa Pendaftaran',
    bannerUrl: "",
    date: '19 - 20 Desember 2026',
    location: 'Golden Sport Center, Jl. Komjen. Pol. M. Jasin No.26, Tugu, Kec. Cimanggis, Kota Depok, Jawa Barat 16451',
    mapsUrl: 'https://share.google/GQ91qRMPoZDWph0E1',
    logoUrl: '/assets/img/events/ALEGO Generation Tournament Shield.png',
    externalUrl: 'https://forms.gle/8tMkJLfDFhrTWPuB7',
    isPlaceholder: false,
  },
  {
    id: 'e2',
    title: 'Coming Soon',
    category: 'Kategori Segera Diumumkan',
    status: 'Segera Hadir',
    date: 'Jadwal menyusul',
    location: 'Lokasi menyusul',
    logoUrl: undefined,
    isPlaceholder: true,
  },
  {
    id: 'e3',
    title: 'Coming Soon',
    category: 'Kategori Segera Diumumkan',
    status: 'Segera Hadir',
    date: 'Jadwal menyusul',
    location: 'Lokasi menyusul',
    logoUrl: undefined,
    isPlaceholder: true,
  },
  {
    id: 'e4',
    title: 'Coming Soon',
    category: 'Kategori Segera Diumumkan',
    status: 'Segera Hadir',
    date: 'Jadwal menyusul',
    location: 'Lokasi menyusul',
    logoUrl: undefined,
    isPlaceholder: true,
  },
];

export const EVENTS_LIST: TournamentEvent[] = [
  {
    id: 'ev-1',
    title: 'Sekolah Futsal Championship Series 2026',
    organizer: 'Official Sekolah Futsal',
    date: '15 - 18 Desember 2026',
    location: 'GOR Popki Cibubur, Jakarta',
    category: 'U-12, U-14, U-16 Putra',
    genderType: 'Putra',
    status: 'Sedang Berlangsung',
    quotaLabel: '32 Tim Peserta',
    fee: 'Rp 1.500.000 / Tim',
    isFeatured: true,
    logoUrl: 'https://placehold.co/160x160/104C78/FFFFFF?text=SFCS+2026',
    banner: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1000&q=80',
    description:
      'Kompetisi resmi antar-akademi futsal tingkat nasional dengan sistem fase grup dan gugur, dilengkapi pencatatan rapor statistik pemain oleh tim pemandu bakat.',
    schedules: [
      {
        id: 'm1',
        stage: 'Grup A • Pekan 2',
        time: 'Hari Ini, 14:00 WIB',
        homeTeam: 'Garuda Muda FS',
        awayTeam: 'Satria Nusantara Futsal',
        score: '3 - 2',
        status: 'Live',
      },
      {
        id: 'm2',
        stage: 'Grup A • Pekan 2',
        time: 'Hari Ini, 15:30 WIB',
        homeTeam: 'Bintang Timur Academy',
        awayTeam: 'Elang Putih FC',
        status: 'Mendatang',
      },
      {
        id: 'm3',
        stage: 'Grup A • Pekan 1',
        time: 'Kemarin, 16:00 WIB',
        homeTeam: 'Garuda Muda FS',
        awayTeam: 'Elang Putih FC',
        score: '4 - 1',
        status: 'Selesai',
      },
    ],
    standings: [
      { pos: 1, team: 'Garuda Muda FS', played: 2, won: 2, drawn: 0, lost: 0, gd: '+4', points: 6 },
      { pos: 2, team: 'Bintang Timur Academy', played: 1, won: 1, drawn: 0, lost: 0, gd: '+2', points: 3 },
      { pos: 3, team: 'Satria Nusantara Futsal', played: 2, won: 0, drawn: 0, lost: 2, gd: '-3', points: 0 },
      { pos: 4, team: 'Elang Putih FC', played: 1, won: 0, drawn: 0, lost: 1, gd: '-3', points: 0 },
    ],
  },
  {
    id: 'ev-2',
    title: 'Kartini Futsal Cup (Women Youth Tournament)',
    organizer: 'Official Sekolah Futsal',
    date: '10 - 12 Januari 2027',
    location: 'C-Tra Arena, Bandung',
    category: 'U-15 & U-18 Putri',
    genderType: 'Putri',
    status: 'Akan Datang',
    quotaLabel: 'Kuota 16 Tim (Tersisa 4 Slot)',
    fee: 'Rp 1.250.000 / Tim',
    isFeatured: false,
    isWomenEvent: true,
    logoUrl: 'https://placehold.co/160x160/9D174D/FCE7F3?text=KARTINI+CUP',
    banner: 'https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?auto=format&fit=crop&w=800&q=80',
    description:
      'Turnamen khusus pembinaan futsal putri kelompok usia U-15 dan U-18 untuk menjaring talenta muda akademi di wilayah Jawa Barat dan sekitarnya.',
    schedules: [
      {
        id: 'm4',
        stage: 'Technical Meeting',
        time: '08 Januari 2027, 13:00 WIB',
        homeTeam: 'Seluruh Manajer Tim',
        awayTeam: 'Panitia Pelaksana',
        status: 'Mendatang',
      },
    ],
    standings: [],
  },
  {
    id: 'ev-3',
    title: 'Liga Akademi Futsal Regional Jawa Timur',
    organizer: 'Official Sekolah Futsal',
    date: '22 - 24 Desember 2026',
    location: 'DBL Arena, Surabaya',
    category: 'U-10 & U-12 Putra',
    genderType: 'Putra',
    status: 'Sedang Berlangsung',
    quotaLabel: '24 Tim Peserta',
    fee: 'Rp 1.000.000 / Tim',
    isFeatured: false,
    logoUrl: 'https://placehold.co/160x160/1C8E98/FFFFFF?text=LIGA+JATIM',
    banner: 'https://images.unsplash.com/photo-1551958219-acbc608c6377?auto=format&fit=crop&w=800&q=80',
    description:
      'Kompetisi usia dini regional Jawa Timur dengan format setengah kompetisi yang berfokus pada pengembangan teknik dasar dan sportivitas.',
    schedules: [
      {
        id: 'm5',
        stage: 'Grup B • Matchday 3',
        time: 'Hari Ini, 13:30 WIB',
        homeTeam: 'Bintang Timur U-12',
        awayTeam: 'Sidoarjo Futsal School',
        score: '2 - 2',
        status: 'Live',
      },
    ],
    standings: [
      { pos: 1, team: 'Bintang Timur U-12', played: 3, won: 2, drawn: 1, lost: 0, gd: '+5', points: 7 },
      { pos: 2, team: 'Sidoarjo Futsal School', played: 3, won: 1, drawn: 2, lost: 0, gd: '+2', points: 5 },
    ],
  },
  {
    id: 'ev-4',
    title: 'National Futsal Youth Super Cup',
    organizer: 'Official Sekolah Futsal',
    date: '05 - 07 Februari 2027',
    location: 'GOR Amongrogo, Yogyakarta',
    category: 'U-18 Putra',
    genderType: 'Putra',
    status: 'Akan Datang',
    quotaLabel: 'Kuota 32 Tim (Tersisa 9 Slot)',
    fee: 'Rp 1.750.000 / Tim',
    isFeatured: false,
    logoUrl: 'https://placehold.co/160x160/1E293B/FFFFFF?text=NFY+CUP',
    banner: 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=800&q=80',
    description:
      'Turnamen pramusim U-18 berskala nasional sebagai ajang persiapan akademi sebelum memasuki kalender liga pelajar.',
    schedules: [
      {
        id: 'm6',
        stage: 'Pembukaan & Babak Penyisihan',
        time: '05 Februari 2027, 09:00 WIB',
        homeTeam: '32 Tim Terdaftar',
        awayTeam: 'Babak Grup',
        status: 'Mendatang',
      },
    ],
    standings: [],
  },
  {
    id: 'ev-5',
    title: 'Depok Youth Futsal Cup 2026',
    organizer: 'AFK Depok x Sekolah Futsal',
    date: '12 - 14 Oktober 2026',
    location: 'GOR Kartika Kostrad, Depok',
    category: 'U-14 & U-16 Putra',
    genderType: 'Putra',
    status: 'Selesai',
    quotaLabel: '24 Tim Peserta',
    fee: 'Rp 1.100.000 / Tim',
    isFeatured: false,
    logoUrl: 'https://placehold.co/160x160/104C78/7CE0E6?text=DYFC+2026',
    banner: 'https://images.unsplash.com/photo-1526232761682-d26e03ac148e?auto=format&fit=crop&w=800&q=80',
    description:
      'Turnamen tingkat kota Depok yang dimenangkan oleh Senjakala FS U-16 pada partai final melawan Garuda Muda FS.',
    schedules: [
      {
        id: 'm7',
        stage: 'Final U-16',
        time: '14 Oktober 2026, 16:00 WIB',
        homeTeam: 'Senjakala FS U-16',
        awayTeam: 'Garuda Muda FS',
        score: '4 - 3',
        status: 'Selesai',
      },
    ],
    standings: [
      { pos: 1, team: 'Senjakala FS U-16 (Juara 1)', played: 5, won: 5, drawn: 0, lost: 0, gd: '+11', points: 15 },
      { pos: 2, team: 'Garuda Muda FS (Runner-up)', played: 5, won: 4, drawn: 0, lost: 1, gd: '+7', points: 12 },
    ],
  },
];

// Rulers
export const HERO_COLLAGE_COLS = [
  [
    {
      club: 'Tera Helix FS',
      caption: 'Friendly Match Putri',
      image: 'https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?auto=format&fit=crop&w=500&q=80',
      labelTop: true,
    },
    {
      club: 'Garuda Muda FS',
      caption: 'Grand Champion AAFI',
      image: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=500&q=80',
      labelTop: false,
    },
    {
      club: 'Senjakala FS U10',
      caption: 'Liga Akademi Pekan 4',
      image: 'https://images.unsplash.com/photo-1526232761682-d26e03ac148e?auto=format&fit=crop&w=500&q=80',
      labelTop: true,
    },
  ],
  [
    {
      club: 'Liga AAFI Depok',
      caption: 'Skuad Utama U-16',
      image: 'https://images.unsplash.com/photo-1551958219-acbc608c6377?auto=format&fit=crop&w=500&q=80',
      labelTop: false,
    },
    {
      club: 'Senjakala FS U16',
      caption: 'Sesi Taktik & Finishing',
      image: 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=500&q=80',
      labelTop: true,
    },
    {
      club: 'Bintang Timur',
      caption: 'Evaluasi Rapor Bulanan',
      image: 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=500&q=80',
      labelTop: false,
    },
  ],
  [
    {
      club: 'Tera Helix FS',
      caption: 'Latihan Pekan Terakhir',
      image: 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=500&q=80',
      labelTop: false,
    },
    {
      club: 'Satria Nusantara',
      caption: 'Turnamen Regional',
      image: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=500&q=80',
      labelTop: true,
    },
    {
      club: 'Elang Putih FC',
      caption: 'Uji Coba Pra-Musim',
      image: 'https://images.unsplash.com/photo-1526232761682-d26e03ac148e?auto=format&fit=crop&w=500&q=80',
      labelTop: false,
    },
  ],
];

export const PARTNER_LOGOS = [
  { role: 'Kelas Akademi', name: 'Senjakala FS', type: 'club' },
  { role: 'Kelas Putri', name: 'Tera Helix FS', type: 'women' },
  { role: 'Anggota Resmi', name: 'AAFI Indonesia', type: 'org' },
  { role: 'Asosiasi Kota', name: 'AFK Depok', type: 'org' },
  { role: 'Klub Mitra', name: 'Garuda Muda Academy', type: 'club' },
  { role: 'Kompetisi', name: 'Liga Futsal Pelajar', type: 'league' },
];

export const SPONSOR_LOGOS = [
  {
    id: 'sp-1',
    name: 'Specs Indonesia',
    websiteUrl: 'https://www.specs.id',
    logoUrl: 'https://placehold.co/180x64/FFFFFF/104C78?text=SPECS+ID',
  },
  {
    id: 'sp-2',
    name: 'OrtusEight',
    websiteUrl: 'https://www.ortuseight.com',
    logoUrl: 'https://placehold.co/180x64/FFFFFF/1C8E98?text=ORTUSEIGHT',
  },
  {
    id: 'sp-3',
    name: 'Pocari Sweat Sport',
    websiteUrl: 'https://www.pocarisweat.id',
    logoUrl: 'https://placehold.co/180x64/FFFFFF/104C78?text=POCARI+SWEAT',
  },
  {
    id: 'sp-4',
    name: 'Mills Sport',
    websiteUrl: 'https://www.mills.co.id',
    logoUrl: 'https://placehold.co/180x64/FFFFFF/1E293B?text=MILLS+SPORT',
  },
  {
    id: 'sp-5',
    name: 'Bank Mandiri',
    websiteUrl: 'https://www.bankmandiri.co.id',
    logoUrl: 'https://placehold.co/180x64/FFFFFF/104C78?text=MANDIRI',
  },
  {
    id: 'sp-6',
    name: 'Hydro Coco',
    websiteUrl: 'https://www.hydrococo.com',
    logoUrl: 'https://placehold.co/180x64/FFFFFF/1C8E98?text=HYDRO+COCO',
  },
];

export const TOP_CLUBS: ClubItem[] = [
  {
    id: 'c1',
    name: 'SENJAKALA FA',
    city: 'Depok',
    category: 'Putra (U-8 s/d U-18)',
    schedule: 'Selasa & Jumat',
    classInfo: '4 Kelas Aktif',
    badgeColor: '#104C78',
    isWomenTeam: false,
    logoUrl: '/assets/img/senjakala_logo.jpg', // Sesuaikan nama file logo statis Senjakala FA di public/assets/img/clubs/
    filterTag: 'Pemenang Terbaru',
    tournamentName: 'Sekolah Futsal Championship 2026',
    tournamentLogo: '/assets/img/sekolah_futsal_logo.png',
    achievementLabel: 'AKADEMI TERDAFTAR • DEPOK',
  },
  {
    id: 'c2',
    name: 'YOUR CLUB',
    city: '-',
    category: 'Segera Hadir',
    schedule: '-',
    classInfo: 'Slot Tersedia',
    badgeColor: '#104C78',
    isWomenTeam: false,
    logoUrl: "/assets/img/placeholder_club.png",
    filterTag: 'Baru Ditambahkan',
    tournamentName: 'Daftarkan Klub Anda di Sekolah Futsal',
    tournamentLogo: '/assets/img/sekolah_futsal_logo.png',
    achievementLabel: 'SLOT KLUB TERSEDIA',
  },
  {
    id: 'c3',
    name: 'YOUR CLUB',
    city: '-',
    category: 'Segera Hadir',
    schedule: '-',
    classInfo: 'Slot Tersedia',
    badgeColor: '#104C78',
    isWomenTeam: false,
    logoUrl: "/assets/img/placeholder_club.png",
    filterTag: 'Baru Ditambahkan',
    tournamentName: 'Daftarkan Klub Anda di Sekolah Futsal',
    tournamentLogo: '/assets/img/sekolah_futsal_logo.png',
    achievementLabel: 'SLOT KLUB TERSEDIA',
  },
  {
    id: 'c4',
    name: 'YOUR CLUB',
    city: '-',
    category: 'Segera Hadir',
    schedule: '-',
    classInfo: 'Slot Tersedia',
    badgeColor: '#104C78',
    isWomenTeam: false,
    logoUrl: "/assets/img/placeholder_club.png",
    filterTag: 'Baru Ditambahkan',
    tournamentName: 'Daftarkan Klub Anda di Sekolah Futsal',
    tournamentLogo: '/assets/img/placeholder_club.png',
    achievementLabel: 'SLOT KLUB TERSEDIA',
  },
  {
    id: 'c5',
    name: 'YOUR CLUB',
    city: '-',
    category: 'Segera Hadir',
    schedule: '-',
    classInfo: 'Slot Tersedia',
    badgeColor: '#104C78',
    isWomenTeam: false,
    logoUrl: "/assets/img/placeholder_club.png",
    filterTag: 'Baru Ditambahkan',
    tournamentName: 'Daftarkan Klub Anda di Sekolah Futsal',
    tournamentLogo: '/assets/img/placeholder_club.png',
    achievementLabel: 'SLOT KLUB TERSEDIA',
  },
  {
    id: 'c6',
    name: 'YOUR CLUB',
    city: '-',
    category: 'Segera Hadir',
    schedule: '-',
    classInfo: 'Slot Tersedia',
    badgeColor: '#104C78',
    isWomenTeam: false,
    logoUrl: "/assets/img/placeholder_club.png",
    filterTag: 'Baru Ditambahkan',
    tournamentName: 'Daftarkan Klub Anda di Sekolah Futsal',
    tournamentLogo: '/assets/img/placeholder_club.png',
    achievementLabel: 'SLOT KLUB TERSEDIA',
  },
  {
    id: 'c7',
    name: 'YOUR CLUB',
    city: '-',
    category: 'Segera Hadir',
    schedule: '-',
    classInfo: 'Slot Tersedia',
    badgeColor: '#104C78',
    isWomenTeam: false,
    logoUrl: "/assets/img/placeholder_club.png",
    filterTag: 'Baru Ditambahkan',
    tournamentName: 'Daftarkan Klub Anda di Sekolah Futsal',
    tournamentLogo: '/assets/img/placeholder_club.png',
    achievementLabel: 'SLOT KLUB TERSEDIA',
  },
  {
    id: 'c8',
    name: 'YOUR CLUB',
    city: '-',
    category: 'Segera Hadir',
    schedule: '-',
    classInfo: 'Slot Tersedia',
    badgeColor: '#104C78',
    isWomenTeam: false,
    logoUrl: "/assets/img/placeholder_club.png",
    filterTag: 'Baru Ditambahkan',
    tournamentName: 'Daftarkan Klub Anda di Sekolah Futsal',
    tournamentLogo: '/assets/img/placeholder_club.png',
    achievementLabel: 'SLOT KLUB TERSEDIA',
  },
];

export const TOP_PLAYERS = [
  {
    id: 'p1',
    rank: 1,
    name: 'Nadia Salsabila',
    club: 'Tera Helix FS',
    position: 'Flank',
    ageGroup: 'U-18 Putri',
    rating: '9.4',
    skills: ['Dribbling', 'Akselerasi', 'Umpan Silang'],
    image: 'https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?auto=format&fit=crop&w=400&q=80',
    isWomenTeam: true,
  },
  {
    id: 'p2',
    rank: 2,
    name: 'Rafi Pratama',
    club: 'Garuda Muda FS',
    position: 'Pivot',
    ageGroup: 'U-16 Putra',
    rating: '9.2',
    skills: ['Finishing', 'Kontrol Bola'],
    image: 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=400&q=80',
    isWomenTeam: false,
  },
  {
    id: 'p3',
    rank: 3,
    name: 'Kevin Wijaya',
    club: 'Satria Nusantara Futsal',
    position: 'Kiper',
    ageGroup: 'U-16 Putra',
    rating: '9.1',
    skills: ['Refleks Dekat', 'Distribusi Bola'],
    image: 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=400&q=80',
    isWomenTeam: false,
  },
  {
    id: 'p4',
    rank: 4,
    name: 'Dimas Saputra',
    club: 'Bintang Timur Academy',
    position: 'Anchor',
    ageGroup: 'U-14 Putra',
    rating: '8.9',
    skills: ['Visi Bermain', 'Intersep Transisi'],
    image: 'https://images.unsplash.com/photo-1526232761682-d26e03ac148e?auto=format&fit=crop&w=400&q=80',
    isWomenTeam: false,
  },
];

export const NEW_PLAYERS: PlayerDirectoryItem[] = [
  {
    id: 'np1',
    name: 'YOUR PLAYER',
    photoUrl: undefined,
    clubName: 'YOUR CLUB',
    clubLogoUrl: "/assets/img/placeholder_club.png",
    position: 'POSISI',
    ageLabel: '- THN',
    filterTag: 'Baru Ditambahkan',
  },
  {
    id: 'np2',
    name: 'YOUR PLAYER',
    photoUrl: undefined,
    clubName: 'YOUR CLUB',
    clubLogoUrl: "/assets/img/placeholder_club.png",
    position: 'POSISI',
    ageLabel: '- THN',
    filterTag: 'Baru Ditambahkan',
  },
  {
    id: 'np3',
    name: 'YOUR PLAYER',
    photoUrl: undefined,
    clubName: 'YOUR CLUB',
    clubLogoUrl: "/assets/img/placeholder_club.png",
    position: 'POSISI',
    ageLabel: '- THN',
    filterTag: 'Baru Ditambahkan',
  },
  {
    id: 'np4',
    name: 'YOUR PLAYER',
    photoUrl: undefined,
    clubName: 'YOUR CLUB',
    clubLogoUrl: "/assets/img/placeholder_club.png",
    position: 'POSISI',
    ageLabel: '- THN',
    filterTag: 'Baru Ditambahkan',
  },
  {
    id: 'np5',
    name: 'YOUR PLAYER',
    photoUrl: undefined,
    clubName: 'YOUR CLUB',
    clubLogoUrl: "/assets/img/placeholder_club.png",
    position: 'POSISI',
    ageLabel: '- THN',
    filterTag: 'Baru Ditambahkan',
  },
  {
    id: 'np6',
    name: 'YOUR PLAYER',
    photoUrl: undefined,
    clubName: 'YOUR CLUB',
    clubLogoUrl: "/assets/img/placeholder_club.png",
    position: 'POSISI',
    ageLabel: '- THN',
    filterTag: 'Baru Ditambahkan',
  },
  {
    id: 'np7',
    name: 'YOUR PLAYER',
    photoUrl: undefined,
    clubName: 'YOUR CLUB',
    clubLogoUrl: "/assets/img/placeholder_club.png",
    position: 'POSISI',
    ageLabel: '- THN',
    filterTag: 'Baru Ditambahkan',
  },
  {
    id: 'np8',
    name: 'YOUR PLAYER',
    photoUrl: undefined,
    clubName: 'YOUR CLUB',
    clubLogoUrl: "/assets/img/placeholder_club.png",
    position: 'POSISI',
    ageLabel: '- THN',
    filterTag: 'Baru Ditambahkan',
  },
  {
    id: 'np9',
    name: 'YOUR PLAYER',
    photoUrl: undefined,
    clubName: 'YOUR CLUB',
    clubLogoUrl: "/assets/img/placeholder_club.png",
    position: 'POSISI',
    ageLabel: '- THN',
    filterTag: 'Baru Ditambahkan',
  },
];