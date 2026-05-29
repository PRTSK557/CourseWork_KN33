using Application.Common;
using Application.Common.Models;
using Domain.Enums;
using MediatR;

namespace Application.Common.CarParts.Commands;

public record UpdateCarPartCommand(
    Guid Id,
    string Name,
    string Description,
    string PartNumber,
    decimal Cost,
    PartTrackingStatus TrackingStatus,
    bool RemoveImage = false,
    ImageUpload? Image = null,
    bool GenerateAiSummary = false
) : IRequest<Result>;
