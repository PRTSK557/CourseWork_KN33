using Application.Common.Auth;
using Infrastructure.Persistence;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace Infrastructure.Identity;

public static class IdentityDataSeeder
{
    private const string IdentityMigrationId = "20260519170558_AddIdentityAndRoles";

    public static async Task SeedAsync(IHost app)
    {
        using var scope = app.Services.CreateScope();
        var services = scope.ServiceProvider;

        var context = services.GetRequiredService<ApplicationDbContext>();
        var logger = services.GetRequiredService<ILoggerFactory>().CreateLogger("IdentityDataSeeder");

        var appliedMigrations = await context.Database.GetAppliedMigrationsAsync();
        if (!appliedMigrations.Contains(IdentityMigrationId))
        {
            logger.LogWarning(
                "Skipping identity seed because migration {MigrationId} has not been applied.",
                IdentityMigrationId);
            return;
        }

        var roleManager = services.GetRequiredService<RoleManager<IdentityRole>>();
        var userManager = services.GetRequiredService<UserManager<ApplicationUser>>();
        var seedOptions = services.GetRequiredService<IOptions<SeedAdminOptions>>().Value;

        foreach (var roleName in new[] { AppRoles.Admin, AppRoles.Manager })
        {
            if (!await roleManager.RoleExistsAsync(roleName))
            {
                var result = await roleManager.CreateAsync(new IdentityRole(roleName));
                if (!result.Succeeded)
                {
                    logger.LogError(
                        "Failed to create role {Role}: {Errors}",
                        roleName,
                        string.Join("; ", result.Errors.Select(e => e.Description)));
                }
            }
        }

        if (string.IsNullOrWhiteSpace(seedOptions.Email) || string.IsNullOrWhiteSpace(seedOptions.Password))
        {
            logger.LogWarning("SeedAdmin credentials are not configured; skipping default admin user creation.");
            return;
        }

        var adminUser = await userManager.FindByEmailAsync(seedOptions.Email);
        if (adminUser is null)
        {
            adminUser = new ApplicationUser
            {
                Email = seedOptions.Email,
                UserName = seedOptions.UserName,
                EmailConfirmed = true
            };

            var createResult = await userManager.CreateAsync(adminUser, seedOptions.Password);
            if (!createResult.Succeeded)
            {
                logger.LogError(
                    "Failed to create default admin user: {Errors}",
                    string.Join("; ", createResult.Errors.Select(e => e.Description)));
                return;
            }
        }

        if (!await userManager.IsInRoleAsync(adminUser, AppRoles.Admin))
        {
            var roleResult = await userManager.AddToRoleAsync(adminUser, AppRoles.Admin);
            if (!roleResult.Succeeded)
            {
                logger.LogError(
                    "Failed to assign Admin role to default user: {Errors}",
                    string.Join("; ", roleResult.Errors.Select(e => e.Description)));
            }
        }
    }
}
