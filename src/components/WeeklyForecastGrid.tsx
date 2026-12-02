import { Droplets } from 'lucide-react';
import { DailyForecastItem, TemperatureUnit } from '../types/weather';
import { formatTempValue, getWmoCondition } from '../utils/wmoCodes';
import { WeatherIcon } from './WeatherIcon';

interface WeeklyForecastGridProps {
  daily: DailyForecastItem[];
  unit: TemperatureUnit;
}

export function WeeklyForecastGrid({ daily, unit }: WeeklyForecastGridProps) {
  if (daily.length === 0) {
    return null;
  }

  const globalMin = Math.min(...daily.map((d) => d.tempMin));
  const globalMax = Math.max(...daily.map((d) => d.tempMax));
  const totalSpan = Math.max(1, globalMax - globalMin);

  return (
    <section id="forecast" aria-label="7-day weather forecast" className="space-y-3">
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">7-Day Outlook</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Daily weather condition, precipitation risk, and min–max thermal spread
          </p>
        </div>
        <span className="text-xs font-mono tabular-nums text-slate-500 hidden sm:inline">
          Range {formatTempValue(globalMin, unit, 0)}° to {formatTempValue(globalMax, unit, 0)}°{unit}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
        {daily.map((day) => {
          const condition = getWmoCondition(day.weatherCode);
          const leftPct = ((day.tempMin - globalMin) / totalSpan) * 100;
          const widthPct = Math.max(10, ((day.tempMax - day.tempMin) / totalSpan) * 100);

          return (
            <article
              key={day.date}
              className={`rounded-xl border p-4 flex flex-col justify-between gap-4 transition-colors ${
                day.isToday
                  ? 'bg-white border-slate-900'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between lg:flex-col lg:items-start gap-2">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{day.dayName}</p>
                  <p className="text-xs font-mono text-slate-500">{day.shortDate}</p>
                </div>

                <div className="flex items-center gap-2 lg:mt-2">
                  <WeatherIcon code={day.weatherCode} size={24} />
                  <span className="text-xs font-medium text-slate-700 lg:hidden">
                    {condition.shortLabel}
                  </span>
                </div>
              </div>

              <div className="hidden lg:block">
                <p className="text-xs font-medium text-slate-700 truncate" title={condition.label}>
                  {condition.shortLabel}
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                  <span className="text-slate-500">{formatTempValue(day.tempMin, unit, 0)}°</span>
                  <span className="font-semibold text-slate-900">
                    {formatTempValue(day.tempMax, unit, 0)}°
                  </span>
                </div>

                {/* Normalized weekly range bar */}
                <div
                  className="h-1.5 w-full bg-slate-100 rounded-full relative overflow-hidden"
                  aria-hidden="true"
                >
                  <div
                    className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-blue-600 to-amber-500"
                    style={{
                      left: `${Math.min(90, Math.max(0, leftPct))}%`,
                      width: `${Math.min(100 - leftPct, widthPct)}%`,
                    }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-100">
                  <span className="inline-flex items-center gap-1">
                    <Droplets size={13} className="text-blue-600" aria-hidden="true" />
                    <span>Rain</span>
                  </span>
                  <span className="font-mono tabular-nums font-medium text-slate-700">
                    {day.precipitationProbability}%
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
