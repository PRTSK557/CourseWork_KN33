namespace Application.Common.Auth;

public static class AppRoles
{
    public const string Admin = "Admin";
    public const string Manager = "Manager";

    public static readonly IReadOnlySet<string> ElevatedRoles = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
    {
        Admin,
        Manager
    };
}
