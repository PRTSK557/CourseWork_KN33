using Application.Common;
using MediatR;

namespace Application.Common.CarParts.Queries;

public record GetCarPartsQuery(Guid? CarId = null) : IRequest<Result<IEnumerable<CarPartDto>>>;
