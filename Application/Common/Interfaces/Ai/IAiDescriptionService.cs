namespace Application.Common.Interfaces.Ai;

public interface IAiDescriptionService
{
    Task<string?> GenerateCarSummaryAsync(
        CarAiDescriptionContext context,
        CancellationToken cancellationToken = default);

    Task<string?> GenerateCarPartSummaryAsync(
        CarPartAiDescriptionContext context,
        CancellationToken cancellationToken = default);
}

public record CarAiDescriptionContext(
    string Make,
    string Model,
    DateTime Year,
    string Color,
    decimal Price);

public record CarPartAiDescriptionContext(
    string Name,
    string PartNumber,
    string TrackingStatus,
    string? CarMake,
    string? CarModel);
