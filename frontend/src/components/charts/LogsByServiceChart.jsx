import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';

function LogsByServiceChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="card">
        <h3 className="text-sm font-medium text-gray-400 mb-4">Logs by Service</h3>
        <p className="text-center text-gray-600 py-8 text-sm">No data available</p>
      </div>
    );
  }

  return (
    <div className="card">
      <h3 className="text-sm font-medium text-gray-400 mb-4">Logs by Service</h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} barCategoryGap="20%">
          <XAxis
            dataKey="serviceName"
            tick={{ fill: '#9ca3af', fontSize: 11 }}
            axisLine={{ stroke: '#374151' }}
            tickLine={false}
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
          <Legend
            formatter={(value) => <span className="text-gray-400 text-xs">{value}</span>}
          />
          <Bar dataKey="count" name="Total" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
          <Bar dataKey="errorCount" name="Errors" fill="#ef4444" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default LogsByServiceChart;
