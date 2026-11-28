import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { DevelopmentModalProvider } from '../components/DevelopmentModalProvider';

// Ganti dengan domain asli website Anda saat sudah live
const SITE_URL = 'https://sekolahfutsal.com';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Sekolah Futsal | Platform Akademi Futsal, Turnamen & Evaluasi Pemain',
    template: '%s | Sekolah Futsal',
  },
  description:
    'Platform modern manajemen akademi futsal, rapor evaluasi pelatih, direktori klub, dan informasi turnamen futsal resmi berbasis sistem aplikasi di Indonesia.',
  keywords: [
    'sekolah futsal',
    'sekolah putsal',
    'akademi futsal indonesia',
    'turnamen futsal',
    'daftar sekolah futsal',
    'manajemen klub futsal',
    'evaluasi pemain futsal',
    'kompetisi futsal usia dini',
  ],
  authors: [{ name: 'Sekolah Futsal Indonesia' }],
  creator: 'Sekolah Futsal Indonesia',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    url: SITE_URL,
    siteName: 'Sekolah Futsal',
    title: 'Sekolah Futsal | Platform Akademi Futsal & Turnamen Resmi',
    description:
      'Manajemen klub, rapor evaluasi pelatih, pemantauan orang tua, dan jadwal turnamen futsal resmi dalam satu platform.',
    images: [
      {
        url: '/assets/img/banner_sekolah_futsal.png', // Siapkan gambar banner 1200x630 px di public/assets/img/
        width: 1200,
        height: 630,
        alt: 'Sekolah Futsal Modern Berbasis Sistem Aplikasi',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sekolah Futsal | Platform Akademi Futsal & Turnamen Resmi',
    description:
      'Manajemen klub, rapor evaluasi pelatih, dan jadwal turnamen futsal resmi.',
    images: ['/assets/img/banner_sekolah_futsal.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="scroll-smooth">
      <body className={`${plusJakarta.className} antialiased flex flex-col min-h-screen`}>
        <DevelopmentModalProvider>
          <Navbar />
          <main className="grow">{children}</main>
          <Footer />
        </DevelopmentModalProvider>
      </body>
    </html>
  );
}
