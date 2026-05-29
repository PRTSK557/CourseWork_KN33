using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations;

public class CarPartConfiguration : IEntityTypeConfiguration<CarPart>
{
    public void Configure(EntityTypeBuilder<CarPart> builder)
    {
        builder.HasKey(p => p.Id);

        builder.Property(p => p.Name)
            .HasMaxLength(200)
            .IsRequired();

        builder.Property(p => p.Description)
            .HasMaxLength(1000);

        builder.Property(p => p.PartNumber)
            .HasMaxLength(100)
            .IsRequired();

        builder.HasIndex(p => p.PartNumber);

        builder.Property(p => p.Cost)
            .HasColumnType("decimal(18,2)");

        builder.Property(p => p.TrackingStatus)
            .HasConversion<string>()
            .HasMaxLength(50)
            .IsRequired();

        builder.Property(p => p.ImageUrl)
            .HasMaxLength(500);

        builder.HasOne(p => p.Car)
            .WithMany()
            .HasForeignKey(p => p.CarId)
            .OnDelete(DeleteBehavior.Cascade);

        // Optional many-to-many: a part may have zero linked schedules (no join rows).
        builder.HasMany(p => p.ModificationSchedules)
            .WithMany(s => s.CarParts)
            .UsingEntity(
                "car_part_modification_schedules",
                l => l.HasOne(typeof(ModificationSchedule)).WithMany().HasForeignKey("modification_schedule_id")
                    .OnDelete(DeleteBehavior.Cascade),
                r => r.HasOne(typeof(CarPart)).WithMany().HasForeignKey("car_part_id")
                    .OnDelete(DeleteBehavior.Cascade),
                j => j.HasKey("car_part_id", "modification_schedule_id"));
    }
}
