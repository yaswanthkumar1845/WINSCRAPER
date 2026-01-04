// pages/JobDataViewer.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Job, Extraction } from '../types';
import { mockApiService } from '../services/mockApiService';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';

const JobDataViewer: React.FC = () => {
  const { jobId } = useParams<{ jobId: string }>();
  const navigate = useNavigate();

  const [job, setJob] = useState<Job | null>(null);
  const [extractions, setExtractions] = useState<Extraction[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [filterText, setFilterText] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'raw' | 'cleaned'>('cleaned');

  const fetchJobData = useCallback(async () => {
    if (!jobId) {
      setError('Job ID is missing.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const fetchedJob = await mockApiService.getJobDetails(jobId);
      if (!fetchedJob) {
        setError('Job not found.');
        setLoading(false);
        return;
      }
      setJob(fetchedJob);
      const fetchedExtractions = await mockApiService.getExtractionsForJob(jobId);
      setExtractions(fetchedExtractions);
    } catch (err: any) {
      setError(`Failed to fetch job data: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [jobId]); // Only depends on jobId

  useEffect(() => {
    fetchJobData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId]); // Re-run effect if jobId changes

  const filteredExtractions = extractions.filter((ext) => {
    const dataToSearch = viewMode === 'raw' ? JSON.stringify(ext.rawData) : JSON.stringify(ext.cleanedData);
    const textMatch = filterText ? dataToSearch.toLowerCase().includes(filterText.toLowerCase()) : true;
    const statusMatch = selectedStatus === 'all' || ext.status === selectedStatus;
    return textMatch && statusMatch;
  });

  const handleDownload = useCallback((format: 'json' | 'csv') => {
    const data = filteredExtractions.map(ext => viewMode === 'raw' ? ext.rawData : ext.cleanedData);
    let filename = `${job?.name || 'extraction_data'}-${viewMode}.${format}`;

    if (format === 'json') {
      const jsonStr = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } else if (format === 'csv') {
      if (data.length === 0) {
        alert('No data to export to CSV.');
        return;
      }
      const headers = Array.from(new Set(data.flatMap(obj => Object.keys(obj)))); // Get all unique headers
      const csvRows = [
        headers.join(','),
        ...data.map(row => headers.map(fieldName => {
          // Fix: Explicitly cast fieldName to string to resolve 'unknown' type inference.
          let value = row[fieldName as string];
          if (typeof value === 'object' && value !== null) {
            value = JSON.stringify(value); // Stringify objects within CSV fields
          }
          if (typeof value === 'string' && (value.includes(',') || value.includes('"') || value.includes('\n'))) {
            return `"${value.replace(/"/g, '""')}"`; // Escape commas, quotes, newlines
          }
          return value;
        }).join(','))
      ];
      const csvStr = csvRows.join('\n');
      const blob = new Blob([csvStr], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  }, [filteredExtractions, job?.name, viewMode]);


  if (loading) {
    return (
      <div className="flex justify-center items-center h-full min-h-[50vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-red-400 p-4 bg-red-900 rounded-md">
        <p>{error}</p>
        <Button onClick={() => navigate('/scrapers')} className="mt-4">Back to Scrapers</Button>
      </div>
    );
  }

  if (!job) {
    return <div className="text-gray-400">Job details could not be loaded.</div>;
  }

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-purple-300">Data for: {job.name}</h1>
        <Button variant="secondary" onClick={() => navigate('/scrapers')}>Back to Scrapers</Button>
      </div>

      <div className="bg-[#252538] p-6 rounded-lg shadow-md mb-6 border border-gray-700">
        <h2 className="text-xl font-semibold text-gray-100 mb-4">Filters & Options</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label htmlFor="filterText" className="block text-sm font-medium text-gray-300">
              Search Data
            </label>
            <input
              type="text"
              id="filterText"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Search in data..."
              className="mt-1 block w-full bg-gray-700 text-gray-100 border border-gray-600 rounded-md shadow-sm p-2 focus:ring-purple-500 focus:border-purple-500"
            />
          </div>
          <div>
            <label htmlFor="statusFilter" className="block text-sm font-medium text-gray-300">
              Filter by Status
            </label>
            <select
              id="statusFilter"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="mt-1 block w-full bg-gray-700 text-gray-100 border border-gray-600 rounded-md shadow-sm p-2 focus:ring-purple-500 focus:border-purple-500"
            >
              <option value="all">All</option>
              <option value="success">Success</option>
              <option value="partial">Partial</option>
              <option value="failed">Failed</option>
            </select>
          </div>
          <div>
            <label htmlFor="viewMode" className="block text-sm font-medium text-gray-300">
              Data View
            </label>
            <select
              id="viewMode"
              value={viewMode}
              onChange={(e) => setViewMode(e.target.value as 'raw' | 'cleaned')}
              className="mt-1 block w-full bg-gray-700 text-gray-100 border border-gray-600 rounded-md shadow-sm p-2 focus:ring-purple-500 focus:border-purple-500"
            >
              <option value="cleaned">Cleaned Data</option>
              <option value="raw">Raw Data</option>
            </select>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => handleDownload('json')} variant="secondary">Download JSON</Button>
          <Button onClick={() => handleDownload('csv')} variant="secondary">Download CSV</Button>
        </div>
      </div>

      {filteredExtractions.length === 0 ? (
        <div className="bg-[#252538] p-6 rounded-lg shadow-md text-center text-gray-400 border border-gray-700">
          No extractions found or matching your filters for this job.
        </div>
      ) : (
        <div className="overflow-x-auto bg-[#252538] rounded-lg shadow-md border border-gray-700">
          <table className="min-w-full divide-y divide-gray-700">
            <thead className="bg-gray-800">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Timestamp
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Quality Score
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Processing Time (ms)
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Data ({viewMode === 'raw' ? 'Raw' : 'Cleaned'})
                </th>
                {viewMode === 'raw' && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Error Message
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {filteredExtractions.map((ext) => (
                <tr key={ext.id} className="hover:bg-gray-800 transition-colors duration-150">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-200">
                    {new Date(ext.timestamp).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-200">
                    <span
                      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        ext.status === 'success'
                          ? 'bg-green-700 text-green-100'
                          : ext.status === 'partial'
                          ? 'bg-yellow-700 text-yellow-100'
                          : 'bg-red-700 text-red-100'
                      }`}
                    >
                      {ext.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-200">
                    {(ext.qualityScore * 100).toFixed(1)}%
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-200">
                    {ext.processingTimeMs}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-200">
                    <pre className="whitespace-pre-wrap text-xs bg-gray-700 p-2 rounded-md max-h-40 overflow-auto border border-gray-600">
                      {JSON.stringify(viewMode === 'raw' ? ext.rawData : ext.cleanedData, null, 2)}
                    </pre>
                  </td>
                  {viewMode === 'raw' && (
                    <td className="px-6 py-4 text-sm text-gray-200">
                      <p className="whitespace-pre-wrap text-xs bg-gray-700 p-2 rounded-md max-h-40 overflow-auto border border-gray-600">
                        {ext.errorMessage || 'N/A'}
                      </p>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default JobDataViewer;