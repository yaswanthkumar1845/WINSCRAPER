// pages/JobConfiguration.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Job, JobStatus, DataField, FieldType } from '../types';
import { mockApiService } from '../services/mockApiService';
import { analyzeUrlContent, suggestExtractionFields, getMockWebpageSummary } from '../services/geminiService';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';

const JobConfiguration: React.FC = () => {
  const { jobId } = useParams<{ jobId?: string }>();
  const navigate = useNavigate();

  const [jobName, setJobName] = useState<string>('');
  const [websiteUrl, setWebsiteUrl] = useState<string>('');
  const [schedule, setSchedule] = useState<string>('manual');
  const [existingFields, setExistingFields] = useState<DataField[]>([]);
  const [newFieldName, setNewFieldName] = useState<string>('');
  const [newFieldType, setNewFieldType] = useState<FieldType>(FieldType.TEXT);
  const [newXPathSelector, setNewXPathSelector] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [aiAnalyzing, setAiAnalyzing] = useState<boolean>(false);
  const [aiSuggestingFields, setAiSuggestingFields] = useState<boolean>(false);
  const [urlSummary, setUrlSummary] = useState<string>('');
  const [urlAnalysisSummary, setUrlAnalysisSummary] = useState<string>('');
  const [urlAnalysisEntities, setUrlAnalysisEntities] = useState<{name: string, type: string}[]>([]);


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
        const fields = await mockApiService.getDataFieldsForJob(jobId);
        setExistingFields(fields);
        // Also fetch initial summary for edit mode
        const summary = await getMockWebpageSummary(job.websiteUrl);
        setUrlSummary(summary);
      } else {
        setFormError('Job not found.');
        navigate('/'); // Redirect to dashboard if job not found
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
      // Simulate fetching some content or directly use Gemini's understanding
      const webpageSummary = await getMockWebpageSummary(websiteUrl);
      setUrlSummary(webpageSummary);

      const aiResult = await analyzeUrlContent(websiteUrl);
      setUrlAnalysisSummary(aiResult.summary);
      setUrlAnalysisEntities(aiResult.entities);
    } catch (err: any) {
      setFormError(`AI analysis failed: ${err.message}`);
    } finally {
      setAiAnalyzing(false);
    }
  }, [websiteUrl]);

  const handleSuggestFields = useCallback(async () => {
    if (!websiteUrl || !websiteUrl.startsWith('http')) {
      alert('Please analyze a valid URL first.');
      return;
    }
    setAiSuggestingFields(true);
    setFormError(null);
    try {
      // Use the mock summary as sample content for field suggestion
      const suggested = await suggestExtractionFields(urlSummary);
      if (suggested && suggested.length > 0) {
        // Filter out fields that already exist by name to avoid duplicates
        const newUniqueFields = suggested.filter(
          (sf) => !existingFields.some((ef) => ef.fieldName === sf.fieldName)
        ).map(sf => ({
          id: `new-${Date.now()}-${Math.random()}`, // Temporary ID for new fields
          jobId: jobId || 'temp', // Use jobId if available, else temp
          fieldName: sf.fieldName,
          fieldType: sf.fieldType as FieldType,
          xpathSelector: sf.xpathSelector,
          extractionRule: {},
          confidenceScore: sf.confidenceScore,
        }));
        setExistingFields((prev) => [...prev, ...newUniqueFields]);
      } else {
        alert('AI could not suggest any fields for this content.');
      }
    } catch (err: any) {
      setFormError(`AI field suggestion failed: ${err.message}`);
    } finally {
      setAiSuggestingFields(false);
    }
  }, [websiteUrl, jobId, urlSummary, existingFields]);

  const handleAddField = useCallback(() => {
    if (!newFieldName || !newXPathSelector) {
      alert('Please fill in both field name and XPath selector.');
      return;
    }
    setExistingFields((prev) => [
      ...prev,
      {
        id: `new-${Date.now()}-${Math.random()}`,
        jobId: jobId || 'temp',
        fieldName: newFieldName,
        fieldType: newFieldType,
        xpathSelector: newXPathSelector,
        extractionRule: {}, // Placeholder
        confidenceScore: null,
      },
    ]);
    setNewFieldName('');
    setNewFieldType(FieldType.TEXT);
    setNewXPathSelector('');
  }, [newFieldName, newFieldType, newXPathSelector, jobId]);

  const handleRemoveField = useCallback((fieldId: string) => {
    setExistingFields((prev) => prev.filter((field) => field.id !== fieldId));
  }, []);

  const handleFieldChange = useCallback((fieldId: string, key: keyof DataField, value: any) => {
    setExistingFields((prev) =>
      prev.map((field) => (field.id === fieldId ? { ...field, [key]: value } : field))
    );
  }, []);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!jobName || !websiteUrl || !websiteUrl.startsWith('http')) {
      setFormError('Please fill in a valid Job Name and Website URL.');
      return;
    }

    setSubmitting(true);
    try {
      let savedJob: Job;
      if (isEditMode && jobId) {
        savedJob = await mockApiService.updateJob({
          id: jobId,
          name: jobName,
          websiteUrl,
          schedule,
          config: {}, // Simplified
          status: JobStatus.ACTIVE, // Assuming active on update
          createdAt: '', // Will be ignored by mock API
          lastRun: '',
          nextRun: '',
          qualityScore: null,
          recordCount: null
        });
      } else {
        savedJob = await mockApiService.createJob({
          name: jobName,
          websiteUrl,
          schedule,
          config: {}, // Simplified
        });
      }

      // Save/Update fields
      for (const field of existingFields) {
        await mockApiService.addOrUpdateDataField({ ...field, jobId: savedJob.id });
      }

      navigate(`/job/${savedJob.id}/data`); // Redirect to data viewer after saving
    } catch (err: any) {
      setFormError(`Failed to save job: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  }, [jobName, websiteUrl, schedule, existingFields, isEditMode, jobId, navigate]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full min-h-[50vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">
        {isEditMode ? 'Edit Scraping Job' : 'Create New Scraping Job'}
      </h1>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md space-y-6">
        {formError && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
            <strong className="font-bold">Error!</strong>
            <span className="block sm:inline ml-2">{formError}</span>
          </div>
        )}

        {/* Job Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="jobName" className="block text-sm font-medium text-gray-700 mb-1">
              Job Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="jobName"
              value={jobName}
              onChange={(e) => setJobName(e.target.value)}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>
          <div>
            <label htmlFor="websiteUrl" className="block text-sm font-medium text-gray-700 mb-1">
              Website URL <span className="text-red-500">*</span>
            </label>
            <div className="flex mt-1">
              <input
                type="url"
                id="websiteUrl"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                className="block w-full border border-gray-300 rounded-l-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="https://www.example.com"
                required
              />
              <Button
                type="button"
                onClick={handleAnalyzeUrl}
                loading={aiAnalyzing}
                disabled={aiAnalyzing || !websiteUrl.startsWith('http')}
                className="rounded-l-none"
              >
                {aiAnalyzing ? 'Analyzing...' : 'Analyze URL'}
              </Button>
            </div>
            {urlSummary && (
              <p className="mt-2 text-sm text-gray-600 bg-gray-50 p-2 rounded-md border border-gray-200">
                <strong>Page Summary:</strong> {urlSummary}
              </p>
            )}
            {urlAnalysisSummary && (
              <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-md text-sm text-blue-800">
                <p className="font-semibold">AI Analysis Summary:</p>
                <p>{urlAnalysisSummary}</p>
                {urlAnalysisEntities.length > 0 && (
                  <p className="mt-1">
                    <strong>Entities:</strong>{' '}
                    {urlAnalysisEntities.map(e => `${e.name} (${e.type})`).join(', ')}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="schedule" className="block text-sm font-medium text-gray-700 mb-1">
            Schedule
          </label>
          <select
            id="schedule"
            value={schedule}
            onChange={(e) => setSchedule(e.target.value)}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="manual">Manual</option>
            <option value="every 24 hours">Every 24 Hours</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="custom">Custom (Cron)</option>
          </select>
        </div>

        {/* Data Fields Configuration */}
        <div className="border-t border-gray-200 pt-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-800">Data Fields to Extract</h2>
            <Button
              type="button"
              onClick={handleSuggestFields}
              loading={aiSuggestingFields}
              disabled={aiSuggestingFields || !urlSummary}
              size="sm"
            >
              {aiSuggestingFields ? 'AI Suggesting...' : 'AI Suggest Fields'}
            </Button>
          </div>
          <p className="text-sm text-gray-600 mb-4">
            Define the data points you want to extract from the website.
            Use the XPath Selector to target specific elements on the page.
          </p>

          <div className="space-y-4">
            {existingFields.length === 0 && <p className="text-gray-500 italic">No fields defined yet.</p>}
            {existingFields.map((field) => (
              <div key={field.id} className="flex flex-col sm:flex-row gap-2 items-center bg-gray-50 p-3 rounded-md border border-gray-200">
                <input
                  type="text"
                  value={field.fieldName}
                  onChange={(e) => handleFieldChange(field.id, 'fieldName', e.target.value)}
                  className="flex-1 border border-gray-300 rounded-md p-2 text-sm"
                  placeholder="Field Name"
                  required
                />
                <select
                  value={field.fieldType}
                  onChange={(e) => handleFieldChange(field.id, 'fieldType', e.target.value as FieldType)}
                  className="w-full sm:w-auto border border-gray-300 rounded-md p-2 text-sm"
                >
                  {Object.values(FieldType).map((type) => (
                    <option key={type} value={type}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={field.xpathSelector}
                  onChange={(e) => handleFieldChange(field.id, 'xpathSelector', e.target.value)}
                  className="flex-grow border border-gray-300 rounded-md p-2 text-sm"
                  placeholder="XPath Selector (e.g., //h1/text())"
                  required
                />
                <Button
                  type="button"
                  onClick={() => handleRemoveField(field.id)}
                  variant="danger"
                  size="sm"
                  className="w-full sm:w-auto"
                >
                  Remove
                </Button>
              </div>
            ))}

            <div className="flex flex-col sm:flex-row gap-2 items-center bg-blue-50 p-3 rounded-md border border-blue-200">
              <input
                type="text"
                value={newFieldName}
                onChange={(e) => setNewFieldName(e.target.value)}
                className="flex-1 border border-blue-300 rounded-md p-2 text-sm"
                placeholder="New Field Name"
              />
              <select
                value={newFieldType}
                onChange={(e) => setNewFieldType(e.target.value as FieldType)}
                className="w-full sm:w-auto border border-blue-300 rounded-md p-2 text-sm"
              >
                {Object.values(FieldType).map((type) => (
                  <option key={type} value={type}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={newXPathSelector}
                onChange={(e) => setNewXPathSelector(e.target.value)}
                className="flex-grow border border-blue-300 rounded-md p-2 text-sm"
                placeholder="XPath Selector"
              />
              <Button
                type="button"
                onClick={handleAddField}
                variant="secondary"
                size="sm"
                className="w-full sm:w-auto"
              >
                Add Field
              </Button>
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end gap-3 mt-6">
          <Button type="button" variant="secondary" onClick={() => navigate('/')} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            {isEditMode ? 'Save Changes' : 'Create Job'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default JobConfiguration;