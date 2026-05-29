using Application.Common;
using MediatR;

namespace Application.Common.Reports.Queries;

public record GetAnalyticsReportQuery(DateTime? FromUtc = null, DateTime? ToUtc = null)
    : IRequest<Result<ReportDto>>;
