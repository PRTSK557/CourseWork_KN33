using Application.Common.Auth;
using Application.Common.Interfaces.Reports;
using Application.Common.Reports.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api/reports")]
[Authorize(Policy = AuthPolicies.ManagerOrAdmin)]
public class ReportsController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly IReportExportService _reportExportService;

    public ReportsController(IMediator mediator, IReportExportService reportExportService)
    {
        _mediator = mediator;
        _reportExportService = reportExportService;
    }

    [HttpGet("summary")]
    [ProducesResponseType(typeof(Application.Common.Reports.ReportDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetSummary(
        [FromQuery] DateTime? from,
        [FromQuery] DateTime? to,
        CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(new GetAnalyticsReportQuery(from, to), cancellationToken);

        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return Ok(result.Value);
    }

    [HttpGet("export")]
    [ProducesResponseType(typeof(FileContentResult), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Export(
        [FromQuery] string format = "excel",
        [FromQuery] DateTime? from = null,
        [FromQuery] DateTime? to = null,
        CancellationToken cancellationToken = default)
    {
        if (!TryParseFormat(format, out var exportFormat))
        {
            return BadRequest(new { message = "Format must be 'excel' or 'csv'." });
        }

        var result = await _mediator.Send(new GetAnalyticsReportQuery(from, to), cancellationToken);

        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        var export = await _reportExportService.ExportAsync(
            result.Value!,
            exportFormat,
            cancellationToken);

        return File(export.Content, export.ContentType, export.FileName);
    }

    private static bool TryParseFormat(string format, out ReportExportFormat exportFormat)
    {
        if (string.Equals(format, "csv", StringComparison.OrdinalIgnoreCase))
        {
            exportFormat = ReportExportFormat.Csv;
            return true;
        }

        if (string.Equals(format, "excel", StringComparison.OrdinalIgnoreCase) ||
            string.Equals(format, "xlsx", StringComparison.OrdinalIgnoreCase))
        {
            exportFormat = ReportExportFormat.Excel;
            return true;
        }

        exportFormat = default;
        return false;
    }
}
