// pages/Dashboard.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Job, JobStatus } from '../types';
import { mockApiService } from '../services/mockApiService';
import JobCard from '../components/JobCard';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';

const Dashboard: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [loadingJobActions, setLoadingJobActions] = useState<Set<string>>(new Set());
  const navigate = useNavigate();

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const fetchedJobs = await mockApiService.getJobs();
      setJobs(fetchedJobs);
    } catch (err: any) {
      setError(`Failed to fetch jobs: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, []); // Empty dependency array means this function is created once

  useEffect(() => {
    fetchJobs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run only once on mount

  const handleStartStopJob = useCallback(async (jobId: string, targetStatus: JobStatus) => {
    setLoadingJobActions((prev) => new Set(prev).add(jobId));
    setError(null);
    try {
      if (targetStatus === JobStatus.ACTIVE) {
        await mockApiService.startJob(jobId);
      } else {
        await mockApiService.stopJob(jobId);
      }
      await fetchJobs(); // Refresh jobs after action
    } catch (err: any) {
      setError(`Failed to update job status: ${err.message}`);
    } finally {
      setLoadingJobActions((prev) => {
        const newSet = new Set(prev);
        newSet.delete(jobId);
        return newSet;
      });
    }
  }, [fetchJobs]);

  const handleDeleteJob = useCallback(async (jobId: string) => {
    if (!window.confirm('Are you sure you want to delete this job?')) {
      return;
    }
    setLoadingJobActions((prev) => new Set(prev).add(jobId));
    setError(null);
    try {
      await mockApiService.deleteJob(jobId);
      await fetchJobs(); // Refresh jobs after deletion
    } catch (err: any) {
      setError(`Failed to delete job: ${err.message}`);
    } finally {
      setLoadingJobActions((prev) => {
        const newSet = new Set(prev);
        newSet.delete(jobId);
        return newSet;
      });
    }
  }, [fetchJobs]);

  const handleViewDetails = useCallback((jobId: string) => {
    navigate(`/job/${jobId}/data`);
  }, [navigate]);

  const handleEditJob = useCallback((jobId: string) => {
    navigate(`/job/${jobId}/edit`);
  }, [navigate]);


  if (loading) {
    return (
      <div className="flex justify-center items-center h-full min-h-[50vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return <div className="text-red-600 p-4 bg-red-100 rounded-md">{error}</div>;
  }

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Scraping Dashboard</h1>
        <Button onClick={() => navigate('/new-job')} variant="primary">
          Create New Job
        </Button>
      </div>

      {jobs.length === 0 ? (
        <div className="text-center p-8 bg-white rounded-lg shadow-md border border-gray-200">
          <p className="text-lg text-gray-600">No scraping jobs configured yet.</p>
          <p className="text-md text-gray-500 mt-2">Start by creating a new job to begin data extraction.</p>
          <Button onClick={() => navigate('/new-job')} variant="primary" className="mt-6">
            Create First Job
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onViewDetails={handleViewDetails}
              onEdit={handleEditJob}
              onDelete={handleDeleteJob}
              onStartStop={handleStartStopJob}
              loadingJobs={loadingJobActions}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;