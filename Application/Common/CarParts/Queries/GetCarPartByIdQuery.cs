using Application.Common;
using MediatR;

namespace Application.Common.CarParts.Queries;

public record GetCarPartByIdQuery(Guid Id) : IRequest<Result<CarPartDto>>;
