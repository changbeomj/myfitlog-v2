import { useState, useEffect, useCallback } from 'react';
import AppNav from './components/AppNav';
import HomeView from './components/HomeView';
import ExerciseExplorer from './components/ExerciseExplorer';
import ExerciseDetail from './components/ExerciseDetail';
import AddedCompleteView from './components/AddedCompleteView';
import RoutineBoard from './components/RoutineBoard';
import RoutineModal from './components/RoutineModal';
import NutritionView from './components/NutritionView';
import SettingsView from './components/SettingsView';
import Toast from './components/Toast';
import { useHashRoute } from './hooks/useHashRoute';
import { useExercises } from './hooks/useExercises';
import { DEFAULT_GOALS, SPLIT_MODES, STORAGE_KEYS } from './utils/constants';
import { normalizeDayLabel, safeGetJSON, safeSetJSON } from './utils/storage';
import { clearTranslationCache } from './utils/translations';
import './App.css';

let idCounter = 0;
function createUniqueId() {
  idCounter += 1;
  return Date.now() * 1000 + (idCounter % 1000);
}

function getInitialSplitMode() {
  const saved = safeGetJSON(STORAGE_KEYS.SPLIT_MODE, '3split');
  return SPLIT_MODES[saved] ? saved : '3split';
}

function getInitialGoals() {
  const saved = safeGetJSON(STORAGE_KEYS.GOALS, DEFAULT_GOALS);
  const protein = Number(saved?.protein);
  const calories = Number(saved?.calories);
  if (Number.isFinite(protein) && protein > 0 && Number.isFinite(calories) && calories > 0) {
    return { protein: Math.round(protein), calories: Math.round(calories) };
  }
  return DEFAULT_GOALS;
}

function App() {
  const { route, param, query, navigate } = useHashRoute();
  const { exercises, loading: loadingExercises, error: exerciseError, retry: retryExercises } =
    useExercises();

  const [routines, setRoutines] = useState(() => {
    const saved = safeGetJSON(STORAGE_KEYS.ROUTINES, []);
    const mode = getInitialSplitMode();
    if (!Array.isArray(saved)) return [];
    return saved
      .filter((item) => item && typeof item === 'object' && typeof item.name === 'string')
      .map((item, idx) => ({
        ...item,
        id: item.id ?? Date.now() + idx,
        day: normalizeDayLabel(item.day, mode),
      }));
  });

  const [splitMode, setSplitMode] = useState(getInitialSplitMode);

  const [selectedDay, setSelectedDay] = useState(() => {
    const initialMode = getInitialSplitMode();
    const validDays = SPLIT_MODES[initialMode].days;
    const savedDay = safeGetJSON(STORAGE_KEYS.SELECTED_DAY, validDays[0]);
    return validDays.includes(savedDay) ? savedDay : validDays[0];
  });

  const [favorites, setFavorites] = useState(() => {
    const saved = safeGetJSON(STORAGE_KEYS.FAVORITES, []);
    return Array.isArray(saved) ? saved : [];
  });

  const [nutritionLogs, setNutritionLogs] = useState(() => {
    const saved = safeGetJSON(STORAGE_KEYS.NUTRITION, []);
    return Array.isArray(saved) ? saved : [];
  });

  const [goals, setGoals] = useState(getInitialGoals);

  const [modalState, setModalState] = useState({
    isOpen: false,
    mode: 'create',
    targetItem: null,
  });

  const [lastAddedRoutine, setLastAddedRoutine] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  const activeDays = SPLIT_MODES[splitMode].days;
  const splitLabel = SPLIT_MODES[splitMode].label;

  // 상태 변경 시 안전한 localStorage 자동 동기화
  useEffect(() => {
    safeSetJSON(STORAGE_KEYS.ROUTINES, routines);
  }, [routines]);

  useEffect(() => {
    safeSetJSON(STORAGE_KEYS.SPLIT_MODE, splitMode);
  }, [splitMode]);

  useEffect(() => {
    safeSetJSON(STORAGE_KEYS.SELECTED_DAY, selectedDay);
  }, [selectedDay]);

  useEffect(() => {
    safeSetJSON(STORAGE_KEYS.FAVORITES, favorites);
  }, [favorites]);

  useEffect(() => {
    safeSetJSON(STORAGE_KEYS.NUTRITION, nutritionLogs);
  }, [nutritionLogs]);

  useEffect(() => {
    safeSetJSON(STORAGE_KEYS.GOALS, goals);
  }, [goals]);

  useEffect(() => {
    if (!toastMessage) return undefined;
    const timer = setTimeout(() => setToastMessage(''), 2800);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
  }, []);

  const handleSelectSplitMode = (nextMode) => {
    if (!SPLIT_MODES[nextMode]) return;
    setSplitMode(nextMode);
    const nextDays = SPLIT_MODES[nextMode].days;
    if (!nextDays.includes(selectedDay)) {
      setSelectedDay(nextDays[0]);
    }
    showToast(`${SPLIT_MODES[nextMode].label} 모드로 전환했습니다.`);
  };

  const handleToggleFavorite = (exerciseId) => {
    setFavorites((prev) => {
      const exists = prev.includes(exerciseId);
      const next = exists
        ? prev.filter((id) => id !== exerciseId)
        : [...prev, exerciseId];
      showToast(exists ? '즐겨찾기에서 해제했습니다.' : '즐겨찾기에 추가했습니다.');
      return next;
    });
  };

  // 종목 탐색 목록에서 원클릭 추가 (비차단 토스트 피드백)
  const handleQuickAddRoutine = (exercise) => {
    const newRoutine = {
      id: createUniqueId(),
      day: selectedDay,
      name: exercise.name,
      category: exercise.category,
      sets: exercise.recommended?.sets ?? 3,
      reps: exercise.recommended?.reps ?? 10,
      weight: 20,
      completed: false,
    };
    setRoutines((prev) => [...prev, newRoutine]);
    setLastAddedRoutine(newRoutine);
    showToast(`${exercise.name} → ${selectedDay} 추가 완료`);
  };

  // 상세 화면에서 세부 구성 지정 후 추가 → 등록 완료 화면 이동
  const handleAddDetailedRoutine = (formData) => {
    const newRoutine = {
      ...formData,
      id: createUniqueId(),
      completed: false,
    };
    setRoutines((prev) => [...prev, newRoutine]);
    setSelectedDay(formData.day);
    setLastAddedRoutine(newRoutine);
    navigate('#/added');
  };

  // 직접 등록 / 수정 모달 저장
  const handleSaveModal = (formData) => {
    if (modalState.mode === 'create') {
      const newRoutine = {
        ...formData,
        id: createUniqueId(),
        completed: false,
      };
      setRoutines((prev) => [...prev, newRoutine]);
      if (activeDays.includes(formData.day)) {
        setSelectedDay(formData.day);
      }
      showToast(`${formData.name} 등록 완료`);
    } else if (modalState.mode === 'edit') {
      setRoutines((prev) =>
        prev.map((item) => (item.id === formData.id ? formData : item))
      );
      if (formData.day !== selectedDay && activeDays.includes(formData.day)) {
        setSelectedDay(formData.day);
        showToast(`${formData.name} → ${formData.day}로 이동 및 수정 완료`);
      } else {
        showToast(`${formData.name} 수정 완료`);
      }
    }
    setModalState({ isOpen: false, mode: 'create', targetItem: null });
  };

  const handleToggleComplete = (id) => {
    setRoutines((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const handleDeleteRoutine = (id) => {
    setRoutines((prev) => prev.filter((item) => item.id !== id));
    showToast('루틴 항목을 삭제했습니다.');
  };

  // 식단 CRUD
  const handleAddNutritionLog = (entry) => {
    const newEntry = { ...entry, id: createUniqueId() };
    setNutritionLogs((prev) => [newEntry, ...prev]);
    showToast(`${entry.name} 식단 기록 완료`);
  };

  const handleUpdateNutritionLog = (updatedEntry) => {
    setNutritionLogs((prev) =>
      prev.map((item) => (item.id === updatedEntry.id ? updatedEntry : item))
    );
    showToast(`${updatedEntry.name} 수정 완료`);
  };

  const handleDeleteNutritionLog = (id) => {
    setNutritionLogs((prev) => prev.filter((item) => item.id !== id));
    showToast('식단 기록을 삭제했습니다.');
  };

  const handleSaveGoals = (nextGoals) => {
    setGoals(nextGoals);
    showToast('일일 식단 목표를 저장했습니다.');
  };

  const handleImportBackup = (validated) => {
    setRoutines(validated.routines);
    setNutritionLogs(validated.nutritionLogs);
    setFavorites(validated.favorites);
    setGoals(validated.goals);
    setSplitMode(validated.splitMode);
    setSelectedDay(SPLIT_MODES[validated.splitMode].days[0]);
    showToast('JSON 백업 데이터를 복원했습니다.');
  };

  const handleClearTranslationCache = () => {
    clearTranslationCache();
    retryExercises();
    showToast('번역 캐시를 초기화하고 운동 목록을 다시 불러옵니다.');
  };

  const handleResetAllData = () => {
    setRoutines([]);
    setNutritionLogs([]);
    setFavorites([]);
    setGoals(DEFAULT_GOALS);
    setSplitMode('3split');
    setSelectedDay(SPLIT_MODES['3split'].days[0]);
    setLastAddedRoutine(null);
    showToast('모든 데이터를 초기화했습니다.');
  };

  const renderCurrentView = () => {
    switch (route) {
      case 'explore':
        return (
          <ExerciseExplorer
            key={query.q || 'explore-all'}
            exercises={exercises}
            loading={loadingExercises}
            error={exerciseError}
            onRetry={retryExercises}
            selectedDay={selectedDay}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onQuickAdd={handleQuickAddRoutine}
            onNavigate={navigate}
            initialQuery={query.q || ''}
          />
        );
      case 'exercise':
        return (
          <ExerciseDetail
            key={param || 'none'}
            exerciseId={param}
            exercises={exercises}
            loading={loadingExercises}
            error={exerciseError}
            onRetry={retryExercises}
            activeDays={activeDays}
            selectedDay={selectedDay}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onAddDetailedRoutine={handleAddDetailedRoutine}
            onNavigate={navigate}
          />
        );
      case 'added':
        return (
          <AddedCompleteView
            lastAddedRoutine={lastAddedRoutine}
            onNavigate={navigate}
          />
        );
      case 'routine':
        return (
          <RoutineBoard
            routines={routines}
            splitMode={splitMode}
            activeDays={activeDays}
            selectedDay={selectedDay}
            onSelectSplitMode={handleSelectSplitMode}
            onSelectDay={setSelectedDay}
            onToggleComplete={handleToggleComplete}
            onDeleteRoutine={handleDeleteRoutine}
            onOpenCreateModal={() =>
              setModalState({ isOpen: true, mode: 'create', targetItem: null })
            }
            onOpenEditModal={(item) =>
              setModalState({ isOpen: true, mode: 'edit', targetItem: item })
            }
            onNavigate={navigate}
          />
        );
      case 'nutrition':
        return (
          <NutritionView
            nutritionLogs={nutritionLogs}
            goals={goals}
            onAddLog={handleAddNutritionLog}
            onUpdateLog={handleUpdateNutritionLog}
            onDeleteLog={handleDeleteNutritionLog}
          />
        );
      case 'settings':
        return (
          <SettingsView
            key={`${goals.protein}-${goals.calories}`}
            splitMode={splitMode}
            onSelectSplitMode={handleSelectSplitMode}
            routines={routines}
            nutritionLogs={nutritionLogs}
            favorites={favorites}
            goals={goals}
            onSaveGoals={handleSaveGoals}
            onImportBackup={handleImportBackup}
            onClearTranslationCache={handleClearTranslationCache}
            onResetAllData={handleResetAllData}
          />
        );
      case 'home':
      default:
        return (
          <HomeView
            routines={routines}
            activeDays={activeDays}
            selectedDay={selectedDay}
            splitLabel={splitLabel}
            nutritionLogs={nutritionLogs}
            goals={goals}
            exercises={exercises}
            loadingExercises={loadingExercises}
            onNavigate={navigate}
          />
        );
    }
  };

  return (
    <div className="app-shell">
      <AppNav
        activeRoute={route}
        splitLabel={splitLabel}
        onNavigate={navigate}
      />

      <main className="app-main">{renderCurrentView()}</main>

      {modalState.isOpen && (
        <RoutineModal
          mode={modalState.mode}
          selectedDay={selectedDay}
          activeDays={activeDays}
          initialData={modalState.targetItem}
          onClose={() =>
            setModalState({ isOpen: false, mode: 'create', targetItem: null })
          }
          onSave={handleSaveModal}
        />
      )}

      <Toast message={toastMessage} onClose={() => setToastMessage('')} />
    </div>
  );
}

export default App;
