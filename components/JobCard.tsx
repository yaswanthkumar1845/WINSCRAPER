// components/JobCard.tsx
import React from 'react';
import { Job, JobStatus } from '../types';
import Button from './Button';

interface JobCardProps {
  job: Job;
  onViewDetails: (jobId: string) => void;
  onEdit: (jobId: string) => void;
  onDelete: (jobId: string) => void;
  onStartStop: (jobId: string, status: JobStatus) => void;
  loadingJobs: Set<string>; // Set of job IDs currently undergoing API operations
}

const statusColors: Record<JobStatus, string> = {
  [JobStatus.ACTIVE]: 'bg-green-700 text-green-100',
  [JobStatus.PAUSED]: 'bg-yellow-700 text-yellow-100',
  [JobStatus.COMPLETED]: 'bg-blue-700 text-blue-100',
  [JobStatus.FAILED]: 'bg-red-700 text-red-100',
};

const JobCard: React.FC<JobCardProps> = ({ job, onViewDetails, onEdit, onDelete, onStartStop, loadingJobs }) => {
  const isJobLoading = loadingJobs.has(job.id);
  const isStarting = isJobLoading && job.status !== JobStatus.ACTIVE;
  const isStopping = isJobLoading && job.status === JobStatus.ACTIVE;

  return (
    <div className="bg-[#252538] rounded-lg shadow-md p-6 flex flex-col space-y-4 border border-gray-700 hover:shadow-lg transition-shadow duration-200 text-gray-100">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold text-purple-300">{job.name}</h3>
        <span
          className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[job.status]}`}
        >
          {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
        </span>
      </div>

      <p className="text-gray-300 text-sm truncate">{job.websiteUrl}</p>

      <div className="grid grid-cols-2 gap-2 text-sm text-gray-200">
        <div>
          <span className="font-semibold">Last Run:</span>{' '}
          {job.lastRun ? new Date(job.lastRun).toLocaleString() : 'N/A'}
        </div>
        <div>
          <span className="font-semibold">Next Run:</span>{' '}
          {job.nextRun ? new Date(job.nextRun).toLocaleString() : 'N/A'}
        </div>
        <div>
          <span className="font-semibold">Records:</span> {job.recordCount ?? 'N/A'}
        </div>
        <div>
          <span className="font-semibold">Quality:</span>{' '}
          {job.qualityScore !== null ? `${(job.qualityScore * 100).toFixed(1)}%` : 'N/A'}
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mt-4 justify-end sm:justify-start">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onViewDetails(job.id)}
          disabled={isJobLoading}
        >
          View Data
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onEdit(job.id)}
          disabled={isJobLoading}
        >
          Edit Config
        </Button>
        {job.status === JobStatus.ACTIVE ? (
          <Button
            variant="danger"
            size="sm"
            onClick={() => onStartStop(job.id, JobStatus.PAUSED)}
            loading={isStopping}
          >
            Stop
          </Button>
        ) : (
          <Button
            variant="purple"
            size="sm"
            onClick={() => onStartStop(job.id, JobStatus.ACTIVE)}
            loading={isStarting}
          >
            Start
          </Button>
        )}
        <Button
          variant="danger"
          size="sm"
          onClick={() => onDelete(job.id)}
          disabled={isJobLoading}
          className="ml-auto sm:ml-0"
        >
          Delete
        </Button>
      </div>
    </div>
  );
};

export default JobCard;