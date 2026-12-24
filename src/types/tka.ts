export type Predikat = 'Istimewa' | 'Baik' | 'Memadai' | 'Kurang' | '-';

export interface ScoreEntry {
  nilai: number | null;
  predikat: Predikat;
}

export interface ElectiveScoreEntry extends ScoreEntry {
  mapel: string;
}

export interface StudentRecord {
  no: number;
  nomorPeserta: string;
  nisn: string;
  nama: string;
  ttl: string;
  bind: ScoreEntry;
  bing: ScoreEntry;
  mat: ScoreEntry;
  pilihan1: ElectiveScoreEntry;
  pilihan2: ElectiveScoreEntry;
  rataRata: number | null;
  keterangan: string;
}

export interface SubjectComparison {
  key: 'bind' | 'bing' | 'mat' | 'pilihan1' | 'pilihan2';
  shortLabel: string;
  label: string;
  category: 'Wajib' | 'Pilihan 1' | 'Pilihan 2';
  nilai: number | null;
  predikat: Predikat;
  schoolAvg: number;
  subjectAvgLabel?: string;
}

export interface SearchMatch {
  student: StudentRecord;
  matchScore: number;
  matchKind: 'exact' | 'prefix' | 'tokens' | 'partial' | 'fuzzy';
}

export interface PredicateCount {
  predikat: Exclude<Predikat, '-'>;
  count: number;
  percentage: number;
}

export interface ElectiveSubjectSummary {
  mapel: string;
  group: 'Kejuruan SMK' | 'Umum & Lanjutan';
  totalParticipants: number;
  scoredCount: number;
  pilihan1Count: number;
  pilihan2Count: number;
  avg: number;
  min: number;
  max: number;
  predikatCounts: Record<Exclude<Predikat, '-'>, number>;
}
