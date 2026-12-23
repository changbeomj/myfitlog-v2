import { useState, useRef } from 'react';
import { SPLIT_MODES, getTodayString } from '../utils/constants';
import { exportBackupData, validateBackupData } from '../utils/storage';

function SettingsView({
  splitMode,
  onSelectSplitMode,
  routines,
  nutritionLogs,
  favorites,
  goals,
  onSaveGoals,
  onImportBackup,
  onClearTranslationCache,
  onResetAllData,
}) {
  const [proteinInput, setProteinInput] = useState(String(goals.protein));
  const [calorieInput, setCalorieInput] = useState(String(goals.calories));
  const [goalError, setGoalError] = useState('');
  const [importMessage, setImportMessage] = useState({ type: '', text: '' });
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef(null);

  const handleGoalSubmit = (e) => {
    e.preventDefault();
    const p = Number(proteinInput);
    const c = Number(calorieInput);
    if (!Number.isFinite(p) || p < 1) {
      setGoalError('일일 단백질 목표는 1g 이상으로 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(c) || c < 100) {
      setGoalError('일일 칼로리 목표는 100kcal 이상으로 입력해 주세요.');
      return;
    }
    setGoalError('');
    onSaveGoals({ protein: Math.round(p), calories: Math.round(c) });
  };

  const handleExport = () => {
    const jsonText = exportBackupData({
      splitMode,
      goals,
      routines,
      nutritionLogs,
      favorites,
    });
    const blob = new Blob([jsonText], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `myfitlog-backup-${getTodayString()}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onerror = () => {
      setImportMessage({
        type: 'error',
        text: '복원 실패: 파일을 읽는 중 오류가 발생했습니다.',
      });
      e.target.value = '';
    };
    reader.onload = () => {
      try {
        const validated = validateBackupData(reader.result);
        onImportBackup(validated);
        setImportMessage({
          type: 'success',
          text: `백업 복원 완료: 루틴 ${validated.routines.length}건, 식단 ${validated.nutritionLogs.length}건`,
        });
      } catch (err) {
        setImportMessage({
          type: 'error',
          text: `복원 실패: ${err?.message || '파일 형식을 확인해 주세요.'}`,
        });
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="page-stack">
      <section className="panel">
        <div className="panel-title-row">
          <div>
            <h1>설정 및 데이터 관리</h1>
            <p className="panel-subtitle">
              모든 데이터는 현재 브라우저의 localStorage에 안전하게 저장됩니다.
            </p>
          </div>
        </div>

        <h2 className="section-heading">분할 루틴 모드 선택</h2>
        <div className="split-option-grid">
          {Object.values(SPLIT_MODES).map((mode) => {
            const count = routines.filter((r) => mode.days.includes(r.day)).length;
            const isSelected = splitMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                className={`split-option-card ${isSelected ? 'active' : ''}`}
                onClick={() => onSelectSplitMode(mode.id)}
              >
                <div className="split-option-top">
                  <strong>{mode.label}</strong>
                  <span className="badge">{isSelected ? '사용 중' : `저장 ${count}개`}</span>
                </div>
                <span className="split-option-desc">{mode.description}</span>
                <div className="tag-row">
                  {mode.days.map((d) => (
                    <span key={d} className="meta-tag">{d}</span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <div className="two-col-layout">
        <section className="panel">
          <h2 className="section-heading">일일 식단 목표 설정</h2>
          <form onSubmit={handleGoalSubmit} className="modal-form" noValidate>
            <div className="form-group">
              <label htmlFor="goal-protein">일일 단백질 목표 (g)</label>
              <input
                id="goal-protein"
                type="number"
                min="1"
                step="1"
                value={proteinInput}
                onChange={(e) => setProteinInput(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="goal-calories">일일 칼로리 목표 (kcal)</label>
              <input
                id="goal-calories"
                type="number"
                min="100"
                step="10"
                value={calorieInput}
                onChange={(e) => setCalorieInput(e.target.value)}
              />
            </div>

            {goalError && <p className="field-error">{goalError}</p>}

            <button type="submit" className="btn-primary">
              목표 저장
            </button>
          </form>
        </section>

        <section className="panel">
          <h2 className="section-heading">백업 · 캐시 · 초기화</h2>
          <div className="settings-stat-box">
            <span>루틴 {routines.length}건</span>
            <span>식단 {nutritionLogs.length}건</span>
            <span>즐겨찾기 {favorites.length}건</span>
          </div>

          <div className="settings-action-list">
            <button type="button" className="btn-secondary full-width" onClick={handleExport}>
              JSON 백업 내보내기
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="visually-hidden"
              onChange={handleFileChange}
            />
            <button
              type="button"
              className="btn-secondary full-width"
              onClick={() => fileInputRef.current?.click()}
            >
              JSON 백업 불러오기
            </button>

            {importMessage.text && (
              <p
                className={
                  importMessage.type === 'error' ? 'field-error' : 'field-success'
                }
              >
                {importMessage.text}
              </p>
            )}

            <button
              type="button"
              className="btn-secondary full-width"
              onClick={onClearTranslationCache}
            >
              번역 캐시 초기화 및 API 새로고침
            </button>

            {!confirmReset ? (
              <button
                type="button"
                className="btn-danger-outline full-width"
                onClick={() => setConfirmReset(true)}
              >
                전체 데이터 초기화
              </button>
            ) : (
              <div className="danger-confirm-box">
                <p>저장된 모든 루틴, 식단, 즐겨찾기, 설정이 삭제됩니다.</p>
                <div className="inline-actions">
                  <button
                    type="button"
                    className="btn-delete-confirm"
                    onClick={() => {
                      onResetAllData();
                      setConfirmReset(false);
                      setImportMessage({ type: '', text: '' });
                    }}
                  >
                    초기화 확정
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setConfirmReset(false)}
                  >
                    취소
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default SettingsView;
