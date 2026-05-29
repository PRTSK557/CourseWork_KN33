using Application.Common;
using Application.Common.Models;

namespace Application.Common.Interfaces.Storage;

public enum ImageStorageCategory
{
    Car,
    CarPart
}

public interface IFileStorageService
{
    Task<Result<string>> SaveImageAsync(
        ImageUpload upload,
        ImageStorageCategory category,
        Guid entityId,
        CancellationToken cancellationToken = default);

    Task DeleteImageAsync(string? imageUrl, CancellationToken cancellationToken = default);
}
