import apiClient from './apiClient';
import type { ReportDto } from '../types/report';

export async function fetchAnalyticsSummary(
  from?: string,
  to?: string
): Promise<ReportDto> {
  const { data } = await apiClient.get<ReportDto>('/reports/summary', {
    params: { from, to },
  });
  return data;
}

export async function downloadAnalyticsExport(
  format: 'excel' | 'csv',
  from?: string,
  to?: string
): Promise<void> {
  const { data, headers } = await apiClient.get<Blob>('/reports/export', {
    params: { format, from, to },
    responseType: 'blob',
  });

  const contentType =
    (headers['content-type'] as string | undefined) ??
    (format === 'excel'
      ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      : 'text/csv');

  const disposition = headers['content-disposition'] as string | undefined;
  const fileNameMatch = disposition?.match(/filename="?([^"]+)"?/i);
  const fileName =
    fileNameMatch?.[1] ??
    `analytics-report.${format === 'excel' ? 'xlsx' : 'csv'}`;

  const blob = new Blob([data], { type: contentType });
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.URL.revokeObjectURL(url);
}
