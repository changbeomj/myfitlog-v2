export const STORAGE_KEYS = {
  ROUTINES: 'myfitlog_routines',
  TR_CACHE: 'myfitlog_tr_cache_v1',
  SPLIT_MODE: 'myfitlog_split_mode_v2',
  SELECTED_DAY: 'myfitlog_selected_day_v2',
  FAVORITES: 'myfitlog_favorites_v2',
  NUTRITION: 'myfitlog_nutrition_v2',
  GOALS: 'myfitlog_goals_v2',
};

export const SPLIT_MODES = {
  '3split': {
    id: '3split',
    label: '3분할',
    description: '상체 · 하체 · 전신/코어',
    days: ['Day 1 (상체)', 'Day 2 (하체)', 'Day 3 (전신/코어)'],
  },
  '4split': {
    id: '4split',
    label: '4분할',
    description: '상체 A · 하체 A · 상체 B · 하체 B',
    days: [
      'Day 1 (상체 A)',
      'Day 2 (하체 A)',
      'Day 3 (상체 B)',
      'Day 4 (하체 B)',
    ],
  },
};

export const DEFAULT_GOALS = {
  protein: 120,
  calories: 2200,
};

export const NUTRITION_PRESETS = [
  {
    id: 'preset-protein-shake',
    name: '단백질 쉐이크 (1스쿱)',
    category: '보충제',
    calories: 120,
    protein: 24,
    carbs: 3,
    fat: 1.5,
  },
  {
    id: 'preset-chicken-breast',
    name: '닭가슴살 스테이크 (100g)',
    category: '간편식',
    calories: 150,
    protein: 23,
    carbs: 4,
    fat: 4.5,
  },
  {
    id: 'preset-boiled-eggs',
    name: '삶은 계란 (2개)',
    category: '간편식',
    calories: 155,
    protein: 13,
    carbs: 1,
    fat: 11,
  },
  {
    id: 'preset-canned-tuna',
    name: '참치캔 라이트스탠다드 (1캔)',
    category: '간편식',
    calories: 195,
    protein: 19,
    carbs: 0,
    fat: 13,
  },
  {
    id: 'preset-greek-yogurt',
    name: '무가당 그릭요거트 (100g)',
    category: '간식',
    calories: 115,
    protein: 10,
    carbs: 4,
    fat: 6,
  },
  {
    id: 'preset-sweet-potato',
    name: '군고구마 (150g)',
    category: '탄수화물',
    calories: 195,
    protein: 2,
    carbs: 45,
    fat: 0.3,
  },
  {
    id: 'preset-subway-rotisserie',
    name: '로티세리 바비큐 치킨 샌드위치 (15cm)',
    category: '외식',
    calories: 327,
    protein: 29,
    carbs: 38,
    fat: 6,
  },
  {
    id: 'preset-monster-whopper',
    name: '몬스터 와퍼 (단품)',
    category: '외식',
    calories: 1094,
    protein: 56,
    carbs: 62,
    fat: 70,
  },
];

export const NUTRITION_CATEGORIES = ['전체', '간편식', '보충제', '탄수화물', '간식', '외식', '식사'];

export const RECOMMENDED_SEARCH_KEYWORDS = [
  '벤치 프레스',
  '스쿼트',
  '데드리프트',
  '랫 풀다운',
  '숄더 프레스',
  '플랭크',
];

export const NAV_ITEMS = [
  { id: 'home', label: '홈', path: '#/home' },
  { id: 'explore', label: '탐색', path: '#/explore' },
  { id: 'routine', label: '루틴', path: '#/routine' },
  { id: 'nutrition', label: '식단', path: '#/nutrition' },
  { id: 'settings', label: '설정', path: '#/settings' },
];

export function getTodayString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getRecommendedPreset(koreanCategory) {
  switch (koreanCategory) {
    case '하체':
    case '등':
    case '가슴':
      return { sets: 4, reps: 10, rest: '90초', tag: '복합·근비대' };
    case '어깨':
    case '팔':
    case '종아리':
      return { sets: 3, reps: 12, rest: '60초', tag: '고립·자극' };
    case '복근':
      return { sets: 3, reps: 15, rest: '45초', tag: '코어·지구력' };
    case '유산소':
      return { sets: 3, reps: 20, rest: '60초', tag: '심폐·컨디셔닝' };
    default:
      return { sets: 3, reps: 10, rest: '60초', tag: '전신·협응' };
  }
}

export function calculateVolume(item) {
  const w = Number(item?.weight) || 0;
  const r = Number(item?.reps) || 0;
  const s = Number(item?.sets) || 0;
  return w * r * s;
}
