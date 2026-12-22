import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { DEFAULT_DIAGNOSIS_INPUT, STYLE_PRESETS } from '../lib/presets';
import { generateRecommendations } from '../lib/recommender';
import type {
  DiagnosisHistoryItem,
  DiagnosisInput,
  EquipmentCombo,
} from '../types';

const STORAGE_KEY = 'pingponglab_state_v1';
const LEGACY_STORAGE_KEY = 'spinmatch_state_v2';

interface PersistedState {
  diagnosisInput: DiagnosisInput;
  results: EquipmentCombo[];
  compareList: EquipmentCombo[];
  favorites: EquipmentCombo[];
  history: DiagnosisHistoryItem[];
}

interface SpinMatchContextValue {
  diagnosisInput: DiagnosisInput;
  results: EquipmentCombo[];
  compareList: EquipmentCombo[];
  favorites: EquipmentCombo[];
  history: DiagnosisHistoryItem[];
  toastMessage: string | null;
  setDiagnosisInput: (updater: DiagnosisInput | ((prev: DiagnosisInput) => DiagnosisInput)) => void;
  runDiagnosis: (overrideInput?: DiagnosisInput, customLabel?: string) => EquipmentCombo[];
  toggleCompare: (combo: EquipmentCombo) => boolean;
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

const SpinMatchContext = createContext<SpinMatchContextValue | null>(null);

function loadInitialState(): PersistedState {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      const input = parsed.diagnosisInput ?? DEFAULT_DIAGNOSIS_INPUT;
      const results =
        Array.isArray(parsed.results) && parsed.results.length > 0
          ? parsed.results
          : generateRecommendations(input);
      return {
        diagnosisInput: input,
        results,
        compareList: Array.isArray(parsed.compareList) ? parsed.compareList.slice(0, 3) : [],
        favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
        history: Array.isArray(parsed.history) ? parsed.history : [],
      };
    }
  } catch {
    // Fallback cleanly if storage is unavailable or corrupted
  }

  const starterInput = STYLE_PRESETS[0].input;
  return {
    diagnosisInput: starterInput,
    results: generateRecommendations(starterInput),
    compareList: [],
    favorites: [],
    history: [],
  };
}

function buildHistoryLabel(input: DiagnosisInput): string {
  const parts: string[] = [input.level, input.grip, input.style];
  if (input.isSpecialRubber && input.specialRubberKind !== 'none') {
    parts.push(input.specialRubberKind);
  }
  return parts.join(' · ');
}

export function SpinMatchProvider({ children }: { children: ReactNode }) {
  const [initial] = useState<PersistedState>(loadInitialState);
  const [diagnosisInput, setDiagnosisInputState] = useState<DiagnosisInput>(initial.diagnosisInput);
  const [results, setResults] = useState<EquipmentCombo[]>(initial.results);
  const [compareList, setCompareList] = useState<EquipmentCombo[]>(initial.compareList);
  const [favorites, setFavorites] = useState<EquipmentCombo[]>(initial.favorites);
  const [history, setHistory] = useState<DiagnosisHistoryItem[]>(initial.history);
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
    try {
      const payload: PersistedState = {
        diagnosisInput,
        results,
        compareList,
        favorites,
        history,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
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
      setCompareList((prev) => [...prev, combo]);
      showToast(`비교함에 담았습니다 (${compareList.length + 1}/3).`);
      return true;
    },
    [compareList, showToast]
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
      setResults(item.combos);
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
    <SpinMatchContext.Provider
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
    </SpinMatchContext.Provider>
  );
}

export function useSpinMatch(): SpinMatchContextValue {
  const ctx = useContext(SpinMatchContext);
  if (!ctx) {
    throw new Error('useSpinMatch must be used within a SpinMatchProvider');
  }
  return ctx;
}
