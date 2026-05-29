using Application.Common.Interfaces.Queries;
using Domain.Entities; //
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Queries;

public class CarSaleQueries : ICarSaleQueries
{
    private readonly ApplicationDbContext _context;

    public CarSaleQueries(ApplicationDbContext context)
    {
        _context = context; //
    }

    // Use Domain.Entities.CarSale explicitly to avoid "cannot convert" errors
    public async Task<Domain.Entities.CarSale?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.CarSales
            .Include(s => s.Customer) // Load Customer to fix "Prospect" issue
            .Include(s => s.Car)      // Load Car to fix "Definition missing" error
            .AsNoTracking()
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken); //
    }

    public async Task<IEnumerable<Domain.Entities.CarSale>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        return await _context.CarSales
            .Include(s => s.Customer)
            .Include(s => s.Car)
            .AsNoTracking()
            .OrderByDescending(s => s.CreatedAt) //
            .ToListAsync(cancellationToken); //
    }

    public async Task<IEnumerable<Domain.Entities.CarSale>> GetByCarIdAsync(Guid carId, CancellationToken cancellationToken = default)
    {
        return await _context.CarSales
            .Include(s => s.Customer)
            .AsNoTracking()
            .Where(s => s.CarId == carId) //
            .ToListAsync(cancellationToken);
    }
}