import { useState, useEffect, useRef } from 'react';

const PRESETS = [30, 60, 90, 120];

function RestTimer() {
  const [initialSeconds, setInitialSeconds] = useState(60);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [isRunning, setIsRunning] = useState(false);
  const secondsRef = useRef(60);

  // Date.now() 기준 보정 타이머 (상태 업데이터 내부 side-effect 제거 및 백그라운드 오차 방지)
  useEffect(() => {
    if (!isRunning) return undefined;

    const endTime = Date.now() + secondsRef.current * 1000;
    const timerId = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
      secondsRef.current = remaining;
      setSecondsLeft(remaining);
      if (remaining === 0) {
        setIsRunning(false);
        clearInterval(timerId);
      }
    }, 250);

    return () => clearInterval(timerId);
  }, [isRunning]);

  const handleSelectPreset = (sec) => {
    setIsRunning(false);
    secondsRef.current = sec;
    setInitialSeconds(sec);
    setSecondsLeft(sec);
  };

  const handleToggle = () => {
    if (!isRunning && secondsLeft <= 0) return;
    secondsRef.current = secondsLeft;
    setIsRunning((prev) => !prev);
  };

  const handleReset = () => {
    setIsRunning(false);
    secondsRef.current = initialSeconds;
    setSecondsLeft(initialSeconds);
  };

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const seconds = String(secondsLeft % 60).padStart(2, '0');
  const progress =
    initialSeconds > 0 ? Math.round(((initialSeconds - secondsLeft) / initialSeconds) * 100) : 0;

  return (
    <div className="timer-box">
      <div className="timer-header">
        <span className="timer-title">세트 간 휴식 타이머</span>
        <div className="timer-presets">
          {PRESETS.map((sec) => (
            <button
              key={sec}
              type="button"
              className={`preset-btn ${initialSeconds === sec ? 'active' : ''}`}
              onClick={() => handleSelectPreset(sec)}
            >
              {sec}초
            </button>
          ))}
        </div>
      </div>

      <div className="timer-body">
        <div>
          <div className={`timer-display ${secondsLeft === 0 ? 'finished' : ''}`}>
            {minutes}:{seconds}
          </div>
          {secondsLeft === 0 && (
            <span className="timer-done-text">휴식 종료! 다음 세트를 시작하세요.</span>
          )}
        </div>
        <div className="timer-controls">
          <button
            type="button"
            className="btn-timer-start"
            onClick={handleToggle}
            disabled={secondsLeft === 0}
          >
            {isRunning ? '일시정지' : '시작'}
          </button>
          <button type="button" className="btn-timer-reset" onClick={handleReset}>
            초기화
          </button>
        </div>
      </div>

      <div className="progress-track slim" aria-hidden="true">
        <div className="progress-fill primary" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}

export default RestTimer;
