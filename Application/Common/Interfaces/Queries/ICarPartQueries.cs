using Domain.Entities;

namespace Application.Common.Interfaces.Queries;

public interface ICarPartQueries
{
    Task<CarPart?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<IEnumerable<CarPart>> GetAllAsync(Guid? carId = null, CancellationToken cancellationToken = default);
}
