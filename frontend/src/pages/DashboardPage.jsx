import useStats from '../hooks/useStats';
import { useActiveAlerts } from '../hooks/useAlerts';
import StatCard from '../components/StatCard';
import TimelineChart from '../components/charts/TimelineChart';
import LogsByLevelChart from '../components/charts/LogsByLevelChart';
import LogsByServiceChart from '../components/charts/LogsByServiceChart';
import AlertList from '../components/AlertList';
import LoadingState from '../components/LoadingState';

function DashboardPage() {
  const { overview, levels, services, timeline, loading, error } = useStats(30000);
  const { alerts: activeAlerts, loading: alertsLoading } = useActiveAlerts(30000);

  if (loading) return <LoadingState message="Loading dashboard..." />;

  if (error) {
    return (
      <div className="text-center py-16">
        <p className="text-red-400 mb-2">Failed to load dashboard</p>
        <p className="text-sm text-gray-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Logs"
          value={overview?.totalLogs}
          icon="📋"
          color="blue"
          subtitle="All time"
        />
        <StatCard
          title="Total Errors"
          value={overview?.totalErrors}
          icon="🔴"
          color="red"
          subtitle={`${overview?.recentErrors || 0} in last hour`}
        />
        <StatCard
          title="Warnings"
          value={overview?.totalWarnings}
          icon="⚠️"
          color="yellow"
          subtitle="All time"
        />
        <StatCard
          title="Services"
          value={overview?.totalServices}
          icon="🔧"
          color="purple"
          subtitle="Active services"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <TimelineChart data={timeline} title="Log Volume (Last 24h)" />
        <LogsByLevelChart data={levels} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <LogsByServiceChart data={services} />

        <div className="card">
          <h3 className="text-sm font-medium text-gray-400 mb-4">
            Active Alerts
            {activeAlerts.length > 0 && (
              <span className="ml-2 bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full text-xs">
                {activeAlerts.length}
              </span>
            )}
          </h3>
          {alertsLoading ? (
            <LoadingState message="Loading alerts..." />
          ) : activeAlerts.length > 0 ? (
            <AlertList alerts={activeAlerts.slice(0, 5)} compact />
          ) : (
            <p className="text-center text-gray-600 py-8 text-sm">
              No active alerts
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
