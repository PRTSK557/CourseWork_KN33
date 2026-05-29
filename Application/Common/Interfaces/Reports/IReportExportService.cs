using Application.Common.Reports;

namespace Application.Common.Interfaces.Reports;

public interface IReportExportService
{
    Task<ReportExportResult> ExportAsync(
        ReportDto report,
        ReportExportFormat format,
        CancellationToken cancellationToken = default);
}

public enum ReportExportFormat
{
    Csv,
    Excel
}

public record ReportExportResult(
    byte[] Content,
    string ContentType,
    string FileName);
