import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DEFAULT_DIAGNOSIS_INPUT } from '../lib/presets';
import type { DiagnosisInput, SpecialRubberKind } from '../types';
import { recommendCombos } from './recommend';

function input(overrides: Partial<DiagnosisInput> = {}): DiagnosisInput {
  return {
    ...DEFAULT_DIAGNOSIS_INPUT,
    concerns: [...DEFAULT_DIAGNOSIS_INPUT.concerns],
    ...overrides,
  };
}

describe('추천 알고리즘 회귀 테스트', () => {
  it('입문자 추천 1순위에 아우터 카본을 배치하지 않는다', () => {
    const [top] = recommendCombos(input({ level: '입문', budget: '하이엔드' }));
    assert.ok(top);
    assert.notEqual(top.blade.structure, '아우터 카본');
  });

  it('일펜과 중펜 후보를 엄격히 분리한다', () => {
    const japanese = recommendCombos(input({ grip: '일본식 펜홀더' }));
    const chinese = recommendCombos(input({ grip: '중국식 펜홀더' }));

    assert.ok(japanese.length > 0 && japanese.every((combo) => combo.blade.gripTypes.includes('JP')));
    assert.ok(chinese.length > 0 && chinese.every((combo) => combo.blade.gripTypes.includes('CS')));
  });

  const specialCases: Array<[Exclude<SpecialRubberKind, 'none'>, string]> = [
    ['롱핌', '롱핌플'],
    ['숏핌', '숏핌플'],
    ['미들핌플', '미들핌플'],
    ['안티러버', '안티'],
  ];

  for (const [kind, expectedPip] of specialCases) {
    it(`${kind} 단면·양면 선택을 실제 러버 구성에 반영한다`, () => {
      const single = recommendCombos(input({
        isSpecialRubber: true,
        specialRubberKind: kind,
        specialRubberSide: '단면 이질 러버',
      }));
      const double = recommendCombos(input({
        isSpecialRubber: true,
        specialRubberKind: kind,
        specialRubberSide: '양면 이질 러버',
      }));

      assert.ok(single.length > 0);
      assert.ok(single.every((combo) => combo.fhRubber.pipType === '평면'));
      assert.ok(single.every((combo) => combo.bhRubber.pipType === expectedPip));
      assert.ok(double.length > 0);
      assert.ok(double.every((combo) => combo.fhRubber.pipType === expectedPip));
      assert.ok(double.every((combo) => combo.bhRubber.pipType === expectedPip));
    });
  }

  it('예산 등급이 달라지면 추천 결과도 달라진다', () => {
    const affordable = recommendCombos(input({ budget: '입문 가성비' })).map((combo) => combo.id);
    const premium = recommendCombos(input({ budget: '하이엔드' })).map((combo) => combo.id);
    assert.notDeepEqual(affordable, premium);
  });

  it('업그레이드 모드는 동일 조합을 제외하고 현재 장비 대비 보정을 적용한다', () => {
    const baseInput = input({
      level: '중급',
      concerns: ['비거리 부족'],
      budget: '중급 밸런스',
    });
    const [current] = recommendCombos(baseInput);
    assert.ok(current);

    const upgrades = recommendCombos({
      ...baseInput,
      upgradeMode: true,
      currentEquipment: {
        bladeId: current.blade.id,
        fhRubberId: current.fhRubber.id,
        bhRubberId: current.bhRubber.id,
      },
    });

    assert.ok(upgrades.length > 0);
    assert.ok(upgrades.every((combo) => combo.id !== current.id));
    assert.ok(upgrades.some((combo) => combo.scoreBreakdown.upgradeAdjustment !== 0));
  });
});
