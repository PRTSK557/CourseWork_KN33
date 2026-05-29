using Application.Common;
using Application.Common.Auth;
using MediatR;

namespace Application.Common.Auth.Commands;

public record RegisterUserCommand(string Email, string Password, string? UserName)
    : IRequest<Result<AuthTokenResponse>>;
