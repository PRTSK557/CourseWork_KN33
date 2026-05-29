using Application.Common;
using Application.Common.Interfaces.Storage;
using Application.Common.Models;

namespace Application.Common.Storage;

public static class ImageUpdateHelper
{
    public static async Task<Result> ApplyImageUpdateAsync(
        string? currentImageUrl,
        bool removeImage,
        ImageUpload? newImage,
        ImageStorageCategory category,
        Guid entityId,
        IFileStorageService fileStorage,
        Action<string?> setImageUrl,
        Action removeImageFromEntity,
        CancellationToken cancellationToken)
    {
        if (removeImage)
        {
            await fileStorage.DeleteImageAsync(currentImageUrl, cancellationToken);
            removeImageFromEntity();
            return Result.Success();
        }

        if (newImage is null)
        {
            return Result.Success();
        }

        using (newImage)
        {
            await fileStorage.DeleteImageAsync(currentImageUrl, cancellationToken);

            var saveResult = await fileStorage.SaveImageAsync(
                newImage,
                category,
                entityId,
                cancellationToken);

            if (!saveResult.IsSuccess)
            {
                return Result.Failure(saveResult.Error);
            }

            setImageUrl(saveResult.Value);
        }

        return Result.Success();
    }
}
