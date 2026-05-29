using Application.Common;
using Application.Common.Auth;
using Application.Common.Auth.Commands;
using Application.Common.Interfaces.Auth;
using MediatR;

namespace Application.Auth.Commands;

public class RegisterUserCommandHandler : IRequestHandler<RegisterUserCommand, Result<AuthTokenResponse>>
{
    private readonly IAuthService _authService;

    public RegisterUserCommandHandler(IAuthService authService)
    {
        _authService = authService;
    }

    public Task<Result<AuthTokenResponse>> Handle(RegisterUserCommand request, CancellationToken cancellationToken) =>
        _authService.RegisterAsync(request.Email, request.Password, request.UserName, cancellationToken);
}
