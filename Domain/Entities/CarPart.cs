using Domain.Enums;

namespace Domain.Entities;

public class CarPart
{
    public Guid Id { get; private set; }
    public Guid CarId { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public string Description { get; private set; } = string.Empty;
    public string PartNumber { get; private set; } = string.Empty;
    public decimal Cost { get; private set; }
    public PartTrackingStatus TrackingStatus { get; private set; }
    public string? ImageUrl { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public DateTime? UpdatedAt { get; private set; }

    public virtual Car? Car { get; private set; }
    public virtual ICollection<ModificationSchedule> ModificationSchedules { get; private set; } =
        new List<ModificationSchedule>();

    private CarPart() { }

    public static CarPart New(
        Guid id,
        Guid carId,
        string name,
        string description,
        string partNumber,
        decimal cost,
        PartTrackingStatus trackingStatus = PartTrackingStatus.Ordered)
    {
        return new CarPart
        {
            Id = id,
            CarId = carId,
            Name = name,
            Description = description,
            PartNumber = partNumber,
            Cost = cost,
            TrackingStatus = trackingStatus,
            CreatedAt = DateTime.UtcNow
        };
    }

    public void UpdateDetails(
        string name,
        string description,
        string partNumber,
        decimal cost,
        PartTrackingStatus trackingStatus)
    {
        Name = name;
        Description = description;
        PartNumber = partNumber;
        Cost = cost;
        TrackingStatus = trackingStatus;
        UpdatedAt = DateTime.UtcNow;
    }

    public void UpdateTrackingStatus(PartTrackingStatus trackingStatus)
    {
        TrackingStatus = trackingStatus;
        UpdatedAt = DateTime.UtcNow;
    }

    public void SetImageUrl(string? imageUrl)
    {
        ImageUrl = imageUrl;
        UpdatedAt = DateTime.UtcNow;
    }

    public void RemoveImage()
    {
        ImageUrl = null;
        UpdatedAt = DateTime.UtcNow;
    }
}
