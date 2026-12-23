import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { PingPongLabProvider } from '../context/PingPongLabContext';
import { DEFAULT_DIAGNOSIS_INPUT } from '../lib/presets';
import type { DiagnosisInput } from '../types';
import { STORAGE_KEY } from '../utils/storage';
import { ResultPage } from './ResultPage';

function renderResultPage(input: DiagnosisInput): string {
  const savedState = JSON.stringify({
    version: 3,
    diagnosisInput: input,
    compareItems: [],
    favoriteItems: [],
    history: [],
  });
  const originalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key: string) => key === STORAGE_KEY ? savedState : null,
      setItem: () => undefined,
      removeItem: () => undefined,
    },
  });

  try {
    return renderToStaticMarkup(
      <MemoryRouter initialEntries={['/result']}>
        <PingPongLabProvider>
          <ResultPage />
        </PingPongLabProvider>
      </MemoryRouter>
    );
  } finally {
    if (originalStorage) {
      Object.defineProperty(globalThis, 'localStorage', originalStorage);
    } else {
      delete (globalThis as { localStorage?: Storage }).localStorage;
    }
  }
}

describe('추천 결과 화면', () => {
  it('일본식 펜홀더에는 단면 러버와 합산 가격만 표시한다', () => {
    const markup = renderResultPage({
      ...DEFAULT_DIAGNOSIS_INPUT,
      grip: '일본식 펜홀더',
      budget: '입문 가성비',
    });

    assert.match(markup, /러버 \(단면\)/);
    assert.doesNotMatch(markup, /백핸드 \(BH\)/);
    assert.match(markup, /총합 약 \d+만원/);
  });

  it('예산 범위에 맞는 조합이 없으면 안내 메시지를 표시한다', () => {
    const markup = renderResultPage({
      ...DEFAULT_DIAGNOSIS_INPUT,
      grip: '일본식 펜홀더',
      budget: '입문 가성비',
      isSpecialRubber: true,
      specialRubberKind: '숏핌',
    });

    assert.match(markup, /선택한 조건과 예산 가격 범위에 맞는 조합을 찾지 못했습니다/);
  });
});
