import bladesData from '../data/blades.json';
import rubbersData from '../data/rubbers.json';
import type {
  Blade,
  BudgetTier,
  DiagnosisInput,
  EquipmentCombo,
  EquipmentStats,
  FeelPreference,
  PlayConcern,
  PlayDistance,
  PlayStyle,
  PriceBand,
  Rubber,
  RubberHardness,
  ScoreBreakdown,
  SkillLevel,
  WeightClass,
} from '../types';

export const BLADES: Blade[] = bladesData as Blade[];
export const RUBBERS: Rubber[] = rubbersData as Rubber[];

const LEVEL_INDEX: Record<SkillLevel, number> = {
  입문: 0,
  초급: 1,
  중급: 2,
  상급: 3,
};

const PRICE_TIER: Record<PriceBand, number> = {
  '입문 가성비': 0,
  '중급 밸런스': 1,
  하이엔드: 2,
};

function priceInTenThousands(priceTag: string): number {
  const match = priceTag.match(/(\d+)\s*만원/);
  if (!match) {
    throw new Error(`가격 태그 형식이 올바르지 않습니다: ${priceTag}`);
  }
  return Number(match[1]);
}

function priceRange(prices: number[]): { minimum: number; maximum: number } {
  if (prices.length === 0) {
    throw new Error('해당 예산 구간에 표시할 제품 가격이 없습니다.');
  }
  return {
    minimum: Math.min(...prices),
    maximum: Math.max(...prices),
  };
}

export function getBudgetPriceRange(
  budget: BudgetTier,
  rubberCount = 2
): { minimum: number; maximum: number } {
  const bladeRange = priceRange(
    BLADES.filter((blade) => blade.priceBand === budget).map((blade) =>
      priceInTenThousands(blade.priceTag)
    )
  );
  const rubberRange = priceRange(
    RUBBERS.filter((rubber) => rubber.priceBand === budget).map((rubber) =>
      priceInTenThousands(rubber.priceTag)
    )
  );

  return {
    minimum: bladeRange.minimum + rubberRange.minimum * rubberCount,
    maximum: bladeRange.maximum + rubberRange.maximum * rubberCount,
  };
}

const FEEL_INDEX: Record<FeelPreference, number> = {
  부드러움: 0,
  균형: 1,
  단단함: 2,
};

const HARDNESS_INDEX: Record<RubberHardness, number> = {
  소프트: 0,
  미디엄: 1,
  하드: 2,
};

const WEIGHT_SCORE: Record<WeightClass, number> = {
  경량: 1.0,
  표준: 0.6,
  중량: 0.2,
};

const BASE_TARGET_VECTORS: Record<PlayStyle, EquipmentStats> = {
  공격형: { speed: 8.5, spin: 8.0, control: 6.5, stability: 6.5, dwell: 7.0 },
  올라운드: { speed: 7.0, spin: 7.5, control: 8.5, stability: 8.5, dwell: 8.0 },
  수비형: { speed: 4.5, spin: 8.5, control: 9.5, stability: 9.5, dwell: 8.5 },
};

const RANK_LABELS = ['베스트 균형 매칭', '스핀·안정 대안', '파워·퍼포먼스 대안'];

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function snapshotDiagnosisInput(input: DiagnosisInput): DiagnosisInput {
  return {
    ...input,
    concerns: [...input.concerns],
    ...(input.currentEquipment ? { currentEquipment: { ...input.currentEquipment } } : {}),
  };
}

/**
 * 조합 합성 스탯: Blade 50% + FH 30% + BH 20%
 */
export function calculateCombinedStats(
  blade: Blade,
  fhRubber: Rubber,
  bhRubber: Rubber
): EquipmentStats {
  return {
    speed: round1(blade.stats.speed * 0.5 + fhRubber.stats.speed * 0.25 + bhRubber.stats.speed * 0.25),
    spin: round1(blade.stats.spin * 0.5 + fhRubber.stats.spin * 0.25 + bhRubber.stats.spin * 0.25),
    control: round1(blade.stats.control * 0.5 + fhRubber.stats.control * 0.25 + bhRubber.stats.control * 0.25),
    stability: round1(blade.stats.stability * 0.5 + fhRubber.stats.stability * 0.25 + bhRubber.stats.stability * 0.25),
    dwell: round1(blade.stats.dwell * 0.5 + fhRubber.stats.dwell * 0.25 + bhRubber.stats.dwell * 0.25),
  };
}

function buildTargetVector(style: PlayStyle, distance: PlayDistance): EquipmentStats {
  const base = { ...BASE_TARGET_VECTORS[style] };
  if (distance === '전진') {
    base.control = clamp(base.control + 0.5, 1, 10);
    base.stability = clamp(base.stability + 0.5, 1, 10);
    base.speed = clamp(base.speed - 0.3, 1, 10);
  } else if (distance === '중진') {
    base.speed = clamp(base.speed + 0.8, 1, 10);
    base.spin = clamp(base.spin + 0.5, 1, 10);
    base.dwell = clamp(base.dwell + 0.3, 1, 10);
  }
  return base;
}

function distanceFromTarget(stats: EquipmentStats, target: EquipmentStats): number {
  const keys: (keyof EquipmentStats)[] = ['speed', 'spin', 'control', 'stability', 'dwell'];
  return keys.reduce((sum, key) => sum + Math.abs(stats[key] - target[key]), 0) / keys.length;
}

function levelFitFactor(level: SkillLevel, range: SkillLevel[]): number {
  const userIdx = LEVEL_INDEX[level];
  let minDiff = Infinity;
  for (const r of range) {
    const d = Math.abs(userIdx - LEVEL_INDEX[r]);
    if (d < minDiff) minDiff = d;
  }
  if (minDiff === 0) return 1.0; // 정확 일치
  if (minDiff === 1) return 0.5; // 인접 단계 50%
  return 0.15; // 2단계 이상 차이 최소 점수
}

function feelMatchFactor(preferredFeel: FeelPreference, targetIndex: number): number {
  const diff = Math.abs(FEEL_INDEX[preferredFeel] - targetIndex);
  if (diff === 0) return 1.0;
  if (diff === 1) return 0.55;
  return 0.1;
}

function evaluateConcernSingle(
  concern: PlayConcern,
  combined: EquipmentStats,
  blade: Blade,
  fh: Rubber,
  bh: Rubber
): number {
  switch (concern) {
    case '드라이브 회전 부족':
      return clamp((0.6 * combined.spin + 0.4 * combined.dwell) / 10, 0, 1);
    case '비거리 부족':
      return clamp(combined.speed / 10, 0, 1);
    case '컨트롤 불안':
      return clamp((0.5 * combined.control + 0.5 * combined.stability) / 10, 0, 1);
    case '서브·리시브 안정성 부족': {
      const base = (0.6 * combined.control + 0.4 * combined.stability) / 10;
      const structureBonus =
        blade.structure === '5겹 순수 합판' || blade.structure === '7겹 순수 합판'
          ? 0.12
          : blade.structure === '이너 카본'
          ? 0.08
          : 0;
      return clamp(base + structureBonus, 0, 1);
    }
    case '라켓이 너무 무거움':
      return (WEIGHT_SCORE[blade.weightClass] + WEIGHT_SCORE[fh.weightClass] + WEIGHT_SCORE[bh.weightClass]) / 3;
    case '백핸드 전환이 느림':
      return clamp((0.5 * bh.stats.control + 0.5 * bh.stats.stability) / 10, 0, 1);
    case '블록이 자주 뜸':
      return clamp((0.5 * combined.stability + 0.5 * bh.stats.control) / 10, 0, 1);
    case '타구감이 너무 딱딱함': {
      const bladeSoft = blade.feel === '부드러움' ? 1 : blade.feel === '균형' ? 0.6 : 0.15;
      const fhSoft = fh.hardness === '소프트' ? 1 : fh.hardness === '미디엄' ? 0.6 : 0.15;
      const bhSoft = bh.hardness === '소프트' ? 1 : bh.hardness === '미디엄' ? 0.6 : 0.15;
      return 0.5 * bladeSoft + 0.3 * fhSoft + 0.2 * bhSoft;
    }
    default:
      return 0.7;
  }
}

export function evaluateDifficultyWarnings(
  input: Pick<DiagnosisInput, 'level' | 'concerns'>,
  blade: Blade,
  fh: Rubber,
  bh: Rubber
): { penalty: number; warnings: string[]; isDifficultForBeginner: boolean } {
  let rawPenalty = 0;
  const warnings: string[] = [];

  const isBeginnerOrNovice = input.level === '입문' || input.level === '초급';
  const isIntro = input.level === '입문';
  const isOuterCarbon = blade.structure === '아우터 카본';

  // 1. 입문/초급 + 아우터카본 (-15)
  if (isBeginnerOrNovice && isOuterCarbon) {
    rawPenalty += 15;
    warnings.push('입문·초급 단계에서 아우터 카본은 반발력이 높아 컨트롤 난이도가 높습니다.');
  }

  // 2. 입문 + 하드 러버 (-10, 점착이면 -4 추가)
  const hardRubbers = [fh, bh].filter((r) => r.hardness === '하드');
  if (isIntro && hardRubbers.length > 0) {
    rawPenalty += 10;
    const hasTackyHard = hardRubbers.some((r) => r.type === '점착');
    if (hasTackyHard) {
      rawPenalty += 4;
      warnings.push('입문자에게 하드 경도 점착 러버는 임팩트 요구량이 커 공이 처지거나 무거울 수 있습니다.');
    } else {
      warnings.push('입문자에게 하드 경도 러버는 스윙 감각 습득과 회전 생성에 부담이 될 수 있습니다.');
    }
  }

  // 3. 너무무거움 + 중량 부품 과다 (-8)
  const heavyCount = [blade.weightClass, fh.weightClass, bh.weightClass].filter(
    (w) => w === '중량'
  ).length;
  if (input.concerns.includes('라켓이 너무 무거움') && heavyCount >= 2) {
    rawPenalty += 8;
    warnings.push(`중량 등급 부품이 ${heavyCount}개 포함되어 스윙 피로도가 높아질 수 있습니다.`);
  }

  // 4. 입문 + 하이엔드 블레이드 (-5)
  if (isIntro && blade.priceBand === '하이엔드') {
    rawPenalty += 5;
    warnings.push('입문 단계에서는 하이엔드 블레이드보다 기본기 습득에 유리한 합판·밸런스 모델을 권장합니다.');
  }

  // Append notable blade/rubber warnings if still space and relevant
  const extraWarnings = [...blade.warnings, ...fh.warnings, ...bh.warnings].filter(Boolean);
  for (const w of extraWarnings) {
    if (warnings.length >= 4) break;
    if (!warnings.some((existing) => existing === w)) {
      // Show equipment-level warnings only when relevant to user risk
      if (isBeginnerOrNovice || heavyCount >= 2 || blade.structure === '아우터 카본') {
        warnings.push(w);
      }
    }
  }

  const penalty = Math.min(25, rawPenalty);
  const isDifficultForBeginner =
    isBeginnerOrNovice && (isOuterCarbon || (isIntro && hardRubbers.length > 0));

  return {
    penalty,
    warnings: warnings.slice(0, 4),
    isDifficultForBeginner,
  };
}

interface UpgradeBaseline {
  blade: Blade;
  fh: Rubber;
  bh: Rubber;
  combinedStats: EquipmentStats;
  penalty: number;
  isDifficultForBeginner: boolean;
}

function resolveUpgradeBaseline(input: DiagnosisInput): UpgradeBaseline | null {
  if (!input.upgradeMode || !input.currentEquipment) return null;

  const blade = BLADES.find((item) => item.id === input.currentEquipment?.bladeId);
  const fh = RUBBERS.find((item) => item.id === input.currentEquipment?.fhRubberId);
  const bh = RUBBERS.find((item) => item.id === input.currentEquipment?.bhRubberId);
  if (!blade || !fh || !bh) return null;

  const difficulty = evaluateDifficultyWarnings(input, blade, fh, bh);
  return {
    blade,
    fh,
    bh,
    combinedStats: calculateCombinedStats(blade, fh, bh),
    penalty: difficulty.penalty,
    isDifficultForBeginner: difficulty.isDifficultForBeginner,
  };
}

function calculateUpgradeAdjustment(
  blade: Blade,
  fh: Rubber,
  bh: Rubber,
  combinedStats: EquipmentStats,
  candidatePenalty: number,
  candidateIsDifficult: boolean,
  input: DiagnosisInput,
  baseline: UpgradeBaseline | null
): number {
  if (!baseline) return 0;

  let adjustment = 0;

  // 사용자가 선택한 고민을 현재 장비보다 얼마나 더 잘 해결하는지 가장 크게 반영한다.
  if (input.concerns.length > 0) {
    const concernImprovement =
      input.concerns.reduce((sum, concern) => {
        const candidateFit = evaluateConcernSingle(concern, combinedStats, blade, fh, bh);
        const baselineFit = evaluateConcernSingle(
          concern,
          baseline.combinedStats,
          baseline.blade,
          baseline.fh,
          baseline.bh
        );
        return sum + (candidateFit - baselineFit);
      }, 0) / input.concerns.length;
    adjustment += clamp(concernImprovement * 22, -7, 7);
  }

  // 현재 장비보다 사용자의 전형·거리 목표 벡터에 가까워지는 조합을 우대한다.
  const target = buildTargetVector(input.style, input.distance);
  const baselineDistance = distanceFromTarget(baseline.combinedStats, target);
  const candidateDistance = distanceFromTarget(combinedStats, target);
  adjustment += clamp((baselineDistance - candidateDistance) * 2.5, -4, 4);

  // 기존 장비보다 난이도가 급격히 높아지는 업그레이드는 추가로 억제한다.
  const penaltyDelta = candidatePenalty - baseline.penalty;
  if (penaltyDelta > 0) {
    adjustment -= Math.min(4, penaltyDelta * 0.25);
  } else if (penaltyDelta < 0) {
    adjustment += Math.min(2, Math.abs(penaltyDelta) * 0.15);
  }
  if (candidateIsDifficult && !baseline.isDifficultForBeginner) {
    adjustment -= 3;
  }

  // 동일 조합은 업그레이드가 아니며, 두 부품이 같은 미세 변경도 약하게 감점한다.
  const sameParts =
    Number(blade.id === baseline.blade.id) +
    Number(fh.id === baseline.fh.id) +
    Number(bh.id === baseline.bh.id);
  if (sameParts === 3) adjustment -= 12;
  else if (sameParts === 2) adjustment -= 2;

  return round1(clamp(adjustment, -12, 12));
}

function evaluateCombo(
  blade: Blade,
  fh: Rubber,
  bh: Rubber,
  input: DiagnosisInput,
  upgradeBaseline: UpgradeBaseline | null = resolveUpgradeBaseline(input)
): {
  combinedStats: EquipmentStats;
  breakdown: ScoreBreakdown;
  warnings: string[];
  isDifficultForBeginner: boolean;
} {
  const combinedStats = calculateCombinedStats(blade, fh, bh);

  // 1. 레벨 적합도 (25점: B 13 / FH 6 / BH 6)
  const levelScore =
    13 * levelFitFactor(input.level, blade.levelRange) +
    6 * levelFitFactor(input.level, fh.levelRange) +
    6 * levelFitFactor(input.level, bh.levelRange);

  // 2. 전형·거리 타깃 벡터 오차 기반 유사도 (25점)
  const target = buildTargetVector(input.style, input.distance);
  const mae = distanceFromTarget(combinedStats, target);
  const styleDistanceScore = clamp(25 * (1 - mae / 3.2), 0, 25);

  // 3. 고민 해결력 (25점, 미선택 시 18점)
  let concernScore = 18;
  if (input.concerns.length > 0) {
    const perConcern = 25 / input.concerns.length;
    concernScore = input.concerns.reduce(
      (sum, c) => sum + perConcern * evaluateConcernSingle(c, combinedStats, blade, fh, bh),
      0
    );
  }

  // 4. 예산 적합도 (15점, 초과 시 -10*diff 강하게 감점)
  const avgTier =
    0.5 * PRICE_TIER[blade.priceBand] +
    0.25 * PRICE_TIER[fh.priceBand] +
    0.25 * PRICE_TIER[bh.priceBand];
  const userBudgetTier = PRICE_TIER[input.budget];
  const tierDiff = avgTier - userBudgetTier;
  let budgetScore = 15;
  if (tierDiff > 0) {
    budgetScore = clamp(15 - 10 * tierDiff, 0, 15);
  } else {
    budgetScore = clamp(15 - 4 * Math.abs(tierDiff), 0, 15);
  }

  // 5. 타구감/경도 매칭 (10점: B 5 / FH 3 / BH 2)
  const feelScore =
    5 * feelMatchFactor(input.feel, FEEL_INDEX[blade.feel]) +
    3 * feelMatchFactor(input.feel, HARDNESS_INDEX[fh.hardness]) +
    2 * feelMatchFactor(input.feel, HARDNESS_INDEX[bh.hardness]);

  // 6. 상성 시너지 (최대 +10 캡)
  let rawSynergy = 0;
  if (
    blade.structure === '5겹 순수 합판' &&
    fh.type === '하이텐션' &&
    (fh.hardness === '미디엄' || fh.hardness === '하드')
  ) {
    rawSynergy += 3;
  }
  if (blade.structure === '이너 카본' && (fh.type === '점착' || fh.type === '미점착')) {
    rawSynergy += 4;
  }
  if (
    blade.structure === '아우터 카본' &&
    bh.type === '하이텐션' &&
    (bh.hardness === '소프트' || bh.hardness === '미디엄')
  ) {
    rawSynergy += 3;
  }
  if (
    input.style === '수비형' &&
    blade.styleTags.includes('수비형') &&
    bh.pipType === '롱핌플'
  ) {
    rawSynergy += 5;
  }
  if (bh.stats.control >= fh.stats.control) {
    rawSynergy += 3;
  }
  const synergyBonus = Math.min(10, rawSynergy);

  // 7. 리스크 감점 및 경고 배지 (최대 -25 캡)
  const { penalty, warnings, isDifficultForBeginner } = evaluateDifficultyWarnings(
    input,
    blade,
    fh,
    bh
  );

  // 8. 현재 장비 대비 실질 개선도 (-12~+12)
  const upgradeAdjustment = calculateUpgradeAdjustment(
    blade,
    fh,
    bh,
    combinedStats,
    penalty,
    isDifficultForBeginner,
    input,
    upgradeBaseline
  );

  const totalScore =
    levelScore +
    styleDistanceScore +
    concernScore +
    budgetScore +
    feelScore +
    synergyBonus +
    upgradeAdjustment -
    penalty;

  return {
    combinedStats,
    breakdown: {
      levelScore: round1(levelScore),
      styleDistanceScore: round1(styleDistanceScore),
      concernScore: round1(concernScore),
      budgetScore: round1(budgetScore),
      feelScore: round1(feelScore),
      synergyBonus: round1(synergyBonus),
      upgradeAdjustment,
      penalty: round1(penalty),
      totalScore: round1(totalScore),
    },
    warnings,
    isDifficultForBeginner,
  };
}

function buildReasons(
  input: DiagnosisInput,
  blade: Blade,
  fh: Rubber,
  bh: Rubber,
  breakdown: ScoreBreakdown
): string[] {
  const reasons: string[] = [];

  // 1. Structure & Grip
  if (input.grip === '일본식 펜홀더' && blade.gripTypes.includes('JP')) {
    reasons.push(`일본식 펜홀더 전용 · ${blade.structure}`);
  } else if (
    (input.grip === '중국식 펜홀더' || input.grip === '펜홀더') &&
    blade.gripTypes.includes('CS')
  ) {
    reasons.push(`CS 펜홀더 지원 · ${blade.structure}`);
  } else {
    reasons.push(`${blade.structure} · ${input.style} 설계`);
  }

  // 2. Synergy highlight
  if (
    blade.structure === '이너 카본' &&
    (fh.type === '점착' || fh.type === '미점착')
  ) {
    reasons.push(`이너+FH ${fh.type} 회전 시너지`);
  } else if (
    blade.structure === '아우터 카본' &&
    bh.type === '하이텐션' &&
    (bh.hardness === '소프트' || bh.hardness === '미디엄')
  ) {
    reasons.push(`아우터+BH ${bh.hardness} 제어 시너지`);
  } else if (
    blade.structure === '5겹 순수 합판' &&
    fh.type === '하이텐션' &&
    (fh.hardness === '미디엄' || fh.hardness === '하드')
  ) {
    reasons.push(`합판+FH ${fh.hardness} 하이텐션`);
  } else if (input.style === '수비형' && bh.pipType === '롱핌플') {
    reasons.push('수비형 롱핌플 커트 최적화');
  } else if (bh.stats.control >= fh.stats.control) {
    reasons.push('BH 안정 컨트롤 밸런스');
  }

  // 3. Concern or budget fit
  if (input.concerns.includes('라켓이 너무 무거움') && blade.weightClass === '경량') {
    reasons.push('경량 스윙 부담 최소화');
  } else if (input.concerns.includes('드라이브 회전 부족')) {
    reasons.push('높은 회전·체류감 조합');
  } else if (input.concerns.includes('비거리 부족')) {
    reasons.push('스피드·비거리 보강');
  } else if (input.concerns.includes('컨트롤 불안')) {
    reasons.push('실수 줄이는 안정 궤적');
  }

  // 4. Upgrade improvement (업그레이드 모드에서 예산 문구보다 우선 노출)
  if (breakdown.upgradeAdjustment > 0) {
    reasons.push(`현재 장비 대비 업그레이드 +${breakdown.upgradeAdjustment}`);
  }

  // 5. Budget / Level
  if (breakdown.budgetScore >= 13) {
    reasons.push(`${input.budget} 예산 적합`);
  } else if (breakdown.levelScore >= 20) {
    reasons.push(`${input.level} 구력 적합도 우수`);
  }

  return Array.from(new Set(reasons)).slice(0, 4);
}

/**
 * 메인 추천 함수: Top 3 (서로 다른 블레이드) 반환
 */
export function recommendCombos(input: DiagnosisInput): EquipmentCombo[] {
  // 1. 그립 필터: 일펜(JP), 중펜(CS), 셰이크(FL/ST/AN)를 엄격히 분리한다.
  // 레거시 공유 URL의 '펜홀더' 값은 JP/CS 양쪽을 모두 후보로 둔다.
  let bladeCandidates = BLADES.filter((blade) => {
    if (input.grip === '일본식 펜홀더') return blade.gripTypes.includes('JP');
    if (input.grip === '중국식 펜홀더') return blade.gripTypes.includes('CS');
    if (input.grip === '펜홀더') {
      return blade.gripTypes.includes('JP') || blade.gripTypes.includes('CS');
    }
    return blade.gripTypes.some((grip) => grip === 'FL' || grip === 'ST' || grip === 'AN');
  });

  // 데이터 마이그레이션 중에도 빈 결과 대신 전체 목록으로 안전하게 폴백한다.
  if (bladeCandidates.length === 0) bladeCandidates = BLADES;
  const upgradeBaseline = resolveUpgradeBaseline(input);
  const singleSided = input.grip === '일본식 펜홀더';
  const budgetPriceRange = getBudgetPriceRange(input.budget, singleSided ? 1 : 2);

  // 2. 러버 후보 필터
  // 이질 미선택: FH/BH 모두 평면 러버만 사용한다.
  // 단면 이질: FH 평면 + BH 선택 이질, 양면 이질: FH/BH 모두 선택 이질을 사용한다.
  const flatFhCandidates = RUBBERS.filter(
    (r) =>
      (r.recommendedSide === 'FH' || r.recommendedSide === 'BOTH') &&
      r.pipType === '평면'
  );
  const flatBhCandidates = RUBBERS.filter(
    (r) =>
      (r.recommendedSide === 'BH' || r.recommendedSide === 'BOTH') &&
      r.pipType === '평면'
  );

  let fhCandidates = flatFhCandidates;
  let bhCandidates = flatBhCandidates;

  if (input.isSpecialRubber && input.specialRubberKind !== 'none') {
    const targetPip: Rubber['pipType'] =
      input.specialRubberKind === '롱핌'
        ? '롱핌플'
        : input.specialRubberKind === '숏핌'
        ? '숏핌플'
        : input.specialRubberKind === '미들핌플'
        ? '미들핌플'
        : '안티';
    const specialCandidates = RUBBERS.filter((r) => r.pipType === targetPip);

    if (specialCandidates.length > 0) {
      bhCandidates = specialCandidates;
      if (input.specialRubberSide === '양면 이질 러버') {
        fhCandidates = specialCandidates;
      }
      if (singleSided) {
        fhCandidates = specialCandidates;
        bhCandidates = specialCandidates;
      }
    }
  }

  if (singleSided && !(input.isSpecialRubber && input.specialRubberKind !== 'none')) {
    bhCandidates = fhCandidates;
  }

  // Score all combinations
  const scored: {
    blade: Blade;
    fh: Rubber;
    bh: Rubber;
    combinedStats: EquipmentStats;
    breakdown: ScoreBreakdown;
    warnings: string[];
    isDifficultForBeginner: boolean;
  }[] = [];

  for (const blade of bladeCandidates) {
    for (const fh of fhCandidates) {
      for (const bh of singleSided ? [fh] : bhCandidates) {
        const totalPrice =
          priceInTenThousands(blade.priceTag) +
          priceInTenThousands(fh.priceTag) +
          (singleSided ? 0 : priceInTenThousands(bh.priceTag));
        const isWithinBudget =
          input.budget === '하이엔드'
            ? totalPrice <= budgetPriceRange.maximum
            : totalPrice >= budgetPriceRange.minimum &&
              totalPrice <= budgetPriceRange.maximum;
        if (!isWithinBudget) continue;

        if (
          upgradeBaseline &&
          blade.id === upgradeBaseline.blade.id &&
          fh.id === upgradeBaseline.fh.id &&
          bh.id === upgradeBaseline.bh.id
        ) {
          continue;
        }
        const res = evaluateCombo(blade, fh, bh, input, upgradeBaseline);
        scored.push({
          blade,
          fh,
          bh,
          ...res,
        });
      }
    }
  }

  // Sort strictly by totalScore desc, then synergyBonus desc, then penalty asc
  scored.sort((a, b) => {
    if (b.breakdown.totalScore !== a.breakdown.totalScore) {
      return b.breakdown.totalScore - a.breakdown.totalScore;
    }
    if (b.breakdown.synergyBonus !== a.breakdown.synergyBonus) {
      return b.breakdown.synergyBonus - a.breakdown.synergyBonus;
    }
    return a.breakdown.penalty - b.breakdown.penalty;
  });

  // Top 3 선발: 같은 블레이드 중복 방지
  const selected: typeof scored = [];
  const usedBlades = new Set<string>();

  for (const cand of scored) {
    if (selected.length >= 3) break;
    if (usedBlades.has(cand.blade.id)) continue;
    selected.push(cand);
    usedBlades.add(cand.blade.id);
  }

  // 폴백: 후보 블레이드가 3개 미만일 경우
  if (selected.length < 3) {
    for (const cand of scored) {
      if (selected.length >= 3) break;
      const key = `${cand.blade.id}-${cand.fh.id}-${cand.bh.id}`;
      if (selected.some((s) => `${s.blade.id}-${s.fh.id}-${s.bh.id}` === key)) continue;
      selected.push(cand);
    }
  }

  return selected.map((item, idx) => ({
    id: `combo-${item.blade.id}__${item.fh.id}__${item.bh.id}`,
    label: RANK_LABELS[idx] ?? `추천 세트 ${idx + 1}`,
    isSingleSided: singleSided,
    recommendationInput: snapshotDiagnosisInput(input),
    blade: item.blade,
    fhRubber: item.fh,
    bhRubber: item.bh,
    matchScore: clamp(Math.round(item.breakdown.totalScore), 45, 99),
    reasons: buildReasons(input, item.blade, item.fh, item.bh, item.breakdown),
    warnings: item.warnings,
    combinedStats: item.combinedStats,
    scoreBreakdown: item.breakdown,
    isDifficultForBeginner: item.isDifficultForBeginner,
    createdAt: new Date().toISOString(),
  }));
}

export function buildComboFromIds(
  bladeId: string,
  fhId: string,
  bhId: string,
  label = '참고 조합',
  input: DiagnosisInput
): EquipmentCombo | null {
  const blade = BLADES.find((b) => b.id === bladeId);
  const fh = RUBBERS.find((r) => r.id === fhId);
  const bh = RUBBERS.find((r) => r.id === bhId);
  if (!blade || !fh || !bh) return null;

  const selectedBh = input.grip === '일본식 펜홀더' ? fh : bh;
  const res = evaluateCombo(blade, fh, selectedBh, input);
  return {
    id: `combo-${blade.id}__${fh.id}__${selectedBh.id}`,
    label,
    isSingleSided: input.grip === '일본식 펜홀더',
    recommendationInput: snapshotDiagnosisInput(input),
    blade,
    fhRubber: fh,
    bhRubber: selectedBh,
    matchScore: clamp(Math.round(res.breakdown.totalScore), 45, 99),
    reasons: buildReasons(input, blade, fh, bh, res.breakdown),
    warnings: res.warnings,
    combinedStats: res.combinedStats,
    scoreBreakdown: res.breakdown,
    isDifficultForBeginner: res.isDifficultForBeginner,
    createdAt: new Date().toISOString(),
  };
}

export function formatWeightSummary(
  blade: WeightClass,
  fh: WeightClass,
  bh?: WeightClass
): string {
  const weights = [WEIGHT_SCORE[blade], WEIGHT_SCORE[fh]];
  if (bh) weights.push(WEIGHT_SCORE[bh]);
  const avg = weights.reduce((sum, weight) => sum + weight, 0) / weights.length;
  if (avg >= 0.85) return '경량 조합';
  if (avg >= 0.45) return '표준 무게';
  return '중량 조합';
}
