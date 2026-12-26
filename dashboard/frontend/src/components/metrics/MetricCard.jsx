
import {
  LineChart,
  Line,
  ResponsiveContainer,
} from "recharts";

import "./MetricCard.css";

export default function MetricCard({
  title,
  value,
  unit,
  icon: Icon,
  color,
  data,
  change,
  description,
  secondary,
}) {
  return (
    <article className="metric-card">
      <div className="metric-card-top">
        <span className="metric-title">{title}</span>

        <div
          className="metric-icon"
          style={{
            color,
            backgroundColor: `${color}15`,
          }}
        >
          <Icon size={18} strokeWidth={2} />
        </div>
      </div>

      <div className="metric-value-line">
        <strong className="metric-value">{value}</strong>
        {unit && <span className="metric-unit">{unit}</span>}
      </div>

      {secondary && (
        <div className="metric-secondary">
          {secondary}
        </div>
      )}

      <div className="metric-card-bottom">
        <div className="metric-description">
          <span
            className="metric-change"
            style={{ color }}
          >
            {change}
          </span>
          <span>{description}</span>
        </div>

        <div className="metric-sparkline">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <Line
                type="monotone"
                dataKey="value"
                stroke={color}
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </article>
  );
}
