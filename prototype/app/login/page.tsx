'use client';

import { Suspense, useState, FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  LogIn,
  AlertCircle,
} from 'lucide-react';
import { DEMO_PARENT_ACCOUNT } from '../../data/parentDashboardData';

type LoginRole = 'wali' | 'siswa' | 'mitra' | 'pelatih';

const FLOATING_INPUT_CLASS =
  'peer w-full min-h-[56px] pt-[22px] pb-1.5 rounded-xl bg-white/95 focus:bg-white border border-[#104C78]/15 text-xs sm:text-sm font-semibold text-[#1E293B] focus:border-[#104C78] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C8E98] transition-colors';

const FLOATING_LABEL_CLASS =
  'pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xs sm:text-sm font-medium text-slate-500 transition-all duration-200 ease-out peer-focus:top-2 peer-focus:translate-y-0 peer-focus:text-[11px] peer-focus:font-extrabold peer-focus:text-[#104C78] peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:translate-y-0 peer-[:not(:placeholder-shown)]:text-[11px] peer-[:not(:placeholder-shown)]:font-extrabold peer-[:not(:placeholder-shown)]:text-[#104C78]';

function resolveLoginRole(rawRole: string | null): LoginRole {
  if (rawRole === 'siswa') return 'siswa';
  if (rawRole === 'mitra' || rawRole === 'klub') return 'mitra';
  if (rawRole === 'pelatih') return 'pelatih';
  return 'wali';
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

function LoginCornerAccent() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none z-0"
    >
      <div
        className="absolute top-0 left-0 w-80 h-80 opacity-35"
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
        className="absolute top-0 right-0 w-44 h-24 bg-[#104C78]/[0.06]"
        style={{ clipPath: 'polygon(100% 0, 100% 75%, 0 0)' }}
      />
      <div
        className="absolute top-0 right-0 w-28 h-16 bg-[#1C8E98]/[0.12]"
        style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 0)' }}
      />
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

/** Panel kanan netral dengan titik samar dan logo Sekolah Futsal di tengah */
function LoginRightBrandPanel() {
  return (
    <aside
      aria-label="Identitas Visual Sekolah Futsal"
      className="hidden lg:flex lg:col-span-6 min-h-screen w-full relative overflow-hidden bg-gradient-to-br from-[#F8FAFC] via-[#F2F7FA] to-[#E6F0F5] border-l border-[#104C78]/10 items-center justify-center p-12"
    >
      {/* Tekstur titik mikro samar yang memudar lembut ke tepi */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none z-0"
      >
        <div
          className="absolute inset-0 opacity-[0.11]"
          style={{
            backgroundImage: 'radial-gradient(#104C78 1px, transparent 1px)',
            backgroundSize: '22px 22px',
            maskImage:
              'radial-gradient(circle at center, black 30%, transparent 82%)',
            WebkitMaskImage:
              'radial-gradient(circle at center, black 30%, transparent 82%)',
          }}
        />
      </div>

      {/* Fokus Utama Tengah: Logo Sekolah Futsal */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-md space-y-5">
        <Image
          src="/assets/img/sekolah_futsal_logo.png"
          alt="Logo Sekolah Futsal"
          width={340}
          height={92}
          priority
          className="w-72 xl:w-80 h-auto object-contain"
        />

        <div className="space-y-2.5">
          <div
            aria-hidden="true"
            className="mx-auto h-1 w-24 rounded-full bg-gradient-to-r from-[#104C78] to-[#1C8E98]"
          />
          <p className="text-xs font-extrabold tracking-[0.2em] text-[#104C78] uppercase">
            BERSAMA | BERPROSES | BERPRESTASI
          </p>
        </div>
      </div>
    </aside>
  );
}

function CredentialsLoginForm({ role }: { role: 'mitra' | 'pelatih' }) {
  const router = useRouter();

  const isMitra = role === 'mitra';
  const [email, setEmail] = useState(
    isMitra ? 'mitra@sekolahfutsal.id' : 'hendra.pelatih@sekolahfutsal.id'
  );
  const [password, setPassword] = useState('123456');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMessage(
        isMitra
          ? 'Masukkan alamat email resmi Mitra yang valid.'
          : 'Masukkan alamat email akun Pelatih yang valid.'
      );
      return;
    }

    if (password.trim().length < 6) {
      setErrorMessage('Kata sandi minimal terdiri dari 6 karakter.');
      return;
    }

    setErrorMessage('');
    setIsSubmitting(true);

    if (typeof window !== 'undefined') {
      if (isMitra) {
        window.localStorage.setItem(
          'sf_mitra_session',
          JSON.stringify({
            role: 'mitra',
            email: trimmedEmail,
            institutionName: 'Sekolah Futsal Indonesia',
            picName: 'Mitra Pengelola',
            loggedInAt: new Date().toISOString(),
          })
        );
      } else {
        window.localStorage.setItem(
          'sf_pelatih_session',
          JSON.stringify({
            role: 'pelatih',
            email: trimmedEmail,
            coachName: 'Coach Hendra Wijaya',
            clubName: 'Senjakala FA',
            loggedInAt: new Date().toISOString(),
          })
        );
      }
    }

    setTimeout(() => {
      setIsSubmitting(false);
      router.push(isMitra ? '/dashboard/mitra' : '/dashboard/pelatih');
    }, 250);
  };

  return (
    <section
      aria-labelledby={isMitra ? 'heading-mitra-login' : 'heading-pelatih-login'}
      className="space-y-5"
    >
      <div className="space-y-2 text-center">
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1C8E98]">
          {isMitra ? 'Portal Mitra' : 'Portal Pelatih'}
        </p>
        <h1
          id={isMitra ? 'heading-mitra-login' : 'heading-pelatih-login'}
          className="text-2xl sm:text-3xl font-extrabold text-[#104C78] tracking-tight"
        >
          {isMitra ? 'Masuk Akun Mitra' : 'Masuk Akun Pelatih'}
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          {isMitra
            ? 'Kelola klub binaan, akun pelatih, dan monitoring akademi.'
            : 'Kelola data siswa, absensi latihan, rapor, dan skuad turnamen.'}
        </p>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-3 flex items-start gap-2 text-xs text-red-800"
        >
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="relative">
          <input
            id="portal-email"
            name="portalEmail"
            type="email"
            autoComplete="username"
            placeholder=" "
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`${FLOATING_INPUT_CLASS} px-4`}
          />
          <label htmlFor="portal-email" className={FLOATING_LABEL_CLASS}>
            {isMitra ? 'Email Resmi Mitra' : 'Email Akun Pelatih'}
          </label>
        </div>

        <div className="relative">
          <input
            id="portal-password"
            name="portalPassword"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder=" "
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`${FLOATING_INPUT_CLASS} pl-4 pr-12`}
          />
          <label htmlFor="portal-password" className={FLOATING_LABEL_CLASS}>
            Kata Sandi
          </label>

          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
            className="w-11 h-11 rounded-lg text-slate-500 hover:text-[#104C78] flex items-center justify-center absolute right-1 top-1/2 -translate-y-1/2 cursor-pointer"
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Eye className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <label
            htmlFor="portal-remember"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 cursor-pointer select-none min-h-[40px]"
          >
            <input
              id="portal-remember"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 accent-[#104C78] cursor-pointer"
            />
            <span>Ingat perangkat ini</span>
          </label>

          <a
            href="https://wa.me/62811117540?text=Halo%20Admin%20Sekolah%20Futsal%2C%20saya%20membutuhkan%20bantuan%20reset%20kata%20sandi%20akun."
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[40px] inline-flex items-center text-xs font-bold text-slate-600 hover:text-[#104C78] transition"
          >
            Lupa kata sandi?
          </a>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full min-h-[48px] px-8 py-2.5 rounded-xl bg-[#104C78] hover:bg-[#0B3859] disabled:opacity-60 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
        >
          <LogIn className="w-4 h-4 text-white" aria-hidden="true" />
          <span className="text-white">
            {isSubmitting
              ? 'Memeriksa Akun...'
              : isMitra
              ? 'Masuk Portal Mitra'
              : 'Masuk Portal Pelatih'}
          </span>
        </button>
      </form>
    </section>
  );
}

function LoginSplitContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const role = resolveLoginRole(searchParams.get('role'));

  const handleGoogleParentLogin = () => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(
        'sf_parent_session',
        JSON.stringify({
          provider: 'google',
          email: DEMO_PARENT_ACCOUNT.email,
          parentName: DEMO_PARENT_ACCOUNT.parentName,
          loggedInAt: new Date().toISOString(),
        })
      );
    }

    router.push('/dashboard');
  };

  const handleGoogleStudentLogin = () => {
    const firstStudent = DEMO_PARENT_ACCOUNT.students[0];
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(
        'sf_student_session',
        JSON.stringify({
          provider: 'google',
          studentId: firstStudent?.id ?? 'stu-01',
          studentName: firstStudent?.fullName ?? 'Raka Pratama Santoso',
          email: 'raka.siswa@sekolahfutsal.com',
          loggedInAt: new Date().toISOString(),
        })
      );
    }

    router.push('/dashboard/siswa');
  };

  return (
    <div className="min-h-screen w-full bg-[#EEF6F9] text-[#1E293B] grid grid-cols-1 lg:grid-cols-12">
      {/* KOLOM KIRI: Area Autentikasi */}
      <main className="relative overflow-hidden lg:col-span-6 min-h-screen px-6 py-10 sm:px-12 lg:px-16 xl:px-24 flex flex-col justify-center bg-gradient-to-br from-[#E6F2F6] via-[#F2F8F9] to-[#E3EFF6]">
        <LoginCornerAccent />

        <div className="relative z-10 w-full max-w-sm mx-auto space-y-8">
          {/* Logo di Tengah */}
          <div className="flex justify-center">
            <Link href="/" className="inline-flex items-center">
              <Image
                src="/assets/img/sekolah_futsal_logo.png"
                alt="Logo Sekolah Futsal"
                width={176}
                height={48}
                priority
                className="h-11 sm:h-12 w-auto object-contain"
              />
            </Link>
          </div>

          {/* Portal Wali Siswa */}
          {role === 'wali' && (
            <section aria-labelledby="heading-wali-login" className="space-y-6 text-center">
              <div className="space-y-2">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1C8E98]">
                  Portal Wali Siswa
                </p>
                <h1
                  id="heading-wali-login"
                  className="text-2xl sm:text-3xl font-extrabold text-[#104C78] tracking-tight"
                >
                  Selamat Datang
                </h1>
                <p className="text-xs sm:text-sm text-slate-600">
                  Masuk dengan akun Google terdaftar untuk pantau latihan anak.
                </p>
              </div>

              <button
                type="button"
                onClick={handleGoogleParentLogin}
                className="w-full min-h-[54px] px-5 py-3 rounded-2xl bg-white hover:bg-[#F8FAFC] active:bg-[#EAF3F8] border-2 border-[#104C78]/20 hover:border-[#104C78] text-[#104C78] text-sm font-extrabold inline-flex items-center justify-center gap-3 shadow-sm transition cursor-pointer"
              >
                <GoogleBrandIcon />
                <span>Lanjutkan dengan Google</span>
              </button>
            </section>
          )}

          {/* Portal Siswa */}
          {role === 'siswa' && (
            <section aria-labelledby="heading-siswa-login" className="space-y-6 text-center">
              <div className="space-y-2">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1C8E98]">
                  Portal Siswa
                </p>
                <h1
                  id="heading-siswa-login"
                  className="text-2xl sm:text-3xl font-extrabold text-[#104C78] tracking-tight"
                >
                  Masuk Akun Siswa
                </h1>
                <p className="text-xs sm:text-sm text-slate-600">
                  Masuk dengan akun Google untuk melihat jadwal latihan, rapor teknik, dan catatan pelatih.
                </p>
              </div>

              <button
                type="button"
                onClick={handleGoogleStudentLogin}
                className="w-full min-h-[54px] px-5 py-3 rounded-2xl bg-white hover:bg-[#F8FAFC] active:bg-[#EAF3F8] border-2 border-[#104C78]/20 hover:border-[#104C78] text-[#104C78] text-sm font-extrabold inline-flex items-center justify-center gap-3 shadow-sm transition cursor-pointer"
              >
                <GoogleBrandIcon />
                <span>Lanjutkan dengan Google</span>
              </button>
            </section>
          )}

          {/* Portal Mitra & Portal Pelatih */}
          {(role === 'mitra' || role === 'pelatih') && (
            <CredentialsLoginForm role={role} />
          )}

          {/* Bantuan & Tombol Kembali ke Beranda */}
          <div className="pt-2 text-center space-y-4">
            {role === 'wali' && (
              <p className="text-xs text-slate-600">
                Belum terhubung?{' '}
                <a
                  href="https://wa.me/62811117540?text=Halo%20Admin%20Sekolah%20Futsal%2C%20mohon%20bantuan%20menghubungkan%20akun%20Gmail%20Wali%20Siswa."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-extrabold text-[#104C78] hover:text-[#1C8E98] transition"
                >
                  Hubungi Admin Klub
                </a>
              </p>
            )}

            {role === 'siswa' && (
              <p className="text-xs text-slate-600">
                Akun belum aktif?{' '}
                <a
                  href="https://wa.me/62811117540?text=Halo%20Admin%20Sekolah%20Futsal%2C%20mohon%20bantuan%20aktivasi%20akun%20Siswa."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-extrabold text-[#104C78] hover:text-[#1C8E98] transition"
                >
                  Hubungi Pelatih Klub
                </a>
              </p>
            )}

            {role === 'mitra' && (
              <p className="text-xs text-slate-600">
                Belum mendaftarkan instansi?{' '}
                <Link
                  href="/daftar?role=mitra"
                  className="font-extrabold text-[#104C78] hover:text-[#1C8E98] transition"
                >
                  Daftar Mitra Baru
                </Link>
              </p>
            )}

            {role === 'pelatih' && (
              <p className="text-xs text-slate-600">
                Akun pelatih dibuat oleh pengelola instansi melalui Portal Mitra.
              </p>
            )}

            <div>
              <Link
                href="/"
                className="min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-extrabold text-[#104C78] hover:bg-white/70 inline-flex items-center justify-center gap-1.5 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Kembali ke Beranda</span>
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* KOLOM KANAN: Latar Netral dengan Titik Samar & Logo Sekolah Futsal */}
      <LoginRightBrandPanel />
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full bg-[#EEF6F9] flex items-center justify-center text-xs font-extrabold text-[#104C78]">
          Memuat halaman masuk...
        </div>
      }
    >
      <LoginSplitContent />
    </Suspense>
  );
}