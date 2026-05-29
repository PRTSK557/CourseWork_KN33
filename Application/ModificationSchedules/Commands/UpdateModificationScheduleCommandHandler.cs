using Application.Common;
using Application.Common.Interfaces.Repositories;
using Application.Common.ModificationSchedules.Commands;
using Domain.Entities;
using MediatR;

namespace Application.ModificationSchedules.Commands;

public class UpdateModificationScheduleCommandHandler : IRequestHandler<UpdateModificationScheduleCommand, Result>
{
    private readonly IModificationScheduleRepository _scheduleRepository;
    private readonly ICarPartRepository _carPartRepository;

    public UpdateModificationScheduleCommandHandler(
        IModificationScheduleRepository scheduleRepository,
        ICarPartRepository carPartRepository)
    {
        _scheduleRepository = scheduleRepository;
        _carPartRepository = carPartRepository;
    }

    public async Task<Result> Handle(UpdateModificationScheduleCommand request, CancellationToken cancellationToken)
    {
        var schedule = request.CarPartIds is not null
            ? await _scheduleRepository.GetByIdWithCarPartsAsync(request.Id, cancellationToken)
            : await _scheduleRepository.GetByIdAsync(request.Id, cancellationToken);

        if (schedule is null)
        {
            return Result.Failure(
                Error.NotFound("ModificationSchedule.NotFound", $"Schedule with ID {request.Id} not found."));
        }

        schedule.UpdateSchedule(
            request.TaskName,
            request.Description,
            request.Frequency,
            request.NextDueDate);

        if (request.CarPartIds is not null)
        {
            var linkResult = await LinkCarPartsAsync(schedule, schedule.CarId, request.CarPartIds, cancellationToken);
            if (!linkResult.IsSuccess)
            {
                return linkResult;
            }
        }

        await _scheduleRepository.UpdateAsync(schedule, cancellationToken);

        return Result.Success();
    }

    private async Task<Result> LinkCarPartsAsync(
        ModificationSchedule schedule,
        Guid carId,
        IReadOnlyList<Guid> carPartIds,
        CancellationToken cancellationToken)
    {
        if (carPartIds.Count == 0)
        {
            schedule.ReplaceCarParts(Array.Empty<CarPart>());
            return Result.Success();
        }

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

        schedule.ReplaceCarParts(parts);
        return Result.Success();
    }
}
