import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ArrowRight, ArrowUpRight, Check, RotateCcw } from 'lucide-react';
import { usePingPongLab } from '../context/PingPongLabContext';
import { DEFAULT_DIAGNOSIS_INPUT, DEMO_FILL_PRESETS } from '../lib/presets';
import { BLADES, RUBBERS, calculateCombinedStats } from '../utils/recommend';
import { getBudgetPriceRange } from '../utils/pricing';
import type {
  BudgetTier,
  CurrentEquipmentSelection,
  FeelPreference,
  GripType,
  PlayConcern,
  PlayDistance,
  PlayStyle,
  RubberSideConfig,
  SkillLevel,
  SpecialRubberKind,
} from '../types';

const STEPS = [
  { id: 1, title: '기본 정보', subtitle: '그립 · 러버 · 구력' },
  { id: 2, title: '플레이 스타일', subtitle: '전형 · 주 거리' },
  { id: 3, title: '현재 고민', subtitle: '다중 선택 가능' },
  { id: 4, title: '예산 · 타구감', subtitle: '선호 조건 확정' },
];

const GRIP_OPTIONS: { value: GripType; desc: string }[] = [
  { value: '셰이크핸드', desc: '포핸드·백핸드 전환이 균형 잡힌 표준 그립' },
  { value: '일본식 펜홀더', desc: '강한 포핸드 드라이브와 스매시 중심 한 면 그립' },
  { value: '중국식 펜홀더', desc: '전진 숏게임과 이면(백핸드) 타법 활용 가능' },
];

const SPECIAL_KINDS: { value: Exclude<SpecialRubberKind, 'none'>; desc: string }[] = [
  { value: '롱핌', desc: '긴 돌기로 회전 반전·변화구·커트 수비' },
  { value: '숏핌', desc: '짧은 돌기로 빠른 스매시와 전진 블록' },
  { value: '미들핌플', desc: '공격성과 미묘한 너클 구질의 절충' },
  { value: '안티러버', desc: '낮은 마찰로 상대 서브·드라이브 회전 무력화' },
];

const LEVEL_OPTIONS: { value: SkillLevel; desc: string }[] = [
  { value: '입문', desc: '1년 미만 · 기본기 및 레슨 단계 (희망·8부 이하)' },
  { value: '초급', desc: '1~2년 · 드라이브·커트 연결 학습 (6~7부)' },
  { value: '중급', desc: '3~5년 · 실전 랠리 및 전술 운용 (4~5부)' },
  { value: '상급', desc: '5년 이상 · 고속 카운터·대회 출전 (3부 이상)' },
];

const STYLE_OPTIONS: { value: PlayStyle; desc: string }[] = [
  { value: '공격형', desc: '드라이브·스매시로 주도권을 잡고 득점하는 전형' },
  { value: '올라운드', desc: '공격과 수비, 블록과 연결을 고르게 활용하는 전형' },
  { value: '수비형', desc: '안정적인 커트·블록으로 범실을 유도하고 반격' },
];

const DISTANCE_OPTIONS: { value: PlayDistance; desc: string }[] = [
  { value: '전진', desc: '테이블 바로 앞에서 빠른 박자와 블록 위주 플레이' },
  { value: '전중진', desc: '전진에서 랠리하며 필요 시 반 발 물러나 드라이브' },
  { value: '중진', desc: '테이블에서 거리를 두고 큰 호선의 맞드라이브' },
];

const SIDE_CONFIG_OPTIONS: { value: RubberSideConfig; desc: string }[] = [
  { value: '단면 이질 러버', desc: '포핸드는 평면 러버, 백핸드에 이질 러버 조합' },
  { value: '양면 이질 러버', desc: '포핸드·백핸드 양쪽 모두 이질(핌플/안티) 조합' },
];

const CONCERN_OPTIONS: PlayConcern[] = [
  '드라이브 회전 부족',
  '비거리 부족',
  '컨트롤 불안',
  '라켓이 너무 무거움',
  '서브·리시브 안정성 부족',
  '블록이 자주 뜸',
  '백핸드 전환이 느림',
  '타구감이 너무 딱딱함',
];

const BUDGET_OPTIONS: { value: BudgetTier; desc: string }[] = [
  { value: '입문 가성비', desc: '첫 맞춤 라켓 및 기본기 완성에 유리한 세트' },
  { value: '중급 밸런스', desc: '성능·내구성·가격의 균형을 맞춘 주력 조합' },
  { value: '하이엔드', desc: '상위 투어급 특수소재 블레이드와 최상위 러버' },
];

const FEEL_OPTIONS: { value: FeelPreference; desc: string }[] = [
  { value: '부드러움', desc: '공이 깊게 안겨 안정적이고 손목 부담이 적음' },
  { value: '균형', desc: '적당한 울림과 탄성의 올라운드 표준 감각' },
  { value: '단단함', desc: '임팩트 즉시 시원하게 뻗는 직선적 타구감' },
];

export function DiagnosePage() {
  const navigate = useNavigate();
  const { diagnosisInput, setDiagnosisInput, runDiagnosis, showToast } = usePingPongLab();
  const [step, setStep] = useState(1);
  const stepNavRef = useRef<HTMLDivElement>(null);

  const goToStep = (next: number) => {
    setStep(next);
    window.requestAnimationFrame(() => {
      if (!stepNavRef.current) return;
      const top = stepNavRef.current.getBoundingClientRect().top + window.scrollY - 84;
      if (window.scrollY > top) {
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      }
    });
  };

  const toggleConcern = (concern: PlayConcern) => {
    setDiagnosisInput((prev) => {
      const exists = prev.concerns.includes(concern);
      return {
        ...prev,
        concerns: exists
          ? prev.concerns.filter((c) => c !== concern)
          : [...prev.concerns, concern],
      };
    });
  };

  const handleDemoFill = (presetId: string) => {
    const found = DEMO_FILL_PRESETS.find((d) => d.id === presetId);
    if (!found) return;
    setDiagnosisInput(found.input);
    goToStep(4);
    showToast(`'${found.label}' 예시 조건을 불러왔습니다.`);
  };

  const handleReset = () => {
    setDiagnosisInput(DEFAULT_DIAGNOSIS_INPUT);
    goToStep(1);
    showToast('진단 항목을 초기화했습니다.');
  };

  const handleSubmit = () => {
    runDiagnosis(diagnosisInput);
    navigate('/result');
  };

  const defaultCurrentEquipment: CurrentEquipmentSelection = {
    bladeId: BLADES[0]?.id ?? '',
    fhRubberId: RUBBERS.find((r) => r.id === 'rubber-xiom-vega-intro')?.id ?? RUBBERS[0]?.id ?? '',
    bhRubberId: RUBBERS.find((r) => r.id === 'rubber-xiom-vega-europe')?.id ?? RUBBERS[0]?.id ?? '',
  };

  const currentSelection = diagnosisInput.currentEquipment ?? defaultCurrentEquipment;
  const currentBladeObj = BLADES.find((b) => b.id === currentSelection.bladeId);
  const currentFhObj = RUBBERS.find((r) => r.id === currentSelection.fhRubberId);
  const currentBhObj = RUBBERS.find((r) => r.id === currentSelection.bhRubberId);
  const currentStats =
    currentBladeObj && currentFhObj && currentBhObj
      ? calculateCombinedStats(currentBladeObj, currentFhObj, currentBhObj)
      : null;

  const toggleUpgradeMode = () => {
    setDiagnosisInput((prev) => {
      const next = !prev.upgradeMode;
      return {
        ...prev,
        upgradeMode: next,
        currentEquipment: prev.currentEquipment ?? defaultCurrentEquipment,
      };
    });
  };

  const updateCurrentGear = (field: keyof CurrentEquipmentSelection, value: string) => {
    setDiagnosisInput((prev) => ({
      ...prev,
      upgradeMode: true,
      currentEquipment: {
        ...(prev.currentEquipment ?? defaultCurrentEquipment),
        [field]: value,
      },
    }));
  };

  const nextStep = () => goToStep(Math.min(4, step + 1));
  const prevStep = () => goToStep(Math.max(1, step - 1));

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-14">
      {/* Page Title */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            맞춤 장비 진단
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            4단계 조건을 선택하면 블레이드와 포핸드·백핸드 러버 조합 Top 3를 산출합니다.
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 self-start text-xs font-medium text-slate-500 hover:text-[#0F172A] whitespace-nowrap cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          초기화
        </button>
      </div>

      {/* Example Auto-fill Bar */}
      <div className="mt-6 rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="text-sm">
            <span className="font-semibold text-[#0F172A]">예시 조건 빠르게 불러오기</span>
            <span className="block sm:inline sm:ml-2 mt-0.5 sm:mt-0 text-xs text-slate-500">
              대표 플레이어 예시를 선택하면 4단계 입력값이 바로 채워집니다.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {DEMO_FILL_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleDemoFill(preset.id)}
                className="min-h-[36px] rounded-md border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-medium text-[#0F172A] whitespace-nowrap transition-colors hover:border-[#1E3A5F] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Upgrade Mode Toggle Card */}
      <div className="mt-4 rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex items-start justify-between gap-4 sm:items-center">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
              <ArrowUpRight className="h-4 w-4 text-[#2563EB] shrink-0" />
              <span>현재 사용 중인 장비 기반 업그레이드 모드</span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              기존 장비 대비 고민 해결력·목표 전형·난이도 변화를 추천 순위에 반영하고, 결과 카드에서 세부 변화량을 비교합니다.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={Boolean(diagnosisInput.upgradeMode)}
            aria-label="현재 사용 중인 장비 기반 업그레이드 모드"
            onClick={toggleUpgradeMode}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] cursor-pointer ${
              diagnosisInput.upgradeMode ? 'bg-[#2563EB]' : 'bg-slate-300'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                diagnosisInput.upgradeMode ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {diagnosisInput.upgradeMode && (
          <div className="mt-4 border-t border-slate-100 pt-4 space-y-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div>
                <label htmlFor="current-blade" className="block text-xs font-medium text-slate-600">
                  현재 블레이드
                </label>
                <select
                  id="current-blade"
                  value={currentSelection.bladeId}
                  onChange={(e) => updateCurrentGear('bladeId', e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                >
                  {BLADES.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.structure})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="current-fh" className="block text-xs font-medium text-slate-600">
                  현재 포핸드 러버 (FH)
                </label>
                <select
                  id="current-fh"
                  value={currentSelection.fhRubberId}
                  onChange={(e) => updateCurrentGear('fhRubberId', e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                >
                  {RUBBERS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.type})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="current-bh" className="block text-xs font-medium text-slate-600">
                  현재 백핸드 러버 (BH)
                </label>
                <select
                  id="current-bh"
                  value={currentSelection.bhRubberId}
                  onChange={(e) => updateCurrentGear('bhRubberId', e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                >
                  {RUBBERS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.type}{r.pipType !== '평면' ? `·${r.pipType}` : ''})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {currentStats && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md bg-slate-50 px-3.5 py-2 text-xs text-slate-600 tabular-nums">
                <span className="font-semibold text-[#1E3A5F]">기준 합성 스탯</span>
                <span>스피드 <span className="font-mono font-medium text-[#0F172A]">{currentStats.speed.toFixed(1)}</span></span>
                <span aria-hidden="true">·</span>
                <span>스핀 <span className="font-mono font-medium text-[#0F172A]">{currentStats.spin.toFixed(1)}</span></span>
                <span aria-hidden="true">·</span>
                <span>컨트롤 <span className="font-mono font-medium text-[#0F172A]">{currentStats.control.toFixed(1)}</span></span>
                <span aria-hidden="true">·</span>
                <span>안정성 <span className="font-mono font-medium text-[#0F172A]">{currentStats.stability.toFixed(1)}</span></span>
                <span aria-hidden="true">·</span>
                <span>홀드감 <span className="font-mono font-medium text-[#0F172A]">{currentStats.dwell.toFixed(1)}</span></span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Step Progress */}
      <div ref={stepNavRef} className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="진단 단계">
        {STEPS.map((s) => {
          const isCurrent = step === s.id;
          const isPast = step > s.id;
          return (
            <button
              key={s.id}
              type="button"
              aria-current={isCurrent ? 'step' : undefined}
              onClick={() => goToStep(s.id)}
              className={`flex flex-col items-start rounded-md border p-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] cursor-pointer ${
                isCurrent
                  ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                  : isPast
                  ? 'border-slate-300 bg-white text-[#0F172A] hover:border-slate-400'
                  : 'border-slate-200 bg-slate-50 text-slate-500 hover:bg-white'
              }`}
            >
              <div className="flex w-full items-center justify-between text-xs font-medium">
                <span className="font-mono tabular-nums">0{s.id}.</span>
                {isPast && <Check className="h-3.5 w-3.5 text-[#D94E2A]" aria-label="완료" />}
              </div>
              <div className="mt-1 text-sm font-semibold">{s.title}</div>
              <div
                className={`mt-0.5 text-xs ${
                  isCurrent ? 'text-slate-200' : 'text-slate-500'
                }`}
              >
                {s.subtitle}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Step Form Body */}
      <div className="mt-6 rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
        {step === 1 && (
          <div className="space-y-8">
            {/* Grip */}
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">1. 사용 그립</h2>
              <p className="mt-1 text-xs text-slate-500">
                선택한 그립을 지원하는 블레이드만 우선 추천됩니다.
              </p>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {GRIP_OPTIONS.map((opt) => {
                  const selected = diagnosisInput.grip === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setDiagnosisInput((p) => ({ ...p, grip: opt.value }))}
                      className={`rounded-md border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] cursor-pointer ${
                        selected
                          ? 'border-[#1E3A5F] bg-[#F1F5F9] ring-1 ring-[#1E3A5F]'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="text-sm font-semibold text-[#0F172A]">{opt.value}</div>
                      <div className="mt-1 text-xs leading-relaxed text-slate-600">{opt.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Special rubber */}
            <div className="border-t border-slate-100 pt-7">
              <h2 className="text-base font-bold text-[#0F172A]">2. 이질 러버 사용 여부</h2>
              <p className="mt-1 text-xs text-slate-500">
                롱핌·숏핌·미들핌플·안티러버 사용 시 전용 조합 로직이 활성화됩니다.
              </p>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  aria-pressed={!diagnosisInput.isSpecialRubber}
                  onClick={() =>
                    setDiagnosisInput((p) => ({
                      ...p,
                      isSpecialRubber: false,
                      specialRubberKind: 'none',
                    }))
                  }
                  className={`rounded-md border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] cursor-pointer ${
                    !diagnosisInput.isSpecialRubber
                      ? 'border-[#1E3A5F] bg-[#F1F5F9] ring-1 ring-[#1E3A5F]'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="text-sm font-semibold text-[#0F172A]">일반 평면 러버 플레이어</div>
                  <div className="mt-1 text-xs text-slate-600">
                    하이텐션 · 점착 · 미점착 양면 평면 러버 구성
                  </div>
                </button>
                <button
                  type="button"
                  aria-pressed={diagnosisInput.isSpecialRubber}
                  onClick={() =>
                    setDiagnosisInput((p) => ({
                      ...p,
                      isSpecialRubber: true,
                      specialRubberKind: p.specialRubberKind === 'none' ? '숏핌' : p.specialRubberKind,
                    }))
                  }
                  className={`rounded-md border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] cursor-pointer ${
                    diagnosisInput.isSpecialRubber
                      ? 'border-[#1E3A5F] bg-[#F1F5F9] ring-1 ring-[#1E3A5F]'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="text-sm font-semibold text-[#0F172A]">이질 러버 플레이어</div>
                  <div className="mt-1 text-xs text-slate-600">
                    롱핌 / 숏핌 / 미들핌플 / 안티러버 사용 또는 전향 희망
                  </div>
                </button>
              </div>

              {diagnosisInput.isSpecialRubber && (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {SPECIAL_KINDS.map((kind) => {
                    const active = diagnosisInput.specialRubberKind === kind.value;
                    return (
                      <button
                        key={kind.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          setDiagnosisInput((p) => ({ ...p, specialRubberKind: kind.value }))
                        }
                        className={`rounded-md border p-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94E2A] cursor-pointer ${
                          active
                            ? 'border-[#D94E2A] bg-[#FFF5F2] ring-1 ring-[#D94E2A]'
                            : 'border-slate-200 bg-slate-50 hover:bg-white'
                        }`}
                      >
                        <div className="text-sm font-semibold text-[#0F172A]">{kind.value}</div>
                        <div className="mt-1 text-xs text-slate-600">{kind.desc}</div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Level */}
            <div className="border-t border-slate-100 pt-7">
              <h2 className="text-base font-bold text-[#0F172A]">3. 구력 및 부수</h2>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {LEVEL_OPTIONS.map((opt) => {
                  const selected = diagnosisInput.level === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setDiagnosisInput((p) => ({ ...p, level: opt.value }))}
                      className={`rounded-md border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] cursor-pointer ${
                        selected
                          ? 'border-[#1E3A5F] bg-[#F1F5F9] ring-1 ring-[#1E3A5F]'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="text-sm font-semibold text-[#0F172A]">{opt.value}</div>
                      <div className="mt-1 text-xs text-slate-600">{opt.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-8">
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">1. 플레이 전형</h2>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {STYLE_OPTIONS.map((opt) => {
                  const selected = diagnosisInput.style === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setDiagnosisInput((p) => ({ ...p, style: opt.value }))}
                      className={`rounded-md border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] cursor-pointer ${
                        selected
                          ? 'border-[#1E3A5F] bg-[#F1F5F9] ring-1 ring-[#1E3A5F]'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="text-sm font-semibold text-[#0F172A]">{opt.value}</div>
                      <div className="mt-1 text-xs leading-relaxed text-slate-600">{opt.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-7">
              <h2 className="text-base font-bold text-[#0F172A]">2. 주 플레이 거리</h2>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {DISTANCE_OPTIONS.map((opt) => {
                  const selected = diagnosisInput.distance === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setDiagnosisInput((p) => ({ ...p, distance: opt.value }))}
                      className={`rounded-md border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] cursor-pointer ${
                        selected
                          ? 'border-[#1E3A5F] bg-[#F1F5F9] ring-1 ring-[#1E3A5F]'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="text-sm font-semibold text-[#0F172A]">{opt.value}</div>
                      <div className="mt-1 text-xs leading-relaxed text-slate-600">{opt.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {diagnosisInput.isSpecialRubber && (
              <div className="border-t border-slate-100 pt-7">
                <h2 className="text-base font-bold text-[#0F172A]">
                  3. 이질 러버 장착 구성 ({diagnosisInput.specialRubberKind})
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  1단계에서 이질 러버 플레이어로 선택하여 표시되는 추가 문항입니다.
                </p>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {SIDE_CONFIG_OPTIONS.map((opt) => {
                    const selected = diagnosisInput.specialRubberSide === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={selected}
                        onClick={() =>
                          setDiagnosisInput((p) => ({ ...p, specialRubberSide: opt.value }))
                        }
                        className={`rounded-md border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94E2A] cursor-pointer ${
                          selected
                            ? 'border-[#D94E2A] bg-[#FFF5F2] ring-1 ring-[#D94E2A]'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="text-sm font-semibold text-[#0F172A]">{opt.value}</div>
                        <div className="mt-1 text-xs text-slate-600">{opt.desc}</div>
                      </button>
                    );
                  })}
                </div>
                {diagnosisInput.grip === '일본식 펜홀더' &&
                  diagnosisInput.specialRubberSide === '양면 이질 러버' && (
                    <div className="mt-3 flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                      <span>
                        일본식 펜홀더는 일반적으로 한 면만 사용하는 그립입니다. 양면 구성을 원하시면 중국식 펜홀더 또는 셰이크핸드 선택을 권장합니다.
                      </span>
                    </div>
                  )}
              </div>
            )}
          </div>
        )}

        {step === 3 && (
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-base font-bold text-[#0F172A]">
                현재 플레이 고민{' '}
                <span className="font-mono text-xs font-medium text-slate-500 tabular-nums">
                  ({diagnosisInput.concerns.length}/{CONCERN_OPTIONS.length})
                </span>
              </h2>
              {diagnosisInput.concerns.length > 0 && (
                <button
                  type="button"
                  onClick={() => setDiagnosisInput((p) => ({ ...p, concerns: [] }))}
                  className="text-xs font-medium text-slate-500 hover:text-[#D94E2A] cursor-pointer"
                >
                  선택 모두 해제
                </button>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              해결하고 싶은 고민을 모두 선택하세요. 선택하지 않고 바로 다음 단계로 넘어가셔도 됩니다.
            </p>
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {CONCERN_OPTIONS.map((concern) => {
                const selected = diagnosisInput.concerns.includes(concern);
                return (
                  <button
                    key={concern}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleConcern(concern)}
                    className={`flex min-h-[48px] items-center justify-between rounded-md border px-4 py-3.5 text-left text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] cursor-pointer ${
                      selected
                        ? 'border-[#1E3A5F] bg-[#F1F5F9] text-[#0F172A] ring-1 ring-[#1E3A5F]'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span>{concern}</span>
                    <span
                      className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border ${
                        selected
                          ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-4 text-xs text-slate-500">
              선택된 고민:{' '}
              {diagnosisInput.concerns.length > 0
                ? diagnosisInput.concerns.join(' · ')
                : '없음 (균형 기준으로 추천)'}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-8">
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">1. 예산대</h2>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {BUDGET_OPTIONS.map((opt) => {
                  const selected = diagnosisInput.budget === opt.value;
                  const range = getBudgetPriceRange(
                    opt.value,
                    diagnosisInput.grip === '일본식 펜홀더' ? 1 : 2
                  );
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setDiagnosisInput((p) => ({ ...p, budget: opt.value }))}
                      className={`rounded-md border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] cursor-pointer ${
                        selected
                          ? 'border-[#1E3A5F] bg-[#F1F5F9] ring-1 ring-[#1E3A5F]'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="text-sm font-semibold text-[#0F172A]">{opt.value}</div>
                      <div className="mt-1 text-xs font-semibold text-[#D94E2A]">
                        {opt.value === '하이엔드'
                          ? `세트 약 ~${Math.round(range.maximum / 10) * 10}만원 대`
                          : `세트 약 ${range.minimum}~${range.maximum}만원`}
                      </div>
                      <div className="mt-2 text-xs leading-relaxed text-slate-600">{opt.desc}</div>
                    </button>
                  );
                })}
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-500">
                선택한 예산 범위에 맞는 조합만 추천합니다. 일본식 펜홀더는 러버 1장, 그 외 그립은 2장 기준이며,
                실제 판매가는 러버 두께, 손잡이 형식, 판매처와 할인 시점에 따라 달라질 수 있습니다.
              </p>
            </div>

            <div className="border-t border-slate-100 pt-7">
              <h2 className="text-base font-bold text-[#0F172A]">2. 선호 타구감</h2>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {FEEL_OPTIONS.map((opt) => {
                  const selected = diagnosisInput.feel === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setDiagnosisInput((p) => ({ ...p, feel: opt.value }))}
                      className={`rounded-md border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] cursor-pointer ${
                        selected
                          ? 'border-[#1E3A5F] bg-[#F1F5F9] ring-1 ring-[#1E3A5F]'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="text-sm font-semibold text-[#0F172A]">{opt.value}</div>
                      <div className="mt-1 text-xs leading-relaxed text-slate-600">{opt.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Summary review */}
            <div className="rounded-md bg-[#F8FAFC] p-4 sm:p-5 text-sm">
              <div className="font-semibold text-[#0F172A]">현재 입력 요약</div>
              <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
                <span>{diagnosisInput.grip}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {diagnosisInput.isSpecialRubber
                    ? `${diagnosisInput.specialRubberSide} (${diagnosisInput.specialRubberKind})`
                    : '평면 러버'}
                </span>
                <span aria-hidden="true">·</span>
                <span>{diagnosisInput.level}</span>
                <span aria-hidden="true">·</span>
                <span>{diagnosisInput.style}</span>
                <span aria-hidden="true">·</span>
                <span>{diagnosisInput.distance}</span>
                <span aria-hidden="true">·</span>
                <span>{diagnosisInput.budget}</span>
                <span aria-hidden="true">·</span>
                <span>타구감 {diagnosisInput.feel}</span>
              </div>
              {diagnosisInput.concerns.length > 0 && (
                <div className="mt-1.5 text-xs text-slate-500">
                  고민: {diagnosisInput.concerns.join(' · ')}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-6">
          <button
            type="button"
            onClick={prevStep}
            disabled={step === 1}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            이전
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={nextStep}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md bg-[#1E3A5F] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#162C49] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] cursor-pointer"
            >
              다음 단계
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#D94E2A] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B83E1E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94E2A] cursor-pointer"
            >
              추천 결과 확인하기
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
