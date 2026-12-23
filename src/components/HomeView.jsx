import { useState } from 'react';
import {
  RECOMMENDED_SEARCH_KEYWORDS,
  calculateVolume,
  getTodayString,
} from '../utils/constants';
import VolumeChart from './VolumeChart';

function HomeView({
  routines,
  activeDays,
  selectedDay,
  splitLabel,
  nutritionLogs,
  goals,
  exercises,
  loadingExercises,
  onNavigate,
}) {
  const [searchInput, setSearchInput] = useState('');
  const [searchError, setSearchError] = useState('');

  const today = getTodayString();
  const dayRoutines = routines.filter((item) => item.day === selectedDay);
  const totalVolume = dayRoutines.reduce((sum, item) => sum + calculateVolume(item), 0);
  const completedCount = dayRoutines.filter((item) => item.completed).length;
  const completionRate =
    dayRoutines.length > 0 ? Math.round((completedCount / dayRoutines.length) * 100) : 0;

  const todayLogs = nutritionLogs.filter((log) => log.date === today);
  const totalProtein = todayLogs.reduce((sum, log) => sum + (Number(log.protein) || 0), 0);
  const totalCalories = todayLogs.reduce((sum, log) => sum + (Number(log.calories) || 0), 0);
  const proteinRate =
    goals.protein > 0 ? Math.round((totalProtein / goals.protein) * 100) : 0;
  const proteinBarWidth = Math.min(100, proteinRate);
  const calorieRate =
    goals.calories > 0 ? Math.round((totalCalories / goals.calories) * 100) : 0;
  const calorieBarWidth = Math.min(100, calorieRate);

  const popularExercises = exercises.slice(0, 4);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    if (!trimmed) {
      setSearchError('검색할 운동 종목명(예: 스쿼트, 벤치 프레스)을 입력해 주세요.');
      return;
    }
    setSearchError('');
    onNavigate(`#/explore?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className="page-stack">
      <section className="hero-banner">
        <div className="hero-top">
          <div>
            <span className="hero-badge">{splitLabel} · {selectedDay}</span>
            <h1>오늘의 운동과 식단을 한곳에</h1>
            <p>
              Wger Open API로 종목을 탐색하고, 나만의 분할 루틴과 일일 단백질 목표까지 깔끔하게 관리하세요.
            </p>
          </div>
          <div className="hero-quick-actions">
            <button
              type="button"
              className="btn-hero-secondary"
              onClick={() => onNavigate('#/routine')}
            >
              내 루틴 열기
            </button>
            <button
              type="button"
              className="btn-hero-secondary"
              onClick={() => onNavigate('#/nutrition')}
            >
              식단 기록하기
            </button>
          </div>
        </div>

        <form className="hero-search-form" onSubmit={handleSearchSubmit} noValidate>
          <input
            type="text"
            className="hero-search-input"
            placeholder="운동 종목 검색 (예: 벤치 프레스, Squat, 데드리프트...)"
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              if (searchError) setSearchError('');
            }}
          />
          <button type="submit" className="hero-search-btn">
            종목 검색
          </button>
        </form>
        {searchError && <p className="hero-search-error">{searchError}</p>}

        <div className="keyword-chips">
          {RECOMMENDED_SEARCH_KEYWORDS.map((kw) => (
            <button
              key={kw}
              type="button"
              className="keyword-chip"
              onClick={() => onNavigate(`#/explore?q=${encodeURIComponent(kw)}`)}
            >
              #{kw}
            </button>
          ))}
        </div>
      </section>

      <section className="kpi-grid" aria-label="오늘의 핵심 지표">
        <div className="kpi-card">
          <span className="kpi-label">{selectedDay} 총 볼륨</span>
          <strong className="kpi-value">{totalVolume.toLocaleString()} kg</strong>
          <span className="kpi-sub">등록 종목 {dayRoutines.length}개</span>
        </div>

        <div className="kpi-card">
          <span className="kpi-label">루틴 달성률</span>
          <strong className="kpi-value">{completionRate}%</strong>
          <div className="progress-track slim" aria-hidden="true">
            <div className="progress-fill primary" style={{ width: `${completionRate}%` }} />
          </div>
          <span className="kpi-sub">
            {completedCount}/{dayRoutines.length} 종목 완료
          </span>
        </div>

        <div className="kpi-card">
          <span className="kpi-label">오늘의 단백질</span>
          <strong className="kpi-value">{totalProtein.toFixed(0)} g</strong>
          <div className="progress-track slim" aria-hidden="true">
            <div className="progress-fill success" style={{ width: `${proteinBarWidth}%` }} />
          </div>
          <span className="kpi-sub">
            목표 {goals.protein}g ({proteinRate}%)
          </span>
        </div>

        <div className="kpi-card">
          <span className="kpi-label">오늘의 칼로리</span>
          <strong className="kpi-value">{totalCalories.toLocaleString()} kcal</strong>
          <div className="progress-track slim" aria-hidden="true">
            <div className="progress-fill accent" style={{ width: `${calorieBarWidth}%` }} />
          </div>
          <span className="kpi-sub">
            목표 {goals.calories.toLocaleString()}kcal ({calorieRate}%)
          </span>
        </div>
      </section>

      <VolumeChart
        routines={routines}
        activeDays={activeDays}
        selectedDay={selectedDay}
      />

      <section className="panel">
        <div className="panel-title-row">
          <div>
            <h2>인기 추천 운동 종목</h2>
            <p className="panel-subtitle">카드를 눌러 상세 정보와 추천 세트를 확인하세요.</p>
          </div>
          <button
            type="button"
            className="text-link-btn"
            onClick={() => onNavigate('#/explore')}
          >
            전체 탐색 →
          </button>
        </div>

        {loadingExercises ? (
          <div className="empty-state compact">Open API에서 운동 종목을 불러오는 중...</div>
        ) : popularExercises.length === 0 ? (
          <div className="empty-state compact">
            현재 추천 종목을 불러오지 못했습니다.{' '}
            <button
              type="button"
              className="text-link-btn"
              onClick={() => onNavigate('#/explore')}
            >
              탐색 화면에서 다시 시도
            </button>
          </div>
        ) : (
          <div className="popular-grid">
            {popularExercises.map((ex) => (
              <button
                key={ex.id}
                type="button"
                className="popular-card"
                onClick={() => onNavigate(`#/exercise/${ex.id}`)}
              >
                <div className="popular-card-top">
                  <span className="badge">{ex.category}</span>
                  <span className="popular-tag">{ex.recommended.tag}</span>
                </div>
                <strong>{ex.name}</strong>
                <span className="popular-orig">{ex.originalName}</span>
                <span className="popular-meta">
                  추천 {ex.recommended.sets}세트 × {ex.recommended.reps}회 · 휴식 {ex.recommended.rest}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default HomeView;
