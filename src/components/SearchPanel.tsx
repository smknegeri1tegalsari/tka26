import { ArrowRight, Search, X } from 'lucide-react';
import {
  type FormEvent,
  type KeyboardEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  formatBirthDate,
  SAMPLE_SEARCH_NAMES,
  searchStudentsByName,
  toReadableName,
} from '@/src/lib/tkaUtils';
import type { SearchMatch, StudentRecord } from '@/src/types/tka';

interface SearchPanelProps {
  query: string;
  onQueryChange: (value: string) => void;
  onSelectStudent: (student: StudentRecord) => void;
  selectedStudent: StudentRecord | null;
  inputRef: React.RefObject<HTMLInputElement | null>;
}

function highlightMatch(name: string, query: string) {
  const readable = toReadableName(name);
  const trimmed = query.trim();
  if (trimmed.length < 2) return readable;

  const tokens = trimmed
    .split(/\s+/)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .filter((t) => t.length >= 2);
  if (tokens.length === 0) return readable;

  const splitRegex = new RegExp(`(${tokens.join('|')})`, 'gi');
  const lowerTokens = new Set(
    tokens.map((t) => t.toLowerCase().replace(/\\/g, ''))
  );
  const parts = readable.split(splitRegex);
  return parts.map((part, idx) =>
    lowerTokens.has(part.toLowerCase()) ? (
      <mark
        key={idx}
        className="rounded-sm bg-[#CCFBF1] px-0.5 font-semibold text-[#0F5653]"
      >
        {part}
      </mark>
    ) : (
      <span key={idx}>{part}</span>
    )
  );
}

export function SearchPanel({
  query,
  onQueryChange,
  onSelectStudent,
  selectedStudent,
  inputRef,
}: SearchPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const matches: SearchMatch[] = useMemo(
    () => searchStudentsByName(query, 8),
    [query]
  );

  useEffect(() => {
    setActiveIndex(0);
    setFeedback(null);
  }, [query]);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  function selectMatch(student: StudentRecord) {
    onQueryChange(toReadableName(student.nama));
    onSelectStudent(student);
    setIsOpen(false);
    setFeedback(null);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setFeedback('Ketik minimal 2 huruf nama lengkap kamu terlebih dahulu.');
      inputRef.current?.focus();
      return;
    }
    if (matches.length === 0) {
      setIsOpen(true);
      setFeedback(
        'Nama tidak ditemukan. Coba periksa ejaan atau ketik sebagian nama depan/belakang.'
      );
      return;
    }
    const exactMatches = matches.filter((m) => m.matchKind === 'exact');
    if (exactMatches.length === 1) {
      selectMatch(exactMatches[0].student);
      return;
    }
    if (matches.length === 1) {
      selectMatch(matches[0].student);
      return;
    }
    const chosen = matches[activeIndex] ?? matches[0];
    if (chosen) {
      selectMatch(chosen.student);
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setIsOpen(true);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (matches.length > 0) {
        setActiveIndex((prev) => (prev + 1) % matches.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (matches.length > 0) {
        setActiveIndex((prev) => (prev - 1 + matches.length) % matches.length);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  }

  function handleSampleClick(sampleName: string) {
    onQueryChange(sampleName);
    const found = searchStudentsByName(sampleName, 1)[0];
    if (found) {
      onSelectStudent(found.student);
      setIsOpen(false);
      setFeedback(null);
    }
  }

  function handleClear() {
    onQueryChange('');
    setFeedback(null);
    setIsOpen(false);
    inputRef.current?.focus();
  }

  const showDropdown = isOpen && query.trim().length >= 2;

  return (
    <div ref={containerRef} className="relative w-full">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-3 sm:flex-row sm:items-stretch"
        role="search"
        aria-label="Pencarian nilai TKA berdasarkan nama lengkap"
      >
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-[#4A6562]"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              onQueryChange(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => {
              if (query.trim().length >= 2) setIsOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Ketik nama lengkap kamu, contoh: Natasya Satu Ayuningrum"
            aria-label="Nama lengkap siswa"
            aria-expanded={showDropdown}
            aria-autocomplete="list"
            aria-controls="student-search-listbox"
            autoComplete="off"
            spellCheck={false}
            className="h-14 w-full rounded-xl border border-white/20 bg-white pr-12 pl-12 text-base text-[#0B2524] shadow-lg transition-colors placeholder:text-[#78908C] focus:border-[#F59E0B] focus:ring-4 focus:ring-[#F59E0B]/30 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Hapus pencarian"
              className="absolute top-1/2 right-3 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#4A6562] transition-colors hover:bg-[#EFF5F3] hover:text-[#0B2524] focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:outline-none"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <button
          type="submit"
          className="inline-flex h-14 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-7 text-sm font-bold whitespace-nowrap text-[#083234] shadow-lg transition-colors hover:bg-[#FBBF24] focus-visible:ring-4 focus-visible:ring-[#FDE68A]/50 focus-visible:outline-none"
        >
          <span>Lihat Nilai</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>

      {feedback && (
        <p
          role="status"
          className="mt-3 text-sm font-medium text-[#FEF08A]"
        >
          {feedback}
        </p>
      )}

      {showDropdown && (
        <div
          id="student-search-listbox"
          role="listbox"
          aria-label="Daftar siswa yang cocok"
          className="animate-panel-enter absolute right-0 left-0 z-30 mt-2 overflow-hidden rounded-xl border border-[#D4E2DD] bg-white shadow-xl"
        >
          {matches.length === 0 ? (
            <div className="px-5 py-6 text-center">
              <p className="text-sm font-semibold text-[#0B2524]">
                Tidak ada nama yang cocok dengan “{query.trim()}”
              </p>
              <p className="mt-1 text-xs text-[#4A6562]">
                Gunakan nama lengkap sesuai ijazah/rapor, atau ketik satu kata
                nama depan/belakang saja.
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between border-b border-[#E5EFEA] bg-[#F3F8F6] px-4 py-2 text-xs text-[#4A6562]">
                <span>
                  Ditemukan {matches.length}{' '}
                  {matches.length === 8 ? 'kecocokan teratas' : 'siswa'}
                </span>
                <span className="hidden sm:inline">
                  Gunakan ↑↓ lalu Enter untuk memilih
                </span>
              </div>
              <ul className="max-h-80 divide-y divide-[#EEF5F2] overflow-y-auto">
                {matches.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  const isSelected = selectedStudent?.no === item.student.no;
                  return (
                    <li
                      key={item.student.nomorPeserta}
                      role="option"
                      aria-selected={isActive || isSelected}
                    >
                      <button
                        type="button"
                        onClick={() => selectMatch(item.student)}
                        onMouseEnter={() => setActiveIndex(idx)}
                        className={`flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors ${
                          isActive
                            ? 'bg-[#ECFDF5]'
                            : 'bg-white hover:bg-[#F3F8F6]'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-sm font-semibold text-[#0B2524]">
                              {highlightMatch(item.student.nama, query)}
                            </span>
                            {item.matchKind === 'fuzzy' && (
                              <span className="shrink-0 text-xs text-[#4A6562]">
                                · Ejaan mirip
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 truncate text-xs text-[#4A6562]">
                            {formatBirthDate(item.student.ttl)}
                            <span aria-hidden="true"> · </span>
                            <span className="font-mono tabular-nums">
                              {item.student.nomorPeserta}
                            </span>
                          </p>
                        </div>
                        <span
                          className={`shrink-0 text-xs font-semibold whitespace-nowrap ${
                            isActive ? 'text-[#0F766E]' : 'text-[#78908C]'
                          }`}
                        >
                          Buka hasil →
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      )}

      {!selectedStudent && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-2 gap-y-2 text-xs text-[#CCFBF1]">
          <span className="mr-1 font-medium text-[#FDE68A]">Coba cepat:</span>
          {SAMPLE_SEARCH_NAMES.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => handleSampleClick(sample)}
              className="rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 font-medium whitespace-nowrap text-white backdrop-blur-xs transition-colors hover:border-[#FDE68A]/60 hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-[#F59E0B] focus-visible:outline-none"
            >
              {sample}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
