export type TemperatureUnit = 'C' | 'F';

export interface GeocodingLocation {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  country_code?: string;
  country?: string;
  admin1?: string;
  admin2?: string;
  timezone?: string;
  population?: number;
}

export interface OpenMeteoCurrent {
  time: string;
  interval: number;
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  weather_code: number;
  wind_speed_10m: number;
}

export interface OpenMeteoDailyRaw {
  time: string[];
  weather_code: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  precipitation_probability_max: Array<number | null>;
}

export interface OpenMeteoForecastResponse {
  latitude: number;
  longitude: number;
  elevation?: number;
  timezone: string;
  timezone_abbreviation: string;
  current: OpenMeteoCurrent;
  daily: OpenMeteoDailyRaw;
}

export interface DailyForecastItem {
  date: string;
  dayName: string;
  shortDate: string;
  isToday: boolean;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  precipitationProbability: number;
}

export interface WeatherDashboardData {
  location: GeocodingLocation;
  timezone: string;
  timezoneAbbreviation: string;
  current: OpenMeteoCurrent;
  daily: DailyForecastItem[];
  fetchedAt: string;
}

export type WmoIconKey =
  | 'clear'
  | 'partly-cloudy'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'heavy-rain'
  | 'freezing-rain'
  | 'snow'
  | 'thunderstorm';

export interface WmoConditionInfo {
  code: number;
  label: string;
  shortLabel: string;
  icon: WmoIconKey;
  severity: 'nominal' | 'advisory' | 'alert';
}

export type RecommendationPriority = 'action' | 'advisory' | 'favorable';

export type RecommendationIconKey =
  | 'umbrella'
  | 'sun-protection'
  | 'wind'
  | 'cold'
  | 'layers'
  | 'humidity'
  | 'outdoor';

export interface PlanningRecommendation {
  id: string;
  priority: RecommendationPriority;
  categoryLabel: string;
  title: string;
  description: string;
  triggerMetric: string;
  icon: RecommendationIconKey;
}
