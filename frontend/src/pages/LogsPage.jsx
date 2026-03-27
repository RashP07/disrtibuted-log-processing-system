import { useState, useEffect } from 'react';
import useLogs from '../hooks/useLogs';
import client from '../api/client';
import FilterBar from '../components/FilterBar';
import LogTable from '../components/LogTable';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';

function LogsPage() {
  const [filters, setFilters] = useState({ page: 1, limit: 50 });
  const [services, setServices] = useState([]);
  const { logs, pagination, loading, error, refetch } = useLogs(filters);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await client.get('/stats/services');
        setServices(res.data.map((s) => s.serviceName));
      } catch {
        // Silently fail — filter will just not have service options
      }
    };
    fetchServices();
  }, []);

  const handlePageChange = (page) => {
    setFilters((prev) => ({ ...prev, page }));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          Search, filter, and explore all ingested logs.
        </p>
        <button
          onClick={refetch}
          className="px-3 py-1.5 text-sm bg-gray-800 border border-gray-700 rounded-lg text-gray-400 hover:text-white hover:border-gray-600 transition-colors"
        >
          Refresh
        </button>
      </div>

      <FilterBar
        filters={filters}
        onFilterChange={setFilters}
        services={services}
      />

      {loading ? (
        <LoadingState message="Fetching logs..." />
      ) : error ? (
        <div className="card text-center py-8">
          <p className="text-red-400 mb-1">Error loading logs</p>
          <p className="text-sm text-gray-600">{error}</p>
        </div>
      ) : logs.length === 0 ? (
        <EmptyState
          title="No logs found"
          message="Try adjusting your filters or wait for new logs to be ingested."
        />
      ) : (
        <LogTable
          logs={logs}
          pagination={pagination}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  );
}

export default LogsPage;
