namespace Api.Dtos;

public record RegisterRequest(string Email, string Password, string? UserName);

public record LoginRequest(string Email, string Password);

public record AuthResponse(
    string Token,
    string UserId,
    string UserName,
    IReadOnlyList<string> Roles);

public record AssignUserRoleRequest(string Role);
