import { FileText } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PdfPreviewModal } from '@/src/components/PdfPreviewModal';
import { PredicateGuideSection } from '@/src/components/PredicateGuideSection';
import { SearchPanel } from '@/src/components/SearchPanel';
import { StudentResultCard } from '@/src/components/StudentResultCard';
import { SCHOOL_META, SCHOOL_STATS } from '@/src/lib/tkaUtils';
import type { StudentRecord } from '@/src/types/tka';

export default function App() {
  const [query, setQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<StudentRecord | null>(
    null
  );
  const [isPdfOpen, setIsPdfOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleGlobalKey(e: KeyboardEvent) {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        !isPdfOpen
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [isPdfOpen]);

  function handleSelectStudent(student: StudentRecord) {
    setSelectedStudent(student);
    window.requestAnimationFrame(() => {
      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function handleSearchAnother() {
    setSelectedStudent(null);
    setQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 180);
  }

  return (
    <div className="min-h-screen bg-[#F3F7F6] text-[#0B2524]">
      {/* Strict 3-zone top bar */}
      <header className="no-print sticky top-0 z-20 border-b border-[#D4E2DD] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-5 sm:px-8">
          <a
            href="#cari-nilai"
            className="shrink-0 font-display text-base font-semibold tracking-tight whitespace-nowrap text-[#083234] sm:text-lg"
          >
            DKHTKA SMKN 1 Tegalsari
          </a>

          <nav
            className="hidden items-center gap-7 text-sm font-medium text-[#4A6562] md:flex"
            aria-label="Navigasi utama"
          >
            <a
              href="#cari-nilai"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#0F766E]"
            >
              Cari Nilai
            </a>
            <a
              href="#panduan-predikat"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#0F766E]"
            >
              Panduan Predikat
            </a>
            <a
              href="#statistik-sekolah"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#0F766E]"
            >
              Statistik Sekolah
            </a>
          </nav>

          <button
            type="button"
            onClick={() => setIsPdfOpen(true)}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#0F766E] px-4 py-2 text-xs font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#115E59] focus-visible:ring-2 focus-visible:ring-[#0D9488] focus-visible:outline-none"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Dokumen Asli</span>
          </button>
        </div>
      </header>

      {/* Rich Emerald-Teal & Warm Gold Hero Band */}
      <section
        id="cari-nilai"
        className={`no-print hero-emerald-surface scroll-mt-16 transition-all ${
          selectedStudent
            ? 'pt-9 pb-10 sm:pt-10 sm:pb-12'
            : 'pt-16 pb-20 sm:pt-24 sm:pb-24'
        }`}
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-medium tracking-wide text-[#FDE68A] sm:text-[13px]">
              {SCHOOL_META.program}
              <span aria-hidden="true"> · </span>
              {SCHOOL_META.kota}
            </p>

            <h1 className="mt-3 font-display text-[clamp(2rem,4.5vw,3.35rem)] leading-[1.12] font-semibold tracking-tight text-white [text-wrap:balance]">
              Cek Hasil TKA Kamu Cukup dengan Nama Lengkap
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#CCFBF1]/90 sm:text-base">
              Ketik nama lengkap sesuai daftar peserta untuk menampilkan seluruh
              nilai wajib dan mata pelajaran pilihan dari berkas resmi DKHTKA{' '}
              {SCHOOL_META.namaSekolah}.
            </p>
          </div>

          <div className="mx-auto mt-8 max-w-2xl">
            <SearchPanel
              query={query}
              onQueryChange={setQuery}
              onSelectStudent={handleSelectStudent}
              selectedStudent={selectedStudent}
              inputRef={searchInputRef}
            />
          </div>

          {!selectedStudent && (
            <p className="mt-6 text-center text-xs text-[#99F6E4]/85 tabular-nums">
              {SCHOOL_STATS.totalRegistered} peserta terdaftar
              <span aria-hidden="true"> · </span>
              NPSN {SCHOOL_META.npsn}
              <span aria-hidden="true"> · </span>
              Tekan{' '}
              <kbd className="rounded border border-white/25 bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-white">
                /
              </kbd>{' '}
              untuk mulai mencari
            </p>
          )}
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-5 pt-12 pb-20 sm:px-8 sm:pt-14">
        {/* Student result sheet */}
        {selectedStudent && (
          <div ref={resultRef} className="mb-16 scroll-mt-24">
            <StudentResultCard
              student={selectedStudent}
              onSearchAnother={handleSearchAnother}
            />
          </div>
        )}

        {/* Predicate guide & non-identifiable aggregate school stats */}
        <PredicateGuideSection />
      </main>

      {/* Clean official footer */}
      <footer className="no-print border-t border-[#D4E2DD] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-xs text-[#4A6562] sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div>
            <p className="font-semibold text-[#083234]">
              {SCHOOL_META.satuanPendidikan} · NPSN {SCHOOL_META.npsn}
            </p>
            <p className="mt-1">
              Sumber: {SCHOOL_META.sumber} · Dicetak {SCHOOL_META.dicetak} ·
              Kepala Sekolah: {SCHOOL_META.kepalaSekolah}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-5">
            <button
              type="button"
              onClick={() => setIsPdfOpen(true)}
              className="font-semibold whitespace-nowrap text-[#0F766E] transition-colors hover:underline"
            >
              Lihat PDF Resmi
            </button>
            <a
              href="#cari-nilai"
              className="font-medium whitespace-nowrap text-[#4A6562] transition-colors hover:text-[#083234]"
            >
              Kembali ke Atas
            </a>
          </div>
        </div>
      </footer>

      <PdfPreviewModal open={isPdfOpen} onClose={() => setIsPdfOpen(false)} />
    </div>
  );
}
