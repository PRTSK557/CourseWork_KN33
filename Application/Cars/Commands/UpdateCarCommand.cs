using Application.Common;
using Application.Common.Models;
using MediatR;

namespace Application.Common.Cars.Commands;

public record UpdateCarCommand(
    Guid Id,
    string Make,
    string Model,
    string Color,
    decimal Price,
    bool RemoveImage = false,
    ImageUpload? Image = null
) : IRequest<Result>;