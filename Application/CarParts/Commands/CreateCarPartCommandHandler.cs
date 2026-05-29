using Application.Common;
using Application.Common.CarParts.Commands;
using Application.Common.Interfaces.Ai;
using Application.Common.Interfaces.Repositories;
using Domain.Entities;
using MediatR;

namespace Application.CarParts.Commands;

public class CreateCarPartCommandHandler : IRequestHandler<CreateCarPartCommand, Result<Guid>>
{
    private readonly ICarPartRepository _carPartRepository;
    private readonly ICarRepository _carRepository;
    private readonly IAiDescriptionService _aiDescriptionService;

    public CreateCarPartCommandHandler(
        ICarPartRepository carPartRepository,
        ICarRepository carRepository,
        IAiDescriptionService aiDescriptionService)
    {
        _carPartRepository = carPartRepository;
        _carRepository = carRepository;
        _aiDescriptionService = aiDescriptionService;
    }

    public async Task<Result<Guid>> Handle(CreateCarPartCommand request, CancellationToken cancellationToken)
    {
        var car = await _carRepository.GetByIdAsync(request.CarId, cancellationToken);
        if (car is null)
        {
            return Result<Guid>.Failure(
                Error.NotFound("Car.NotFound", $"Car with ID {request.CarId} not found."));
        }

        var description = request.Description;
        if (ShouldGenerateAiSummary(description, request.GenerateAiSummary))
        {
            var generated = await _aiDescriptionService.GenerateCarPartSummaryAsync(
                new CarPartAiDescriptionContext(
                    request.Name,
                    request.PartNumber,
                    request.TrackingStatus.ToString(),
                    car.Make,
                    car.Model),
                cancellationToken);

            if (!string.IsNullOrWhiteSpace(generated))
            {
                description = generated;
            }
        }

        var carPart = CarPart.New(
            Guid.NewGuid(),
            request.CarId,
            request.Name,
            description,
            request.PartNumber,
            request.Cost,
            request.TrackingStatus);

        await _carPartRepository.AddAsync(carPart, cancellationToken);

        return Result<Guid>.Success(carPart.Id);
    }

    private static bool ShouldGenerateAiSummary(string description, bool generateAiSummary) =>
        generateAiSummary || string.IsNullOrWhiteSpace(description);
}
