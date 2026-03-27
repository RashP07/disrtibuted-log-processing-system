import { useState, useEffect, useCallback } from 'react';
import client from '../api/client';
import { buildQueryParams } from '../utils/queryParams';

const useLogs = (filters = {}) => {
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchLogs = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const query = buildQueryParams(filters);
      const res = await client.get(`/logs?${query}`);
      setLogs(res.data.logs);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(err.message);
      setLogs([]);
      setPagination(null);
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(filters)]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  return { logs, pagination, loading, error, refetch: fetchLogs };
};

export default useLogs;
