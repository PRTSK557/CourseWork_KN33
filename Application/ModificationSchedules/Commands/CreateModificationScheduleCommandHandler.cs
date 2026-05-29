using Application.Common;
using Application.Common.Interfaces.Repositories;
using Application.Common.ModificationSchedules.Commands;
using Domain.Entities;
using MediatR;

namespace Application.ModificationSchedules.Commands;

public class CreateModificationScheduleCommandHandler
    : IRequestHandler<CreateModificationScheduleCommand, Result<Guid>>
{
    private readonly IModificationScheduleRepository _scheduleRepository;
    private readonly ICarRepository _carRepository;
    private readonly ICarPartRepository _carPartRepository;

    public CreateModificationScheduleCommandHandler(
        IModificationScheduleRepository scheduleRepository,
        ICarRepository carRepository,
        ICarPartRepository carPartRepository)
    {
        _scheduleRepository = scheduleRepository;
        _carRepository = carRepository;
        _carPartRepository = carPartRepository;
    }

    public async Task<Result<Guid>> Handle(
        CreateModificationScheduleCommand request,
        CancellationToken cancellationToken)
    {
        if (!await _carRepository.ExistsAsync(request.CarId, cancellationToken))
        {
            return Result<Guid>.Failure(
                Error.NotFound("Car.NotFound", $"Car with ID {request.CarId} not found."));
        }

        var schedule = ModificationSchedule.New(
            Guid.NewGuid(),
            request.CarId,
            request.TaskName,
            request.Description,
            request.Frequency,
            request.NextDueDate);

        var carPartIds = request.CarPartIds ?? [];
        if (carPartIds.Count > 0)
        {
            var linkResult = await LinkCarPartsAsync(schedule, request.CarId, carPartIds, cancellationToken);
            if (!linkResult.IsSuccess)
            {
                return Result<Guid>.Failure(linkResult.Error);
            }
        }

        await _scheduleRepository.AddAsync(schedule, cancellationToken);

        return Result<Guid>.Success(schedule.Id);
    }

    private async Task<Result> LinkCarPartsAsync(
        ModificationSchedule schedule,
        Guid carId,
        IReadOnlyList<Guid> carPartIds,
        CancellationToken cancellationToken)
    {
        var parts = await _carPartRepository.GetByIdsAsync(carPartIds, cancellationToken);
        var requestedIds = carPartIds.Distinct().ToList();

        if (parts.Count != requestedIds.Count)
        {
            var missingId = requestedIds.First(id => parts.All(p => p.Id != id));
            return Result.Failure(
                Error.NotFound("CarPart.NotFound", $"Car part with ID {missingId} not found."));
        }

        foreach (var part in parts)
        {
            if (part.CarId != carId)
            {
                return Result.Failure(
                    Error.Validation(
                        "CarPart.CarMismatch",
                        $"Car part {part.Id} does not belong to car {carId}."));
            }
        }

        schedule.AssociateCarParts(parts);
        return Result.Success();
    }
}
