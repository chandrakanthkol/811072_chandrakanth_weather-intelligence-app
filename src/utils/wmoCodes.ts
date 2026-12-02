import { TemperatureUnit, WmoConditionInfo } from '../types/weather';

const WMO_MAP: Record<number, Omit<WmoConditionInfo, 'code'>> = {
  0: { label: 'Clear sky', shortLabel: 'Clear', icon: 'clear', severity: 'nominal' },
  1: { label: 'Mainly clear', shortLabel: 'Mainly clear', icon: 'clear', severity: 'nominal' },
  2: { label: 'Partly cloudy', shortLabel: 'Partly cloudy', icon: 'partly-cloudy', severity: 'nominal' },
  3: { label: 'Overcast', shortLabel: 'Overcast', icon: 'cloudy', severity: 'nominal' },
  45: { label: 'Fog', shortLabel: 'Fog', icon: 'fog', severity: 'advisory' },
  48: { label: 'Depositing rime fog', shortLabel: 'Rime fog', icon: 'fog', severity: 'advisory' },
  51: { label: 'Light drizzle', shortLabel: 'Light drizzle', icon: 'drizzle', severity: 'advisory' },
  53: { label: 'Moderate drizzle', shortLabel: 'Drizzle', icon: 'drizzle', severity: 'advisory' },
  55: { label: 'Dense drizzle', shortLabel: 'Dense drizzle', icon: 'drizzle', severity: 'advisory' },
  56: { label: 'Light freezing drizzle', shortLabel: 'Freezing drizzle', icon: 'freezing-rain', severity: 'alert' },
  57: { label: 'Dense freezing drizzle', shortLabel: 'Freezing drizzle', icon: 'freezing-rain', severity: 'alert' },
  61: { label: 'Slight rain', shortLabel: 'Light rain', icon: 'rain', severity: 'advisory' },
  63: { label: 'Moderate rain', shortLabel: 'Rain', icon: 'rain', severity: 'advisory' },
  65: { label: 'Heavy rain', shortLabel: 'Heavy rain', icon: 'heavy-rain', severity: 'alert' },
  66: { label: 'Light freezing rain', shortLabel: 'Freezing rain', icon: 'freezing-rain', severity: 'alert' },
  67: { label: 'Heavy freezing rain', shortLabel: 'Freezing rain', icon: 'freezing-rain', severity: 'alert' },
  71: { label: 'Slight snow fall', shortLabel: 'Light snow', icon: 'snow', severity: 'advisory' },
  73: { label: 'Moderate snow fall', shortLabel: 'Snow', icon: 'snow', severity: 'advisory' },
  75: { label: 'Heavy snow fall', shortLabel: 'Heavy snow', icon: 'snow', severity: 'alert' },
  77: { label: 'Snow grains', shortLabel: 'Snow grains', icon: 'snow', severity: 'advisory' },
  80: { label: 'Slight rain showers', shortLabel: 'Light showers', icon: 'rain', severity: 'advisory' },
  81: { label: 'Moderate rain showers', shortLabel: 'Showers', icon: 'rain', severity: 'advisory' },
  82: { label: 'Violent rain showers', shortLabel: 'Heavy showers', icon: 'heavy-rain', severity: 'alert' },
  85: { label: 'Slight snow showers', shortLabel: 'Snow showers', icon: 'snow', severity: 'advisory' },
  86: { label: 'Heavy snow showers', shortLabel: 'Heavy snow', icon: 'snow', severity: 'alert' },
  95: { label: 'Thunderstorm', shortLabel: 'Thunderstorm', icon: 'thunderstorm', severity: 'alert' },
  96: { label: 'Thunderstorm with slight hail', shortLabel: 'Storm & hail', icon: 'thunderstorm', severity: 'alert' },
  99: { label: 'Thunderstorm with heavy hail', shortLabel: 'Severe storm', icon: 'thunderstorm', severity: 'alert' },
};

export function getWmoCondition(code: number): WmoConditionInfo {
  const match = WMO_MAP[code];
  if (match) {
    return { code, ...match };
  }
  return {
    code,
    label: 'Variable conditions',
    shortLabel: 'Variable',
    icon: 'partly-cloudy',
    severity: 'nominal',
  };
}

export function convertTemp(tempC: number, unit: TemperatureUnit): number {
  if (unit === 'F') {
    return (tempC * 9) / 5 + 32;
  }
  return tempC;
}

export function formatTempValue(tempC: number, unit: TemperatureUnit, decimals = 1): string {
  return convertTemp(tempC, unit).toFixed(decimals);
}

export function formatCoordinates(lat: number, lon: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lonDir = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(2)}°${latDir}, ${Math.abs(lon).toFixed(2)}°${lonDir}`;
}
