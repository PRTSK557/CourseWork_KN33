using Application.Common;
using MediatR;

namespace Application.Auth.Queries;

public record UserDto(string Id, string Email, string? UserName, IReadOnlyList<string> Roles);

public record GetUsersQuery : IRequest<Result<IEnumerable<UserDto>>>;