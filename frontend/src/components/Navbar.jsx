import { useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';

const pageTitles = {
  '/': 'Dashboard',
  '/logs': 'Logs Explorer',
  '/alerts': 'Alerts',
};

function Navbar() {
  const location = useLocation();
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const title =
    pageTitles[location.pathname] ||
    (location.pathname.startsWith('/services/') ? 'Service Details' : 'LogPulse');

  return (
    <header className="h-14 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-6 shrink-0">
      <h2 className="text-lg font-semibold text-gray-100">{title}</h2>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          Live
        </div>
        <span className="text-sm text-gray-500">
          {time.toLocaleTimeString('en-US', { hour12: false })}
        </span>
      </div>
    </header>
  );
}

export default Navbar;
