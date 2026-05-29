using Domain.Enums;

namespace Application.Common.Reports;

public record ReportDto(
    DateTime GeneratedAtUtc,
    DateTime? FromUtc,
    DateTime? ToUtc,
    CarSalesReportSection CarSales,
    CarPartsUsageReportSection CarPartsUsage,
    ModificationSchedulesReportSection ModificationSchedules);

public record CarSalesReportSection(
    IReadOnlyList<CarSaleReportItem> Items,
    int TotalSalesCount,
    int CompletedSalesCount,
    decimal TotalCompletedRevenue);

public record CarSaleReportItem(
    Guid SaleId,
    string SaleNumber,
    SaleStatus Status,
    Guid CarId,
    string CarMake,
    string CarModel,
    string VinNumber,
    decimal CarPrice,
    DateTime ScheduledDate,
    DateTime? PurchaseDate,
    Guid CustomerId,
    string CustomerName,
    string CustomerEmail,
    string CustomerPhone);

public record CarPartsUsageReportSection(
    IReadOnlyList<CarPartUsageReportItem> Items,
    int TotalPartsCount,
    decimal TotalPartsCost);

public record CarPartUsageReportItem(
    Guid PartId,
    string PartName,
    string PartNumber,
    decimal UnitCost,
    PartTrackingStatus TrackingStatus,
    Guid CarId,
    string CarMake,
    string CarModel,
    IReadOnlyList<LinkedScheduleInfo> LinkedSchedules,
    string SchedulesFulfilled,
    decimal TotalCost);

public record LinkedScheduleInfo(
    Guid ScheduleId,
    string TaskName,
    bool IsActive);

public record ModificationSchedulesReportSection(
    IReadOnlyList<ModificationScheduleReportItem> Items,
    int ActiveCount,
    int InactiveCount);

public record ModificationScheduleReportItem(
    Guid ScheduleId,
    Guid CarId,
    string CarMake,
    string CarModel,
    string TaskName,
    string Description,
    ModificationFrequency Frequency,
    DateTime NextDueDate,
    bool IsActive,
    IReadOnlyList<string> ComponentsUsed,
    decimal ComponentsTotalCost);
