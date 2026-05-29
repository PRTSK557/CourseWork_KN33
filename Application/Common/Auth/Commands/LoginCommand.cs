using Application.Common;
using Application.Common.Auth;
using MediatR;

namespace Application.Common.Auth.Commands;

public record LoginCommand(string Email, string Password) : IRequest<Result<AuthTokenResponse>>;
