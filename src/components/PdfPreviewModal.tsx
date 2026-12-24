import { Download, FileText, X } from 'lucide-react';
import { useEffect } from 'react';
import { PDF_URL, SCHOOL_META } from '@/src/lib/tkaUtils';

interface PdfPreviewModalProps {
  open: boolean;
  onClose: () => void;
}

export function PdfPreviewModal({ open, onClose }: PdfPreviewModalProps) {
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#083234]/65 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-panel-enter flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#BDD0CA] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#D4E2DD] px-5 py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <FileText
              className="h-5 w-5 shrink-0 text-[#0F766E]"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <h2
                id="pdf-modal-title"
                className="truncate text-sm font-semibold text-[#083234]"
              >
                Berkas Resmi DKHTKA — {SCHOOL_META.namaSekolah}
              </h2>
              <p className="truncate text-xs text-[#4A6562]">
                Sumber: {SCHOOL_META.sumber} · Dicetak {SCHOOL_META.dicetak}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <a
              href={PDF_URL}
              download="DKHTKA_SMKN1_TEGALSARI_2026.pdf"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#115E59]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Unduh PDF</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup pratinjau PDF"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D4E2DD] text-[#4A6562] transition-colors hover:bg-[#F3F8F6] hover:text-[#083234]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="flex-1 bg-[#E2E8F0]">
          <iframe
            src={PDF_URL}
            title="Pratinjau Dokumen Resmi DKHTKA SMKN 1 Tegalsari 2026"
            className="h-full w-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
