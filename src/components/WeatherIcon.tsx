import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Snowflake,
  Sun,
} from 'lucide-react';
import { getWmoCondition } from '../utils/wmoCodes';

interface WeatherIconProps {
  code: number;
  className?: string;
  size?: number;
}

export function WeatherIcon({ code, className = '', size = 24 }: WeatherIconProps) {
  const { icon } = getWmoCondition(code);

  switch (icon) {
    case 'clear':
      return <Sun size={size} className={`text-amber-500 ${className}`} aria-hidden="true" />;
    case 'partly-cloudy':
      return <CloudSun size={size} className={`text-amber-500 ${className}`} aria-hidden="true" />;
    case 'cloudy':
      return <Cloud size={size} className={`text-slate-500 ${className}`} aria-hidden="true" />;
    case 'fog':
      return <CloudFog size={size} className={`text-slate-500 ${className}`} aria-hidden="true" />;
    case 'drizzle':
      return <CloudDrizzle size={size} className={`text-sky-600 ${className}`} aria-hidden="true" />;
    case 'rain':
      return <CloudRain size={size} className={`text-blue-600 ${className}`} aria-hidden="true" />;
    case 'heavy-rain':
      return <CloudRain size={size} className={`text-blue-700 ${className}`} aria-hidden="true" />;
    case 'freezing-rain':
      return <Snowflake size={size} className={`text-cyan-600 ${className}`} aria-hidden="true" />;
    case 'snow':
      return <CloudSnow size={size} className={`text-sky-500 ${className}`} aria-hidden="true" />;
    case 'thunderstorm':
      return <CloudLightning size={size} className={`text-amber-600 ${className}`} aria-hidden="true" />;
    default:
      return <CloudSun size={size} className={`text-slate-500 ${className}`} aria-hidden="true" />;
  }
}
