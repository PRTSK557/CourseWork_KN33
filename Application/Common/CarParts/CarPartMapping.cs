using Domain.Entities;

namespace Application.Common.CarParts;

internal static class CarPartMapping
{
    public static CarPartDto ToDto(CarPart part) =>
        new(
            part.Id,
            part.CarId,
            part.Name,
            part.Description,
            part.PartNumber,
            part.Cost,
            part.TrackingStatus,
            part.ImageUrl,
            part.CreatedAt,
            part.UpdatedAt,
            part.ModificationSchedules.Select(s => s.Id).ToList());
}
