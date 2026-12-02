import { FormEvent } from 'react';
import { Loader2, MapPin, Search, X } from 'lucide-react';
import { GeocodingLocation, TemperatureUnit } from '../types/weather';
import { PRESET_CITIES } from '../services/openMeteo';

interface SearchToolbarProps {
  query: string;
  onQueryChange: (value: string) => void;
  onSearchSubmit: (e: FormEvent) => void;
  onClearSearch: () => void;
  onSelectPreset: (location: GeocodingLocation) => void;
  onSelectMatch: (location: GeocodingLocation) => void;
  searchMatches: GeocodingLocation[];
  activeLocationId: number | null;
  unit: TemperatureUnit;
  onUnitChange: (unit: TemperatureUnit) => void;
  isSearching: boolean;
  isFetchingForecast: boolean;
}

export function SearchToolbar({
  query,
  onQueryChange,
  onSearchSubmit,
  onClearSearch,
  onSelectPreset,
  onSelectMatch,
  searchMatches,
  activeLocationId,
  unit,
  onUnitChange,
  isSearching,
  isFetchingForecast,
}: SearchToolbarProps) {
  const isBusy = isSearching || isFetchingForecast;

  return (
    <section aria-label="City search and quick presets" className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
        <div className="flex flex-col xl:flex-row xl:items-center gap-4">
          <form onSubmit={onSearchSubmit} className="flex-1 flex items-center gap-2.5">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                placeholder="Search any city or region (e.g., Chennai, Reykjavik, Lisbon)..."
                aria-label="Search city"
                className="w-full h-11 pl-10 pr-10 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors"
              />
              {query.length > 0 && (
                <button
                  type="button"
                  onClick={onClearSearch}
                  aria-label="Clear search query"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={isBusy || !query.trim()}
              className="h-11 px-5 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              {isSearching ? (
                <>
                  <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                  <span>Searching</span>
                </>
              ) : (
                <span>Search</span>
              )}
            </button>
          </form>

          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto pb-0.5 xl:pb-0">
              <span className="text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">
                Presets
              </span>
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
                {PRESET_CITIES.map((city) => {
                  const isActive = activeLocationId === city.id;
                  return (
                    <button
                      key={city.id}
                      type="button"
                      onClick={() => onSelectPreset(city)}
                      className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        isActive
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                      }`}
                    >
                      {city.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              role="group"
              aria-label="Temperature unit"
              className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0"
            >
              <button
                type="button"
                onClick={() => onUnitChange('C')}
                aria-pressed={unit === 'C'}
                className={`min-h-[36px] px-2.5 py-1.5 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  unit === 'C'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                °C
              </button>
              <button
                type="button"
                onClick={() => onUnitChange('F')}
                aria-pressed={unit === 'F'}
                className={`min-h-[36px] px-2.5 py-1.5 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  unit === 'F'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                °F
              </button>
            </div>
          </div>
        </div>

        {searchMatches.length > 0 && (
          <div className="mt-4 pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <p className="text-xs font-medium text-slate-500">
                Matching locations ({searchMatches.length}) — select to switch coordinates
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
              {searchMatches.map((match) => {
                const isSelected = activeLocationId === match.id;
                const regionParts = [match.admin1, match.country].filter(Boolean).join(', ');
                return (
                  <button
                    key={match.id}
                    type="button"
                    onClick={() => onSelectMatch(match)}
                    className={`text-left px-3 py-2.5 rounded-lg border transition-colors min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      isSelected
                        ? 'bg-blue-50/70 border-blue-600 text-slate-900'
                        : 'bg-slate-50/60 border-slate-200 text-slate-700 hover:bg-slate-100/80 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <MapPin
                        size={14}
                        className={isSelected ? 'text-blue-600 shrink-0' : 'text-slate-400 shrink-0'}
                        aria-hidden="true"
                      />
                      <span className="text-sm font-semibold truncate">{match.name}</span>
                    </div>
                    <p className="text-xs text-slate-500 truncate mt-0.5 pl-5">
                      {regionParts || 'Location'}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
