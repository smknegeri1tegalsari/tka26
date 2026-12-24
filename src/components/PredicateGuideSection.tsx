import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ChevronDown,
  CircleDot,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  ELECTIVE_SUBJECT_SUMMARIES,
  PREDICATE_DISTRIBUTION,
  PREDICATE_INFO,
  SCHOOL_META,
  SCHOOL_STATS,
  SCORE_SCALE_MAX,
} from '@/src/lib/tkaUtils';
import type { Predikat } from '@/src/types/tka';

type ElectiveFilter = 'semua' | 'kejuruan' | 'pilihan1' | 'pilihan2';
type ElectiveSort = 'peserta' | 'rata';

function iconFor(p: Exclude<Predikat, '-'>) {
  switch (p) {
    case 'Istimewa':
      return <Award className="h-4 w-4 text-[#D97706]" aria-hidden="true" />;
    case 'Baik':
      return (
        <CheckCircle2 className="h-4 w-4 text-[#059669]" aria-hidden="true" />
      );
    case 'Memadai':
      return (
        <CircleDot className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
      );
    case 'Kurang':
      return (
        <AlertTriangle className="h-4 w-4 text-[#E11D48]" aria-hidden="true" />
      );
  }
}

export function PredicateGuideSection() {
  const [electiveFilter, setElectiveFilter] =
    useState<ElectiveFilter>('semua');
  const [electiveSort, setElectiveSort] = useState<ElectiveSort>('peserta');
  const [showAllElectives, setShowAllElectives] = useState(false);
  const [expandedMapel, setExpandedMapel] = useState<string | null>(null);

  const coreAverages = [
    {
      label: 'Bahasa Indonesia',
      avg: SCHOOL_STATS.avgBind,
      max: SCHOOL_STATS.maxBind,
      color: '#0F766E',
    },
    {
      label: 'Bahasa Inggris',
      avg: SCHOOL_STATS.avgBing,
      max: SCHOOL_STATS.maxBing,
      color: '#D97706',
    },
    {
      label: 'Matematika',
      avg: SCHOOL_STATS.avgMat,
      max: SCHOOL_STATS.maxMat,
      color: '#0284C7',
    },
  ];

  const filterCounts = useMemo(
    () => ({
      semua: ELECTIVE_SUBJECT_SUMMARIES.length,
      kejuruan: ELECTIVE_SUBJECT_SUMMARIES.filter(
        (s) => s.group === 'Kejuruan SMK'
      ).length,
      pilihan1: ELECTIVE_SUBJECT_SUMMARIES.filter((s) => s.pilihan1Count > 0)
        .length,
      pilihan2: ELECTIVE_SUBJECT_SUMMARIES.filter((s) => s.pilihan2Count > 0)
        .length,
    }),
    []
  );

  const filteredElectives = useMemo(() => {
    const base = ELECTIVE_SUBJECT_SUMMARIES.filter((s) => {
      if (electiveFilter === 'kejuruan') return s.group === 'Kejuruan SMK';
      if (electiveFilter === 'pilihan1') return s.pilihan1Count > 0;
      if (electiveFilter === 'pilihan2') return s.pilihan2Count > 0;
      return true;
    });

    const sorted = [...base].sort((a, b) => {
      if (electiveSort === 'rata') {
        if (b.avg !== a.avg) return b.avg - a.avg;
        return b.totalParticipants - a.totalParticipants;
      }
      const countA =
        electiveFilter === 'pilihan1'
          ? a.pilihan1Count
          : electiveFilter === 'pilihan2'
            ? a.pilihan2Count
            : a.totalParticipants;
      const countB =
        electiveFilter === 'pilihan1'
          ? b.pilihan1Count
          : electiveFilter === 'pilihan2'
            ? b.pilihan2Count
            : b.totalParticipants;
      if (countB !== countA) return countB - countA;
      return b.avg - a.avg;
    });

    return sorted;
  }, [electiveFilter, electiveSort]);

  const visibleElectives =
    showAllElectives || electiveFilter === 'kejuruan'
      ? filteredElectives
      : filteredElectives.slice(0, 8);

  const maxVisibleCount = useMemo(() => {
    const counts = filteredElectives.map((s) =>
      electiveFilter === 'pilihan1'
        ? s.pilihan1Count
        : electiveFilter === 'pilihan2'
          ? s.pilihan2Count
          : s.totalParticipants
    );
    return Math.max(1, ...counts);
  }, [filteredElectives, electiveFilter]);

  return (
    <div className="no-print space-y-16">
      {/* Predicate guide */}
      <section id="panduan-predikat" className="scroll-mt-24">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[#083234] sm:text-3xl">
            Panduan Kategori Predikat TKA
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#4A6562] sm:text-[15px]">
            Setiap nilai Tes Kemampuan Akademik dipetakan ke empat kategori
            capaian resmi agar siswa memahami kekuatan dan area yang perlu
            ditingkatkan.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 divide-y divide-[#DCE8E4] overflow-hidden rounded-2xl border border-[#D4E2DD] bg-white shadow-sm md:grid-cols-2 md:divide-x lg:grid-cols-4 lg:divide-y-0">
          {PREDICATE_DISTRIBUTION.map((item) => {
            const meta = PREDICATE_INFO[item.predikat];
            return (
              <div
                key={item.predikat}
                className="flex flex-col p-6 transition-colors hover:bg-[#F7FBFA]"
              >
                <div
                  className="mb-4 h-1 w-10 rounded-full"
                  style={{ backgroundColor: meta.barColor }}
                  aria-hidden="true"
                />
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#083234]">
                    {iconFor(item.predikat)}
                    <span>{item.predikat}</span>
                  </span>
                  <span className="font-mono text-xs font-medium text-[#4A6562] tabular-nums">
                    {meta.range}
                  </span>
                </div>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-[#4A6562]">
                  {meta.summary}
                </p>
                <div className="mt-5 border-t border-[#EBF2EF] pt-3">
                  <p className="font-mono text-xs font-medium text-[#284744] tabular-nums">
                    {item.count.toLocaleString('id-ID')} nilai ({item.percentage}
                    %) di sekolah
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Aggregate non-identifiable school overview + Elective subjects */}
      <section id="statistik-sekolah" className="scroll-mt-24 space-y-8">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[#083234] sm:text-3xl">
              Gambaran Umum {SCHOOL_META.namaSekolah}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4A6562] sm:text-[15px]">
              Ringkasan agregat ini bersifat umum dan menjaga privasi siswa
              dengan tidak menampilkan daftar nilai per individu di halaman
              publik.
            </p>

            <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-[#D4E2DD] pt-6">
              <div>
                <dt className="text-xs text-[#4A6562]">Total Peserta</dt>
                <dd className="mt-1 font-mono text-2xl font-semibold text-[#083234] tabular-nums">
                  {SCHOOL_STATS.totalRegistered}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#4A6562]">Nilai Tercatat</dt>
                <dd className="mt-1 font-mono text-2xl font-semibold text-[#0F766E] tabular-nums">
                  {SCHOOL_STATS.totalWithScores}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#4A6562]">Rata-rata Gabungan</dt>
                <dd className="mt-1 font-mono text-2xl font-semibold text-[#B45309] tabular-nums">
                  {SCHOOL_STATS.avgOverall.toFixed(2)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#4A6562]">Ragam Mapel Pilihan</dt>
                <dd className="mt-1 font-mono text-2xl font-semibold text-[#083234] tabular-nums">
                  {SCHOOL_STATS.totalElectiveSubjects}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-[#D4E2DD] bg-white p-6 shadow-sm sm:p-7 lg:col-span-7">
            <h3 className="text-sm font-semibold text-[#083234]">
              Rata-rata Mata Pelajaran Wajib
            </h3>
            <p className="mt-1 text-xs text-[#4A6562]">
              Dihitung dari {SCHOOL_STATS.totalWithScores} peserta dengan nilai
              lengkap pada berkas DKHTKA 2026.
            </p>

            <div className="mt-6 space-y-5">
              {coreAverages.map((row) => (
                <div key={row.label}>
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-sm font-medium text-[#0B2524]">
                      {row.label}
                    </span>
                    <span className="font-mono text-sm font-semibold text-[#083234] tabular-nums">
                      {row.avg.toFixed(2)}
                      <span className="ml-2 text-xs font-normal text-[#4A6562]">
                        (maks {row.max.toFixed(2)})
                      </span>
                    </span>
                  </div>
                  <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#E6EFEC]">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.min(100, (row.avg / SCORE_SCALE_MAX) * 100)}%`,
                        backgroundColor: row.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-7 border-t border-[#EBF2EF] pt-5">
              <p className="mb-2.5 text-xs font-medium text-[#284744]">
                Komposisi{' '}
                {SCHOOL_STATS.totalScoreEntries.toLocaleString('id-ID')}{' '}
                Predikat Sekolah
              </p>
              <div className="flex h-3 w-full overflow-hidden rounded-full bg-[#E6EFEC]">
                {PREDICATE_DISTRIBUTION.map((item) => (
                  <div
                    key={item.predikat}
                    title={`${item.predikat}: ${item.count} (${item.percentage}%)`}
                    style={{
                      width: `${Math.max(item.percentage, 0.8)}%`,
                      backgroundColor: PREDICATE_INFO[item.predikat].barColor,
                    }}
                  />
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-[#4A6562]">
                {PREDICATE_DISTRIBUTION.map((item) => (
                  <span
                    key={item.predikat}
                    className="inline-flex items-center gap-1.5 tabular-nums"
                  >
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-sm"
                      style={{
                        backgroundColor: PREDICATE_INFO[item.predikat].barColor,
                      }}
                      aria-hidden="true"
                    />
                    <span>
                      {item.predikat} {item.percentage}%
                    </span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Elective subjects breakdown */}
        <div className="overflow-hidden rounded-2xl border border-[#D4E2DD] bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-[#DCE8E4] px-6 py-5 sm:px-7 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3 className="font-display text-xl font-semibold text-[#083234]">
                Sebaran & Rata-rata Mata Pelajaran Pilihan
              </h3>
              <p className="mt-1 text-xs text-[#4A6562]">
                {SCHOOL_STATS.totalElectiveSubjects} mata pelajaran pilihan di{' '}
                {SCHOOL_META.namaSekolah} · Klik baris untuk melihat rincian
                predikat dan rentang nilai.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Filter segmented tabs */}
              <div
                className="inline-flex items-center gap-1 rounded-lg bg-[#E9F1EE] p-1"
                role="tablist"
                aria-label="Filter mata pelajaran pilihan"
              >
                {(
                  [
                    ['semua', `Semua (${filterCounts.semua})`],
                    ['kejuruan', `Kejuruan SMK (${filterCounts.kejuruan})`],
                    ['pilihan1', `Pilihan 1`],
                    ['pilihan2', `Pilihan 2`],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={electiveFilter === key}
                    onClick={() => {
                      setElectiveFilter(key);
                      setExpandedMapel(null);
                    }}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                      electiveFilter === key
                        ? 'bg-white text-[#083234] shadow-sm'
                        : 'text-[#4A6562] hover:text-[#083234]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Sort toggle */}
              <div className="inline-flex items-center gap-1 rounded-lg border border-[#D4E2DD] bg-[#F3F8F6] p-1">
                {(
                  [
                    ['peserta', 'Terbanyak'],
                    ['rata', 'Rata-rata'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setElectiveSort(key)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                      electiveSort === key
                        ? 'bg-[#0F766E] text-white'
                        : 'text-[#4A6562] hover:text-[#083234]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="divide-y divide-[#EBF2EF]">
            {visibleElectives.map((item) => {
              const displayCount =
                electiveFilter === 'pilihan1'
                  ? item.pilihan1Count
                  : electiveFilter === 'pilihan2'
                    ? item.pilihan2Count
                    : item.totalParticipants;
              const barPct =
                electiveSort === 'rata'
                  ? Math.min(100, (item.avg / SCORE_SCALE_MAX) * 100)
                  : Math.min(100, (displayCount / maxVisibleCount) * 100);
              const barColor =
                item.group === 'Kejuruan SMK' ? '#0F766E' : '#D97706';
              const isExpanded = expandedMapel === item.mapel;
              const totalPred =
                item.predikatCounts.Istimewa +
                item.predikatCounts.Baik +
                item.predikatCounts.Memadai +
                item.predikatCounts.Kurang;

              return (
                <div
                  key={item.mapel}
                  className={`transition-colors ${
                    isExpanded
                      ? 'bg-[#F3F8F6]'
                      : 'bg-white hover:bg-[#F7FBFA]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedMapel(isExpanded ? null : item.mapel)
                    }
                    aria-expanded={isExpanded}
                    className="w-full px-6 py-3.5 text-left sm:px-7"
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="text-sm font-semibold text-[#0B2524]">
                            {item.mapel}
                          </span>
                          <span className="text-xs text-[#4A6562]">
                            · {item.group}
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-5 text-xs sm:text-sm">
                        <span className="font-mono text-[#4A6562] tabular-nums">
                          {displayCount} siswa
                        </span>
                        <span className="min-w-[60px] text-right font-mono font-semibold text-[#083234] tabular-nums">
                          {item.avg.toFixed(2)}
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 text-[#64827D] transition-transform ${
                            isExpanded ? 'rotate-180 text-[#0F766E]' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </div>
                    </div>

                    <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#E6EFEC]">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${Math.max(barPct, 1.5)}%`,
                          backgroundColor: barColor,
                        }}
                      />
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="border-t border-[#DCE8E4] px-6 py-4 sm:px-7">
                      <div className="grid grid-cols-2 gap-4 text-xs sm:grid-cols-4">
                        <div>
                          <p className="text-[#4A6562]">Pilihan 1</p>
                          <p className="mt-0.5 font-mono text-sm font-semibold text-[#083234] tabular-nums">
                            {item.pilihan1Count} siswa
                          </p>
                        </div>
                        <div>
                          <p className="text-[#4A6562]">Pilihan 2</p>
                          <p className="mt-0.5 font-mono text-sm font-semibold text-[#083234] tabular-nums">
                            {item.pilihan2Count} siswa
                          </p>
                        </div>
                        <div>
                          <p className="text-[#4A6562]">Rentang Nilai</p>
                          <p className="mt-0.5 font-mono text-sm font-semibold text-[#083234] tabular-nums">
                            {item.min.toFixed(2)} – {item.max.toFixed(2)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[#4A6562]">Nilai Tercatat</p>
                          <p className="mt-0.5 font-mono text-sm font-semibold text-[#0F766E] tabular-nums">
                            {item.scoredCount} / {item.totalParticipants}
                          </p>
                        </div>
                      </div>

                      {totalPred > 0 && (
                        <div className="mt-4">
                          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#E6EFEC]">
                            {(
                              [
                                'Istimewa',
                                'Baik',
                                'Memadai',
                                'Kurang',
                              ] as const
                            ).map((pred) => {
                              const cnt = item.predikatCounts[pred];
                              if (cnt === 0) return null;
                              return (
                                <div
                                  key={pred}
                                  title={`${pred}: ${cnt}`}
                                  style={{
                                    width: `${(cnt / totalPred) * 100}%`,
                                    backgroundColor:
                                      PREDICATE_INFO[pred].barColor,
                                  }}
                                />
                              );
                            })}
                          </div>
                          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#4A6562] tabular-nums">
                            {(
                              [
                                'Istimewa',
                                'Baik',
                                'Memadai',
                                'Kurang',
                              ] as const
                            ).map((pred) => {
                              const cnt = item.predikatCounts[pred];
                              if (cnt === 0) return null;
                              return (
                                <span
                                  key={pred}
                                  className="inline-flex items-center gap-1.5"
                                >
                                  <span
                                    className="inline-block h-2 w-2 rounded-sm"
                                    style={{
                                      backgroundColor:
                                        PREDICATE_INFO[pred].barColor,
                                    }}
                                    aria-hidden="true"
                                  />
                                  <span>
                                    {pred}: {cnt} (
                                    {((cnt / totalPred) * 100).toFixed(1)}%)
                                  </span>
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-col items-center justify-between gap-3 border-t border-[#DCE8E4] bg-[#F7FBFA] px-6 py-3.5 text-xs text-[#4A6562] sm:flex-row sm:px-7">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-sm bg-[#0F766E]"
                  aria-hidden="true"
                />
                <span>Kejuruan SMK</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-sm bg-[#D97706]"
                  aria-hidden="true"
                />
                <span>Umum & Lanjutan</span>
              </span>
            </div>

            {filteredElectives.length > 8 && electiveFilter !== 'kejuruan' && (
              <button
                type="button"
                onClick={() => setShowAllElectives((prev) => !prev)}
                className="font-semibold text-[#0F766E] transition-colors hover:underline"
              >
                {showAllElectives
                  ? 'Tampilkan lebih ringkas'
                  : `Tampilkan semua ${filteredElectives.length} mata pelajaran`}
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
