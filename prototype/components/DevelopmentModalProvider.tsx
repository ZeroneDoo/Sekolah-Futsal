'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  ReactNode,
} from 'react';
import { X, MessageCircle, Wrench } from 'lucide-react';

interface DevelopmentModalContextValue {
  openDevModal: (featureTitle?: string) => void;
  closeDevModal: () => void;
}

const DevelopmentModalContext = createContext<DevelopmentModalContextValue | undefined>(
  undefined
);

export function useDevelopmentModal() {
  const ctx = useContext(DevelopmentModalContext);
  if (!ctx) {
    throw new Error(
      'useDevelopmentModal harus digunakan di dalam DevelopmentModalProvider'
    );
  }
  return ctx;
}

export function DevelopmentModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [featureTitle, setFeatureTitle] = useState<string>('Fitur Ini');
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const openDevModal = useCallback((title?: string) => {
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    setFeatureTitle(title?.trim() || 'Fitur Ini');
    setIsOpen(true);
  }, []);

  const closeDevModal = useCallback(() => {
    setIsOpen(false);
    requestAnimationFrame(() => {
      previousFocusRef.current?.focus();
    });
  }, []);

  // Tutup dengan tombol Escape & kunci scroll body saat modal terbuka
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeDevModal();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, closeDevModal]);

  const whatsappMessage = encodeURIComponent(
    `Halo Admin Sekolah Futsal, saya ingin bertanya mengenai akses ${featureTitle}.`
  );

  return (
    <DevelopmentModalContext.Provider value={{ openDevModal, closeDevModal }}>
      {children}

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="dev-modal-title"
          aria-describedby="dev-modal-desc"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F2942]/55"
          onClick={closeDevModal}
        >
          {/* Kontainer Modal */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl bg-white border border-[#104C78]/15 shadow-xl overflow-hidden text-[#1E293B]"
          >
            {/* Header Modal dengan Latar Identitas & Motif Diagonal */}
            <div className="relative bg-gradient-to-br from-[#EAF3F8] via-[#F2F8F9] to-white px-6 pt-6 pb-5 border-b border-[#104C78]/10 overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute bottom-0 right-0 w-24 h-14 bg-[#1C8E98]/[0.12] pointer-events-none"
                style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }}
              />

              <div className="relative z-10 flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-[#104C78] text-white flex items-center justify-center shrink-0">
                    <Wrench className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1C8E98]">
                      Informasi Sistem
                    </p>
                    <h2
                      id="dev-modal-title"
                      className="text-base sm:text-lg font-extrabold text-[#104C78] leading-snug"
                    >
                      Tahap Pengembangan
                    </h2>
                  </div>
                </div>

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={closeDevModal}
                  aria-label="Tutup pemberitahuan"
                  className="w-9 h-9 rounded-lg border border-[#104C78]/15 bg-white hover:bg-[#F2F8F9] text-[#104C78] flex items-center justify-center transition cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Isi Pesan */}
            <div className="px-6 py-5 space-y-4">
              {/* <div className="rounded-xl bg-[#F2F8F9] border border-[#104C78]/10 px-4 py-3">
                <p className="text-xs text-slate-600">Menu yang diakses:</p>
                <p className="text-sm font-extrabold text-[#104C78] mt-0.5">
                  {featureTitle}
                </p>
              </div> */}

              <p
                id="dev-modal-desc"
                className="text-xs sm:text-sm text-slate-600 leading-relaxed"
              >
                Platform <strong className="text-[#104C78]">Sekolah Futsal</strong> saat ini
                sedang dalam tahap penyempurnaan sistem dan verifikasi data akademi.
                Akses halaman ini akan dibuka bertahap setelah proses sinkronisasi
                selesai.
              </p>

              {/* Aksi Footer Modal */}
              <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={closeDevModal}
                  className="min-h-[42px] px-4 py-2 rounded-xl border border-[#104C78]/20 bg-white hover:bg-[#F2F8F9] text-[#104C78] text-xs font-extrabold transition cursor-pointer"
                >
                  Mengerti
                </button>

                {/* <a
                  href={`https://wa.me/62811117540?text=${whatsappMessage}`}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-10.5 px-4 py-2 rounded-xl bg-[#104C78] hover:bg-[#0B3859] text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Hubungi Admin</span>
                </a> */}
              </div>
            </div>
          </div>
        </div>
      )}
    </DevelopmentModalContext.Provider>
  );
}