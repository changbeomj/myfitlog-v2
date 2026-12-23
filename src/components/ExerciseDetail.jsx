import { useState } from 'react';

function ExerciseDetailForm({
  exercise,
  activeDays,
  selectedDay,
  onAddDetailedRoutine,
}) {
  const [targetDay, setTargetDay] = useState(selectedDay);
  const [weight, setWeight] = useState('20');
  const [reps, setReps] = useState(String(exercise.recommended.reps));
  const [sets, setSets] = useState(String(exercise.recommended.sets));
  const [formError, setFormError] = useState('');

  const wNum = Number(weight);
  const rNum = Number(reps);
  const sNum = Number(sets);
  const expectedVolume =
    Number.isFinite(wNum) && Number.isFinite(rNum) && Number.isFinite(sNum) && wNum >= 0 && rNum >= 0 && sNum >= 0
      ? Math.round(wNum * rNum * sNum)
      : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (weight === '' || !Number.isFinite(wNum) || wNum < 0) {
      setFormError('중량은 0 이상의 숫자로 입력해 주세요.');
      return;
    }
    if (reps === '' || !Number.isInteger(rNum) || rNum < 1) {
      setFormError('목표 횟수는 1 이상의 정수로 입력해 주세요.');
      return;
    }
    if (sets === '' || !Number.isInteger(sNum) || sNum < 1) {
      setFormError('목표 세트는 1 이상의 정수로 입력해 주세요.');
      return;
    }

    setFormError('');
    onAddDetailedRoutine({
      day: targetDay,
      name: exercise.name,
      category: exercise.category,
      weight: wNum,
      reps: rNum,
      sets: sNum,
    });
  };

  return (
    <aside className="detail-form-card">
      <h2>내 루틴에 추가하기</h2>
      <p className="panel-subtitle">분할 요일과 중량·횟수·세트를 설정해 바로 담으세요.</p>

      <form onSubmit={handleSubmit} className="modal-form" noValidate>
        <div className="form-group">
          <label htmlFor="detail-day">분할 요일 선택</label>
          <select
            id="detail-day"
            value={targetDay}
            onChange={(e) => setTargetDay(e.target.value)}
          >
            {activeDays.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="detail-weight">중량 (kg)</label>
            <input
              id="detail-weight"
              type="number"
              min="0"
              step="0.5"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="detail-reps">목표 횟수</label>
            <input
              id="detail-reps"
              type="number"
              min="1"
              step="1"
              value={reps}
              onChange={(e) => setReps(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="detail-sets">목표 세트</label>
            <input
              id="detail-sets"
              type="number"
              min="1"
              step="1"
              value={sets}
              onChange={(e) => setSets(e.target.value)}
            />
          </div>
        </div>

        {formError && <p className="field-error">{formError}</p>}

        <div className="volume-preview">
          예상 총 볼륨: <strong>{expectedVolume.toLocaleString()} kg</strong>
        </div>

        <button type="submit" className="btn-primary full-width">
          {targetDay} 루틴에 추가하기
        </button>
      </form>
    </aside>
  );
}

function ExerciseDetail({
  exerciseId,
  exercises,
  loading,
  error,
  onRetry,
  activeDays,
  selectedDay,
  favorites,
  onToggleFavorite,
  onAddDetailedRoutine,
  onNavigate,
}) {
  const [showEnglishDesc, setShowEnglishDesc] = useState(false);
  const exercise = exercises.find((item) => String(item.id) === String(exerciseId));

  if (loading) {
    return (
      <section className="panel">
        <div className="empty-state">운동 상세 정보를 불러오는 중...</div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="panel">
        <div className="error-box" role="alert">
          <p>오류: {error}</p>
          <div className="inline-actions">
            <button type="button" className="btn-secondary" onClick={() => onNavigate('#/explore')}>
              목록으로
            </button>
            <button type="button" className="btn-primary" onClick={onRetry}>
              다시 시도
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (!exercise) {
    return (
      <section className="panel">
        <div className="empty-state">
          <p>해당 ID({exerciseId})의 운동 종목을 찾을 수 없습니다.</p>
          <button
            type="button"
            className="btn-primary"
            onClick={() => onNavigate('#/explore')}
          >
            운동 탐색으로 돌아가기
          </button>
        </div>
      </section>
    );
  }

  const isFav = favorites.includes(exercise.id);

  return (
    <div className="page-stack">
      <div className="detail-top-bar">
        <button
          type="button"
          className="text-link-btn"
          onClick={() => onNavigate('#/explore')}
        >
          ← 검색 결과로 돌아가기
        </button>
        <button
          type="button"
          className={`chip-toggle-btn ${isFav ? 'active' : ''}`}
          onClick={() => onToggleFavorite(exercise.id)}
        >
          {isFav ? '★ 즐겨찾기됨' : '☆ 즐겨찾기'}
        </button>
      </div>

      <section className="panel detail-layout">
        <div className="detail-info-col">
          <div className="detail-hero-box">
            <span className="badge large">{exercise.category}</span>
            <h1>{exercise.name}</h1>
            <p className="detail-orig">{exercise.originalName}</p>
            <div className="tag-row">
              <span className="pill-tag primary">{exercise.recommended.tag}</span>
              <span className="pill-tag">권장 {exercise.recommended.sets}세트</span>
              <span className="pill-tag">권장 {exercise.recommended.reps}회</span>
              <span className="pill-tag">휴식 {exercise.recommended.rest}</span>
            </div>
          </div>

          <div className="detail-section">
            <h3>수행 가이드</h3>
            <p className="detail-guide-text">{exercise.description}</p>
          </div>

          <div className="detail-meta-grid">
            <div className="meta-box">
              <span className="meta-box-label">사용 장비</span>
              <div className="tag-row">
                {exercise.equipment.map((eq) => (
                  <span key={eq} className="meta-tag">{eq}</span>
                ))}
              </div>
            </div>

            <div className="meta-box">
              <span className="meta-box-label">주동근 (타깃 부위)</span>
              <div className="tag-row">
                {exercise.muscles.length > 0 ? (
                  exercise.muscles.map((m) => (
                    <span key={m} className="meta-tag">{m}</span>
                  ))
                ) : (
                  <span className="meta-muted">{exercise.category} 중심</span>
                )}
              </div>
            </div>

            {exercise.secondaryMuscles.length > 0 && (
              <div className="meta-box">
                <span className="meta-box-label">보조근</span>
                <div className="tag-row">
                  {exercise.secondaryMuscles.map((m) => (
                    <span key={m} className="meta-tag">{m}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {exercise.englishDescription && (
            <div className="detail-section">
              <button
                type="button"
                className="text-link-btn"
                onClick={() => setShowEnglishDesc((prev) => !prev)}
              >
                {showEnglishDesc ? '영문 원문 설명 접기 ▲' : 'Wger API 영문 원문 설명 보기 ▼'}
              </button>
              {showEnglishDesc && (
                <p className="detail-english-desc">{exercise.englishDescription}</p>
              )}
            </div>
          )}
        </div>

        {/* key={exercise.id}로 API 비동기 로딩 완료 후 권장 세트·횟수가 정확히 초기화됨 */}
        <ExerciseDetailForm
          key={`${exercise.id}-${selectedDay}`}
          exercise={exercise}
          activeDays={activeDays}
          selectedDay={selectedDay}
          onAddDetailedRoutine={onAddDetailedRoutine}
        />
      </section>
    </div>
  );
}

export default ExerciseDetail;
