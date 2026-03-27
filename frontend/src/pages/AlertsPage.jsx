import { useState } from 'react';
import useAlerts from '../hooks/useAlerts';
import AlertList from '../components/AlertList';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';

const STATUS_TABS = [
  { label: 'All', value: '' },
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Resolved', value: 'RESOLVED' },
];

function AlertsPage() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const filters = { status, page, limit: 20 };
  const { alerts, pagination, loading, error, refetch } = useAlerts(filters, 30000);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex gap-1 bg-gray-900 border border-gray-800 rounded-lg p-1">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value}
              onClick={() => {
                setStatus(tab.value);
                setPage(1);
              }}
              className={`px-4 py-1.5 text-sm rounded-md transition-colors ${
                status === tab.value
                  ? 'bg-gray-800 text-white'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <button
          onClick={refetch}
          className="px-3 py-1.5 text-sm bg-gray-800 border border-gray-700 rounded-lg text-gray-400 hover:text-white hover:border-gray-600 transition-colors"
        >
          Refresh
        </button>
      </div>

      {loading ? (
        <LoadingState message="Loading alerts..." />
      ) : error ? (
        <div className="card text-center py-8">
          <p className="text-red-400 mb-1">Error loading alerts</p>
          <p className="text-sm text-gray-600">{error}</p>
        </div>
      ) : alerts.length === 0 ? (
        <EmptyState
          title="No alerts"
          message={
            status === 'ACTIVE'
              ? 'No active alerts right now. All systems operational.'
              : 'No alerts match the current filter.'
          }
        />
      ) : (
        <>
          <AlertList alerts={alerts} />
          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} alerts)
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={pagination.page <= 1}
                  className="px-3 py-1.5 text-sm bg-gray-800 border border-gray-700 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-700 transition-colors"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage((p) => p + 1)}
                  disabled={pagination.page >= pagination.totalPages}
                  className="px-3 py-1.5 text-sm bg-gray-800 border border-gray-700 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-700 transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default AlertsPage;
