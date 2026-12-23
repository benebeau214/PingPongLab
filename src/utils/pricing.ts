import type { BudgetTier, EquipmentCombo } from '../types';
import { BLADES, RUBBERS } from './recommend';

export interface BudgetPriceRange {
  minimum: number;
  maximum: number;
}

function parsePriceTag(priceTag: string): number {
  const match = priceTag.match(/(\d+)\s*만원/);
  if (!match) {
    throw new Error(`가격 태그 형식이 올바르지 않습니다: ${priceTag}`);
  }
  return Number(match[1]);
}

function getPriceRange(prices: number[]): BudgetPriceRange {
  if (prices.length === 0) {
    throw new Error('해당 예산 구간에 표시할 제품 가격이 없습니다.');
  }
  return {
    minimum: Math.min(...prices),
    maximum: Math.max(...prices),
  };
}

export function getBudgetPriceRange(budget: BudgetTier): BudgetPriceRange {
  const bladePrices = BLADES
    .filter((blade) => blade.priceBand === budget)
    .map((blade) => parsePriceTag(blade.priceTag));
  const rubberPrices = RUBBERS
    .filter((rubber) => rubber.priceBand === budget)
    .map((rubber) => parsePriceTag(rubber.priceTag));
  const bladeRange = getPriceRange(bladePrices);
  const rubberRange = getPriceRange(rubberPrices);

  return {
    minimum: bladeRange.minimum + rubberRange.minimum * 2,
    maximum: bladeRange.maximum + rubberRange.maximum * 2,
  };
}

export function getComboPriceEstimate(combo: EquipmentCombo): number {
  return (
    parsePriceTag(combo.blade.priceTag) +
    parsePriceTag(combo.fhRubber.priceTag) +
    (combo.isSingleSided ? 0 : parsePriceTag(combo.bhRubber.priceTag))
  );
}
