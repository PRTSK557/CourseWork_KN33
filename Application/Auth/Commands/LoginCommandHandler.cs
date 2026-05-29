using Application.Common;
using Application.Common.Auth;
using Application.Common.Auth.Commands;
using Application.Common.Interfaces.Auth;
using MediatR;

namespace Application.Auth.Commands;

public class LoginCommandHandler : IRequestHandler<LoginCommand, Result<AuthTokenResponse>>
{
    private readonly IAuthService _authService;

    public LoginCommandHandler(IAuthService authService)
    {
        _authService = authService;
    }

    public Task<Result<AuthTokenResponse>> Handle(LoginCommand request, CancellationToken cancellationToken) =>
        _authService.LoginAsync(request.Email, request.Password, cancellationToken);
}
