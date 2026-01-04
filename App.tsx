// App.tsx
import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import NewScrapingTask from './pages/NewScrapingTask'; // New name for JobConfiguration
import Scrapers from './pages/Scrapers'; // New name for Dashboard
import JobDataViewer from './pages/JobDataViewer';
import AnalyticsReport from './pages/AnalyticsReport';
import Settings from './pages/Settings';

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<NewScrapingTask />} /> {/* Root path maps to NewScrapingTask */}
          <Route path="scrapers" element={<Scrapers />} /> {/* Scrapers page lists all jobs */}
          <Route path="scrapers/:jobId/edit" element={<NewScrapingTask />} /> {/* Edit existing job */}
          <Route path="scrapers/:jobId/data" element={<JobDataViewer />} />
          <Route path="analytics" element={<AnalyticsReport />} />
          <Route path="settings" element={<Settings />} />
          {/* Fallback for unknown routes */}
          <Route path="*" element={<h1 className="text-2xl font-bold text-gray-100">404: Not Found</h1>} />
        </Route>
      </Routes>
    </Router>
  );
};

export default App;