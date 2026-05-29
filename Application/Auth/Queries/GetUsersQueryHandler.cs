using Application.Common;
using Application.Common.Interfaces.Auth;
using MediatR;

namespace Application.Auth.Queries;

public class GetUsersQueryHandler : IRequestHandler<GetUsersQuery, Result<IEnumerable<UserDto>>>
{
    private readonly IAuthService _authService;

    public GetUsersQueryHandler(IAuthService authService)
    {
        _authService = authService;
    }

    public Task<Result<IEnumerable<UserDto>>> Handle(GetUsersQuery request, CancellationToken cancellationToken)
    {
        return _authService.GetUsersAsync(cancellationToken);
    }
}