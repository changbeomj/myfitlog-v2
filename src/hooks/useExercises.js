import { useState, useEffect, useCallback } from 'react';
import {
  translateCategory,
  translateEquipment,
  translateExerciseName,
  translateMuscleKorean,
  translateRemainingNames,
  getKoreanExerciseGuide,
  stripHtml,
} from '../utils/translations';
import { getRecommendedPreset } from '../utils/constants';

const WGER_ENDPOINT = 'https://wger.de/api/v2/exerciseinfo/?limit=60';

function mapExerciseItem(item) {
  const engTranslation = item.translations?.find((t) => t.language === 2);
  if (!engTranslation || !engTranslation.name) return null;

  const koreanCategory = translateCategory(item.category?.name);
  const mappedName = translateExerciseName(engTranslation.name);
  const equipmentList = Array.isArray(item.equipment)
    ? item.equipment.map((eq) => translateEquipment(eq?.name)).filter(Boolean)
    : [];
  const muscles = Array.isArray(item.muscles)
    ? item.muscles.map((m) => translateMuscleKorean(m)).filter(Boolean)
    : [];
  const secondaryMuscles = Array.isArray(item.muscles_secondary)
    ? item.muscles_secondary.map((m) => translateMuscleKorean(m)).filter(Boolean)
    : [];

  return {
    id: item.id,
    name: mappedName,
    originalName: engTranslation.name,
    category: koreanCategory,
    description: getKoreanExerciseGuide(koreanCategory),
    englishDescription: stripHtml(engTranslation.description),
    equipment: equipmentList.length > 0 ? equipmentList : ['정보 없음'],
    muscles,
    secondaryMuscles,
    recommended: getRecommendedPreset(koreanCategory),
  };
}

export function useExercises() {
  const [exercises, setExercises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchExercises() {
      try {
        const response = await fetch(WGER_ENDPOINT, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`운동 데이터를 불러오는 데 실패했습니다. (HTTP ${response.status})`);
        }
        const data = await response.json();
        const rawResults = Array.isArray(data?.results) ? data.results : [];

        // 1단계: EXERCISE_NAME_MAP 전문 용어 사전 및 키워드 규칙 우선 적용
        const initialList = rawResults.map(mapExerciseItem).filter(Boolean);

        // 2단계: 1단계에서 번역되지 않은(원문 그대로인) 항목만 자동 번역 캐시 조회
        const untranslated = initialList
          .filter((ex) => ex.name === ex.originalName)
          .map((ex) => ex.originalName);

        let finalList = initialList;
        if (untranslated.length > 0) {
          const translatedMap = await translateRemainingNames(
            untranslated,
            controller.signal
          );
          finalList = initialList.map((ex) => ({
            ...ex,
            name:
              ex.name === ex.originalName
                ? translatedMap[ex.originalName] || ex.name
                : ex.name,
          }));
        }

        if (!controller.signal.aborted) {
          setExercises(finalList);
          setError(null);
        }
      } catch (err) {
        if (err?.name === 'AbortError') return;
        if (!controller.signal.aborted) {
          setError(
            err?.message || '네트워크 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.'
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchExercises();
    return () => controller.abort();
  }, [reloadCount]);

  // retry는 이벤트 핸들러에서 호출되므로 loading 초기화가 React Hooks 규칙에 부합함
  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadCount((prev) => prev + 1);
  }, []);

  return { exercises, loading, error, retry };
}
