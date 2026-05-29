namespace Application.Common.Auth;

public record AuthTokenResponse(
    string Token,
    string UserId,
    string UserName,
    IReadOnlyList<string> Roles);
