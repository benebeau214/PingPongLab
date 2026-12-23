import { DEFAULT_DIAGNOSIS_INPUT } from '../lib/presets';
import type {
  DiagnosisHistoryItem,
  DiagnosisInput,
  EquipmentCombo,
  PlayConcern,
} from '../types';
import { BLADES, RUBBERS, buildComboFromIds, recommendCombos } from './recommend';

export const STORAGE_KEY = 'pingponglab_state_v3';
export const LEGACY_STORAGE_KEYS = [
  'pingponglab_state_v2',
  'pingponglab_state_v1',
  'spinmatch_state_v2',
] as const;

interface StoredHistoryItem {
  id: string;
  timestamp: string;
  label: string;
  input: DiagnosisInput;
}

interface StoredComboSelection {
  id: string;
  input: DiagnosisInput;
}

export interface StoredStateV3 {
  version: 3;
  diagnosisInput: DiagnosisInput;
  compareItems: StoredComboSelection[];
  favoriteItems: StoredComboSelection[];
  history: StoredHistoryItem[];
}

export interface HydratedState {
  diagnosisInput: DiagnosisInput;
  results: EquipmentCombo[];
  compareList: EquipmentCombo[];
  favorites: EquipmentCombo[];
  history: DiagnosisHistoryItem[];
}

const GRIPS = ['셰이크핸드', '펜홀더', '일본식 펜홀더', '중국식 펜홀더'] as const;
const SPECIAL_KINDS = ['none', '롱핌', '숏핌', '미들핌플', '안티러버'] as const;
const SPECIAL_SIDES = ['단면 이질 러버', '양면 이질 러버'] as const;
const LEVELS = ['입문', '초급', '중급', '상급'] as const;
const STYLES = ['공격형', '올라운드', '수비형'] as const;
const DISTANCES = ['전진', '전중진', '중진'] as const;
const BUDGETS = ['입문 가성비', '중급 밸런스', '하이엔드'] as const;
const FEELS = ['부드러움', '균형', '단단함'] as const;
const CONCERNS: readonly PlayConcern[] = [
  '드라이브 회전 부족',
  '비거리 부족',
  '컨트롤 불안',
  '서브·리시브 안정성 부족',
  '라켓이 너무 무거움',
  '백핸드 전환이 느림',
  '블록이 자주 뜸',
  '타구감이 너무 딱딱함',
];

const bladeIds = new Set(BLADES.map((item) => item.id));
const rubberIds = new Set(RUBBERS.map((item) => item.id));

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isOneOf<T extends string>(value: unknown, values: readonly T[]): value is T {
  return typeof value === 'string' && values.includes(value as T);
}

function safeText(value: unknown, fallback: string, maxLength = 100): string {
  return typeof value === 'string' && value.trim()
    ? value.trim().slice(0, maxLength)
    : fallback;
}

export function sanitizeDiagnosisInput(value: unknown): DiagnosisInput {
  const source = isRecord(value) ? value : {};
  const isSpecialRubber = source.isSpecialRubber === true;
  const specialRubberKind = isSpecialRubber
    ? isOneOf(source.specialRubberKind, SPECIAL_KINDS) && source.specialRubberKind !== 'none'
      ? source.specialRubberKind
      : '숏핌'
    : 'none';

  const concerns = Array.isArray(source.concerns)
    ? Array.from(
        new Set(source.concerns.filter((item): item is PlayConcern => isOneOf(item, CONCERNS)))
      ).slice(0, CONCERNS.length)
    : [];

  const current = isRecord(source.currentEquipment) ? source.currentEquipment : null;
  const currentEquipment =
    current &&
    typeof current.bladeId === 'string' &&
    typeof current.fhRubberId === 'string' &&
    typeof current.bhRubberId === 'string' &&
    bladeIds.has(current.bladeId) &&
    rubberIds.has(current.fhRubberId) &&
    rubberIds.has(current.bhRubberId)
      ? {
          bladeId: current.bladeId,
          fhRubberId: current.fhRubberId,
          bhRubberId: current.bhRubberId,
        }
      : undefined;

  return {
    grip: isOneOf(source.grip, GRIPS) ? source.grip : DEFAULT_DIAGNOSIS_INPUT.grip,
    isSpecialRubber,
    specialRubberKind,
    specialRubberSide: isOneOf(source.specialRubberSide, SPECIAL_SIDES)
      ? source.specialRubberSide
      : DEFAULT_DIAGNOSIS_INPUT.specialRubberSide,
    level: isOneOf(source.level, LEVELS) ? source.level : DEFAULT_DIAGNOSIS_INPUT.level,
    style: isOneOf(source.style, STYLES) ? source.style : DEFAULT_DIAGNOSIS_INPUT.style,
    distance: isOneOf(source.distance, DISTANCES)
      ? source.distance
      : DEFAULT_DIAGNOSIS_INPUT.distance,
    concerns,
    budget: isOneOf(source.budget, BUDGETS) ? source.budget : DEFAULT_DIAGNOSIS_INPUT.budget,
    feel: isOneOf(source.feel, FEELS) ? source.feel : DEFAULT_DIAGNOSIS_INPUT.feel,
    upgradeMode: source.upgradeMode === true && Boolean(currentEquipment),
    ...(currentEquipment ? { currentEquipment } : {}),
  };
}

function extractComboId(value: unknown): string | null {
  if (typeof value === 'string') return value;
  if (isRecord(value) && typeof value.id === 'string') return value.id;
  return null;
}

function comboFromId(id: string, input: DiagnosisInput): EquipmentCombo | null {
  if (!id.startsWith('combo-')) return null;
  const [bladeId, fhId, bhId, ...rest] = id.slice('combo-'.length).split('__');
  if (!bladeId || !fhId || !bhId || rest.length > 0) return null;
  return buildComboFromIds(bladeId, fhId, bhId, '저장 조합', input);
}

function extractSavedCombos(
  value: unknown,
  fallbackInput: DiagnosisInput,
  limit: number
): StoredComboSelection[] {
  if (!Array.isArray(value)) return [];

  const items = value.flatMap((item): StoredComboSelection[] => {
    const id = extractComboId(item);
    if (!id) return [];
    const storedInput = isRecord(item)
      ? item.input ?? item.recommendationInput
      : undefined;
    return [{
      id,
      input: storedInput === undefined ? fallbackInput : sanitizeDiagnosisInput(storedInput),
    }];
  });
  return Array.from(new Map(items.map((item) => [item.id, item])).values()).slice(0, limit);
}

function hydrateCombos(items: StoredComboSelection[], limit: number): EquipmentCombo[] {
  return items
    .map(({ id, input }) => comboFromId(id, input))
    .filter((combo): combo is EquipmentCombo => combo !== null)
    .slice(0, limit);
}

function parseHistory(value: unknown): StoredHistoryItem[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((item, index): StoredHistoryItem[] => {
    if (!isRecord(item) || !isRecord(item.input)) return [];
    const input = sanitizeDiagnosisInput(item.input);
    const timestamp =
      typeof item.timestamp === 'string' && Number.isFinite(Date.parse(item.timestamp))
        ? item.timestamp
        : new Date(0).toISOString();
    return [{
      id: safeText(item.id, `history-${index}`, 80),
      timestamp,
      label: safeText(item.label, '이전 진단', 100),
      input,
    }];
  }).slice(0, 15);
}

export function parsePersistedState(raw: string | null): HydratedState | null {
  if (!raw) return null;

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return null;

    const diagnosisInput = sanitizeDiagnosisInput(parsed.diagnosisInput);
    const compareItems = extractSavedCombos(
      parsed.compareItems ?? parsed.compareIds ?? parsed.compareList,
      diagnosisInput,
      3
    );
    const favoriteItems = extractSavedCombos(
      parsed.favoriteItems ?? parsed.favoriteIds ?? parsed.favorites,
      diagnosisInput,
      100
    );
    const storedHistory = parseHistory(parsed.history);
    const results = recommendCombos(diagnosisInput);
    const history = storedHistory.flatMap((item): DiagnosisHistoryItem[] => {
      const combos = recommendCombos(item.input);
      if (combos.length === 0) return [];
      return [{ ...item, topCombo: combos[0], combos }];
    });

    return {
      diagnosisInput,
      results,
      compareList: hydrateCombos(compareItems, 3),
      favorites: hydrateCombos(favoriteItems, 100),
      history,
    };
  } catch {
    return null;
  }
}

export function serializePersistedState(state: HydratedState): string {
  const payload: StoredStateV3 = {
    version: 3,
    diagnosisInput: sanitizeDiagnosisInput(state.diagnosisInput),
    compareItems: state.compareList.slice(0, 3).map((combo) => ({
      id: combo.id,
      input: sanitizeDiagnosisInput(combo.recommendationInput ?? state.diagnosisInput),
    })),
    favoriteItems: state.favorites.slice(0, 100).map((combo) => ({
      id: combo.id,
      input: sanitizeDiagnosisInput(combo.recommendationInput ?? state.diagnosisInput),
    })),
    history: state.history.slice(0, 15).map(({ id, timestamp, label, input }) => ({
      id,
      timestamp,
      label,
      input: sanitizeDiagnosisInput(input),
    })),
  };
  return JSON.stringify(payload);
}
