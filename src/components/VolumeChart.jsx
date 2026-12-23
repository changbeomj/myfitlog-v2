import { useState } from 'react';
import { calculateVolume } from '../utils/constants';

function VolumeChart({ routines, activeDays, selectedDay }) {
  const [scope, setScope] = useState('split');

  const scopedRoutines =
    scope === 'day'
      ? routines.filter((item) => item.day === selectedDay)
      : routines.filter((item) => activeDays.includes(item.day));

  const totalsMap = scopedRoutines.reduce((acc, item) => {
    const cat = item.category || '기타';
    acc[cat] = (acc[cat] || 0) + calculateVolume(item);
    return acc;
  }, {});

  const rows = Object.entries(totalsMap)
    .map(([category, volume]) => ({ category, volume }))
    .sort((a, b) => b.volume - a.volume);

  const totalVolume = rows.reduce((sum, row) => sum + row.volume, 0);
  const maxVolume = rows.length > 0 ? Math.max(...rows.map((r) => r.volume), 1) : 1;

  const barHeight = 24;
  const rowGap = 14;
  const chartWidth = 520;
  const labelWidth = 64;
  const valueWidth = 116;
  const barAreaWidth = chartWidth - labelWidth - valueWidth;
  const svgHeight = Math.max(rows.length * (barHeight + rowGap) + 8, 60);

  return (
    <section className="panel chart-panel">
      <div className="panel-title-row">
        <div>
          <h2>부위별 총 운동 볼륨</h2>
          <p className="panel-subtitle">
            {scope === 'day' ? selectedDay : '현재 분할 전체'} 합계{' '}
            <strong>{totalVolume.toLocaleString()} kg</strong>
          </p>
        </div>

        <div className="segmented-control" role="tablist" aria-label="차트 집계 범위">
          <button
            type="button"
            role="tab"
            aria-selected={scope === 'day'}
            className={`seg-btn ${scope === 'day' ? 'active' : ''}`}
            onClick={() => setScope('day')}
          >
            선택 요일
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={scope === 'split'}
            className={`seg-btn ${scope === 'split' ? 'active' : ''}`}
            onClick={() => setScope('split')}
          >
            분할 전체
          </button>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="empty-state compact">
          표시할 운동 기록이 없습니다. 종목을 추가하면 부위별 볼륨 그래프가 자동으로 집계됩니다.
        </div>
      ) : (
        <div className="svg-chart-wrap">
          <svg
            viewBox={`0 0 ${chartWidth} ${svgHeight}`}
            width="100%"
            role="img"
            aria-label="부위별 총 운동 볼륨 막대 그래프"
          >
            {rows.map((row, idx) => {
              const y = idx * (barHeight + rowGap) + 4;
              const width = Math.max(4, Math.round((row.volume / maxVolume) * barAreaWidth));
              const percent = totalVolume > 0 ? Math.round((row.volume / totalVolume) * 100) : 0;

              return (
                <g key={row.category} transform={`translate(0, ${y})`}>
                  <text
                    x={0}
                    y={barHeight / 2 + 5}
                    className="chart-label"
                    fill="#334155"
                    fontSize="13"
                    fontWeight="600"
                  >
                    {row.category}
                  </text>
                  <rect
                    x={labelWidth}
                    y={0}
                    width={barAreaWidth}
                    height={barHeight}
                    rx={6}
                    fill="#e2e8f0"
                  />
                  <rect
                    x={labelWidth}
                    y={0}
                    width={width}
                    height={barHeight}
                    rx={6}
                    fill={idx === 0 ? '#2563eb' : '#60a5fa'}
                  />
                  <text
                    x={chartWidth}
                    y={barHeight / 2 + 5}
                    textAnchor="end"
                    className="chart-value"
                    fill="#0f172a"
                    fontSize="12"
                    fontWeight="700"
                  >
                    {row.volume.toLocaleString()}kg ({percent}%)
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </section>
  );
}

export default VolumeChart;
