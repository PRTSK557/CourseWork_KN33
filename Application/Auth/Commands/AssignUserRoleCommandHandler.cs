using Application.Common;
using Application.Common.Auth.Commands;
using Application.Common.Interfaces.Auth;
using MediatR;

namespace Application.Auth.Commands;

public class AssignUserRoleCommandHandler : IRequestHandler<AssignUserRoleCommand, Result>
{
    private readonly IAuthService _authService;

    public AssignUserRoleCommandHandler(IAuthService authService)
    {
        _authService = authService;
    }

    public Task<Result> Handle(AssignUserRoleCommand request, CancellationToken cancellationToken) =>
        _authService.AssignRoleAsync(request.UserId, request.Role, cancellationToken);
}
