using FluentValidation;

namespace Application.Common.CarParts.Commands;

public class CreateCarPartCommandValidator : AbstractValidator<CreateCarPartCommand>
{
    public CreateCarPartCommandValidator()
    {
        RuleFor(x => x.CarId)
            .NotEmpty().WithMessage("Car ID is required");

        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Name is required")
            .MaximumLength(200).WithMessage("Name must not exceed 200 characters");

        RuleFor(x => x.PartNumber)
            .NotEmpty().WithMessage("Part number is required")
            .MaximumLength(100).WithMessage("Part number must not exceed 100 characters");

        RuleFor(x => x.Description)
            .MaximumLength(1000).WithMessage("Description must not exceed 1000 characters");

        RuleFor(x => x.Cost)
            .GreaterThanOrEqualTo(0).WithMessage("Cost cannot be negative");

        RuleFor(x => x.TrackingStatus)
            .IsInEnum().WithMessage("Invalid tracking status");
    }
}
