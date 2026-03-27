import { formatDate, getStatusBadgeClass } from '../utils/formatters';

function AlertList({ alerts, compact = false }) {
  if (alerts.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2">
      {alerts.map((alert) => (
        <div
          key={alert._id}
          className={`border rounded-lg p-4 transition-colors ${
            alert.status === 'ACTIVE'
              ? 'border-red-500/30 bg-red-500/5'
              : 'border-gray-800 bg-gray-900'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className={getStatusBadgeClass(alert.status)}>
                  {alert.status}
                </span>
                <span className="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded">
                  {alert.alertType.replace('_', ' ')}
                </span>
              </div>
              <p className="text-sm text-gray-200 mb-1 truncate">{alert.message}</p>
              {!compact && (
                <div className="flex items-center gap-4 text-xs text-gray-500">
                  <span>Service: {alert.serviceName}</span>
                  <span>Count: {alert.count}</span>
                  <span>Window: {alert.timeWindowMinutes}m</span>
                </div>
              )}
            </div>
            <span className="text-xs text-gray-600 whitespace-nowrap">
              {formatDate(alert.triggeredAt)}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

export default AlertList;
