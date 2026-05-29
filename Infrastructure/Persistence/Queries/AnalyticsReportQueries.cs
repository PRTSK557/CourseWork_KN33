using Application.Common.Interfaces.Queries;
using Application.Common.Reports;
using Domain.Entities;
using Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Queries;

public class AnalyticsReportQueries : IAnalyticsReportQueries
{
    private readonly ApplicationDbContext _context;

    public AnalyticsReportQueries(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<ReportDto> BuildReportAsync(
        DateTime? fromUtc = null,
        DateTime? toUtc = null,
        CancellationToken cancellationToken = default)
    {
        var carsById = await _context.Cars
            .AsNoTracking()
            .ToDictionaryAsync(c => c.Id, cancellationToken);

        var carSales = await BuildCarSalesSectionAsync(fromUtc, toUtc, cancellationToken);
        var carPartsUsage = await BuildCarPartsUsageSectionAsync(fromUtc, toUtc, carsById, cancellationToken);
        var modificationSchedules = await BuildModificationSchedulesSectionAsync(
            fromUtc,
            toUtc,
            carsById,
            cancellationToken);

        return new ReportDto(
            DateTime.UtcNow,
            fromUtc,
            toUtc,
            carSales,
            carPartsUsage,
            modificationSchedules);
    }

    private async Task<CarSalesReportSection> BuildCarSalesSectionAsync(
        DateTime? fromUtc,
        DateTime? toUtc,
        CancellationToken cancellationToken)
    {
        var query = _context.CarSales
            .AsNoTracking()
            .Include(s => s.Customer)
            .Include(s => s.Car)
            .AsQueryable();

        if (fromUtc.HasValue)
        {
            query = query.Where(s =>
                (s.CompletedAt ?? s.ScheduledDate) >= fromUtc.Value);
        }

        if (toUtc.HasValue)
        {
            query = query.Where(s =>
                (s.CompletedAt ?? s.ScheduledDate) <= toUtc.Value);
        }

        var sales = await query
            .OrderByDescending(s => s.CompletedAt ?? s.ScheduledDate)
            .ToListAsync(cancellationToken);

        var items = sales.Select(MapCarSale).ToList();
        var completed = items.Where(i => i.Status == SaleStatus.Completed).ToList();

        return new CarSalesReportSection(
            items,
            items.Count,
            completed.Count,
            completed.Sum(i => i.CarPrice));
    }

    private async Task<CarPartsUsageReportSection> BuildCarPartsUsageSectionAsync(
        DateTime? fromUtc,
        DateTime? toUtc,
        IReadOnlyDictionary<Guid, Car> carsById,
        CancellationToken cancellationToken)
    {
        var query = _context.CarParts
            .AsNoTracking()
            .Include(p => p.ModificationSchedules)
            .AsQueryable();

        if (fromUtc.HasValue)
        {
            query = query.Where(p => p.CreatedAt >= fromUtc.Value);
        }

        if (toUtc.HasValue)
        {
            query = query.Where(p => p.CreatedAt <= toUtc.Value);
        }

        var parts = await query
            .OrderBy(p => p.Name)
            .ToListAsync(cancellationToken);

        var items = parts
            .Select(p => MapCarPartUsage(p, carsById))
            .ToList();

        return new CarPartsUsageReportSection(
            items,
            items.Count,
            items.Sum(i => i.TotalCost));
    }

    private async Task<ModificationSchedulesReportSection> BuildModificationSchedulesSectionAsync(
        DateTime? fromUtc,
        DateTime? toUtc,
        IReadOnlyDictionary<Guid, Car> carsById,
        CancellationToken cancellationToken)
    {
        var query = _context.ModificationSchedules
            .AsNoTracking()
            .Include(s => s.CarParts)
            .AsQueryable();

        if (fromUtc.HasValue)
        {
            query = query.Where(s => s.NextDueDate >= fromUtc.Value);
        }

        if (toUtc.HasValue)
        {
            query = query.Where(s => s.NextDueDate <= toUtc.Value);
        }

        var schedules = await query
            .OrderBy(s => s.NextDueDate)
            .ToListAsync(cancellationToken);

        var items = schedules
            .Select(s => MapModificationSchedule(s, carsById))
            .ToList();

        return new ModificationSchedulesReportSection(
            items,
            items.Count(i => i.IsActive),
            items.Count(i => !i.IsActive));
    }

    private static CarSaleReportItem MapCarSale(CarSale sale)
    {
        var customer = sale.Customer;
        var customerName = customer is not null
            ? $"{customer.FirstName} {customer.LastName}".Trim()
            : "Unknown";

        return new CarSaleReportItem(
            sale.Id,
            sale.SaleNumber,
            sale.Status,
            sale.CarId,
            sale.Car?.Make ?? "Unknown",
            sale.Car?.Model ?? "Unknown",
            sale.Car?.VinNumber ?? string.Empty,
            sale.Car?.Price ?? 0m,
            sale.ScheduledDate,
            sale.CompletedAt,
            sale.CustomerId,
            customerName,
            customer?.Email ?? string.Empty,
            customer?.PhoneNumber ?? string.Empty);
    }

    private static CarPartUsageReportItem MapCarPartUsage(
        CarPart part,
        IReadOnlyDictionary<Guid, Car> carsById)
    {
        carsById.TryGetValue(part.CarId, out var car);

        var linkedSchedules = part.ModificationSchedules
            .Select(s => new LinkedScheduleInfo(s.Id, s.TaskName, s.IsActive))
            .ToList();

        var schedulesFulfilled = linkedSchedules.Count > 0
            ? string.Join("; ", linkedSchedules.Select(s => s.TaskName))
            : "General inventory / not assigned to a schedule";

        return new CarPartUsageReportItem(
            part.Id,
            part.Name,
            part.PartNumber,
            part.Cost,
            part.TrackingStatus,
            part.CarId,
            car?.Make ?? "Unknown",
            car?.Model ?? "Unknown",
            linkedSchedules,
            schedulesFulfilled,
            part.Cost);
    }

    private static ModificationScheduleReportItem MapModificationSchedule(
        ModificationSchedule schedule,
        IReadOnlyDictionary<Guid, Car> carsById)
    {
        carsById.TryGetValue(schedule.CarId, out var car);
        var components = schedule.CarParts.ToList();

        return new ModificationScheduleReportItem(
            schedule.Id,
            schedule.CarId,
            car?.Make ?? "Unknown",
            car?.Model ?? "Unknown",
            schedule.TaskName,
            schedule.Description,
            schedule.Frequency,
            schedule.NextDueDate,
            schedule.IsActive,
            components.Select(c => c.Name).ToList(),
            components.Sum(c => c.Cost));
    }
}
