import type { EquipmentCombo } from '../types';

export { getBudgetPriceRange } from './recommend';

function parsePriceTag(priceTag: string): number {
  const match = priceTag.match(/(\d+)\s*만원/);
  if (!match) {
    throw new Error(`가격 태그 형식이 올바르지 않습니다: ${priceTag}`);
  }
  return Number(match[1]);
}

export function getComboPriceEstimate(combo: EquipmentCombo): number {
  return (
    parsePriceTag(combo.blade.priceTag) +
    parsePriceTag(combo.fhRubber.priceTag) +
    (combo.isSingleSided ? 0 : parsePriceTag(combo.bhRubber.priceTag))
  );
}
