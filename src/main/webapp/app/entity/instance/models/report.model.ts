import dayjs from 'dayjs/esm';

export interface GenerateReportRequest {
  instanceIds: number[];
  reportType?: ReportType;
  variant?: string;
  language?: string;
  startDate?: string;
  endDate?: string;
  parameters?: Record<string, any>;
}

export type ReportType = 'SUMMARY' | 'DETAIL' | 'ANALYTICS' | 'DRILLDOWN';

export type ReportGenerationStatus = 'COMPLETED' | 'PENDING' | 'IN_PROGRESS' | 'FAILED';

export interface ReportDownloadInfo {
  downloadUrl: string;
  fileName: string;
  expiresAt: string;
  fileSizeBytes: number;
}

export interface ReportStatusResponse {
  status: ReportGenerationStatus;
  downloadInfo?: ReportDownloadInfo;
  expiresAt?: dayjs.Dayjs;
  fileSizeBytes?: number;
}

export interface ReportDisplayInfo {
  tooltipKey: string;
  icon: string;
  downloadEnabled: boolean;
}
