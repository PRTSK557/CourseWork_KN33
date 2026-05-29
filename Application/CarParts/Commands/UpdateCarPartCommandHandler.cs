using Application.Common;
using Application.Common.CarParts.Commands;
using Application.Common.Interfaces.Ai;
using Application.Common.Interfaces.Repositories;
using Application.Common.Interfaces.Storage;
using Application.Common.Storage;
using MediatR;

namespace Application.CarParts.Commands;

public class UpdateCarPartCommandHandler : IRequestHandler<UpdateCarPartCommand, Result>
{
    private readonly ICarPartRepository _repository;
    private readonly ICarRepository _carRepository;
    private readonly IFileStorageService _fileStorage;
    private readonly IAiDescriptionService _aiDescriptionService;

    public UpdateCarPartCommandHandler(
        ICarPartRepository repository,
        ICarRepository carRepository,
        IFileStorageService fileStorage,
        IAiDescriptionService aiDescriptionService)
    {
        _repository = repository;
        _carRepository = carRepository;
        _fileStorage = fileStorage;
        _aiDescriptionService = aiDescriptionService;
    }

    public async Task<Result> Handle(UpdateCarPartCommand request, CancellationToken cancellationToken)
    {
        var part = await _repository.GetByIdAsync(request.Id, cancellationToken);

        if (part is null)
        {
            return Result.Failure(
                Error.NotFound("CarPart.NotFound", $"Car part with ID {request.Id} not found."));
        }

        var imageResult = await ImageUpdateHelper.ApplyImageUpdateAsync(
            part.ImageUrl,
            request.RemoveImage,
            request.Image,
            ImageStorageCategory.CarPart,
            part.Id,
            _fileStorage,
            part.SetImageUrl,
            part.RemoveImage,
            cancellationToken);

        if (!imageResult.IsSuccess)
        {
            return imageResult;
        }

        var description = request.Description;
        if (ShouldGenerateAiSummary(description, request.GenerateAiSummary))
        {
            var car = await _carRepository.GetByIdAsync(part.CarId, cancellationToken);
            var generated = await _aiDescriptionService.GenerateCarPartSummaryAsync(
                new CarPartAiDescriptionContext(
                    request.Name,
                    request.PartNumber,
                    request.TrackingStatus.ToString(),
                    car?.Make,
                    car?.Model),
                cancellationToken);

            if (!string.IsNullOrWhiteSpace(generated))
            {
                description = generated;
            }
        }

        part.UpdateDetails(
            request.Name,
            description,
            request.PartNumber,
            request.Cost,
            request.TrackingStatus);

        await _repository.UpdateAsync(part, cancellationToken);

        return Result.Success();
    }

    private static bool ShouldGenerateAiSummary(string description, bool generateAiSummary) =>
        generateAiSummary || string.IsNullOrWhiteSpace(description);
}
