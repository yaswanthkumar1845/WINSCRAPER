// components/ExtractedItemsPanel.tsx
import React from 'react';

interface ExtractedItem {
  id: string;
  title: string;
  link?: string;
  dataType: 'Article' | 'Blog Post' | 'Completed' | 'Pending' | 'Research Paper';
}

const mockExtractedItems: ExtractedItem[] = [
  { id: 'ext-1', title: 'AI-Driven Web Scraping', link: 'https://ai-scraper.com/system', dataType: 'Article' },
  { id: 'ext-2', title: 'Modern UI Design Trends', link: 'https://ui-trends.org/...', dataType: 'Blog Post' },
  { id: 'ext-3', title: 'How attha meaoning transforms data...', dataType: 'Research Paper' },
  { id: 'ext-4', title: 'Data Analytics with ML', dataType: 'Pending' },
  { id: 'ext-5', title: 'Cloud Computing Future', link: 'https://cloud-future.net', dataType: 'Completed' },
  { id: 'ext-6', title: 'Predictions for the evolution of cloud tech.', dataType: 'Article' },
  { id: 'ext-7', title: 'News', dataType: 'Pending' },
];

const dataTypeColors: Record<ExtractedItem['dataType'], string> = {
  'Article': 'bg-green-600',
  'Blog Post': 'bg-yellow-600',
  'Completed': 'bg-blue-600',
  'Pending': 'bg-gray-500',
  'Research Paper': 'bg-purple-600',
};

const ExtractedItemsPanel: React.FC = () => {
  return (
    <div className="bg-[#252538] rounded-lg shadow-xl p-6 border border-gray-700 h-full flex flex-col">
      <h2 className="text-xl font-semibold text-purple-300 mb-4">Extracted Items</h2>

      <div className="overflow-x-auto flex-grow">
        <table className="min-w-full divide-y divide-gray-700">
          <thead className="bg-[#252538]">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                Title
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                Link
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                Data Type
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {mockExtractedItems.map((item) => (
              <tr key={item.id} className="hover:bg-gray-800 transition-colors duration-150">
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-200 truncate max-w-xs">
                  {item.title}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-blue-400 truncate max-w-xs">
                  {item.link ? (
                    <a href={item.link} target="_blank" rel="noopener noreferrer" className="hover:underline">
                      {item.link.replace(/https?:\/\//, '').split('/')[0]}...
                    </a>
                  ) : (
                    'N/A'
                  )}
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <span
                    className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${dataTypeColors[item.dataType]} text-white`}
                  >
                    {item.dataType}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ExtractedItemsPanel;