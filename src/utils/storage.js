import { DEFAULT_GOALS, SPLIT_MODES, getTodayString } from './constants';

// localStorage 예외 안전 읽기/쓰기 유틸리티
export function safeGetJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = JSON.parse(raw);
    return parsed === null || parsed === undefined ? fallback : parsed;
  } catch {
    return fallback;
  }
}

export function safeSetJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function safeRemoveKey(key) {
  try {
    localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

// v1·v2 또는 단축 day 값을 SPLIT_MODES 기준 표준 라벨로 정규화
export function normalizeDayLabel(rawDay, splitMode = '3split') {
  const mode = SPLIT_MODES[splitMode] ? splitMode : '3split';
  const days = SPLIT_MODES[mode].days;
  const allKnownDays = [
    ...SPLIT_MODES['3split'].days,
    ...SPLIT_MODES['4split'].days,
  ];

  if (typeof rawDay === 'string' && allKnownDays.includes(rawDay)) {
    return rawDay;
  }
  if (rawDay === 1 || rawDay === '1' || rawDay === 'day1') return days[0];
  if (rawDay === 2 || rawDay === '2' || rawDay === 'day2') return days[1];
  if (rawDay === 3 || rawDay === '3' || rawDay === 'day3') return days[2];
  if (rawDay === 4 || rawDay === '4' || rawDay === 'day4') {
    return SPLIT_MODES['4split'].days[3];
  }
  if (typeof rawDay === 'string') {
    if (rawDay.includes('4')) return SPLIT_MODES['4split'].days[3];
    if (rawDay.includes('3')) return days[2];
    if (rawDay.includes('2')) return days[1];
    if (rawDay.includes('1')) return days[0];
  }
  return days[0];
}

export function exportBackupData({
  splitMode,
  goals,
  routines,
  nutritionLogs,
  favorites,
}) {
  const payload = {
    app: 'MyFitLog',
    version: '2.0.0',
    exportedAt: new Date().toISOString(),
    splitMode: SPLIT_MODES[splitMode] ? splitMode : '3split',
    goals,
    routines,
    nutritionLogs,
    favorites,
  };
  return JSON.stringify(payload, null, 2);
}

export function validateBackupData(jsonText) {
  const parsed = JSON.parse(String(jsonText || ''));
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('올바른 JSON 백업 객체가 아닙니다.');
  }
  if (!Array.isArray(parsed.routines)) {
    throw new Error('백업 파일에 routines 배열이 없습니다.');
  }

  const splitMode = SPLIT_MODES[parsed.splitMode] ? parsed.splitMode : '3split';
  const baseId = Date.now();

  const routines = parsed.routines.map((item, idx) => {
    if (!item || typeof item !== 'object') {
      throw new Error(`루틴 ${idx + 1}번째 항목 형식이 올바르지 않습니다.`);
    }
    const name = typeof item.name === 'string' ? item.name.trim() : '';
    if (!name) {
      throw new Error(`루틴 ${idx + 1}번째 항목에 운동명(name)이 없습니다.`);
    }
    const weight = Number(item.weight);
    const reps = Number(item.reps);
    const sets = Number(item.sets);

    return {
      id: item.id ?? baseId + idx,
      day: normalizeDayLabel(item.day, splitMode),
      name,
      category: typeof item.category === 'string' && item.category.trim() ? item.category.trim() : '기타',
      weight: Number.isFinite(weight) && weight >= 0 ? weight : 0,
      reps: Number.isInteger(reps) && reps >= 1 ? reps : 10,
      sets: Number.isInteger(sets) && sets >= 1 ? sets : 3,
      completed: Boolean(item.completed),
    };
  });

  const nutritionLogs = Array.isArray(parsed.nutritionLogs)
    ? parsed.nutritionLogs
        .filter((log) => log && typeof log === 'object' && typeof log.name === 'string' && log.name.trim())
        .map((log, idx) => {
          const calories = Number(log.calories);
          const protein = Number(log.protein);
          const carbs = Number(log.carbs);
          const fat = Number(log.fat);
          return {
            id: log.id ?? baseId + 10000 + idx,
            date: typeof log.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(log.date) ? log.date : getTodayString(),
            name: log.name.trim(),
            category: typeof log.category === 'string' && log.category.trim() ? log.category.trim() : '식사',
            calories: Number.isFinite(calories) && calories >= 0 ? Math.round(calories) : 0,
            protein: Number.isFinite(protein) && protein >= 0 ? Math.round(protein * 10) / 10 : 0,
            carbs: Number.isFinite(carbs) && carbs >= 0 ? Math.round(carbs * 10) / 10 : 0,
            fat: Number.isFinite(fat) && fat >= 0 ? Math.round(fat * 10) / 10 : 0,
          };
        })
    : [];

  const favorites = Array.isArray(parsed.favorites)
    ? [...new Set(parsed.favorites.filter((id) => typeof id === 'number' || typeof id === 'string'))]
    : [];

  const rawProtein = Number(parsed.goals?.protein);
  const rawCalories = Number(parsed.goals?.calories);
  const goals =
    Number.isFinite(rawProtein) && rawProtein >= 1 && Number.isFinite(rawCalories) && rawCalories >= 100
      ? { protein: Math.round(rawProtein), calories: Math.round(rawCalories) }
      : { ...DEFAULT_GOALS };

  return {
    splitMode,
    goals,
    routines,
    nutritionLogs,
    favorites,
  };
}
