using Application.Common.Interfaces.Storage;
using Infrastructure.Storage;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Infrastructure;

public static class StorageDependencyInjection
{
    public static IServiceCollection AddStorageServices(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        // Ось тут ми реєструємо сервіс, який зараз "крашить" проєкт
        services.AddSingleton<IFileStorageService, LocalFileStorageService>();
        return services;
    }
}