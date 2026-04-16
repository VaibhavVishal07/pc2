// Global type definitions for PixelCompare

export interface ImageData {
  data: Buffer;
  width: number;
  height: number;
}

export interface NormalizedImages {
  design: ImageData;
  screenshot: ImageData;
  width: number;
  height: number;
}

export interface DiffResult {
  diffBuffer: Buffer;
  mismatchPixels: number;
  totalPixels: number;
  mismatchPercentage: number;
  accuracy: number;
}

export interface DiffRegion {
  x: number;
  y: number;
  width: number;
  height: number;
  pixelCount: number;
}

export type IssueType = 'spacing' | 'alignment' | 'color' | 'size';
export type IssueSeverity = 'low' | 'medium' | 'high';

export interface Issue {
  type: IssueType;
  message: string;
  severity: IssueSeverity;
  region?: DiffRegion;
}

export interface ComparisonResult {
  accuracy: number;
  mismatchPercentage: number;
  mismatchPixels: number;
  totalPixels: number;
  diffImage: string;
  overlayImage: string;
  issues: Issue[];
}

export interface ComparisonRequest {
  design: string; // Base64 data URL
  screenshot: string; // Base64 data URL
}

export interface ComparisonError {
  error: string;
  details?: string;
}
