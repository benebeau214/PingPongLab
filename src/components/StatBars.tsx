import type { EquipmentStats } from '../types';

interface StatBarsProps {
  stats: EquipmentStats;
  compact?: boolean;
  accentColor?: string;
}

const STAT_ROWS: { key: keyof EquipmentStats; label: string }[] = [
  { key: 'speed', label: '스피드' },
  { key: 'spin', label: '스핀' },
  { key: 'control', label: '컨트롤' },
  { key: 'stability', label: '안정성' },
  { key: 'dwell', label: '홀드감' },
];

export function StatBars({
  stats,
  compact = false,
  accentColor = '#1E3A5F',
}: StatBarsProps) {
  return (
    <div className={compact ? 'space-y-2' : 'space-y-3'}>
      {STAT_ROWS.map((row) => {
        const value = stats[row.key];
        const widthPct = `${Math.max(0, Math.min(100, (value / 10) * 100))}%`;
        return (
          <div key={row.key} className="flex items-center gap-3">
            <span className="w-12 shrink-0 text-xs font-medium text-slate-600">
              {row.label}
            </span>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: widthPct, backgroundColor: accentColor }}
              />
            </div>
            <span className="w-8 shrink-0 text-right font-mono text-xs font-medium text-[#0F172A] tabular-nums">
              {value.toFixed(1)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
