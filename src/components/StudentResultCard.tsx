import {
  AlertTriangle,
  Award,
  Check,
  CheckCircle2,
  CircleDot,
  Copy,
  Info,
  Printer,
  RotateCcw,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { RadarChart } from '@/src/components/RadarChart';
import {
  buildClipboardSummary,
  formatBirthDate,
  formatDelta,
  formatScore,
  getPredicateBreakdown,
  getStudentComparisons,
  PREDICATE_INFO,
  PREDICATE_THRESHOLDS,
  SCHOOL_META,
  SCHOOL_STATS,
  SCORE_SCALE_MAX,
  toReadableName,
} from '@/src/lib/tkaUtils';
import type { Predikat, StudentRecord } from '@/src/types/tka';

interface StudentResultCardProps {
  student: StudentRecord;
  onSearchAnother: () => void;
}

function PredicateIcon({
  predikat,
  className = 'h-3.5 w-3.5',
}: {
  predikat: Predikat;
  className?: string;
}) {
  switch (predikat) {
    case 'Istimewa':
      return <Award className={className} aria-hidden="true" />;
    case 'Baik':
      return <CheckCircle2 className={className} aria-hidden="true" />;
    case 'Memadai':
      return <CircleDot className={className} aria-hidden="true" />;
    case 'Kurang':
      return <AlertTriangle className={className} aria-hidden="true" />;
    default:
      return <Info className={className} aria-hidden="true" />;
  }
}

export function StudentResultCard({
  student,
  onSearchAnother,
}: StudentResultCardProps) {
  const [viewMode, setViewMode] = useState<'detail' | 'radar'>('detail');
  const [showSchoolAverage, setShowSchoolAverage] = useState(true);
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<
    null | 'np' | 'nisn' | 'summary'
  >(null);

  useEffect(() => {
    setExpandedKey(null);
    setCopiedField(null);
  }, [student.no]);

  const comparisons = getStudentComparisons(student);
  const hasScores = student.rataRata !== null;

  const highestSubject = hasScores
    ? [...comparisons]
        .filter((c) => c.nilai !== null)
        .sort((a, b) => (b.nilai ?? 0) - (a.nilai ?? 0))[0]
    : null;

  const overallDelta =
    student.rataRata !== null ? student.rataRata - SCHOOL_STATS.avgOverall : 0;

  async function copyText(text: string, field: 'np' | 'nisn' | 'summary') {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedField(field);
    window.setTimeout(() => {
      setCopiedField((prev) => (prev === field ? null : prev));
    }, 2000);
  }

  return (
    <section
      key={student.nomorPeserta}
      aria-label={`Hasil TKA ${student.nama}`}
      className="animate-panel-enter print-surface overflow-hidden rounded-2xl border border-[#CBDCD6] bg-white shadow-md"
    >
      {/* Print-only official institutional letterhead */}
      <div className="hidden border-b-2 border-[#0F172A] px-8 pt-6 pb-4 text-center print-only">
        <p className="text-xs font-semibold tracking-wider text-[#0F172A] uppercase">
          {SCHOOL_META.kementerian}
        </p>
        <p className="mt-0.5 text-xs font-semibold tracking-wider text-[#0F172A] uppercase">
          {SCHOOL_META.dinas}
        </p>
        <p className="mt-1 font-display text-lg font-semibold text-[#0F172A]">
          Daftar Hasil Individu Tes Kemampuan Akademik SMK Tahun 2026
        </p>
        <p className="mt-0.5 text-xs text-[#475569]">
          {SCHOOL_META.satuanPendidikan} · NPSN {SCHOOL_META.npsn} · Provinsi{' '}
          {SCHOOL_META.provinsi}
        </p>
      </div>

      {/* Student identity header */}
      <div className="result-header-surface border-b border-[#0D4F4D] px-6 py-6 sm:px-8 sm:py-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#FDE68A]">
              <span>No. Urut {student.no}</span>
              <span aria-hidden="true">·</span>
              <span>{SCHOOL_META.namaSekolah}</span>
              <span aria-hidden="true">·</span>
              <span>{formatBirthDate(student.ttl)}</span>
            </div>

            <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {toReadableName(student.nama)}
            </h2>

            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#CCFBF1]">
              <span className="inline-flex items-center gap-1.5">
                <span className="text-xs text-[#99F6E4]">No. Peserta:</span>
                <span className="font-mono text-[13px] font-medium text-white tabular-nums">
                  {student.nomorPeserta}
                </span>
                <button
                  type="button"
                  onClick={() => copyText(student.nomorPeserta, 'np')}
                  aria-label="Salin nomor peserta"
                  className="no-print inline-flex h-6 w-6 items-center justify-center rounded text-[#99F6E4] transition-colors hover:bg-white/15 hover:text-white"
                >
                  {copiedField === 'np' ? (
                    <Check className="h-3.5 w-3.5 text-[#FDE68A]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </span>

              <span className="inline-flex items-center gap-1.5">
                <span className="text-xs text-[#99F6E4]">NISN:</span>
                <span className="font-mono text-[13px] font-medium text-white tabular-nums">
                  {student.nisn}
                </span>
                <button
                  type="button"
                  onClick={() => copyText(student.nisn, 'nisn')}
                  aria-label="Salin NISN"
                  className="no-print inline-flex h-6 w-6 items-center justify-center rounded text-[#99F6E4] transition-colors hover:bg-white/15 hover:text-white"
                >
                  {copiedField === 'nisn' ? (
                    <Check className="h-3.5 w-3.5 text-[#FDE68A]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </span>
            </div>
          </div>

          <div className="no-print flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-lg bg-[#F59E0B] px-4 py-2.5 text-xs font-bold whitespace-nowrap text-[#083234] transition-colors hover:bg-[#FBBF24] focus-visible:ring-2 focus-visible:ring-[#FDE68A] focus-visible:outline-none"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cetak / Simpan PDF</span>
            </button>
            <button
              type="button"
              onClick={() => copyText(buildClipboardSummary(student), 'summary')}
              className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold whitespace-nowrap text-white transition-colors hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-[#FDE68A] focus-visible:outline-none"
            >
              {copiedField === 'summary' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#FDE68A]" aria-hidden="true" />
                  <span className="text-[#FDE68A]">Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Salin Nilai</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onSearchAnother}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/5 px-3.5 py-2.5 text-xs font-medium whitespace-nowrap text-[#CCFBF1] transition-colors hover:bg-white/15 hover:text-white focus-visible:ring-2 focus-visible:ring-[#FDE68A] focus-visible:outline-none"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cari Lain</span>
            </button>
          </div>
        </div>
      </div>

      {/* Empty score handling (e.g., Resa Monika Dewi #332) */}
      {!hasScores ? (
        <div className="px-6 py-10 sm:px-8">
          <div className="rounded-xl border border-[#D4E2DD] bg-[#F3F8F6] p-6">
            <div className="flex items-start gap-3">
              <Info
                className="mt-0.5 h-5 w-5 shrink-0 text-[#0F766E]"
                aria-hidden="true"
              />
              <div>
                <h3 className="text-base font-semibold text-[#0F172A]">
                  Nilai TKA belum tercatat pada dokumen DKHTKA
                </h3>
                <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#475569]">
                  Identitas peserta terdaftar atas nama{' '}
                  <strong className="font-semibold text-[#0F172A]">
                    {toReadableName(student.nama)}
                  </strong>{' '}
                  dengan mata pelajaran pilihan{' '}
                  <strong className="font-medium text-[#0F172A]">
                    {student.pilihan1.mapel}
                  </strong>{' '}
                  dan{' '}
                  <strong className="font-medium text-[#0F172A]">
                    {student.pilihan2.mapel}
                  </strong>
                  , namun kelima nilai TKA tertulis tanda strip (<code>-</code>)
                  pada berkas resmi tanggal {SCHOOL_META.dicetak}.
                </p>
                <p className="mt-3 text-xs text-[#64748B]">
                  Silakan hubungi bagian Kurikulum atau Tata Usaha{' '}
                  {SCHOOL_META.namaSekolah} untuk konfirmasi status keikutsertaan
                  atau pembaruan hasil susulan.
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Summary metrics strip (unboxed hairline dividers) */}
          <div className="grid grid-cols-1 divide-y divide-[#DCE8E4] border-b border-[#DCE8E4] bg-[#F3F8F6] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="px-6 py-5 sm:px-8">
              <p className="text-xs font-medium text-[#4A6562]">Rata-rata TKA</p>
              <p className="mt-1.5 font-mono text-3xl font-semibold tracking-tight text-[#083234] tabular-nums">
                {formatScore(student.rataRata)}
              </p>
              <p className="mt-1 text-xs text-[#4A6562] tabular-nums">
                {overallDelta >= 0 ? (
                  <span className="font-semibold text-[#047857]">
                    {formatDelta(overallDelta)} di atas
                  </span>
                ) : (
                  <span className="font-semibold text-[#BE123C]">
                    {formatDelta(overallDelta)} dari
                  </span>
                )}{' '}
                rata-rata sekolah ({SCHOOL_STATS.avgOverall.toFixed(2)})
              </p>
            </div>

            <div className="px-6 py-5 sm:px-8">
              <p className="text-xs font-medium text-[#4A6562]">
                Nilai Tertinggi
              </p>
              <p className="mt-1.5 font-mono text-3xl font-semibold tracking-tight text-[#B45309] tabular-nums">
                {formatScore(highestSubject?.nilai ?? null)}
              </p>
              <p
                className="mt-1 truncate text-xs text-[#4A6562]"
                title={highestSubject?.label}
              >
                {highestSubject?.label} ({highestSubject?.predikat})
              </p>
            </div>

            <div className="px-6 py-5 sm:px-8">
              <p className="text-xs font-medium text-[#4A6562]">
                Sebaran Predikat
              </p>
              <p className="mt-2 text-lg font-semibold leading-snug text-[#083234]">
                {getPredicateBreakdown(student)}
              </p>
              <p className="mt-1.5 text-xs text-[#4A6562]">
                5 dari 5 mata pelajaran tercatat lengkap
              </p>
            </div>
          </div>

          {/* Interactive view toolbar */}
          <div className="no-print flex flex-col gap-3 border-b border-[#E5EFEA] px-6 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <div
              className="inline-flex w-fit items-center gap-1 rounded-lg bg-[#E9F1EE] p-1"
              role="tablist"
              aria-label="Mode tampilan nilai"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'detail'}
                onClick={() => setViewMode('detail')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  viewMode === 'detail'
                    ? 'bg-white text-[#083234] shadow-sm'
                    : 'text-[#4A6562] hover:text-[#083234]'
                }`}
              >
                Rincian Nilai
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'radar'}
                onClick={() => setViewMode('radar')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  viewMode === 'radar'
                    ? 'bg-white text-[#083234] shadow-sm'
                    : 'text-[#4A6562] hover:text-[#083234]'
                }`}
              >
                Grafik Profil
              </button>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#4A6562] select-none">
              <input
                type="checkbox"
                checked={showSchoolAverage}
                onChange={(e) => setShowSchoolAverage(e.target.checked)}
                className="h-4 w-4 rounded border-[#CBDCD6] text-[#0F766E] accent-[#0F766E]"
              />
              <span>Tampilkan pembanding rata-rata</span>
            </label>
          </div>

          {/* Content area */}
          <div className="px-6 py-6 sm:px-8 sm:py-7">
            <div className={viewMode === 'radar' ? 'hidden print:block' : 'block'}>
              <div className="mb-4 flex items-center justify-between text-xs text-[#64748B]">
                <span className="font-medium text-[#334155]">
                  Skala 0 – 800 · Klik mata pelajaran untuk rincian
                </span>
                <div className="hidden items-center gap-4 sm:flex">
                  {PREDICATE_THRESHOLDS.map((t) => (
                    <span key={t.value} className="tabular-nums">
                      {t.label} {t.title}
                    </span>
                  ))}
                </div>
              </div>

              <div className="divide-y divide-[#EBF2EF] rounded-xl border border-[#D4E2DD]">
                {comparisons.map((item, idx) => {
                  const pct =
                    item.nilai !== null
                      ? Math.min(100, Math.max(0, (item.nilai / SCORE_SCALE_MAX) * 100))
                      : 0;
                  const avgPct = Math.min(
                    100,
                    Math.max(0, (item.schoolAvg / SCORE_SCALE_MAX) * 100)
                  );
                  const delta =
                    item.nilai !== null ? item.nilai - item.schoolAvg : 0;
                  const pStyle =
                    item.predikat !== '-'
                      ? PREDICATE_INFO[item.predikat]
                      : null;
                  const isExpanded = expandedKey === item.key;

                  return (
                    <div
                      key={item.key}
                      className={`transition-colors ${
                        isExpanded
                          ? 'bg-[#F3F8F6]'
                          : 'bg-white hover:bg-[#F7FBFA]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedKey(isExpanded ? null : item.key)
                        }
                        aria-expanded={isExpanded}
                        className="w-full px-4 py-4 text-left sm:px-5"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 text-xs text-[#4A6562]">
                              <span>{item.category}</span>
                            </div>
                            <p className="mt-0.5 text-sm font-semibold text-[#0B2524] sm:text-[15px]">
                              {item.label}
                            </p>
                          </div>

                          <div className="flex items-center justify-between gap-5 sm:justify-end">
                            <span
                              className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${
                                pStyle ? pStyle.textClass : 'text-[#4A6562]'
                              }`}
                            >
                              <PredicateIcon predikat={item.predikat} />
                              <span>{item.predikat}</span>
                            </span>
                            <span className="min-w-[68px] text-right font-mono text-lg font-semibold text-[#083234] tabular-nums">
                              {formatScore(item.nilai)}
                            </span>
                          </div>
                        </div>

                        {/* Horizontal interactive bar */}
                        <div className="relative mt-3 h-2.5 w-full overflow-visible rounded-full bg-[#E6EFEC]">
                          {/* Threshold ticks */}
                          {PREDICATE_THRESHOLDS.map((t) => (
                            <span
                              key={t.value}
                              aria-hidden="true"
                              style={{
                                left: `${(t.value / SCORE_SCALE_MAX) * 100}%`,
                              }}
                              className="pointer-events-none absolute -top-0.5 -bottom-0.5 z-10 w-px bg-[#BDD0CA]"
                            />
                          ))}

                          {/* Score fill */}
                          <div
                            className="animate-bar-grow h-full rounded-full"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: pStyle
                                ? pStyle.barColor
                                : '#78908C',
                              animationDelay: `${idx * 45}ms`,
                            }}
                          />

                          {/* School/subject average marker */}
                          {showSchoolAverage && (
                            <span
                              title={`${item.subjectAvgLabel}: ${item.schoolAvg.toFixed(2)}`}
                              style={{ left: `${avgPct}%` }}
                              className="pointer-events-none absolute top-1/2 z-20 h-4 w-0.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#083234]"
                            />
                          )}
                        </div>
                      </button>

                      {isExpanded && pStyle && (
                        <div className="no-print border-t border-[#DCE8E4] px-4 py-3.5 text-xs text-[#4A6562] sm:px-5">
                          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                            <p className="max-w-xl leading-relaxed">
                              <strong className="font-semibold text-[#083234]">
                                Arti predikat {item.predikat} ({pStyle.range}):
                              </strong>{' '}
                              {pStyle.summary}
                            </p>
                            {showSchoolAverage && (
                              <p className="shrink-0 font-mono text-xs text-[#0B2524] tabular-nums">
                                {item.subjectAvgLabel}: {item.schoolAvg.toFixed(2)}{' '}
                                ({formatDelta(delta)})
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {showSchoolAverage && (
                <p className="mt-3 flex items-center gap-2 text-xs text-[#4A6562]">
                  <span
                    className="inline-block h-3 w-0.5 rounded-full bg-[#083234]"
                    aria-hidden="true"
                  />
                  <span>
                    Garis vertikal gelap menandakan rata-rata nilai peserta pada
                    mata pelajaran tersebut di {SCHOOL_META.namaSekolah}.
                  </span>
                </p>
              )}
            </div>

            {viewMode === 'radar' && (
              <div className="no-print animate-panel-enter grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <RadarChart
                    items={comparisons}
                    showSchoolAverage={showSchoolAverage}
                  />
                </div>
                <div className="lg:col-span-5">
                  <h3 className="font-display text-xl font-semibold text-[#083234]">
                    Ringkasan Profil Akademik
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4A6562]">
                    Grafik ini memetakan keseimbangan capaian di lima mata
                    pelajaran TKA terhadap rata-rata peserta di{' '}
                    {SCHOOL_META.namaSekolah}.
                  </p>

                  <dl className="mt-5 divide-y divide-[#DCE8E4] border-y border-[#DCE8E4]">
                    {comparisons.map((c) => {
                      const d = c.nilai !== null ? c.nilai - c.schoolAvg : 0;
                      return (
                        <div
                          key={c.key}
                          className="flex items-center justify-between gap-3 py-2.5 text-sm"
                        >
                          <dt className="min-w-0 truncate text-[#284744]">
                            {c.label}
                          </dt>
                          <dd className="flex shrink-0 items-center gap-3 font-mono text-[13px] tabular-nums">
                            <span className="font-semibold text-[#083234]">
                              {formatScore(c.nilai)}
                            </span>
                            {showSchoolAverage && (
                              <span
                                className={`min-w-[54px] text-right text-xs font-medium ${
                                  d >= 0
                                    ? 'text-[#047857]'
                                    : 'text-[#BE123C]'
                                }`}
                              >
                                {formatDelta(d)}
                              </span>
                            )}
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* Print-only signature footer */}
      <div className="hidden border-t border-[#CBD5E1] px-8 py-6 print-only">
        <div className="flex items-end justify-between text-xs text-[#334155]">
          <div>
            <p>Sumber data: {SCHOOL_META.sumber}</p>
            <p className="mt-0.5">
              Dicetak: {SCHOOL_META.dicetak} · Kode: {SCHOOL_META.kodeDokumen}
            </p>
          </div>
          <div className="text-right">
            <p>Kepala Satuan Pendidikan,</p>
            <p className="mt-10 font-semibold text-[#0F172A]">
              {SCHOOL_META.kepalaSekolah}
            </p>
            <p className="font-mono text-[11px] text-[#475569]">
              NIP {SCHOOL_META.nipKepalaSekolah}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
