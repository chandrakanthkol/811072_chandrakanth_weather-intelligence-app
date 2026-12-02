import {
  DailyForecastItem,
  GeocodingLocation,
  OpenMeteoForecastResponse,
  WeatherDashboardData,
} from '../types/weather';

const GEOCODING_BASE = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_BASE = 'https://api.open-meteo.com/v1/forecast';

export class OpenMeteoRequestError extends Error {
  readonly url: string;
  readonly status?: number;

  constructor(message: string, url: string, status?: number) {
    super(message);
    this.name = 'OpenMeteoRequestError';
    this.url = url;
    this.status = status;
  }
}

export const PRESET_CITIES: GeocodingLocation[] = [
  {
    id: 1264527,
    name: 'Chennai',
    latitude: 13.08784,
    longitude: 80.27847,
    elevation: 16,
    country_code: 'IN',
    country: 'India',
    admin1: 'Tamil Nadu',
    timezone: 'Asia/Kolkata',
  },
  {
    id: 2643743,
    name: 'London',
    latitude: 51.50853,
    longitude: -0.12574,
    elevation: 25,
    country_code: 'GB',
    country: 'United Kingdom',
    admin1: 'England',
    timezone: 'Europe/London',
  },
  {
    id: 1850147,
    name: 'Tokyo',
    latitude: 35.6895,
    longitude: 139.69171,
    elevation: 44,
    country_code: 'JP',
    country: 'Japan',
    admin1: 'Tokyo',
    timezone: 'Asia/Tokyo',
  },
  {
    id: 5128581,
    name: 'New York',
    latitude: 40.71427,
    longitude: -74.00597,
    elevation: 10,
    country_code: 'US',
    country: 'United States',
    admin1: 'New York',
    timezone: 'America/New_York',
  },
  {
    id: 2657896,
    name: 'Zurich',
    latitude: 47.36667,
    longitude: 8.55,
    elevation: 429,
    country_code: 'CH',
    country: 'Switzerland',
    admin1: 'Zurich',
    timezone: 'Europe/Zurich',
  },
];

interface GeocodingApiResponse {
  results?: GeocodingLocation[];
}

function formatUtcDateParts(dateStr: string, index: number): { dayName: string; shortDate: string } {
  const [year, month, day] = dateStr.split('-').map(Number);
  const utcDate = new Date(Date.UTC(year, (month || 1) - 1, day || 1));

  const dayName =
    index === 0
      ? 'Today'
      : new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'UTC' }).format(utcDate);

  const shortDate = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(utcDate);

  return { dayName, shortDate };
}

export async function searchCities(
  query: string,
  signal?: AbortSignal
): Promise<GeocodingLocation[]> {
  const trimmed = query.trim();
  if (!trimmed) {
    return [];
  }

  const params = new URLSearchParams({
    name: trimmed,
    count: '5',
    language: 'en',
    format: 'json',
  });
  const url = `${GEOCODING_BASE}?${params.toString()}`;

  let response: Response;
  try {
    // Plain GET request with zero custom headers to avoid CORS preflight checks
    response = await fetch(url, { method: 'GET', signal });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    const detail = err instanceof Error ? err.message : String(err);
    throw new OpenMeteoRequestError(detail || 'Network request failed', url);
  }

  if (!response.ok) {
    throw new OpenMeteoRequestError(
      `Geocoding service responded with HTTP ${response.status}${response.statusText ? ` ${response.statusText}` : ''}`,
      url,
      response.status
    );
  }

  const payload: GeocodingApiResponse = await response.json();
  return Array.isArray(payload.results) ? payload.results : [];
}

export async function fetchWeatherForecast(
  location: GeocodingLocation,
  signal?: AbortSignal
): Promise<WeatherDashboardData> {
  const params = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    timezone: 'auto',
  });
  const url = `${FORECAST_BASE}?${params.toString()}`;

  let response: Response;
  try {
    // Plain GET request with zero custom headers to avoid CORS preflight checks
    response = await fetch(url, { method: 'GET', signal });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    const detail = err instanceof Error ? err.message : String(err);
    throw new OpenMeteoRequestError(detail || 'Network request failed', url);
  }

  if (!response.ok) {
    throw new OpenMeteoRequestError(
      `Forecast service responded with HTTP ${response.status}${response.statusText ? ` ${response.statusText}` : ''}`,
      url,
      response.status
    );
  }

  const payload: OpenMeteoForecastResponse = await response.json();

  const daily: DailyForecastItem[] = payload.daily.time.map((dateStr, index) => {
    const { dayName, shortDate } = formatUtcDateParts(dateStr, index);
    return {
      date: dateStr,
      dayName,
      shortDate,
      isToday: index === 0,
      weatherCode: payload.daily.weather_code[index] ?? 0,
      tempMax: payload.daily.temperature_2m_max[index] ?? 0,
      tempMin: payload.daily.temperature_2m_min[index] ?? 0,
      precipitationProbability: payload.daily.precipitation_probability_max[index] ?? 0,
    };
  });

  return {
    location,
    timezone: payload.timezone,
    timezoneAbbreviation: payload.timezone_abbreviation,
    current: payload.current,
    daily,
    fetchedAt: new Date().toISOString(),
  };
}
