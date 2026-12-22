import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { EquipmentModal, type CatalogItem } from '../components/EquipmentModal';
import { BLADES, RUBBERS } from '../utils/recommend';
import type { BladeStructure, RubberType } from '../types';

type TabKind = 'blade' | 'rubber';
type SortOption = 'default' | 'spin' | 'speed' | 'control' | 'priceAsc';

const PRICE_ORDER = {
  '입문 가성비': 0,
  '중급 밸런스': 1,
  하이엔드: 2,
} as const;

const BLADE_STRUCTURES: BladeStructure[] = [
  '단판 히노키',
  '5겹 순수 합판',
  '7겹 순수 합판',
  '이너 카본',
  '아우터 카본',
];

const RUBBER_TYPES: RubberType[] = ['하이텐션', '점착', '미점착', '핌플', '안티'];

export function CatalogPage() {
  const [tab, setTab] = useState<TabKind>('blade');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [bladeFilters, setBladeFilters] = useState<BladeStructure[]>([]);
  const [rubberFilters, setRubberFilters] = useState<RubberType[]>([]);
  const [selectedItem, setSelectedItem] = useState<CatalogItem | null>(null);

  const toggleBladeFilter = (struct: BladeStructure) => {
    setBladeFilters((prev) =>
      prev.includes(struct) ? prev.filter((s) => s !== struct) : [...prev, struct]
    );
  };

  const toggleRubberFilter = (cat: RubberType) => {
    setRubberFilters((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const filteredBlades = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = BLADES.filter((b) => {
      if (bladeFilters.length > 0 && !bladeFilters.includes(b.structure)) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.brand.toLowerCase().includes(q) ||
        b.structure.toLowerCase().includes(q) ||
        b.fiber.toLowerCase().includes(q) ||
        b.summary.toLowerCase().includes(q) ||
        b.styleTags.some((t) => t.toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'spin': return b.stats.spin - a.stats.spin;
        case 'speed': return b.stats.speed - a.stats.speed;
        case 'control': return b.stats.control - a.stats.control;
        case 'priceAsc': return PRICE_ORDER[a.priceBand] - PRICE_ORDER[b.priceBand];
        default: return 0;
      }
    });
  }, [query, bladeFilters, sortBy]);

  const filteredRubbers = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = RUBBERS.filter((r) => {
      if (rubberFilters.length > 0 && !rubberFilters.includes(r.type)) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.brand.toLowerCase().includes(q) ||
        r.type.toLowerCase().includes(q) ||
        r.pipType.toLowerCase().includes(q) ||
        r.summary.toLowerCase().includes(q) ||
        r.styleTags.some((t) => t.toLowerCase().includes(q)) ||
        r.synergyTags.some((t) => t.toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'spin': return b.stats.spin - a.stats.spin;
        case 'speed': return b.stats.speed - a.stats.speed;
        case 'control': return b.stats.control - a.stats.control;
        case 'priceAsc': return PRICE_ORDER[a.priceBand] - PRICE_ORDER[b.priceBand];
        default: return 0;
      }
    });
  }, [query, rubberFilters, sortBy]);

  const activeCount = tab === 'blade' ? filteredBlades.length : filteredRubbers.length;

  const resetFilters = () => {
    setQuery('');
    setBladeFilters([]);
    setRubberFilters([]);
    setSortBy('default');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            장비 도감
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            주요 브랜드의 대표 블레이드와 러버 스펙을 구조·타입별로 검색하고 상세 비교할 수 있습니다.
          </p>
        </div>
        <p className="text-xs text-slate-500">
          ※ 스피드·스핀·컨트롤 수치는 서비스 자체 비교 지표(1~10)입니다.
        </p>
      </div>

      {/* Controls Toolbar */}
      <div className="mt-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* Segmented Tab Switcher */}
          <div className="inline-flex rounded-md bg-slate-100 p-1 self-start">
            <button
              type="button"
              onClick={() => setTab('blade')}
              className={`rounded-sm px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                tab === 'blade'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              블레이드 ({BLADES.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('rubber')}
              className={`rounded-sm px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                tab === 'rubber'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              러버 ({RUBBERS.length})
            </button>
          </div>

          {/* Search & Sort */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="브랜드, 이름, 키워드 검색"
                aria-label="장비 키워드 검색"
                className="w-full rounded-md border border-slate-300 bg-white py-2 pl-9 pr-8 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#1E3A5F] focus:outline-none sm:w-64"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="검색어 지우기"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="정렬 기준"
              className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#1E3A5F] focus:outline-none cursor-pointer"
            >
              <option value="default">기본 정렬</option>
              <option value="spin">스핀 높은순</option>
              <option value="speed">스피드 높은순</option>
              <option value="control">컨트롤 높은순</option>
              <option value="priceAsc">가격대 낮은순</option>
            </select>
          </div>
        </div>

        {/* Multi-select filter controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            {tab === 'blade'
              ? BLADE_STRUCTURES.map((struct) => {
                  const active = bladeFilters.includes(struct);
                  return (
                    <button
                      key={struct}
                      type="button"
                      onClick={() => toggleBladeFilter(struct)}
                      className={`rounded-md border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        active
                          ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                          : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
                      }`}
                    >
                      {struct}
                    </button>
                  );
                })
              : RUBBER_TYPES.map((cat) => {
                  const active = rubberFilters.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => toggleRubberFilter(cat)}
                      className={`rounded-md border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        active
                          ? 'border-[#D94E2A] bg-[#D94E2A] text-white'
                          : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className="font-mono tabular-nums">검색 결과 {activeCount}건</span>
            {(query || bladeFilters.length > 0 || rubberFilters.length > 0 || sortBy !== 'default') && (
              <button
                type="button"
                onClick={resetFilters}
                className="font-medium text-[#1E3A5F] hover:underline cursor-pointer"
              >
                필터 초기화
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {activeCount === 0 ? (
        <div className="mt-12 rounded-lg border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <p className="text-sm font-medium text-slate-700">
            조건에 맞는 장비가 없습니다.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            필터나 검색어를 완화해 다시 확인해 보세요.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 rounded-md bg-[#1E3A5F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#162C49] cursor-pointer"
          >
            필터 초기화
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {tab === 'blade'
            ? filteredBlades.map((blade) => (
                <button
                  key={blade.id}
                  type="button"
                  onClick={() => setSelectedItem({ kind: 'blade', item: blade })}
                  className="group flex flex-col rounded-lg border border-slate-200 bg-white p-5 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-sm cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="truncate">
                      {blade.brand} · {blade.structure}
                    </span>
                    <span className="shrink-0">{blade.weightClass}</span>
                  </div>
                  <h2 className="mt-2 font-display text-lg font-bold text-[#0F172A] group-hover:text-[#1E3A5F] transition-colors">
                    {blade.name}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    소재 {blade.fiber} · 타구감 {blade.feel}
                  </p>
                  <p className="mt-3 flex-1 text-xs leading-relaxed text-slate-600 line-clamp-2">
                    {blade.summary}
                  </p>
                  <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-center">
                    <div>
                      <div className="text-[11px] text-slate-500">스피드</div>
                      <div className="font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                        {blade.stats.speed.toFixed(1)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-500">스핀</div>
                      <div className="font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                        {blade.stats.spin.toFixed(1)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-500">컨트롤</div>
                      <div className="font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                        {blade.stats.control.toFixed(1)}
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                    <span className="text-slate-500">그립 {blade.gripTypes.join('/')}</span>
                    <span className="font-medium text-[#0F172A]">{blade.priceBand}</span>
                  </div>
                </button>
              ))
            : filteredRubbers.map((rubber) => (
                <button
                  key={rubber.id}
                  type="button"
                  onClick={() => setSelectedItem({ kind: 'rubber', item: rubber })}
                  className="group flex flex-col rounded-lg border border-slate-200 bg-white p-5 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-sm cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="truncate">
                      {rubber.brand} · {rubber.type}
                      {rubber.pipType !== '평면' ? ` (${rubber.pipType})` : ''}
                    </span>
                    <span className="shrink-0">
                      {rubber.hardness} · {rubber.weightClass}
                    </span>
                  </div>
                  <h2 className="mt-2 font-display text-lg font-bold text-[#0F172A] group-hover:text-[#D94E2A] transition-colors">
                    {rubber.name}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    권장 {rubber.levelRange.join('·')}
                  </p>
                  <p className="mt-3 flex-1 text-xs leading-relaxed text-slate-600 line-clamp-2">
                    {rubber.summary}
                  </p>
                  <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-center">
                    <div>
                      <div className="text-[11px] text-slate-500">스피드</div>
                      <div className="font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                        {rubber.stats.speed.toFixed(1)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-500">스핀</div>
                      <div className="font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                        {rubber.stats.spin.toFixed(1)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-500">컨트롤</div>
                      <div className="font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                        {rubber.stats.control.toFixed(1)}
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                    <span className="text-slate-500">
                      {rubber.recommendedSide === 'BOTH' ? '양면 (FH/BH)' : `${rubber.recommendedSide} 권장`}
                    </span>
                    <span className="font-medium text-[#0F172A]">{rubber.priceBand}</span>
                  </div>
                </button>
              ))}
        </div>
      )}

      <EquipmentModal data={selectedItem} onClose={() => setSelectedItem(null)} />
    </div>
  );
}
