import { Link } from 'react-router-dom';
import { formatDate, getLevelBadgeClass } from '../utils/formatters';

function LogTable({ logs, pagination, onPageChange }) {
  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-800 text-left">
              <th className="pb-3 px-4 text-gray-500 font-medium">Timestamp</th>
              <th className="pb-3 px-4 text-gray-500 font-medium">Level</th>
              <th className="pb-3 px-4 text-gray-500 font-medium">Service</th>
              <th className="pb-3 px-4 text-gray-500 font-medium">Message</th>
              <th className="pb-3 px-4 text-gray-500 font-medium">Environment</th>
              <th className="pb-3 px-4 text-gray-500 font-medium">Trace ID</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800/50">
            {logs.map((log, idx) => (
              <tr key={log._id || idx} className="hover:bg-gray-800/50 transition-colors">
                <td className="py-3 px-4 text-gray-400 whitespace-nowrap text-xs">
                  {formatDate(log.timestamp)}
                </td>
                <td className="py-3 px-4">
                  <span className={getLevelBadgeClass(log.level)}>{log.level}</span>
                </td>
                <td className="py-3 px-4">
                  <Link
                    to={`/services/${log.serviceName}`}
                    className="text-blue-400 hover:text-blue-300 hover:underline"
                  >
                    {log.serviceName}
                  </Link>
                </td>
                <td className="py-3 px-4 text-gray-300 max-w-md truncate">
                  {log.message}
                </td>
                <td className="py-3 px-4 text-gray-500 text-xs">{log.environment}</td>
                <td className="py-3 px-4 text-gray-600 text-xs font-mono max-w-[120px] truncate">
                  {log.traceId}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pagination && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-800">
          <p className="text-sm text-gray-500">
            Showing page {pagination.page} of {pagination.totalPages} ({pagination.total} logs)
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => onPageChange(pagination.page - 1)}
              disabled={!pagination.hasPrevPage}
              className="px-3 py-1.5 text-sm bg-gray-800 border border-gray-700 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-700 transition-colors"
            >
              Previous
            </button>
            <button
              onClick={() => onPageChange(pagination.page + 1)}
              disabled={!pagination.hasNextPage}
              className="px-3 py-1.5 text-sm bg-gray-800 border border-gray-700 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-700 transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default LogTable;
