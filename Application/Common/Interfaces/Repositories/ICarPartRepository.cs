using Domain.Entities;

namespace Application.Common.Interfaces.Repositories;

public interface ICarPartRepository
{
    Task<CarPart?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<CarPart>> GetByIdsAsync(
        IEnumerable<Guid> ids,
        CancellationToken cancellationToken = default);
    Task AddAsync(CarPart carPart, CancellationToken cancellationToken = default);
    Task UpdateAsync(CarPart carPart, CancellationToken cancellationToken = default);
    Task DeleteAsync(CarPart carPart, CancellationToken cancellationToken = default);
}
