import { useEffect, useRef } from 'react';
import { AlertTriangle, ExternalLink, X } from 'lucide-react';
import type { Blade, Rubber } from '../types';
import { RadarChart } from './RadarChart';
import { StatBars } from './StatBars';

export type CatalogItem =
  | { kind: 'blade'; item: Blade }
  | { kind: 'rubber'; item: Rubber };

interface EquipmentModalProps {
  data: CatalogItem | null;
  onClose: () => void;
}

export function EquipmentModal({ data, onClose }: EquipmentModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!data) return;
    const previouslyFocused = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !dialogRef.current) return;

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((element) => !element.hasAttribute('hidden'));
      if (focusable.length === 0) {
        e.preventDefault();
        dialogRef.current.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', handleKey);
    const frame = window.requestAnimationFrame(() => closeButtonRef.current?.focus());

    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [data, onClose]);

  if (!data) return null;

  const isBlade = data.kind === 'blade';
  const item = data.item;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="equipment-modal-title"
        aria-describedby="equipment-modal-summary"
        tabIndex={-1}
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-slate-200 bg-white p-6 sm:p-8 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs font-medium text-slate-500">
              <span>{item.brand}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>{isBlade ? (item as Blade).structure : `${(item as Rubber).type} (${(item as Rubber).pipType})`}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>{item.priceBand}</span>
            </div>
            <h2
              id="equipment-modal-title"
              className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0F172A]"
            >
              {item.name}
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="상세 창 닫기"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#0F172A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p id="equipment-modal-summary" className="mt-4 text-sm leading-relaxed text-slate-700">
          {item.summary}
        </p>

        {/* Key specs grid */}
        <div className="mt-6 grid grid-cols-2 gap-4 border-y border-slate-100 py-4 sm:grid-cols-4">
          <div>
            <div className="text-xs text-slate-500">가격대</div>
            <div className="mt-0.5 text-sm font-semibold text-[#0F172A]">
              {item.priceBand}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">무게 등급</div>
            <div className="mt-0.5 text-sm font-semibold text-[#0F172A]">
              {item.weightClass}
            </div>
          </div>
          {isBlade ? (
            <>
              <div>
                <div className="text-xs text-slate-500">소재/카본</div>
                <div className="mt-0.5 text-sm font-semibold text-[#0F172A]">
                  {(item as Blade).fiber}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">타구감</div>
                <div className="mt-0.5 text-sm font-semibold text-[#0F172A]">
                  {(item as Blade).feel}
                </div>
              </div>
            </>
          ) : (
            <>
              <div>
                <div className="text-xs text-slate-500">스펀지 경도</div>
                <div className="mt-0.5 text-sm font-semibold text-[#0F172A]">
                  {(item as Rubber).hardness}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">추천 면</div>
                <div className="mt-0.5 text-sm font-semibold text-[#0F172A]">
                  {(item as Rubber).recommendedSide === 'BOTH'
                    ? '양면 (FH/BH)'
                    : (item as Rubber).recommendedSide}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Detail metadata */}
        <div className="mt-4 space-y-1.5 text-sm text-slate-600">
          {isBlade ? (
            <div>
              <span className="font-medium text-slate-800">지원 그립: </span>
              {(item as Blade).gripTypes.join(' · ')}
            </div>
          ) : (
            <div>
              <span className="font-medium text-slate-800">시너지 키워드: </span>
              {(item as Rubber).synergyTags.join(' · ')}
            </div>
          )}
          <div>
            <span className="font-medium text-slate-800">권장 구력: </span>
            {item.levelRange.join(' · ')}
          </div>
          <div>
            <span className="font-medium text-slate-800">전형 태그: </span>
            {item.styleTags.join(' · ')}
          </div>
          {item.sourceUrl && (
            <div className="pt-0.5">
              <span className="font-medium text-slate-800">제품 정보: </span>
              <a
                href={item.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#2563EB] underline decoration-blue-200 underline-offset-2 hover:decoration-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
              >
                제조사 공식 페이지
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
          )}
        </div>

        {/* Equipment warnings */}
        {item.warnings.length > 0 && (
          <div className="mt-5 flex items-start gap-2.5 rounded-md border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <div className="space-y-1">
              {item.warnings.map((w) => (
                <p key={w}>{w}</p>
              ))}
            </div>
          </div>
        )}

        {/* Chart & bars */}
        <div className="mt-6 grid grid-cols-1 items-center gap-6 rounded-md bg-[#F8FAFC] p-5 sm:grid-cols-2">
          <div className="w-full min-w-0">
            <RadarChart
              height={210}
              series={[{ label: item.name, stats: item.stats, color: isBlade ? '#1E3A5F' : '#D94E2A' }]}
            />
          </div>
          <div>
            <StatBars stats={item.stats} accentColor={isBlade ? '#1E3A5F' : '#D94E2A'} />
            <p className="mt-3 text-[11px] text-slate-500">
              ※ 서비스 자체 비교 지표 (1~10 정규화)
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-end border-t border-slate-100 pt-5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-md bg-[#1E3A5F] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#162C49] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] cursor-pointer"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}
