using Application.Auth.Queries;
using Application.Common.Auth;

namespace Application.Common.Interfaces.Auth;

public interface IAuthService
{
    Task<Common.Result<AuthTokenResponse>> RegisterAsync(
        string email,
        string password,
        string? userName,
        CancellationToken cancellationToken = default);

    Task<Common.Result<AuthTokenResponse>> LoginAsync(
        string email,
        string password,
        CancellationToken cancellationToken = default);

    Task<Common.Result> AssignRoleAsync(
        string userId,
        string role,
        CancellationToken cancellationToken = default);

    Task<Common.Result<IEnumerable<UserDto>>> GetUsersAsync(
        CancellationToken cancellationToken = default);
}