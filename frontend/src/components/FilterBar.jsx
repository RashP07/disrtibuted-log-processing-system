import { useState, useEffect } from 'react';

const LEVELS = ['', 'INFO', 'WARN', 'ERROR'];
const ENVIRONMENTS = ['', 'production', 'staging', 'development'];

function FilterBar({ filters, onFilterChange, services = [] }) {
  const [search, setSearch] = useState(filters.search || '');

  useEffect(() => {
    const timer = setTimeout(() => {
      if (search !== (filters.search || '')) {
        onFilterChange({ ...filters, search, page: 1 });
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const handleChange = (key, value) => {
    onFilterChange({ ...filters, [key]: value, page: 1 });
  };

  const handleReset = () => {
    setSearch('');
    onFilterChange({ page: 1, limit: 50 });
  };

  const inputClass =
    'bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500';

  return (
    <div className="card mb-4">
      <div className="flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs text-gray-500 mb-1">Search</label>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by message or traceId..."
            className={inputClass + ' w-full'}
          />
        </div>

        <div className="min-w-[150px]">
          <label className="block text-xs text-gray-500 mb-1">Service</label>
          <select
            value={filters.serviceName || ''}
            onChange={(e) => handleChange('serviceName', e.target.value)}
            className={inputClass + ' w-full'}
          >
            <option value="">All Services</option>
            {services.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="min-w-[120px]">
          <label className="block text-xs text-gray-500 mb-1">Level</label>
          <select
            value={filters.level || ''}
            onChange={(e) => handleChange('level', e.target.value)}
            className={inputClass + ' w-full'}
          >
            {LEVELS.map((l) => (
              <option key={l} value={l}>
                {l || 'All Levels'}
              </option>
            ))}
          </select>
        </div>

        <div className="min-w-[140px]">
          <label className="block text-xs text-gray-500 mb-1">Environment</label>
          <select
            value={filters.environment || ''}
            onChange={(e) => handleChange('environment', e.target.value)}
            className={inputClass + ' w-full'}
          >
            {ENVIRONMENTS.map((env) => (
              <option key={env} value={env}>
                {env || 'All Environments'}
              </option>
            ))}
          </select>
        </div>

        <div className="min-w-[160px]">
          <label className="block text-xs text-gray-500 mb-1">Start Date</label>
          <input
            type="datetime-local"
            value={filters.startDate || ''}
            onChange={(e) => handleChange('startDate', e.target.value)}
            className={inputClass + ' w-full'}
          />
        </div>

        <div className="min-w-[160px]">
          <label className="block text-xs text-gray-500 mb-1">End Date</label>
          <input
            type="datetime-local"
            value={filters.endDate || ''}
            onChange={(e) => handleChange('endDate', e.target.value)}
            className={inputClass + ' w-full'}
          />
        </div>

        <button
          onClick={handleReset}
          className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm text-gray-400 hover:text-white hover:border-gray-600 transition-colors"
        >
          Reset
        </button>
      </div>
    </div>
  );
}

export default FilterBar;
