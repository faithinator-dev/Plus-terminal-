import { OhlcBar } from '../types/terminal';
import { getSparklinePoints } from '../utils/format';

interface SparklineProps {
  history: OhlcBar[];
  isPos: boolean;
  width?: number;
  height?: number;
}

export function Sparkline({ history, isPos, width = 68, height = 24 }: SparklineProps) {
  const points = getSparklinePoints(history, width, height);
  const color = isPos ? '#00f59b' : '#ff3b5c';
  return (
    <svg
      className="overflow-visible shrink-0"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
    >
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}
