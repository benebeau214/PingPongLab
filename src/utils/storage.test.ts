import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DEFAULT_DIAGNOSIS_INPUT } from '../lib/presets';
import { recommendCombos } from './recommend';
import { parsePersistedState, serializePersistedState } from './storage';

describe('저장 데이터 검증과 마이그레이션', () => {
  it('깨진 JSON은 안전하게 거부한다', () => {
    assert.equal(parsePersistedState('{not-json'), null);
  });

  it('잘못된 필드는 기본값으로 보정하고 NaN 점수를 만들지 않는다', () => {
    const state = parsePersistedState(JSON.stringify({
      diagnosisInput: {
        level: '전설',
        budget: 999,
        concerns: ['없는 고민', null],
        upgradeMode: true,
        currentEquipment: { bladeId: 'missing' },
      },
      compareIds: [null, 123, 'invalid-combo'],
      favoriteIds: 'not-an-array',
      history: [{ input: null }],
    }));

    assert.ok(state);
    assert.equal(state.diagnosisInput.level, DEFAULT_DIAGNOSIS_INPUT.level);
    assert.equal(state.diagnosisInput.upgradeMode, false);
    assert.deepEqual(state.diagnosisInput.concerns, []);
    assert.deepEqual(state.compareList, []);
    assert.ok(state.results.every((combo) => Number.isFinite(combo.scoreBreakdown.totalScore)));
  });

  it('이전 전체 객체 저장값에서 입력과 장비 ID만 추출한다', () => {
    const [combo] = recommendCombos(DEFAULT_DIAGNOSIS_INPUT);
    const legacy = JSON.stringify({
      diagnosisInput: DEFAULT_DIAGNOSIS_INPUT,
      results: [combo],
      compareList: [combo],
      favorites: [combo],
      history: [{
        id: 'legacy-history',
        timestamp: '2026-12-22T00:00:00.000Z',
        label: '레거시 진단',
        input: DEFAULT_DIAGNOSIS_INPUT,
        topCombo: combo,
        combos: [combo],
      }],
    });
    const state = parsePersistedState(legacy);

    assert.ok(state);
    assert.equal(state.compareList[0]?.id, combo.id);
    assert.equal(state.favorites[0]?.id, combo.id);
    assert.equal(state.history[0]?.id, 'legacy-history');
  });

  it('새 저장값에는 추천 결과와 장비 전체 객체를 포함하지 않는다', () => {
    const state = parsePersistedState(JSON.stringify({
      diagnosisInput: DEFAULT_DIAGNOSIS_INPUT,
      compareIds: [],
      favoriteIds: [],
      history: [],
    }));
    assert.ok(state);

    const serialized = JSON.parse(serializePersistedState(state)) as Record<string, unknown>;
    assert.equal(serialized.version, 2);
    assert.equal('results' in serialized, false);
    assert.equal('compareList' in serialized, false);
    assert.ok(Array.isArray(serialized.compareIds));
  });
});
