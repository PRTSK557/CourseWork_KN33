using Application.Common;
using Application.Common.Interfaces.Queries;
using MediatR;

namespace Application.Common.CarParts.Queries;

public class GetCarPartByIdQueryHandler : IRequestHandler<GetCarPartByIdQuery, Result<CarPartDto>>
{
    private readonly ICarPartQueries _queries;

    public GetCarPartByIdQueryHandler(ICarPartQueries queries)
    {
        _queries = queries;
    }

    public async Task<Result<CarPartDto>> Handle(GetCarPartByIdQuery request, CancellationToken cancellationToken)
    {
        var part = await _queries.GetByIdAsync(request.Id, cancellationToken);

        if (part is null)
        {
            return Result<CarPartDto>.Failure(
                Error.NotFound("CarPart.NotFound", $"Car part with ID {request.Id} not found."));
        }

        return Result<CarPartDto>.Success(CarPartMapping.ToDto(part));
    }
}
