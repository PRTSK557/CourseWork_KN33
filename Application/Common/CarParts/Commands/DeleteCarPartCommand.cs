using Application.Common;
using MediatR;

namespace Application.Common.CarParts.Commands;

public record DeleteCarPartCommand(Guid Id) : IRequest<Result>;
