import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import client from '../api/client';
import useLogs from '../hooks/useLogs';
import StatCard from '../components/StatCard';
import TimelineChart from '../components/charts/TimelineChart';
import LogTable from '../components/LogTable';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';

function ServiceDetailsPage() {
  const { serviceName } = useParams();
  const [stats, setStats] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [statsLoading, setStatsLoading] = useState(true);
  const [page, setPage] = useState(1);

  const { logs, pagination, loading: logsLoading } = useLogs({
    serviceName,
    page,
    limit: 50,
  });

  const fetchServiceStats = useCallback(async () => {
    try {
      const [servicesRes, timelineRes] = await Promise.all([
        client.get('/stats/services'),
        client.get(`/stats/timeline?hours=24`),
      ]);

      const serviceData = servicesRes.data.find((s) => s.serviceName === serviceName);
      setStats(serviceData || { count: 0, errorCount: 0 });
      setTimeline(timelineRes.data);
    } catch {
      setStats({ count: 0, errorCount: 0 });
    } finally {
      setStatsLoading(false);
    }
  }, [serviceName]);

  useEffect(() => {
    fetchServiceStats();
    const interval = setInterval(fetchServiceStats, 30000);
    return () => clearInterval(interval);
  }, [fetchServiceStats]);

  if (statsLoading) return <LoadingState message={`Loading ${serviceName}...`} />;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          to="/"
          className="text-gray-500 hover:text-gray-300 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <div>
          <h2 className="text-xl font-bold text-white">{serviceName}</h2>
          <p className="text-sm text-gray-500">Service overview and logs</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Logs"
          value={stats?.count}
          icon="📋"
          color="blue"
        />
        <StatCard
          title="Error Count"
          value={stats?.errorCount}
          icon="🔴"
          color="red"
        />
        <StatCard
          title="Error Rate"
          value={
            stats?.count > 0
              ? `${((stats.errorCount / stats.count) * 100).toFixed(1)}%`
              : '0%'
          }
          icon="📈"
          color="yellow"
        />
      </div>

      <TimelineChart data={timeline} title={`${serviceName} — Log Timeline (24h)`} />

      <div>
        <h3 className="text-sm font-medium text-gray-400 mb-3">Recent Logs</h3>
        {logsLoading ? (
          <LoadingState message="Loading logs..." />
        ) : logs.length === 0 ? (
          <EmptyState title="No logs" message={`No logs found for ${serviceName}.`} />
        ) : (
          <LogTable
            logs={logs}
            pagination={pagination}
            onPageChange={setPage}
          />
        )}
      </div>
    </div>
  );
}

export default ServiceDetailsPage;
