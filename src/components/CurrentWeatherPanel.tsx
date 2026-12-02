import { Droplets, Gauge, Thermometer, Wind } from 'lucide-react';
import { TemperatureUnit, WeatherDashboardData } from '../types/weather';
import { formatCoordinates, formatTempValue, getWmoCondition } from '../utils/wmoCodes';
import { WeatherIcon } from './WeatherIcon';

interface CurrentWeatherPanelProps {
  data: WeatherDashboardData;
  unit: TemperatureUnit;
  isUpdating: boolean;
}

export function CurrentWeatherPanel({ data, unit, isUpdating }: CurrentWeatherPanelProps) {
  const { location, current, daily, timezone, timezoneAbbreviation } = data;
  const condition = getWmoCondition(current.weather_code);
  const today = daily[0];

  const locationMeta = [
    location.admin1,
    location.country,
    formatCoordinates(location.latitude, location.longitude),
    `${timezone} (${timezoneAbbreviation})`,
  ]
    .filter(Boolean)
    .join(' · ');

  const observationTime = (() => {
    const parts = current.time.split('T');
    return parts[1] ? `Observed ${parts[1]} local` : 'Current observation';
  })();

  return (
    <section
      id="current"
      aria-label="Current weather conditions"
      className={`bg-white border border-slate-200 rounded-xl overflow-hidden transition-opacity duration-200 ${
        isUpdating ? 'opacity-70' : 'opacity-100'
      }`}
    >
      <div className="p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>{observationTime}</span>
              <span aria-hidden="true">·</span>
              <span>WMO Code {current.weather_code}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              {location.name}
            </h1>

            <p className="text-sm text-slate-600 leading-relaxed">{locationMeta}</p>
          </div>

          <div className="flex items-center gap-5 sm:gap-6 shrink-0">
            <div className="w-16 h-16 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0">
              <WeatherIcon code={current.weather_code} size={36} />
            </div>

            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-5xl sm:text-6xl font-semibold tracking-tight font-mono tabular-nums text-slate-900">
                  {formatTempValue(current.temperature_2m, unit)}
                </span>
                <span className="text-xl font-mono text-slate-500">°{unit}</span>
              </div>
              <p className="text-sm font-medium text-slate-700 mt-1">{condition.label}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-200 bg-slate-50/50 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x-0 sm:divide-x divide-slate-200">
        <div className="p-5 sm:px-6 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500">Feels like</p>
            <p className="mt-1.5 text-2xl font-semibold font-mono tabular-nums text-slate-900">
              {formatTempValue(current.apparent_temperature, unit)}
              <span className="text-xs font-normal text-slate-500 ml-1">°{unit}</span>
            </p>
            <p className="mt-1 text-xs text-slate-500">Apparent temperature</p>
          </div>
          <Thermometer size={18} className="text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
        </div>

        <div className="p-5 sm:px-6 flex items-start justify-between gap-3 border-l border-slate-200 sm:border-l-0">
          <div>
            <p className="text-xs font-medium text-slate-500">Humidity</p>
            <p className="mt-1.5 text-2xl font-semibold font-mono tabular-nums text-slate-900">
              {Math.round(current.relative_humidity_2m)}
              <span className="text-xs font-normal text-slate-500 ml-1">%</span>
            </p>
            <p className="mt-1 text-xs text-slate-500">Relative moisture</p>
          </div>
          <Droplets size={18} className="text-blue-600 shrink-0 mt-0.5" aria-hidden="true" />
        </div>

        <div className="p-5 sm:px-6 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500">Wind speed</p>
            <p className="mt-1.5 text-2xl font-semibold font-mono tabular-nums text-slate-900">
              {current.wind_speed_10m.toFixed(1)}
              <span className="text-xs font-normal text-slate-500 ml-1">km/h</span>
            </p>
            <p className="mt-1 text-xs text-slate-500">10m surface flow</p>
          </div>
          <Wind size={18} className="text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
        </div>

        <div className="p-5 sm:px-6 flex items-start justify-between gap-3 border-l border-slate-200 sm:border-l-0">
          <div>
            <p className="text-xs font-medium text-slate-500">Today&apos;s span</p>
            {today ? (
              <>
                <p className="mt-1.5 text-2xl font-semibold font-mono tabular-nums text-slate-900">
                  {formatTempValue(today.tempMax, unit, 0)}°
                  <span className="text-slate-400 font-normal mx-1">/</span>
                  <span className="text-slate-600">{formatTempValue(today.tempMin, unit, 0)}°</span>
                </p>
                <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
                  {today.precipitationProbability}% rain chance
                </p>
              </>
            ) : (
              <p className="mt-1.5 text-2xl font-semibold font-mono tabular-nums text-slate-900">—</p>
            )}
          </div>
          <Gauge size={18} className="text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
