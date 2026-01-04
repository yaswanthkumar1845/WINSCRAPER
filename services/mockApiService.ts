// services/mockApiService.ts
import { Job, JobStatus, DataField, Extraction, FieldType, ChartDataPoint } from '../types';

const mockJobs: Job[] = [
  {
    id: 'job-1',
    name: 'E-commerce Product Scrape',
    websiteUrl: 'https://www.example.com/shop/products',
    status: JobStatus.ACTIVE,
    createdAt: new Date().toISOString(),
    lastRun: new Date(Date.now() - 3600000).toISOString(),
    nextRun: new Date(Date.now() + 86400000).toISOString(),
    schedule: 'every 24 hours',
    config: { category: 'Electronics', priceRange: 'high' },
    qualityScore: 0.95,
    recordCount: 1250,
  },
  {
    id: 'job-2',
    name: 'News Article Sentiment',
    websiteUrl: 'https://www.news.org/latest',
    status: JobStatus.PAUSED,
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    lastRun: new Date(Date.now() - 86400000 * 2).toISOString(),
    nextRun: null,
    schedule: 'manual',
    config: { keywords: ['AI', 'technology'] },
    qualityScore: 0.88,
    recordCount: 340,
  },
  {
    id: 'job-3',
    name: 'Real Estate Listings',
    websiteUrl: 'https://www.propertyfinder.com/listings',
    status: JobStatus.COMPLETED,
    createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
    lastRun: new Date(Date.now() - 86400000 * 3).toISOString(),
    nextRun: null,
    schedule: 'weekly',
    config: { location: 'Downtown', propertyType: 'apartment' },
    qualityScore: 0.92,
    recordCount: 780,
  },
  {
    id: 'job-4',
    name: 'Job Market Trends',
    websiteUrl: 'https://www.jobportal.com/data-jobs',
    status: JobStatus.FAILED,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    lastRun: new Date(Date.now() - 86400000).toISOString(),
    nextRun: null,
    schedule: 'monthly',
    config: { skill: 'React', seniority: 'senior' },
    qualityScore: 0.60,
    recordCount: 50,
  },
];

const mockExtractions: Extraction[] = [
  {
    id: 'ext-1-1', jobId: 'job-1', timestamp: new Date().toISOString(),
    rawData: { name: 'Product A', price: '$100', rating: '4.5' },
    cleanedData: { productName: 'Product A', priceUsd: 100, averageRating: 4.5 },
    qualityScore: 0.98, status: 'success', errorMessage: null, processingTimeMs: 1200
  },
  {
    id: 'ext-1-2', jobId: 'job-1', timestamp: new Date(Date.now() - 3600000).toISOString(),
    rawData: { name: 'Product B', price: '$50', rating: '3.8' },
    cleanedData: { productName: 'Product B', priceUsd: 50, averageRating: 3.8 },
    qualityScore: 0.92, status: 'success', errorMessage: null, processingTimeMs: 1500
  },
  {
    id: 'ext-2-1', jobId: 'job-2', timestamp: new Date(Date.now() - 86400000).toISOString(),
    rawData: { headline: 'AI Breakthrough', author: 'John Doe' },
    cleanedData: { title: 'AI Breakthrough', authorName: 'John Doe', sentiment: 'positive' },
    qualityScore: 0.85, status: 'success', errorMessage: null, processingTimeMs: 2000
  },
];

const mockDataFields: DataField[] = [
  {
    id: 'df-1-1', jobId: 'job-1', fieldName: 'Product Name', fieldType: FieldType.TEXT,
    xpathSelector: '//h1[@class="product-title"]', extractionRule: {}, confidenceScore: 0.98
  },
  {
    id: 'df-1-2', jobId: 'job-1', fieldName: 'Price', fieldType: FieldType.NUMBER,
    xpathSelector: '//span[@class="product-price"]', extractionRule: {}, confidenceScore: 0.95
  },
  {
    id: 'df-1-3', jobId: 'job-1', fieldName: 'Rating', fieldType: FieldType.NUMBER,
    xpathSelector: '//div[@class="product-rating"]', extractionRule: {}, confidenceScore: 0.90
  },
  {
    id: 'df-2-1', jobId: 'job-2', fieldName: 'Headline', fieldType: FieldType.TEXT,
    xpathSelector: '//h2[@class="article-headline"]', extractionRule: {}, confidenceScore: 0.92
  },
  {
    id: 'df-2-2', jobId: 'job-2', fieldName: 'Author', fieldType: FieldType.TEXT,
    xpathSelector: '//span[@class="article-author"]', extractionRule: {}, confidenceScore: 0.88
  },
];

const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

export const mockApiService = {
  getJobs: async (): Promise<Job[]> => {
    await delay(500);
    return mockJobs;
  },

  getJobDetails: async (jobId: string): Promise<Job | undefined> => {
    await delay(300);
    return mockJobs.find(job => job.id === jobId);
  },

  createJob: async (newJob: Partial<Job>): Promise<Job> => {
    await delay(700);
    // Ensure all required properties of 'Job' are explicitly defined.
    // 'name' and 'websiteUrl' are guaranteed by the JobConfiguration form.
    const job: Job = {
      id: `job-${mockJobs.length + 1}`,
      name: newJob.name!, // Use non-null assertion as name is required and passed from UI
      websiteUrl: newJob.websiteUrl!, // Use non-null assertion as websiteUrl is required and passed from UI
      status: newJob.status || JobStatus.ACTIVE, // Default to ACTIVE if not provided
      createdAt: newJob.createdAt || new Date().toISOString(), // Use provided or generate current timestamp
      lastRun: newJob.lastRun !== undefined ? newJob.lastRun : null, // Use provided or default to null
      nextRun: newJob.nextRun !== undefined ? newJob.nextRun : new Date(Date.now() + 86400000).toISOString(), // Use provided or default to next day
      schedule: newJob.schedule || 'manual', // Default to 'manual' if not provided
      config: newJob.config || {}, // Default to empty object if not provided
      qualityScore: newJob.qualityScore !== undefined ? newJob.qualityScore : null, // Use provided or default to null
      recordCount: newJob.recordCount !== undefined ? newJob.recordCount : null, // Use provided or default to null
    };
    mockJobs.push(job);
    return job;
  },

  updateJob: async (updatedJob: Job): Promise<Job> => {
    await delay(500);
    const index = mockJobs.findIndex(job => job.id === updatedJob.id);
    if (index !== -1) {
      mockJobs[index] = { ...mockJobs[index], ...updatedJob };
      return mockJobs[index];
    }
    throw new Error('Job not found');
  },

  deleteJob: async (jobId: string): Promise<void> => {
    await delay(300);
    const index = mockJobs.findIndex(job => job.id === jobId);
    if (index !== -1) {
      mockJobs.splice(index, 1);
      return;
    }
    throw new Error('Job not found');
  },

  startJob: async (jobId: string): Promise<Job> => {
    await delay(1500); // Simulate processing
    const job = mockJobs.find(j => j.id === jobId);
    if (job) {
      job.status = JobStatus.ACTIVE;
      job.lastRun = new Date().toISOString();
      job.recordCount = (job.recordCount || 0) + Math.floor(Math.random() * 50) + 10;
      job.qualityScore = parseFloat((Math.random() * (0.99 - 0.8) + 0.8).toFixed(2));
      mockExtractions.push({
        id: `ext-${jobId}-${mockExtractions.length + 1}`,
        jobId: jobId,
        timestamp: new Date().toISOString(),
        rawData: { 'simulated_data_point': 'value' },
        cleanedData: { 'simulated_data_point_cleaned': 'value_cleaned' },
        qualityScore: job.qualityScore,
        status: Math.random() > 0.1 ? 'success' : 'failed',
        errorMessage: Math.random() > 0.1 ? null : 'Simulated network error',
        processingTimeMs: Math.floor(Math.random() * 5000) + 1000,
      });
      return { ...job }; // Return a copy
    }
    throw new Error('Job not found');
  },

  stopJob: async (jobId: string): Promise<Job> => {
    await delay(500);
    const job = mockJobs.find(j => j.id === jobId);
    if (job) {
      job.status = JobStatus.PAUSED;
      return { ...job };
    }
    throw new Error('Job not found');
  },

  getDataFieldsForJob: async (jobId: string): Promise<DataField[]> => {
    await delay(300);
    return mockDataFields.filter(df => df.jobId === jobId);
  },

  addOrUpdateDataField: async (dataField: DataField): Promise<DataField> => {
    await delay(400);
    const existingIndex = mockDataFields.findIndex(df => df.id === dataField.id);
    if (existingIndex !== -1) {
      mockDataFields[existingIndex] = { ...mockDataFields[existingIndex], ...dataField };
      return mockDataFields[existingIndex];
    } else {
      const newField: DataField = {
        id: `df-${dataField.jobId}-${mockDataFields.length + 1}`,
        ...dataField,
        confidenceScore: dataField.confidenceScore || 0.8,
        extractionRule: dataField.extractionRule || {},
      };
      mockDataFields.push(newField);
      return newField;
    }
  },

  deleteDataField: async (fieldId: string): Promise<void> => {
    await delay(200);
    const index = mockDataFields.findIndex(df => df.id === fieldId);
    if (index !== -1) {
      mockDataFields.splice(index, 1);
      return;
    }
    throw new Error('Data field not found');
  },

  getExtractionsForJob: async (jobId: string): Promise<Extraction[]> => {
    await delay(400);
    return mockExtractions.filter(ext => ext.jobId === jobId);
  },

  getExtractionMetrics: async (): Promise<{
    successRate: number;
    failureRate: number;
    avgProcessingTime: number;
    dataVolume: number;
    qualityScores: ChartDataPoint[];
    extractionTrends: ChartDataPoint[];
  }> => {
    await delay(600);
    const totalExtractions = mockExtractions.length;
    const successful = mockExtractions.filter(e => e.status === 'success').length;
    const failed = mockExtractions.filter(e => e.status === 'failed').length;

    const successRate = totalExtractions > 0 ? (successful / totalExtractions) * 100 : 0;
    const failureRate = totalExtractions > 0 ? (failed / totalExtractions) * 100 : 0;
    const avgProcessingTime =
      totalExtractions > 0
        ? mockExtractions.reduce((sum, e) => sum + e.processingTimeMs, 0) / totalExtractions
        : 0;
    const dataVolume = mockExtractions.reduce((sum, e) => sum + Object.keys(e.cleanedData).length, 0); // Simplified data volume

    const qualityScores = [
      { name: 'Excellent (>0.9)', value: Math.floor(Math.random() * 50) + 20 },
      { name: 'Good (0.8-0.9)', value: Math.floor(Math.random() * 40) + 15 },
      { name: 'Fair (<0.8)', value: Math.floor(Math.random() * 20) + 5 },
    ];

    const extractionTrends = Array.from({ length: 7 }).map((_, i) => ({
      name: `Day ${i + 1}`,
      value: Math.floor(Math.random() * 200) + 50,
    }));

    return {
      successRate: parseFloat(successRate.toFixed(2)),
      failureRate: parseFloat(failureRate.toFixed(2)),
      avgProcessingTime: parseFloat(avgProcessingTime.toFixed(2)),
      dataVolume,
      qualityScores,
      extractionTrends,
    };
  },
};