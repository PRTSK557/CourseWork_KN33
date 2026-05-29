using Application.Common.Interfaces.Queries;
using Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Queries;

public class CarPartQueries : ICarPartQueries
{
    private readonly ApplicationDbContext _context;

    public CarPartQueries(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<CarPart?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.CarParts
            .AsNoTracking()
            .Include(p => p.ModificationSchedules)
            .FirstOrDefaultAsync(p => p.Id == id, cancellationToken);
    }

    public async Task<IEnumerable<CarPart>> GetAllAsync(
        Guid? carId = null,
        CancellationToken cancellationToken = default)
    {
        var query = _context.CarParts
            .AsNoTracking()
            .Include(p => p.ModificationSchedules)
            .AsQueryable();

        if (carId.HasValue)
        {
            query = query.Where(p => p.CarId == carId.Value);
        }

        return await query.ToListAsync(cancellationToken);
    }
}
