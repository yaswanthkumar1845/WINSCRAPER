// components/Layout.tsx
import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

const Layout: React.FC = () => {
  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#16062A] text-gray-100">
      {/* Sidebar */}
      <Sidebar />

      {/* Main content area */}
      <div className="flex-1 md:ml-64 p-4 sm:p-6 lg:p-8">
        <Outlet /> {/* Renders the current route's component */}
      </div>
    </div>
  );
};

export default Layout;