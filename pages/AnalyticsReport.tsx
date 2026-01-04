// pages/AnalyticsReport.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { mockApiService } from '../services/mockApiService';
import LoadingSpinner from '../components/LoadingSpinner';
import ChartComponent from '../components/ChartComponent';
import { ChartDataPoint } from '../types';

interface Metrics {
  successRate: number;
  failureRate: number;
  avgProcessingTime: number;
  dataVolume: number;
  qualityScores: ChartDataPoint[];
  extractionTrends: ChartDataPoint[];
}

const AnalyticsReport: React.FC = () => {
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMetrics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const fetchedMetrics = await mockApiService.getExtractionMetrics();
      setMetrics(fetchedMetrics);
    } catch (err: any) {
      setError(`Failed to fetch analytics metrics: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, []); // Empty dependency array

  useEffect(() => {
    fetchMetrics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run only once on mount


  if (loading) {
    return (
      <div className="flex justify-center items-center h-full min-h-[50vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return <div className="text-red-400 p-4 bg-red-900 rounded-md">{error}</div>;
  }

  if (!metrics) {
    return <div className="text-gray-400">No analytics data available.</div>;
  }

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold text-purple-300 mb-6">Analytics & Reporting</h1>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-[#252538] rounded-lg shadow p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-gray-100">Success Rate</h3>
          <p className="text-4xl font-bold text-green-500 mt-2">{metrics.successRate}%</p>
          <p className="text-sm text-gray-400">of all extractions</p>
        </div>
        <div className="bg-[#252538] rounded-lg shadow p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-gray-100">Failure Rate</h3>
          <p className="text-4xl font-bold text-red-500 mt-2">{metrics.failureRate}%</p>
          <p className="text-sm text-gray-400">of all extractions</p>
        </div>
        <div className="bg-[#252538] rounded-lg shadow p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-gray-100">Avg. Processing Time</h3>
          <p className="text-4xl font-bold text-blue-500 mt-2">{metrics.avgProcessingTime}ms</p>
          <p className="text-sm text-gray-400">per record</p>
        </div>
        <div className="bg-[#252538] rounded-lg shadow p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-gray-100">Total Data Volume</h3>
          <p className="text-4xl font-bold text-purple-500 mt-2">{metrics.dataVolume}</p>
          <p className="text-sm text-gray-400">data points extracted</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartComponent
          data={metrics.extractionTrends}
          type="bar"
          title="Extraction Volume Over Time"
          xDataKey="name"
          yDataKey="value"
          fillColor="#a78bfa" /* Light purple for bars */
        />
        <ChartComponent
          data={metrics.qualityScores}
          type="pie"
          title="Data Quality Distribution"
          xDataKey="name"
          yDataKey="value"
          pieColors={['#22c55e', '#facc15', '#ef4444']} // Green, Yellow, Red
        />
      </div>
    </div>
  );
};

export default AnalyticsReport;