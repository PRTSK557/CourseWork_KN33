using System.Globalization;
using System.Text;
using Application.Common.Interfaces.Reports;
using Application.Common.Reports;
using MiniExcelLibs;

namespace Infrastructure.Reports;

public class ReportExportService : IReportExportService
{
    public Task<ReportExportResult> ExportAsync(
        ReportDto report,
        ReportExportFormat format,
        CancellationToken cancellationToken = default)
    {
        return format switch
        {
            ReportExportFormat.Excel => Task.FromResult(ExportExcel(report)),
            ReportExportFormat.Csv => Task.FromResult(ExportCsv(report)),
            _ => throw new ArgumentOutOfRangeException(nameof(format), format, "Unsupported export format.")
        };
    }

    private static ReportExportResult ExportExcel(ReportDto report)
    {
        var sheets = new Dictionary<string, object>
        {
            ["Car Sales"] = report.CarSales.Items.Select(s => new
            {
                s.SaleNumber,
                Status = s.Status.ToString(),
                s.CarMake,
                s.CarModel,
                s.VinNumber,
                s.CarPrice,
                s.ScheduledDate,
                PurchaseDate = s.PurchaseDate,
                s.CustomerName,
                s.CustomerEmail,
                s.CustomerPhone
            }),
            ["Car Parts Usage"] = report.CarPartsUsage.Items.Select(p => new
            {
                p.PartName,
                p.PartNumber,
                p.UnitCost,
                TrackingStatus = p.TrackingStatus.ToString(),
                p.CarMake,
                p.CarModel,
                p.SchedulesFulfilled,
                LinkedScheduleCount = p.LinkedSchedules.Count,
                p.TotalCost
            }),
            ["Modification Schedules"] = report.ModificationSchedules.Items.Select(s => new
            {
                s.TaskName,
                s.Description,
                Frequency = s.Frequency.ToString(),
                s.NextDueDate,
                IsActive = s.IsActive,
                s.CarMake,
                s.CarModel,
                ComponentsUsed = string.Join("; ", s.ComponentsUsed),
                s.ComponentsTotalCost
            }),
            ["Summary"] = new[]
            {
                new
                {
                    report.GeneratedAtUtc,
                    report.FromUtc,
                    report.ToUtc,
                    report.CarSales.TotalSalesCount,
                    report.CarSales.CompletedSalesCount,
                    report.CarSales.TotalCompletedRevenue,
                    report.CarPartsUsage.TotalPartsCount,
                    report.CarPartsUsage.TotalPartsCost,
                    report.ModificationSchedules.ActiveCount,
                    report.ModificationSchedules.InactiveCount
                }
            }
        };

        using var stream = new MemoryStream();
        stream.SaveAs(sheets);
        var timestamp = report.GeneratedAtUtc.ToString("yyyyMMdd-HHmmss", CultureInfo.InvariantCulture);

        return new ReportExportResult(
            stream.ToArray(),
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            $"analytics-report-{timestamp}.xlsx");
    }

    private static ReportExportResult ExportCsv(ReportDto report)
    {
        var builder = new StringBuilder();
        AppendCarSalesCsv(builder, report);
        builder.AppendLine();
        AppendCarPartsCsv(builder, report);
        builder.AppendLine();
        AppendSchedulesCsv(builder, report);

        var timestamp = report.GeneratedAtUtc.ToString("yyyyMMdd-HHmmss", CultureInfo.InvariantCulture);
        var bytes = Encoding.UTF8.GetPreamble().Concat(Encoding.UTF8.GetBytes(builder.ToString())).ToArray();

        return new ReportExportResult(bytes, "text/csv", $"analytics-report-{timestamp}.csv");
    }

    private static void AppendCarSalesCsv(StringBuilder builder, ReportDto report)
    {
        builder.AppendLine("Car Sales Summary");
        builder.AppendLine(
            "SaleNumber,Status,CarMake,CarModel,VinNumber,CarPrice,ScheduledDate,PurchaseDate,CustomerName,CustomerEmail,CustomerPhone");

        foreach (var item in report.CarSales.Items)
        {
            builder.AppendLine(string.Join(',',
                Csv(item.SaleNumber),
                Csv(item.Status.ToString()),
                Csv(item.CarMake),
                Csv(item.CarModel),
                Csv(item.VinNumber),
                item.CarPrice.ToString(CultureInfo.InvariantCulture),
                Csv(item.ScheduledDate),
                Csv(item.PurchaseDate),
                Csv(item.CustomerName),
                Csv(item.CustomerEmail),
                Csv(item.CustomerPhone)));
        }

        builder.AppendLine();
        builder.AppendLine(
            $"Totals,,,,CompletedSales,{report.CarSales.CompletedSalesCount},TotalRevenue,{report.CarSales.TotalCompletedRevenue}");
    }

    private static void AppendCarPartsCsv(StringBuilder builder, ReportDto report)
    {
        builder.AppendLine("Car Parts Usage Summary");
        builder.AppendLine(
            "PartName,PartNumber,UnitCost,TrackingStatus,CarMake,CarModel,SchedulesFulfilled,LinkedScheduleCount,TotalCost");

        foreach (var item in report.CarPartsUsage.Items)
        {
            builder.AppendLine(string.Join(',',
                Csv(item.PartName),
                Csv(item.PartNumber),
                item.UnitCost.ToString(CultureInfo.InvariantCulture),
                Csv(item.TrackingStatus.ToString()),
                Csv(item.CarMake),
                Csv(item.CarModel),
                Csv(item.SchedulesFulfilled),
                item.LinkedSchedules.Count.ToString(CultureInfo.InvariantCulture),
                item.TotalCost.ToString(CultureInfo.InvariantCulture)));
        }

        builder.AppendLine();
        builder.AppendLine(
            $"Totals,,,,,,PartsCount,{report.CarPartsUsage.TotalPartsCount},TotalCost,{report.CarPartsUsage.TotalPartsCost}");
    }

    private static void AppendSchedulesCsv(StringBuilder builder, ReportDto report)
    {
        builder.AppendLine("Modification Schedules Status");
        builder.AppendLine(
            "TaskName,Description,Frequency,NextDueDate,IsActive,CarMake,CarModel,ComponentsUsed,ComponentsTotalCost");

        foreach (var item in report.ModificationSchedules.Items)
        {
            builder.AppendLine(string.Join(',',
                Csv(item.TaskName),
                Csv(item.Description),
                Csv(item.Frequency.ToString()),
                Csv(item.NextDueDate),
                item.IsActive.ToString(),
                Csv(item.CarMake),
                Csv(item.CarModel),
                Csv(string.Join("; ", item.ComponentsUsed)),
                item.ComponentsTotalCost.ToString(CultureInfo.InvariantCulture)));
        }

        builder.AppendLine();
        builder.AppendLine(
            $"Totals,,,,Active,{report.ModificationSchedules.ActiveCount},Inactive,{report.ModificationSchedules.InactiveCount}");
    }

    private static string Csv(string? value) =>
        $"\"{(value ?? string.Empty).Replace("\"", "\"\"", StringComparison.Ordinal)}\"";

    private static string Csv(DateTime value) =>
        Csv(value.ToString("O", CultureInfo.InvariantCulture));

    private static string Csv(DateTime? value) =>
        value.HasValue ? Csv(value.Value) : "\"\"";
}
