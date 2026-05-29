using Application.Common;
using Domain.Enums;
using MediatR;

namespace Application.Common.CarParts.Commands;

public record CreateCarPartCommand(
    Guid CarId,
    string Name,
    string PartNumber,
    decimal Cost,
    PartTrackingStatus TrackingStatus,
    string Description = "",
    bool GenerateAiSummary = false
) : IRequest<Result<Guid>>;
