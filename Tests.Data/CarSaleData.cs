using Domain.Entities;
using Domain.Enums;

namespace Tests.Data;

public static class CarSaleData
{
    public static CarSale StandardSale(Guid carId, Guid customerId) => CarSale.New(
        Guid.NewGuid(),
        "SALE-2024-001",
        carId,
        customerId,
        "Sale of Toyota Camry",
        "Standard sale procedure",
        SalePriority.Low,
        DateTime.UtcNow.AddDays(3)
    );

    public static CarSale UrgentSale(Guid carId, Guid customerId) => CarSale.New(
        Guid.NewGuid(),
        "SALE-URGENT-002",
        carId,
        customerId,
        "Urgent Sale",
        "Customer needs car immediately",
        SalePriority.High,
        DateTime.UtcNow.AddDays(1)
    );
}