// types.ts

export enum JobStatus {
  ACTIVE = 'active',
  PAUSED = 'paused',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

export interface Job {
  id: string; // UUID
  name: string;
  websiteUrl: string;
  status: JobStatus;
  createdAt: string; // Timestamp
  lastRun: string | null; // Timestamp
  nextRun: string | null; // Timestamp (cron string example for display)
  schedule: string; // cron string
  config: Record<string, any>; // JSON
  qualityScore: number | null; // Float
  recordCount: number | null; // Integer
}

export enum FieldType {
  TEXT = 'text',
  NUMBER = 'number',
  DATE = 'date',
  URL = 'url',
  EMAIL = 'email',
}

export enum WebsiteType {
  STATIC_HTML = 'Static HTML',
  DYNAMIC_JAVASCRIPT = 'Dynamic JavaScript',
  SINGLE_PAGE_APP = 'Single Page App (SPA)',
}

export interface DataField {
  id: string; // UUID
  jobId: string; // UUID
  fieldName: string;
  fieldType: FieldType;
  xpathSelector: string; // XPath selector for extraction (simplified for prototype)
  extractionRule: Record<string, any>; // JSON (simplified for prototype)
  confidenceScore: number | null; // Float
}

export interface Extraction {
  id: string; // UUID
  jobId: string; // UUID
  timestamp: string; // Timestamp
  rawData: Record<string, any>; // JSON
  cleanedData: Record<string, any>; // JSON
  qualityScore: number; // Float
  status: 'success' | 'partial' | 'failed'; // ENUM
  errorMessage: string | null;
  processingTimeMs: number;
}

export interface ChartDataPoint {
  name: string;
  value: number;
}

export interface ScrapingProgress {
  progress: number; // 0-100
  status: 'initializing' | 'fetching' | 'processing' | 'completed' | 'failed';
}
