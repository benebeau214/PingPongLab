import type {
  BudgetTier,
  DiagnosisInput,
  FeelPreference,
  GripType,
  PlayConcern,
  PlayDistance,
  PlayStyle,
  RubberSideConfig,
  SkillLevel,
  SpecialRubberKind,
} from '../types';
import { BLADES, RUBBERS } from '../utils/recommend';

const VALID_GRIPS: GripType[] = ['셰이크핸드', '펜홀더', '일본식 펜홀더', '중국식 펜홀더'];
const VALID_LEVELS: SkillLevel[] = ['입문', '초급', '중급', '상급'];
const VALID_STYLES: PlayStyle[] = ['공격형', '올라운드', '수비형'];
const VALID_DISTANCES: PlayDistance[] = ['전진', '전중진', '중진'];
const VALID_BUDGETS: BudgetTier[] = ['입문 가성비', '중급 밸런스', '하이엔드'];
const VALID_FEELS: FeelPreference[] = ['부드러움', '균형', '단단함'];
const VALID_SPECIAL_KINDS: SpecialRubberKind[] = ['none', '롱핌', '숏핌', '미들핌플', '안티러버'];
const VALID_SIDES: RubberSideConfig[] = ['단면 이질 러버', '양면 이질 러버'];
const VALID_CONCERNS: PlayConcern[] = [
  '드라이브 회전 부족',
  '비거리 부족',
  '컨트롤 불안',
  '서브·리시브 안정성 부족',
  '라켓이 너무 무거움',
  '백핸드 전환이 느림',
  '블록이 자주 뜸',
  '타구감이 너무 딱딱함',
];

export function serializeDiagnosisToQuery(input: DiagnosisInput): string {
  const params = new URLSearchParams();
  params.set('grip', input.grip);
  params.set('level', input.level);
  params.set('style', input.style);
  params.set('distance', input.distance);
  params.set('budget', input.budget);
  params.set('feel', input.feel);

  if (input.isSpecialRubber) {
    params.set('special', '1');
    params.set('specialKind', input.specialRubberKind);
    params.set('specialSide', input.specialRubberSide);
  }

  if (input.concerns.length > 0) {
    params.set('concerns', input.concerns.join(','));
  }

  if (input.upgradeMode && input.currentEquipment) {
    params.set('upgrade', '1');
    params.set('curBlade', input.currentEquipment.bladeId);
    params.set('curFh', input.currentEquipment.fhRubberId);
    params.set('curBh', input.currentEquipment.bhRubberId);
  }

  return params.toString();
}

export function parseDiagnosisFromSearch(
  search: string,
  fallback: DiagnosisInput
): DiagnosisInput | null {
  const params = new URLSearchParams(search);
  const hasCoreParam =
    params.has('grip') || params.has('level') || params.has('style') || params.has('budget');
  if (!hasCoreParam) return null;

  const grip = VALID_GRIPS.includes(params.get('grip') as GripType)
    ? (params.get('grip') as GripType)
    : fallback.grip;
  const level = VALID_LEVELS.includes(params.get('level') as SkillLevel)
    ? (params.get('level') as SkillLevel)
    : fallback.level;
  const style = VALID_STYLES.includes(params.get('style') as PlayStyle)
    ? (params.get('style') as PlayStyle)
    : fallback.style;
  const distance = VALID_DISTANCES.includes(params.get('distance') as PlayDistance)
    ? (params.get('distance') as PlayDistance)
    : fallback.distance;
  const budget = VALID_BUDGETS.includes(params.get('budget') as BudgetTier)
    ? (params.get('budget') as BudgetTier)
    : fallback.budget;
  const feel = VALID_FEELS.includes(params.get('feel') as FeelPreference)
    ? (params.get('feel') as FeelPreference)
    : fallback.feel;

  const isSpecialRubber = params.get('special') === '1';
  const rawKind = params.get('specialKind') as SpecialRubberKind;
  const specialRubberKind =
    isSpecialRubber && VALID_SPECIAL_KINDS.includes(rawKind) ? rawKind : 'none';
  const rawSide = params.get('specialSide') as RubberSideConfig;
  const specialRubberSide = VALID_SIDES.includes(rawSide) ? rawSide : fallback.specialRubberSide;

  const rawConcerns = params.get('concerns');
  const concerns = rawConcerns
    ? rawConcerns
        .split(',')
        .map((s) => s.trim() as PlayConcern)
        .filter((c) => VALID_CONCERNS.includes(c))
    : [];

  const upgradeMode = params.get('upgrade') === '1';
  const curBlade = params.get('curBlade') ?? '';
  const curFh = params.get('curFh') ?? '';
  const curBh = params.get('curBh') ?? '';
  const validCurrent =
    upgradeMode &&
    BLADES.some((b) => b.id === curBlade) &&
    RUBBERS.some((r) => r.id === curFh) &&
    RUBBERS.some((r) => r.id === curBh)
      ? { bladeId: curBlade, fhRubberId: curFh, bhRubberId: curBh }
      : undefined;

  return {
    grip,
    isSpecialRubber,
    specialRubberKind,
    specialRubberSide,
    level,
    style,
    distance,
    concerns,
    budget,
    feel,
    upgradeMode: Boolean(validCurrent),
    currentEquipment: validCurrent,
  };
}

export async function copyTextSafely(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
