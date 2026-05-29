using Domain.Enums;

namespace Application.Common.CarParts;

public record CarPartDto(
    Guid Id,
    Guid CarId,
    string Name,
    string Description,
    string PartNumber,
    decimal Cost,
    PartTrackingStatus TrackingStatus,
    string? ImageUrl,
    DateTime CreatedAt,
    DateTime? UpdatedAt,
    IReadOnlyList<Guid> ModificationScheduleIds);
