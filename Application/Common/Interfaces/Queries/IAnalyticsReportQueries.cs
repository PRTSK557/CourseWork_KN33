using Application.Common.Reports;

namespace Application.Common.Interfaces.Queries;

public interface IAnalyticsReportQueries
{
    Task<ReportDto> BuildReportAsync(
        DateTime? fromUtc = null,
        DateTime? toUtc = null,
        CancellationToken cancellationToken = default);
}
