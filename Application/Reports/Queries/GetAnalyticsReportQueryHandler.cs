using Application.Common;
using Application.Common.Interfaces.Queries;
using Application.Common.Reports;
using Application.Common.Reports.Queries;
using MediatR;

namespace Application.Reports.Queries;

public class GetAnalyticsReportQueryHandler : IRequestHandler<GetAnalyticsReportQuery, Result<ReportDto>>
{
    private readonly IAnalyticsReportQueries _analyticsReportQueries;

    public GetAnalyticsReportQueryHandler(IAnalyticsReportQueries analyticsReportQueries)
    {
        _analyticsReportQueries = analyticsReportQueries;
    }

    public async Task<Result<ReportDto>> Handle(
        GetAnalyticsReportQuery request,
        CancellationToken cancellationToken)
    {
        var report = await _analyticsReportQueries.BuildReportAsync(
            request.FromUtc,
            request.ToUtc,
            cancellationToken);

        return Result<ReportDto>.Success(report);
    }
}
