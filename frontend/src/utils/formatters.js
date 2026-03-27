export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
};

export const formatDateShort = (dateStr) => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
};

export const formatNumber = (num) => {
  if (num === null || num === undefined) return '0';
  if (typeof num === 'string') return num;
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
};

export const getLevelBadgeClass = (level) => {
  switch (level) {
    case 'INFO':
      return 'badge-info';
    case 'WARN':
      return 'badge-warn';
    case 'ERROR':
      return 'badge-error';
    default:
      return 'badge-info';
  }
};

export const getStatusBadgeClass = (status) => {
  switch (status) {
    case 'ACTIVE':
      return 'badge-active';
    case 'RESOLVED':
      return 'badge-resolved';
    default:
      return 'badge-info';
  }
};

export const LEVEL_COLORS = {
  INFO: '#3b82f6',
  WARN: '#eab308',
  ERROR: '#ef4444',
};

export const SERVICE_COLORS = [
  '#8b5cf6',
  '#06b6d4',
  '#f97316',
  '#10b981',
  '#ec4899',
  '#6366f1',
];
