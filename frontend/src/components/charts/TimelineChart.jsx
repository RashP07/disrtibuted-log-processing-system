import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { formatDateShort } from '../../utils/formatters';

function TimelineChart({ data, title = 'Log Timeline' }) {
  if (!data || data.length === 0) {
    return (
      <div className="card">
        <h3 className="text-sm font-medium text-gray-400 mb-4">{title}</h3>
        <p className="text-center text-gray-600 py-8 text-sm">No data available</p>
      </div>
    );
  }

  const formatted = data.map((d) => ({
    ...d,
    label: formatDateShort(d.timestamp),
  }));

  return (
    <div className="card">
      <h3 className="text-sm font-medium text-gray-400 mb-4">{title}</h3>
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={formatted}>
          <defs>
            <linearGradient id="totalGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="errorGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
          <XAxis
            dataKey="label"
            tick={{ fill: '#9ca3af', fontSize: 10 }}
            axisLine={{ stroke: '#374151' }}
            tickLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fill: '#9ca3af', fontSize: 11 }}
            axisLine={{ stroke: '#374151' }}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1f2937',
              border: '1px solid #374151',
              borderRadius: '8px',
              color: '#e5e7eb',
            }}
          />
          <Area
            type="monotone"
            dataKey="count"
            name="Total Logs"
            stroke="#3b82f6"
            fill="url(#totalGradient)"
            strokeWidth={2}
          />
          <Area
            type="monotone"
            dataKey="errorCount"
            name="Errors"
            stroke="#ef4444"
            fill="url(#errorGradient)"
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export default TimelineChart;
