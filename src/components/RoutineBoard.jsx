import { useState } from 'react';
import { SPLIT_MODES, calculateVolume } from '../utils/constants';
import RestTimer from './RestTimer';

function RoutineBoard({
  routines,
  splitMode,
  activeDays,
  selectedDay,
  onSelectSplitMode,
  onSelectDay,
  onToggleComplete,
  onDeleteRoutine,
  onOpenCreateModal,
  onOpenEditModal,
  onNavigate,
}) {
  const [routineSearch, setRoutineSearch] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const dayRoutines = routines.filter((item) => item.day === selectedDay);
  const filteredRoutines = dayRoutines.filter((item) =>
    item.name.toLowerCase().includes(routineSearch.trim().toLowerCase())
  );

  const totalVolume = dayRoutines.reduce((sum, item) => sum + calculateVolume(item), 0);
  const completedCount = dayRoutines.filter((item) => item.completed).length;
  const completionRate =
    dayRoutines.length > 0 ? Math.round((completedCount / dayRoutines.length) * 100) : 0;

  // 다른 분할 모드에 저장되어 있는 기존 기록 수 안내 (데이터 유실 오해 방지)
  const otherModeId = splitMode === '3split' ? '4split' : '3split';
  const otherModeDays = SPLIT_MODES[otherModeId].days;
  const otherModeCount = routines.filter((item) => otherModeDays.includes(item.day)).length;

  return (
    <div className="page-stack">
      <section className="panel">
        <div className="panel-title-row">
          <div>
            <h1>나만의 분할 루틴</h1>
            <p className="panel-subtitle">
              {SPLIT_MODES[splitMode].description} · 3분할과 4분할을 언제든 전환할 수 있습니다.
            </p>
          </div>
          <div className="inline-actions">
            <div className="segmented-control" role="tablist" aria-label="분할 모드 선택">
              {Object.values(SPLIT_MODES).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  role="tab"
                  aria-selected={splitMode === mode.id}
                  className={`seg-btn ${splitMode === mode.id ? 'active' : ''}`}
                  onClick={() => onSelectSplitMode(mode.id)}
                >
                  {mode.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="btn-primary"
              onClick={onOpenCreateModal}
            >
              + 직접 등록
            </button>
          </div>
        </div>

        {otherModeCount > 0 && (
          <div className="info-banner">
            <span>
              {SPLIT_MODES[otherModeId].label} 모드에 저장된 루틴{' '}
              <strong>{otherModeCount}개</strong>가 안전하게 보관되어 있습니다.
            </span>
            <button
              type="button"
              className="text-link-btn"
              onClick={() => onSelectSplitMode(otherModeId)}
            >
              {SPLIT_MODES[otherModeId].label}로 전환
            </button>
          </div>
        )}

        <div className="day-tabs">
          {activeDays.map((day) => {
            const count = routines.filter((item) => item.day === day).length;
            return (
              <button
                key={day}
                type="button"
                className={`day-tab ${selectedDay === day ? 'active' : ''}`}
                onClick={() => {
                  onSelectDay(day);
                  setConfirmDeleteId(null);
                }}
              >
                <span>{day}</span>
                <span className="tab-count">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="routine-summary-strip">
          <div>
            <span className="strip-label">총 볼륨</span>
            <strong>{totalVolume.toLocaleString()} kg</strong>
          </div>
          <div>
            <span className="strip-label">종목 수</span>
            <strong>{dayRoutines.length}개</strong>
          </div>
          <div className="strip-progress">
            <div className="strip-progress-head">
              <span className="strip-label">달성률</span>
              <strong>
                {completionRate}% ({completedCount}/{dayRoutines.length})
              </strong>
            </div>
            <div className="progress-track slim" aria-hidden="true">
              <div className="progress-fill primary" style={{ width: `${completionRate}%` }} />
            </div>
          </div>
        </div>

        <RestTimer />

        <div className="filter-bar">
          <div className="search-input-wrap">
            <input
              type="text"
              className="search-input"
              placeholder={`${selectedDay} 내 운동 검색...`}
              value={routineSearch}
              onChange={(e) => setRoutineSearch(e.target.value)}
            />
            {routineSearch && (
              <button
                type="button"
                className="input-clear-btn"
                onClick={() => setRoutineSearch('')}
                aria-label="검색어 지우기"
              >
                ✕
              </button>
            )}
          </div>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => onNavigate('#/explore')}
          >
            API 종목 탐색
          </button>
        </div>

        <div className="routine-list">
          {filteredRoutines.length === 0 ? (
            <div className="empty-state">
              {dayRoutines.length === 0 ? (
                <>
                  <p>{selectedDay}에 등록된 운동이 없습니다.</p>
                  <div className="inline-actions">
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => onNavigate('#/explore')}
                    >
                      종목 탐색에서 추가
                    </button>
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={onOpenCreateModal}
                    >
                      직접 운동 등록
                    </button>
                  </div>
                </>
              ) : (
                <p>검색어 &ldquo;{routineSearch}&rdquo;에 해당하는 운동이 없습니다.</p>
              )}
            </div>
          ) : (
            filteredRoutines.map((item) => {
              const isConfirming = confirmDeleteId === item.id;
              return (
                <div
                  key={item.id}
                  className={`routine-item ${item.completed ? 'completed' : ''}`}
                >
                  <div className="routine-info">
                    <div className="routine-title-row">
                      <span className="routine-title">{item.name}</span>
                      <span className="badge">{item.category}</span>
                    </div>
                    <span className="routine-meta">
                      {item.weight}kg × {item.reps}회 × {item.sets}세트 (볼륨:{' '}
                      {calculateVolume(item).toLocaleString()}kg)
                    </span>
                  </div>

                  <div className="routine-actions">
                    {isConfirming ? (
                      <>
                        <button
                          type="button"
                          className="btn-delete-confirm"
                          onClick={() => {
                            onDeleteRoutine(item.id);
                            setConfirmDeleteId(null);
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
                          onClick={() => onOpenEditModal(item)}
                        >
                          수정
                        </button>
                        <button
                          type="button"
                          className="btn-action btn-check"
                          onClick={() => onToggleComplete(item.id)}
                        >
                          {item.completed ? '취소' : '완료'}
                        </button>
                        <button
                          type="button"
                          className="btn-action btn-delete"
                          onClick={() => setConfirmDeleteId(item.id)}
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
  );
}

export default RoutineBoard;
