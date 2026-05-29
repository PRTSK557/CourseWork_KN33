using Application.Common.Interfaces.Queries;
using Application.Common.Interfaces.Reports;
using Application.Common.Interfaces.Repositories;
using Application.Common.Interfaces.Storage;
using Application.Common.Storage;
using Infrastructure.Persistence;
using Infrastructure.Storage;
using Infrastructure.Persistence.Queries;
using Infrastructure.Persistence.Repositories;
using Infrastructure.Reports;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Infrastructure;

public static class ConfigureInfrastructureServices
{
    public static IServiceCollection AddInfrastructureServices(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("DefaultConnection")
                               ?? throw new InvalidOperationException("Connection string 'DefaultConnection' not found.");

        services.AddDbContext<ApplicationDbContext>(options =>
        {
            options.UseNpgsql(connectionString);
            options.UseSnakeCaseNamingConvention();
        });

        // Репозиторії
        services.AddScoped<ICarRepository, CarRepository>();
        services.AddScoped<ICarSaleRepository, CarSaleRepository>();
        services.AddScoped<ICustomerRepository, CustomerRepository>();
        services.AddScoped<IModificationScheduleRepository, ModificationScheduleRepository>();
        services.AddScoped<ICarPartRepository, CarPartRepository>();

        // Запити
        services.AddScoped<ICarQueries, CarQueries>();
        services.AddScoped<ICarSaleQueries, CarSaleQueries>();
        services.AddScoped<ICustomerQueries, CustomerQueries>();
        services.AddScoped<IModificationScheduleQueries, ModificationScheduleQueries>();
        services.AddScoped<ICarPartQueries, CarPartQueries>();
        services.AddScoped<IAnalyticsReportQueries, AnalyticsReportQueries>();
        services.AddScoped<IReportExportService, ReportExportService>();

        // ФАЙЛОВЕ СХОВИЩЕ - РЕЄСТРАЦІЯ
        services.Configure<FileStorageOptions>(configuration.GetSection(FileStorageOptions.SectionName));
        services.AddSingleton<IFileStorageService, LocalFileStorageService>();

        // Інші сервіси
        services.AddIdentityServices(configuration);

        // Виклик реєстрації вашого AI сервісу (це пов'язує все докупи)
        services.AddGeminiAiServices(configuration);

        return services;
    }
}