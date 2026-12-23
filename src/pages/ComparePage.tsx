import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Bookmark, Check, Scale, Trash2 } from 'lucide-react';
import { EquipmentModal, type CatalogItem } from '../components/EquipmentModal';
import { RadarChart } from '../components/RadarChart';
import { usePingPongLab } from '../context/PingPongLabContext';
import { formatWeightSummary } from '../utils/recommend';
import type { EquipmentStats } from '../types';

type CompareTab = 'compare' | 'favorites' | 'history';

// Deep navy, Table tennis orange, Table tennis blue
const SERIES_COLORS = ['#1E3A5F', '#D94E2A', '#2563EB'];

const STAT_META: { key: keyof EquipmentStats; label: string }[] = [
  { key: 'speed', label: '스피드' },
  { key: 'spin', label: '스핀' },
  { key: 'control', label: '컨트롤' },
  { key: 'stability', label: '안정성' },
  { key: 'dwell', label: '홀드감' },
];

function formatDateTime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleString('ko-KR', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function ComparePage() {
  const navigate = useNavigate();
  const {
    results,
    compareList,
    favorites,
    history,
    removeCompare,
    clearCompare,
    toggleCompare,
    replaceCompareList,
    toggleFavorite,
    isCompared,
    isFavorited,
    restoreHistoryItem,
    deleteHistoryItem,
    clearHistory,
  } = usePingPongLab();

  const [tab, setTab] = useState<CompareTab>('compare');
  const [selectedItem, setSelectedItem] = useState<CatalogItem | null>(null);
  const [confirmClearCompare, setConfirmClearCompare] = useState(false);
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);

  const handleLoadCurrentTop = () => {
    replaceCompareList(results.slice(0, 3), '현재 추천 Top 3를 비교함에 담았습니다.');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-14">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium text-[#1E3A5F]">
            자체 정규화 지표 기반 조합 시뮬레이션 결과
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            비교함 & 저장함
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            담아둔 조합 최대 3개를 하나의 레이더 차트로 겹쳐 비교하고, 찜 목록과 최근 진단 기록을 관리할 수 있습니다.
          </p>
        </div>

        {/* Segmented tabs */}
        <div role="tablist" aria-label="비교 및 저장 메뉴" className="inline-flex w-full overflow-x-auto rounded-md bg-slate-100 p-1 sm:w-auto self-start">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'compare'}
            onClick={() => setTab('compare')}
            className={`flex-1 sm:flex-initial rounded-sm px-3.5 py-2 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1E3A5F] cursor-pointer ${
              tab === 'compare'
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-slate-600 hover:text-[#0F172A]'
            }`}
          >
            비교함 ({compareList.length}/3)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'favorites'}
            onClick={() => setTab('favorites')}
            className={`flex-1 sm:flex-initial rounded-sm px-3.5 py-2 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1E3A5F] cursor-pointer ${
              tab === 'favorites'
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-slate-600 hover:text-[#0F172A]'
            }`}
          >
            찜 목록 ({favorites.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'history'}
            onClick={() => setTab('history')}
            className={`flex-1 sm:flex-initial rounded-sm px-3.5 py-2 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1E3A5F] cursor-pointer ${
              tab === 'history'
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-slate-600 hover:text-[#0F172A]'
            }`}
          >
            진단 기록 ({history.length})
          </button>
        </div>
      </div>

      {/* Compare Tab */}
      {tab === 'compare' && (
        <div className="mt-8">
          {compareList.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <Scale className="mx-auto h-8 w-8 text-slate-400 stroke-[1.5]" />
              <p className="mt-3 text-sm font-semibold text-[#0F172A]">
                아직 비교함에 담긴 조합이 없습니다.
              </p>
              <p className="mt-1 text-xs text-slate-500">
                추천 결과 페이지에서 최대 3개 조합을 담아 성능과 구성을 나란히 비교해 보세요.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/result"
                  className="rounded-md bg-[#1E3A5F] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#162C49]"
                >
                  추천 결과 보기
                </Link>
                {results.length > 0 && (
                  <button
                    type="button"
                    onClick={handleLoadCurrentTop}
                    className="rounded-md border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-slate-50 cursor-pointer"
                  >
                    현재 추천 Top 3 담기
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Top overlay Recharts radar chart */}
              <div className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-base font-bold text-[#0F172A]">
                      5대 성능 지표 오버레이 비교
                    </h2>
                    <p className="text-xs text-slate-500">
                      ※ 서비스 자체 비교 지표 (1~10 정규화 · 블레이드 50% / FH 30% / BH 20%)
                    </p>
                  </div>
                  {confirmClearCompare ? (
                    <div className="flex items-center gap-2 self-start">
                      <span className="text-xs text-slate-600">정말 비울까요?</span>
                      <button
                        type="button"
                        onClick={() => {
                          clearCompare();
                          setConfirmClearCompare(false);
                        }}
                        className="rounded-md bg-[#D94E2A] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#B83E1E] cursor-pointer"
                      >
                        비우기
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClearCompare(false)}
                        className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        취소
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmClearCompare(true)}
                      className="self-start text-xs font-medium text-slate-500 hover:text-[#D94E2A] cursor-pointer"
                    >
                      비교함 전체 비우기
                    </button>
                  )}
                </div>

                {compareList.length === 1 && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-md bg-slate-50 px-3.5 py-2 text-xs text-slate-600">
                    <span>조합을 1~2개 더 담으면 레이더 차트에서 성능 차이를 겹쳐 비교할 수 있습니다.</span>
                    <button
                      type="button"
                      onClick={handleLoadCurrentTop}
                      className="font-semibold text-[#1E3A5F] hover:underline whitespace-nowrap cursor-pointer"
                    >
                      추천 Top 3로 채우기
                    </button>
                  </div>
                )}

                <div className="mx-auto mt-4 max-w-xl">
                  <RadarChart
                    height={310}
                    showLegend
                    series={compareList.map((combo, idx) => ({
                      key: combo.id,
                      label: `${combo.blade.name} (${combo.fhRubber.brand}/${combo.bhRubber.brand})`,
                      stats: combo.combinedStats,
                      color: SERIES_COLORS[idx] ?? '#1E3A5F',
                      fillOpacity: 0.16,
                    }))}
                  />
                </div>
              </div>

              {/* Side-by-side comparison table */}
              <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
                <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50">
                      <th className="sticky left-0 z-10 w-36 bg-slate-50 px-4 py-4 sm:px-5 text-xs font-semibold text-slate-600">
                        비교 항목
                      </th>
                      {compareList.map((combo, idx) => (
                        <th key={combo.id} className="px-4 py-4 sm:px-5 align-top">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                                <span
                                  className="inline-block h-2.5 w-2.5 rounded-xs shrink-0"
                                  style={{ backgroundColor: SERIES_COLORS[idx] ?? '#1E3A5F' }}
                                  aria-hidden="true"
                                />
                                <span className="tabular-nums">
                                  적합도 {combo.matchScore}점
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => setSelectedItem({ kind: 'blade', item: combo.blade })}
                                className="mt-1 text-left font-display text-sm sm:text-base font-bold text-[#0F172A] hover:text-[#1E3A5F] hover:underline underline-offset-2 cursor-pointer"
                              >
                                {combo.blade.name}
                              </button>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => toggleFavorite(combo)}
                                aria-label={isFavorited(combo.id) ? `${combo.blade.name} 찜 해제` : `${combo.blade.name} 찜하기`}
                                className="rounded-md p-1.5 text-slate-400 hover:bg-slate-200 hover:text-[#D94E2A] cursor-pointer"
                              >
                                <Bookmark
                                  className={`h-4 w-4 ${isFavorited(combo.id) ? 'fill-[#D94E2A] text-[#D94E2A]' : ''}`}
                                />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeCompare(combo.id)}
                                aria-label={`${combo.blade.name} 비교함에서 제거`}
                                className="rounded-md p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="sticky left-0 z-10 bg-white px-4 py-3 sm:px-5 text-xs font-medium text-slate-500">블레이드 구조</td>
                      {compareList.map((c) => (
                        <td key={c.id} className="px-4 py-3 sm:px-5 text-xs font-medium text-[#0F172A]">
                          {c.blade.structure} · {c.blade.feel}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="sticky left-0 z-10 bg-white px-4 py-3 sm:px-5 text-xs font-medium text-slate-500">러버 구성</td>
                      {compareList.map((c) => (
                        <td key={c.id} className="px-4 py-3 sm:px-5 text-xs text-[#0F172A]">
                          <button
                            type="button"
                            onClick={() => setSelectedItem({ kind: 'rubber', item: c.fhRubber })}
                            className="text-left font-semibold hover:text-[#1E3A5F] hover:underline underline-offset-2 cursor-pointer"
                          >
                            {c.isSingleSided ? '단면: ' : 'FH: '}
                            {c.fhRubber.name}
                          </button>
                          <div className="text-slate-500">
                            {c.fhRubber.type} · {c.fhRubber.hardness} · {c.fhRubber.weightClass}
                          </div>
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="sticky left-0 z-10 bg-white px-4 py-3 sm:px-5 text-xs font-medium text-slate-500">백핸드 (BH)</td>
                      {compareList.map((c) => (
                        <td key={c.id} className="px-4 py-3 sm:px-5 text-xs text-[#0F172A]">
                          {c.isSingleSided ? (
                            <span className="text-slate-500">단면 구성 - 백핸드 러버 없음</span>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => setSelectedItem({ kind: 'rubber', item: c.bhRubber })}
                                className="text-left font-semibold hover:text-[#1E3A5F] hover:underline underline-offset-2 cursor-pointer"
                              >
                                {c.bhRubber.name}
                              </button>
                              <div className="text-slate-500">
                                {c.bhRubber.type}{c.bhRubber.pipType !== '평면' ? ` (${c.bhRubber.pipType})` : ''} · {c.bhRubber.hardness} · {c.bhRubber.weightClass}
                              </div>
                            </>
                          )}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="sticky left-0 z-10 bg-white px-4 py-3 sm:px-5 text-xs font-medium text-slate-500">가격대 (블레이드)</td>
                      {compareList.map((c) => (
                        <td key={c.id} className="px-4 py-3 sm:px-5 text-xs font-medium text-[#0F172A]">
                          {c.blade.priceBand}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="sticky left-0 z-10 bg-white px-4 py-3 sm:px-5 text-xs font-medium text-slate-500">조합 무게감</td>
                      {compareList.map((c) => (
                        <td key={c.id} className="px-4 py-3 sm:px-5 text-xs font-medium text-[#0F172A]">
                          {formatWeightSummary(
                            c.blade.weightClass,
                            c.fhRubber.weightClass,
                            c.isSingleSided ? undefined : c.bhRubber.weightClass
                          )}
                        </td>
                      ))}
                    </tr>

                    {STAT_META.map((stat) => {
                      const maxVal = Math.max(...compareList.map((c) => c.combinedStats[stat.key]));
                      const minVal = Math.min(...compareList.map((c) => c.combinedStats[stat.key]));
                      const hasSpread = compareList.length > 1 && maxVal > minVal;
                      return (
                        <tr key={stat.key}>
                          <td className="sticky left-0 z-10 bg-white px-4 py-3 sm:px-5 text-xs font-medium text-slate-500">
                            {stat.label}
                          </td>
                          {compareList.map((c) => {
                            const val = c.combinedStats[stat.key];
                            const isBest = hasSpread && val === maxVal;
                            return (
                              <td
                                key={c.id}
                                className={`px-4 py-3 sm:px-5 font-mono text-xs tabular-nums transition-colors ${
                                  isBest
                                    ? 'bg-blue-50/70 font-bold text-[#1E3A5F]'
                                    : 'text-slate-700'
                                }`}
                              >
                                <span>{val.toFixed(1)}</span>
                                {isBest && (
                                  <span className="ml-2 font-sans text-[11px] font-semibold text-[#D94E2A]">
                                    최고
                                  </span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}

                    {/* Match Score highlight row */}
                    <tr>
                      <td className="sticky left-0 z-10 bg-white px-4 py-3 sm:px-5 text-xs font-medium text-slate-500">
                        종합 적합도 점수
                      </td>
                      {(() => {
                        const maxMatch = Math.max(...compareList.map((c) => c.matchScore));
                        const minMatch = Math.min(...compareList.map((c) => c.matchScore));
                        const hasSpread = compareList.length > 1 && maxMatch > minMatch;
                        return compareList.map((c) => {
                          const isBest = hasSpread && c.matchScore === maxMatch;
                          return (
                            <td
                              key={c.id}
                              className={`px-4 py-3 sm:px-5 text-xs tabular-nums ${
                                isBest
                                  ? 'bg-orange-50/70 font-bold text-[#B83E1E]'
                                  : 'font-semibold text-[#0F172A]'
                              }`}
                            >
                              {c.matchScore}점
                              {isBest && (
                                <span className="ml-2 font-sans text-[11px] font-semibold text-[#1E3A5F]">
                                  추천
                                </span>
                              )}
                            </td>
                          );
                        });
                      })()}
                    </tr>

                    <tr>
                      <td className="sticky left-0 z-10 bg-white px-4 py-3 sm:px-5 text-xs font-medium text-slate-500">난이도 안내</td>
                      {compareList.map((c) => (
                        <td key={c.id} className="px-4 py-3 sm:px-5 text-xs">
                          {c.isDifficultForBeginner ? (
                            <span className="inline-flex items-center gap-1 font-medium text-amber-800">
                              <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              입문 주의 조합
                            </span>
                          ) : (
                            <span className="text-slate-600">일반 적합</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Favorites Tab */}
      {tab === 'favorites' && (
        <div className="mt-8">
          {favorites.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <Bookmark className="mx-auto h-8 w-8 text-slate-400 stroke-[1.5]" />
              <p className="mt-3 text-sm font-semibold text-[#0F172A]">
                찜 목록이 비어 있습니다.
              </p>
              <p className="mt-1 text-xs text-slate-500">
                추천 결과에서 마음에 드는 조합의 찜하기 버튼을 눌러 보관하세요.
              </p>
              <Link
                to="/result"
                className="mt-6 inline-block rounded-md bg-[#1E3A5F] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#162C49]"
              >
                추천 결과 둘러보기
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {favorites.map((combo) => {
                const compared = isCompared(combo.id);
                return (
                  <div
                    key={combo.id}
                    className="flex flex-col rounded-lg border border-slate-200 bg-white p-5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-xs text-slate-500">
                        {combo.blade.structure} · 적합도 점수 {combo.matchScore}점
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(combo)}
                        aria-label="찜 해제"
                        className="text-slate-400 hover:text-[#D94E2A] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedItem({ kind: 'blade', item: combo.blade })}
                      className="mt-1.5 text-left font-display text-lg font-bold text-[#0F172A] hover:text-[#1E3A5F] hover:underline underline-offset-2 cursor-pointer"
                    >
                      {combo.blade.name}
                    </button>
                    <div className="mt-3 space-y-1 text-xs text-slate-600">
                      <div>
                        {combo.isSingleSided ? '단면: ' : 'FH: '}
                        <button
                          type="button"
                          onClick={() => setSelectedItem({ kind: 'rubber', item: combo.fhRubber })}
                          className="font-medium text-slate-700 hover:text-[#1E3A5F] hover:underline underline-offset-2 cursor-pointer"
                        >
                          {combo.fhRubber.name}
                        </button>{' '}
                        ({combo.fhRubber.type})
                      </div>
                      {!combo.isSingleSided && (
                        <div>
                          BH:{' '}
                          <button
                            type="button"
                            onClick={() => setSelectedItem({ kind: 'rubber', item: combo.bhRubber })}
                            className="font-medium text-slate-700 hover:text-[#1E3A5F] hover:underline underline-offset-2 cursor-pointer"
                          >
                            {combo.bhRubber.name}
                          </button>{' '}
                          ({combo.bhRubber.type})
                        </div>
                      )}
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-[#0F172A]">
                      <span>
                        {formatWeightSummary(
                          combo.blade.weightClass,
                          combo.fhRubber.weightClass,
                          combo.isSingleSided ? undefined : combo.bhRubber.weightClass
                        )}
                      </span>
                      <span>{combo.blade.priceBand}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleCompare(combo)}
                      className={`mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-md border py-2 text-xs font-semibold transition-colors min-h-[40px] cursor-pointer ${
                        compared
                          ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                          : 'border-slate-300 bg-white text-[#0F172A] hover:bg-slate-50'
                      }`}
                    >
                      {compared ? <Check className="h-3.5 w-3.5" /> : <Scale className="h-3.5 w-3.5" />}
                      {compared ? '비교함에 담김' : '비교함에 담기'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* History Tab */}
      {tab === 'history' && (
        <div className="mt-8">
          {history.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <p className="text-sm font-semibold text-[#0F172A]">
                최근 진단 기록이 없습니다.
              </p>
              <p className="mt-1 text-xs text-slate-500">
                맞춤 진단이나 성향 프리셋을 실행하면 이곳에 자동으로 저장됩니다.
              </p>
              <Link
                to="/diagnose"
                className="mt-6 inline-block rounded-md bg-[#1E3A5F] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#162C49]"
              >
                맞춤 진단 시작하기
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-end">
                {confirmClearHistory ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-600">모든 기록을 삭제할까요?</span>
                    <button
                      type="button"
                      onClick={() => {
                        clearHistory();
                        setConfirmClearHistory(false);
                      }}
                      className="rounded-md bg-[#D94E2A] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#B83E1E] cursor-pointer"
                    >
                      삭제
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearHistory(false)}
                      className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      취소
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClearHistory(true)}
                    className="text-xs font-medium text-slate-500 hover:text-[#D94E2A] cursor-pointer"
                  >
                    기록 전체 삭제
                  </button>
                )}
              </div>
              <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                        <span className="tabular-nums">
                          {formatDateTime(item.timestamp)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.label}</span>
                      </div>
                      <div className="mt-1 text-sm font-semibold text-[#0F172A]">
                        1순위: {item.topCombo.blade.name}
                        <span className="ml-2 text-xs font-semibold text-[#D94E2A] tabular-nums">
                          적합도 점수 {item.topCombo.matchScore}점
                        </span>
                      </div>
                      <div className="mt-0.5 text-xs text-slate-600 truncate">
                        FH {item.topCombo.fhRubber.name} · BH {item.topCombo.bhRubber.name}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          restoreHistoryItem(item);
                          navigate('/result');
                        }}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 min-h-[40px] cursor-pointer"
                      >
                        결과 다시 보기
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteHistoryItem(item.id)}
                        aria-label="진단 기록 삭제"
                        className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-[#D94E2A] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      <EquipmentModal data={selectedItem} onClose={() => setSelectedItem(null)} />
    </div>
  );
}
