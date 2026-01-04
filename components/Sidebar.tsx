// components/Sidebar.tsx
import React from 'react';
import { NavLink } from 'react-router-dom';

const Sidebar: React.FC = () => {
  const navItems = [
    { path: '/', name: 'New Scraper' }, // New name, links to NewScrapingTask
    { path: '/scrapers', name: 'Scrapers' }, // New name, links to Scrapers (formerly Dashboard)
    { path: '/analytics', name: 'Analytics' },
    { path: '/settings', name: 'Settings' },
  ];

  return (
    <div className="w-64 bg-[#200A38] text-white min-h-screen p-4 flex flex-col md:fixed md:top-0 md:left-0 md:h-full z-10 shadow-xl">
      <div className="flex items-center gap-3 mb-8 px-2">
        {/* Stylized 'S' or Scraper Icon */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-8 h-8 text-purple-400"
        >
          <path
            fillRule="evenodd"
            d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.006 5.404.434c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.434 2.082-5.005Z"
            clipRule="evenodd"
          />
        </svg>
        <div className="text-2xl font-bold text-purple-300">Scraper</div>
      </div>
      <nav className="flex-grow">
        <ul className="space-y-2">
          {navItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  `block px-4 py-2 rounded-md transition-colors duration-200 text-gray-300 ${
                    isActive
                      ? 'bg-[#4D1C7A] text-white shadow-md'
                      : 'hover:bg-[#341656] hover:text-white'
                  }`
                }
              >
                {item.name}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-auto pt-4 border-t border-gray-700 text-sm text-gray-400">
        <p>© 2024 AI Scraper. All rights reserved.</p>
      </div>
    </div>
  );
};

export default Sidebar;