import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DEFAULT_DIAGNOSIS_INPUT } from '../lib/presets';
import type { DiagnosisInput, PriceBand, SpecialRubberKind } from '../types';
import { BLADES, RUBBERS, recommendCombos } from './recommend';
import { getBudgetPriceRange, getComboPriceEstimate } from './pricing';

function input(overrides: Partial<DiagnosisInput> = {}): DiagnosisInput {
  return {
    ...DEFAULT_DIAGNOSIS_INPUT,
    concerns: [...DEFAULT_DIAGNOSIS_INPUT.concerns],
    ...overrides,
  };
}

describe('추천 알고리즘 회귀 테스트', () => {
  it('블레이드 구조와 러버 종류별 대표 제품을 고르게 유지한다', () => {
    const bladeStructures = new Map<string, number>();
    const rubberPipTypes = new Map<string, number>();
    const rubberHardness = new Map<string, number>();

    for (const blade of BLADES) {
      bladeStructures.set(blade.structure, (bladeStructures.get(blade.structure) ?? 0) + 1);
    }
    for (const rubber of RUBBERS) {
      rubberPipTypes.set(rubber.pipType, (rubberPipTypes.get(rubber.pipType) ?? 0) + 1);
      rubberHardness.set(rubber.hardness, (rubberHardness.get(rubber.hardness) ?? 0) + 1);
    }

    for (const structure of ['5겹 순수 합판', '7겹 순수 합판', '이너 카본', '아우터 카본', '단판 히노키']) {
      assert.ok((bladeStructures.get(structure) ?? 0) >= 4, `${structure} 후보가 부족합니다.`);
    }
    for (const pipType of ['평면', '숏핌플', '미들핌플', '롱핌플', '안티']) {
      assert.ok((rubberPipTypes.get(pipType) ?? 0) >= 1, `${pipType} 후보가 없습니다.`);
    }
    for (const hardness of ['소프트', '미디엄', '하드']) {
      assert.ok((rubberHardness.get(hardness) ?? 0) >= 3, `${hardness} 경도 후보가 부족합니다.`);
    }
  });

  it('실구매 가격 구간은 블레이드와 러버별 가격 범위를 적용한다', () => {
    const bandForPrice = (price: number, entryMax: number, middleMax: number): PriceBand => {
      if (price <= entryMax) return '입문 가성비';
      if (price <= middleMax) return '중급 밸런스';
      return '하이엔드';
    };
    const priceInTenThousands = (priceTag: string) => {
      const match = priceTag.match(/\d+/);
      assert.ok(match, `가격 태그 형식이 올바르지 않습니다: ${priceTag}`);
      return Number(match[0]);
    };

    for (const blade of BLADES) {
      assert.equal(blade.priceBand, bandForPrice(priceInTenThousands(blade.priceTag), 6, 15), blade.name);
    }
    for (const rubber of RUBBERS) {
      assert.equal(rubber.priceBand, bandForPrice(priceInTenThousands(rubber.priceTag), 3, 6), rubber.name);
    }
  });

  it('예산 구간 범위와 추천 조합 총액을 가격 태그에서 계산한다', () => {
    assert.deepEqual(getBudgetPriceRange('입문 가성비'), { minimum: 9, maximum: 12 });
    assert.deepEqual(getBudgetPriceRange('중급 밸런스'), { minimum: 15, maximum: 26 });
    assert.deepEqual(getBudgetPriceRange('하이엔드'), { minimum: 30, maximum: 63 });

    for (const budget of ['입문 가성비', '중급 밸런스', '하이엔드'] as const) {
      const combos = recommendCombos(input({ budget }));
      const range = getBudgetPriceRange(budget);
      assert.ok(combos.length > 0, `${budget} 예산에 맞는 조합이 없습니다.`);
      for (const combo of combos) {
        const total = getComboPriceEstimate(combo);
        assert.ok(total <= range.maximum, `${budget} 상한 초과: ${total}만원`);
        if (budget !== '하이엔드') {
          assert.ok(total >= range.minimum, `${budget} 하한 미달: ${total}만원`);
        }
      }
    }

    for (const budget of ['입문 가성비', '중급 밸런스', '하이엔드'] as const) {
      const japanese = recommendCombos(input({ grip: '일본식 펜홀더', budget }));
      const japaneseRange = getBudgetPriceRange(budget, 1);
      assert.ok(japanese.length > 0, `일본식 펜홀더 ${budget} 예산에 맞는 조합이 없습니다.`);
      for (const combo of japanese) {
        const total = getComboPriceEstimate(combo);
        assert.ok(total <= japaneseRange.maximum);
        if (budget !== '하이엔드') {
          assert.ok(total >= japaneseRange.minimum);
        }
      }
    }

    assert.equal(
      recommendCombos(input({
        grip: '일본식 펜홀더',
        budget: '입문 가성비',
        isSpecialRubber: true,
        specialRubberKind: '숏핌',
      })).length,
      0
    );
  });

  it('입문자 추천 1순위에 아우터 카본을 배치하지 않는다', () => {
    const [top] = recommendCombos(input({ level: '입문', budget: '하이엔드' }));
    assert.ok(top);
    assert.notEqual(top.blade.structure, '아우터 카본');
  });

  it('일펜과 중펜 후보를 엄격히 분리한다', () => {
    const japanese = recommendCombos(input({ grip: '일본식 펜홀더' }));
    const chinese = recommendCombos(input({ grip: '중국식 펜홀더' }));

    assert.ok(japanese.length > 0 && japanese.every((combo) => combo.blade.gripTypes.includes('JP')));
    assert.ok(japanese.every((combo) => combo.fhRubber.id === combo.bhRubber.id));
    assert.ok(chinese.length > 0 && chinese.every((combo) => combo.blade.gripTypes.includes('CS')));
    assert.equal(japanese[0].isSingleSided, true);
    assert.equal(
      getComboPriceEstimate(japanese[0]),
      Number(japanese[0].blade.priceTag.match(/\d+/)?.[0]) +
        Number(japanese[0].fhRubber.priceTag.match(/\d+/)?.[0])
    );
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
    const baseInput = input({
      level: '중급',
      style: '올라운드',
      distance: '전중진',
      concerns: ['드라이브 회전 부족', '서브·리시브 안정성 부족'],
      feel: '균형',
    });
    const affordable = recommendCombos({ ...baseInput, budget: '입문 가성비' }).map((combo) => combo.id);
    const balanced = recommendCombos({ ...baseInput, budget: '중급 밸런스' }).map((combo) => combo.id);
    const premium = recommendCombos({ ...baseInput, budget: '하이엔드' }).map((combo) => combo.id);

    assert.notDeepEqual(affordable, balanced);
    assert.notDeepEqual(balanced, premium);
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
