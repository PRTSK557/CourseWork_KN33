using Application.Common;
using Application.Common.CarParts.Commands;
using Application.Common.Interfaces.Repositories;
using MediatR;

namespace Application.CarParts.Commands;

public class DeleteCarPartCommandHandler : IRequestHandler<DeleteCarPartCommand, Result>
{
    private readonly ICarPartRepository _repository;

    public DeleteCarPartCommandHandler(ICarPartRepository repository)
    {
        _repository = repository;
    }

    public async Task<Result> Handle(DeleteCarPartCommand request, CancellationToken cancellationToken)
    {
        var part = await _repository.GetByIdAsync(request.Id, cancellationToken);

        if (part is null)
        {
            return Result.Failure(
                Error.NotFound("CarPart.NotFound", $"Car part with ID {request.Id} not found."));
        }

        await _repository.DeleteAsync(part, cancellationToken);

        return Result.Success();
    }
}
