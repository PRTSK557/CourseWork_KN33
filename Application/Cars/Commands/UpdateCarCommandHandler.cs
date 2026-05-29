using Application.Common;
using Application.Common.Cars.Commands;
using Application.Common.Interfaces.Ai;
using Application.Common.Interfaces.Repositories;
using Application.Common.Interfaces.Storage;
using Application.Common.Storage;
using MediatR;

namespace Application.Cars.Commands;

public class UpdateCarCommandHandler : IRequestHandler<UpdateCarCommand, Result>
{
    private readonly ICarRepository _repository;
    private readonly IFileStorageService _fileStorage;
    private readonly IAiDescriptionService _aiDescriptionService;

    public UpdateCarCommandHandler(
        ICarRepository repository,
        IFileStorageService fileStorage,
        IAiDescriptionService aiDescriptionService)
    {
        _repository = repository;
        _fileStorage = fileStorage;
        _aiDescriptionService = aiDescriptionService;
    }

    public async Task<Result> Handle(UpdateCarCommand request, CancellationToken cancellationToken)
    {
        var car = await _repository.GetByIdAsync(request.Id, cancellationToken);

        if (car is null)
        {
            return Result.Failure(Error.NotFound("Car.NotFound", $"Car with ID {request.Id} not found."));
        }

        var imageResult = await ImageUpdateHelper.ApplyImageUpdateAsync(
            car.ImageUrl,
            request.RemoveImage,
            request.Image,
            ImageStorageCategory.Car,
            car.Id,
            _fileStorage,
            car.SetImageUrl,
            car.RemoveImage,
            cancellationToken);

        if (!imageResult.IsSuccess)
        {
            return imageResult;
        }

        car.UpdateDetails(request.Make, request.Model, request.Color, request.Price);

        var summary = await _aiDescriptionService.GenerateCarSummaryAsync(
            new CarAiDescriptionContext(request.Make, request.Model, car.Year, request.Color, request.Price),
            cancellationToken);

        if (!string.IsNullOrWhiteSpace(summary))
        {
            car.SetAiSummary(summary);
        }

        await _repository.UpdateAsync(car, cancellationToken);

        return Result.Success();
    }
}
