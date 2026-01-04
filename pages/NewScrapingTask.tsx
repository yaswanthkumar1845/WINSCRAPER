// pages/NewScrapingTask.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Job, JobStatus, DataField, FieldType, WebsiteType } from '../types';
import { mockApiService } from '../services/mockApiService';
import { analyzeUrlContent, suggestExtractionFields, getMockWebpageSummary } from '../services/geminiService';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import ExtractedItemsPanel from '../components/ExtractedItemsPanel'; // New component
import ScrapingProgressBar from '../components/ScrapingProgressBar'; // New component

const NewScrapingTask: React.FC = () => {
  const { jobId } = useParams<{ jobId?: string }>();
  const navigate = useNavigate();

  const [jobName, setJobName] = useState<string>('');
  const [websiteUrl, setWebsiteUrl] = useState<string>('');
  const [schedule, setSchedule] = useState<string>('manual');
  const [selectedWebsiteType, setSelectedWebsiteType] = useState<WebsiteType>(WebsiteType.STATIC_HTML); // New state for website type
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [aiAnalyzing, setAiAnalyzing] = useState<boolean>(false);
  const [urlSummary, setUrlSummary] = useState<string>('');
  const [urlAnalysisSummary, setUrlAnalysisSummary] = useState<string>('');
  const [urlAnalysisEntities, setUrlAnalysisEntities] = useState<{name: string, type: string}[]>([]);
  const [progress, setProgress] = useState<number>(0); // Mock progress for UI
  const [mockJobFields, setMockJobFields] = useState<DataField[]>([]); // To simulate fields for a new job if AI suggests

  const isEditMode = !!jobId;

  const fetchJobDetails = useCallback(async () => {
    if (!jobId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const job = await mockApiService.getJobDetails(jobId);
      if (job) {
        setJobName(job.name);
        setWebsiteUrl(job.websiteUrl);
        setSchedule(job.schedule);
        // Assuming config might store website type
        setSelectedWebsiteType(job.config.websiteType || WebsiteType.STATIC_HTML);
        const fields = await mockApiService.getDataFieldsForJob(jobId);
        setMockJobFields(fields);
        const summary = await getMockWebpageSummary(job.websiteUrl);
        setUrlSummary(summary);
      } else {
        setFormError('Job not found.');
        navigate('/scrapers'); // Redirect to scrapers if job not found
      }
    } catch (err: any) {
      setFormError(`Failed to fetch job details: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [jobId, navigate]);

  useEffect(() => {
    fetchJobDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId]);

  const handleAnalyzeUrl = useCallback(async () => {
    if (!websiteUrl || !websiteUrl.startsWith('http')) {
      alert('Please enter a valid URL (starting with http/https).');
      return;
    }
    setAiAnalyzing(true);
    setUrlAnalysisSummary('');
    setUrlAnalysisEntities([]);
    setFormError(null);
    try {
      const webpageSummary = await getMockWebpageSummary(websiteUrl);
      setUrlSummary(webpageSummary);

      const aiResult = await analyzeUrlContent(websiteUrl);
      setUrlAnalysisSummary(aiResult.summary);
      setUrlAnalysisEntities(aiResult.entities);

      // AI Suggest Fields for a new job creation scenario
      const suggested = await suggestExtractionFields(webpageSummary);
      if (suggested && suggested.length > 0) {
        setMockJobFields(suggested.map(sf => ({
          id: `new-${Date.now()}-${Math.random()}`,
          jobId: jobId || 'temp', // Temp jobId, will be updated on save
          fieldName: sf.fieldName,
          fieldType: sf.fieldType as FieldType,
          xpathSelector: sf.xpathSelector,
          extractionRule: {},
          confidenceScore: sf.confidenceScore,
        })));
      }

    } catch (err: any) {
      setFormError(`AI analysis failed: ${err.message}`);
    } finally {
      setAiAnalyzing(false);
    }
  }, [websiteUrl, jobId]);


  const handleStartScraping = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!jobName || !websiteUrl || !websiteUrl.startsWith('http')) {
      setFormError('Please fill in a valid Job Name and Website URL.');
      return;
    }

    setSubmitting(true);
    setProgress(0); // Reset progress

    try {
      let savedJob: Job;
      if (isEditMode && jobId) {
        savedJob = await mockApiService.updateJob({
          id: jobId,
          name: jobName,
          websiteUrl,
          schedule,
          config: { websiteType: selectedWebsiteType },
          status: JobStatus.ACTIVE, // Assuming active on update
          createdAt: '', // Will be ignored by mock API
          lastRun: '',
          nextRun: '',
          qualityScore: null,
          recordCount: null
        });
        // Update mockJobFields for existing job
        for (const field of mockJobFields) {
            await mockApiService.addOrUpdateDataField({ ...field, jobId: savedJob.id });
        }
      } else {
        savedJob = await mockApiService.createJob({
          name: jobName,
          websiteUrl,
          schedule,
          config: { websiteType: selectedWebsiteType },
        });
        // Save mockJobFields for new job
        for (const field of mockJobFields) {
            await mockApiService.addOrUpdateDataField({ ...field, jobId: savedJob.id });
        }
      }

      // Simulate scraping progress
      for (let p = 0; p <= 100; p += 10) {
        setProgress(p);
        await new Promise(resolve => setTimeout(resolve, 200));
      }
      alert('Scraping initiated/updated!');
      navigate(`/scrapers/${savedJob.id}/data`); // Redirect to data viewer after saving
    } catch (err: any) {
      setFormError(`Failed to save/start job: ${err.message}`);
      setProgress(0); // Reset progress on error
    } finally {
      setSubmitting(false);
    }
  }, [jobName, websiteUrl, schedule, selectedWebsiteType, isEditMode, jobId, navigate, mockJobFields]);


  if (loading) {
    return (
      <div className="flex justify-center items-center h-full min-h-[50vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full min-h-[calc(100vh-8rem)]">
        {/* Left Panel: New Scraping Task Form */}
        <div className="bg-[#252538] rounded-lg shadow-xl p-6 border border-gray-700 flex flex-col">
          <h1 className="text-xl font-semibold text-purple-300 mb-6">
            {isEditMode ? `Edit Scraping Job: ${jobName}` : 'New Scraping Task'}
          </h1>

          <form onSubmit={handleStartScraping} className="space-y-5 flex-grow">
            {formError && (
              <div className="bg-red-900 border border-red-700 text-red-300 px-4 py-3 rounded relative text-sm" role="alert">
                <strong className="font-bold">Error!</strong>
                <span className="block sm:inline ml-2">{formError}</span>
              </div>
            )}

            {/* URL Input */}
            <div>
              <label htmlFor="websiteUrl" className="block text-sm font-medium text-gray-300 mb-1">
                Enter URL(s) <span className="text-red-500">*</span>
              </label>
              <div className="flex mt-1">
                <input
                  type="url"
                  id="websiteUrl"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  className="block w-full bg-gray-700 text-gray-100 border border-gray-600 rounded-l-md shadow-sm p-2 focus:ring-purple-500 focus:border-purple-500"
                  placeholder="https://example.com,..."
                  required
                  disabled={submitting}
                />
                <Button
                  type="button"
                  onClick={handleAnalyzeUrl}
                  loading={aiAnalyzing}
                  disabled={aiAnalyzing || !websiteUrl.startsWith('http') || submitting}
                  className="rounded-l-none"
                  variant="secondary"
                  size="md"
                >
                  {aiAnalyzing ? 'Analyzing...' : 'Analyze'}
                </Button>
              </div>
              {urlSummary && (
                <p className="mt-2 text-xs text-gray-400 bg-gray-700 p-2 rounded-md border border-gray-600">
                  <strong>Page Summary:</strong> {urlSummary}
                </p>
              )}
              {urlAnalysisSummary && (
                <div className="mt-2 p-3 bg-indigo-900 border border-indigo-700 rounded-md text-xs text-indigo-300">
                  <p className="font-semibold">AI Analysis Summary:</p>
                  <p>{urlAnalysisSummary}</p>
                  {urlAnalysisEntities.length > 0 && (
                    <p className="mt-1">
                      <strong>Entities:</strong>{' '}
                      {urlAnalysisEntities.map(e => `${e.name} (${e.type})`).join(', ')}
                    </p>
                  )}
                  {mockJobFields.length > 0 && (
                    <p className="mt-1">
                      <strong>AI Suggested Fields:</strong>{' '}
                      {mockJobFields.map(f => `${f.fieldName} (${f.fieldType})`).join(', ')}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Website Type Radio Buttons */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Website Type</label>
              <div className="flex flex-col space-y-2">
                {Object.values(WebsiteType).map((type) => (
                  <label key={type} className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      name="websiteType"
                      value={type}
                      checked={selectedWebsiteType === type}
                      onChange={() => setSelectedWebsiteType(type)}
                      className="hidden" // Hide default radio
                      disabled={submitting}
                    />
                    <span
                      className={`relative w-4 h-4 rounded-full border-2 transition-all duration-200 flex-shrink-0 ${
                        selectedWebsiteType === type
                          ? 'border-purple-500 bg-purple-500'
                          : 'border-gray-500 bg-gray-700'
                      } flex items-center justify-center`}
                    >
                      {selectedWebsiteType === type && (
                        <span className="w-2 h-2 rounded-full bg-white"></span>
                      )}
                    </span>
                    <span className="ml-2 text-sm text-gray-200">{type}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Job Name (moved here for better flow) */}
            <div>
              <label htmlFor="jobName" className="block text-sm font-medium text-gray-300 mb-1">
                Job Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="jobName"
                value={jobName}
                onChange={(e) => setJobName(e.target.value)}
                className="mt-1 block w-full bg-gray-700 text-gray-100 border border-gray-600 rounded-md shadow-sm p-2 focus:ring-purple-500 focus:border-purple-500"
                required
                disabled={submitting}
              />
            </div>

            {/* Schedule */}
            <div>
              <label htmlFor="schedule" className="block text-sm font-medium text-gray-300 mb-1">
                Schedule
              </label>
              <select
                id="schedule"
                value={schedule}
                onChange={(e) => setSchedule(e.target.value)}
                className="mt-1 block w-full bg-gray-700 text-gray-100 border border-gray-600 rounded-md shadow-sm p-2 focus:ring-purple-500 focus:border-purple-500"
                disabled={submitting}
              >
                <option value="manual">Manual</option>
                <option value="every 24 hours">Every 24 Hours</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="custom">Custom (Cron)</option>
              </select>
            </div>

            {/* Start Scraping Button */}
            <Button type="submit" loading={submitting} variant="purple" size="lg" className="w-full mt-6">
              {submitting ? 'Scraping...' : <><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 mr-2">
                <path fillRule="evenodd" d="M4.5 5.653c0-1.427 1.529-2.33 2.779-1.643l11.54 6.347c1.295.712 1.295 2.573 0 3.286L7.28 19.99c-1.25.687-2.779-.217-2.779-1.643V5.653Z" clipRule="evenodd" />
              </svg>Start Scraping</>}
            </Button>
          </form>

          {/* Scraping Progress */}
          <div className="mt-8">
            <ScrapingProgressBar progress={progress} className="mb-6" />
          </div>

          {/* Status Indicators */}
          <div>
            <h2 className="text-lg font-medium text-gray-200 mb-3">Status</h2>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex items-center bg-gray-800 p-2 rounded-md border border-gray-700">
                <span className="w-3 h-3 rounded-full bg-green-500 mr-2 flex-shrink-0"></span>
                <span className="text-gray-200">Completed</span>
              </div>
              <div className="flex items-center bg-gray-800 p-2 rounded-md border border-gray-700">
                <span className="w-3 h-3 rounded-full bg-blue-500 mr-2 flex-shrink-0"></span>
                <span className="text-gray-200">Running</span>
              </div>
              <div className="flex items-center bg-gray-800 p-2 rounded-md border border-gray-700">
                <span className="w-3 h-3 rounded-full bg-yellow-500 mr-2 flex-shrink-0"></span>
                <span className="text-gray-200">Data Pending</span>
              </div>
              <div className="flex items-center bg-gray-800 p-2 rounded-md border border-gray-700">
                <span className="w-3 h-3 rounded-full bg-gray-500 mr-2 flex-shrink-0"></span>
                <span className="text-gray-200">Pending</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel: Extracted Items (New Component) */}
        <ExtractedItemsPanel />
      </div>
    </div>
  );
};

export default NewScrapingTask;