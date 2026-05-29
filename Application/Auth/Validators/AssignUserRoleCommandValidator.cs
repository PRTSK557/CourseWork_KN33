using Application.Common.Auth;
using Application.Common.Auth.Commands;
using FluentValidation;

namespace Application.Auth.Validators;

public class AssignUserRoleCommandValidator : AbstractValidator<AssignUserRoleCommand>
{
    public AssignUserRoleCommandValidator()
    {
        RuleFor(x => x.UserId).NotEmpty();
        RuleFor(x => x.Role)
            .NotEmpty()
            .Must(role => AppRoles.ElevatedRoles.Contains(role))
            .WithMessage($"Role must be '{AppRoles.Admin}' or '{AppRoles.Manager}'.");
    }
}
