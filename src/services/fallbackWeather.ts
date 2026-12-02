import { DailyForecastItem, GeocodingLocation, WeatherDashboardData } from '../types/weather';
import { PRESET_CITIES } from './openMeteo';

interface CitySampleTemplate {
  currentTemp: number;
  apparentTemp: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
  dailyPattern: Array<{
    code: number;
    max: number;
    min: number;
    precip: number;
  }>;
}

const SAMPLE_PROFILES: Record<number, CitySampleTemplate> = {
  1264527: {
    // Chennai
    currentTemp: 29.8,
    apparentTemp: 33.4,
    humidity: 72,
    windSpeed: 16.4,
    weatherCode: 2,
    dailyPattern: [
      { code: 2, max: 31.2, min: 24.5, precip: 25 },
      { code: 61, max: 29.8, min: 24.1, precip: 65 },
      { code: 63, max: 28.9, min: 23.8, precip: 75 },
      { code: 2, max: 30.6, min: 24.0, precip: 30 },
      { code: 1, max: 32.5, min: 24.6, precip: 15 },
      { code: 0, max: 33.1, min: 25.0, precip: 10 },
      { code: 2, max: 31.8, min: 24.4, precip: 20 },
    ],
  },
  2643743: {
    // London
    currentTemp: 8.6,
    apparentTemp: 5.4,
    humidity: 81,
    windSpeed: 27.2,
    weatherCode: 61,
    dailyPattern: [
      { code: 61, max: 10.2, min: 5.1, precip: 70 },
      { code: 3, max: 9.4, min: 4.3, precip: 40 },
      { code: 2, max: 11.0, min: 4.8, precip: 20 },
      { code: 51, max: 9.8, min: 5.6, precip: 55 },
      { code: 3, max: 8.9, min: 3.9, precip: 30 },
      { code: 1, max: 10.5, min: 4.1, precip: 15 },
      { code: 2, max: 11.2, min: 5.0, precip: 25 },
    ],
  },
  1850147: {
    // Tokyo
    currentTemp: 13.4,
    apparentTemp: 12.1,
    humidity: 54,
    windSpeed: 14.0,
    weatherCode: 1,
    dailyPattern: [
      { code: 1, max: 15.2, min: 6.8, precip: 10 },
      { code: 0, max: 16.4, min: 7.2, precip: 5 },
      { code: 2, max: 14.8, min: 7.9, precip: 20 },
      { code: 61, max: 12.6, min: 6.5, precip: 65 },
      { code: 1, max: 14.9, min: 5.9, precip: 15 },
      { code: 0, max: 15.8, min: 6.4, precip: 10 },
      { code: 2, max: 15.0, min: 7.1, precip: 20 },
    ],
  },
  5128581: {
    // New York
    currentTemp: 6.2,
    apparentTemp: 2.8,
    humidity: 62,
    windSpeed: 22.5,
    weatherCode: 2,
    dailyPattern: [
      { code: 2, max: 8.4, min: 1.5, precip: 20 },
      { code: 3, max: 7.2, min: 0.9, precip: 35 },
      { code: 71, max: 4.5, min: -1.4, precip: 60 },
      { code: 1, max: 6.1, min: -0.8, precip: 15 },
      { code: 0, max: 7.8, min: 0.6, precip: 10 },
      { code: 2, max: 9.2, min: 2.1, precip: 20 },
      { code: 61, max: 8.0, min: 2.4, precip: 55 },
    ],
  },
  2657896: {
    // Zurich
    currentTemp: 4.1,
    apparentTemp: 1.2,
    humidity: 76,
    windSpeed: 11.8,
    weatherCode: 45,
    dailyPattern: [
      { code: 45, max: 5.8, min: -0.4, precip: 25 },
      { code: 3, max: 6.2, min: 0.2, precip: 30 },
      { code: 71, max: 3.1, min: -2.1, precip: 65 },
      { code: 1, max: 4.9, min: -1.6, precip: 15 },
      { code: 0, max: 6.4, min: -0.9, precip: 10 },
      { code: 2, max: 7.1, min: 0.5, precip: 20 },
      { code: 3, max: 5.5, min: 0.1, precip: 40 },
    ],
  },
};

export function searchFallbackCities(query: string): GeocodingLocation[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [];

  return PRESET_CITIES.filter((city) => {
    const haystack = [city.name, city.admin1, city.country].filter(Boolean).join(' ').toLowerCase();
    return haystack.includes(normalized);
  });
}

export function buildFallbackForecast(location: GeocodingLocation): WeatherDashboardData {
  const profile = SAMPLE_PROFILES[location.id] ?? SAMPLE_PROFILES[1264527];
  const baseDate = new Date();

  const daily: DailyForecastItem[] = profile.dailyPattern.map((item, index) => {
    const d = new Date(Date.UTC(baseDate.getUTCFullYear(), baseDate.getUTCMonth(), baseDate.getUTCDate() + index));
    const dateStr = d.toISOString().slice(0, 10);
    const dayName =
      index === 0
        ? 'Today'
        : new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'UTC' }).format(d);
    const shortDate = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    }).format(d);

    return {
      date: dateStr,
      dayName,
      shortDate,
      isToday: index === 0,
      weatherCode: item.code,
      tempMax: item.max,
      tempMin: item.min,
      precipitationProbability: item.precip,
    };
  });

  const nowIso = new Date().toISOString().slice(0, 16);

  return {
    location,
    timezone: location.timezone ?? 'UTC',
    timezoneAbbreviation: 'LOCAL',
    current: {
      time: nowIso,
      interval: 900,
      temperature_2m: profile.currentTemp,
      relative_humidity_2m: profile.humidity,
      apparent_temperature: profile.apparentTemp,
      weather_code: profile.weatherCode,
      wind_speed_10m: profile.windSpeed,
    },
    daily,
    fetchedAt: new Date().toISOString(),
  };
}
