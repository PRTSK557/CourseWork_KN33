using Application.Common;
using MediatR;

namespace Application.Common.Auth.Commands;

public record AssignUserRoleCommand(string UserId, string Role) : IRequest<Result>;
