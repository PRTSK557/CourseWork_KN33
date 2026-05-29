using Domain.Enums;

namespace Api.Dtos;

public record CreateCarRequest(
    string Make,
    string Model,
    string VinNumber,
    string Color,
    decimal Price,
    DateTime Year
);

public record UpdateCarStatusRequest(
    CarStatus Status
);

public record CarResponse(
    Guid Id,
    string Make,
    string Model,
    string VinNumber,
    string Color,
    decimal Price,
    CarStatus Status,
    DateTime Year,
    string? ImageUrl,
    string? AiSummary,
    DateTime CreatedAt,
    DateTime? UpdatedAt
);

public class UpdateCarForm
{
    public string Make { get; set; } = string.Empty;
    public string Model { get; set; } = string.Empty;
    public string Color { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public bool RemoveImage { get; set; }
    public IFormFile? Image { get; set; }
}