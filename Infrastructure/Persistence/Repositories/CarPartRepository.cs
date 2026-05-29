using Application.Common.Interfaces.Repositories;
using Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories;

public class CarPartRepository : ICarPartRepository
{
    private readonly ApplicationDbContext _context;

    public CarPartRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<CarPart?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.CarParts
            .FirstOrDefaultAsync(p => p.Id == id, cancellationToken);
    }

    public async Task<IReadOnlyList<CarPart>> GetByIdsAsync(
        IEnumerable<Guid> ids,
        CancellationToken cancellationToken = default)
    {
        var idList = ids.Distinct().ToList();
        if (idList.Count == 0)
        {
            return Array.Empty<CarPart>();
        }

        return await _context.CarParts
            .Where(p => idList.Contains(p.Id))
            .ToListAsync(cancellationToken);
    }

    public async Task AddAsync(CarPart carPart, CancellationToken cancellationToken = default)
    {
        await _context.CarParts.AddAsync(carPart, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task UpdateAsync(CarPart carPart, CancellationToken cancellationToken = default)
    {
        _context.CarParts.Update(carPart);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task DeleteAsync(CarPart carPart, CancellationToken cancellationToken = default)
    {
        _context.CarParts.Remove(carPart);
        await _context.SaveChangesAsync(cancellationToken);
    }
}
