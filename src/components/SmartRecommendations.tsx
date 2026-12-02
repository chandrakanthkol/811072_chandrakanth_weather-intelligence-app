import {
  CheckCircle2,
  Droplets,
  Layers,
  Snowflake,
  Sun,
  Umbrella,
  Wind,
} from 'lucide-react';
import {
  PlanningRecommendation,
  RecommendationIconKey,
  TemperatureUnit,
  WeatherDashboardData,
} from '../types/weather';
import { generatePlanningRecommendations } from '../utils/recommendations';

interface SmartRecommendationsProps {
  data: WeatherDashboardData;
  unit: TemperatureUnit;
}

function RecommendationIcon({ icon, priority }: { icon: RecommendationIconKey; priority: PlanningRecommendation['priority'] }) {
  const colorClass =
    priority === 'action'
      ? 'text-amber-700'
      : priority === 'advisory'
      ? 'text-blue-700'
      : 'text-emerald-700';

  const size = 18;
  switch (icon) {
    case 'umbrella':
      return <Umbrella size={size} className={colorClass} aria-hidden="true" />;
    case 'sun-protection':
      return <Sun size={size} className={colorClass} aria-hidden="true" />;
    case 'wind':
      return <Wind size={size} className={colorClass} aria-hidden="true" />;
    case 'cold':
      return <Snowflake size={size} className={colorClass} aria-hidden="true" />;
    case 'humidity':
      return <Droplets size={size} className={colorClass} aria-hidden="true" />;
    case 'layers':
      return <Layers size={size} className={colorClass} aria-hidden="true" />;
    case 'outdoor':
      return <CheckCircle2 size={size} className={colorClass} aria-hidden="true" />;
    default:
      return <CheckCircle2 size={size} className={colorClass} aria-hidden="true" />;
  }
}

export function SmartRecommendations({ data, unit }: SmartRecommendationsProps) {
  const items = generatePlanningRecommendations(data, unit);

  return (
    <section
      id="planning"
      aria-label="Smart planning recommendations"
      className="bg-white border border-slate-200 rounded-xl flex flex-col h-full"
    >
      <div className="p-6 pb-4 border-b border-slate-200">
        <h2 className="text-base font-semibold text-slate-900">Smart Planning Guidance</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Rule-based recommendations derived from today&apos;s atmospheric conditions
        </p>
      </div>

      <ul className="divide-y divide-slate-200 flex-1">
        {items.map((item) => {
          const labelTone =
            item.priority === 'action'
              ? 'text-amber-700'
              : item.priority === 'advisory'
              ? 'text-blue-700'
              : 'text-emerald-700';

          return (
            <li key={item.id} className="p-5 sm:px-6 flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0 mt-0.5">
                <RecommendationIcon icon={item.icon} priority={item.priority} />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <span className={`text-xs font-semibold ${labelTone}`}>{item.categoryLabel}</span>
                  <span className="text-xs font-mono tabular-nums text-slate-500">
                    {item.triggerMetric}
                  </span>
                </div>

                <h3 className="text-sm font-semibold text-slate-900 mt-1">{item.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed mt-1">{item.description}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
