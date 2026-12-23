import { useState } from 'react';

function ExerciseExplorer({
  exercises,
  loading,
  error,
  onRetry,
  selectedDay,
  favorites,
  onToggleFavorite,
  onQuickAdd,
  onNavigate,
  initialQuery,
}) {
  const [searchTerm, setSearchTerm] = useState(initialQuery || '');
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const categories = ['전체', ...new Set(exercises.map((ex) => ex.category))];

  const filteredExercises = exercises.filter((ex) => {
    const keyword = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !keyword ||
      ex.name.toLowerCase().includes(keyword) ||
      ex.originalName.toLowerCase().includes(keyword) ||
      ex.category.toLowerCase().includes(keyword);
    const matchesCategory =
      selectedCategory === '전체' || ex.category === selectedCategory;
    const matchesFav = !onlyFavorites || favorites.includes(ex.id);
    return matchesSearch && matchesCategory && matchesFav;
  });

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('전체');
    setOnlyFavorites(false);
    if (initialQuery) {
      onNavigate('#/explore');
    }
  };

  return (
    <div className="page-stack">
      <section className="panel">
        <div className="panel-title-row">
          <div>
            <h1>운동 종목 탐색</h1>
            <p className="panel-subtitle">
              Wger Open API 데이터 · 카드를 클릭해 상세 정보와 추천 세트를 확인하세요.
            </p>
          </div>
          <span className="badge large">{filteredExercises.length}개 종목</span>
        </div>

        <div className="filter-bar">
          <div className="search-input-wrap">
            <input
              type="text"
              className="search-input"
              placeholder="한국어·영어 종목명 또는 부위 검색 (예: 벤치 프레스, Squat)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button
                type="button"
                className="input-clear-btn"
                onClick={() => setSearchTerm('')}
                aria-label="검색어 지우기"
              >
                ✕
              </button>
            )}
          </div>

          <select
            className="category-select"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="운동 부위 필터"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === '전체' ? '전체 부위' : cat}
              </option>
            ))}
          </select>

          <button
            type="button"
            className={`chip-toggle-btn ${onlyFavorites ? 'active' : ''}`}
            onClick={() => setOnlyFavorites((prev) => !prev)}
          >
            {onlyFavorites ? '★ 즐겨찾기만' : '☆ 즐겨찾기'} ({favorites.length})
          </button>
        </div>

        {loading && (
          <div className="empty-state">
            운동 데이터를 불러오고 한국어로 변환하는 중입니다...
          </div>
        )}

        {!loading && error && (
          <div className="error-box" role="alert">
            <p>오류: {error}</p>
            <button type="button" className="btn-primary" onClick={onRetry}>
              다시 시도
            </button>
          </div>
        )}

        {!loading && !error && filteredExercises.length === 0 && (
          <div className="empty-state">
            <p>검색 조건에 맞는 운동이 없습니다.</p>
            <button
              type="button"
              className="btn-secondary"
              onClick={handleResetFilters}
            >
              필터 초기화
            </button>
          </div>
        )}

        {!loading && !error && filteredExercises.length > 0 && (
          <div className="exercise-grid">
            {filteredExercises.map((exercise) => {
              const isFav = favorites.includes(exercise.id);
              return (
                <article key={exercise.id} className="exercise-card">
                  <div className="exercise-card-header">
                    <span className="badge">{exercise.category}</span>
                    <button
                      type="button"
                      className={`fav-icon-btn ${isFav ? 'active' : ''}`}
                      onClick={() => onToggleFavorite(exercise.id)}
                      aria-label={isFav ? '즐겨찾기 해제' : '즐겨찾기 추가'}
                    >
                      {isFav ? '★' : '☆'}
                    </button>
                  </div>

                  <button
                    type="button"
                    className="exercise-card-body-btn"
                    onClick={() => onNavigate(`#/exercise/${exercise.id}`)}
                  >
                    <h3 className="exercise-name">{exercise.name}</h3>
                    <span className="exercise-orig">{exercise.originalName}</span>
                    <p className="exercise-desc">{exercise.description}</p>
                    <div className="tag-row">
                      <span className="meta-tag">{exercise.equipment[0]}</span>
                      <span className="meta-tag">
                        추천 {exercise.recommended.sets}×{exercise.recommended.reps}
                      </span>
                    </div>
                  </button>

                  <div className="exercise-card-footer">
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => onNavigate(`#/exercise/${exercise.id}`)}
                    >
                      상세 보기
                    </button>
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => onQuickAdd(exercise)}
                    >
                      + {selectedDay} 추가
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default ExerciseExplorer;
