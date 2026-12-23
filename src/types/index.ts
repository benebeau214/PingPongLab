export interface EquipmentStats {
  speed: number;
  spin: number;
  control: number;
  stability: number;
  dwell: number;
}

export type BladeStructure =
  | '단판 히노키'
  | '5겹 순수 합판'
  | '7겹 순수 합판'
  | '이너 카본'
  | '아우터 카본';

export type BladeGripCode = 'FL' | 'ST' | 'AN' | 'CS' | 'JP';

export type WeightClass = '경량' | '표준' | '중량';

export type FeelPreference = '부드러움' | '균형' | '단단함';

export type RubberHardness = '소프트' | '미디엄' | '하드';

export type RubberType = '하이텐션' | '점착' | '미점착' | '핌플' | '안티';

export type PipType = '평면' | '숏핌플' | '미들핌플' | '롱핌플' | '안티';

export type RecommendedSide = 'FH' | 'BH' | 'BOTH';

export type GripType = '셰이크핸드' | '펜홀더' | '일본식 펜홀더' | '중국식 펜홀더';

export type RubberSideConfig = '단면 이질 러버' | '양면 이질 러버';

export type SpecialRubberKind = 'none' | '롱핌' | '숏핌' | '미들핌플' | '안티러버';

export type SkillLevel = '입문' | '초급' | '중급' | '상급';

export type PlayStyle = '공격형' | '올라운드' | '수비형';

export type PlayDistance = '전진' | '전중진' | '중진';

export type PriceBand = '입문 가성비' | '중급 밸런스' | '하이엔드';

export type BudgetTier = PriceBand;

export interface Blade {
  id: string;
  name: string;
  brand: string;
  structure: BladeStructure;
  fiber: string;
  gripTypes: BladeGripCode[];
  weightClass: WeightClass;
  feel: FeelPreference;
  levelRange: SkillLevel[];
  styleTags: string[];
  priceBand: PriceBand;
  priceTag: string;
  stats: EquipmentStats;
  warnings: string[];
  summary: string;
}

export interface Rubber {
  id: string;
  name: string;
  brand: string;
  type: RubberType;
  pipType: PipType;
  hardness: RubberHardness;
  recommendedSide: RecommendedSide;
  weightClass: WeightClass;
  levelRange: SkillLevel[];
  styleTags: string[];
  priceBand: PriceBand;
  priceTag: string;
  synergyTags: string[];
  stats: EquipmentStats;
  warnings: string[];
  summary: string;
}

export type PlayConcern =
  | '드라이브 회전 부족'
  | '비거리 부족'
  | '컨트롤 불안'
  | '서브·리시브 안정성 부족'
  | '라켓이 너무 무거움'
  | '백핸드 전환이 느림'
  | '블록이 자주 뜸'
  | '타구감이 너무 딱딱함';

export interface CurrentEquipmentSelection {
  bladeId: string;
  fhRubberId: string;
  bhRubberId: string;
}

export interface DiagnosisInput {
  grip: GripType;
  isSpecialRubber: boolean;
  specialRubberKind: SpecialRubberKind;
  specialRubberSide: RubberSideConfig;
  level: SkillLevel;
  style: PlayStyle;
  distance: PlayDistance;
  concerns: PlayConcern[];
  budget: BudgetTier;
  feel: FeelPreference;
  upgradeMode?: boolean;
  currentEquipment?: CurrentEquipmentSelection;
}

export interface ScoreBreakdown {
  levelScore: number;
  styleDistanceScore: number;
  concernScore: number;
  budgetScore: number;
  feelScore: number;
  synergyBonus: number;
  upgradeAdjustment: number;
  penalty: number;
  totalScore: number;
}

export interface EquipmentCombo {
  id: string;
  label: string;
  isSingleSided?: boolean;
  recommendationInput?: DiagnosisInput;
  blade: Blade;
  fhRubber: Rubber;
  bhRubber: Rubber;
  matchScore: number; // UI에 '적합도 점수'로 표시되는 45-99 범위의 상대 점수
  reasons: string[]; // max 4
  warnings: string[];
  combinedStats: EquipmentStats;
  scoreBreakdown: ScoreBreakdown;
  isDifficultForBeginner: boolean;
  createdAt?: string;
}

export interface DiagnosisHistoryItem {
  id: string;
  timestamp: string;
  label: string;
  input: DiagnosisInput;
  topCombo: EquipmentCombo;
  combos: EquipmentCombo[];
}

export interface SavedPresetInfo {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  statsFocus: string;
  input: DiagnosisInput;
}
