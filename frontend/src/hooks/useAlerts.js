import { useState, useEffect, useCallback } from 'react';
import client from '../api/client';
import { buildQueryParams } from '../utils/queryParams';

const useAlerts = (filters = {}, autoRefreshMs = 30000) => {
  const [alerts, setAlerts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAlerts = useCallback(async () => {
    try {
      setError(null);
      const query = buildQueryParams(filters);
      const res = await client.get(`/alerts?${query}`);
      setAlerts(res.data.alerts);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(err.message);
      setAlerts([]);
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(filters)]);

  useEffect(() => {
    fetchAlerts();
    if (autoRefreshMs > 0) {
      const interval = setInterval(fetchAlerts, autoRefreshMs);
      return () => clearInterval(interval);
    }
  }, [fetchAlerts, autoRefreshMs]);

  return { alerts, pagination, loading, error, refetch: fetchAlerts };
};

export const useActiveAlerts = (autoRefreshMs = 30000) => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchActive = useCallback(async () => {
    try {
      setError(null);
      const res = await client.get('/alerts/active');
      setAlerts(res.data);
    } catch (err) {
      setError(err.message);
      setAlerts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchActive();
    if (autoRefreshMs > 0) {
      const interval = setInterval(fetchActive, autoRefreshMs);
      return () => clearInterval(interval);
    }
  }, [fetchActive, autoRefreshMs]);

  return { alerts, loading, error, refetch: fetchActive };
};

export default useAlerts;
