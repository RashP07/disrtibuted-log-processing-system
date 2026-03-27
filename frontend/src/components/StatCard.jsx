import { formatNumber } from '../utils/formatters';

function StatCard({ title, value, icon, color = 'blue', subtitle }) {
  const colorMap = {
    blue: 'from-blue-600/20 to-blue-600/5 border-blue-500/30 text-blue-400',
    red: 'from-red-600/20 to-red-600/5 border-red-500/30 text-red-400',
    yellow: 'from-yellow-600/20 to-yellow-600/5 border-yellow-500/30 text-yellow-400',
    green: 'from-green-600/20 to-green-600/5 border-green-500/30 text-green-400',
    purple: 'from-purple-600/20 to-purple-600/5 border-purple-500/30 text-purple-400',
  };

  const classes = colorMap[color] || colorMap.blue;

  return (
    <div className={`bg-gradient-to-br ${classes} border rounded-xl p-5`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-gray-400">{title}</span>
        {icon && <span className="text-xl">{icon}</span>}
      </div>
      <p className="text-3xl font-bold text-white">{formatNumber(value)}</p>
      {subtitle && (
        <p className="text-xs text-gray-500 mt-1">{subtitle}</p>
      )}
    </div>
  );
}

export default StatCard;
