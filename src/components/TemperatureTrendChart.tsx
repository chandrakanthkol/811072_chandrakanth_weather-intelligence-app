import { useEffect, useRef, useState } from 'react';
import { DailyForecastItem, TemperatureUnit } from '../types/weather';
import { convertTemp } from '../utils/wmoCodes';

interface TemperatureTrendChartProps {
  daily: DailyForecastItem[];
  unit: TemperatureUnit;
}

export function TemperatureTrendChart({ daily, unit }: TemperatureTrendChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(640);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateWidth = () => {
      const next = Math.round(el.getBoundingClientRect().width);
      if (next > 0) {
        setContainerWidth(next);
      }
    };

    updateWidth();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateWidth);
      observer.observe(el);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  if (daily.length === 0) {
    return null;
  }

  const isCompact = containerWidth < 460;
  const isVeryNarrow = containerWidth < 360;

  const width = Math.max(280, containerWidth);
  const height = isCompact ? 240 : 272;
  const padLeft = isCompact ? 34 : 42;
  const padRight = isCompact ? 12 : 18;
  const innerPadX = isCompact ? 14 : 22;
  const padTop = 26;
  const padBottom = isCompact ? 42 : 46;

  const plotStartX = padLeft + innerPadX;
  const plotEndX = width - padRight - innerPadX;
  const plotW = Math.max(120, plotEndX - plotStartX);
  const plotH = height - padTop - padBottom;

  const maxValues = daily.map((d) => convertTemp(d.tempMax, unit));
  const minValues = daily.map((d) => convertTemp(d.tempMin, unit));

  const rawMin = Math.min(...minValues);
  const rawMax = Math.max(...maxValues);
  const padding = Math.max(3, Math.ceil((rawMax - rawMin) * 0.18));
  const yMin = Math.floor(rawMin - padding);
  const yMax = Math.ceil(rawMax + padding);
  const ySpan = Math.max(6, yMax - yMin);

  const getX = (index: number) =>
    daily.length === 1 ? plotStartX + plotW / 2 : plotStartX + (index / (daily.length - 1)) * plotW;

  const getY = (val: number) => padTop + ((yMax - val) / ySpan) * plotH;

  const maxPoints = maxValues.map((val, idx) => ({ x: getX(idx), y: getY(val), val }));
  const minPoints = minValues.map((val, idx) => ({ x: getX(idx), y: getY(val), val }));

  const buildSmoothPath = (pts: Array<{ x: number; y: number }>) => {
    if (pts.length === 0) return '';
    if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const midX = ((p0.x + p1.x) / 2).toFixed(1);
      d += ` C ${midX} ${p0.y.toFixed(1)}, ${midX} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }
    return d;
  };

  const maxPath = buildSmoothPath(maxPoints);
  const minPath = buildSmoothPath(minPoints);

  const buildAreaBand = () => {
    if (maxPoints.length === 0) return '';
    const reversedMin = [...minPoints].reverse();
    let d = buildSmoothPath(maxPoints);
    d += ` L ${reversedMin[0].x.toFixed(1)} ${reversedMin[0].y.toFixed(1)}`;
    for (let i = 0; i < reversedMin.length - 1; i++) {
      const p0 = reversedMin[i];
      const p1 = reversedMin[i + 1];
      const midX = ((p0.x + p1.x) / 2).toFixed(1);
      d += ` C ${midX} ${p0.y.toFixed(1)}, ${midX} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }
    d += ' Z';
    return d;
  };

  const tickCount = 4;
  const yTicks = Array.from({ length: tickCount + 1 }, (_, i) => {
    const ratio = i / tickCount;
    const val = yMax - ratio * ySpan;
    return {
      val: Math.round(val),
      y: padTop + ratio * plotH,
    };
  });

  const activeIndex = hoveredIndex !== null && hoveredIndex < daily.length ? hoveredIndex : 0;
  const activeDay = daily[activeIndex];
  const colStep = daily.length > 1 ? plotW / (daily.length - 1) : plotW;

  return (
    <section
      id="trend"
      aria-label="7-day temperature trend chart"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col justify-between h-full"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">7-Day Temperature Trend</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Daily maximum and minimum thermal envelope (°{unit})
          </p>
        </div>

        <div className="flex items-center gap-5 text-xs">
          <div className="flex items-center gap-2">
            <span className="inline-block w-3 h-0.5 bg-amber-600 rounded-full" aria-hidden="true" />
            <span className="text-slate-600 font-medium">High</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-block w-3 h-0.5 bg-blue-600 rounded-full" aria-hidden="true" />
            <span className="text-slate-600 font-medium">Low</span>
          </div>
        </div>
      </div>

      {/* Synchronized active day readout bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg mb-4 text-xs">
        <div className="flex items-center gap-2 font-medium text-slate-800">
          <span>{activeDay.dayName}</span>
          <span className="text-slate-400" aria-hidden="true">·</span>
          <span className="text-slate-500 font-mono">{activeDay.shortDate}</span>
        </div>
        <div className="flex items-center gap-3 sm:gap-4 font-mono tabular-nums">
          <span className="text-amber-700 font-medium">
            High {convertTemp(activeDay.tempMax, unit).toFixed(1)}°{unit}
          </span>
          <span className="text-blue-700 font-medium">
            Low {convertTemp(activeDay.tempMin, unit).toFixed(1)}°{unit}
          </span>
          <span className="text-slate-600">
            Rain {activeDay.precipitationProbability}%
          </span>
        </div>
      </div>

      <div ref={containerRef} className="w-full overflow-hidden">
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label="Line chart comparing daily maximum and minimum temperatures over 7 days"
          className="w-full h-auto block select-none"
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <defs>
            <linearGradient id="tempBandGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D97706" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#2563EB" stopOpacity="0.10" />
            </linearGradient>
          </defs>

          {/* Horizontal gridlines and Y-axis temperature ticks */}
          {yTicks.map((tick, i) => (
            <g key={i}>
              <line
                x1={padLeft}
                y1={tick.y}
                x2={width - padRight}
                y2={tick.y}
                stroke="#E2E8F0"
                strokeWidth="1"
                strokeDasharray={i === tickCount ? undefined : '3 3'}
              />
              <text
                x={padLeft - 6}
                y={tick.y + 3.5}
                textAnchor="end"
                fontSize={isCompact ? 10 : 11}
                className="fill-slate-500 font-mono"
              >
                {tick.val}°
              </text>
            </g>
          ))}

          {/* Active column crosshair line */}
          {hoveredIndex !== null && hoveredIndex < daily.length && (
            <line
              x1={getX(hoveredIndex)}
              y1={padTop}
              x2={getX(hoveredIndex)}
              y2={padTop + plotH}
              stroke="#94A3B8"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          )}

          {/* Shaded thermal spread band */}
          <path d={buildAreaBand()} fill="url(#tempBandGrad)" />

          {/* Max & Min Curves */}
          <path
            d={maxPath}
            fill="none"
            stroke="#D97706"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={minPath}
            fill="none"
            stroke="#2563EB"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data nodes + point labels + X-axis labels */}
          {daily.map((day, index) => {
            const x = getX(index);
            const maxPt = maxPoints[index];
            const minPt = minPoints[index];
            const isActive = hoveredIndex === index;

            const axisLabel =
              isVeryNarrow && day.dayName === 'Today'
                ? 'Tod'
                : isVeryNarrow
                ? day.dayName.slice(0, 2)
                : day.dayName;

            return (
              <g key={day.date}>
                {/* Max point */}
                <circle
                  cx={maxPt.x}
                  cy={maxPt.y}
                  r={isActive ? 5 : 3.5}
                  fill="#FFFFFF"
                  stroke="#D97706"
                  strokeWidth="2"
                />
                <text
                  x={maxPt.x}
                  y={Math.max(12, maxPt.y - 9)}
                  textAnchor="middle"
                  fontSize={isCompact ? 10 : 11}
                  className={`font-mono font-medium ${
                    isActive ? 'fill-amber-700 font-semibold' : 'fill-slate-600'
                  }`}
                >
                  {Math.round(maxPt.val)}°
                </text>

                {/* Min point */}
                <circle
                  cx={minPt.x}
                  cy={minPt.y}
                  r={isActive ? 5 : 3.5}
                  fill="#FFFFFF"
                  stroke="#2563EB"
                  strokeWidth="2"
                />
                <text
                  x={minPt.x}
                  y={Math.min(height - 26, minPt.y + 17)}
                  textAnchor="middle"
                  fontSize={isCompact ? 10 : 11}
                  className={`font-mono font-medium ${
                    isActive ? 'fill-blue-700 font-semibold' : 'fill-slate-600'
                  }`}
                >
                  {Math.round(minPt.val)}°
                </text>

                {/* X-axis day label */}
                <text
                  x={x}
                  y={height - 8}
                  textAnchor="middle"
                  fontSize={isCompact ? 10.5 : 11.5}
                  className={`font-sans ${
                    isActive || day.isToday ? 'fill-slate-900 font-semibold' : 'fill-slate-500'
                  }`}
                >
                  {axisLabel}
                </text>

                {/* Accessible interactive hit zone */}
                <rect
                  x={x - colStep / 2}
                  y={padTop - 8}
                  width={colStep}
                  height={plotH + 34}
                  fill="transparent"
                  className="cursor-crosshair focus:outline-none"
                  tabIndex={0}
                  role="button"
                  aria-label={`${day.dayName} (${day.shortDate}): High ${Math.round(maxPt.val)}°, Low ${Math.round(minPt.val)}°, Rain ${day.precipitationProbability}%`}
                  onMouseEnter={() => setHoveredIndex(index)}
                  onClick={() => setHoveredIndex(index)}
                  onFocus={() => setHoveredIndex(index)}
                  onBlur={() => setHoveredIndex(null)}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
