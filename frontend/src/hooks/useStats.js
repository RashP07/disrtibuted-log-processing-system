import { useState, useEffect, useCallback } from 'react';
import client from '../api/client';

const useStats = (autoRefreshMs = 30000) => {
  const [overview, setOverview] = useState(null);
  const [levels, setLevels] = useState([]);
  const [services, setServices] = useState([]);
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStats = useCallback(async () => {
    try {
      setError(null);
      const [overviewRes, levelsRes, servicesRes, timelineRes] =
        await Promise.all([
          client.get('/stats/overview'),
          client.get('/stats/levels'),
          client.get('/stats/services'),
          client.get('/stats/timeline'),
        ]);
      setOverview(overviewRes.data);
      setLevels(levelsRes.data);
      setServices(servicesRes.data);
      setTimeline(timelineRes.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
    if (autoRefreshMs > 0) {
      const interval = setInterval(fetchStats, autoRefreshMs);
      return () => clearInterval(interval);
    }
  }, [fetchStats, autoRefreshMs]);

  return { overview, levels, services, timeline, loading, error, refetch: fetchStats };
};

export default useStats;
