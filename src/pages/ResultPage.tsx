import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  Bookmark,
  Check,
  ChevronRight,
  Link2,
  Scale,
  SlidersHorizontal,
} from 'lucide-react';
import { EquipmentModal, type CatalogItem } from '../components/EquipmentModal';
import { RadarChart } from '../components/RadarChart';
import { StatBars } from '../components/StatBars';
import { usePingPongLab } from '../context/PingPongLabContext';
import {
  copyTextSafely,
  parseDiagnosisFromSearch,
  serializeDiagnosisToQuery,
} from '../lib/shareUrl';
import {
  BLADES,
  buildComboFromIds,
  calculateCombinedStats,
  formatWeightSummary,
  RUBBERS,
} from '../utils/recommend';
import { getComboPriceEstimate } from '../utils/pricing';
import type { EquipmentCombo, EquipmentStats } from '../types';

const SERIES_COLORS = ['#1E3A5F', '#D94E2A', '#2563EB'];

const DELTA_METRICS: { key: keyof EquipmentStats; label: string }[] = [
  { key: 'speed', label: '스피드' },
  { key: 'spin', label: '스핀' },
  { key: 'control', label: '컨트롤' },
  { key: 'stability', label: '안정성' },
  { key: 'dwell', label: '홀드감' },
];

export function ResultPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const appliedSearchRef = useRef<string | null>(null);

  const {
    diagnosisInput,
    results,
    runDiagnosis,
    toggleCompare,
    replaceCompareList,
    toggleFavorite,
    isCompared,
    isFavorited,
    compareList,
    showToast,
  } = usePingPongLab();

  const [selectedItem, setSelectedItem] = useState<CatalogItem | null>(null);
  const [copied, setCopied] = useState(false);

  // Restore diagnosis state automatically when arriving via a shared link
  useEffect(() => {
    if (!location.search || appliedSearchRef.current === location.search) return;
    const parsed = parseDiagnosisFromSearch(location.search, diagnosisInput);
    if (parsed) {
      appliedSearchRef.current = location.search;
      runDiagnosis(parsed, '공유된 진단 링크');
      showToast('공유된 진단 조건을 불러왔습니다.');
    }
  }, [location.search, diagnosisInput, runDiagnosis, showToast]);

  const currentGearInfo = useMemo(() => {
    if (!diagnosisInput.upgradeMode || !diagnosisInput.currentEquipment) return null;
    const blade = BLADES.find((b) => b.id === diagnosisInput.currentEquipment?.bladeId);
    const fh = RUBBERS.find((r) => r.id === diagnosisInput.currentEquipment?.fhRubberId);
    const bh = RUBBERS.find((r) => r.id === diagnosisInput.currentEquipment?.bhRubberId);
    if (!blade || !fh || !bh) return null;
    return {
      blade,
      fh,
      bh,
      stats: calculateCombinedStats(blade, fh, bh),
    };
  }, [diagnosisInput.upgradeMode, diagnosisInput.currentEquipment]);

  const handleShareLink = async () => {
    const query = serializeDiagnosisToQuery(diagnosisInput);
    const shareUrl = `${window.location.origin}/result?${query}`;
    const ok = await copyTextSafely(shareUrl);
    if (ok) {
      setCopied(true);
      showToast('진단 링크를 클립보드에 복사했습니다.');
      window.setTimeout(() => setCopied(false), 2000);
    } else {
      showToast('링크 복사에 실패했습니다. 주소창 URL을 복사해 주세요.');
    }
  };

  const handleCompareTop3 = () => {
    replaceCompareList(results.slice(0, 3), '현재 추천 Top 3를 비교함에 담았습니다.');
    navigate('/compare');
  };

  // Reference high-rebound outer carbon + hard rubber setup evaluated against current user level
  const highReboundReference = buildComboFromIds(
    'blade-butterfly-viscaria',
    'rubber-butterfly-dignics-05',
    'rubber-butterfly-tenergy-05',
    '고반발 상급자 참고 조합',
    diagnosisInput
  );

  const showReferenceBox =
    highReboundReference &&
    !results.some((r) => r.blade.id === highReboundReference.blade.id) &&
    diagnosisInput.grip !== '일본식 펜홀더' &&
    (diagnosisInput.level === '입문' || diagnosisInput.level === '초급');

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-14">
      {/* Header & Diagnosis Context */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#1E3A5F]">
            자체 정규화 지표 기반 조합 시뮬레이션 결과
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            맞춤 추천 조합 Top 3
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 sm:text-sm">
            <span>{diagnosisInput.grip}</span>
            <span aria-hidden="true">·</span>
            <span>{diagnosisInput.level}</span>
            <span aria-hidden="true">·</span>
            <span>{diagnosisInput.style}</span>
            <span aria-hidden="true">·</span>
            <span>{diagnosisInput.distance}</span>
            {diagnosisInput.isSpecialRubber && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[#D94E2A]">
                  {diagnosisInput.specialRubberSide} ({diagnosisInput.specialRubberKind})
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>{diagnosisInput.budget}</span>
            <span aria-hidden="true">·</span>
            <span>타구감 {diagnosisInput.feel}</span>
          </div>
          {diagnosisInput.concerns.length > 0 && (
            <p className="mt-1 text-xs text-slate-500">
              반영된 고민: {diagnosisInput.concerns.join(' · ')}
            </p>
          )}
          {currentGearInfo && (
            <div className="mt-2 inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs font-medium text-[#2563EB]">
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
              <span>
                업그레이드 순위 기준: {currentGearInfo.blade.name} · FH {currentGearInfo.fh.name} · BH {currentGearInfo.bh.name}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleShareLink}
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-[#0F172A] whitespace-nowrap transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] cursor-pointer"
          >
            {copied ? <Check className="h-4 w-4 text-[#2563EB]" aria-hidden="true" /> : <Link2 className="h-4 w-4 text-slate-600" aria-hidden="true" />}
            {copied ? '링크 복사됨' : '진단 링크 공유'}
          </button>
          <Link
            to="/diagnose"
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-[#0F172A] whitespace-nowrap transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
          >
            <SlidersHorizontal className="h-4 w-4 text-slate-600" aria-hidden="true" />
            조건 수정
          </Link>
          {results.length > 1 ? (
            <button
              type="button"
              onClick={handleCompareTop3}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md bg-[#1E3A5F] px-3.5 py-2 text-xs sm:text-sm font-medium text-white whitespace-nowrap transition-colors hover:bg-[#162C49] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] cursor-pointer"
            >
              <Scale className="h-4 w-4" aria-hidden="true" />
              Top 3 비교 ({compareList.length}/3)
            </button>
          ) : (
            <Link
              to="/compare"
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md bg-[#1E3A5F] px-3.5 py-2 text-xs sm:text-sm font-medium text-white whitespace-nowrap transition-colors hover:bg-[#162C49] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
            >
              <Scale className="h-4 w-4" aria-hidden="true" />
              비교함 ({compareList.length}/3)
            </Link>
          )}
        </div>
      </div>

      {/* Top 3 Comparison Cards */}
      <div className="mt-8 space-y-6">
        {results.length === 0 ? (
          <div
            role="status"
            className="rounded-lg border border-amber-200 bg-amber-50 p-5 text-sm leading-relaxed text-amber-950"
          >
            선택한 조건과 예산 가격 범위에 맞는 조합을 찾지 못했습니다. 예산대를 조정하거나 러버 조건을 변경해 다시 시도해 주세요.
          </div>
        ) : (
          results.map((combo, index) => (
            <ComboResultCard
              key={combo.id}
              combo={combo}
              rank={index + 1}
              accentColor={SERIES_COLORS[index] ?? '#1E3A5F'}
              baselineStats={currentGearInfo?.stats ?? null}
              baselineLabel="현재 장비"
              compared={isCompared(combo.id)}
              favorited={isFavorited(combo.id)}
              onToggleCompare={() => toggleCompare(combo)}
              onToggleFavorite={() => toggleFavorite(combo)}
              onInspectItem={setSelectedItem}
            />
          ))
        )}
      </div>

      {/* Beginner Control Difficulty Reference Combo */}
      {showReferenceBox && highReboundReference && (
        <section className="mt-12 border-t border-slate-200 pt-10">
          <div className="mb-4">
            <h2 className="font-display text-lg font-bold text-[#0F172A]">
              참고 비교: 고반발 상급자 조합의 컨트롤 주의 안내
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              입문·초급 단계에서 반발력이 높은 아우터 카본 블레이드나 하드 경도 러버를 선택할 경우의 감점 및 난이도 경고 예시입니다.
            </p>
          </div>
          <ComboResultCard
            combo={highReboundReference}
            rank={null}
            accentColor="#64748B"
            baselineStats={currentGearInfo?.stats ?? null}
            baselineLabel="현재 장비"
            compared={isCompared(highReboundReference.id)}
            favorited={isFavorited(highReboundReference.id)}
            onToggleCompare={() => toggleCompare(highReboundReference)}
            onToggleFavorite={() => toggleFavorite(highReboundReference)}
            onInspectItem={setSelectedItem}
          />
        </section>
      )}

      {/* Disclaimer */}
      <p className="mt-10 text-xs text-slate-500">
        ※ 합성 스탯(스피드·스핀·컨트롤·안정성·홀드감)은 블레이드 50% + 포핸드 러버 30% + 백핸드 러버 20% 비중으로 산출한 PingPongLab 서비스 자체 비교 지표(1~10 정규화)입니다.
      </p>
      <p className="mt-2 text-xs text-slate-500">
        ※ 조합 가격은 각 제품의 가격 태그를 합산한 대략적인 금액이며, 실제 판매가는 판매처와 할인 시점에 따라 달라질 수 있습니다.
      </p>

      <EquipmentModal data={selectedItem} onClose={() => setSelectedItem(null)} />
    </div>
  );
}

interface ComboResultCardProps {
  combo: EquipmentCombo;
  rank: number | null;
  accentColor: string;
  baselineStats: EquipmentStats | null;
  baselineLabel: string;
  compared: boolean;
  favorited: boolean;
  onToggleCompare: () => void;
  onToggleFavorite: () => void;
  onInspectItem: (item: CatalogItem) => void;
}

function ComboResultCard({
  combo,
  rank,
  accentColor,
  baselineStats,
  baselineLabel,
  compared,
  favorited,
  onToggleCompare,
  onToggleFavorite,
  onInspectItem,
}: ComboResultCardProps) {
  const singleSided = combo.isSingleSided === true;
  const weightSummary = formatWeightSummary(
    combo.blade.weightClass,
    combo.fhRubber.weightClass,
    singleSided ? undefined : combo.bhRubber.weightClass
  );
  const b = combo.scoreBreakdown;
  const estimatedPrice = getComboPriceEstimate(combo);

  const chartSeries = baselineStats
    ? [
        {
          key: 'baseline',
          label: baselineLabel,
          stats: baselineStats,
          color: '#64748B',
          dashed: true,
        },
        {
          key: 'combo',
          label: combo.blade.name,
          stats: combo.combinedStats,
          color: accentColor,
          fillOpacity: 0.2,
        },
      ]
    : [
        {
          key: 'combo',
          label: combo.blade.name,
          stats: combo.combinedStats,
          color: accentColor,
          fillOpacity: 0.22,
        },
      ];

  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5 sm:p-8 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      {/* Top row: Rank, label, match score, actions */}
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500">
            {rank !== null && (
              <>
                <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                  0{rank}.
                </span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span>{combo.label}</span>
            <span aria-hidden="true">·</span>
            <span>{combo.blade.priceBand}</span>
            <span aria-hidden="true">·</span>
            <span>{weightSummary}</span>
          </div>

          <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h2 className="font-display text-xl font-bold text-[#0F172A] sm:text-2xl">
              {combo.blade.name}
            </h2>
            <span className="text-sm font-semibold text-[#D94E2A] tabular-nums">
              적합도 점수 {combo.matchScore}점
            </span>
            <span className="text-sm font-bold text-[#1E3A5F] tabular-nums">
              총합 약 {estimatedPrice}만원
            </span>
          </div>

          {/* Selection reasons (unboxed typographic metadata, max 4) */}
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
            {combo.reasons.map((reason, i) => (
              <span key={reason} className="inline-flex items-center gap-2">
                {i > 0 && <span aria-hidden="true" className="text-slate-300">·</span>}
                <span>{reason}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleCompare}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors min-h-[40px] cursor-pointer ${
              compared
                ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                : 'border-slate-300 bg-white text-[#0F172A] hover:bg-slate-50'
            }`}
          >
            {compared ? <Check className="h-3.5 w-3.5" /> : <Scale className="h-3.5 w-3.5" />}
            {compared ? '비교함 담김' : '비교함 담기'}
          </button>

          <button
            type="button"
            onClick={onToggleFavorite}
            aria-label={favorited ? '찜 해제' : '찜 목록 저장'}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors min-h-[40px] cursor-pointer ${
              favorited
                ? 'border-[#D94E2A] bg-[#FFF5F2] text-[#D94E2A]'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${favorited ? 'fill-[#D94E2A]' : ''}`} />
            {favorited ? '찜됨' : '찜하기'}
          </button>
        </div>
      </div>

      {/* Upgrade delta strip (shown when upgrade mode is enabled) */}
      {baselineStats && (
        <div className="mt-4 rounded-md bg-slate-50 px-4 py-3">
          <div className="mb-2 text-xs font-semibold text-[#1E3A5F]">
            기존 장비 대비 변화량
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-5">
            {DELTA_METRICS.map((m) => {
              const diff = Math.round((combo.combinedStats[m.key] - baselineStats[m.key]) * 10) / 10;
              const arrow = diff > 0 ? '▲' : diff < 0 ? '▼' : '—';
              const toneClass =
                diff > 0
                  ? 'text-[#1E3A5F]'
                  : diff < 0
                  ? 'text-[#B83E1E]'
                  : 'text-slate-500';
              return (
                <div
                  key={m.key}
                  className="flex items-center justify-between gap-2 text-xs sm:flex-col sm:items-start sm:gap-0.5"
                >
                  <span className="text-slate-600">{m.label}</span>
                  <span className={`font-mono font-semibold tabular-nums ${toneClass}`}>
                    <span aria-hidden="true" className="mr-1 text-[10px]">
                      {arrow}
                    </span>
                    {diff === 0 ? '0.0' : `${diff > 0 ? '+' : ''}${diff.toFixed(1)}`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Control difficulty / risk warning banner */}
      {combo.warnings.length > 0 && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-3 rounded-md border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <div className="space-y-1">
            <div className="font-semibold text-amber-900">
              {combo.isDifficultForBeginner
                ? '컨트롤 난이도 주의 (입문·초급 확인 필요)'
                : '장비 특성 참고 사항'}
            </div>
            {combo.warnings.map((w) => (
              <p key={w}>{w}</p>
            ))}
          </div>
        </div>
      )}

      {/* Body Grid: Equipment composition + Recharts Radar & StatBars */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
        {/* Equipment items list */}
        <div className="divide-y divide-slate-100 lg:col-span-5">
          <EquipmentRow
            slotLabel="블레이드"
            brand={combo.blade.brand}
            name={combo.blade.name}
            meta={`${combo.blade.structure} · ${combo.blade.fiber} · ${combo.blade.feel} · ${combo.blade.weightClass}`}
            priceBand={combo.blade.priceBand}
            onClick={() => onInspectItem({ kind: 'blade', item: combo.blade })}
          />
          <EquipmentRow
            slotLabel={singleSided ? '러버 (단면)' : '포핸드 (FH)'}
            brand={combo.fhRubber.brand}
            name={combo.fhRubber.name}
            meta={`${combo.fhRubber.type} · ${combo.fhRubber.hardness} · ${combo.fhRubber.weightClass}`}
            priceBand={combo.fhRubber.priceBand}
            onClick={() => onInspectItem({ kind: 'rubber', item: combo.fhRubber })}
          />
          {!singleSided && (
            <EquipmentRow
              slotLabel="백핸드 (BH)"
              brand={combo.bhRubber.brand}
              name={combo.bhRubber.name}
              meta={`${combo.bhRubber.type}${combo.bhRubber.pipType !== '평면' ? ` (${combo.bhRubber.pipType})` : ''} · ${combo.bhRubber.hardness} · ${combo.bhRubber.weightClass}`}
              priceBand={combo.bhRubber.priceBand}
              onClick={() => onInspectItem({ kind: 'rubber', item: combo.bhRubber })}
            />
          )}
        </div>

        {/* Recharts Radar & StatBars */}
        <div className="grid grid-cols-1 items-center gap-5 rounded-md bg-[#F8FAFC] p-4 sm:grid-cols-12 sm:p-5 lg:col-span-7">
          <div className="min-w-0 sm:col-span-7">
            <RadarChart
              height={220}
              showLegend={Boolean(baselineStats)}
              series={chartSeries}
            />
          </div>
          <div className="sm:col-span-5">
            <StatBars stats={combo.combinedStats} compact accentColor={accentColor} />
          </div>
        </div>
      </div>

      {/* Quiet scoring breakdown footer */}
      <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-100 pt-4 text-[11px] text-slate-500 tabular-nums">
        <span>레벨 {b.levelScore}/25</span>
        <span aria-hidden="true">·</span>
        <span>전형·거리 {b.styleDistanceScore}/25</span>
        <span aria-hidden="true">·</span>
        <span>고민 {b.concernScore}/25</span>
        <span aria-hidden="true">·</span>
        <span>예산 {b.budgetScore}/15</span>
        <span aria-hidden="true">·</span>
        <span>타구감 {b.feelScore}/10</span>
        <span aria-hidden="true">·</span>
        <span className="text-[#1E3A5F]">시너지 +{b.synergyBonus}</span>
        {typeof b.upgradeAdjustment === 'number' && b.upgradeAdjustment !== 0 && (
          <>
            <span aria-hidden="true">·</span>
            <span className={b.upgradeAdjustment > 0 ? 'text-[#2563EB]' : 'text-[#D94E2A]'}>
              업그레이드 보정 {b.upgradeAdjustment > 0 ? '+' : ''}{b.upgradeAdjustment}
            </span>
          </>
        )}
        {b.penalty > 0 && (
          <>
            <span aria-hidden="true">·</span>
            <span className="text-[#D94E2A]">리스크 -{b.penalty}</span>
          </>
        )}
      </div>
    </article>
  );
}

interface EquipmentRowProps {
  slotLabel: string;
  brand: string;
  name: string;
  meta: string;
  priceBand: string;
  onClick: () => void;
}

function EquipmentRow({ slotLabel, brand, name, meta, priceBand, onClick }: EquipmentRowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full items-center justify-between gap-4 py-3.5 text-left transition-colors hover:bg-slate-50 px-2 -mx-2 rounded-md focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1E3A5F] cursor-pointer"
    >
      <div className="min-w-0">
        <div className="text-xs font-medium text-slate-500">
          {slotLabel} · {brand}
        </div>
        <div className="mt-0.5 text-sm font-semibold text-[#0F172A] truncate group-hover:text-[#1E3A5F] transition-colors">
          {name}
        </div>
        <div className="mt-0.5 text-xs text-slate-500 truncate">{meta}</div>
      </div>
      <div className="flex shrink-0 items-center gap-2 text-right">
        <div>
          <div className="text-xs font-medium text-[#0F172A] whitespace-nowrap">
            {priceBand}
          </div>
          <div className="mt-0.5 text-[11px] font-medium text-[#2563EB]">
            상세 보기
          </div>
        </div>
        <ChevronRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#2563EB]" aria-hidden="true" />
      </div>
    </button>
  );
}
