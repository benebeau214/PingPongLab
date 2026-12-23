import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { DEFAULT_DIAGNOSIS_INPUT, STYLE_PRESETS } from '../lib/presets';
import { generateRecommendations } from '../lib/recommender';
import {
  LEGACY_STORAGE_KEYS,
  STORAGE_KEY,
  parsePersistedState,
  serializePersistedState,
  type HydratedState,
} from '../utils/storage';
import type {
  DiagnosisHistoryItem,
  DiagnosisInput,
  EquipmentCombo,
} from '../types';

interface PingPongLabContextValue {
  diagnosisInput: DiagnosisInput;
  results: EquipmentCombo[];
  compareList: EquipmentCombo[];
  favorites: EquipmentCombo[];
  history: DiagnosisHistoryItem[];
  toastMessage: string | null;
  setDiagnosisInput: (updater: DiagnosisInput | ((prev: DiagnosisInput) => DiagnosisInput)) => void;
  runDiagnosis: (overrideInput?: DiagnosisInput, customLabel?: string) => EquipmentCombo[];
  toggleCompare: (combo: EquipmentCombo) => boolean;
  replaceCompareList: (combos: EquipmentCombo[], message?: string) => void;
  removeCompare: (comboId: string) => void;
  clearCompare: () => void;
  toggleFavorite: (combo: EquipmentCombo) => void;
  isCompared: (comboId: string) => boolean;
  isFavorited: (comboId: string) => boolean;
  restoreHistoryItem: (item: DiagnosisHistoryItem) => void;
  deleteHistoryItem: (id: string) => void;
  clearHistory: () => void;
  showToast: (message: string) => void;
}

const PingPongLabContext = createContext<PingPongLabContextValue | null>(null);

interface InitialState {
  state: HydratedState;
  storageReadFailed: boolean;
}

const STORAGE_FAILURE_MESSAGE = '브라우저 저장 공간에 접근할 수 없어 변경 사항을 저장하지 못했습니다.';

function loadInitialState(): InitialState {
  const keys = [STORAGE_KEY, ...LEGACY_STORAGE_KEYS];
  let storageReadFailed = false;
  for (const key of keys) {
    try {
      const state = parsePersistedState(localStorage.getItem(key));
      if (state) return { state, storageReadFailed };
    } catch {
      storageReadFailed = true;
    }
  }

  const starterInput = STYLE_PRESETS[0].input;
  return {
    state: {
      diagnosisInput: starterInput,
      results: generateRecommendations(starterInput),
      compareList: [],
      favorites: [],
      history: [],
    },
    storageReadFailed,
  };
}

function buildHistoryLabel(input: DiagnosisInput): string {
  const parts: string[] = [input.level, input.grip, input.style];
  if (input.isSpecialRubber && input.specialRubberKind !== 'none') {
    parts.push(input.specialRubberKind);
  }
  return parts.join(' · ');
}

export function PingPongLabProvider({ children }: { children: ReactNode }) {
  const [initial] = useState<InitialState>(loadInitialState);
  const [diagnosisInput, setDiagnosisInputState] = useState<DiagnosisInput>(initial.state.diagnosisInput);
  const [results, setResults] = useState<EquipmentCombo[]>(initial.state.results);
  const [compareList, setCompareList] = useState<EquipmentCombo[]>(initial.state.compareList);
  const [favorites, setFavorites] = useState<EquipmentCombo[]>(initial.state.favorites);
  const [history, setHistory] = useState<DiagnosisHistoryItem[]>(initial.state.history);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    if (initial.storageReadFailed) {
      setToastMessage(STORAGE_FAILURE_MESSAGE);
    }
  }, [initial.storageReadFailed]);

  useEffect(() => {
    try {
      const payload: HydratedState = {
        diagnosisInput,
        results,
        compareList,
        favorites,
        history,
      };
      localStorage.setItem(STORAGE_KEY, serializePersistedState(payload));
    } catch {
      setToastMessage(STORAGE_FAILURE_MESSAGE);
      return;
    }

    try {
      LEGACY_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
    } catch {
      setToastMessage('데이터는 저장했지만 이전 저장 데이터 정리에 실패했습니다.');
    }
  }, [diagnosisInput, results, compareList, favorites, history]);

  const setDiagnosisInput = useCallback(
    (updater: DiagnosisInput | ((prev: DiagnosisInput) => DiagnosisInput)) => {
      setDiagnosisInputState((prev) =>
        typeof updater === 'function' ? updater(prev) : updater
      );
    },
    []
  );

  const runDiagnosis = useCallback(
    (overrideInput?: DiagnosisInput, customLabel?: string): EquipmentCombo[] => {
      const targetInput = overrideInput ?? diagnosisInput;
      if (overrideInput) {
        setDiagnosisInputState(overrideInput);
      }
      const nextResults = generateRecommendations(targetInput);
      setResults(nextResults);

      if (nextResults.length > 0) {
        const record: DiagnosisHistoryItem = {
          id: `hist-${Date.now()}`,
          timestamp: new Date().toISOString(),
          label: customLabel ?? buildHistoryLabel(targetInput),
          input: targetInput,
          topCombo: nextResults[0],
          combos: nextResults,
        };
        setHistory((prev) => [record, ...prev.slice(0, 14)]);
      }

      return nextResults;
    },
    [diagnosisInput]
  );

  const isCompared = useCallback(
    (comboId: string) => compareList.some((c) => c.id === comboId),
    [compareList]
  );

  const isFavorited = useCallback(
    (comboId: string) => favorites.some((c) => c.id === comboId),
    [favorites]
  );

  const toggleCompare = useCallback(
    (combo: EquipmentCombo): boolean => {
      if (compareList.some((c) => c.id === combo.id)) {
        setCompareList((prev) => prev.filter((c) => c.id !== combo.id));
        showToast('비교함에서 제외했습니다.');
        return false;
      }
      if (compareList.length >= 3) {
        showToast('비교함은 최대 3개까지 담을 수 있습니다.');
        return false;
      }
      setCompareList((prev) => {
        if (prev.some((c) => c.id === combo.id) || prev.length >= 3) return prev;
        return [...prev, combo];
      });
      showToast(`비교함에 담았습니다 (${compareList.length + 1}/3).`);
      return true;
    },
    [compareList, showToast]
  );

  const replaceCompareList = useCallback(
    (combos: EquipmentCombo[], message?: string) => {
      const unique: EquipmentCombo[] = [];
      for (const combo of combos) {
        if (!unique.some((c) => c.id === combo.id)) {
          unique.push(combo);
        }
        if (unique.length >= 3) break;
      }
      setCompareList(unique);
      if (message) {
        showToast(message);
      } else {
        showToast(`비교함에 ${unique.length}개 조합을 담았습니다.`);
      }
    },
    [showToast]
  );

  const removeCompare = useCallback((comboId: string) => {
    setCompareList((prev) => prev.filter((c) => c.id !== comboId));
  }, []);

  const clearCompare = useCallback(() => {
    setCompareList([]);
    showToast('비교함을 비웠습니다.');
  }, [showToast]);

  const toggleFavorite = useCallback(
    (combo: EquipmentCombo) => {
      if (favorites.some((c) => c.id === combo.id)) {
        setFavorites((prev) => prev.filter((c) => c.id !== combo.id));
        showToast('찜 목록에서 삭제했습니다.');
      } else {
        setFavorites((prev) => [combo, ...prev]);
        showToast('찜 목록에 저장했습니다.');
      }
    },
    [favorites, showToast]
  );

  const restoreHistoryItem = useCallback(
    (item: DiagnosisHistoryItem) => {
      setDiagnosisInputState(item.input);
      setResults(generateRecommendations(item.input));
      showToast('이전 진단 결과를 불러왔습니다.');
    },
    [showToast]
  );

  const deleteHistoryItem = useCallback((id: string) => {
    setHistory((prev) => prev.filter((h) => h.id !== id));
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    showToast('진단 기록을 모두 삭제했습니다.');
  }, [showToast]);

  return (
    <PingPongLabContext.Provider
      value={{
        diagnosisInput,
        results,
        compareList,
        favorites,
        history,
        toastMessage,
        setDiagnosisInput,
        runDiagnosis,
        toggleCompare,
        replaceCompareList,
        removeCompare,
        clearCompare,
        toggleFavorite,
        isCompared,
        isFavorited,
        restoreHistoryItem,
        deleteHistoryItem,
        clearHistory,
        showToast,
      }}
    >
      {children}
    </PingPongLabContext.Provider>
  );
}

export function usePingPongLab(): PingPongLabContextValue {
  const ctx = useContext(PingPongLabContext);
  if (!ctx) {
    throw new Error('usePingPongLab must be used within a PingPongLabProvider');
  }
  return ctx;
}
