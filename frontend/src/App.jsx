import { Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import DashboardPage from './pages/DashboardPage';
import LogsPage from './pages/LogsPage';
import AlertsPage from './pages/AlertsPage';
import ServiceDetailsPage from './pages/ServiceDetailsPage';

function App() {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-y-auto p-6">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/logs" element={<LogsPage />} />
            <Route path="/alerts" element={<AlertsPage />} />
            <Route path="/services/:serviceName" element={<ServiceDetailsPage />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default App;
