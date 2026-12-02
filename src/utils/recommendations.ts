import { PlanningRecommendation, TemperatureUnit, WeatherDashboardData } from '../types/weather';
import { formatTempValue, getWmoCondition } from './wmoCodes';

export function generatePlanningRecommendations(
  data: WeatherDashboardData,
  unit: TemperatureUnit
): PlanningRecommendation[] {
  const recommendations: PlanningRecommendation[] = [];
  const { current, daily } = data;
  const today = daily[0];
  const todayPrecip = today ? today.precipitationProbability : 0;
  const todayMax = today ? today.tempMax : current.temperature_2m;
  const todayMin = today ? today.tempMin : current.temperature_2m;
  const diurnalRange = todayMax - todayMin;
  const condition = getWmoCondition(current.weather_code);

  // 1. High Precipitation Rule (> 50%)
  if (todayPrecip > 50 || condition.icon === 'rain' || condition.icon === 'heavy-rain' || condition.icon === 'thunderstorm') {
    recommendations.push({
      id: 'rain-umbrella',
      priority: 'action',
      categoryLabel: 'Precipitation Alert',
      title: 'Carry an umbrella or waterproof shell',
      description:
        todayPrecip > 70
          ? 'High likelihood of sustained rainfall today. Plan indoor transit buffers and waterproof footwear.'
          : 'Measurable rain is likely during the day. Keep compact rain gear accessible for commutes.',
      triggerMetric: `${todayPrecip}% rain probability`,
      icon: 'umbrella',
    });
  } else {
    // Check if heavy rain hits later in the 7-day window
    const upcomingWetDay = daily.slice(1).find((day) => day.precipitationProbability > 60);
    if (upcomingWetDay) {
      recommendations.push({
        id: 'upcoming-rain',
        priority: 'advisory',
        categoryLabel: 'Weekly Outlook',
        title: `Expect wet weather on ${upcomingWetDay.dayName}`,
        description: `Today remains relatively dry (${todayPrecip}% chance), while ${upcomingWetDay.dayName} shows elevated rainfall probability.`,
        triggerMetric: `${upcomingWetDay.precipitationProbability}% on ${upcomingWetDay.dayName}`,
        icon: 'umbrella',
      });
    }
  }

  // 2. Heat & Hydration Rule (max temp > 32°C)
  if (todayMax > 32 || current.apparent_temperature > 34) {
    recommendations.push({
      id: 'heat-hydration',
      priority: 'action',
      categoryLabel: 'Heat Advisory',
      title: 'Prioritize hydration and broad-spectrum sunscreen',
      description:
        'Peak afternoon temperatures exceed 32°C. Schedule strenuous outdoor activity before 10:00 or after 17:00 and wear breathable fabrics.',
      triggerMetric: `${formatTempValue(todayMax, unit)}°${unit} peak`,
      icon: 'sun-protection',
    });
  }

  // 3. Wind Rule (wind speed > 25 km/h)
  if (current.wind_speed_10m > 25) {
    recommendations.push({
      id: 'wind-layers',
      priority: 'action',
      categoryLabel: 'Wind Advisory',
      title: 'Wear wind-resistant outer layers',
      description:
        'Sustained breezes exceed 25 km/h. Secure loose outdoor items and anticipate crosswinds when cycling or driving.',
      triggerMetric: `${current.wind_speed_10m.toFixed(1)} km/h wind`,
      icon: 'wind',
    });
  }

  // 4. Cold & Thermal Layering Rule
  if (current.apparent_temperature < 10 || todayMin < 7) {
    recommendations.push({
      id: 'cold-layering',
      priority: current.apparent_temperature < 2 ? 'action' : 'advisory',
      categoryLabel: 'Thermal Comfort',
      title: current.apparent_temperature < 2 ? 'Wear insulated outerwear and gloves' : 'Layer with a midweight coat or knit',
      description:
        current.apparent_temperature < 2
          ? 'Near-freezing or sub-zero wind chill detected. Minimize exposed skin during extended outdoor stays.'
          : 'Cool morning and evening conditions expected. Pair a thermal base with a removable outer coat.',
      triggerMetric: `Feels like ${formatTempValue(current.apparent_temperature, unit)}°${unit}`,
      icon: 'cold',
    });
  }

  // 5. High Humidity Comfort Rule (> 78% and warm)
  if (current.relative_humidity_2m >= 78 && current.temperature_2m >= 22) {
    recommendations.push({
      id: 'humidity-comfort',
      priority: 'advisory',
      categoryLabel: 'Moisture Index',
      title: 'Opt for moisture-wicking, loose-fitting attire',
      description:
        'Elevated relative humidity slows evaporative cooling, making air feel warmer than the thermometer reading.',
      triggerMetric: `${Math.round(current.relative_humidity_2m)}% humidity`,
      icon: 'humidity',
    });
  }

  // 6. Wide Diurnal Temperature Swing (>= 10°C)
  if (diurnalRange >= 10) {
    const spreadValue = unit === 'F' ? (diurnalRange * 9) / 5 : diurnalRange;
    recommendations.push({
      id: 'diurnal-swing',
      priority: 'advisory',
      categoryLabel: 'Temperature Swing',
      title: 'Dress in modular layers for day-to-night shift',
      description: `A ${spreadValue.toFixed(1)}°${unit} spread between the daily low and afternoon high means mornings will feel distinctly cooler than midday.`,
      triggerMetric: `${formatTempValue(todayMin, unit)}° to ${formatTempValue(todayMax, unit)}°${unit}`,
      icon: 'layers',
    });
  }

  // 7. Favorable Window Fallback / Confirmation
  if (
    todayPrecip <= 30 &&
    current.wind_speed_10m <= 25 &&
    todayMax <= 32 &&
    current.apparent_temperature >= 12
  ) {
    recommendations.push({
      id: 'favorable-outdoor',
      priority: 'favorable',
      categoryLabel: 'Optimal Conditions',
      title: 'Favorable window for outdoor travel and errands',
      description:
        'Low precipitation risk, moderate wind speeds, and balanced temperatures make today well suited for walking commutes or outdoor plans.',
      triggerMetric: `${todayPrecip}% rain · ${current.wind_speed_10m.toFixed(0)} km/h wind`,
      icon: 'outdoor',
    });
  }

  // Ensure at least 2 actionable cards are always surfaced for balanced visual density
  if (recommendations.length === 1) {
    recommendations.push({
      id: 'weekly-planning-note',
      priority: 'favorable',
      categoryLabel: '7-Day Stability',
      title: 'Monitor mid-week temperature shifts',
      description: `Weekly highs range between ${formatTempValue(
        Math.min(...daily.map((d) => d.tempMin)),
        unit
      )}° and ${formatTempValue(Math.max(...daily.map((d) => d.tempMax)), unit)}°${unit} across the next 7 days.`,
      triggerMetric: `7-day span`,
      icon: 'layers',
    });
  }

  return recommendations.slice(0, 4);
}
