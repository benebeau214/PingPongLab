import type { DiagnosisInput, SavedPresetInfo } from '../types';

export const PRESET_IMAGE_HERO = '/src/assets/images/hero_racket_clean_1797939254636.jpg';
export const PRESET_IMAGE_CATALOG = '/src/assets/images/catalog_blade_structures_1797940024226.jpg';

export const STYLE_PRESETS: SavedPresetInfo[] = [
  {
    id: 'drive-starter',
    title: '드라이브 입문형',
    subtitle: '5겹 순수 합판 · 소프트 밸런스',
    description: '기본 스윙을 교정하면서 공을 오래 안아주는 감각으로 안정적인 드라이브 아크를 형성합니다.',
    imageUrl: '/src/assets/images/preset_drive_starter_1797938811352.jpg',
    statsFocus: '컨트롤·체류감 우선',
    input: {
      grip: '셰이크핸드',
      isSpecialRubber: false,
      specialRubberKind: 'none',
      specialRubberSide: '단면 이질 러버',
      level: '입문',
      style: '올라운드',
      distance: '전진',
      concerns: ['컨트롤 불안', '드라이브 회전 부족'],
      budget: '입문 가성비',
      feel: '부드러움',
    },
  },
  {
    id: 'spin-allround',
    title: '회전 중시 올라운드',
    subtitle: '이너 카본 · 점착/하이텐션 조합',
    description: '전중진 랠리에서 서브와 드라이브의 회전량을 극대화하며 안정적인 연결력을 유지합니다.',
    imageUrl: '/src/assets/images/preset_spin_allround_1797938811308.jpg',
    statsFocus: '회전·안정성 우선',
    input: {
      grip: '셰이크핸드',
      isSpecialRubber: false,
      specialRubberKind: 'none',
      specialRubberSide: '단면 이질 러버',
      level: '중급',
      style: '올라운드',
      distance: '전중진',
      concerns: ['드라이브 회전 부족', '서브·리시브 안정성 부족'],
      budget: '중급 밸런스',
      feel: '균형',
    },
  },
  {
    id: 'power-attack',
    title: '파워 공격형',
    subtitle: '아우터 카본 · 하드 하이텐션',
    description: '전진 카운터와 중진 맞드라이브에서 빠른 이탈과 직선적인 한 방 파워를 이끌어냅니다.',
    imageUrl: '/src/assets/images/preset_power_attack_1797938810521.jpg',
    statsFocus: '스피드·위력 우선',
    input: {
      grip: '셰이크핸드',
      isSpecialRubber: false,
      specialRubberKind: 'none',
      specialRubberSide: '단면 이질 러버',
      level: '상급',
      style: '공격형',
      distance: '전중진',
      concerns: ['비거리 부족'],
      budget: '하이엔드',
      feel: '단단함',
    },
  },
];

export const DEFAULT_DIAGNOSIS_INPUT: DiagnosisInput = {
  grip: '셰이크핸드',
  isSpecialRubber: false,
  specialRubberKind: 'none',
  specialRubberSide: '단면 이질 러버',
  level: '입문',
  style: '올라운드',
  distance: '전중진',
  concerns: [],
  budget: '중급 밸런스',
  feel: '균형',
};

export const DEMO_FILL_PRESETS: { id: string; label: string; description: string; input: DiagnosisInput }[] = [
  {
    id: 'demo-beginner',
    label: '입문 셰이크 (안정형)',
    description: '컨트롤 불안 고민 · 가성비 부드러운 조합',
    input: STYLE_PRESETS[0].input,
  },
  {
    id: 'demo-intermediate-pimple',
    label: '중급 이질 (백 롱핌플)',
    description: '단면 롱핌플 수비/올라운드 · 블록 안정',
    input: {
      grip: '셰이크핸드',
      isSpecialRubber: true,
      specialRubberKind: '롱핌',
      specialRubberSide: '단면 이질 러버',
      level: '중급',
      style: '수비형',
      distance: '전진',
      concerns: ['블록이 자주 뜸', '서브·리시브 안정성 부족'],
      budget: '중급 밸런스',
      feel: '부드러움',
    },
  },
  {
    id: 'demo-advanced-power',
    label: '상급 공격 (하이엔드)',
    description: '아우터 카본 + 하드 러버 · 비거리 해결',
    input: STYLE_PRESETS[2].input,
  },
];
