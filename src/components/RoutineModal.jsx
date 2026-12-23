import { useState, useEffect } from 'react';
import { EXERCISE_CATEGORIES, translateCategory } from '../utils/translations';

function RoutineModal({
  mode,
  selectedDay,
  activeDays,
  initialData,
  onClose,
  onSave,
}) {
  const dayOptions =
    initialData && !activeDays.includes(initialData.day)
      ? [...activeDays, initialData.day]
      : activeDays;

  const [day, setDay] = useState(initialData ? initialData.day : selectedDay);
  const [name, setName] = useState(initialData ? initialData.name : '');
  const [category, setCategory] = useState(
    initialData ? translateCategory(initialData.category) : '가슴'
  );
  const [weight, setWeight] = useState(initialData ? String(initialData.weight) : '20');
  const [reps, setReps] = useState(initialData ? String(initialData.reps) : '10');
  const [sets, setSets] = useState(initialData ? String(initialData.sets) : '3');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const previewWeight = Number(weight);
  const previewReps = Number(reps);
  const previewSets = Number(sets);
  const previewVolume =
    Number.isFinite(previewWeight) &&
    Number.isFinite(previewReps) &&
    Number.isFinite(previewSets) &&
    previewWeight >= 0 &&
    previewReps >= 0 &&
    previewSets >= 0
      ? Math.round(previewWeight * previewReps * previewSets)
      : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};

    if (!name.trim()) {
      nextErrors.name = '운동 종목명을 입력해 주세요.';
    }

    const w = weight === '' ? NaN : Number(weight);
    const r = reps === '' ? NaN : Number(reps);
    const s = sets === '' ? NaN : Number(sets);

    if (!Number.isFinite(w) || w < 0) {
      nextErrors.weight = '0 이상의 중량을 입력하세요.';
    }
    if (!Number.isFinite(r) || r < 1 || !Number.isInteger(r)) {
      nextErrors.reps = '1 이상의 정수를 입력하세요.';
    }
    if (!Number.isFinite(s) || s < 1 || !Number.isInteger(s)) {
      nextErrors.sets = '1 이상의 정수를 입력하세요.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSave({
      ...initialData,
      day,
      name: name.trim(),
      category,
      weight: w,
      reps: r,
      sets: s,
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-content"
        role="dialog"
        aria-modal="true"
        aria-labelledby="routine-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h3 id="routine-modal-title">
            {mode === 'edit' ? '운동 루틴 수정' : `${selectedDay} 새 운동 직접 등록`}
          </h3>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="모달 닫기"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form" noValidate>
          <div className="form-group">
            <label htmlFor="routine-day">배치할 분할 요일</label>
            <select
              id="routine-day"
              value={day}
              onChange={(e) => setDay(e.target.value)}
            >
              {dayOptions.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="routine-name">운동 종목명</label>
            <input
              id="routine-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
              }}
              placeholder="예: 인클라인 덤벨 프레스"
            />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="routine-category">운동 부위</label>
            <select
              id="routine-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {EXERCISE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="routine-weight">중량 (kg)</label>
              <input
                id="routine-weight"
                type="number"
                min="0"
                step="0.5"
                value={weight}
                onChange={(e) => {
                  setWeight(e.target.value);
                  if (errors.weight) setErrors((prev) => ({ ...prev, weight: '' }));
                }}
              />
              {errors.weight && <span className="field-error">{errors.weight}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="routine-reps">목표 횟수</label>
              <input
                id="routine-reps"
                type="number"
                min="1"
                step="1"
                value={reps}
                onChange={(e) => {
                  setReps(e.target.value);
                  if (errors.reps) setErrors((prev) => ({ ...prev, reps: '' }));
                }}
              />
              {errors.reps && <span className="field-error">{errors.reps}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="routine-sets">목표 세트</label>
              <input
                id="routine-sets"
                type="number"
                min="1"
                step="1"
                value={sets}
                onChange={(e) => {
                  setSets(e.target.value);
                  if (errors.sets) setErrors((prev) => ({ ...prev, sets: '' }));
                }}
              />
              {errors.sets && <span className="field-error">{errors.sets}</span>}
            </div>
          </div>

          <div className="volume-preview">
            예상 총 볼륨: <strong>{previewVolume.toLocaleString()} kg</strong>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>
              취소
            </button>
            <button type="submit" className="btn-save">
              {mode === 'edit' ? '수정 완료' : '루틴에 등록'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default RoutineModal;
