/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, Loader2, MapPinOff, RefreshCw, WifiOff } from 'lucide-react';
import { CurrentWeatherPanel } from './components/CurrentWeatherPanel';
import { SearchToolbar } from './components/SearchToolbar';
import { SmartRecommendations } from './components/SmartRecommendations';
import { TemperatureTrendChart } from './components/TemperatureTrendChart';
import { WeeklyForecastGrid } from './components/WeeklyForecastGrid';
import { buildFallbackForecast, searchFallbackCities } from './services/fallbackWeather';
import {
  fetchWeatherForecast,
  OpenMeteoRequestError,
  PRESET_CITIES,
  searchCities,
} from './services/openMeteo';
import { GeocodingLocation, TemperatureUnit, WeatherDashboardData } from './types/weather';

interface FetchErrorState {
  message: string;
  url: string | null;
  failedAction: 'search' | 'forecast';
}

export default function App() {
  const [query, setQuery] = useState('');
  const [activeLocation, setActiveLocation] = useState<GeocodingLocation>(PRESET_CITIES[0]);
  const [searchMatches, setSearchMatches] = useState<GeocodingLocation[]>([]);
  const [weatherData, setWeatherData] = useState<WeatherDashboardData | null>(null);
  const [unit, setUnit] = useState<TemperatureUnit>('C');

  const [isSearching, setIsSearching] = useState(false);
  const [isFetchingForecast, setIsFetchingForecast] = useState(true);
  const [cityNotFoundQuery, setCityNotFoundQuery] = useState<string | null>(null);
  const [errorState, setErrorState] = useState<FetchErrorState | null>(null);
  const [useFallbackMode, setUseFallbackMode] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);

  const loadForecastForLocation = useCallback(
    async (location: GeocodingLocation, forceLive = false) => {
      abortControllerRef.current?.abort();

      if (useFallbackMode && !forceLive) {
        setErrorState(null);
        setIsFetchingForecast(false);
        setActiveLocation(location);
        setWeatherData(buildFallbackForecast(location));
        return;
      }

      const controller = new AbortController();
      abortControllerRef.current = controller;

      setIsFetchingForecast(true);
      setErrorState(null);

      try {
        const data = await fetchWeatherForecast(location, controller.signal);
        setWeatherData(data);
        setActiveLocation(location);
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        }
        const message =
          error instanceof Error
            ? error.message
            : 'Unable to retrieve weather forecast data from Open-Meteo.';
        const url = error instanceof OpenMeteoRequestError ? error.url : null;
        setErrorState({ message, url, failedAction: 'forecast' });
      } finally {
        if (abortControllerRef.current === controller) {
          setIsFetchingForecast(false);
        }
      }
    },
    [useFallbackMode]
  );

  useEffect(() => {
    loadForecastForLocation(PRESET_CITIES[0]);
    return () => {
      abortControllerRef.current?.abort();
    };
  }, [loadForecastForLocation]);

  const handleSearchSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    abortControllerRef.current?.abort();
    setCityNotFoundQuery(null);
    setErrorState(null);

    if (useFallbackMode) {
      const matches = searchFallbackCities(trimmed);
      if (matches.length === 0) {
        setSearchMatches([]);
        setWeatherData(null);
        setCityNotFoundQuery(trimmed);
        return;
      }
      setSearchMatches(matches);
      setActiveLocation(matches[0]);
      setWeatherData(buildFallbackForecast(matches[0]));
      return;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsSearching(true);

    try {
      const matches = await searchCities(trimmed, controller.signal);

      if (matches.length === 0) {
        setSearchMatches([]);
        setWeatherData(null);
        setCityNotFoundQuery(trimmed);
        return;
      }

      setSearchMatches(matches);
      setIsSearching(false);
      setIsFetchingForecast(true);

      const topResult = matches[0];
      const forecast = await fetchWeatherForecast(topResult, controller.signal);
      setActiveLocation(topResult);
      setWeatherData(forecast);
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }
      const message =
        error instanceof Error
          ? error.message
          : 'Network error while contacting Open-Meteo services.';
      const url = error instanceof OpenMeteoRequestError ? error.url : null;
      setErrorState({ message, url, failedAction: 'search' });
    } finally {
      if (abortControllerRef.current === controller) {
        setIsSearching(false);
        setIsFetchingForecast(false);
      }
    }
  };

  const handleSelectPreset = (city: GeocodingLocation) => {
    setCityNotFoundQuery(null);
    setSearchMatches([]);
    setQuery('');
    loadForecastForLocation(city);
  };

  const handleSelectMatch = (location: GeocodingLocation) => {
    setCityNotFoundQuery(null);
    loadForecastForLocation(location);
  };

  const handleClearSearch = () => {
    setQuery('');
    setCityNotFoundQuery(null);
    setSearchMatches([]);
  };

  const handleRefresh = () => {
    loadForecastForLocation(activeLocation);
  };

  const handleRetry = () => {
    if (errorState?.failedAction === 'search' && query.trim()) {
      void handleSearchSubmit({ preventDefault: () => {} } as FormEvent);
      return;
    }
    loadForecastForLocation(activeLocation, true);
  };

  const handleEnableFallbackMode = () => {
    setUseFallbackMode(true);
    setErrorState(null);
    setIsSearching(false);
    setIsFetchingForecast(false);

    if (errorState?.failedAction === 'search' && query.trim()) {
      const matches = searchFallbackCities(query.trim());
      if (matches.length === 0) {
        setSearchMatches([]);
        setWeatherData(null);
        setCityNotFoundQuery(query.trim());
        return;
      }
      setSearchMatches(matches);
      setActiveLocation(matches[0]);
      setWeatherData(buildFallbackForecast(matches[0]));
      return;
    }

    setCityNotFoundQuery(null);
    setWeatherData(buildFallbackForecast(activeLocation));
  };

  const handleReturnToLiveApi = () => {
    setUseFallbackMode(false);
    setCityNotFoundQuery(null);
    loadForecastForLocation(activeLocation, true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Three-Zone Top Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#current"
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm"
          >
            Meridian Weather
          </a>

          <nav
            aria-label="Section navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#current"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Current
            </a>
            <a
              href="#trend"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Trend
            </a>
            <a
              href="#planning"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Planning
            </a>
            <a
              href="#forecast"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              7-Day Outlook
            </a>
          </nav>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isFetchingForecast || isSearching || !weatherData}
            className="min-h-[40px] px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 disabled:opacity-60 rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <RefreshCw
              size={14}
              className={isFetchingForecast ? 'animate-spin text-blue-600' : 'text-slate-500'}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        <SearchToolbar
          query={query}
          onQueryChange={setQuery}
          onSearchSubmit={handleSearchSubmit}
          onClearSearch={handleClearSearch}
          onSelectPreset={handleSelectPreset}
          onSelectMatch={handleSelectMatch}
          searchMatches={searchMatches}
          activeLocationId={weatherData?.location.id ?? null}
          unit={unit}
          onUnitChange={setUnit}
          isSearching={isSearching}
          isFetchingForecast={isFetchingForecast}
        />

        {/* Active Fallback Mode Banner (only shown after user opts in following a network failure) */}
        {useFallbackMode && (
          <div
            role="status"
            className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5 text-xs text-amber-900">
              <WifiOff size={16} className="text-amber-700 shrink-0" aria-hidden="true" />
              <span>
                Offline sample mode enabled. Preset city profiles are displayed locally while
                external Open-Meteo requests are bypassed.
              </span>
            </div>
            <button
              type="button"
              onClick={handleReturnToLiveApi}
              className="min-h-[36px] px-3.5 py-1.5 bg-white border border-amber-300 hover:bg-amber-100 text-amber-900 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              Reconnect Live API
            </button>
          </div>
        )}

        {/* Error Banner with exact request URL, underlying error message, and conditional fallback toggle */}
        {errorState && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 rounded-xl p-4 sm:p-5 space-y-3.5"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <AlertCircle size={20} className="text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="min-w-0 flex-1 space-y-2">
                  <div>
                    <h2 className="text-sm font-semibold text-red-900">
                      Weather request could not be completed
                    </h2>
                    <p className="text-xs text-red-800 mt-1 font-medium">
                      Error: {errorState.message}
                    </p>
                  </div>

                  {errorState.url && (
                    <div className="bg-white/80 border border-red-200 rounded-lg px-3 py-2">
                      <p className="text-[11px] font-medium text-red-900 mb-0.5">Request URL</p>
                      <code className="block text-[11px] font-mono text-red-800 break-all select-all">
                        {errorState.url}
                      </code>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0 self-start">
                <button
                  type="button"
                  onClick={handleRetry}
                  className="min-h-[40px] px-4 py-2 bg-red-700 hover:bg-red-800 text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Try Again
                </button>
                <button
                  type="button"
                  onClick={handleEnableFallbackMode}
                  className="min-h-[40px] px-4 py-2 bg-white border border-red-300 hover:bg-red-100 text-red-900 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Use Sample Fallback
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Friendly City Not Found State */}
        {cityNotFoundQuery && (
          <div
            role="status"
            className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                <MapPinOff size={20} className="text-slate-500" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  City not found. Please try another search.
                </h2>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  No matching locations were returned for &ldquo;{cityNotFoundQuery}&rdquo;. Check
                  the spelling, enter another city name, or choose one of the quick-select presets
                  above.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleSelectPreset(PRESET_CITIES[0])}
              className="min-h-[40px] px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              Load {PRESET_CITIES[0].name}
            </button>
          </div>
        )}

        {/* Loading Spinner during API request */}
        {(isSearching || isFetchingForecast) && (
          <div
            aria-live="polite"
            className="flex items-center gap-2.5 px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-600 w-fit"
          >
            <Loader2 size={15} className="animate-spin text-blue-600" aria-hidden="true" />
            <span>
              {isSearching
                ? `Searching Open-Meteo locations for "${query.trim()}"...`
                : `Loading forecast for ${activeLocation.name}...`}
            </span>
          </div>
        )}

        {/* Initial Skeleton when no data has loaded yet */}
        {!weatherData && isFetchingForecast && (
          <div className="space-y-6" aria-hidden="true">
            <div className="bg-white border border-slate-200 rounded-xl p-8 h-64 flex items-center justify-center">
              <div className="flex flex-col items-center gap-3 text-slate-500">
                <Loader2 size={28} className="animate-spin text-blue-600" />
                <p className="text-sm font-medium">Fetching meteorological telemetry...</p>
              </div>
            </div>
          </div>
        )}

        {/* Main Weather Dashboard Content */}
        {weatherData && (
          <div className="space-y-6">
            <CurrentWeatherPanel
              data={weatherData}
              unit={unit}
              isUpdating={isFetchingForecast || isSearching}
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-7">
                <TemperatureTrendChart daily={weatherData.daily} unit={unit} />
              </div>
              <div className="lg:col-span-5">
                <SmartRecommendations data={weatherData} unit={unit} />
              </div>
            </div>

            <WeeklyForecastGrid daily={weatherData.daily} unit={unit} />
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500">
          <p>
            Weather data powered by{' '}
            <a
              href="https://open-meteo.com/"
              target="_blank"
              rel="noreferrer"
              className="text-slate-700 hover:text-slate-900 underline underline-offset-2"
            >
              Open-Meteo Public API
            </a>
            .
          </p>
          {weatherData && (
            <p className="font-mono tabular-nums">
              {weatherData.location.name} · {weatherData.location.latitude.toFixed(2)},{' '}
              {weatherData.location.longitude.toFixed(2)}
            </p>
          )}
        </div>
      </footer>
    </div>
  );
}
