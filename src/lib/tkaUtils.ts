import rawStudents from '@/src/data/students.json';
import type {
  ElectiveSubjectSummary,
  Predikat,
  PredicateCount,
  SearchMatch,
  StudentRecord,
  SubjectComparison,
} from '@/src/types/tka';

export const PDF_URL =
  '/assets/aistudio/DKHTKA_K05340118_20540177_23122026163312_54b90c99.pdf';

export const SCHOOL_META = {
  kementerian: 'Kementerian Pendidikan Dasar dan Menengah',
  dinas: 'Dinas Pendidikan Kab. Banyuwangi',
  program: 'Tes Kemampuan Akademik SMK Tahun 2026',
  provinsi: '05 - Jawa Timur',
  kota: '34 - Kab. Banyuwangi',
  satuanPendidikan: '0118 - SMKN 1 Tegalsari',
  namaSekolah: 'SMKN 1 Tegalsari',
  npsn: '20540177',
  kepalaSekolah: 'Candra Suro Laksono, S.Pi',
  nipKepalaSekolah: '198409252011011011',
  sumber: 'tka.kemendikdasmen.go.id',
  dicetak: '23 Desember 2026, 16:33 WIB',
  kodeDokumen: 'K05340118',
};

export const ALL_STUDENTS: StudentRecord[] = rawStudents as StudentRecord[];

export const SCORE_SCALE_MAX = 800;

export const PREDICATE_THRESHOLDS = [
  { value: 400, label: '400', title: 'Memadai' },
  { value: 600, label: '600', title: 'Baik' },
  { value: 725, label: '725', title: 'Istimewa' },
];

export const PREDICATE_INFO: Record<
  Exclude<Predikat, '-'>,
  {
    range: string;
    summary: string;
    textClass: string;
    bgClass: string;
    barColor: string;
    dotColor: string;
  }
> = {
  Istimewa: {
    range: '≥ 725.00',
    summary:
      'Capaian akademik luar biasa dan jauh melampaui standar kompetensi lulusan.',
    textClass: 'text-[#B45309]',
    bgClass: 'bg-[#FEF3C7]',
    barColor: '#D97706',
    dotColor: '#D97706',
  },
  Baik: {
    range: '600.00 – 724.99',
    summary:
      'Penguasaan materi sangat baik, konsisten, dan siap melangkah ke jenjang berikutnya.',
    textClass: 'text-[#047857]',
    bgClass: 'bg-[#D1FAE5]',
    barColor: '#059669',
    dotColor: '#059669',
  },
  Memadai: {
    range: '400.00 – 599.99',
    summary:
      'Memenuhi standar kompetensi dasar yang diharapkan pada mata pelajaran terkait.',
    textClass: 'text-[#0369A1]',
    bgClass: 'bg-[#E0F2FE]',
    barColor: '#0284C7',
    dotColor: '#0284C7',
  },
  Kurang: {
    range: '< 400.00',
    summary:
      'Memerlukan penguatan dan pendalaman materi lebih lanjut untuk mencapai standar optimal.',
    textClass: 'text-[#BE123C]',
    bgClass: 'bg-[#FFE4E6]',
    barColor: '#E11D48',
    dotColor: '#E11D48',
  },
};

function computeMean(values: number[]): number {
  if (values.length === 0) return 0;
  return Number((values.reduce((acc, v) => acc + v, 0) / values.length).toFixed(2));
}

const KEJURUAN_SMK_SET = new Set([
  'Teknik Otomotif',
  'Akuntansi dan Keuangan Lembaga',
  'Busana',
  'Teknik Pengelasan dan Fabrikasi Logam',
  'Kuliner',
  'Teknik Jaringan Komputer dan Telekomunikasi',
]);

const validStudents = ALL_STUDENTS.filter((s) => s.rataRata !== null);

const electiveAvgMap = new Map<string, { sum: number; count: number }>();
const electiveSummaryMap = new Map<
  string,
  {
    pilihan1Count: number;
    pilihan2Count: number;
    values: number[];
    predikatCounts: Record<Exclude<Predikat, '-'>, number>;
  }
>();

for (const st of ALL_STUDENTS) {
  const choices = [
    { entry: st.pilihan1, slot: 1 as const },
    { entry: st.pilihan2, slot: 2 as const },
  ];
  for (const { entry, slot } of choices) {
    if (!entry.mapel) continue;
    const summary = electiveSummaryMap.get(entry.mapel) ?? {
      pilihan1Count: 0,
      pilihan2Count: 0,
      values: [],
      predikatCounts: { Istimewa: 0, Baik: 0, Memadai: 0, Kurang: 0 },
    };
    if (slot === 1) summary.pilihan1Count += 1;
    else summary.pilihan2Count += 1;

    if (entry.nilai !== null) {
      summary.values.push(entry.nilai);
      const prev = electiveAvgMap.get(entry.mapel) ?? { sum: 0, count: 0 };
      electiveAvgMap.set(entry.mapel, {
        sum: prev.sum + entry.nilai,
        count: prev.count + 1,
      });
    }
    if (entry.predikat !== '-') {
      summary.predikatCounts[entry.predikat] += 1;
    }
    electiveSummaryMap.set(entry.mapel, summary);
  }
}

export const SUBJECT_AVG_MAP = new Map<string, { avg: number; count: number }>();
electiveAvgMap.forEach((v, key) => {
  SUBJECT_AVG_MAP.set(key, {
    avg: Number((v.sum / v.count).toFixed(2)),
    count: v.count,
  });
});

export const ELECTIVE_SUBJECT_SUMMARIES: ElectiveSubjectSummary[] = Array.from(
  electiveSummaryMap.entries()
)
  .map(([mapel, info]) => {
    const scoredCount = info.values.length;
    const avg = scoredCount > 0 ? computeMean(info.values) : 0;
    const min = scoredCount > 0 ? Math.min(...info.values) : 0;
    const max = scoredCount > 0 ? Math.max(...info.values) : 0;
    return {
      mapel,
      group: KEJURUAN_SMK_SET.has(mapel)
        ? ('Kejuruan SMK' as const)
        : ('Umum & Lanjutan' as const),
      totalParticipants: info.pilihan1Count + info.pilihan2Count,
      scoredCount,
      pilihan1Count: info.pilihan1Count,
      pilihan2Count: info.pilihan2Count,
      avg,
      min,
      max,
      predikatCounts: info.predikatCounts,
    };
  })
  .sort((a, b) => b.totalParticipants - a.totalParticipants);

const predicateCountsRaw: Record<Exclude<Predikat, '-'>, number> = {
  Istimewa: 0,
  Baik: 0,
  Memadai: 0,
  Kurang: 0,
};
let totalScoreEntries = 0;

for (const st of validStudents) {
  for (const entry of [st.bind, st.bing, st.mat, st.pilihan1, st.pilihan2]) {
    if (entry.predikat !== '-') {
      predicateCountsRaw[entry.predikat] += 1;
      totalScoreEntries += 1;
    }
  }
}

export const PREDICATE_DISTRIBUTION: PredicateCount[] = (
  ['Istimewa', 'Baik', 'Memadai', 'Kurang'] as const
).map((predikat) => ({
  predikat,
  count: predicateCountsRaw[predikat],
  percentage:
    totalScoreEntries > 0
      ? Number(((predicateCountsRaw[predikat] / totalScoreEntries) * 100).toFixed(1))
      : 0,
}));

export const SCHOOL_STATS = {
  totalRegistered: ALL_STUDENTS.length,
  totalWithScores: validStudents.length,
  totalScoreEntries,
  totalElectiveSubjects: SUBJECT_AVG_MAP.size,
  avgBind: computeMean(
    validStudents.map((s) => s.bind.nilai).filter((v): v is number => v !== null)
  ),
  avgBing: computeMean(
    validStudents.map((s) => s.bing.nilai).filter((v): v is number => v !== null)
  ),
  avgMat: computeMean(
    validStudents.map((s) => s.mat.nilai).filter((v): v is number => v !== null)
  ),
  avgPilihan1: computeMean(
    validStudents
      .map((s) => s.pilihan1.nilai)
      .filter((v): v is number => v !== null)
  ),
  avgPilihan2: computeMean(
    validStudents
      .map((s) => s.pilihan2.nilai)
      .filter((v): v is number => v !== null)
  ),
  avgOverall: computeMean(
    validStudents.map((s) => s.rataRata).filter((v): v is number => v !== null)
  ),
  maxBind: Math.max(
    ...validStudents.map((s) => s.bind.nilai ?? 0)
  ),
  maxBing: Math.max(
    ...validStudents.map((s) => s.bing.nilai ?? 0)
  ),
  maxMat: Math.max(
    ...validStudents.map((s) => s.mat.nilai ?? 0)
  ),
  maxOverall: Math.max(
    ...validStudents.map((s) => s.rataRata ?? 0)
  ),
  studentsWithIstimewa: validStudents.filter((s) =>
    [s.bind, s.bing, s.mat, s.pilihan1, s.pilihan2].some(
      (e) => e.predikat === 'Istimewa'
    )
  ).length,
};

export function getStudentComparisons(student: StudentRecord): SubjectComparison[] {
  const p1Info = SUBJECT_AVG_MAP.get(student.pilihan1.mapel);
  const p2Info = SUBJECT_AVG_MAP.get(student.pilihan2.mapel);

  return [
    {
      key: 'bind',
      shortLabel: 'B. Indonesia',
      label: 'Bahasa Indonesia',
      category: 'Wajib',
      nilai: student.bind.nilai,
      predikat: student.bind.predikat,
      schoolAvg: SCHOOL_STATS.avgBind,
      subjectAvgLabel: 'Rata-rata sekolah',
    },
    {
      key: 'bing',
      shortLabel: 'B. Inggris',
      label: 'Bahasa Inggris',
      category: 'Wajib',
      nilai: student.bing.nilai,
      predikat: student.bing.predikat,
      schoolAvg: SCHOOL_STATS.avgBing,
      subjectAvgLabel: 'Rata-rata sekolah',
    },
    {
      key: 'mat',
      shortLabel: 'Matematika',
      label: 'Matematika',
      category: 'Wajib',
      nilai: student.mat.nilai,
      predikat: student.mat.predikat,
      schoolAvg: SCHOOL_STATS.avgMat,
      subjectAvgLabel: 'Rata-rata sekolah',
    },
    {
      key: 'pilihan1',
      shortLabel: 'Pilihan 1',
      label: student.pilihan1.mapel,
      category: 'Pilihan 1',
      nilai: student.pilihan1.nilai,
      predikat: student.pilihan1.predikat,
      schoolAvg: p1Info ? p1Info.avg : SCHOOL_STATS.avgPilihan1,
      subjectAvgLabel: p1Info
        ? `Rata-rata mapel (${p1Info.count} siswa)`
        : 'Rata-rata pilihan 1',
    },
    {
      key: 'pilihan2',
      shortLabel: 'Pilihan 2',
      label: student.pilihan2.mapel,
      category: 'Pilihan 2',
      nilai: student.pilihan2.nilai,
      predikat: student.pilihan2.predikat,
      schoolAvg: p2Info ? p2Info.avg : SCHOOL_STATS.avgPilihan2,
      subjectAvgLabel: p2Info
        ? `Rata-rata mapel (${p2Info.count} siswa)`
        : 'Rata-rata pilihan 2',
    },
  ];
}

export function normalizeName(raw: string): string {
  return raw
    .normalize('NFKC')
    .toLowerCase()
    .replace(/['’`´.]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function toReadableName(name: string): string {
  return name
    .split(/\s+/)
    .map((word) => {
      if (!word) return word;
      if (word.length <= 2 && /^[A-Z.]+$/.test(word)) return word;
      return word
        .toLowerCase()
        .replace(/(^|['-])([a-z])/g, (_, sep: string, ch: string) => sep + ch.toUpperCase());
    })
    .join(' ');
}

function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const dp: number[] = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[b.length];
}

interface IndexedStudent {
  student: StudentRecord;
  norm: string;
  compact: string;
  tokens: string[];
}

const SEARCH_INDEX: IndexedStudent[] = ALL_STUDENTS.map((student) => {
  const norm = normalizeName(student.nama);
  return {
    student,
    norm,
    compact: norm.replace(/\s+/g, ''),
    tokens: norm.split(' ').filter(Boolean),
  };
});

export function searchStudentsByName(query: string, limit = 8): SearchMatch[] {
  const normQuery = normalizeName(query);
  if (normQuery.length < 2) return [];

  const qCompact = normQuery.replace(/\s+/g, '');
  const qTokens = normQuery.split(' ').filter(Boolean);
  const results: SearchMatch[] = [];

  for (const item of SEARCH_INDEX) {
    let matchScore = 0;
    let matchKind: SearchMatch['matchKind'] = 'partial';

    if (item.norm === normQuery || item.compact === qCompact) {
      matchScore = 1000;
      matchKind = 'exact';
    } else if (item.norm.startsWith(normQuery)) {
      matchScore = 880 - Math.min(item.norm.length - normQuery.length, 40);
      matchKind = 'prefix';
    } else if (item.norm.includes(normQuery)) {
      matchScore = 760 - item.norm.indexOf(normQuery);
      matchKind = 'partial';
    } else {
      const allTokensMatched = qTokens.every((qt) =>
        item.tokens.some((st) => st.startsWith(qt) || st.includes(qt))
      );
      if (allTokensMatched) {
        const prefixHits = qTokens.filter((qt) =>
          item.tokens.some((st) => st.startsWith(qt))
        ).length;
        matchScore = 620 + prefixHits * 25;
        matchKind = 'tokens';
      } else {
        // Gentle typo tolerance per word when query is at least 4 characters
        if (normQuery.length >= 4) {
          let tokenHits = 0;
          let fuzzyPenalty = 0;
          for (const qt of qTokens) {
            if (qt.length < 2) continue;
            if (item.tokens.some((st) => st.startsWith(qt) || st.includes(qt))) {
              tokenHits += 1;
            } else {
              let bestDist = 99;
              for (const st of item.tokens) {
                const maxAllowed = qt.length >= 6 ? 2 : 1;
                if (Math.abs(st.length - qt.length) <= maxAllowed) {
                  const d = levenshteinDistance(qt, st);
                  if (d <= maxAllowed && d < bestDist) bestDist = d;
                }
              }
              if (bestDist <= 2) {
                tokenHits += 0.85;
                fuzzyPenalty += bestDist * 20;
              }
            }
          }
          if (tokenHits >= qTokens.length * 0.9 && qTokens.length > 0) {
            matchScore = 460 - fuzzyPenalty;
            matchKind = 'fuzzy';
          }
        }
      }
    }

    if (matchScore > 0) {
      results.push({ student: item.student, matchScore, matchKind });
    }
  }

  results.sort((a, b) => {
    if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
    return a.student.nama.localeCompare(b.student.nama, 'id');
  });

  return results.slice(0, limit);
}

export function formatScore(value: number | null): string {
  if (value === null || Number.isNaN(value)) return '—';
  return value.toFixed(2);
}

export function formatDelta(delta: number): string {
  const sign = delta > 0 ? '+' : '';
  return `${sign}${delta.toFixed(2)}`;
}

export function formatBirthDate(ttl: string): string {
  const parts = ttl.split(',');
  if (parts.length < 2) return ttl;
  const city = toReadableName(parts[0].trim());
  const datePart = parts.slice(1).join(',').trim();
  return `${city}, ${datePart}`;
}

export function getPredicateBreakdown(student: StudentRecord): string {
  const entries = [
    student.bind,
    student.bing,
    student.mat,
    student.pilihan1,
    student.pilihan2,
  ];
  const counts: Record<string, number> = {};
  let valid = 0;
  for (const e of entries) {
    if (e.predikat !== '-') {
      counts[e.predikat] = (counts[e.predikat] ?? 0) + 1;
      valid += 1;
    }
  }
  if (valid === 0) return 'Belum tercatat';
  const order: Exclude<Predikat, '-'>[] = [
    'Istimewa',
    'Baik',
    'Memadai',
    'Kurang',
  ];
  return order
    .filter((p) => counts[p])
    .map((p) => `${counts[p]} ${p}`)
    .join(' · ');
}

export function buildClipboardSummary(student: StudentRecord): string {
  const lines = [
    `HASIL TES KEMAMPUAN AKADEMIK (TKA) SMK 2026`,
    `${SCHOOL_META.satuanPendidikan} (NPSN ${SCHOOL_META.npsn})`,
    `----------------------------------------`,
    `Nama Lengkap   : ${student.nama}`,
    `Nomor Peserta  : ${student.nomorPeserta}`,
    `NISN           : ${student.nisn}`,
    `TTL            : ${formatBirthDate(student.ttl)}`,
    `----------------------------------------`,
    `Bahasa Indonesia : ${formatScore(student.bind.nilai)} (${student.bind.predikat})`,
    `Bahasa Inggris   : ${formatScore(student.bing.nilai)} (${student.bing.predikat})`,
    `Matematika       : ${formatScore(student.mat.nilai)} (${student.mat.predikat})`,
    `${student.pilihan1.mapel} (Pilihan 1) : ${formatScore(student.pilihan1.nilai)} (${student.pilihan1.predikat})`,
    `${student.pilihan2.mapel} (Pilihan 2) : ${formatScore(student.pilihan2.nilai)} (${student.pilihan2.predikat})`,
    `----------------------------------------`,
    `Rata-rata TKA    : ${formatScore(student.rataRata)}`,
    `Sumber: DKHTKA Kemendikdasmen (${SCHOOL_META.dicetak})`,
  ];
  return lines.join('\n');
}

export const SAMPLE_SEARCH_NAMES = [
  'Natasya Satu Ayuningrum',
  'Laga Legowo',
  'Fikriya Hanim',
  'Denmas Adryan James',
];
