// components/ScrapingProgressBar.tsx
import React from 'react';

interface ScrapingProgressBarProps {
  progress: number; // 0-100
  label?: string;
  className?: string;
}

const ScrapingProgressBar: React.FC<ScrapingProgressBarProps> = ({ progress, label = 'Scraping Progress', className }) => {
  const clampedProgress = Math.max(0, Math.min(100, progress));

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex justify-between items-center text-gray-300 text-sm font-medium">
        <span>{label}</span>
        <span>{clampedProgress}%</span>
      </div>
      <div className="w-full bg-gray-700 rounded-full h-2.5">
        <div
          className="bg-purple-600 h-2.5 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${clampedProgress}%` }}
        ></div>
      </div>
    </div>
  );
};

export default ScrapingProgressBar;