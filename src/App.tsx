import { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import type { NavItem } from './types';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { SprintBacklog } from './pages/SprintBacklog';
import { BugTracker } from './pages/BugTracker';
import { SprintPlanning } from './pages/SprintPlanning';
import { TimeLog } from './pages/TimeLog';
import { TeamCapacity } from './pages/TeamCapacity';
import { ModuleBreakdown } from './pages/ModuleBreakdown';
import { DeploymentLog } from './pages/DeploymentLog';
import { Retrospectives } from './pages/Retrospectives';
import { Settings } from './pages/Settings';
import { LoginPage } from './pages/LoginPage';
import { useAuth } from './contexts/AuthContext';
import { useStore } from './store/useStore';
import { Loader2 } from 'lucide-react';

function AppContent() {
  const [currentPage, setCurrentPage] = useState<NavItem>('dashboard');
  const [globalSearch, setGlobalSearch] = useState('');
  const [showAddTask, setShowAddTask] = useState(false);
  const [showAddBug, setShowAddBug] = useState(false);

  const handleAddTask = () => {
    setCurrentPage('sprint-backlog');
    setTimeout(() => setShowAddTask(true), 100);
  };

  const handleAddBug = () => {
    setCurrentPage('bug-tracker');
    setTimeout(() => setShowAddBug(true), 100);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'sprint-backlog':
        return <SprintBacklog globalSearch={globalSearch} />;
      case 'bug-tracker':
        return <BugTracker globalSearch={globalSearch} />;
      case 'sprint-planning':
        return <SprintPlanning />;
      case 'time-log':
        return <TimeLog />;
      case 'team-capacity':
        return <TeamCapacity />;
      case 'module-breakdown':
        return <ModuleBreakdown />;
      case 'deployment-log':
        return <DeploymentLog />;
      case 'retrospectives':
        return <Retrospectives />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#1e293b',
            color: '#f8fafc',
            fontSize: '14px',
            borderRadius: '12px',
            padding: '12px 16px',
          },
        }}
      />
      <Layout
        currentPage={currentPage}
        onNavigate={(page) => {
          setCurrentPage(page);
          setGlobalSearch('');
        }}
        onAddTask={handleAddTask}
        onAddBug={handleAddBug}
        globalSearch={globalSearch}
        onGlobalSearch={setGlobalSearch}
      >
        {renderPage()}
      </Layout>
    </>
  );
}

function App() {
  const { user, loading: authLoading, isConfigured } = useAuth();
  const loadFromCloud = useStore((s) => s.loadFromCloud);
  const isLoading = useStore((s) => s.isLoading);
  const [initialLoadDone, setInitialLoadDone] = useState(false);

  // Load data from Supabase once authenticated
  useEffect(() => {
    if (user && isConfigured && !initialLoadDone) {
      loadFromCloud().then(() => setInitialLoadDone(true));
    }
  }, [user, isConfigured, initialLoadDone, loadFromCloud]);

  // If Supabase is not configured, skip login and go straight to app (dev mode)
  if (!isConfigured) {
    return <AppContent />;
  }

  // Show loading spinner while checking auth
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 size={32} className="animate-spin text-primary-500 mx-auto mb-3" />
          <p className="text-sm text-gray-500">Loading...</p>
        </div>
      </div>
    );
  }

  // Not logged in → show login page
  if (!user) {
    return <LoginPage />;
  }

  // Loading data from cloud
  if (isLoading && !initialLoadDone) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 size={32} className="animate-spin text-primary-500 mx-auto mb-3" />
          <p className="text-sm text-gray-500">Syncing data from cloud...</p>
        </div>
      </div>
    );
  }

  return <AppContent />;
}

export default App;
