using Domain.Enums;

namespace Api.Dtos;

public record CreateCarPartRequest(
    Guid CarId,
    string Name,
    string PartNumber,
    decimal Cost,
    PartTrackingStatus TrackingStatus,
    string Description = "",
    bool GenerateAiSummary = false
);

public class UpdateCarPartForm
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string PartNumber { get; set; } = string.Empty;
    public decimal Cost { get; set; }
    public PartTrackingStatus TrackingStatus { get; set; }
    public bool RemoveImage { get; set; }
    public bool GenerateAiSummary { get; set; }
    public IFormFile? Image { get; set; }
}

public record CarPartResponse(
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
    IReadOnlyList<Guid> ModificationScheduleIds
);
