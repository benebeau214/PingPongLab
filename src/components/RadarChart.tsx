import {
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart as RechartsRadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import type { EquipmentStats } from '../types';

export interface RadarSeries {
  key?: string;
  label: string;
  stats: EquipmentStats;
  color: string;
  fillOpacity?: number;
  dashed?: boolean;
}

interface RadarChartProps {
  series: RadarSeries[];
  height?: number;
  showLegend?: boolean;
  /** Backwards-compatible prop mapped to chart container height */
  size?: number;
}

const AXES: { key: keyof EquipmentStats; label: string }[] = [
  { key: 'speed', label: '스피드' },
  { key: 'spin', label: '스핀' },
  { key: 'control', label: '컨트롤' },
  { key: 'stability', label: '안정성' },
  { key: 'dwell', label: '홀드감' },
];

export function RadarChart({
  series,
  height,
  size = 240,
  showLegend = false,
}: RadarChartProps) {
  const chartHeight = height ?? size;

  const data = AXES.map((axis) => {
    const point: Record<string, string | number> = { metric: axis.label };
    series.forEach((s, idx) => {
      const seriesKey = s.key ?? `s${idx}`;
      point[seriesKey] = Number(s.stats[axis.key].toFixed(1));
    });
    return point;
  });

  return (
    <div
      className="w-full min-w-0"
      style={{ height: showLegend ? chartHeight + 52 : chartHeight }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <RechartsRadarChart cx="50%" cy={showLegend ? '46%' : '50%'} outerRadius="64%" data={data}>
          <PolarGrid stroke="#CBD5E1" strokeOpacity={0.7} />
          <PolarAngleAxis
            dataKey="metric"
            tick={{ fill: '#334155', fontSize: 12, fontWeight: 500 }}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 10]}
            tickCount={6}
            tick={{ fill: '#64748B', fontSize: 10 }}
            axisLine={false}
          />
          <Tooltip
            formatter={(value: unknown, name: unknown) => [
              `${Number(value).toFixed(1)} / 10`,
              String(name),
            ]}
            contentStyle={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              fontSize: '12px',
              color: '#0F172A',
              fontVariantNumeric: 'tabular-nums',
              boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
            }}
          />
          {series.map((s, idx) => {
            const seriesKey = s.key ?? `s${idx}`;
            return (
              <Radar
                key={seriesKey}
                name={s.label}
                dataKey={seriesKey}
                stroke={s.color}
                fill={s.color}
                fillOpacity={s.dashed ? 0.05 : s.fillOpacity ?? 0.18}
                strokeWidth={s.dashed ? 1.8 : 2.2}
                strokeDasharray={s.dashed ? '4 4' : undefined}
                dot={s.dashed ? false : { r: 3, fill: s.color, strokeWidth: 0 }}
                activeDot={{ r: 4.5, fill: s.color }}
                isAnimationActive={false}
              />
            );
          })}
          {showLegend && (
            <Legend
              wrapperStyle={{ fontSize: '12px', paddingTop: '12px', lineHeight: '1.4' }}
              iconType="square"
            />
          )}
        </RechartsRadarChart>
      </ResponsiveContainer>
    </div>
  );
}
