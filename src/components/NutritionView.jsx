import { useState } from 'react';
import {
  NUTRITION_CATEGORIES,
  NUTRITION_PRESETS,
  getTodayString,
} from '../utils/constants';

function NutritionView({
  nutritionLogs,
  goals,
  onAddLog,
  onUpdateLog,
  onDeleteLog,
}) {
  const today = getTodayString();
  const [selectedDate, setSelectedDate] = useState(today);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('전체');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('간편식');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');
  const [formError, setFormError] = useState('');

  const dateLogs = nutritionLogs.filter((log) => log.date === selectedDate);
  const filteredLogs = dateLogs.filter((log) => {
    const matchesSearch =
      !searchTerm.trim() ||
      log.name.toLowerCase().includes(searchTerm.trim().toLowerCase());
    const matchesCat =
      filterCategory === '전체' || log.category === filterCategory;
    return matchesSearch && matchesCat;
  });

  const totals = dateLogs.reduce(
    (acc, log) => {
      acc.calories += Number(log.calories) || 0;
      acc.protein += Number(log.protein) || 0;
      acc.carbs += Number(log.carbs) || 0;
      acc.fat += Number(log.fat) || 0;
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const proteinPct =
    goals.protein > 0 ? Math.round((totals.protein / goals.protein) * 100) : 0;
  const proteinBarWidth = Math.min(100, proteinPct);
  const caloriePct =
    goals.calories > 0 ? Math.round((totals.calories / goals.calories) * 100) : 0;
  const calorieBarWidth = Math.min(100, caloriePct);
  const proteinRemain = Math.max(0, Math.round(goals.protein - totals.protein));
  const calorieRemain = Math.max(0, Math.round(goals.calories - totals.calories));

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setCategory('간편식');
    setCalories('');
    setProtein('');
    setCarbs('');
    setFat('');
    setFormError('');
  };

  const handleStartEdit = (log) => {
    setEditingId(log.id);
    setName(log.name);
    setCategory(log.category || '식사');
    setCalories(String(log.calories));
    setProtein(String(log.protein));
    setCarbs(String(log.carbs ?? 0));
    setFat(String(log.fat ?? 0));
    setFormError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('음식 이름을 입력해 주세요.');
      return;
    }

    const kcal = calories === '' ? NaN : Number(calories);
    const pro = protein === '' ? NaN : Number(protein);
    const carb = carbs === '' ? 0 : Number(carbs);
    const fatVal = fat === '' ? 0 : Number(fat);

    if (!Number.isFinite(kcal) || kcal < 0) {
      setFormError('칼로리는 0 이상의 숫자로 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(pro) || pro < 0) {
      setFormError('단백질(g)은 0 이상의 숫자로 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(carb) || carb < 0 || !Number.isFinite(fatVal) || fatVal < 0) {
      setFormError('탄수화물과 지방은 0 이상의 숫자로 입력해 주세요.');
      return;
    }

    const payload = {
      date: selectedDate,
      name: name.trim(),
      category,
      calories: Math.round(kcal),
      protein: Math.round(pro * 10) / 10,
      carbs: Math.round(carb * 10) / 10,
      fat: Math.round(fatVal * 10) / 10,
    };

    if (editingId !== null) {
      onUpdateLog({ ...payload, id: editingId });
    } else {
      onAddLog(payload);
    }
    resetForm();
  };

  return (
    <div className="page-stack">
      <section className="panel">
        <div className="panel-title-row">
          <div>
            <h1>식단 · 단백질 기록</h1>
            <p className="panel-subtitle">자주 먹는 고단백 메뉴를 원클릭으로 담거나 직접 입력하세요.</p>
          </div>
          <div className="inline-actions">
            <input
              type="date"
              className="date-input"
              value={selectedDate}
              onChange={(e) => {
                if (e.target.value) setSelectedDate(e.target.value);
              }}
              aria-label="식단 조회 날짜"
            />
            {selectedDate !== today && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setSelectedDate(today)}
              >
                오늘
              </button>
            )}
          </div>
        </div>

        <div className="macro-summary-grid">
          <div className="macro-card">
            <div className="macro-card-head">
              <span className="kpi-label">단백질</span>
              <strong>
                {totals.protein.toFixed(1)}g / {goals.protein}g
              </strong>
            </div>
            <div className="progress-track">
              <div className="progress-fill success" style={{ width: `${proteinBarWidth}%` }} />
            </div>
            <span className="kpi-sub">
              {proteinRemain > 0 ? `목표까지 ${proteinRemain}g 남음 (${proteinPct}%)` : `일일 목표 달성! (${proteinPct}%)`}
            </span>
          </div>

          <div className="macro-card">
            <div className="macro-card-head">
              <span className="kpi-label">칼로리</span>
              <strong>
                {Math.round(totals.calories).toLocaleString()} / {goals.calories.toLocaleString()} kcal
              </strong>
            </div>
            <div className="progress-track">
              <div className="progress-fill accent" style={{ width: `${calorieBarWidth}%` }} />
            </div>
            <span className="kpi-sub">
              {calorieRemain > 0 ? `목표까지 ${calorieRemain.toLocaleString()}kcal 남음 (${caloriePct}%)` : `일일 목표 달성! (${caloriePct}%)`}
            </span>
          </div>
        </div>

        <div className="macro-pills">
          <span className="pill-tag">탄수화물 {totals.carbs.toFixed(1)}g</span>
          <span className="pill-tag">단백질 {totals.protein.toFixed(1)}g</span>
          <span className="pill-tag">지방 {totals.fat.toFixed(1)}g</span>
        </div>
      </section>

      <section className="panel">
        <div className="panel-title-row">
          <div>
            <h2>빠른 추가 프리셋</h2>
            <p className="panel-subtitle">눌러서 {selectedDate} 기록에 바로 추가할 수 있습니다.</p>
          </div>
        </div>

        <div className="preset-grid">
          {NUTRITION_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="preset-food-card"
              onClick={() =>
                onAddLog({
                  date: selectedDate,
                  name: preset.name,
                  category: preset.category,
                  calories: preset.calories,
                  protein: preset.protein,
                  carbs: preset.carbs,
                  fat: preset.fat,
                })
              }
            >
              <div className="preset-food-top">
                <span className="badge">{preset.category}</span>
                <span className="preset-add-mark">+ 추가</span>
              </div>
              <strong>{preset.name}</strong>
              <span className="preset-food-meta">
                {preset.calories}kcal · 단백질 {preset.protein}g
              </span>
            </button>
          ))}
        </div>
      </section>

      <div className="two-col-layout">
        <section className="panel">
          <h2 className="section-heading">
            {editingId !== null ? '식단 기록 수정' : '직접 식단 등록'}
          </h2>
          <form onSubmit={handleSubmit} className="modal-form" noValidate>
            <div className="form-group">
              <label htmlFor="food-name">음식명</label>
              <input
                id="food-name"
                type="text"
                placeholder="예: 닭가슴살 도시락"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (formError) setFormError('');
                }}
              />
            </div>

            <div className="form-group">
              <label htmlFor="food-category">분류</label>
              <select
                id="food-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {NUTRITION_CATEGORIES.filter((c) => c !== '전체').map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label htmlFor="food-calories">칼로리 (kcal)</label>
                <input
                  id="food-calories"
                  type="number"
                  min="0"
                  step="1"
                  placeholder="예: 350"
                  value={calories}
                  onChange={(e) => setCalories(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="food-protein">단백질 (g)</label>
                <input
                  id="food-protein"
                  type="number"
                  min="0"
                  step="0.1"
                  placeholder="예: 28"
                  value={protein}
                  onChange={(e) => setProtein(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="food-carbs">탄수화물 (g)</label>
                <input
                  id="food-carbs"
                  type="number"
                  min="0"
                  step="0.1"
                  placeholder="선택"
                  value={carbs}
                  onChange={(e) => setCarbs(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="food-fat">지방 (g)</label>
                <input
                  id="food-fat"
                  type="number"
                  min="0"
                  step="0.1"
                  placeholder="선택"
                  value={fat}
                  onChange={(e) => setFat(e.target.value)}
                />
              </div>
            </div>

            {formError && <p className="field-error">{formError}</p>}

            <div className="inline-actions">
              <button type="submit" className="btn-primary">
                {editingId !== null ? '수정 완료' : '식단에 추가'}
              </button>
              {editingId !== null && (
                <button type="button" className="btn-secondary" onClick={resetForm}>
                  취소
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="panel">
          <div className="panel-title-row">
            <h2>{selectedDate} 기록 ({dateLogs.length}건)</h2>
          </div>

          <div className="filter-bar">
            <input
              type="text"
              className="search-input"
              placeholder="오늘 먹은 메뉴 검색..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <select
              className="category-select"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              aria-label="식단 분류 필터"
            >
              {NUTRITION_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === '전체' ? '전체 분류' : cat}
                </option>
              ))}
            </select>
          </div>

          <div className="routine-list">
            {filteredLogs.length === 0 ? (
              <div className="empty-state compact">
                {dateLogs.length === 0
                  ? '아직 등록된 식단이 없습니다. 위 프리셋이나 입력 폼으로 추가해 보세요.'
                  : '검색 조건에 맞는 식단 기록이 없습니다.'}
              </div>
            ) : (
              filteredLogs.map((log) => {
                const isConfirming = confirmDeleteId === log.id;
                return (
                  <div key={log.id} className="routine-item">
                    <div className="routine-info">
                      <div className="routine-title-row">
                        <span className="routine-title">{log.name}</span>
                        <span className="badge">{log.category}</span>
                      </div>
                      <span className="routine-meta">
                        {log.calories}kcal · 단백질 {log.protein}g · 탄수화물 {log.carbs ?? 0}g · 지방 {log.fat ?? 0}g
                      </span>
                    </div>

                    <div className="routine-actions">
                      {isConfirming ? (
                        <>
                          <button
                            type="button"
                            className="btn-delete-confirm"
                            onClick={() => {
                              onDeleteLog(log.id);
                              setConfirmDeleteId(null);
                              if (editingId === log.id) resetForm();
                            }}
                          >
                            삭제 확인
                          </button>
                          <button
                            type="button"
                            className="btn-action"
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            취소
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="btn-action btn-edit"
                            onClick={() => handleStartEdit(log)}
                          >
                            수정
                          </button>
                          <button
                            type="button"
                            className="btn-action btn-delete"
                            onClick={() => setConfirmDeleteId(log.id)}
                          >
                            삭제
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default NutritionView;
