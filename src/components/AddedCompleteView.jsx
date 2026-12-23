import { calculateVolume } from '../utils/constants';

function AddedCompleteView({ lastAddedRoutine, onNavigate }) {
  return (
    <section className="panel complete-panel">
      <div className="complete-check-circle" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </div>

      <h1>루틴이 등록되었습니다!</h1>
      <p className="complete-sub">
        선택한 분할 요일에 운동이 저장되었습니다. 내 루틴 탭에서 수정·완료 체크와 휴식 타이머를 바로 사용할 수 있습니다.
      </p>

      {lastAddedRoutine && (
        <div className="complete-summary-card">
          <div className="complete-summary-row">
            <span className="summary-label">분할 요일</span>
            <strong>{lastAddedRoutine.day}</strong>
          </div>
          <div className="complete-summary-row">
            <span className="summary-label">운동 종목</span>
            <strong>
              {lastAddedRoutine.name}{' '}
              <span className="badge">{lastAddedRoutine.category}</span>
            </strong>
          </div>
          <div className="complete-summary-row">
            <span className="summary-label">목표 구성</span>
            <strong>
              {lastAddedRoutine.weight}kg × {lastAddedRoutine.reps}회 ×{' '}
              {lastAddedRoutine.sets}세트
            </strong>
          </div>
          <div className="complete-summary-row">
            <span className="summary-label">예상 볼륨</span>
            <strong className="accent-text">
              {calculateVolume(lastAddedRoutine).toLocaleString()} kg
            </strong>
          </div>
        </div>
      )}

      <div className="complete-actions">
        <button
          type="button"
          className="btn-primary full-width"
          onClick={() => onNavigate('#/routine')}
        >
          내 루틴에서 확인하기
        </button>
        <div className="complete-actions-row">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => onNavigate('#/explore')}
          >
            다른 종목 더 찾기
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => onNavigate('#/home')}
          >
            홈 대시보드로
          </button>
        </div>
      </div>
    </section>
  );
}

export default AddedCompleteView;
