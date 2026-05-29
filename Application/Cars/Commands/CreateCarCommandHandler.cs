using Application.Common;
using Application.Common.Cars.Commands;
using Application.Common.Interfaces.Ai;
using Application.Common.Interfaces.Repositories;
using Domain.Entities;
using MediatR;

namespace Application.Common.Cars.Commands;

public class CreateCarCommandHandler : IRequestHandler<CreateCarCommand, Result<Guid>>
{
    private readonly ICarRepository _repository;
    private readonly IAiDescriptionService _aiDescriptionService;

    public CreateCarCommandHandler(
        ICarRepository repository,
        IAiDescriptionService aiDescriptionService)
    {
        _repository = repository;
        _aiDescriptionService = aiDescriptionService;
    }

    public async Task<Result<Guid>> Handle(CreateCarCommand request, CancellationToken cancellationToken)
    {
        var car = Car.New(
            Guid.NewGuid(),
            request.Make,
            request.Model,
            request.VinNumber,
            request.Color,
            request.Price,
            request.Year);

        var summary = await _aiDescriptionService.GenerateCarSummaryAsync(
            new CarAiDescriptionContext(request.Make, request.Model, request.Year, request.Color, request.Price),
            cancellationToken);

        if (!string.IsNullOrWhiteSpace(summary))
        {
            car.SetAiSummary(summary);
        }

        await _repository.AddAsync(car, cancellationToken);

        return Result<Guid>.Success(car.Id);
    }
}
