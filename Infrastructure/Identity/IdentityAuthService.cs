using Application.Auth.Queries;
using Application.Common;
using Application.Common.Auth;
using Application.Common.Interfaces.Auth;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Identity;

public class IdentityAuthService : IAuthService
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly IJwtTokenService _jwtTokenService;

    public IdentityAuthService(UserManager<ApplicationUser> userManager, IJwtTokenService jwtTokenService)
    {
        _userManager = userManager;
        _jwtTokenService = jwtTokenService;
    }

    public async Task<Result<AuthTokenResponse>> RegisterAsync(
        string email,
        string password,
        string? userName,
        CancellationToken cancellationToken = default)
    {
        var user = new ApplicationUser
        {
            Email = email,
            UserName = string.IsNullOrWhiteSpace(userName) ? email : userName,
            EmailConfirmed = true
        };

        var createResult = await _userManager.CreateAsync(user, password);
        if (!createResult.Succeeded)
        {
            var description = string.Join("; ", createResult.Errors.Select(e => e.Description));
            return Result<AuthTokenResponse>.Failure(Error.Validation("Auth.RegistrationFailed", description));
        }

        var roles = await _userManager.GetRolesAsync(user);
        return Result<AuthTokenResponse>.Success(_jwtTokenService.CreateToken(user, roles));
    }

    public async Task<Result<AuthTokenResponse>> LoginAsync(
        string email,
        string password,
        CancellationToken cancellationToken = default)
    {
        var user = await _userManager.FindByEmailAsync(email);
        if (user is null)
        {
            return Result<AuthTokenResponse>.Failure(
                Error.Validation("Auth.InvalidCredentials", "Invalid email or password."));
        }

        if (!await _userManager.CheckPasswordAsync(user, password))
        {
            return Result<AuthTokenResponse>.Failure(
                Error.Validation("Auth.InvalidCredentials", "Invalid email or password."));
        }

        var roles = await _userManager.GetRolesAsync(user);
        return Result<AuthTokenResponse>.Success(_jwtTokenService.CreateToken(user, roles));
    }

    public async Task<Result> AssignRoleAsync(
        string userId,
        string role,
        CancellationToken cancellationToken = default)
    {
        if (!AppRoles.ElevatedRoles.Contains(role))
        {
            return Result.Failure(
                Error.Validation("Auth.InvalidRole", $"Role must be '{AppRoles.Admin}' or '{AppRoles.Manager}'."));
        }

        var user = await _userManager.FindByIdAsync(userId);
        if (user is null)
        {
            return Result.Failure(Error.NotFound("Auth.UserNotFound", $"User with ID {userId} not found."));
        }

        var currentRoles = await _userManager.GetRolesAsync(user);
        var rolesToRemove = currentRoles.Where(r => AppRoles.ElevatedRoles.Contains(r)).ToList();

        if (rolesToRemove.Count > 0)
        {
            var removeResult = await _userManager.RemoveFromRolesAsync(user, rolesToRemove);
            if (!removeResult.Succeeded)
            {
                var description = string.Join("; ", removeResult.Errors.Select(e => e.Description));
                return Result.Failure(Error.Failure("Auth.RoleUpdateFailed", description));
            }
        }

        var addResult = await _userManager.AddToRoleAsync(user, role);
        if (!addResult.Succeeded)
        {
            var description = string.Join("; ", addResult.Errors.Select(e => e.Description));
            return Result.Failure(Error.Failure("Auth.RoleUpdateFailed", description));
        }

        return Result.Success();
    }

    public async Task<Result<IEnumerable<UserDto>>> GetUsersAsync(CancellationToken cancellationToken = default)
    {
        var users = await _userManager.Users.ToListAsync(cancellationToken);
        var userDtos = new List<UserDto>();

        foreach (var user in users)
        {
            var roles = await _userManager.GetRolesAsync(user);

            userDtos.Add(new UserDto(
                user.Id,
                user.Email ?? string.Empty,
                user.UserName,
                roles.ToList()
            ));
        }

        return Result<IEnumerable<UserDto>>.Success(userDtos);
    }
}