import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { LEVEL_COLORS } from '../../utils/formatters';

function LogsByLevelChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="card">
        <h3 className="text-sm font-medium text-gray-400 mb-4">Logs by Level</h3>
        <p className="text-center text-gray-600 py-8 text-sm">No data available</p>
      </div>
    );
  }

  return (
    <div className="card">
      <h3 className="text-sm font-medium text-gray-400 mb-4">Logs by Level</h3>
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={data}
            dataKey="count"
            nameKey="level"
            cx="50%"
            cy="50%"
            outerRadius={90}
            innerRadius={50}
            strokeWidth={0}
            label={({ level, count }) => `${level}: ${count}`}
          >
            {data.map((entry) => (
              <Cell
                key={entry.level}
                fill={LEVEL_COLORS[entry.level] || '#6b7280'}
              />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: '#1f2937',
              border: '1px solid #374151',
              borderRadius: '8px',
              color: '#e5e7eb',
            }}
          />
          <Legend
            formatter={(value) => <span className="text-gray-400 text-xs">{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export default LogsByLevelChart;
