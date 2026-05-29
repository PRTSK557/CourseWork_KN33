using Application.Common;
using Application.Common.Interfaces.Storage;
using Application.Common.Models;
using Application.Common.Storage;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Options;

namespace Infrastructure.Storage;

public class LocalFileStorageService : IFileStorageService
{
    private readonly string _webRootPath;
    private readonly FileStorageOptions _options;

    public LocalFileStorageService(IHostEnvironment environment, IOptions<FileStorageOptions> options)
    {
        _webRootPath = Path.Combine(environment.ContentRootPath, "wwwroot");
        _options = options.Value;
    }

    public async Task<Result<string>> SaveImageAsync(
        ImageUpload upload,
        ImageStorageCategory category,
        Guid entityId,
        CancellationToken cancellationToken = default)
    {
        var extension = Path.GetExtension(upload.FileName);
        if (string.IsNullOrWhiteSpace(extension))
        {
            extension = GetExtensionFromContentType(upload.ContentType);
        }

        extension = extension.ToLowerInvariant();
        if (!_options.AllowedExtensions.Contains(extension, StringComparer.OrdinalIgnoreCase))
        {
            return Result<string>.Failure(
                Error.Validation(
                    "File.InvalidExtension",
                    $"Allowed extensions: {string.Join(", ", _options.AllowedExtensions)}"));
        }

        await using var stream = upload.OpenReadStream();
        if (stream.CanSeek && stream.Length > _options.MaxFileSizeBytes)
        {
            return Result<string>.Failure(
                Error.Validation(
                    "File.TooLarge",
                    $"Maximum file size is {_options.MaxFileSizeBytes / (1024 * 1024)} MB."));
        }

        var folder = category switch
        {
            ImageStorageCategory.Car => "images/cars",
            ImageStorageCategory.CarPart => "images/parts",
            _ => throw new ArgumentOutOfRangeException(nameof(category))
        };

        var directory = Path.Combine(_webRootPath, folder.Replace('/', Path.DirectorySeparatorChar));
        Directory.CreateDirectory(directory);

        var fileName = $"{entityId}{extension}";
        var physicalPath = Path.Combine(directory, fileName);

        await using var fileStream = new FileStream(
            physicalPath,
            FileMode.Create,
            FileAccess.Write,
            FileShare.None);
        await stream.CopyToAsync(fileStream, cancellationToken);

        return Result<string>.Success($"/{folder}/{fileName}".Replace('\\', '/'));
    }

    public Task DeleteImageAsync(string? imageUrl, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(imageUrl))
        {
            return Task.CompletedTask;
        }

        var relativePath = imageUrl.TrimStart('/').Replace('/', Path.DirectorySeparatorChar);
        var physicalPath = Path.Combine(_webRootPath, relativePath);

        if (File.Exists(physicalPath))
        {
            File.Delete(physicalPath);
        }

        return Task.CompletedTask;
    }

    private static string GetExtensionFromContentType(string contentType) =>
        contentType.ToLowerInvariant() switch
        {
            "image/jpeg" => ".jpg",
            "image/png" => ".png",
            "image/webp" => ".webp",
            "image/gif" => ".gif",
            _ => string.Empty
        };
}
