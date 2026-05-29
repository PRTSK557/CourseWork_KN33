using Application.Common;
using Application.Common.Interfaces.Queries;
using MediatR;

namespace Application.Common.CarParts.Queries;

public class GetCarPartsQueryHandler : IRequestHandler<GetCarPartsQuery, Result<IEnumerable<CarPartDto>>>
{
    private readonly ICarPartQueries _queries;

    public GetCarPartsQueryHandler(ICarPartQueries queries)
    {
        _queries = queries;
    }

    public async Task<Result<IEnumerable<CarPartDto>>> Handle(
        GetCarPartsQuery request,
        CancellationToken cancellationToken)
    {
        var parts = await _queries.GetAllAsync(request.CarId, cancellationToken);
        var dtos = parts.Select(CarPartMapping.ToDto);

        return Result<IEnumerable<CarPartDto>>.Success(dtos);
    }
}
